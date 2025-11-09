import { NextRequest, NextResponse } from "next/server";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

// GET - Obtener todos los menús semanales del usuario
export async function GET(request: NextRequest) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    // Obtener menús semanales con sus detalles
    const menus = await prisma.menus_semanales.findMany({
      where: { id_usuario },
      include: {
        detalle: true
      },
      orderBy: {
        fecha_inicio: 'desc'
      }
    });

    return NextResponse.json({ menus }, { status: 200 });

  } catch (error) {
    console.error("Error obteniendo menús semanales:", error);
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 });
  }
}

// POST - Crear un nuevo menú semanal
export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    // Obtener todas las recetas favoritas del usuario (JSON + ChatBot)
    const [favoritosJson, favoritosChatbot] = await Promise.all([
      prisma.recetas_favoritas.findMany({
        where: { id_usuario },
        select: {
          id_receta: true,
        }
      }),
      prisma.recetas_chatbot_favoritas.findMany({
        where: { id_usuario },
        include: {
          receta_chatbot: true
        }
      })
    ]);

    // Combinar todas las recetas en un solo array
    const todasLasRecetas = [
      ...favoritosJson.map(f => ({
        id: `json-${f.id_receta}`,
        tipo: 'json' as const,
        id_receta: f.id_receta
      })),
      ...favoritosChatbot.map(f => ({
        id: `chatbot-${f.id_receta_chatbot}`,
        tipo: 'chatbot' as const,
        id_receta: f.id_receta_chatbot.toString(),
        nombre: f.receta_chatbot.nombre
      }))
    ];

    // Validar que tenga al menos 3 recetas favoritas
    if (todasLasRecetas.length < 3) {
      return NextResponse.json({ 
        error: "Necesitas al menos 3 recetas favoritas para crear un menú semanal." 
      }, { status: 400 });
    }

    // Función para mezclar array (shuffle)
    const shuffle = <T,>(array: T[]): T[] => {
      const newArray = [...array];
      for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
      }
      return newArray;
    };

    // Crear el menú semanal sin fechas
    const menu = await prisma.menus_semanales.create({
      data: {
        id_usuario,
        nombre: "Mi Menú Semanal", // Nombre por defecto
      }
    });

    // Generar 21 comidas (7 días × 3 comidas)
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const comidas = ['Desayuno', 'Comida', 'Cena'];
    const detalles = [];

    // Mezclar las recetas
    const recetasMezcladas = shuffle(todasLasRecetas);
    let indiceReceta = 0;

    for (const dia of dias) {
      for (const comida of comidas) {
        // Si nos quedamos sin recetas, volver a mezclar
        if (indiceReceta >= recetasMezcladas.length) {
          recetasMezcladas.push(...shuffle(todasLasRecetas));
        }

        const receta = recetasMezcladas[indiceReceta];
        detalles.push({
          id_menu_semanal: menu.id_menu_semanal,
          id_receta: receta.id,
          dia_semana: dia,
          comida,
          categoria: receta.tipo
        });
        
        indiceReceta++;
      }
    }

    // Insertar todos los detalles
    await prisma.detalle_menu_semanal.createMany({
      data: detalles
    });

    // Obtener el menú completo con detalles
    const menuCompleto = await prisma.menus_semanales.findUnique({
      where: { id_menu_semanal: menu.id_menu_semanal },
      include: {
        detalle: true
      }
    });

    return NextResponse.json({ menu: menuCompleto }, { status: 201 });

  } catch (error) {
    console.error("Error creando menú semanal:", error);
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 });
  }
}
