import { PrismaClient } from "@prisma/client";
import { compare } from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { email, contrasena } = await req.json();

    // Validar campos vacíos
    if (!email || !contrasena) {
      return Response.json(
        { error: "Todos los campos son obligatorios." },
        { status: 400 }
      );
    }

    // Validar formato del correo (solo dominios válidos)
    const emailRegex =
      /^[\w.%+-]+@(gmail\.com|hotmail\.com|outlook\.com|yahoo\.com)$/i;
    if (!emailRegex.test(email)) {
      return Response.json(
        { error: "Correo no válido o dominio no permitido." },
        { status: 400 }
      );
    }

    // Buscar usuario en la base de datos
    const usuario = await prisma.usuarios.findUnique({ where: { email } });
    if (!usuario) {
      return Response.json(
        { error: "Usuario no encontrado." },
        { status: 404 }
      );
    }

    // Comparar contraseñas (bcrypt)
    const isValid = await compare(contrasena, usuario.contrasena);
    if (!isValid) {
      return Response.json(
        { error: "Contraseña incorrecta." },
        { status: 401 }
      );
    }

    // Crear token JWT válido por 24 horas
    const token = jwt.sign(
      {
        id: usuario.id_usuario,
        email: usuario.email,
      },
      process.env.JWT_SECRET as string,
      { expiresIn: "1d" }
    );

    // Responder con los datos del usuario y el token
    return Response.json(
      {
        message: "Inicio de sesión exitoso.",
        token,
        usuario: {
          id_usuario: usuario.id_usuario,
          nombre: usuario.nombre,
          email: usuario.email,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error en login:", error);
    return Response.json(
      { error: "Error interno del servidor." },
      { status: 500 }
    );
  }
}
