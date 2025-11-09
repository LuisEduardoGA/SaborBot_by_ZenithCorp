import { NextRequest, NextResponse } from "next/server";
import { verify } from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

type DecodedToken = {
  id: number;
  email: string;
};

// DELETE - Eliminar un menú semanal
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;
    const { id } = await params;
    const id_menu_semanal = parseInt(id);

    // Verificar que el menú pertenece al usuario
    const menu = await prisma.menus_semanales.findFirst({
      where: {
        id_menu_semanal,
        id_usuario
      }
    });

    if (!menu) {
      return NextResponse.json({ error: "Menú no encontrado" }, { status: 404 });
    }

    // Eliminar detalles primero (relación)
    await prisma.detalle_menu_semanal.deleteMany({
      where: { id_menu_semanal }
    });

    // Eliminar el menú
    await prisma.menus_semanales.delete({
      where: { id_menu_semanal }
    });

    return NextResponse.json({ message: "Menú eliminado correctamente" }, { status: 200 });

  } catch (error) {
    console.error("Error eliminando menú semanal:", error);
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 });
  }
}

// GET - Obtener un menú específico con detalles
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;
    const { id } = await params;
    const id_menu_semanal = parseInt(id);

    // Obtener el menú con sus detalles
    const menu = await prisma.menus_semanales.findFirst({
      where: {
        id_menu_semanal,
        id_usuario
      },
      include: {
        detalle: true
      }
    });

    if (!menu) {
      return NextResponse.json({ error: "Menú no encontrado" }, { status: 404 });
    }

    return NextResponse.json({ menu }, { status: 200 });

  } catch (error) {
    console.error("Error obteniendo menú semanal:", error);
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 });
  }
}

// PUT - Actualizar nombre del menú semanal
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verificar autenticación
    const auth = request.headers.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;
    const { id } = await params;
    const id_menu_semanal = parseInt(id);

    // Obtener el nuevo nombre del body
    const body = await request.json();
    const { nombre } = body;

    if (!nombre || nombre.trim() === "") {
      return NextResponse.json({ error: "El nombre no puede estar vacío" }, { status: 400 });
    }

    // Verificar que el menú pertenece al usuario
    const menu = await prisma.menus_semanales.findFirst({
      where: {
        id_menu_semanal,
        id_usuario
      }
    });

    if (!menu) {
      return NextResponse.json({ error: "Menú no encontrado" }, { status: 404 });
    }

    // Actualizar el nombre
    const menuActualizado = await prisma.menus_semanales.update({
      where: { id_menu_semanal },
      data: { nombre: nombre.trim() }
    });

    return NextResponse.json({ menu: menuActualizado }, { status: 200 });

  } catch (error) {
    console.error("Error actualizando menú semanal:", error);
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 });
  }
}
