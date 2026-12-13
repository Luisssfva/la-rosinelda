import { requerirUsuario } from "@/modules/auth/guardias";

export default async function PanelPage() {
  const usuario = await requerirUsuario();

  return (
    <section>
      <h1 className="text-3xl font-bold text-marron">Hola, {usuario.nombre}</h1>
      <p className="mt-2 text-marron-claro">
        Sesión iniciada como {usuario.rol}. Los módulos se irán sumando aquí.
      </p>
    </section>
  );
}