export type Rol = "administrador" | "cajero";

export type Usuario = {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
};

const PERMISOS_POR_ROL = {
  administrador: [
    "pos.operar",
    "descuento.manual",
    "facturas.consultar",
    "disponibilidad.consultar",
    "catalogo.administrar",
    "inventario.administrar",
    "recetas.administrar",
    "promociones.administrar",
    "usuarios.administrar",
    "reportes.consultar",
    "facturas.anular",
    "configuracion.administrar",
  ],
  cajero: [
    "pos.operar",
    "descuento.manual",
    "facturas.consultar",
    "disponibilidad.consultar",
  ],
} as const satisfies Record<Rol, readonly string[]>;

export type Permiso = (typeof PERMISOS_POR_ROL.administrador)[number];

export function puede(rol: Rol, permiso: Permiso): boolean {
  return (PERMISOS_POR_ROL[rol] as readonly string[]).includes(permiso);
}