import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const LONGITUD_HASH = 64;

export async function hashearContrasena(contrasena) {
  const sal = randomBytes(16).toString("hex");
  const derivada = await scryptAsync(contrasena, sal, LONGITUD_HASH);
  return `${sal}:${derivada.toString("hex")}`;
}

export async function verificarContrasena(contrasena, almacenado) {
  const [sal, hashHex] = almacenado.split(":");
  if (!sal || !hashHex) return false;
  const esperado = Buffer.from(hashHex, "hex");
  const derivada = await scryptAsync(contrasena, sal, esperado.length);
  return timingSafeEqual(derivada, esperado);
}