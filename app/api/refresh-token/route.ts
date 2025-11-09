// app/api/refresh-token/route.ts
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';
import { verify } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET as string;

export async function POST(req: Request) {
  try {
    const { token } = await req.json();

    if (!token) {
      return Response.json(
        { error: 'Token requerido' },
        { status: 400 }
      );
    }

    // Verificar el token actual (aunque esté casi expirado)
    let decoded;
    try {
      decoded = verify(token, JWT_SECRET) as any;
    } catch (error: any) {
      // Si el token está expirado pero es válido en estructura
      if (error.name === 'TokenExpiredError') {
        // Decodificar sin verificar expiración para obtener el ID
        decoded = jwt.decode(token) as any;
        if (!decoded || !decoded.id) {
          return Response.json(
            { error: 'Token inválido' },
            { status: 401 }
          );
        }
      } else {
        return Response.json(
          { error: 'Token inválido' },
          { status: 401 }
        );
      }
    }

    // Verificar que el usuario aún existe
    const usuario = await prisma.usuarios.findUnique({
      where: { id_usuario: decoded.id },
      select: {
        id_usuario: true,
        nombre: true,
        email: true,
      },
    });

    if (!usuario) {
      return Response.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // Crear nuevo token con 20 minutos de validez
    const newToken = jwt.sign(
      {
        id: usuario.id_usuario,
        email: usuario.email,
      },
      JWT_SECRET,
      { expiresIn: "20m" }
    );

    return Response.json({
      message: 'Token renovado exitosamente',
      token: newToken,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        email: usuario.email,
      },
    });

  } catch (error) {
    console.error('Error en refresh-token:', error);
    return Response.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}