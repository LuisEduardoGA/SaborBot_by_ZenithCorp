import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAndFixMessageColumn() {
  try {
    // Ejecutar SQL para verificar y cambiar el tipo de columna
    console.log("🔍 Verificando estructura actual de la tabla mensajes...");
    
    // Verificar el tipo actual
    const result = await prisma.$queryRaw`
      SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'saborbot_db' 
      AND TABLE_NAME = 'mensajes' 
      AND COLUMN_NAME = 'mensaje'
    ` as Array<{COLUMN_NAME: string, DATA_TYPE: string, CHARACTER_MAXIMUM_LENGTH: number | null}>;

    console.log("📊 Estructura actual:", result);

    if (result.length > 0) {
      const column = result[0];
      console.log(`📝 Tipo actual: ${column.DATA_TYPE}, Longitud máxima: ${column.CHARACTER_MAXIMUM_LENGTH}`);
      
      if (column.DATA_TYPE !== 'longtext') {
        console.log("🔧 Cambiando a LONGTEXT...");
        
        await prisma.$executeRaw`
          ALTER TABLE mensajes 
          MODIFY COLUMN mensaje LONGTEXT
        `;
        
        console.log("✅ Campo mensaje cambiado a LONGTEXT exitosamente");
        
        // Verificar el cambio
        const newResult = await prisma.$queryRaw`
          SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH 
          FROM INFORMATION_SCHEMA.COLUMNS 
          WHERE TABLE_SCHEMA = 'saborbot_db' 
          AND TABLE_NAME = 'mensajes' 
          AND COLUMN_NAME = 'mensaje'
        ` as Array<{COLUMN_NAME: string, DATA_TYPE: string, CHARACTER_MAXIMUM_LENGTH: number | null}>;
        
        console.log("📊 Nueva estructura:", newResult);
      } else {
        console.log("✅ El campo ya es LONGTEXT");
      }
    }

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAndFixMessageColumn();