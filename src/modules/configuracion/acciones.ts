"use server";

import { revalidatePath } from "next/cache";
import { requerirPermiso } from "@/modules/auth/guardias";
import { esquemaConfiguracion, guardarConfiguracion } from "./servicio";

export type EstadoConfiguracion = { error?: string; ok?: string };

export async function guardarConfiguracionAccion(
  _estado: EstadoConfiguracion,
  formData: FormData
): Promise<EstadoConfiguracion> {
  const usuario = await requerirPermiso("configuracion.administrar");

  const datos = esquemaConfiguracion.safeParse({
    iva_porcentaje: formData.get("iva_porcentaje"),
    nombre_negocio: formData.get("nombre_negocio"),
    direccion_negocio: formData.get("direccion_negocio"),
    max_descuento_cajero_porcentaje: formData.get("max_descuento_cajero_porcentaje"),
  });

  if (!datos.success) {
    return {
      error:
        "Revisa los valores: los porcentajes deben ser enteros entre 0 y 100 y los textos no pueden estar vacíos.",
    };
  }

  await guardarConfiguracion(datos.data, usuario.id);
  revalidatePath("/admin/configuracion");
  return { ok: "Configuración guardada." };
}