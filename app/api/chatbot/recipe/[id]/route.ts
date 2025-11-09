import { NextRequest, NextResponse } from "next/server";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

/**
 * Endpoint para obtener el detalle de una receta del chatbot
 * GET /api/chatbot/recipe/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Token no proporcionado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    verify(token, JWT_SECRET) as DecodedToken;

    const id_receta = parseInt(params.id);

    if (isNaN(id_receta)) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 });
    }

    // Obtener la receta
    const receta = await prisma.recetas_chatbot.findUnique({
      where: { id_receta_chatbot: id_receta }
    });

    if (!receta) {
      return NextResponse.json({ error: "Receta no encontrada" }, { status: 404 });
    }

    // Buscar si esta receta tiene una imagen asociada en favoritos
    const favorito = await prisma.recetas_chatbot_favoritas.findFirst({
      where: { id_receta_chatbot: id_receta },
      include: { imagen: true }
    });

    const imagenBase64 = favorito?.imagen?.imagen_base64 || null;

    // Parsear ingredientes si están en formato JSON string
    let ingredientes;
    try {
      ingredientes = JSON.parse(receta.ingredientes);
    } catch {
      ingredientes = receta.ingredientes;
    }

    return NextResponse.json({
      id_receta_chatbot: receta.id_receta_chatbot,
      nombre: receta.nombre,
      ingredientes,
      instrucciones: receta.instrucciones,
      descripcion_visual: receta.descripcion_visual,
      categoria: receta.categoria,
      tiempo_preparacion: receta.tiempo_preparacion,
      porciones: receta.porciones,
      fecha_creacion: receta.fecha_creacion,
      imagen_base64: imagenBase64
    }, { status: 200 });

  } catch (error) {
    console.error("Error obteniendo receta:", error);
    return NextResponse.json({ 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}
