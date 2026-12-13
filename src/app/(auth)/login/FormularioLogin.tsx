"use client";

import { useActionState } from "react";
import { iniciarSesion, type EstadoLogin } from "@/modules/auth/acciones";

const estadoInicial: EstadoLogin = {};

export function FormularioLogin() {
  const [estado, accion, pendiente] = useActionState(iniciarSesion, estadoInicial);

  return (
    <form action={accion} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="text-sm font-semibold text-marron">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className="mt-1 w-full rounded-xl border-2 border-beige px-4 py-3 text-marron outline-none focus:border-rojo"
        />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-semibold text-marron">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1 w-full rounded-xl border-2 border-beige px-4 py-3 text-marron outline-none focus:border-rojo"
        />
      </div>
      {estado.error && (
        <p role="alert" className="rounded-lg bg-rojo/10 px-3 py-2 text-sm font-semibold text-rojo">
          {estado.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pendiente}
        className="w-full rounded-full bg-rojo px-6 py-3 font-bold text-blanco transition hover:opacity-90 disabled:opacity-60"
      >
        {pendiente ? "Ingresando..." : "Ingresar"}
      </button>
    </form>
  );
}