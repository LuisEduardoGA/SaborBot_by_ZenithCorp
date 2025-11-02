import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const id_usuario = Number(params.id);
    const body = await req.json();
    const { nombre, email, contrasena } = body;

    // 🧩 Validar datos obligatorios
    if (!nombre || !email) {
      return Response.json(
        { error: "Todos los campos obligatorios deben completarse." },
        { status: 400 }
      );
    }

    // 🧠 Validar formato de correo
    const emailRegex =
      /^[\w.%+-]+@(gmail\.com|hotmail\.com|outlook\.com|yahoo\.com)$/i;
    if (!emailRegex.test(email)) {
      return Response.json(
        {
          error:
            "Ingresa un correo válido (Gmail, Hotmail, Outlook o Yahoo).",
        },
        { status: 400 }
      );
    }

    // 🧩 Buscar usuario por su id_usuario
    const usuario = await prisma.usuarios.findUnique({
      where: { id_usuario },
    });

    if (!usuario) {
      return Response.json({ error: "Usuario no encontrado" }, { status: 404 });
    }

    // ⚠️ Verificar si el nuevo correo ya está en uso por otro usuario
    const correoExistente = await prisma.usuarios.findFirst({
      where: {
        email,
        NOT: { id_usuario },
      },
    });

    if (correoExistente) {
      return Response.json(
        { error: "El correo ya está registrado por otro usuario." },
        { status: 400 }
      );
    }

    // 🔒 Si se envía nueva contraseña, encriptar
    let nuevaContrasenaHasheada = undefined;
    if (contrasena && contrasena.trim() !== "") {
      if (contrasena.length < 8) {
        return Response.json(
          { error: "La contraseña debe tener al menos 8 caracteres." },
          { status: 400 }
        );
      }
      nuevaContrasenaHasheada = await hash(contrasena, 10);
    }

    // 🛠️ Actualizar usuario
    const usuarioActualizado = await prisma.usuarios.update({
      where: { id_usuario },
      data: {
        nombre,
        email,
        ...(nuevaContrasenaHasheada && { contrasena: nuevaContrasenaHasheada }),
      },
    });

    return Response.json(
      {
        message: "Perfil actualizado correctamente.",
        usuario: {
          id_usuario: usuarioActualizado.id_usuario,
          nombre: usuarioActualizado.nombre,
          email: usuarioActualizado.email,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    return Response.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
