import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from "next/server";

const prisma = new PrismaClient();

async function testFullFlow() {
  try {
    console.log('🧪 Probando flujo completo: Chat -> DB -> API -> Frontend');
    
    // 1. Crear un chat de prueba
    const testChat = await prisma.historial.create({
      data: {
        id_usuario: 1,
        nombre_conversacion: 'Test Long Message Flow'
      }
    });
    
    console.log(`✅ Chat creado con ID: ${testChat.id_historial}`);
    
    // 2. Crear un mensaje muy largo (simular respuesta del ChatBot)
    const longMessage = `Aquí tienes una receta detallada de Cochinita Pibil:

## Ingredientes para la Cochinita Pibil:

### Para la carne:
- 2 kg de lomo de cerdo (cortado en trozos grandes)
- 150g de achiote en pasta
- 1/2 taza de jugo de naranja agria (o substituto con jugo de naranja dulce y limón)
- 1/4 taza de vinagre blanco
- 8 dientes de ajo machacados
- 2 cucharaditas de orégano seco
- 1 cucharadita de comino molido
- 1 cucharadita de pimienta negra molida
- Sal al gusto

### Para acompañar:
- Hojas de plátano (para envolver)
- Cebolla morada fileteada
- Chiles habaneros
- Tortillas de maíz
- Frijoles refritos

## Preparación paso a paso:

### Paso 1: Preparar la marinada
1. En un tazón grande, disuelve la pasta de achiote con el jugo de naranja agria y el vinagre.
2. Añade los ajos machacados, orégano, comino, pimienta y sal.
3. Mezcla muy bien hasta obtener una pasta homogénea de color rojo intenso.

### Paso 2: Marinar la carne
1. Coloca los trozos de cerdo en un recipiente grande.
2. Cubre completamente la carne con la marinada de achiote.
3. Asegúrate de que todos los trozos queden bien impregnados.
4. Tapa y refrigera por al menos 4 horas, preferiblemente toda la noche.

### Paso 3: Preparar las hojas de plátano
1. Pasa las hojas de plátano por fuego directo para ablandarlas.
2. Límpialas con un paño húmedo.
3. Córtalas en trozos grandes para envolver la carne.

### Paso 4: Cocinar la cochinita
1. Precalienta el horno a 170°C (340°F).
2. Coloca la carne marinada sobre las hojas de plátano.
3. Envuelve completamente formando paquetes bien sellados.
4. Coloca en una charola para hornear.
5. Hornea por 3-4 horas hasta que la carne esté muy tierna.

### Paso 5: Preparar la cebolla encurtida
1. Filetea finamente la cebolla morada.
2. Colócala en agua hirviendo por 2 minutos.
3. Escurre y mezcla con jugo de naranja agria y sal.
4. Deja reposar 30 minutos.

### Paso 6: Servir
1. Deshebra la carne cocida con dos tenedores.
2. Calienta las tortillas de maíz.
3. Sirve la cochinita en las tortillas.
4. Acompaña con cebolla encurtida, chile habanero y frijoles.

## Tips importantes:

- **La clave está en el achiote**: Asegúrate de usar achiote de buena calidad, ya que es el ingrediente que le da el sabor y color característico.
- **Tiempo de marinado**: Mientras más tiempo marines la carne, más intenso será el sabor.
- **Cocción lenta**: La cochinita debe cocinarse a temperatura baja por mucho tiempo para que quede tierna.
- **Hojas de plátano**: Si no encuentras hojas de plátano, puedes usar papel aluminio, pero las hojas le dan un sabor especial.

## Historia de la Cochinita Pibil:

Este platillo tradicional de la península de Yucatán tiene sus raíces en la cocina maya prehispánica. Originalmente se cocinaba en un horno subterráneo llamado "pib", de donde deriva su nombre. Los mayas ya utilizaban el achiote para cocinar la carne de venado o jabalí. Con la llegada de los españoles, se introdujo el cerdo, dando origen a la receta que conocemos hoy.

La cochinita pibil es considerada Patrimonio Cultural Inmaterial de Yucatán y es uno de los platillos más representativos de la gastronomía mexicana a nivel internacional.

¡Disfruta de esta deliciosa receta que lleva siglos deleitando paladares! 🌮🔥`;

    console.log(`📏 Longitud del mensaje original: ${longMessage.length} caracteres`);
    
    // 3. Guardar en base de datos
    const savedMessage = await prisma.mensajes.create({
      data: {
        id_historial: testChat.id_historial,
        emisor: 'bot',
        mensaje: longMessage,
        tipo_mensaje: 'text'
      }
    });
    
    console.log(`✅ Mensaje guardado con ID: ${savedMessage.id_mensaje}`);
    
    // 4. Recuperar desde la base de datos (simulando la API)
    const retrievedMessage = await prisma.mensajes.findUnique({
      where: { id_mensaje: savedMessage.id_mensaje },
      include: {
        imagenes: true
      }
    });
    
    if (retrievedMessage) {
      console.log(`📏 Longitud recuperada de DB: ${retrievedMessage.mensaje.length} caracteres`);
      console.log(`🔍 ¿Se cortó en DB?: ${longMessage.length !== retrievedMessage.mensaje.length ? '❌ SÍ' : '✅ NO'}`);
      
      // 5. Simular el formato de la API
      const formattedMessage = {
        id: retrievedMessage.id_mensaje,
        from: retrievedMessage.emisor,
        text: retrievedMessage.mensaje,
        type: retrievedMessage.tipo_mensaje,
        timestamp: retrievedMessage.fecha_hora,
        images: retrievedMessage.imagenes
      };
      
      console.log(`📏 Longitud en formato API: ${formattedMessage.text.length} caracteres`);
      console.log(`🔍 ¿Se cortó en API?: ${longMessage.length !== formattedMessage.text.length ? '❌ SÍ' : '✅ NO'}`);
      
      // 6. Verificar si hay caracteres especiales que puedan causar problemas
      const hasSpecialChars = /[^\x00-\x7F]/.test(longMessage);
      console.log(`🔤 ¿Tiene caracteres especiales?: ${hasSpecialChars ? '✅ SÍ' : '❌ NO'}`);
      
      // 7. Mostrar los primeros y últimos caracteres para verificar truncamiento
      console.log(`\n📄 Primeros 100 caracteres salvados:`);
      console.log(`"${retrievedMessage.mensaje.substring(0, 100)}"`);
      console.log(`\n📄 Últimos 100 caracteres salvados:`);
      console.log(`"${retrievedMessage.mensaje.substring(retrievedMessage.mensaje.length - 100)}"`);
      
      if (longMessage.length !== retrievedMessage.mensaje.length) {
        console.log(`\n❌ TRUNCAMIENTO DETECTADO:`);
        console.log(`Original: ${longMessage.length} caracteres`);
        console.log(`Guardado: ${retrievedMessage.mensaje.length} caracteres`);
        console.log(`Perdidos: ${longMessage.length - retrievedMessage.mensaje.length} caracteres`);
      }
    }
    
    // Limpiar datos de prueba
    await prisma.mensajes.delete({
      where: { id_mensaje: savedMessage.id_mensaje }
    });
    
    await prisma.historial.delete({
      where: { id_historial: testChat.id_historial }
    });
    
    console.log('\n🧹 Datos de prueba eliminados');
    
  } catch (error) {
    console.error('❌ Error en la prueba:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testFullFlow();