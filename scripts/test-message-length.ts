import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testMessageLength() {
  try {
    console.log('🧪 Probando guardar mensaje largo...');
    
    // Crear un mensaje de prueba muy largo
    const longMessage = 'Este es un mensaje de prueba muy largo. '.repeat(500); // ~17,500 caracteres
    console.log(`📏 Longitud del mensaje: ${longMessage.length} caracteres`);
    
    // Buscar un historial existente o crear uno de prueba
    let testChat = await prisma.historial.findFirst({
      orderBy: { fecha_creacion: 'desc' }
    });
    
    if (!testChat) {
      console.log('📝 No hay historial, creando uno de prueba...');
      testChat = await prisma.historial.create({
        data: {
          id_usuario: 1, // Usuario de prueba
          nombre_conversacion: 'Test Message Length'
        }
      });
    }
    
    console.log(`🔗 Usando historial ID: ${testChat.id_historial}`);
    
    // Guardar mensaje largo
    const savedMessage = await prisma.mensajes.create({
      data: {
        id_historial: testChat.id_historial,
        emisor: 'bot',
        mensaje: longMessage,
        tipo_mensaje: 'text'
      }
    });
    
    console.log(`✅ Mensaje guardado con ID: ${savedMessage.id_mensaje}`);
    
    // Recuperar y verificar
    const retrievedMessage = await prisma.mensajes.findUnique({
      where: { id_mensaje: savedMessage.id_mensaje }
    });
    
    if (retrievedMessage) {
      console.log(`📏 Longitud original: ${longMessage.length}`);
      console.log(`📏 Longitud guardada: ${retrievedMessage.mensaje.length}`);
      console.log(`🔍 ¿Se cortó?: ${longMessage.length !== retrievedMessage.mensaje.length ? '❌ SÍ' : '✅ NO'}`);
      
      if (longMessage.length !== retrievedMessage.mensaje.length) {
        console.log(`📄 Primeros 100 caracteres guardados: "${retrievedMessage.mensaje.substring(0, 100)}"`);
        console.log(`📄 Últimos 100 caracteres guardados: "${retrievedMessage.mensaje.substring(retrievedMessage.mensaje.length - 100)}"`);
      }
    }
    
    // Limpiar el mensaje de prueba
    await prisma.mensajes.delete({
      where: { id_mensaje: savedMessage.id_mensaje }
    });
    
    console.log('🧹 Mensaje de prueba eliminado');
    
  } catch (error) {
    console.error('❌ Error en la prueba:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testMessageLength();