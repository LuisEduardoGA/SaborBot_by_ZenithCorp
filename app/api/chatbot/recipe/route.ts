import { NextRequest, NextResponse } from "next/server";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

/**
 * Endpoint para guardar una receta del chatbot y agregarla a favoritos
 * POST /api/chatbot/recipe
 */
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

    const { 
      nombre, 
      ingredientes, 
      instrucciones, 
      descripcion_visual,
      categoria,
      tiempo_preparacion,
      porciones,
      id_imagen // ID de la imagen asociada (opcional)
    } = await request.json();

    if (!nombre || !ingredientes || !instrucciones) {
      return NextResponse.json({ 
        error: "Faltan campos requeridos: nombre, ingredientes, instrucciones" 
      }, { status: 400 });
    }

    // Convertir ingredientes a JSON string si es array
    const ingredientesStr = Array.isArray(ingredientes) 
      ? JSON.stringify(ingredientes) 
      : ingredientes;

    // Crear la receta del chatbot
    const receta = await prisma.recetas_chatbot.create({
      data: {
        nombre,
        ingredientes: ingredientesStr,
        instrucciones,
        descripcion_visual,
        categoria,
        tiempo_preparacion,
        porciones
      }
    });

    // Agregarla automáticamente a favoritos del usuario
    await prisma.recetas_chatbot_favoritas.create({
      data: {
        id_usuario,
        id_receta_chatbot: receta.id_receta_chatbot,
        id_imagen: id_imagen || null // Asociar imagen si existe
      }
    });

    return NextResponse.json({ 
      success: true,
      message: "Receta guardada y agregada a favoritos",
      receta: {
        id: receta.id_receta_chatbot,
        nombre: receta.nombre,
        tipo: "chatbot"
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Error guardando receta del chatbot:", error);
    
    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return NextResponse.json({ 
        error: "Esta receta ya está en tus favoritos" 
      }, { status: 409 });
    }

    return NextResponse.json({ 
      error: "Error interno del servidor" 
    }, { status: 500 });
  }
}
