/**
 * Sistema de contexto conversacional para SaborBot
 * Extrae información sobre platillos y temas culinarios del historial de conversación
 */

interface ConversationContext {
  currentDish?: string;
  currentIngredient?: string;
  currentTechnique?: string;
  currentRecipe?: string;
  confidence: number;
  lastMention: string;
  visualDescription?: string; // Descripción visual extraída de respuestas del bot
}

/**
 * Extrae el contexto culinario de un mensaje individual
 */
function extractCulinaryContext(message: string): Partial<ConversationContext> {
  const lowerMessage = message.toLowerCase();
  
  // Platillos mexicanos comunes (ordenados por especificidad)
  const mexicanDishes = [
    'mole poblano', 'chiles rellenos', 'chile relleno', 'tacos al pastor', 
    'cochinita pibil', 'chiles en nogada', 'pescado a la veracruzana',
    'caldo tlalpeño', 'sopa de tortilla', 'caldo de pollo', 'huevos con jamón',
    'huevo con jamón', 'huevos con jamon', 'huevo con jamon', 'pizza', 'pizza mexicana',
    'mole', 'tacos', 'tamales', 'pozole', 'enchiladas', 'quesadillas', 
    'quesadilla', 'barbacoa', 'carnitas', 'flautas', 'sopes', 'huaraches', 
    'tlayudas', 'elote', 'esquites', 'guacamole', 'salsa', 'tortas',
    'cemitas', 'molletes', 'chilaquiles', 'menudo', 'birria', 'cocido'
  ];

  // Ingredientes principales
  const ingredients = [
    'chile', 'chiles', 'tomate', 'cebolla', 'ajo', 'cilantro',
    'limón', 'aguacate', 'queso', 'frijoles', 'arroz', 'maíz',
    'tortilla', 'masa', 'harina', 'pollo', 'res', 'cerdo',
    'pescado', 'camarón', 'epazote', 'nopales', 'tomatillo',
    'huevo', 'huevos', 'jamón', 'jamon'
  ];

  // Técnicas culinarias
  const techniques = [
    'asar', 'freír', 'cocer', 'hervir', 'guisar', 'estofar',
    'hornear', 'tostar', 'moler', 'licuar', 'mezclar', 'batir',
    'marinar', 'sazonar', 'condimentar', 'sofreír'
  ];

  let context: Partial<ConversationContext> = { confidence: 0 };

  // Buscar platillos (mayor prioridad)
  for (const dish of mexicanDishes) {
    if (lowerMessage.includes(dish)) {
      context.currentDish = dish;
      context.confidence = 0.9;
      context.lastMention = dish;
      console.log(`🍳 Platillo detectado: "${dish}" en mensaje: "${message}"`);
      break;
    }
  }

  // Si no encontró platillo exacto, buscar combinaciones comunes
  if (!context.currentDish) {
    // Detectar "huevo(s) con jamón" aunque no esté en la lista exacta
    if ((lowerMessage.includes('huevo') || lowerMessage.includes('huevos')) && 
        (lowerMessage.includes('jamón') || lowerMessage.includes('jamon'))) {
      context.currentDish = 'huevos con jamón';
      context.confidence = 0.9;
      context.lastMention = 'huevos con jamón';
      console.log(`🍳 Combinación detectada: "huevos con jamón" en mensaje: "${message}"`);
    }
  }

  // Si no encontró platillo, buscar ingredientes
  if (!context.currentDish) {
    for (const ingredient of ingredients) {
      if (lowerMessage.includes(ingredient)) {
        context.currentIngredient = ingredient;
        context.confidence = 0.6;
        context.lastMention = ingredient;
        console.log(`🥬 Ingrediente detectado: "${ingredient}" en mensaje: "${message}"`);
        break;
      }
    }
  }

  // Buscar técnicas culinarias
  for (const technique of techniques) {
    if (lowerMessage.includes(technique)) {
      context.currentTechnique = technique;
      if (!context.confidence) context.confidence = 0.4;
      break;
    }
  }

  return context;
}

/**
 * Extrae la descripción visual de un mensaje del bot
 */
function extractVisualDescription(message: string): string | undefined {
  const visualMatch = message.match(/\[VISUAL:\s*([^\]]+)\]/i);
  if (visualMatch && visualMatch[1]) {
    const description = visualMatch[1].trim();
    console.log(`🎨 Descripción visual extraída: "${description}"`);
    return description;
  }
  return undefined;
}

/**
 * Analiza el historial de mensajes para obtener el contexto actual
 */
export function analyzeConversationContext(messages: Array<{mensaje: string, emisor: string, fecha_hora: Date}>): ConversationContext {
  let overallContext: ConversationContext = {
    confidence: 0,
    lastMention: ''
  };

  // Procesar mensajes del más reciente al más antiguo
  const recentMessages = messages
    .sort((a, b) => b.fecha_hora.getTime() - a.fecha_hora.getTime())
    .slice(0, 10); // Solo los últimos 10 mensajes

  // Buscar descripción visual en los mensajes más recientes del bot
  for (const msg of recentMessages) {
    if (msg.emisor === 'bot') {
      const visualDesc = extractVisualDescription(msg.mensaje);
      if (visualDesc && !overallContext.visualDescription) {
        overallContext.visualDescription = visualDesc;
        console.log(`🎨 Usando descripción visual del bot: "${visualDesc.substring(0, 100)}..."`);
      }
    }
  }

  for (let i = 0; i < recentMessages.length; i++) {
    const msg = recentMessages[i];
    const context = extractCulinaryContext(msg.mensaje);
    
    if (context.confidence && context.confidence > 0) {
      // Dar más peso a mensajes más recientes
      const timeWeight = Math.max(0.3, 1 - (i * 0.1));
      
      // Dar MUCHO menos peso a mensajes del bot (solo 30%)
      // Los mensajes del usuario tienen prioridad
      const senderWeight = msg.emisor === 'user' ? 1.0 : 0.3;
      
      const weightedConfidence = context.confidence * timeWeight * senderWeight;
      
      console.log(`📊 Mensaje ${i} (${msg.emisor}): "${context.lastMention}" - confianza: ${weightedConfidence.toFixed(2)} (original: ${context.confidence}, time: ${timeWeight}, sender: ${senderWeight})`);
      
      if (weightedConfidence > overallContext.confidence) {
        overallContext = {
          ...context,
          confidence: weightedConfidence,
          lastMention: context.lastMention || '',
          visualDescription: overallContext.visualDescription // Preservar la descripción visual
        } as ConversationContext;
        console.log(`✅ Nuevo contexto principal: "${overallContext.lastMention}"`);
      }
    }
  }

  return overallContext;
}

/**
 * Genera un prompt de imagen basado en el contexto conversacional
 */
export function generateContextualImagePrompt(context: ConversationContext, userRequest: string): string {
  const baseRequest = userRequest.toLowerCase();
  
  console.log(`🎯 Generando prompt contextual para: "${userRequest}" con contexto: ${context.currentDish || context.lastMention}`);
  
  // Si hay una descripción visual del bot, usarla con máxima prioridad
  if (context.visualDescription) {
    console.log(`✨ Usando descripción visual proporcionada por el bot`);
    return context.visualDescription;
  }
  
  // Verificar si la solicitud es genérica
  const genericRequests = ['como se ve', 'cómo se ve', 'muestra', 'imagen', 'foto', 've', 'genera', 'generar', 'crear'];
  const isGenericRequest = genericRequests.some(generic => baseRequest.includes(generic));

  console.log(`🔍 Es solicitud genérica: ${isGenericRequest}`);

  // Excluir casos donde "una/un/de" son parte de frases genéricas
  const isReallyGeneric = (
    baseRequest.match(/^(genera|crear|hacer)\s+(una?|la)?\s*(imagen|foto)$/i) ||
    baseRequest.match(/^(como|cómo)\s+se\s+ve/i) ||
    baseRequest.match(/^(muestra|enseña)/i) ||
    baseRequest === 'imagen' ||
    baseRequest === 'foto'
  );

  if (isReallyGeneric) {
    console.log(`✅ Confirmado como solicitud realmente genérica`);
  }

  // Si el usuario especificó qué quiere ver (pero no es una frase genérica)
  if (!isReallyGeneric && (
      baseRequest.includes(' de ') || 
      baseRequest.includes(' del ') || 
      baseRequest.includes(' la ') || 
      baseRequest.includes(' un ') || 
      baseRequest.includes(' una ')
  )) {
    console.log(`� Usuario especificó qué mostrar, usando mensaje original`);
    return userRequest;
  }

  if (isGenericRequest || isReallyGeneric || baseRequest.length < 20) {
    // Para solicitudes genéricas, usar el contexto más específico disponible
    // Umbrales reducidos para ser más permisivos con el contexto
    if (context.currentDish && context.confidence > 0.5) {
      const result = `${context.currentDish} mexicano tradicional bien presentado`;
      console.log(`🍳 Usando platillo del contexto: "${result}"`);
      return result;
    }

    if (context.currentRecipe && context.confidence > 0.4) {
      const result = `${context.currentRecipe} presentado de forma atractiva`;
      console.log(`📄 Usando receta del contexto: "${result}"`);
      return result;
    }

    if (context.currentIngredient && context.confidence > 0.3) {
      const result = `platillo mexicano tradicional con ${context.currentIngredient}`;
      console.log(`🥬 Usando ingrediente del contexto: "${result}"`);
      return result;
    }

    // Fallback: usar el término más reciente mencionado
    if (context.lastMention && context.confidence > 0.2) {
      const result = `${context.lastMention} comida mexicana auténtica`;
      console.log(`🔄 Usando última mención: "${result}"`);
      return result;
    }
  }

  // Para cualquier otra solicitud, mantener el mensaje original
  console.log(`📝 Manteniendo mensaje original: "${userRequest}"`);
  return userRequest || 'platillo mexicano tradicional';
}

/**
 * Detecta si una solicitud de imagen puede beneficiarse del contexto
 */
export function needsContextualHelp(userMessage: string): boolean {
  const lowerMessage = userMessage.toLowerCase().trim();
  
  console.log(`🔍 Evaluando needsContextualHelp para: "${userMessage}"`);
  
  // Frases exactas que indican solicitud genérica de imagen
  const exactGenericPhrases = [
    'como se ve', 'cómo se ve', 'que tal se ve', 'qué tal se ve',
    'muestra', 'muéstrame', 'imagen', 'foto', 've', 'ver',
    'enseña', 'enséñame', 'visualiza', 'ejemplo',
    'genera una imagen', 'generar imagen', 'crear imagen', 'hacer imagen'
  ];

  // Verificar frases exactas o muy cortas que necesitan contexto
  const isExactGeneric = exactGenericPhrases.some(phrase => {
    const matches = lowerMessage === phrase || 
           lowerMessage === phrase + '?' || 
           lowerMessage === phrase + '.' ||
           lowerMessage.startsWith(phrase + ' ') ||
           lowerMessage.endsWith(' ' + phrase);
    
    if (matches) {
      console.log(`✅ Coincide con frase genérica: "${phrase}"`);
    }
    return matches;
  });

  // Verificar si es una pregunta muy corta sobre visualización
  const isShortVisualQuestion = (
    lowerMessage.length < 20 && 
    (lowerMessage.includes('ve') || lowerMessage.includes('muestra') || lowerMessage.includes('imagen'))
  );

  if (isShortVisualQuestion) {
    console.log(`📏 Es pregunta visual corta (${lowerMessage.length} chars)`);
  }

  // No usar contexto si ya especifica qué mostrar
  // Pero excluir casos como "genera UNA imagen" donde "una" no especifica qué mostrar
  const hasSpecificRequest = (
    (lowerMessage.includes(' de ') && !lowerMessage.match(/imagen de$/)) ||
    lowerMessage.includes(' del ') || 
    (lowerMessage.includes(' la ') && !lowerMessage.match(/imagen$/)) ||
    (lowerMessage.includes(' un ') && !lowerMessage.match(/(genera|crear|hacer) una? (imagen|foto)/)) ||
    (lowerMessage.includes(' una ') && !lowerMessage.match(/(genera|crear|hacer) una? (imagen|foto)/)) ||
    lowerMessage.includes(' este ') ||
    lowerMessage.includes(' esta ')
  );

  if (hasSpecificRequest) {
    console.log(`🚫 Ya tiene solicitud específica, no usar contexto`);
  }

  const result = (isExactGeneric || isShortVisualQuestion) && !hasSpecificRequest;
  console.log(`📊 Resultado needsContextualHelp: ${result} (exactGeneric: ${isExactGeneric}, shortVisual: ${isShortVisualQuestion}, hasSpecific: ${hasSpecificRequest})`);
  
  return result;
}