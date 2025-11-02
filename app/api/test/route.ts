import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export async function GET() {
  try {
    const usuarios = await prisma.usuarios.findMany()
    return Response.json(usuarios)
  } catch (error) {
    console.error('Error al consultar usuarios:', error)
    return Response.json({ error: 'Error al conectar con la base de datos' }, { status: 500 })
  }
}
