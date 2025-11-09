// app/api/test-email/route.ts
import { emailService } from '@/lib/email/emailService';

export async function POST(req: Request) {
  try {
    const { email, nombre } = await req.json();

    if (!email || !nombre) {
      return Response.json(
        { error: 'Email y nombre son requeridos para la prueba' },
        { status: 400 }
      );
    }

    // Verificar configuración
    const isConfigValid = await emailService.verifyConnection();
    if (!isConfigValid) {
      return Response.json(
        { error: 'Error en la configuración del correo. Verifica las variables de entorno.' },
        { status: 500 }
      );
    }

    // Enviar correo de prueba
    const emailSent = await emailService.sendWelcomeEmail({ nombre, email });

    if (emailSent) {
      return Response.json(
        { message: 'Correo de prueba enviado exitosamente' },
        { status: 200 }
      );
    } else {
      return Response.json(
        { error: 'Error al enviar el correo de prueba' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error en test de correo:', error);
    return Response.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Verificar solo la configuración
    const isConfigValid = await emailService.verifyConnection();
    
    return Response.json({
      status: isConfigValid ? 'OK' : 'ERROR',
      message: isConfigValid 
        ? 'Configuración de correo correcta' 
        : 'Error en configuración de correo',
      config: {
        emailConfigured: !!process.env.GMAIL_EMAIL,
        passwordConfigured: !!process.env.GMAIL_APP_PASSWORD,
        hostConfigured: !!process.env.SMTP_HOST,
        portConfigured: !!process.env.SMTP_PORT,
      }
    });
  } catch (error) {
    return Response.json({
      status: 'ERROR',
      message: 'Error verificando configuración',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}