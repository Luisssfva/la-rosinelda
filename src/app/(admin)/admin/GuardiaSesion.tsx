import Link from "next/link";
import { cerrarSesionAccion } from "@/modules/auth/acciones";
import { requerirUsuario } from "@/modules/auth/guardias";
import { puede, type Permiso } from "@/modules/auth/permisos";

const enlaces: readonly { href: string; texto: string; permiso: Permiso }[] = [
  { href: "/admin/pos", texto: "POS", permiso: "pos.operar" },
  { href: "/admin/productos", texto: "Productos", permiso: "catalogo.administrar" },
  { href: "/admin/categorias", texto: "Categorías", permiso: "catalogo.administrar" },
  { href: "/admin/usuarios", texto: "Usuarios", permiso: "usuarios.administrar" },
  { href: "/admin/configuracion", texto: "Configuración", permiso: "configuracion.administrar" },
];

export async function GuardiaSesion({ children }: { children: React.ReactNode }) {
  const usuario = await requerirUsuario();
  const visibles = enlaces.filter((e) => puede(usuario.rol, e.permiso));

  return (
    <div className="min-h-screen bg-beige/20">
      <header className="bg-marron text-beige">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <nav className="flex flex-wrap gap-5 text-sm font-semibold">
            <Link href="/admin" className="text-amarillo">
              La Rosinelda
            </Link>
            {visibles.map((e) => (
              <Link key={e.href} href={e.href} className="hover:text-amarillo">
                {e.texto}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4 text-sm">
            <span>
              {usuario.nombre} ({usuario.rol})
            </span>
            <form action={cerrarSesionAccion}>
              <button
                type="submit"
                className="rounded-full bg-rojo px-4 py-1.5 font-semibold text-blanco ring-1 ring-beige"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}