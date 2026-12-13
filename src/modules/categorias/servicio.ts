import { db } from "@/db/cliente";

export type Categoria = {
  id: number;
  nombre: string;
  orden: number;
  activa: boolean;
  totalProductos: number;
};

export async function listarCategorias(): Promise<Categoria[]> {
  const resultado = await db.execute(
    `SELECT c.id, c.nombre, c.orden, c.activa,
            (SELECT COUNT(*) FROM productos p WHERE p.categoria_id = c.id) AS total
     FROM categorias c
     ORDER BY c.orden, c.id`
  );
  return resultado.rows.map((fila) => ({
    id: Number(fila.id),
    nombre: String(fila.nombre),
    orden: Number(fila.orden),
    activa: Number(fila.activa) === 1,
    totalProductos: Number(fila.total),
  }));
}