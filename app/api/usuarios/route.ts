import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

export async function POST(req: Request) {
  try {
    const { nombre, email, contrasena } = await req.json()

    if (!nombre || !email || !contrasena) {
      return Response.json({ error: 'Todos los campos son obligatorios' }, { status: 400 })
    }

    const existe = await prisma.usuarios.findUnique({ where: { email } })
    if (existe) {
      return Response.json({ error: 'El correo ya está registrado' }, { status: 400 })
    }


    const passwordHash = await hash(contrasena, 10)

    const nuevoUsuario = await prisma.usuarios.create({
      data: {
        nombre,
        email,
        contrasena: passwordHash,
      },
    })

    return Response.json(
      { message: 'Usuario registrado correctamente', usuario: nuevoUsuario },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error al registrar usuario:', error)
    return Response.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
