import { Suspense } from "react";
import type { Metadata } from "next";
import { GuardiaSesion } from "./GuardarSesion";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6 text-marron-claro">Cargando...</p>}>
      <GuardiaSesion>{children}</GuardiaSesion>
    </Suspense>
  );
}