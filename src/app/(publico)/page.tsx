import Image from "next/image";

const colores = [
  { nombre: "Marrón principal", hex: "#61340E", clase: "bg-marron" },
  { nombre: "Marrón claro", hex: "#875C38", clase: "bg-marron-claro" },
  { nombre: "Beige", hex: "#D9C090", clase: "bg-beige" },
  { nombre: "Rojo", hex: "#BB1F34", clase: "bg-rojo" },
  { nombre: "Amarillo", hex: "#FBD356", clase: "bg-amarillo" },
  { nombre: "Celeste", hex: "#7DCBE3", clase: "bg-celeste" },
  { nombre: "Blanco", hex: "#FFFFFF", clase: "bg-blanco" },
];

export default function InicioPage() {
  return (
    <>
      <header className="border-b border-beige bg-blanco">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Image
            src="/images/logo.png"
            alt="La Rosinelda"
            width={160}
            height={64}
            priority
            className="h-14 w-auto"
          />
          <nav className="hidden gap-6 text-sm font-semibold text-marron-claro sm:flex">
            <a href="#">Inicio</a>
            <a href="#">Catálogo</a>
            <a href="#">Promociones</a>
            <a href="#">Contacto</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-beige/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
            <span className="inline-block rounded-full bg-amarillo px-4 py-1 text-sm font-bold text-marron">
              Desde 1988 · Ibarra, Imbabura
            </span>
            <h1 className="mt-4 text-4xl font-bold text-marron sm:text-5xl">
              El placer de saborear
            </h1>
            <p className="mt-4 max-w-xl text-lg text-marron-claro">
              Heladería, frutería y cafetería tradicional. Productos 100%
              naturales, preparados artesanalmente con frutas escogidas.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#"
                className="rounded-lg bg-rojo px-6 py-3 font-semibold text-blanco transition hover:opacity-90"
              >
                Ver catálogo
              </a>
              <a
                href="#"
                className="rounded-lg border-2 border-marron px-6 py-3 font-semibold text-marron transition hover:bg-marron hover:text-blanco"
              >
                Contacto
              </a>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-bold text-marron">
            Verificación de identidad visual (temporal)
          </h2>
          <p className="mt-1 text-marron-claro">
            Esta sección se eliminará cuando construyamos el sitio real.
          </p>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {colores.map((color) => (
              <li
                key={color.hex}
                className="overflow-hidden rounded-lg border border-beige"
              >
                <div className={`h-20 ${color.clase}`} />
                <div className="p-2 text-xs">
                  <p className="font-semibold text-marron">{color.nombre}</p>
                  <p className="text-marron-claro">{color.hex}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 space-y-1 text-marron">
            <p className="font-normal">Open Sans 400: texto normal</p>
            <p className="font-semibold">Open Sans 600: texto seminegrita</p>
            <p className="font-bold">Open Sans 700: texto negrita</p>
          </div>
        </section>
      </main>
    </>
  );
}