import { NextRequest, NextResponse } from "next/server";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import recetasJson from "@/data/recetas.json";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

/**
 * Endpoint para obtener todos los favoritos del usuario
 * (recetas JSON + recetas del chatbot)
 * GET /api/favoritos/all
 */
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

    // Obtener favoritos de recetas JSON
    const favoritosJson = await prisma.recetas_favoritas.findMany({
      where: { id_usuario },
      orderBy: { fecha_guardado: 'desc' }
    });

    // Mapear con datos del JSON
    const recetasJsonFavoritas = favoritosJson.map(fav => {
      const receta = recetasJson.find((r: any) => String(r.Id) === fav.id_receta);
      if (!receta) return null;
      
      return {
        id_receta: fav.id_receta,
        nombre: receta.Nombre_de_la_receta,
        imagen: `/recetas/${receta.imagen}`,
        categoria: receta.categoría,
        tipo: "json",
        fecha_guardado: fav.fecha_guardado
      };
    }).filter(Boolean);

    // Obtener favoritos de recetas del chatbot
    const favoritosChatbot = await prisma.recetas_chatbot_favoritas.findMany({
      where: { id_usuario },
      include: {
        receta_chatbot: true,
        imagen: true // Incluir imagen asociada
      },
      orderBy: { fecha_guardado: 'desc' }
    });

    const recetasChatbotFavoritas = favoritosChatbot.map(fav => ({
      id_receta_chatbot: fav.id_receta_chatbot,
      nombre: fav.receta_chatbot.nombre,
      imagen_base64: fav.imagen?.imagen_base64 || null, // Base64 de la imagen si existe
      ingredientes: JSON.parse(fav.receta_chatbot.ingredientes || '[]'),
      instrucciones: fav.receta_chatbot.instrucciones,
      categoria: fav.receta_chatbot.categoria,
      tipo: "chatbot",
      fecha_guardado: fav.fecha_guardado,
      tiempo_preparacion: fav.receta_chatbot.tiempo_preparacion,
      porciones: fav.receta_chatbot.porciones
    }));

    // Combinar y ordenar por fecha
    const todosFavoritos = [...recetasJsonFavoritas, ...recetasChatbotFavoritas]
      .filter(r => r !== null)
      .sort((a, b) => new Date(b!.fecha_guardado).getTime() - new Date(a!.fecha_guardado).getTime());

    return NextResponse.json(todosFavoritos, { status: 200 });

  } catch (error) {
    console.error("Error obteniendo favoritos:", error);
    return NextResponse.json({ 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}
