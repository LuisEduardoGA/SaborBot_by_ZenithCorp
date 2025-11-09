/**
 * Sistema de flujo de solicitud de imágenes
 * Maneja el flujo donde el bot pregunta si el usuario quiere una imagen
 * y detecta respuestas afirmativas del usuario
 */

/**
 * Detecta si el bot preguntó si el usuario quiere una imagen
 */
export function botAskedAboutImage(botMessage: string): boolean {
  const lowerMessage = botMessage.toLowerCase();
  
  // Patrones que indican que el bot está preguntando sobre generar imagen
  const askPatterns = [
    '¿te gustaría que genere una imagen',
    '¿quieres que genere una imagen',
    '¿deseas que genere una imagen',
    '¿quieres ver una imagen',
    '¿te gustaría ver una imagen',
    '¿genero una imagen',
    '¿generar una imagen',
    'quieres que genere',
    'te gustaría que genere'
  ];
  
  const asked = askPatterns.some(pattern => lowerMessage.includes(pattern));
  
  if (asked) {
    console.log(`🤖 Bot preguntó sobre generar imagen`);
  }
  
  return asked;
}

/**
 * Detecta si el usuario respondió afirmativamente a la pregunta del bot
 */
export function userRespondedYes(userMessage: string, previousBotAsked: boolean): boolean {
  if (!previousBotAsked) {
    console.log(`❌ No se detectó pregunta previa del bot sobre imagen`);
    return false;
  }
  
  const lowerMessage = userMessage.toLowerCase().trim();
  
  // Respuestas afirmativas comunes
  const affirmativePatterns = [
    'sí', 'si', 'síp', 'sip', 'sep', 'yes',
    'claro', 'por favor', 'ok', 'okay', 'dale', 
    'va', 'sale', 'simón', 'arre', 'órale',
    'adelante', 'genial', 'perfecto', 'excelente',
    'me gustaría', 'quiero', 'hazlo', 'genera',
    'por supuesto', 'desde luego', 'obvio'
  ];
  
  // Detectar respuestas cortas afirmativas (menos de 30 caracteres)
  const isShortAffirmative = lowerMessage.length < 30 && 
    affirmativePatterns.some(pattern => {
      // Coincidencia exacta o que empiece con el patrón
      return lowerMessage === pattern || 
             lowerMessage === pattern + '!' ||
             lowerMessage === pattern + '.' ||
             lowerMessage.startsWith(pattern + ' ') ||
             lowerMessage.startsWith(pattern + ',');
    });
  
  if (isShortAffirmative) {
    console.log(`✅ Usuario respondió afirmativamente: "${userMessage}"`);
    return true;
  }
  
  // Detectar respuestas negativas para descartarlas explícitamente
  const negativePatterns = ['no', 'nop', 'nope', 'nel', 'nanai', 'tampoco', 'para nada'];
  const isNegative = negativePatterns.some(pattern => 
    lowerMessage === pattern || 
    lowerMessage.startsWith(pattern + ' ') ||
    lowerMessage.startsWith(pattern + ',')
  );
  
  if (isNegative) {
    console.log(`❌ Usuario respondió negativamente: "${userMessage}"`);
    return false;
  }
  
  console.log(`⚠️ Respuesta del usuario no es claramente afirmativa: "${userMessage}"`);
  return false;
}

/**
 * Verifica si el último mensaje del bot preguntó sobre generar imagen
 */
export function checkIfBotAskedInConversation(messages: Array<{mensaje: string, emisor: string, fecha_hora: Date}>): boolean {
  // Buscar el mensaje más reciente del bot
  const sortedMessages = messages
    .sort((a, b) => b.fecha_hora.getTime() - a.fecha_hora.getTime());
  
  const lastBotMessage = sortedMessages.find(msg => msg.emisor === 'bot');
  
  if (lastBotMessage) {
    return botAskedAboutImage(lastBotMessage.mensaje);
  }
  
  return false;
}
