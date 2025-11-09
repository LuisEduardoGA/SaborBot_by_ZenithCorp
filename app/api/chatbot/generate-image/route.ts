import { NextRequest, NextResponse } from "next/server";
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

// Configuración de AWS
const AWS_REGION = process.env.AWS_REGION || "us-east-1";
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

    // Obtener los parámetros de la imagen
    const { 
      prompt, 
      chatId,
      seed = 0, 
      cfgScale = 7.0, 
      quality = "standard", 
      width = 1024, 
      height = 1024 
    } = await request.json();
    
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: "Prompt requerido" }, { status: 400 });
    }

    // Mejorar el prompt para comida mexicana
    const enhancedPrompt = `${prompt}, comida mexicana auténtica, plato bien presentado, colores vibrantes, alta calidad gastronómica, fotografía profesional de alimentos`;

    // Preparar el request para Titan Image Generator
    const requestBody = {
      taskType: "TEXT_IMAGE",
      textToImageParams: {
        text: enhancedPrompt
      },
      imageGenerationConfig: {
        numberOfImages: 1,
        quality: quality,
        cfgScale: cfgScale,
        seed: seed,
        width: width,
        height: height
      }
    };

    // Crear el comando para invocar el modelo
    const command = new InvokeModelCommand({
      modelId: TITAN_IMAGE_MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(requestBody),
    });

    // Invocar el modelo
    let response;
    try {
      response = await bedrockClient.send(command);
    } catch (error: any) {
      console.error("Error en AWS Bedrock al generar imagen:", error);
      
      // Manejo específico de errores de filtro de contenido
      if (error.name === 'ValidationException' && 
          (error.message?.includes('content filters') || 
           error.message?.includes('blocked'))) {
        return NextResponse.json({ 
          error: "El contenido de la imagen fue bloqueado por los filtros de seguridad. Por favor, intenta con una descripción diferente o guarda la receta sin imagen." 
        }, { status: 400 });
      }
      
      // Otros errores de AWS
      if (error.$metadata) {
        return NextResponse.json({ 
          error: "Error al generar la imagen. Por favor, intenta de nuevo." 
        }, { status: 500 });
      }
      
      throw error;
    }
    
    if (!response.body) {
      throw new Error("No se recibió respuesta del modelo de imagen");
    }

    // Procesar la respuesta
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    
    if (!responseBody.images || responseBody.images.length === 0) {
      throw new Error("No se generaron imágenes");
    }

    // Obtener la imagen en base64
    const base64Image = responseBody.images[0];
    
    // Calcular tamaño del base64
    const imageSize = base64Image.length;

    // Guardar en base de datos si se proporciona chatId
    let savedImageId = null;
    let savedChatId = chatId;

    if (chatId) {
      // Verificar que el chat pertenece al usuario
      const chat = await prisma.historial.findFirst({
        where: { 
          id_historial: parseInt(chatId),
          id_usuario 
        }
      });

      if (chat) {
        // Guardar mensaje del usuario (request de imagen)
        const userMessage = await prisma.mensajes.create({
          data: {
            id_historial: chat.id_historial,
            id_usuario,
            emisor: "user",
            mensaje: `🖼️ Generar imagen: ${prompt}`,
            tipo_mensaje: "text"
          }
        });

        // Guardar mensaje del bot con imagen
        const botMessage = await prisma.mensajes.create({
          data: {
            id_historial: chat.id_historial,
            emisor: "bot",
            mensaje: "¡Imagen generada con éxito! 🍽️",
            tipo_mensaje: "image"
          }
        });

        // Guardar la imagen como base64
        const savedImage = await prisma.imagenes.create({
          data: {
            id_mensaje: botMessage.id_mensaje,
            imagen_base64: base64Image,
            prompt: prompt,
            prompt_mejorado: enhancedPrompt,
            formato: "png",
            tamano: imageSize
          }
        });

        savedImageId = savedImage.id_imagen;
        savedChatId = chat.id_historial;
      }
    }

    return NextResponse.json({ 
      image: base64Image, // Mantenemos base64 para compatibilidad inmediata
      imageId: savedImageId,
      chatId: savedChatId,
      prompt: enhancedPrompt,
      success: true 
    }, { status: 200 });

  } catch (error) {
    console.error("Error en chatbot generate-image:", error);
    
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

      if (error.message.includes("content policy") || error.message.includes("safety")) {
        return NextResponse.json({ 
          error: "El contenido solicitado no cumple con las políticas de seguridad." 
        }, { status: 400 });
      }
    }

    return NextResponse.json({ 
      error: "Error interno del servidor al generar la imagen" 
    }, { status: 500 });
  }
}