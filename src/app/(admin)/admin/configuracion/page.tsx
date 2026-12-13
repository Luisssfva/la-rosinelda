import { requerirPermiso } from "@/modules/auth/guardias";
import { obtenerConfiguracion } from "@/modules/configuracion/servicio";
import { FormularioConfiguracion } from "./FormularioConfiguracion";

export default async function ConfiguracionPage() {
  await requerirPermiso("configuracion.administrar");
  const configuracion = await obtenerConfiguracion();

  return (
    <section>
      <h1 className="text-3xl font-bold text-marron">Configuración</h1>
      <p className="mt-2 text-marron-claro">
        Los cambios de IVA se aplican solo a las ventas nuevas. Las ventas ya
        registradas conservan la tasa con la que se hicieron.
      </p>
      <FormularioConfiguracion inicial={configuracion} />
    </section>
  );
}