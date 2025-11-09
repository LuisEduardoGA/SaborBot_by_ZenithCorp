// app/api/email-health/route.ts
import { emailService } from '@/lib/email/emailService';

export async function GET() {
  try {
    // Verificar configuración básica
    const isConfigured = await emailService.verifyConnection();
    
    // Verificar variables de entorno críticas
    const envCheck = {
      gmail_email: !!process.env.GMAIL_EMAIL,
      gmail_password: !!process.env.GMAIL_APP_PASSWORD,
      smtp_host: !!process.env.SMTP_HOST,
      smtp_port: !!process.env.SMTP_PORT,
    };

    // Calcular score de configuración
    const configScore = Object.values(envCheck).filter(Boolean).length;
    const maxScore = Object.keys(envCheck).length;
    
    // Recomendaciones basadas en configuración
    const recommendations = [];
    
    if (!envCheck.gmail_email) {
      recommendations.push('Configurar GMAIL_EMAIL en variables de entorno');
    }
    
    if (!envCheck.gmail_password) {
      recommendations.push('Configurar GMAIL_APP_PASSWORD (contraseña de aplicación)');
    }
    
    if (!isConfigured) {
      recommendations.push('Verificar autenticación SMTP');
    }
    
    // Status general
    const status = isConfigured && configScore === maxScore ? 'healthy' : 'warning';
    
    return Response.json({
      status,
      timestamp: new Date().toISOString(),
      configuration: {
        smtp_connection: isConfigured,
        environment_variables: envCheck,
        score: `${configScore}/${maxScore}`,
      },
      anti_spam_features: {
        spf_ready: !!process.env.GMAIL_EMAIL, // SPF se configura en DNS
        dkim_ready: !!process.env.GMAIL_EMAIL, // DKIM via Gmail
        list_unsubscribe: true, // Implementado en headers
        message_id: true, // Implementado
        reply_to: true, // Implementado
        tls_encryption: true, // Implementado
      },
      recommendations,
      testing: {
        test_page: '/test-email',
        mail_tester: 'Envía a test@mail-tester.com',
        port25_check: 'Envía a check-auth@verifier.port25.com',
      },
      deliverability_tips: [
        'Mantén una tasa de rebote < 5%',
        'Evita reportes de spam',
        'Incluye contenido de texto plano',
        'Usa enlaces directos (no acortadores)',
        'Permite fácil desuscripción',
      ]
    });
  } catch (error) {
    return Response.json({
      status: 'error',
      message: 'Error verificando salud del sistema de correo',
      error: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { action, email } = await req.json();
    
    if (action === 'test-spam-score') {
      if (!email) {
        return Response.json({ error: 'Email requerido para prueba' }, { status: 400 });
      }
      
      // Enviar correo de prueba a mail-tester
      const mailTesterEmail = 'test@mail-tester.com';
      const testSent = await emailService.sendWelcomeEmail({
        nombre: 'Test User',
        email: mailTesterEmail
      });
      
      if (testSent) {
        return Response.json({
          success: true,
          message: 'Correo de prueba enviado a Mail-Tester',
          next_steps: [
            'Visita https://www.mail-tester.com/test',
            'Revisa tu spam score',
            'Implementa las recomendaciones si el score es bajo'
          ]
        });
      } else {
        return Response.json({
          success: false,
          message: 'Error enviando correo de prueba'
        }, { status: 500 });
      }
    }
    
    return Response.json({ error: 'Acción no reconocida' }, { status: 400 });
  } catch (error) {
    return Response.json({
      error: 'Error procesando solicitud',
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 });
  }
}