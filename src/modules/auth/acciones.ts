"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/cliente";
import { hashearContrasena, verificarContrasena } from "./contrasena.mjs";
import { cerrarSesion, crearSesion } from "./sesion";

export type EstadoLogin = { error?: string };

const MENSAJE_CREDENCIALES = "Correo o contraseña incorrectos.";
const MENSAJE_BLOQUEO =
  "Demasiados intentos fallidos. Espera 15 minutos e inténtalo de nuevo.";
const MAX_INTENTOS = 5;
const VENTANA_MINUTOS = 15;

const esquemaLogin = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
});

async function intentosFallidosRecientes(email: string): Promise<number> {
  const resultado = await db.execute({
    sql: `SELECT COUNT(*) AS total FROM intentos_login
          WHERE email = ? AND exitoso = 0
            AND creado_en > datetime('now', ?)
            AND id > COALESCE(
              (SELECT MAX(id) FROM intentos_login WHERE email = ? AND exitoso = 1), 0)`,
    args: [email, `-${VENTANA_MINUTOS} minutes`, email],
  });
  return Number(resultado.rows[0].total);
}

async function registrarIntento(email: string, exitoso: boolean): Promise<void> {
  await db.execute({
    sql: "INSERT INTO intentos_login (email, exitoso) VALUES (?, ?)",
    args: [email, exitoso ? 1 : 0],
  });
}

export async function iniciarSesion(
  _estado: EstadoLogin,
  formData: FormData
): Promise<EstadoLogin> {
  const datos = esquemaLogin.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!datos.success) {
    return { error: "Ingresa un correo y una contraseña válidos." };
  }

  const { email, password } = datos.data;

  if ((await intentosFallidosRecientes(email)) >= MAX_INTENTOS) {
    return { error: MENSAJE_BLOQUEO };
  }

  const resultado = await db.execute({
    sql: "SELECT id, password_hash FROM usuarios WHERE email = ? AND activo = 1",
    args: [email],
  });
  const fila = resultado.rows[0];

  if (!fila) {
    await hashearContrasena(password);
    await registrarIntento(email, false);
    return { error: MENSAJE_CREDENCIALES };
  }

  const correcta = await verificarContrasena(password, String(fila.password_hash));
  if (!correcta) {
    await registrarIntento(email, false);
    return { error: MENSAJE_CREDENCIALES };
  }

  await registrarIntento(email, true);
  await crearSesion(Number(fila.id));
  redirect("/admin");
}

export async function cerrarSesionAccion(): Promise<void> {
  await cerrarSesion();
  redirect("/login");
}