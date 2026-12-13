"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/cliente";
import { hashearContrasena, verificarContrasena } from "./contrasena.mjs";
import { cerrarSesion, crearSesion } from "./sesion";

export type EstadoLogin = { error?: string };

const MENSAJE_CREDENCIALES = "Correo o contraseña incorrectos.";

const esquemaLogin = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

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
  const resultado = await db.execute({
    sql: "SELECT id, password_hash FROM usuarios WHERE email = ? AND activo = 1",
    args: [email],
  });
  const fila = resultado.rows[0];

  if (!fila) {
    await hashearContrasena(password);
    return { error: MENSAJE_CREDENCIALES };
  }

  const correcta = await verificarContrasena(password, String(fila.password_hash));
  if (!correcta) return { error: MENSAJE_CREDENCIALES };

  await crearSesion(Number(fila.id));
  redirect("/admin");
}

export async function cerrarSesionAccion(): Promise<void> {
  await cerrarSesion();
  redirect("/login");
}