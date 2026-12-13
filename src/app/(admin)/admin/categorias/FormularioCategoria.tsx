"use client";

import { useActionState, useEffect, useRef } from "react";
import { crearCategoria, type EstadoCategoria } from "@/modules/categorias/acciones";

const estadoInicial: EstadoCategoria = {};

export function FormularioCategoria() {
  const [estado, accion, pendiente] = useActionState(crearCategoria, estadoInicial);
  const formulario = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado.ok) formulario.current?.reset();
  }, [estado]);

  return (
    <form ref={formulario} action={accion} className="mt-4 flex max-w-xl flex-wrap items-end gap-3">
      <div className="min-w-48 flex-1">
        <label htmlFor="nombre" className="text-sm font-semibold text-marron">
          Nombre de la categoría
        </label>
        <input
          id="nombre"
          name="nombre"
          required
          minLength={2}
          maxLength={40}
          className="mt-1 w-full rounded-xl border-2 border-beige px-4 py-3 text-marron outline-none focus:border-rojo"
        />
      </div>
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-full bg-rojo px-8 py-3 font-bold text-blanco transition hover:opacity-90 disabled:opacity-60"
      >
        {pendiente ? "Creando..." : "Crear"}
      </button>
      {estado.error && (
        <p role="alert" className="w-full rounded-lg bg-rojo/10 px-3 py-2 text-sm font-semibold text-rojo">
          {estado.error}
        </p>
      )}
      {estado.ok && (
        <p role="status" className="w-full rounded-lg bg-celeste/30 px-3 py-2 text-sm font-semibold text-marron">
          {estado.ok}
        </p>
      )}
    </form>
  );
}