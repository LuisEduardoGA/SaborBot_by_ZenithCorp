"use client";
import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";

type ChatMessage = {
  from: string;
  text: string;
  type?: string;
  imageData?: string;
  isRecipe?: boolean; // Indica si el mensaje del bot contiene una receta
  recipeData?: {
    nombre?: string;
    ingredientes?: string;
    instrucciones?: string;
    descripcion_visual?: string;
    categoria?: string;
    tiempo_preparacion?: string;
    porciones?: string;
  };
};

// Componente de loader animado para mostrar cuando el bot está pensando
const TypingLoader = () => {
  return (
    <div className="flex items-center space-x-3 px-2 py-1">
      <div className="flex space-x-1">
        <div className="w-2.5 h-2.5 bg-[var(--prim-color)] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2.5 h-2.5 bg-[var(--prim-color)] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2.5 h-2.5 bg-[var(--prim-color)] rounded-full animate-bounce"></div>
      </div>
      <span className="text-sm text-gray-600 font-medium">SaborBot está cocinando una respuesta... 👨‍🍳</span>
    </div>
  );
};

// Componente para formatear texto preservando formato
const FormattedText = ({ text }: { text: string }) => {
  // Convertir texto plano con formato a JSX
  const formatText = (text: string) => {
    // Dividir por líneas para procesarlas individualmente
    const lines = text.split('\n');
    
    return lines.map((line, index) => {
      // Detectar listas numeradas (1. 2. 3.)
      if (/^\d+\.\s/.test(line)) {
        return (
          <div key={index} className="ml-4 my-1">
            <span className="font-semibold text-blue-600">{line.match(/^\d+\./)?.[0]}</span>
            <span className="ml-1">{line.replace(/^\d+\.\s/, '')}</span>
          </div>
        );
      }
      
      // Detectar listas con viñetas (- * •)
      if (/^[-*•]\s/.test(line)) {
        return (
          <div key={index} className="ml-4 my-1 flex items-start">
            <span className="text-blue-500 mr-2 font-bold">•</span>
            <span>{line.replace(/^[-*•]\s/, '')}</span>
          </div>
        );
      }
      
      // Detectar títulos (líneas que terminan con :)
      if (line.trim().endsWith(':') && line.trim().length < 50) {
        return (
          <div key={index} className="font-semibold text-gray-700 mt-3 mb-1">
            {line}
          </div>
        );
      }
      
      // Línea normal
      return line.trim() === '' ? (
        <br key={index} />
      ) : (
        <div key={index} className="my-0.5">
          {line}
        </div>
      );
    });
  };

  return (
    <div className="break-words leading-relaxed">
      {formatText(text)}
    </div>
  );
};

// Función para detectar si un mensaje contiene una receta
const detectRecipe = (text: string): boolean => {
  const recipeIndicators = [
    'ingredientes:',
    'instrucciones:',
    'preparación:',
    'instrucciones de preparación',
    '### ingredientes',
    '#### ingredientes',
    'tiempo total',
    'rinde para'
  ];
  
  const lowerText = text.toLowerCase();
  return recipeIndicators.some(indicator => lowerText.includes(indicator));
};

// Función para extraer datos de la receta del mensaje
const extractRecipeData = (text: string) => {
  try {
    // Extraer nombre de la receta (buscar títulos con ### o **)
    const nombreMatch = text.match(/###\s*\*?\*?([^*\n]+)\*?\*?/i) || 
                        text.match(/\*\*([^*]+)\*\*/);
    const nombre = nombreMatch ? nombreMatch[1].trim() : 'Receta del ChatBot';

    // Extraer ingredientes - Mejorado para capturar todo hasta "Instrucciones"
    let ingredientes = '';
    const ingredientesMatch = text.match(/####\s*Ingredientes?:?\s*\*?\*?\s*\n([\s\S]*?)(?=####\s*Instrucciones?|$)/i);
    if (ingredientesMatch) {
      // Limpiar y formatear ingredientes
      ingredientes = ingredientesMatch[1]
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0 && line.startsWith('-'))
        .map(line => line.replace(/^-\s*/, ''))
        .join('\n');
    }

    // Si no se encontró con ####, intentar con otros formatos
    if (!ingredientes) {
      const altMatch = text.match(/(?:###|\*\*)\s*Ingredientes?:?\s*\*?\*?\s*\n([\s\S]*?)(?=(?:###|\*\*)\s*(?:Instrucciones?|Preparación)|$)/i);
      if (altMatch) {
        ingredientes = altMatch[1]
          .split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0 && (line.startsWith('-') || line.startsWith('•')))
          .map(line => line.replace(/^[-•]\s*/, ''))
          .join('\n');
      }
    }

    // Extraer instrucciones - Mejorado para capturar todo hasta el final o [VISUAL:]
    let instrucciones = '';
    const instruccionesMatch = text.match(/####\s*Instrucciones?\s*(?:de\s*)?Preparación:?\s*\*?\*?\s*\n([\s\S]*?)(?=\[VISUAL:|¿Te gustaría|$)/i);
    if (instruccionesMatch) {
      // Limpiar y formatear instrucciones
      instrucciones = instruccionesMatch[1]
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .join('\n');
    }

    // Si no se encontró con ####, intentar con otros formatos
    if (!instrucciones) {
      const altMatch = text.match(/(?:###|\*\*)\s*(?:Instrucciones?|Preparación|Procedimiento):?\s*\*?\*?\s*\n([\s\S]*?)(?=\[VISUAL:|¿Te gustaría|⏰|👥|$)/i);
      if (altMatch) {
        instrucciones = altMatch[1]
          .split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0)
          .join('\n');
      }
    }

    // Extraer descripción visual si existe (formato [VISUAL: ...])
    const visualMatch = text.match(/\[VISUAL:\s*([^\]]+)\]/i);
    const descripcion_visual = visualMatch ? visualMatch[1].trim() : '';

    // Extraer tiempo de preparación - Mejorado
    const tiempoMatch = text.match(/⏰\s*\*?\*?Tiempo\s*(?:de\s*)?preparación:?\*?\*?\s*([^\n]+)/i) ||
                        text.match(/\*?\*?Tiempo\s*(?:de\s*)?preparación:?\*?\*?\s*([^\n]+)/i);
    const tiempo_preparacion = tiempoMatch ? tiempoMatch[1].trim() : '';

    // Extraer porciones - Mejorado
    const porcionesMatch = text.match(/👥\s*\*?\*?Porciones?:?\*?\*?\s*([^\n]+)/i) ||
                          text.match(/\*?\*?Porciones?:?\*?\*?\s*([^\n]+)/i) ||
                          text.match(/Rinde\s*(?:para)?:?\s*([^\n]+)/i);
    const porciones = porcionesMatch ? porcionesMatch[1].trim() : '';

    // Extraer categoría si está presente
    const categoriaMatch = text.match(/\*?\*?Categoría:?\*?\*?\s*([^\n]+)/i);
    const categoria = categoriaMatch ? categoriaMatch[1].trim() : 'Receta del ChatBot';

    // Validar que al menos tengamos ingredientes e instrucciones
    if (!ingredientes || !instrucciones) {
      console.warn('⚠️ Receta incompleta detectada:', { 
        nombre, 
        tieneIngredientes: !!ingredientes, 
        tieneInstrucciones: !!instrucciones 
      });
    }

    return {
      nombre,
      ingredientes,
      instrucciones,
      descripcion_visual,
      categoria,
      tiempo_preparacion,
      porciones
    };
  } catch (error) {
    console.error('Error extrayendo datos de receta:', error);
    return null;
  }
};

export default function ChatBot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { from: "bot", text: "¡Hola! Soy SaborBot 👨‍🍳 Tu asistente especializado en cocina mexicana. Puedo ayudarte con recetas, ingredientes, técnicas culinarias y consejos gastronómicos. ¿Qué te gustaría cocinar hoy? 🌮🍽️" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Estado para mostrar el loader
  const [history, setHistory] = useState<{ id: number; title: string; chat: ChatMessage[] }[]>([]);
  const [currentChat, setCurrentChat] = useState<number | null>(null);
  const [currentChatId, setCurrentChatId] = useState<number | null>(null); // ID de chat de DB
  const [isNewConversation, setIsNewConversation] = useState(true); // True cuando es conversación nueva sin guardar
  const [showSidebar, setShowSidebar] = useState(false);
  const [lastRecipeData, setLastRecipeData] = useState<any>(null); // Última receta detectada
  const [lastImageId, setLastImageId] = useState<number | null>(null); // ID de la última imagen generada
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null); // Ref para el input
  const prevMessagesCount = useRef(0);

  // Helper para limpiar imágenes grandes de localStorage
  const cleanMessagesForStorage = (messages: ChatMessage[]) => {
    return messages.map(msg => ({
      ...msg,
      imageData: msg.imageData && msg.imageData.length > 100 ? "image-stored-in-db" : msg.imageData
    }));
  };

  // Cargar historial desde DB y localStorage como fallback
  useEffect(() => {
    const loadChats = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          // Si no hay token, cargar desde localStorage
          const saved = localStorage.getItem("saborbot_history");
          if (saved) setHistory(JSON.parse(saved));
          return;
        }

        // Si hay token, limpiar localStorage inmediatamente
        localStorage.removeItem("saborbot_history");

        // Cargar chats desde la base de datos
        const response = await fetch("/api/chatbot/chats", {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          const dbChats = data.chats.map((chat: any) => ({
            id: chat.id,
            title: chat.title,
            chat: [], // Los mensajes se cargan cuando se selecciona el chat
            message_count: chat.message_count,
            created_at: chat.created_at
          }));
          setHistory(dbChats);
        } else {
          // Fallback a localStorage si falla la DB
          const saved = localStorage.getItem("saborbot_history");
          if (saved) setHistory(JSON.parse(saved));
        }
      } catch (error) {
        console.error("Error cargando chats:", error);
        // Fallback a localStorage
        const saved = localStorage.getItem("saborbot_history");
        if (saved) setHistory(JSON.parse(saved));
      }
    };

    loadChats();
  }, []);

  // Gestión de localStorage para usuarios no autenticados
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // Si hay token, limpiar localStorage para evitar problemas de cuota
      localStorage.removeItem("saborbot_history");
    } else if (history.length > 0) {
      // Solo guardar en localStorage si no hay autenticación, y sin imágenes
      const historyWithoutImages = history.map(chat => ({
        ...chat,
        chat: chat.chat.filter(msg => msg.type !== "image").map(msg => ({
          from: msg.from,
          text: msg.text,
          type: msg.type
        }))
      }));
      
      try {
        localStorage.setItem("saborbot_history", JSON.stringify(historyWithoutImages));
      } catch (error) {
        console.warn("LocalStorage quota exceeded, clearing old data");
        localStorage.removeItem("saborbot_history");
      }
    }
  }, [history]);

  // Scroll solo dentro del chat
  useEffect(() => {
    if (messages.length > prevMessagesCount.current || isLoading) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
    prevMessagesCount.current = messages.length;
  }, [messages.length, isLoading]);

  // Autofocus en el input al cargar el componente
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Enviar texto
  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    
    // Validación básica de temas de cocina (opcional - el servidor también filtra)
    const nonCookingKeywords = [
      'política', 'deportes', 'fútbol', 'presidente', 'economía', 'matemáticas',
      'programación', 'tecnología', 'celular', 'computadora', 'internet',
      'música', 'película', 'novela', 'amor', 'dinero', 'trabajo'
    ];
    
    const messageWords = userMessage.toLowerCase();
    const hasNonCookingContent = nonCookingKeywords.some(keyword => 
      messageWords.includes(keyword)
    );
    
    // Si claramente no es de cocina, dar respuesta directa
    if (hasNonCookingContent && !messageWords.includes('cocina') && 
        !messageWords.includes('receta') && !messageWords.includes('ingrediente') &&
        !messageWords.includes('comida') && !messageWords.includes('platillo')) {
      
      const newMessages = [...messages, { from: "user", text: userMessage }];
      setMessages(newMessages);
      setInput("");
      
      const botResponse = {
        from: "bot",
        text: "Lo siento, soy SaborBot y solo puedo ayudarte con temas de cocina, recetas e ingredientes. ¿Te puedo ayudar con alguna receta o pregunta culinaria? 🍴",
      };
      setMessages((prev) => [...prev, botResponse]);
      return;
    }

    // Si es una conversación nueva, crear automáticamente en DB
    let activeChatId = currentChatId;
    
    if (isNewConversation) {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          // Crear nueva conversación con el primer mensaje como título
          const createResponse = await fetch("/api/chatbot/chats", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify({ 
              nombre_conversacion: userMessage.length > 50 ? userMessage.substring(0, 50) + "..." : userMessage
            }),
          });

          if (createResponse.ok) {
            const createData = await createResponse.json();
            activeChatId = createData.chat.id;
            setCurrentChatId(activeChatId);
            setIsNewConversation(false);
            
            // Actualizar historial local
            const newChatEntry = {
              id: createData.chat.id,
              title: createData.chat.title,
              chat: [],
              message_count: 0,
              created_at: createData.chat.created_at
            };
            setHistory((prev) => [newChatEntry, ...prev]);
            setCurrentChat(createData.chat.id);
          }
        }
      } catch (error) {
        console.error("Error creando conversación automática:", error);
      }
    }
    
    const newMessages = [...messages, { from: "user", text: userMessage }];
    setMessages(newMessages);
    setInput("");

    // Activar loader
    setIsLoading(true);

    try {
      // Obtener token de autenticación
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No hay sesión activa");
      }

      // Llamar a la API del chatbot
      const response = await fetch("/api/chatbot/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          message: userMessage,
          chatId: activeChatId 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error del servidor");
      }

      // Agregar respuesta del bot (puede incluir imagen automática)
      const messageText = data.hasImage ? "" : (data.message || "Lo siento, no pude procesar tu mensaje.");
      const isRecipe = !data.hasImage && detectRecipe(messageText);
      const recipeData = isRecipe ? extractRecipeData(messageText) || undefined : undefined;

      const botResponse: ChatMessage = {
        from: "bot",
        text: messageText,
        type: data.hasImage ? "image" : "text",
        imageData: data.imageData || undefined,
        isRecipe,
        recipeData
      };

      // Capturar ID de imagen si se generó automáticamente
      if (data.hasImage && data.imageId) {
        setLastImageId(data.imageId);
        console.log(`🖼️ Imagen automática guardada con ID: ${data.imageId}`);
      }

      // Mostrar información de la generación de imagen si aplica
      if (data.imageGeneration && data.hasImage) {
        const visualInfo = data.imageGeneration.usedVisualDescription ? " usando descripción visual del bot" : " usando contexto";
        console.log(`🎨 Imagen generada${visualInfo}`);
        console.log(`📝 Prompt: ${data.imageGeneration.prompt}`);
      }

      // Mostrar información del contexto conversacional
      if (data.conversationContext) {
        const visualDesc = data.conversationContext.hasVisualDescription ? " (con descripción visual)" : "";
        console.log(`🧠 Contexto actual: ${data.conversationContext.currentTopic} (confianza: ${data.conversationContext.confidence.toFixed(2)})${visualDesc}`);
      }

      // Log si se detectó una receta
      if (isRecipe && recipeData) {
        console.log(`📋 Receta detectada: ${recipeData.nombre}`);
        setLastRecipeData(recipeData); // Guardar la última receta
        // No resetear imagen aquí, puede que se haya generado antes
      }

      setMessages((prev) => [...prev, botResponse]);

    } catch (error) {
      console.error("Error enviando mensaje:", error);
      
      let errorMessage = "Lo siento, hubo un problema al procesar tu mensaje.";
      
      if (error instanceof Error) {
        if (error.message.includes("sesión")) {
          errorMessage = "Tu sesión ha expirado. Por favor, inicia sesión de nuevo.";
        } else if (error.message.includes("ocupado")) {
          errorMessage = "El servicio está ocupado. Inténtalo en unos momentos.";
        }
      }

      const botResponse = {
        from: "bot",
        text: errorMessage,
      };
      setMessages((prev) => [...prev, botResponse]);
    } finally {
      // Desactivar loader siempre
      setIsLoading(false);
    }
  };

  // Generar imagen
  const generateImage = async () => {
    if (!input.trim()) return;
    
    const imagePrompt = input.trim();

    // Si es una conversación nueva, crear automáticamente en DB
    let activeChatId = currentChatId;
    
    if (isNewConversation) {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          // Crear nueva conversación con el prompt como título
          const createResponse = await fetch("/api/chatbot/chats", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify({ 
              nombre_conversacion: `🖼️ ${imagePrompt.length > 40 ? imagePrompt.substring(0, 40) + "..." : imagePrompt}`
            }),
          });

          if (createResponse.ok) {
            const createData = await createResponse.json();
            activeChatId = createData.chat.id;
            setCurrentChatId(activeChatId);
            setIsNewConversation(false);
            
            // Actualizar historial local
            const newChatEntry = {
              id: createData.chat.id,
              title: createData.chat.title,
              chat: [],
              message_count: 0,
              created_at: createData.chat.created_at
            };
            setHistory((prev) => [newChatEntry, ...prev]);
            setCurrentChat(createData.chat.id);
          }
        }
      } catch (error) {
        console.error("Error creando conversación automática para imagen:", error);
      }
    }
    
    const newMessages = [...messages, { from: "user", text: `🖼️ Generar imagen: ${imagePrompt}` }];
    setMessages(newMessages);
    setInput("");

    // Activar loader
    setIsLoading(true);

    try {
      // Obtener token de autenticación
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No hay sesión activa");
      }

      // Llamar a la API de generación de imágenes
      const response = await fetch("/api/chatbot/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          prompt: imagePrompt,
          chatId: activeChatId 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error del servidor");
      }

      // Guardar el ID de la imagen generada
      if (data.imageId) {
        setLastImageId(data.imageId);
        console.log(`🖼️ Imagen guardada con ID: ${data.imageId}`);
      }

      // Remover mensaje de carga y agregar imagen generada
      setMessages((prev) => {
        const withoutLoading = prev.slice(0, -1); // Quitar mensaje de carga
        return [...withoutLoading, {
          from: "bot",
          type: "image",
          text: "¡Imagen generada con éxito! 🍽️",
          imageData: data.image, // Mantener temporalmente para mostrar inmediatamente
        }];
      });

    } catch (error) {
      console.error("Error generando imagen:", error);
      
      let errorMessage = "Lo siento, no pude generar la imagen.";
      
      if (error instanceof Error) {
        if (error.message.includes("sesión")) {
          errorMessage = "Tu sesión ha expirado. Por favor, inicia sesión de nuevo.";
        } else if (error.message.includes("ocupado")) {
          errorMessage = "El servicio está ocupado. Inténtalo en unos momentos.";
        } else if (error.message.includes("políticas")) {
          errorMessage = "La descripción no cumple con nuestras políticas. Intenta con algo diferente.";
        }
      }

      // Remover mensaje de carga y agregar error
      setMessages((prev) => {
        const withoutLoading = prev.slice(0, -1);
        return [...withoutLoading, {
          from: "bot",
          text: errorMessage,
        }];
      });
    } finally {
      // Desactivar loader siempre
      setIsLoading(false);
    }
  };

  // Generar imagen específicamente para la receta actual
  const generateImageForRecipe = async () => {
    if (!lastRecipeData) {
      toast.error("No hay receta para generar imagen", {
        duration: 3000,
      });
      return;
    }

    // Crear prompt SEGURO basado en la receta actual
    // Evitar palabras que puedan ser filtradas por AWS
    let imagePrompt = '';
    
    if (lastRecipeData.descripcion_visual && lastRecipeData.descripcion_visual.trim()) {
      // Limpiar la descripción visual de caracteres especiales y asegurar que sea apropiada
      imagePrompt = lastRecipeData.descripcion_visual
        .replace(/[^\w\s,áéíóúñÁÉÍÓÚÑ.-]/g, '') // Remover caracteres especiales
        .trim();
    }
    
    // Si no hay descripción visual o está vacía, crear un prompt seguro
    if (!imagePrompt) {
      // Extraer palabras clave del nombre de la receta
      const nombreLimpio = lastRecipeData.nombre
        .replace(/[^\w\s,áéíóúñÁÉÍÓÚÑ]/g, '')
        .trim();
      
      // Crear prompt descriptivo y seguro para comida mexicana
      imagePrompt = `Delicious ${nombreLimpio} Mexican dish, beautifully plated on a traditional ceramic plate, colorful fresh ingredients, restaurant quality food photography, appetizing presentation, bright natural lighting`;
    } else {
      // Asegurar que el prompt tenga contexto de comida
      if (!imagePrompt.toLowerCase().includes('food') && 
          !imagePrompt.toLowerCase().includes('dish') && 
          !imagePrompt.toLowerCase().includes('plate') &&
          !imagePrompt.toLowerCase().includes('comida') &&
          !imagePrompt.toLowerCase().includes('platillo')) {
        imagePrompt = `Mexican food dish: ${imagePrompt}, restaurant quality presentation`;
      }
    }

    console.log('🎨 Prompt para imagen de receta:', imagePrompt);

    // Mostrar notificación de que se está generando
    toast.loading("Generando imagen de la receta...", {
      id: "generating-image",
      duration: 2000,
    });

    // Activar loader
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No hay sesión activa");
      }

      // Llamar a la API de generación de imágenes
      const response = await fetch("/api/chatbot/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          prompt: imagePrompt,
          chatId: currentChatId 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error del servidor");
      }

      // Guardar el ID de la imagen generada
      if (data.imageId) {
        setLastImageId(data.imageId);
        console.log(`🖼️ Imagen de receta guardada con ID: ${data.imageId}`);
      }

      // Agregar la imagen al chat
      setMessages((prev) => [...prev, {
        from: "bot",
        type: "image",
        text: `Imagen de: ${lastRecipeData.nombre}`,
        imageData: data.image,
      }]);

      toast.dismiss("generating-image");
      toast.success("¡Imagen generada! Ahora puedes guardar la receta.", {
        duration: 3000,
        icon: "🎨",
      });

      // Después de generar la imagen, guardar automáticamente la receta
      setTimeout(() => {
        saveRecipe(false);
      }, 500);

    } catch (error) {
      console.error("Error generando imagen para receta:", error);
      
      toast.dismiss("generating-image");
      
      // Mensaje de error más específico
      let errorMsg = "No se pudo generar la imagen.";
      if (error instanceof Error) {
        if (error.message.includes("filters") || error.message.includes("blocked")) {
          errorMsg = "El contenido fue bloqueado por los filtros. Intenta de nuevo o guarda sin imagen.";
        } else if (error.message.includes("session") || error.message.includes("sesión")) {
          errorMsg = "Tu sesión ha expirado. Por favor, inicia sesión de nuevo.";
        }
      }
      
      toast.error(errorMsg, {
        duration: 4000,
      });
      
      // Ofrecer guardar sin imagen después del error
      setTimeout(() => {
        toast(
          (t) => (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-gray-700">
                ¿Deseas guardar la receta sin imagen?
              </p>
              <button
                onClick={() => {
                  toast.dismiss(t.id);
                  saveRecipe(true);
                }}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Sí, guardar sin imagen
              </button>
            </div>
          ),
          {
            duration: 6000,
            icon: "💾",
          }
        );
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  // Solicitar al bot que genere una imagen
  const requestImageFromBot = async () => {
    if (!lastRecipeData) {
      toast.error("No hay receta disponible", {
        duration: 3000,
      });
      return;
    }

    // Crear mensaje amigable para solicitar imagen
    const requestMessage = `Si`;
    
    // Mostrar toast informativo
    toast.loading("Solicitando imagen al bot...", {
      id: "requesting-image",
      duration: 2000,
    });

    // Agregar mensaje del usuario al chat
    const newMessages = [...messages, { from: "user", text: requestMessage }];
    setMessages(newMessages);

    // Activar loader
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No hay sesión activa");
      }

      // Llamar a la API del chatbot para que procese la solicitud
      const response = await fetch("/api/chatbot/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          message: requestMessage,
          chatId: currentChatId 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error del servidor");
      }

      toast.dismiss("requesting-image");

      // Agregar respuesta del bot (debería incluir la imagen)
      const messageText = data.hasImage ? "" : (data.message || "Lo siento, no pude generar la imagen.");
      
      const botResponse: ChatMessage = {
        from: "bot",
        text: messageText,
        type: data.hasImage ? "image" : "text",
        imageData: data.imageData || undefined,
      };

      // Capturar ID de imagen si se generó
      if (data.hasImage && data.imageId) {
        setLastImageId(data.imageId);
        console.log(`🖼️ Imagen generada con ID: ${data.imageId}`);
        
        toast.success("¡Imagen generada! Ahora puedes guardar la receta.", {
          duration: 3000,
          icon: "🎨",
        });

        // Después de generar la imagen, intentar guardar automáticamente
        setTimeout(() => {
          saveRecipe(false);
        }, 1000);
      } else {
        toast("El bot respondió pero no generó una imagen. Puedes guardar sin imagen.", {
          duration: 4000,
          icon: "ℹ️",
        });
      }

      setMessages((prev) => [...prev, botResponse]);

    } catch (error) {
      console.error("Error solicitando imagen al bot:", error);
      
      toast.dismiss("requesting-image");
      
      let errorMessage = "No se pudo solicitar la imagen al bot.";
      
      if (error instanceof Error) {
        if (error.message.includes("sesión")) {
          errorMessage = "Tu sesión ha expirado. Por favor, inicia sesión de nuevo.";
        }
      }

      toast.error(errorMessage, {
        duration: 3000,
      });

      const botResponse = {
        from: "bot",
        text: errorMessage,
      };
      setMessages((prev) => [...prev, botResponse]);
      
      // Ofrecer guardar sin imagen
      setTimeout(() => {
        toast(
          (t) => (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-gray-700">
                ¿Deseas guardar la receta sin imagen?
              </p>
              <button
                onClick={() => {
                  toast.dismiss(t.id);
                  saveRecipe(true);
                }}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Sí, guardar sin imagen
              </button>
            </div>
          ),
          {
            duration: 6000,
            icon: "�",
          }
        );
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  // Función para guardar una receta del chatbot
  const saveRecipe = async (forceWithoutImage = false) => {
    if (!lastRecipeData) {
      toast.error("No hay ninguna receta para guardar", {
        duration: 3000,
        icon: "📋",
      });
      return;
    }

    // Validar que la receta tenga ingredientes e instrucciones
    if (!lastRecipeData.ingredientes || !lastRecipeData.instrucciones) {
      console.error('❌ Receta incompleta:', lastRecipeData);
      toast.error("La receta está incompleta. Por favor, pide la receta de nuevo con más detalles.", {
        duration: 4000,
        icon: "⚠️",
      });
      return;
    }

    // Si no hay imagen y no se forzó guardar sin imagen, mostrar notificación con opciones
    if (!lastImageId && !forceWithoutImage) {
      toast(
        (t) => (
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2">
              <i className="bi bi-exclamation-triangle-fill text-yellow-600 text-xl"></i>
              <div>
                <p className="font-semibold text-gray-800">
                  No se ha generado una imagen para esta receta
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  ¿Deseas guardarla sin imagen o pedirle al bot que genere una?
                </p>
              </div>
            </div>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => {
                  toast.dismiss(t.id);
                  saveRecipe(true); // Guardar sin imagen
                }}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Guardar sin imagen
              </button>
              <button
                onClick={() => {
                  toast.dismiss(t.id);
                  // Enviar mensaje al chat para que genere imagen
                  requestImageFromBot();
                }}
                className="flex-1 bg-[var(--prim-color)] hover:opacity-90 text-white px-3 py-2 rounded-lg text-sm font-medium transition-opacity"
              >
                Generar imagen
              </button>
            </div>
          </div>
        ),
        {
          duration: 8000,
          style: {
            minWidth: '350px',
            padding: '16px',
          },
        }
      );
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast("Debes iniciar sesión para guardar recetas", {
          icon: "🔐",
          duration: 4000,
          style: {
            border: "1px solid #e5e7eb",
            padding: "12px",
            background: "#fff",
          },
        });
        return;
      }

      // Convertir ingredientes de string a array si es necesario
      let ingredientesArray: string[] = [];
      
      if (typeof lastRecipeData.ingredientes === 'string') {
        // Dividir por saltos de línea y limpiar
        ingredientesArray = lastRecipeData.ingredientes
          .split('\n')
          .map((item: string) => item.trim())
          .filter((item: string) => item.length > 0);
        
        console.log('📋 Ingredientes procesados:', ingredientesArray);
      }

      // Log de debug para verificar datos antes de guardar
      console.log('💾 Guardando receta:', {
        nombre: lastRecipeData.nombre,
        ingredientes_count: ingredientesArray.length,
        instrucciones_length: lastRecipeData.instrucciones.length,
        tiene_imagen: !!lastImageId
      });

      const response = await fetch("/api/chatbot/recipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: lastRecipeData.nombre,
          ingredientes: ingredientesArray,
          instrucciones: lastRecipeData.instrucciones,
          descripcion_visual: lastRecipeData.descripcion_visual || '',
          categoria: lastRecipeData.categoria || 'Receta del ChatBot',
          tiempo_preparacion: lastRecipeData.tiempo_preparacion || '',
          porciones: lastRecipeData.porciones || '',
          id_imagen: lastImageId // Incluir ID de imagen si existe
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          toast("Esta receta ya está guardada en tus favoritos", {
            icon: "ℹ️",
            duration: 3000,
            style: {
              border: "1px solid #fbbf24",
              padding: "12px",
              background: "#fffbeb",
            },
          });
        } else {
          throw new Error(data.error || "Error al guardar receta");
        }
        return;
      }

      toast.success("¡Receta guardada en favoritos!", {
        duration: 3000,
        icon: "💾",
      });
      setLastRecipeData(null); // Limpiar después de guardar
      
    } catch (error) {
      console.error("Error guardando receta:", error);
      toast.error("Hubo un error al guardar la receta. Intenta de nuevo.", {
        duration: 3000,
      });
    }
  };

  // Nuevo chat - Solo prepara la UI, no guarda en DB hasta que el usuario envíe mensaje
  const startNewChat = () => {
    // Limpiar estado para nueva conversación
    setMessages([{ from: "bot", text: "¡Nuevo chat iniciado! 👨‍🍳 Estoy aquí para ayudarte con recetas, ingredientes y todo lo relacionado con cocina mexicana. ¿Qué quieres preparar? 🌮" }]);
    setCurrentChat(null);
    setCurrentChatId(null);
    setIsNewConversation(true); // Marca como nueva conversación sin guardar
    setShowSidebar(false); // Cerrar sidebar en móvil
    setLastRecipeData(null); // Limpiar receta anterior
    setLastImageId(null); // Limpiar imagen anterior
  };

  // Cargar chat guardado
  const loadChat = async (id: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No hay token de sesión");
        return;
      }

      // Limpiar estados de receta al cambiar de chat
      setLastRecipeData(null);
      setLastImageId(null);

      // Intentar cargar desde la base de datos
      const response = await fetch(`/api/chatbot/chats/${id}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        
        // Convertir mensajes de DB al formato del frontend
        const dbMessages = data.messages.map((msg: any) => ({
          from: msg.from,
          text: msg.text,
          type: msg.type,
          timestamp: msg.timestamp,
          // Para imágenes, usar base64 directamente
          imageData: msg.images.length > 0 ? msg.images[0].base64 : undefined
        }));

        setMessages(dbMessages);
        setCurrentChat(id);
        setCurrentChatId(id);
        setIsNewConversation(false); // Es conversación existente
        setShowSidebar(false);
      } else {
        // Fallback a localStorage
        const chat = history.find((c) => c.id === id);
        if (chat) {
          setMessages(chat.chat);
          setCurrentChat(id);
          setCurrentChatId(null); // No está en DB
          setIsNewConversation(false); // Es conversación existente (localStorage)
          setShowSidebar(false);
        }
      }
    } catch (error) {
      console.error("Error cargando chat:", error);
      
      // Fallback a localStorage
      const chat = history.find((c) => c.id === id);
      if (chat) {
        setMessages(chat.chat);
        setCurrentChat(id);
        setCurrentChatId(null);
        setIsNewConversation(false); // Es conversación existente (localStorage)
        setShowSidebar(false);
      }
    }
  };

  // Guardar conversación actual
  useEffect(() => {
    if (!currentChat) return;
    setHistory((prev) =>
      prev.map((chat) =>
        chat.id === currentChat ? { ...chat, chat: messages } : chat
      )
    );
  }, [messages]);

  return (
    <div className="w-full flex flex-col items-center">
      {/* 🟢 MENSAJE DE BIENVENIDA (fuera del chat) */}
      <div className="w-full bg-[var(--prim-light)] border-b border-gray-300 text-[var(--prim-color)] py-4 px-[6%] md:px-[10%] text-center flex-shrink-0">
        <p className="text-sm sm:text-base md:text-[1rem] font-medium leading-relaxed max-w-3xl mx-auto">
          👋 <strong>Bienvenido a SaborBot</strong> — soy tu asistente especializado en{" "}
          <span className="font-semibold">cocina mexicana 🌮</span>, puedo ayudarte con{" "}
          <span className="font-semibold">recetas, ingredientes y técnicas culinarias 🍽️</span>. 
          <br />
          💬 <strong>Escribe tu mensaje abajo para iniciar una nueva conversación</strong> o selecciona un chat anterior.
        </p>
      </div>

      {/* 💬 INTERFAZ DE CHAT */}
      <div className="flex w-full h-[calc(100vh-300px)] px-[5%] md:px-[8%] lg:px-[10%] py-5 gap-6 relative overflow-hidden">
        {/* BOTÓN MENU MÓVIL */}
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="absolute top-5 left-5 z-20 bg-[var(--prim-color)] text-white rounded-full p-3 shadow-md lg:hidden"
        >
          <i className="bi bi-list text-xl" />
        </button>

        {/* COLUMNA IZQUIERDA */}
        <aside
          className={`absolute lg:relative w-3/4 sm:w-2/5 lg:w-1/4 bg-[var(--prim-light)] rounded-2xl p-4 shadow-md flex flex-col transform transition-all duration-500 ease-in-out
          ${showSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} z-10`}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-[var(--prim-color)] Unbounded">Chats</h2>
            <button
              onClick={startNewChat}
              className="bg-[var(--prim-color)] text-white px-3 py-1 rounded-lg text-sm hover:scale-105 transition-transform"
            >
              Nuevo
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2">
            {history.length === 0 && (
              <p className="text-gray-500 text-sm text-center mt-10">
                No hay conversaciones guardadas.
              </p>
            )}
            {history.map((chat) => (
              <button
                key={chat.id}
                onClick={() => loadChat(chat.id)}
                className={`w-full text-left p-3 rounded-lg text-sm transition-all duration-300 ${
                  chat.id === currentChat
                    ? "bg-[var(--prim-color)] text-white scale-[1.02]"
                    : "bg-white hover:bg-[var(--prim-light)] text-gray-700"
                }`}
              >
                {chat.title}
              </button>
            ))}
          </div>
        </aside>

        {/* PANEL PRINCIPAL */}
        <main className="flex-1 bg-[var(--white-color)] border border-gray-200 rounded-2xl shadow-md flex flex-col overflow-hidden">
          {/* CHAT */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.from === "user" ? "justify-end" : "justify-start"
                } animate-chatFade`}
              >
                <div
                  className={`max-w-[75%] px-4 py-2 rounded-2xl shadow-sm text-sm transition-all duration-300 ${
                    msg.from === "user"
                      ? "bg-[var(--prim-color)] text-white rounded-br-none"
                      : "bg-[var(--prim-light)] text-gray-800 rounded-bl-none"
                  }`}
                >
                  {msg.type === "image" ? (
                    <div className="flex flex-col items-center">
                      {msg.imageData ? (
                        <img 
                          src={`data:image/png;base64,${msg.imageData}`}
                          alt="Imagen generada de comida"
                          className="w-[280px] h-[180px] object-cover rounded-lg mb-2 shadow-md"
                        />
                      ) : (
                        <div className="w-[280px] h-[180px] bg-neutral-200 rounded-lg animate-pulse mb-2"></div>
                      )}
                      {msg.text && msg.text.trim() && (
                        <p className="text-xs italic whitespace-pre-wrap">{msg.text}</p>
                      )}
                    </div>
                  ) : (
                    <FormattedText text={msg.text} />
                  )}
                </div>
              </div>
            ))}
            
            {/* Mostrar loader cuando está procesando */}
            {isLoading && (
              <div className="flex justify-start animate-chatFade">
                <div className="max-w-[75%] px-4 py-3 rounded-2xl rounded-bl-none bg-[var(--prim-light)] text-gray-800 shadow-sm">
                  <TypingLoader />
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* INPUT */}
          <div className="border-t p-4 flex items-center gap-3 bg-white">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isLoading && sendMessage()}
              placeholder={isLoading ? "SaborBot está pensando..." : "Escribe un mensaje o descripción..."}
              disabled={isLoading}
              className="flex-1 border rounded-xl px-4 py-2 focus:outline-none focus:border-[var(--prim-color)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            />

            {/* Botón Guardar Receta - solo visible cuando hay receta */}
            {lastRecipeData && (
              <button
                onClick={() => saveRecipe()}
                disabled={isLoading}
                className="bg-green-600 text-white px-4 py-2 rounded-xl hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
                title="Guardar receta en favoritos"
              >
                <i className="bi bi-bookmark-plus" />
                <span className="hidden sm:inline text-sm">Guardar</span>
              </button>
            )}

            <button
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              className="bg-[var(--prim-color)] text-white px-4 py-2 rounded-xl hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <i className="bi bi-send" />
              )}
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
