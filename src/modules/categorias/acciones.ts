"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db/cliente";
import { requerirPermiso } from "@/modules/auth/guardias";

export type EstadoCategoria = { error?: string; ok?: string };

const esquemaNombre = z.string().trim().min(2).max(40);
const esquemaId = z.coerce.number().int().positive();

function refrescar() {
  revalidatePath("/admin/categorias");
}

export async function crearCategoria(
  _estado: EstadoCategoria,
  formData: FormData
): Promise<EstadoCategoria> {
  await requerirPermiso("catalogo.administrar");

  const nombre = esquemaNombre.safeParse(formData.get("nombre"));
  if (!nombre.success) {
    return { error: "El nombre debe tener entre 2 y 40 caracteres." };
  }

  try {
    await db.execute({
      sql: "INSERT INTO categorias (nombre, orden) SELECT ?, COALESCE(MAX(orden), 0) + 1 FROM categorias",
      args: [nombre.data],
    });
  } catch (error) {
    if (String(error).includes("UNIQUE")) {
      return { error: "Ya existe una categoría con ese nombre." };
    }
    return { error: "No se pudo crear la categoría." };
  }

  refrescar();
  return { ok: "Categoría creada." };
}

export async function renombrarCategoria(
  _estado: EstadoCategoria,
  formData: FormData
): Promise<EstadoCategoria> {
  await requerirPermiso("catalogo.administrar");

  const id = esquemaId.safeParse(formData.get("id"));
  const nombre = esquemaNombre.safeParse(formData.get("nombre"));
  if (!id.success || !nombre.success) {
    return { error: "Nombre no válido (2 a 40 caracteres)." };
  }

  try {
    await db.execute({
      sql: "UPDATE categorias SET nombre = ? WHERE id = ?",
      args: [nombre.data, id.data],
    });
  } catch (error) {
    if (String(error).includes("UNIQUE")) {
      return { error: "Ya existe una categoría con ese nombre." };
    }
    return { error: "No se pudo guardar." };
  }

  refrescar();
  return { ok: "Guardado." };
}

export async function cambiarEstadoCategoria(formData: FormData): Promise<void> {
  await requerirPermiso("catalogo.administrar");

  const id = esquemaId.safeParse(formData.get("id"));
  if (!id.success) return;
  const activar = formData.get("activar") === "1";

  await db.execute({
    sql: "UPDATE categorias SET activa = ? WHERE id = ?",
    args: [activar ? 1 : 0, id.data],
  });
  refrescar();
}

export async function moverCategoria(formData: FormData): Promise<void> {
  await requerirPermiso("catalogo.administrar");

  const id = esquemaId.safeParse(formData.get("id"));
  const direccion = formData.get("direccion");
  if (!id.success || (direccion !== "arriba" && direccion !== "abajo")) return;

  const resultado = await db.execute("SELECT id FROM categorias ORDER BY orden, id");
  const ids = resultado.rows.map((fila) => Number(fila.id));
  const i = ids.indexOf(id.data);
  const j = direccion === "arriba" ? i - 1 : i + 1;
  if (i === -1 || j < 0 || j >= ids.length) return;

  [ids[i], ids[j]] = [ids[j], ids[i]];

  await db.batch(
    ids.map((categoriaId, indice) => ({
      sql: "UPDATE categorias SET orden = ? WHERE id = ?",
      args: [indice + 1, categoriaId],
    })),
    "write"
  );
  refrescar();
}

export async function eliminarCategoria(formData: FormData): Promise<void> {
  await requerirPermiso("catalogo.administrar");

  const id = esquemaId.safeParse(formData.get("id"));
  if (!id.success) return;

  await db.execute({
    sql: `DELETE FROM categorias
          WHERE id = ?
            AND NOT EXISTS (SELECT 1 FROM productos WHERE categoria_id = ?)
            AND NOT EXISTS (SELECT 1 FROM promociones WHERE categoria_id = ?)`,
    args: [id.data, id.data, id.data],
  });
  refrescar();
}