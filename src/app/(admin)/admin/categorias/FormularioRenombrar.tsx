"use client";

import { useActionState } from "react";
import { renombrarCategoria, type EstadoCategoria } from "@/modules/categorias/acciones";

const estadoInicial: EstadoCategoria = {};

export function FormularioRenombrar({ id, nombre }: { id: number; nombre: string }) {
  const [estado, accion, pendiente] = useActionState(renombrarCategoria, estadoInicial);

  return (
    <form action={accion} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input
        name="nombre"
        defaultValue={nombre}
        required
        minLength={2}
        maxLength={40}
        aria-label={`Nombre de la categoría ${nombre}`}
        className="w-40 rounded-lg border-2 border-beige px-3 py-1.5 text-marron outline-none focus:border-rojo"
      />
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-full border-2 border-marron px-3 py-1 text-xs font-semibold text-marron transition hover:bg-marron hover:text-blanco disabled:opacity-60"
      >
        Guardar
      </button>
      {estado.error && (
        <span role="alert" className="text-xs font-semibold text-rojo">
          {estado.error}
        </span>
      )}
    </form>
  );
}