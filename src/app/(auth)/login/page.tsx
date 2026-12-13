import Image from "next/image";
import type { Metadata } from "next";
import { FormularioLogin } from "./FormularioLogin";

export const metadata: Metadata = {
  title: "Ingresar",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-marron px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl bg-blanco p-8 shadow-2xl ring-4 ring-amarillo">
        <Image
          src="/images/logo.png"
          alt="La Rosinelda"
          width={160}
          height={64}
          priority
          className="mx-auto h-16 w-auto"
        />
        <h1 className="mt-4 text-center text-2xl font-bold text-marron">
          Acceso al sistema
        </h1>
        <FormularioLogin />
      </div>
    </main>
  );
}