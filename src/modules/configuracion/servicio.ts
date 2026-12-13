import { z } from "zod";
import { db } from "@/db/cliente";

const porcentaje = z
  .string()
  .trim()
  .regex(/^\d{1,3}$/)
  .transform(Number)
  .refine((n) => n >= 0 && n <= 100);

export const esquemaConfiguracion = z.object({
  iva_porcentaje: porcentaje,
  nombre_negocio: z.string().trim().min(1).max(80),
  direccion_negocio: z.string().trim().min(1).max(160),
  max_descuento_cajero_porcentaje: porcentaje,
});

export type Configuracion = z.output<typeof esquemaConfiguracion>;

export async function obtenerConfiguracion(): Promise<Configuracion> {
  const resultado = await db.execute(
    "SELECT clave, valor FROM configuracion_sistema"
  );
  const mapa = new Map(
    resultado.rows.map((fila) => [String(fila.clave), String(fila.valor)])
  );

  return {
    iva_porcentaje: Number(mapa.get("iva_porcentaje") ?? 15),
    nombre_negocio: mapa.get("nombre_negocio") ?? "La Rosinelda",
    direccion_negocio: mapa.get("direccion_negocio") ?? "",
    max_descuento_cajero_porcentaje: Number(
      mapa.get("max_descuento_cajero_porcentaje") ?? 15
    ),
  };
}

export async function guardarConfiguracion(
  datos: Configuracion,
  usuarioId: number
): Promise<void> {
  const sql =
    "UPDATE configuracion_sistema SET valor = ?, actualizado_en = datetime('now'), actualizado_por = ? WHERE clave = ?";

  await db.batch(
    [
      { sql, args: [String(datos.iva_porcentaje), usuarioId, "iva_porcentaje"] },
      { sql, args: [datos.nombre_negocio, usuarioId, "nombre_negocio"] },
      { sql, args: [datos.direccion_negocio, usuarioId, "direccion_negocio"] },
      {
        sql,
        args: [
          String(datos.max_descuento_cajero_porcentaje),
          usuarioId,
          "max_descuento_cajero_porcentaje",
        ],
      },
    ],
    "write"
  );
}