import { prisma } from '@/lib/prisma'
import { hash } from 'bcryptjs'
import { emailService } from '@/lib/email/emailService'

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

    // 📧 Enviar correo de bienvenida (asíncrono, no bloquea la respuesta)
    emailService.sendWelcomeEmail({ nombre, email }).catch((error) => {
      console.error('Error enviando correo de bienvenida:', error);
    });

    return Response.json(
      { 
        message: 'Usuario registrado correctamente. ¡Revisa tu correo para el mensaje de bienvenida!', 
        usuario: {
          id_usuario: nuevoUsuario.id_usuario,
          nombre: nuevoUsuario.nombre,
          email: nuevoUsuario.email,
          fecha_registro: nuevoUsuario.fecha_registro
        }
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error al registrar usuario:', error)
    return Response.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
