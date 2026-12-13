import { redirect } from "next/navigation";
import { puede, type Permiso, type Usuario } from "./permisos";
import { obtenerUsuarioActual } from "./sesion";

export async function requerirUsuario(): Promise<Usuario> {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) redirect("/login");
  return usuario;
}

export async function requerirPermiso(permiso: Permiso): Promise<Usuario> {
  const usuario = await requerirUsuario();
  if (!puede(usuario.rol, permiso)) redirect("/admin/acceso-denegado");
  return usuario;
}