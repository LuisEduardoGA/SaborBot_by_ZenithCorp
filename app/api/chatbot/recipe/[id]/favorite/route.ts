import { NextRequest, NextResponse } from "next/server";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

/**
 * Eliminar una receta del chatbot de favoritos
 * DELETE /api/chatbot/recipe/[id]/favorite
 */
export async function DELETE(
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
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;
    const id_receta_chatbot = parseInt(params.id);

    if (isNaN(id_receta_chatbot)) {
      return NextResponse.json({ error: "ID de receta inválido" }, { status: 400 });
    }

    // Eliminar de favoritos
    const deleted = await prisma.recetas_chatbot_favoritas.deleteMany({
      where: {
        id_usuario,
        id_receta_chatbot,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json({ 
        error: "Favorito no encontrado" 
      }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true,
      message: "Receta eliminada de favoritos"
    }, { status: 200 });

  } catch (error) {
    console.error("Error eliminando favorito de chatbot:", error);
    return NextResponse.json({ 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}
