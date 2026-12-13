import { db } from "@/db/cliente";

export async function GET() {
  try {
    const resultado = await db.execute("SELECT 1 AS ok");
    return Response.json({ db: "conectada", ok: resultado.rows[0].ok });
  } catch {
    return Response.json({ db: "error" }, { status: 500 });
  }
} 