// app/api/forgot-password/route.ts
import { prisma } from '@/lib/prisma';
import { emailService } from '@/lib/email/emailService';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return Response.json(
        { error: 'El correo electrónico es requerido' },
        { status: 400 }
      );
    }

    // 🧠 Validar formato de correo
    const emailRegex = /^[\w.%+-]+@(gmail\.com|hotmail\.com|outlook\.com|yahoo\.com)$/i;
    if (!emailRegex.test(email)) {
      return Response.json(
        {
          error: 'Ingresa un correo válido (Gmail, Hotmail, Outlook o Yahoo).',
        },
        { status: 400 }
      );
    }

    // 🔍 Verificar si el usuario existe
    const usuario = await prisma.usuarios.findUnique({
      where: { email },
    });

    // 🛡️ Por seguridad, siempre respondemos que el correo fue enviado
    // No revelamos si el usuario existe o no para evitar enumeración de usuarios
    
    if (usuario) {
      // Usuario existe - proceder con el reseteo normal
      
      // 🗑️ Eliminar tokens previos no usados del mismo usuario
      await prisma.password_reset_tokens.deleteMany({
        where: {
          id_usuario: usuario.id_usuario,
          usado: false,
        }
      });

      // 🎲 Generar PIN de 6 dígitos y token único
      const pin = Math.floor(100000 + Math.random() * 900000).toString();
      const token = crypto.randomUUID();
      const expiraEn = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

      // 💾 Guardar token en base de datos
      await prisma.password_reset_tokens.create({
        data: {
          id_usuario: usuario.id_usuario,
          token,
          pin,
          expira_en: expiraEn,
        },
      });

      // 🔗 Crear URL de reseteo
      const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${token}`;

      // 📧 Enviar correo de recuperación
      try {
        await emailService.sendPasswordResetEmail({
          nombre: usuario.nombre,
          email: usuario.email,
          pin,
          resetUrl,
        });
      } catch (error) {
        // Si falla el envío del correo, eliminar el token pero no mostrar error
        await prisma.password_reset_tokens.deleteMany({
          where: { token },
        });
        console.error('Error enviando correo de recuperación:', error);
      }
    } else {
      // Usuario no existe - simular proceso pero no hacer nada
      // Agregar un pequeño delay para que parezca que se procesó
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log(`Intento de recuperación para email no existente: ${email}`);
    }

    // 🛡️ Siempre respondemos con éxito, sin revelar si el usuario existe
    return Response.json(
      {
        message: 'Si el correo está registrado, recibirás las instrucciones de recuperación',
        details: 'Si tienes una cuenta con este email, revisa tu correo electrónico en los próximos minutos',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error en forgot-password:', error);
    return Response.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}