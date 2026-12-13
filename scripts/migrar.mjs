import { createClient } from "@libsql/client";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
  console.error("Falta TURSO_DATABASE_URL");
  process.exit(1);
}

const db = createClient({ url, authToken });
const carpeta = path.join(process.cwd(), "src", "db", "migraciones");

await db.execute(
  "CREATE TABLE IF NOT EXISTS _migraciones (nombre TEXT PRIMARY KEY, aplicada_en TEXT NOT NULL DEFAULT (datetime('now')))"
);

const aplicadas = new Set(
  (await db.execute("SELECT nombre FROM _migraciones")).rows.map((r) => r.nombre)
);

const archivos = (await readdir(carpeta)).filter((f) => f.endsWith(".sql")).sort();
let nuevas = 0;

for (const archivo of archivos) {
  if (aplicadas.has(archivo)) {
    console.log(`Omitida (ya aplicada): ${archivo}`);
    continue;
  }
  const sql = await readFile(path.join(carpeta, archivo), "utf8");
  const tx = await db.transaction("write");
  try {
    await tx.executeMultiple(sql);
    await tx.execute({
      sql: "INSERT INTO _migraciones (nombre) VALUES (?)",
      args: [archivo],
    });
    await tx.commit();
    console.log(`Aplicada: ${archivo}`);
    nuevas++;
  } catch (error) {
    await tx.rollback();
    console.error(`Error en ${archivo}:`, error.message);
    process.exit(1);
  } finally {
    tx.close();
  }
}

console.log(`Migraciones nuevas: ${nuevas}`);
db.close();