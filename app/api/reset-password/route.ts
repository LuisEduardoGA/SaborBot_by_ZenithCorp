// app/api/reset-password/route.ts
import { prisma } from '@/lib/prisma';
import { hash } from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { token, pin, nuevaContrasena } = await req.json();

    if (!token || !pin || !nuevaContrasena) {
      return Response.json(
        { error: 'Token, PIN y nueva contraseña son requeridos' },
        { status: 400 }
      );
    }

    // 🔒 Validar nueva contraseña
    if (nuevaContrasena.length < 8) {
      return Response.json(
        { error: 'La contraseña debe tener al menos 8 caracteres' },
        { status: 400 }
      );
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(nuevaContrasena)) {
      return Response.json(
        { error: 'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número' },
        { status: 400 }
      );
    }

    // 🔍 Buscar token en base de datos
    const resetToken = await prisma.password_reset_tokens.findUnique({
      where: { token },
      include: { usuario: true },
    });

    if (!resetToken) {
      return Response.json(
        { error: 'Token de recuperación inválido o expirado' },
        { status: 404 }
      );
    }

    // ⏰ Verificar si el token ha expirado
    if (resetToken.expira_en < new Date()) {
      return Response.json(
        { error: 'El token de recuperación ha expirado. Solicita uno nuevo.' },
        { status: 400 }
      );
    }

    // 🔒 Verificar si ya fue usado
    if (resetToken.usado) {
      return Response.json(
        { error: 'Este token de recuperación ya fue utilizado' },
        { status: 400 }
      );
    }

    // 🧩 Verificar PIN
    if (resetToken.pin !== pin) {
      return Response.json(
        { error: 'PIN de verificación incorrecto' },
        { status: 400 }
      );
    }

    // 🔐 Encriptar nueva contraseña
    const hashedPassword = await hash(nuevaContrasena, 10);

    // 🔄 Actualizar contraseña del usuario y marcar token como usado
    await prisma.$transaction([
      prisma.usuarios.update({
        where: { id_usuario: resetToken.id_usuario },
        data: { contrasena: hashedPassword },
      }),
      prisma.password_reset_tokens.update({
        where: { id: resetToken.id },
        data: { usado: true },
      }),
    ]);

    // 🗑️ Limpiar todos los tokens de reseteo del usuario (por seguridad)
    await prisma.password_reset_tokens.deleteMany({
      where: {
        id_usuario: resetToken.id_usuario,
        id: { not: resetToken.id }, // Mantener el actual para auditoría
      },
    });

    return Response.json(
      {
        message: 'Contraseña restablecida exitosamente',
        usuario: {
          id_usuario: resetToken.usuario.id_usuario,
          nombre: resetToken.usuario.nombre,
          email: resetToken.usuario.email,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error en reset-password:', error);
    return Response.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// GET para verificar si un token es válido
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get('token');

    if (!token) {
      return Response.json(
        { error: 'Token requerido' },
        { status: 400 }
      );
    }

    const resetToken = await prisma.password_reset_tokens.findUnique({
      where: { token },
      include: { usuario: { select: { nombre: true, email: true } } },
    });

    if (!resetToken) {
      return Response.json(
        { valid: false, error: 'Token inválido' },
        { status: 404 }
      );
    }

    if (resetToken.expira_en < new Date()) {
      return Response.json(
        { valid: false, error: 'Token expirado' },
        { status: 400 }
      );
    }

    if (resetToken.usado) {
      return Response.json(
        { valid: false, error: 'Token ya utilizado' },
        { status: 400 }
      );
    }

    return Response.json(
      {
        valid: true,
        usuario: resetToken.usuario,
        expiraEn: resetToken.expira_en,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error verificando token:', error);
    return Response.json(
      { valid: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}