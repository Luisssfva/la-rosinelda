import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/db/cliente";
import type { Rol, Usuario } from "./permisos";

export const NOMBRE_COOKIE = "rosinelda_sesion";
const DIAS_SESION = 7;

function hashearToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function crearSesion(usuarioId: number): Promise<void> {
  const token = randomBytes(32).toString("hex");
  await db.execute({
    sql: "INSERT INTO sesiones (id, usuario_id, expira_en) VALUES (?, ?, datetime('now', ?))",
    args: [hashearToken(token), usuarioId, `+${DIAS_SESION} days`],
  });
  const almacen = await cookies();
  almacen.set(NOMBRE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * DIAS_SESION,
  });
}

export const obtenerUsuarioActual = cache(async (): Promise<Usuario | null> => {
  const almacen = await cookies();
  const token = almacen.get(NOMBRE_COOKIE)?.value;
  if (!token) return null;

  const resultado = await db.execute({
    sql: `SELECT u.id, u.nombre, u.email, u.rol
          FROM sesiones s
          JOIN usuarios u ON u.id = s.usuario_id
          WHERE s.id = ? AND s.expira_en > datetime('now') AND u.activo = 1`,
    args: [hashearToken(token)],
  });
  const fila = resultado.rows[0];
  if (!fila) return null;

  return {
    id: Number(fila.id),
    nombre: String(fila.nombre),
    email: String(fila.email),
    rol: String(fila.rol) as Rol,
  };
});

export async function cerrarSesion(): Promise<void> {
  const almacen = await cookies();
  const token = almacen.get(NOMBRE_COOKIE)?.value;
  if (token) {
    await db.execute({
      sql: "DELETE FROM sesiones WHERE id = ?",
      args: [hashearToken(token)],
    });
  }
  almacen.delete(NOMBRE_COOKIE);
}