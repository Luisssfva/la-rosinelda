"use client";

import { useActionState, useState } from "react";
import {
  guardarConfiguracionAccion,
  type EstadoConfiguracion,
} from "@/modules/configuracion/acciones";

type Props = {
  inicial: {
    iva_porcentaje: number;
    nombre_negocio: string;
    direccion_negocio: string;
    max_descuento_cajero_porcentaje: number;
  };
};

const estadoInicial: EstadoConfiguracion = {};
const clasesInput =
  "mt-1 w-full rounded-xl border-2 border-beige px-4 py-3 text-marron outline-none focus:border-rojo";

export function FormularioConfiguracion({ inicial }: Props) {
  const [estado, accion, pendiente] = useActionState(
    guardarConfiguracionAccion,
    estadoInicial
  );
  const [iva, setIva] = useState(String(inicial.iva_porcentaje));
  const [nombre, setNombre] = useState(inicial.nombre_negocio);
  const [direccion, setDireccion] = useState(inicial.direccion_negocio);
  const [maxDescuento, setMaxDescuento] = useState(
    String(inicial.max_descuento_cajero_porcentaje)
  );

  return (
    <form action={accion} className="mt-6 max-w-xl space-y-4">
      <div>
        <label htmlFor="nombre_negocio" className="text-sm font-semibold text-marron">
          Nombre del negocio
        </label>
        <input
          id="nombre_negocio"
          name="nombre_negocio"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
          maxLength={80}
          className={clasesInput}
        />
      </div>
      <div>
        <label htmlFor="direccion_negocio" className="text-sm font-semibold text-marron">
          Dirección
        </label>
        <input
          id="direccion_negocio"
          name="direccion_negocio"
          value={direccion}
          onChange={(e) => setDireccion(e.target.value)}
          required
          maxLength={160}
          className={clasesInput}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="iva_porcentaje" className="text-sm font-semibold text-marron">
            IVA (%)
          </label>
          <input
            id="iva_porcentaje"
            name="iva_porcentaje"
            value={iva}
            onChange={(e) => setIva(e.target.value)}
            required
            inputMode="numeric"
            className={clasesInput}
          />
        </div>
        <div>
          <label
            htmlFor="max_descuento_cajero_porcentaje"
            className="text-sm font-semibold text-marron"
          >
            Descuento máximo del cajero (%)
          </label>
          <input
            id="max_descuento_cajero_porcentaje"
            name="max_descuento_cajero_porcentaje"
            value={maxDescuento}
            onChange={(e) => setMaxDescuento(e.target.value)}
            required
            inputMode="numeric"
            className={clasesInput}
          />
        </div>
      </div>
      {estado.error && (
        <p role="alert" className="rounded-lg bg-rojo/10 px-3 py-2 text-sm font-semibold text-rojo">
          {estado.error}
        </p>
      )}
      {estado.ok && (
        <p role="status" className="rounded-lg bg-celeste/30 px-3 py-2 text-sm font-semibold text-marron">
          {estado.ok}
        </p>
      )}
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-full bg-rojo px-8 py-3 font-bold text-blanco transition hover:opacity-90 disabled:opacity-60"
      >
        {pendiente ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}