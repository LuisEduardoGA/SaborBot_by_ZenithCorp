import { NextResponse } from "next/server";
import { verify, JwtPayload } from "jsonwebtoken";
import { prisma } from '@/lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || "clave_super_segura_SaborBot_2025";


interface DecodedToken extends JwtPayload {
  id: number;
}

export async function GET(req: Request) {
  try {
    const auth = req.headers.get("authorization");
    if (!auth) return NextResponse.json([], { status: 401 });

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    const favoritos = await prisma.recetas_favoritas.findMany({
      where: {
        id_usuario: id_usuario
      },
      select: {
        id_receta: true
      }
    });

    return NextResponse.json(favoritos);
  } catch (error) {
    console.error("❌ Error GET /favoritos:", error);
    return NextResponse.json([], { status: 500 });
  }
}

// ❤️ POST: agregar receta a favoritos
export async function POST(req: Request) {
  try {
    const auth = req.headers.get("authorization");
    if (!auth) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    const { id_receta } = await req.json();
    if (!id_receta)
      return NextResponse.json({ error: "id_receta requerido" }, { status: 400 });

    // Verificar si ya existe para evitar duplicados
    const existingFavorito = await prisma.recetas_favoritas.findUnique({
      where: {
        id_usuario_id_receta: {
          id_usuario: id_usuario,
          id_receta: id_receta
        }
      }
    });

    if (existingFavorito) {
      return NextResponse.json({ message: "Ya está en favoritos" }, { status: 200 });
    }

    // Crear nuevo favorito
    await prisma.recetas_favoritas.create({
      data: {
        id_usuario: id_usuario,
        id_receta: id_receta
      }
    });

    return NextResponse.json({ message: "Favorito guardado" });
  } catch (error) {
    console.error("❌ Error POST /favoritos:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Error al guardar favorito" }, { status: 500 });
  }
}

// 💔 DELETE: eliminar receta de favoritos
export async function DELETE(req: Request) {
  try {
    const auth = req.headers.get("authorization");
    if (!auth) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    const { id_receta } = await req.json();
    if (!id_receta)
      return NextResponse.json({ error: "id_receta requerido" }, { status: 400 });

    await prisma.recetas_favoritas.deleteMany({
      where: {
        id_usuario: id_usuario,
        id_receta: id_receta
      }
    });

    return NextResponse.json({ message: "Favorito eliminado" });
  } catch (error) {
    console.error("❌ Error DELETE /favoritos:", error);
    return NextResponse.json({ error: "Error al eliminar favorito" }, { status: 500 });
  }
}
