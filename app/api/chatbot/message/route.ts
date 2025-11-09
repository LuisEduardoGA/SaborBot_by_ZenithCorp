import { NextRequest, NextResponse } from "next/server";
import { BedrockRuntimeClient, InvokeModelWithResponseStreamCommand, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { enhanceImagePrompt } from "@/lib/chatbot/imageDetection";
import { analyzeConversationContext } from "@/lib/chatbot/conversationContext";
import { checkIfBotAskedInConversation, userRespondedYes } from "@/lib/chatbot/imageRequestFlow";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

// Configuración de AWS
const AWS_REGION = process.env.AWS_REGION || "us-east-1";
const LITE_TEXT_MODEL_ID = "us.amazon.nova-lite-v1:0";
const TITAN_IMAGE_MODEL_ID = "amazon.titan-image-generator-v1";

// Cliente de Bedrock
const bedrockClient = new BedrockRuntimeClient({
  region: AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
  maxAttempts: 1,
});

// Función helper para generar imagen
async function generateImage(prompt: string): Promise<string | null> {
  try {
    const enhancedPrompt = enhanceImagePrompt(prompt);
    
    const requestBody = {
      taskType: "TEXT_IMAGE",
      textToImageParams: {
        text: enhancedPrompt
      },
      imageGenerationConfig: {
        numberOfImages: 1,
        quality: "standard",
        cfgScale: 7.0,
        seed: 0,
        width: 1024,
        height: 1024
      }
    };

    const command = new InvokeModelCommand({
      modelId: TITAN_IMAGE_MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(requestBody),
    });

    const response = await bedrockClient.send(command);
    
    if (!response.body) {
      throw new Error("No se recibió respuesta del modelo de imagen");
    }

    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    
    if (!responseBody.images || responseBody.images.length === 0) {
      throw new Error("No se generaron imágenes");
    }

    return responseBody.images[0]; // Retorna el base64
  } catch (error) {
    console.error("Error generando imagen:", error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Token no proporcionado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    // Obtener el mensaje del usuario y chatId
    const { message, chatId } = await request.json();
    
    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: "Mensaje requerido" }, { status: 400 });
    }

    // Preparar el contexto del sistema para cocina
    const systemPrompt = `Eres SaborBot, un asistente especializado ÚNICAMENTE en cocina, recetas, ingredientes y gastronomía mexicana. 

TEMAS PERMITIDOS: recetas de cocina, ingredientes, técnicas culinarias, utensilios de cocina, consejos gastronómicos, nutrición de alimentos, maridajes, historia de platillos mexicanos, preparación de comidas, presentación de platos.

Si te preguntan sobre cualquier tema que NO sea de cocina (política, deportes, tecnología, matemáticas, etc.), responde: "Lo siento, soy SaborBot y solo puedo ayudarte con temas de cocina, recetas e ingredientes. ¿Te puedo ayudar con alguna receta o pregunta culinaria? 🍴"

FORMATO OBLIGATORIO PARA RECETAS:
Cuando proporciones una receta, SIEMPRE usa EXACTAMENTE este formato:

### [Nombre del Platillo]

**Categoría:** [tipo de platillo]
⏰ **Tiempo de preparación:** [tiempo]
👥 **Porciones:** [cantidad de personas]

#### Ingredientes:
- [cantidad] [ingrediente 1]
- [cantidad] [ingrediente 2]
- [cantidad] [ingrediente 3]
(continúa con todos los ingredientes, uno por línea con guión)

#### Instrucciones de Preparación:
1. [Primer paso detallado]
2. [Segundo paso detallado]
3. [Tercer paso detallado]
(continúa numerando cada paso)

[VISUAL: descripción detallada del platillo - colores exactos, texturas, presentación, ingredientes visibles, forma de servir]

¿Te gustaría que genere una imagen de este platillo? 🖼️

REGLAS CRÍTICAS:
1. Los ingredientes SIEMPRE deben ir después de "#### Ingredientes:" 
2. Cada ingrediente en una línea nueva con guión "-"
3. Las instrucciones SIEMPRE después de "#### Instrucciones de Preparación:"
4. Cada paso numerado (1., 2., 3., etc.)
5. La descripción visual siempre con [VISUAL: ...]
6. Terminar con la pregunta de la imagen

IMPORTANTE - NO GENERES IMÁGENES DIRECTAMENTE:
Si el usuario pide "genera una imagen" o "muéstrame una foto", NO lo hagas directamente.
Primero proporciona la receta completa con el formato anterior, y luego pregunta si quiere la imagen.

Responde siempre en español de forma amable y útil.`;

    // Preparar el request para Bedrock
    const requestBody = {
      schemaVersion: "messages-v1",
      messages: [
        {
          role: "user",
          content: [{ text: message }]
        }
      ],
      system: [{ text: systemPrompt }],
      inferenceConfig: {
        maxTokens: 2048, // Aumentado de 512 a 2048 para respuestas más largas
        topP: 0.9,
        topK: 20,
        temperature: 0.7
      }
    };

    // Crear el comando para invocar el modelo
    const command = new InvokeModelWithResponseStreamCommand({
      modelId: LITE_TEXT_MODEL_ID,
      body: JSON.stringify(requestBody),
    });

    // Invocar el modelo y procesar la respuesta streaming
    const response = await bedrockClient.send(command);
    let fullResponseText = "";

    if (response.body) {
      const decoder = new TextDecoder();
      
      for await (const chunk of response.body) {
        if (chunk.chunk) {
          const chunkText = decoder.decode(chunk.chunk.bytes);
          try {
            const chunkJson = JSON.parse(chunkText);
            const contentBlockDelta = chunkJson.contentBlockDelta;
            
            if (contentBlockDelta && contentBlockDelta.delta && contentBlockDelta.delta.text) {
              fullResponseText += contentBlockDelta.delta.text;
            }
          } catch (parseError) {
            console.error("Error parsing chunk:", parseError);
          }
        }
      }
    }

    // Verificar si obtuvimos una respuesta
    if (!fullResponseText.trim()) {
      return NextResponse.json({ 
        message: "Lo siento, no pude generar una respuesta en este momento. Por favor, inténtalo de nuevo." 
      }, { status: 200 });
    }

    // Guardar la respuesta completa para la DB (con [VISUAL:])
    const botResponseFull = fullResponseText.trim();
    
    // Limpiar la descripción visual [VISUAL: ...] del mensaje para mostrarlo al usuario
    // La descripción visual se guarda en la DB para el contexto pero no se muestra
    const botResponseClean = botResponseFull.replace(/\[VISUAL:\s*[^\]]+\]/gi, '').trim();

    // Analizar contexto conversacional y flujo de imágenes si hay un chatId
    let conversationContext = null;
    let shouldGenerateImage = false;
    let imagePromptToUse = null;

    if (chatId) {
      try {
        // Obtener mensajes recientes de la conversación
        const recentMessages = await prisma.mensajes.findMany({
          where: { id_historial: parseInt(chatId) },
          orderBy: { fecha_hora: 'desc' },
          take: 10,
          select: {
            mensaje: true,
            emisor: true,
            fecha_hora: true
          }
        });

        // Agregar el mensaje actual del usuario al contexto
        const messagesWithCurrent = [
          { mensaje: message, emisor: 'user', fecha_hora: new Date() },
          ...recentMessages
        ];

        if (messagesWithCurrent.length > 0) {
          conversationContext = analyzeConversationContext(messagesWithCurrent);
          console.log(`🔍 Análisis de contexto: confianza=${conversationContext.confidence.toFixed(2)}, platillo="${conversationContext.currentDish || 'none'}", última mención="${conversationContext.lastMention}"`);
          
          // NUEVO FLUJO: Verificar si el bot preguntó sobre generar imagen en el mensaje anterior
          const botAskedAboutImage = checkIfBotAskedInConversation(recentMessages);
          
          if (botAskedAboutImage) {
            console.log(`🤖 El bot preguntó sobre generar imagen en mensaje anterior`);
            
            // Verificar si el usuario respondió afirmativamente
            const userSaidYes = userRespondedYes(message, botAskedAboutImage);
            
            // Detectar respuestas negativas explícitas
            const lowerMessage = message.toLowerCase().trim();
            const negativePatterns = ['no', 'nop', 'nope', 'nel', 'nanai', 'tampoco', 'para nada', 'no gracias', 'ahora no'];
            const userSaidNo = negativePatterns.some(pattern => 
              lowerMessage === pattern || 
              lowerMessage.startsWith(pattern + ' ') ||
              lowerMessage.startsWith(pattern + ',') ||
              lowerMessage === pattern + '!' ||
              lowerMessage === pattern + '.'
            );
            
            if (userSaidYes) {
              console.log(`✅ Usuario aceptó generar imagen`);
              shouldGenerateImage = true;
              
              // Usar la descripción visual del contexto si está disponible
              if (conversationContext.visualDescription) {
                imagePromptToUse = conversationContext.visualDescription;
                console.log(`🎨 Usando descripción visual del bot: "${imagePromptToUse.substring(0, 100)}..."`);
              } else {
                // Fallback: usar el platillo o ingrediente del contexto
                if (conversationContext.currentDish) {
                  imagePromptToUse = `${conversationContext.currentDish} mexicano tradicional bien presentado`;
                } else if (conversationContext.currentIngredient) {
                  imagePromptToUse = `platillo mexicano tradicional con ${conversationContext.currentIngredient}`;
                } else {
                  imagePromptToUse = `platillo mexicano tradicional`;
                }
                console.log(`📝 Usando prompt de contexto: "${imagePromptToUse}"`);
              }
            } else if (userSaidNo) {
              console.log(`❌ Usuario rechazó generar imagen`);
              
              // Retornar respuesta amigable directamente sin invocar al bot
              const negativeResponses = [
                "¡Perfecto! Estoy a tus órdenes. ¿Hay algo más en lo que pueda ayudarte? 👨‍🍳",
                "¡De acuerdo! Estoy aquí para lo que necesites. ¿Te gustaría saber algo más? 🍽️",
                "¡Entendido! Quedo a tu disposición para cualquier otra consulta. 🌮",
                "¡Sin problema! Si necesitas algo más, aquí estoy para ayudarte. 😊"
              ];
              
              const randomResponse = negativeResponses[Math.floor(Math.random() * negativeResponses.length)];
              
              // Guardar mensaje del usuario y respuesta en DB
              if (chatId) {
                const chat = await prisma.historial.findFirst({
                  where: { 
                    id_historial: parseInt(chatId),
                    id_usuario 
                  }
                });

                if (chat) {
                  // Guardar mensaje del usuario
                  await prisma.mensajes.create({
                    data: {
                      id_historial: parseInt(chatId),
                      emisor: 'user',
                      mensaje: message,
                      tipo_mensaje: 'text',
                      fecha_hora: new Date()
                    }
                  });

                  // Guardar respuesta del bot
                  await prisma.mensajes.create({
                    data: {
                      id_historial: parseInt(chatId),
                      emisor: 'bot',
                      mensaje: randomResponse,
                      tipo_mensaje: 'text',
                      fecha_hora: new Date()
                    }
                  });
                }
              }
              
              return NextResponse.json({ 
                message: randomResponse,
                hasImage: false
              }, { status: 200 });
            } else {
              console.log(`❌ Usuario no aceptó o respuesta no clara`);
            }
          } else {
            console.log(`ℹ️ El bot no preguntó sobre generar imagen en el mensaje anterior`);
          }
        }
      } catch (contextError) {
        console.warn("Error analizando contexto:", contextError);
      }
    }

    // Generar imagen solo si el usuario respondió afirmativamente a la pregunta del bot
    let generatedImageBase64: string | null = null;

    if (shouldGenerateImage && imagePromptToUse) {
      console.log(`🎨 Generando imagen con prompt: "${imagePromptToUse}"`);
      
      generatedImageBase64 = await generateImage(imagePromptToUse);
      
      if (generatedImageBase64) {
        console.log("✅ Imagen generada automáticamente");
      } else {
        console.log("❌ Error generando imagen automática");
      }
    }

    // Guardar en base de datos si se proporciona chatId
    let savedChatId = chatId;
    let savedImageId = null; // ID de imagen guardada
    
    if (chatId) {
      // Verificar que el chat pertenece al usuario
      const chat = await prisma.historial.findFirst({
        where: { 
          id_historial: parseInt(chatId),
          id_usuario 
        }
      });

      if (chat) {
        // Guardar mensaje del usuario
        await prisma.mensajes.create({
          data: {
            id_historial: chat.id_historial,
            id_usuario,
            emisor: "user",
            mensaje: message,
            tipo_mensaje: "text"
          }
        });

        // Guardar respuesta del bot (solo si no es una imagen o si es imagen sin texto)
        // Guardar la versión completa (con [VISUAL:]) para que el contexto pueda usarla
        const botMessage = await prisma.mensajes.create({
          data: {
            id_historial: chat.id_historial,
            emisor: "bot",
            mensaje: generatedImageBase64 ? "" : botResponseFull, // Guardar versión completa con [VISUAL:]
            tipo_mensaje: generatedImageBase64 ? "image" : "text"
          }
        });

        // Si se generó una imagen, guardarla también
        if (generatedImageBase64) {
          const savedImage = await prisma.imagenes.create({
            data: {
              id_mensaje: botMessage.id_mensaje,
              imagen_base64: generatedImageBase64,
              prompt: imagePromptToUse || message,
              prompt_mejorado: enhanceImagePrompt(imagePromptToUse || message),
              formato: "png",
              tamano: generatedImageBase64.length
            }
          });
          savedImageId = savedImage.id_imagen;
        }

        savedChatId = chat.id_historial;
      }
    }

    return NextResponse.json({ 
      message: generatedImageBase64 ? "" : botResponseClean, // Enviar versión limpia sin [VISUAL:]
      chatId: savedChatId,
      hasImage: !!generatedImageBase64,
      imageData: generatedImageBase64,
      imageId: savedImageId, // Agregar ID de imagen
      imageGeneration: shouldGenerateImage ? {
        requested: true,
        prompt: imagePromptToUse,
        usedVisualDescription: !!conversationContext?.visualDescription
      } : null,
      conversationContext: conversationContext ? {
        currentTopic: conversationContext.currentDish || conversationContext.currentIngredient || conversationContext.lastMention,
        confidence: conversationContext.confidence,
        hasVisualDescription: !!conversationContext.visualDescription
      } : null
    }, { status: 200 });

  } catch (error) {
    console.error("Error en chatbot message:", error);
    
    // Manejar diferentes tipos de errores
    if (error instanceof Error) {
      if (error.message.includes("credentials")) {
        return NextResponse.json({ 
          error: "Error de configuración de AWS. Verifica las credenciales." 
        }, { status: 500 });
      }
      
      if (error.message.includes("throttling") || error.message.includes("limit")) {
        return NextResponse.json({ 
          error: "Servicio temporalmente ocupado. Inténtalo en unos momentos." 
        }, { status: 429 });
      }
    }

    return NextResponse.json({ 
      error: "Error interno del servidor al procesar el mensaje" 
    }, { status: 500 });
  }
}