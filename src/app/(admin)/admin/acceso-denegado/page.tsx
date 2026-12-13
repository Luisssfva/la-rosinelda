import Link from "next/link";
import { requerirUsuario } from "@/modules/auth/guardias";

export default async function AccesoDenegadoPage() {
  await requerirUsuario();

  return (
    <section>
      <h1 className="text-3xl font-bold text-rojo">Acceso denegado</h1>
      <p className="mt-2 text-marron-claro">
        Tu rol no tiene permiso para ver esta sección.
      </p>
      <Link
        href="/admin"
        className="mt-6 inline-block rounded-full bg-rojo px-6 py-2 font-semibold text-blanco"
      >
        Volver al panel
      </Link>
    </section>
  );
}