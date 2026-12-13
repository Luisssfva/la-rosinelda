import Link from "next/link";
import { cerrarSesionAccion } from "@/modules/auth/acciones";
import { requerirUsuario } from "@/modules/auth/guardias";
import { puede } from "@/modules/auth/permisos";

export async function GuardiaSesion({ children }: { children: React.ReactNode }) {
  const usuario = await requerirUsuario();

  return (
    <div className="min-h-screen bg-beige/20">
      <header className="bg-marron text-beige">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <nav className="flex flex-wrap gap-5 text-sm font-semibold">
            <Link href="/admin" className="text-amarillo">
              La Rosinelda
            </Link>
            {puede(usuario.rol, "pos.operar") && (
              <Link href="/admin/pos" className="hover:text-amarillo">
                POS
              </Link>
            )}
            {puede(usuario.rol, "usuarios.administrar") && (
              <Link href="/admin/usuarios" className="hover:text-amarillo">
                Usuarios
              </Link>
            )}
            {puede(usuario.rol, "configuracion.administrar") && (
              <Link href="/admin/configuracion" className="hover:text-amarillo">
                Configuración
              </Link>
            )}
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