import { NextRequest, NextResponse } from "next/server";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Token no proporcionado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    // Obtener chats del usuario con conteo de mensajes
    const chats = await prisma.historial.findMany({
      where: { id_usuario },
      orderBy: { fecha_creacion: 'desc' },
      include: {
        _count: {
          select: { mensajes: true }
        },
        mensajes: {
          take: 1,
          orderBy: { fecha_hora: 'desc' },
          select: {
            mensaje: true,
            fecha_hora: true,
            emisor: true
          }
        }
      }
    });

    // Formatear respuesta
    const formattedChats = chats.map(chat => ({
      id: chat.id_historial,
      title: chat.nombre_conversacion || `Chat ${chat.id_historial}`,
      created_at: chat.fecha_creacion,
      message_count: chat._count.mensajes,
      last_message: chat.mensajes[0] || null
    }));

    return NextResponse.json({ chats: formattedChats }, { status: 200 });

  } catch (error) {
    console.error("Error obteniendo chats:", error);
    
    if (error instanceof Error && error.message.includes("jwt")) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 });
    }

    return NextResponse.json({ 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Token no proporcionado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    const { nombre_conversacion } = await request.json();

    // Crear nuevo chat
    const nuevoChat = await prisma.historial.create({
      data: {
        id_usuario,
        nombre_conversacion: nombre_conversacion || `Chat ${Date.now()}`,
      }
    });

    return NextResponse.json({ 
      chat: {
        id: nuevoChat.id_historial,
        title: nuevoChat.nombre_conversacion,
        created_at: nuevoChat.fecha_creacion,
        message_count: 0
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Error creando chat:", error);
    
    if (error instanceof Error && error.message.includes("jwt")) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 });
    }

    return NextResponse.json({ 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}