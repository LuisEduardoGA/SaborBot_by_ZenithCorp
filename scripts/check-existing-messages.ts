import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkExistingMessages() {
  try {
    console.log('🔍 Verificando mensajes existentes en la base de datos...\n');
    
    // Obtener mensajes ordenados por longitud
    const messages = await prisma.$queryRaw`
      SELECT 
        id_mensaje,
        LENGTH(mensaje) as longitud,
        LEFT(mensaje, 100) as inicio,
        RIGHT(mensaje, 100) as final,
        emisor,
        fecha_hora
      FROM mensajes 
      ORDER BY LENGTH(mensaje) DESC 
      LIMIT 10
    ` as any[];

    if (messages.length === 0) {
      console.log('❌ No se encontraron mensajes en la base de datos');
      return;
    }

    console.log('📊 Top 10 mensajes más largos:\n');
    
    messages.forEach((msg, index) => {
      console.log(`${index + 1}. Mensaje ID: ${msg.id_mensaje}`);
      console.log(`   Longitud: ${msg.longitud} caracteres`);
      console.log(`   Emisor: ${msg.emisor}`);
      console.log(`   Fecha: ${msg.fecha_hora}`);
      console.log(`   Inicio: "${msg.inicio}"`);
      console.log(`   Final: "${msg.final}"`);
      console.log('   ---');
    });

    // Verificar si hay mensajes sospechosamente cortados
    const suspiciousMessages = messages.filter(msg => {
      const text = msg.inicio + msg.final;
      return text.length > 150 && !text.includes('.') && !text.includes('!') && !text.includes('?');
    });

    if (suspiciousMessages.length > 0) {
      console.log('\n⚠️  Mensajes sospechosos de estar cortados:');
      suspiciousMessages.forEach(msg => {
        console.log(`- ID ${msg.id_mensaje}: ${msg.longitud} caracteres, no termina con puntuación`);
      });
    } else {
      console.log('\n✅ No se detectaron mensajes obviamente cortados');
    }

    // Buscar mensajes que terminen abruptamente
    const abruptMessages = await prisma.$queryRaw`
      SELECT id_mensaje, LENGTH(mensaje) as longitud, RIGHT(mensaje, 20) as final
      FROM mensajes 
      WHERE RIGHT(mensaje, 1) NOT IN ('.', '!', '?', '🍴', '🌮', '🔥', '🍽️', '👨‍🍳')
      AND LENGTH(mensaje) > 100
      ORDER BY LENGTH(mensaje) DESC
      LIMIT 5
    ` as any[];

    if (abruptMessages.length > 0) {
      console.log('\n⚠️  Mensajes que terminan abruptamente (sin puntuación):');
      abruptMessages.forEach(msg => {
        console.log(`- ID ${msg.id_mensaje}: ${msg.longitud} chars, termina en: "${msg.final}"`);
      });
    }

  } catch (error) {
    console.error('❌ Error verificando mensajes:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkExistingMessages();