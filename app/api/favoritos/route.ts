import { NextResponse } from "next/server";
import { verify, JwtPayload } from "jsonwebtoken";
import mysql, { RowDataPacket } from "mysql2/promise";

const JWT_SECRET = process.env.JWT_SECRET || "clave_super_segura_SaborBot_2025";

// ✅ Usa la URL completa de conexión (la misma que Prisma)
const dbUrl = process.env.DATABASE_URL || "mysql://root:@localhost:3306/saborbot_db";

// Parsear URL a parámetros de conexión
const { hostname, port, pathname, username, password } = new URL(dbUrl);
const dbConfig = {
  host: hostname,
  user: username,
  password,
  database: pathname.replace("/", ""),
  port: Number(port),
};


interface DecodedToken extends JwtPayload {
  id: number;
}

interface FavoritoRow extends RowDataPacket {
  id_receta: string;
}

export async function GET(req: Request) {
  try {
    const auth = req.headers.get("authorization");
    if (!auth) return NextResponse.json([], { status: 401 });

    const token = auth.split(" ")[1];
    const decoded = verify(token, JWT_SECRET) as DecodedToken;
    const id_usuario = decoded.id;

    const conn = await mysql.createConnection(dbConfig);
    const [rows] = await conn.execute<FavoritoRow[]>(
      "SELECT id_receta FROM Recetas_Favoritas WHERE id_usuario = ?",
      [id_usuario]
    );
    await conn.end();

    return NextResponse.json(rows);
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

    const conn = await mysql.createConnection(dbConfig);

    // Evitar duplicados
    await conn.execute(
      "INSERT IGNORE INTO Recetas_Favoritas (id_usuario, id_receta) VALUES (?, ?)",
      [id_usuario, id_receta]
    );

    await conn.end();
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

    const conn = await mysql.createConnection(dbConfig);
    await conn.execute(
      "DELETE FROM Recetas_Favoritas WHERE id_usuario = ? AND id_receta = ?",
      [id_usuario, id_receta]
    );
    await conn.end();

    return NextResponse.json({ message: "Favorito eliminado" });
  } catch (error) {
    console.error("❌ Error DELETE /favoritos:", error);
    return NextResponse.json({ error: "Error al eliminar favorito" }, { status: 500 });
  }
}
