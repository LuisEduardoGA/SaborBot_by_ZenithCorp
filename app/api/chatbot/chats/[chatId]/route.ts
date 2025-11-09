import { NextRequest, NextResponse } from "next/server";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ chatId: string }> }) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Token no proporcionado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    const resolvedParams = await params;
    const chatId = parseInt(resolvedParams.chatId);
    
    if (isNaN(chatId)) {
      return NextResponse.json({ error: "ID de chat inválido" }, { status: 400 });
    }

    // Verificar que el chat pertenece al usuario
    const chat = await prisma.historial.findFirst({
      where: { 
        id_historial: chatId,
        id_usuario 
      }
    });

    if (!chat) {
      return NextResponse.json({ error: "Chat no encontrado" }, { status: 404 });
    }

    // Obtener mensajes con imágenes
    const mensajes = await prisma.mensajes.findMany({
      where: { id_historial: chatId },
      orderBy: { fecha_hora: 'asc' },
      include: {
        imagenes: {
          select: {
            id_imagen: true,
            imagen_base64: true,
            prompt: true,
            prompt_mejorado: true,
            formato: true,
            tamano: true,
            fecha_generacion: true
          }
        }
      }
    });

    // Formatear mensajes
    const formattedMessages = mensajes.map(msg => ({
      id: msg.id_mensaje,
      from: msg.emisor,
      text: msg.mensaje,
      type: msg.tipo_mensaje,
      timestamp: msg.fecha_hora,
      images: msg.imagenes.map(img => ({
        id: img.id_imagen,
        base64: img.imagen_base64,
        prompt: img.prompt,
        enhanced_prompt: img.prompt_mejorado,
        format: img.formato,
        size: img.tamano,
        generated_at: img.fecha_generacion
      }))
    }));

    return NextResponse.json({ 
      chat: {
        id: chat.id_historial,
        title: chat.nombre_conversacion,
        created_at: chat.fecha_creacion
      },
      messages: formattedMessages 
    }, { status: 200 });

  } catch (error) {
    console.error("Error obteniendo mensajes:", error);
    
    if (error instanceof Error && error.message.includes("jwt")) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 });
    }

    return NextResponse.json({ 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}