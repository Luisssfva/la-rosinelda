import { requerirPermiso } from "@/modules/auth/guardias";
import {
  cambiarEstadoCategoria,
  eliminarCategoria,
  moverCategoria,
} from "@/modules/categorias/acciones";
import { listarCategorias } from "@/modules/categorias/servicio";
import { FormularioCategoria } from "./FormularioCategoria";
import { FormularioRenombrar } from "./FormularioRenombrar";

const botonFlecha =
  "rounded-full border-2 border-beige px-2 py-0.5 text-xs font-bold text-marron transition hover:border-marron";

export default async function CategoriasPage() {
  await requerirPermiso("catalogo.administrar");
  const categorias = await listarCategorias();

  return (
    <section>
      <h1 className="text-3xl font-bold text-marron">Categorías</h1>
      <p className="mt-2 text-marron-claro">
        Solo se pueden eliminar las categorías sin productos. Las demás se pueden
        desactivar.
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl border-2 border-beige bg-blanco">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-beige/40 text-marron">
            <tr>
              <th className="px-4 py-3">Orden</th>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Productos</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {categorias.map((c, indice) => (
              <tr key={c.id} className="border-t border-beige text-marron">
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {indice > 0 && (
                      <form action={moverCategoria}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="direccion" value="arriba" />
                        <button type="submit" aria-label={`Subir ${c.nombre}`} className={botonFlecha}>
                          ↑
                        </button>
                      </form>
                    )}
                    {indice < categorias.length - 1 && (
                      <form action={moverCategoria}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="direccion" value="abajo" />
                        <button type="submit" aria-label={`Bajar ${c.nombre}`} className={botonFlecha}>
                          ↓
                        </button>
                      </form>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <FormularioRenombrar id={c.id} nombre={c.nombre} />
                </td>
                <td className="px-4 py-3">{c.totalProductos}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      c.activa
                        ? "rounded-full bg-celeste/40 px-3 py-1 font-semibold"
                        : "rounded-full bg-rojo/10 px-3 py-1 font-semibold text-rojo"
                    }
                  >
                    {c.activa ? "Activa" : "Inactiva"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <form action={cambiarEstadoCategoria}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="activar" value={c.activa ? "0" : "1"} />
                      <button
                        type="submit"
                        className="rounded-full border-2 border-marron px-4 py-1 font-semibold text-marron transition hover:bg-marron hover:text-blanco"
                      >
                        {c.activa ? "Desactivar" : "Activar"}
                      </button>
                    </form>
                    {c.totalProductos === 0 && (
                      <form action={eliminarCategoria}>
                        <input type="hidden" name="id" value={c.id} />
                        <button
                          type="submit"
                          className="rounded-full border-2 border-rojo px-4 py-1 font-semibold text-rojo transition hover:bg-rojo hover:text-blanco"
                        >
                          Eliminar
                        </button>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-2xl font-bold text-marron">Nueva categoría</h2>
      <FormularioCategoria />
    </section>
  );
}