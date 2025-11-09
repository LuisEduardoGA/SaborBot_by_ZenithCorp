// lib/email/emailService.ts
import nodemailer from 'nodemailer';

interface WelcomeEmailData {
  nombre: string;
  email: string;
}

interface PasswordResetEmailData {
  nombre: string;
  email: string;
  pin: string;
  resetUrl: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false, // true para puerto 465, false para otros puertos
      auth: {
        user: process.env.GMAIL_EMAIL,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
      // 🛡️ Configuraciones anti-spam
      tls: {
        rejectUnauthorized: false,
        minVersion: 'TLSv1.2'
      },
      connectionTimeout: 60000,
      greetingTimeout: 30000,
      socketTimeout: 60000,
    });
  }

  async sendWelcomeEmail({ nombre, email }: WelcomeEmailData): Promise<boolean> {
    try {
      const mailOptions = {
        from: {
          name: 'SaborBot - Asistente Culinario',
          address: process.env.GMAIL_EMAIL || 'noreply@saborbot.com'
        },
        to: email,
        subject: `Bienvenido a SaborBot, ${nombre}! Tu cuenta esta lista`,
        html: this.getWelcomeEmailTemplate(nombre),
        text: `¡Hola ${nombre}! 🎉

¡Bienvenido a SaborBot, tu asistente culinario inteligente!

Estamos súper emocionados de tenerte en nuestra comunidad gastronómica. Tu cuenta ha sido creada exitosamente y ya puedes comenzar a disfrutar de todas nuestras funcionalidades.

¿Qué puedes hacer con SaborBot?
🔍 Descubrir recetas personalizadas
💬 Chatear con tu asistente culinario  
❤️ Guardar tus recetas favoritas
📅 Planificar menús semanales

Consejo: Comienza explorando nuestras recetas recomendadas o chatea directamente con SaborBot.

¡Que disfrutes cocinando! 🍽️

El equipo de SaborBot 👨‍🍳👩‍🍳`,
        // 🛡️ Headers anti-spam
        headers: {
          'X-Priority': '3',
          'X-MSMail-Priority': 'Normal',
          'X-Mailer': 'SaborBot-EmailService-v1.0',
          'X-Auto-Response-Suppress': 'All',
          'List-Unsubscribe': `<mailto:unsubscribe@saborbot.com?subject=Unsubscribe>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          'Reply-To': process.env.GMAIL_EMAIL || 'noreply@saborbot.com',
          'Return-Path': process.env.GMAIL_EMAIL || 'noreply@saborbot.com',
          'Message-ID': `<${Date.now()}.${Math.random()}@saborbot.com>`,
          'Content-Language': 'es-ES',
          'X-Original-Sender': process.env.GMAIL_EMAIL || 'noreply@saborbot.com',
        },
        // 🛡️ Configuración adicional anti-spam
        replyTo: process.env.GMAIL_EMAIL,
        envelope: {
          from: process.env.GMAIL_EMAIL,
          to: email
        }
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Correo de bienvenida enviado:', info?.messageId || 'ID no disponible');
      return true;
    } catch (error) {
      console.error('❌ Error enviando correo de bienvenida:', error);
      return false;
    }
  }

  async sendPasswordResetEmail({ nombre, email, pin, resetUrl }: PasswordResetEmailData): Promise<boolean> {
    try {
      const mailOptions = {
        from: {
          name: 'SaborBot - Seguridad de Cuenta',
          address: process.env.GMAIL_EMAIL || 'noreply@saborbot.com'
        },
        to: email,
        subject: `Recuperación de contraseña - SaborBot (PIN: ${pin})`,
        html: this.getPasswordResetEmailTemplate(nombre, pin, resetUrl),
        text: `Hola ${nombre}!

Has solicitado recuperar tu contraseña de SaborBot.

Tu PIN de verificación es: ${pin}

Para restablecer tu contraseña, visita el siguiente enlace:
${resetUrl}

Ingresa el PIN y tu nueva contraseña.

Este enlace expira en 1 hora por seguridad.

Si no solicitaste este cambio, ignora este correo.

Saludos,
El equipo de SaborBot`,
        // 🛡️ Headers anti-spam
        headers: {
          'X-Priority': '2',
          'X-MSMail-Priority': 'High',
          'X-Mailer': 'SaborBot-SecurityService-v1.0',
          'X-Auto-Response-Suppress': 'All',
          'List-Unsubscribe': `<mailto:unsubscribe@saborbot.com?subject=Unsubscribe>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          'Reply-To': process.env.GMAIL_EMAIL || 'noreply@saborbot.com',
          'Return-Path': process.env.GMAIL_EMAIL || 'noreply@saborbot.com',
          'Message-ID': `<${Date.now()}.${Math.random()}@saborbot.com>`,
          'Content-Language': 'es-ES',
          'X-Original-Sender': process.env.GMAIL_EMAIL || 'noreply@saborbot.com',
        },
        // 🛡️ Configuración adicional anti-spam
        replyTo: process.env.GMAIL_EMAIL,
        envelope: {
          from: process.env.GMAIL_EMAIL,
          to: email
        }
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Correo de recuperación enviado:', info?.messageId || 'ID no disponible');
      return true;
    } catch (error) {
      console.error('❌ Error enviando correo de recuperación:', error);
      return false;
    }
  }

  private getWelcomeEmailTemplate(nombre: string): string {
    return `
    <!DOCTYPE html>
    <html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
        <meta name="x-apple-disable-message-reformatting">
        <!--[if !mso]><!-->
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <!--<![endif]-->
        <title>Bienvenido a SaborBot</title>
        <!--[if mso]>
        <noscript>
        <xml>
        <o:OfficeDocumentSettings>
        <o:AllowPNG/>
        <o:PixelsPerInch>96</o:PixelsPerInch>
        </o:OfficeDocumentSettings>
        </xml>
        </noscript>
        <![endif]-->
        <style type="text/css">
            * { margin: 0; padding: 0; }
            body {
                font-family: Arial, Helvetica, sans-serif;
                line-height: 1.6;
                margin: 0;
                padding: 0;
                background-color: #f4f4f4;
                -webkit-text-size-adjust: 100%;
                -ms-text-size-adjust: 100%;
            }
            table {
                border-collapse: collapse;
                mso-table-lspace: 0pt;
                mso-table-rspace: 0pt;
            }
            .container {
                max-width: 600px;
                margin: 20px auto;
                background: #ffffff;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .header {
                background: linear-gradient(135deg, #ff6b6b, #ffd93d);
                padding: 30px 20px;
                text-align: center;
                color: #ffffff;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                font-weight: bold;
                color: #ffffff;
                text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
            }
            .header-emoji {
                font-size: 48px;
                margin-bottom: 15px;
                display: block;
                animation: bounce 2s infinite;
            }
            @keyframes bounce {
                0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
                40% { transform: translateY(-10px); }
                60% { transform: translateY(-5px); }
            }
            .content {
                padding: 30px 25px;
                color: #333333;
                background-color: #ffffff;
            }
            .content h2 {
                color: #ff6b6b;
                margin: 0 0 20px 0;
                font-size: 24px;
                font-weight: bold;
            }
            .features {
                background: linear-gradient(135deg, #f8f9fa, #e9ecef);
                padding: 25px;
                border-radius: 12px;
                margin: 25px 0;
                border: 2px solid #dee2e6;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .features h3 {
                color: #495057;
                margin-bottom: 20px;
                font-size: 18px;
                font-weight: bold;
                text-align: center;
            }
            .feature-item {
                margin: 15px 0;
                padding: 15px;
                background: #ffffff;
                border-radius: 8px;
                border-left: 4px solid #ff6b6b;
                box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            }
            .feature-emoji {
                font-size: 24px;
                margin-right: 10px;
                vertical-align: middle;
            }
            .feature-title {
                font-weight: bold;
                color: #333333;
                margin-bottom: 5px;
                display: inline-block;
            }
            .feature-desc {
                color: #666666;
                font-size: 14px;
                line-height: 1.5;
            }
            .cta-button {
                display: inline-block;
                background: linear-gradient(135deg, #ff6b6b, #ff8e8e);
                color: #ffffff;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 25px;
                font-weight: bold;
                margin: 20px 0;
                font-size: 16px;
                box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
                transition: all 0.3s ease;
            }
            .cta-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
            }
            .tip-box {
                background: linear-gradient(135deg, #fff3cd, #ffeaa7);
                border: 1px solid #ffeaa7;
                border-radius: 8px;
                padding: 15px;
                margin: 20px 0;
                border-left: 4px solid #ffd93d;
            }
            .footer {
                background: linear-gradient(135deg, #343a40, #495057);
                color: #ffffff;
                padding: 25px;
                text-align: center;
                font-size: 12px;
            }
            .footer strong {
                color: #ffd93d;
            }
            .social-links {
                margin: 15px 0;
            }
            .social-links a {
                color: #ff6b6b;
                text-decoration: none;
                margin: 0 8px;
                font-weight: bold;
            }
            .unsubscribe {
                margin: 15px 0;
                font-size: 11px;
                color: #adb5bd;
                opacity: 0.8;
            }
            .unsubscribe a {
                color: #ffd93d;
                text-decoration: underline;
            }
        </style>
    </head>
    <body>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            <tr>
                <td align="center">
                    <div class="container">
                        <div class="header">
                            <span class="header-emoji">🍳🤖</span>
                            <h1>¡Bienvenido a SaborBot!</h1>
                            <p style="font-size: 16px; margin: 10px 0 0 0; opacity: 0.9;">Tu asistente culinario inteligente 🌟</p>
                        </div>
                        
                        <div class="content">
                            <h2>¡Hola ${nombre}! 👋</h2>
                            
                            <p style="font-size: 16px; line-height: 1.6;">¡Estamos <strong>súper emocionados</strong> de tenerte en nuestra comunidad gastronómica! 🎉 SaborBot está aquí para transformar tu experiencia culinaria y hacer que cocinar sea más fácil, divertido y delicioso.</p>
                            
                            <div class="features">
                                <h3>🎯 ¿Qué puedes hacer con SaborBot?</h3>
                                
                                <div class="feature-item">
                                    <span class="feature-emoji">🔍</span>
                                    <div>
                                        <div class="feature-title">Descubrir recetas personalizadas</div>
                                        <div class="feature-desc">Encuentra platos perfectos para tus gustos y los ingredientes que tienes disponibles</div>
                                    </div>
                                </div>
                                
                                <div class="feature-item">
                                    <span class="feature-emoji">💬</span>
                                    <div>
                                        <div class="feature-title">Chatear con tu asistente culinario</div>
                                        <div class="feature-desc">Pregúntale sobre técnicas, sustituciones y consejos de cocina profesional</div>
                                    </div>
                                </div>
                                
                                <div class="feature-item">
                                    <span class="feature-emoji">❤️</span>
                                    <div>
                                        <div class="feature-title">Guardar tus recetas favoritas</div>
                                        <div class="feature-desc">Crea tu propia colección personal de platos que más te encanten</div>
                                    </div>
                                </div>
                                
                                <div class="feature-item">
                                    <span class="feature-emoji">📅</span>
                                    <div>
                                        <div class="feature-title">Planificar menús semanales</div>
                                        <div class="feature-desc">Organiza tus comidas de la semana y optimiza tus compras</div>
                                    </div>
                                </div>
                            </div>
                            
                            <div style="text-align: center; margin: 30px 0;">
                                <a href="http://localhost:3000" class="cta-button">
                                    🚀 ¡Empezar a cocinar ahora!
                                </a>
                            </div>
                            
                            <div class="tip-box">
                                <p style="margin: 0;"><strong>💡 Consejo de chef:</strong> Comienza explorando nuestras recetas recomendadas o chatea directamente con SaborBot para obtener sugerencias personalizadas según tus ingredientes favoritos.</p>
                            </div>
                            
                            <p>Si tienes alguna pregunta o necesitas ayuda, no dudes en contactarnos. ¡Estamos aquí para hacer que tu experiencia culinaria sea <strong>extraordinaria</strong>!</p>
                            
                            <p style="font-size: 18px; text-align: center; margin: 25px 0;">¡Feliz cocina! 🍽️✨</p>
                            
                            <p style="font-style: italic; color: #666; text-align: center;">Con mucho cariño,<br><strong>El equipo de SaborBot</strong> 👨‍🍳👩‍🍳</p>
                        </div>
                        
                        <div class="footer">
                            <p><strong>SaborBot</strong> - Tu asistente culinario inteligente 🤖</p>
                            
                            <div class="social-links">
                                <a href="#">🌐 Sitio Web</a> |
                                <a href="#">📧 Contacto</a> |
                                <a href="#">📱 App Móvil</a>
                            </div>
                            
                            <div class="unsubscribe">
                                <p>Recibiste este correo porque te registraste en SaborBot 💌</p>
                                <p>Si no deseas recibir más correos, puedes <a href="mailto:unsubscribe@saborbot.com?subject=Unsubscribe">darte de baja aquí</a>.</p>
                                <p style="margin-top: 15px;">SaborBot Inc. - Innovación Culinaria - México 🇲🇽</p>
                            </div>
                        </div>
                    </div>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
  }

  private getPasswordResetEmailTemplate(nombre: string, pin: string, resetUrl: string): string {
    return `
    <!DOCTYPE html>
    <html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
        <meta name="x-apple-disable-message-reformatting">
        <!--[if !mso]><!-->
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <!--<![endif]-->
        <title>Recuperación de Contraseña - SaborBot</title>
        <style type="text/css">
            * { margin: 0; padding: 0; }
            body {
                font-family: Arial, Helvetica, sans-serif;
                line-height: 1.6;
                margin: 0;
                padding: 0;
                background-color: #f4f4f4;
                -webkit-text-size-adjust: 100%;
                -ms-text-size-adjust: 100%;
            }
            table {
                border-collapse: collapse;
                mso-table-lspace: 0pt;
                mso-table-rspace: 0pt;
            }
            .container {
                max-width: 600px;
                margin: 20px auto;
                background: #ffffff;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .header {
                background: linear-gradient(135deg, #ff6b6b, #dc3545);
                padding: 30px 20px;
                text-align: center;
                color: #ffffff;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                font-weight: bold;
                color: #ffffff;
                text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
            }
            .header-emoji {
                font-size: 48px;
                margin-bottom: 15px;
                display: block;
                animation: pulse 2s infinite;
            }
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
            .content {
                padding: 30px 25px;
                color: #333333;
                background-color: #ffffff;
            }
            .content h2 {
                color: #dc3545;
                margin: 0 0 20px 0;
                font-size: 24px;
                font-weight: bold;
            }
            .pin-box {
                background: linear-gradient(135deg, #fff3cd, #ffeaa7);
                border: 2px solid #ffc107;
                border-radius: 12px;
                padding: 25px;
                margin: 25px 0;
                text-align: center;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .pin-code {
                font-size: 32px;
                font-weight: bold;
                color: #856404;
                letter-spacing: 8px;
                margin: 10px 0;
                font-family: 'Courier New', monospace;
                background: #ffffff;
                padding: 15px;
                border-radius: 8px;
                border: 2px dashed #ffc107;
            }
            .cta-button {
                display: inline-block;
                background: linear-gradient(135deg, #dc3545, #c82333);
                color: #ffffff;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 25px;
                font-weight: bold;
                margin: 20px 0;
                font-size: 16px;
                box-shadow: 0 4px 15px rgba(220, 53, 69, 0.3);
                transition: all 0.3s ease;
            }
            .cta-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(220, 53, 69, 0.4);
            }
            .warning-box {
                background: linear-gradient(135deg, #f8d7da, #f5c2c7);
                border: 1px solid #f5c2c7;
                border-radius: 8px;
                padding: 15px;
                margin: 20px 0;
                border-left: 4px solid #dc3545;
            }
            .footer {
                background: linear-gradient(135deg, #343a40, #495057);
                color: #ffffff;
                padding: 25px;
                text-align: center;
                font-size: 12px;
            }
            .footer strong {
                color: #ffc107;
            }
        </style>
    </head>
    <body>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
            <tr>
                <td align="center">
                    <div class="container">
                        <div class="header">
                            <span class="header-emoji">🔐</span>
                            <h1>Recuperación de Contraseña</h1>
                            <p style="font-size: 16px; margin: 10px 0 0 0; opacity: 0.9;">SaborBot - Seguridad de Cuenta 🛡️</p>
                        </div>
                        
                        <div class="content">
                            <h2>¡Hola ${nombre}! 🔒</h2>
                            
                            <p style="font-size: 16px; line-height: 1.6;">Has solicitado recuperar tu contraseña de SaborBot. Por seguridad, hemos generado un <strong>PIN de verificación</strong> para confirmar tu identidad.</p>
                            
                            <div class="pin-box">
                                <p style="margin: 0 0 10px 0; font-weight: bold; color: #856404;">Tu PIN de verificación es:</p>
                                <div class="pin-code">${pin}</div>
                                <p style="margin: 10px 0 0 0; font-size: 14px; color: #856404;">⏰ Válido por 1 hora</p>
                            </div>
                            
                            <p style="margin: 20px 0;">Para restablecer tu contraseña, haz clic en el siguiente botón:</p>
                            
                            <div style="text-align: center; margin: 30px 0;">
                                <a href="${resetUrl}" class="cta-button">
                                    🔓 Restablecer mi contraseña
                                </a>
                            </div>
                            
                            <p style="font-size: 14px; color: #666; margin: 20px 0;">
                                <strong>Enlace directo:</strong><br>
                                <a href="${resetUrl}" style="color: #dc3545; word-break: break-all;">${resetUrl}</a>
                            </p>
                            
                            <div class="warning-box">
                                <p style="margin: 0; font-weight: bold; color: #721c24;">⚠️ Importante:</p>
                                <ul style="margin: 10px 0 0 20px; color: #721c24;">
                                    <li>Este PIN expira en <strong>1 hora</strong> por seguridad</li>
                                    <li>Solo puedes usarlo <strong>una vez</strong></li>
                                    <li>Si no solicitaste este cambio, <strong>ignora este correo</strong></li>
                                    <li>Nunca compartas tu PIN con nadie</li>
                                </ul>
                            </div>
                            
                            <p>Si tienes problemas para acceder al enlace, copia y pega la URL en tu navegador, luego ingresa el PIN y tu nueva contraseña.</p>
                            
                            <p style="font-style: italic; color: #666; text-align: center; margin: 25px 0;">
                                Saludos seguros,<br><strong>El equipo de SaborBot</strong> 🛡️
                            </p>
                        </div>
                        
                        <div class="footer">
                            <p><strong>SaborBot</strong> - Seguridad de Cuenta 🔐</p>
                            <p style="margin-top: 15px;">SaborBot Inc. - Innovación Culinaria Segura - México 🇲🇽</p>
                        </div>
                    </div>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
  }

  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log('✅ Configuración de correo verificada correctamente');
      return true;
    } catch (error) {
      console.error('❌ Error en la configuración de correo:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();