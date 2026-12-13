import { requerirPermiso } from "@/modules/auth/guardias";

export default async function UsuariosPage() {
  await requerirPermiso("usuarios.administrar");

  return (
    <section>
      <h1 className="text-3xl font-bold text-marron">Usuarios</h1>
      <p className="mt-2 text-marron-claro">Solo visible para el administrador.</p>
    </section>
  );
}