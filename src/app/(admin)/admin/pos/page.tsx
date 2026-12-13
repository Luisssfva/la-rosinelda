import { requerirPermiso } from "@/modules/auth/guardias";

export default async function PosPage() {
  await requerirPermiso("pos.operar");

  return (
    <section>
      <h1 className="text-3xl font-bold text-marron">Punto de venta</h1>
      <p className="mt-2 text-marron-claro">Disponible para administrador y cajero.</p>
    </section>
  );
}