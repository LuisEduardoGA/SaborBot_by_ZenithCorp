/**
 * Detecta si el usuario está solicitando una imagen basándose en el contexto del mensaje
 */
export function detectImageRequest(message: string, contextualPrompt?: string): { 
  wantsImage: boolean; 
  imagePrompt?: string;
  confidence: number;
  usedContext?: boolean;
} {
  const lowerMessage = message.toLowerCase();
  
  // Palabras clave directas para generar imagen
  const directImageKeywords = [
    'genera una imagen',
    'muestra una imagen',
    'crear imagen',
    'generar imagen',
    'hacer imagen',
    'imagen de',
    'foto de',
    'muéstrame',
    'enséñame',
    'visualiza',
    'cómo se ve',
    'como se ve',
    'quiero ver',
    'ver imagen',
    'ver foto'
  ];

  // Palabras de contexto culinario que sugieren imagen
  const culinaryImageContext = [
    'plato',
    'receta',
    'comida',
    'platillo',
    'preparación',
    'ingredientes',
    'presentación',
    'decoración',
    'montaje',
    'empaque',
    'emplatado'
  ];

  // Verbos que combinados con contexto culinario sugieren imagen
  const visualVerbs = [
    'muestra',
    'enseña',
    'presenta',
    'visualiza',
    'ejemplo',
    'referencia'
  ];

  let confidence = 0;
  let imagePrompt = '';

  // Verificar palabras clave directas
  for (const keyword of directImageKeywords) {
    if (lowerMessage.includes(keyword)) {
      confidence = 0.9;
      // Extraer el prompt después de la palabra clave
      const keywordIndex = lowerMessage.indexOf(keyword);
      imagePrompt = message.substring(keywordIndex + keyword.length).trim();
      if (!imagePrompt) {
        imagePrompt = message; // Si no hay texto después, usar todo el mensaje
      }
      break;
    }
  }

  // Verificar combinaciones de verbos visuales + contexto culinario
  if (confidence < 0.5) {
    const hasVisualVerb = visualVerbs.some(verb => lowerMessage.includes(verb));
    const hasCulinaryContext = culinaryImageContext.some(context => lowerMessage.includes(context));
    
    if (hasVisualVerb && hasCulinaryContext) {
      confidence = 0.7;
      imagePrompt = message;
    }
  }

  // Verificar patrones específicos de recetas
  const recipePatterns = [
    /como (se )?ve .+/i,
    /cómo (se )?ve .+/i,
    /qué tal se ve .+/i,
    /quiero ver .+/i,
    /ejemplo de .+/i,
    /referencia de .+/i,
    /(receta|platillo|plato) de .+ (imagen|foto|visual)/i
  ];

  if (confidence < 0.5) {
    for (const pattern of recipePatterns) {
      if (pattern.test(message)) {
        confidence = 0.8;
        imagePrompt = message;
        break;
      }
    }
  }

  // Usar contexto para solicitudes genéricas
  let finalPrompt = imagePrompt || message;
  let usedContext = false;

  // Detectar si es una solicitud genérica que debe usar contexto
  if (contextualPrompt && confidence > 0.6) {
    const genericPatterns = [
      /^(como se ve|cómo se ve)[\?\.]*$/i,
      /^(muestra|imagen|foto|ver|ve)[\?\.]*$/i,
      /^(genera una imagen|generar imagen|crear imagen|hacer imagen)[\?\.]*$/i,
      /^(muéstrame|enséñame|enseña)[\?\.]*$/i,
      /^(ejemplo|referencia|visualiza)[\?\.]*$/i
    ];
    
    const isGenericRequest = genericPatterns.some(pattern => pattern.test(message.trim()));
    
    if (isGenericRequest) {
      finalPrompt = contextualPrompt;
      confidence = Math.max(confidence, 0.9);
      usedContext = true;
      console.log(`🔄 Usando contexto para solicitud genérica: "${message}" -> "${contextualPrompt}"`);
    } else if (!imagePrompt || imagePrompt.trim().length < 10) {
      // Solo si no hay prompt específico y la solicitud es muy corta
      finalPrompt = contextualPrompt;
      usedContext = true;
      console.log(`🔄 Usando contexto para prompt corto: "${imagePrompt}" -> "${contextualPrompt}"`);
    }
  }

  return {
    wantsImage: confidence > 0.6,
    imagePrompt: finalPrompt,
    confidence,
    usedContext
  };
}

/**
 * Mejora un prompt para generar imágenes de comida mexicana
 */
export function enhanceImagePrompt(originalPrompt: string): string {
  const lowerPrompt = originalPrompt.toLowerCase();
  
  // Descripciones específicas para platillos que el modelo confunde
  const specificDescriptions: Record<string, string> = {
    'chilaquiles': 'chilaquiles verdes con tortillas fritas en salsa verde, queso fresco y crema, traditional Mexican breakfast dish with fried tortilla chips in green salsa',
    'mole poblano': 'mole poblano dark brown sauce with sesame seeds over chicken, complex Mexican chocolate-chili sauce',
    'tacos': 'Mexican street tacos with corn tortillas, meat, cilantro and onions',
    'pozole': 'pozole Mexican hominy soup with pork or chicken, red or white broth',
    'enchiladas': 'rolled tortillas covered in sauce and cheese, Mexican enchiladas',
    'tamales': 'corn dough steamed in corn husks, Mexican tamales',
    'cochinita pibil': 'slow-roasted pork in orange achiote marinade, Yucatan style',
    'huevos con jamón': 'scrambled eggs with diced ham, Mexican breakfast'
  };

  // Buscar si el prompt menciona algún platillo específico
  for (const [dish, description] of Object.entries(specificDescriptions)) {
    if (lowerPrompt.includes(dish)) {
      return `${description}, plato mexicano auténtico servido en vajilla tradicional, fotografía gastronómica profesional, iluminación natural, colores vibrantes y apetitosos, alta calidad, 4k`;
    }
  }
  
  // Si ya menciona aspectos visuales específicos, mantenerlo
  const hasSpecificVisuals = [
    'presentación', 'plato', 'servido', 'decorado', 
    'colores', 'textura', 'ingredientes visibles'
  ].some(visual => lowerPrompt.includes(visual));

  if (hasSpecificVisuals) {
    return `${originalPrompt}, comida mexicana auténtica, fotografía profesional de alimentos, alta calidad gastronómica`;
  }

  // Mejorar el prompt básico
  return `${originalPrompt}, plato mexicano bien presentado, ingredientes frescos y coloridos, servido en vajilla tradicional, fotografía gastronómica profesional, iluminación natural, colores vibrantes y apetitosos`;
}