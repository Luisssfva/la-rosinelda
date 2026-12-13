import { createClient } from "@libsql/client";
import { hashearContrasena } from "../src/modules/auth/contrasena.mjs";

const {
  TURSO_DATABASE_URL,
  TURSO_AUTH_TOKEN,
  USUARIO_NOMBRE,
  USUARIO_EMAIL,
  USUARIO_PASSWORD,
  USUARIO_ROL,
} = process.env;

function fallar(mensaje) {
  console.error(mensaje);
  process.exit(1);
}

if (!TURSO_DATABASE_URL) fallar("Falta TURSO_DATABASE_URL");
if (!USUARIO_NOMBRE || !USUARIO_EMAIL || !USUARIO_PASSWORD || !USUARIO_ROL) {
  fallar("Faltan USUARIO_NOMBRE, USUARIO_EMAIL, USUARIO_PASSWORD o USUARIO_ROL");
}
if (!["administrador", "cajero"].includes(USUARIO_ROL)) {
  fallar("USUARIO_ROL debe ser administrador o cajero");
}
if (USUARIO_PASSWORD.length < 10) {
  fallar("La contraseña debe tener al menos 10 caracteres");
}

const db = createClient({ url: TURSO_DATABASE_URL, authToken: TURSO_AUTH_TOKEN });
const email = USUARIO_EMAIL.trim().toLowerCase();

try {
  if (USUARIO_ROL === "administrador") {
    const existentes = await db.execute(
      "SELECT COUNT(*) AS total FROM usuarios WHERE rol = 'administrador'"
    );
    if (Number(existentes.rows[0].total) > 0) {
      fallar("Ya existe un administrador. Los siguientes se crean desde el panel.");
    }
  }

  const passwordHash = await hashearContrasena(USUARIO_PASSWORD);
  await db.execute({
    sql: "INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)",
    args: [USUARIO_NOMBRE.trim(), email, passwordHash, USUARIO_ROL],
  });
  console.log(`Usuario creado: ${email} (${USUARIO_ROL})`);
} catch (error) {
  fallar(`No se pudo crear el usuario: ${error.message}`);
} finally {
  db.close();
}