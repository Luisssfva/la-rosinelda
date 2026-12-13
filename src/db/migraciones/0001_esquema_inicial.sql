CREATE TABLE usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('administrador', 'cajero')),
  activo INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1)),
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE sesiones (
  id TEXT PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  expira_en TEXT NOT NULL,
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_sesiones_usuario ON sesiones(usuario_id);

CREATE TABLE configuracion_sistema (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL,
  descripcion TEXT,
  actualizado_en TEXT NOT NULL DEFAULT (datetime('now')),
  actualizado_por INTEGER REFERENCES usuarios(id)
);

CREATE TABLE categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE,
  orden INTEGER NOT NULL DEFAULT 0,
  activa INTEGER NOT NULL DEFAULT 1 CHECK (activa IN (0, 1))
);

CREATE TABLE productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  categoria_id INTEGER NOT NULL REFERENCES categorias(id),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  precio_centavos INTEGER NOT NULL CHECK (precio_centavos >= 0),
  imagen_url TEXT,
  activo INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1)),
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_productos_categoria ON productos(categoria_id);

CREATE TABLE insumos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE,
  unidad TEXT NOT NULL CHECK (unidad IN ('g', 'ml', 'unidad')),
  stock_actual INTEGER NOT NULL DEFAULT 0 CHECK (stock_actual >= 0),
  stock_minimo INTEGER NOT NULL DEFAULT 0 CHECK (stock_minimo >= 0),
  activo INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1))
);

CREATE TABLE recetas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  insumo_id INTEGER NOT NULL REFERENCES insumos(id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  UNIQUE (producto_id, insumo_id)
);

CREATE TABLE promociones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('porcentaje', 'monto_fijo')),
  valor INTEGER NOT NULL CHECK (valor > 0),
  alcance TEXT NOT NULL CHECK (alcance IN ('global', 'categoria', 'producto')),
  categoria_id INTEGER REFERENCES categorias(id),
  producto_id INTEGER REFERENCES productos(id),
  fecha_inicio TEXT NOT NULL,
  fecha_fin TEXT NOT NULL,
  activa INTEGER NOT NULL DEFAULT 1 CHECK (activa IN (0, 1)),
  CHECK (tipo <> 'porcentaje' OR valor <= 100),
  CHECK (fecha_fin >= fecha_inicio),
  CHECK (
    (alcance = 'global' AND categoria_id IS NULL AND producto_id IS NULL) OR
    (alcance = 'categoria' AND categoria_id IS NOT NULL AND producto_id IS NULL) OR
    (alcance = 'producto' AND producto_id IS NOT NULL AND categoria_id IS NULL)
  )
);

CREATE TABLE ventas (
  id TEXT PRIMARY KEY,
  estado TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'completada', 'cancelada')),
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  cliente_identificacion TEXT NOT NULL DEFAULT '9999999999999',
  cliente_nombre TEXT NOT NULL DEFAULT 'CONSUMIDOR FINAL',
  subtotal_centavos INTEGER NOT NULL CHECK (subtotal_centavos >= 0),
  descuento_tipo TEXT NOT NULL DEFAULT 'ninguno'
    CHECK (descuento_tipo IN ('ninguno', 'promocion', 'manual')),
  promocion_id INTEGER REFERENCES promociones(id),
  descuento_centavos INTEGER NOT NULL DEFAULT 0 CHECK (descuento_centavos >= 0),
  descuento_usuario_id INTEGER REFERENCES usuarios(id),
  total_centavos INTEGER NOT NULL CHECK (total_centavos >= 0),
  base_imponible_centavos INTEGER NOT NULL CHECK (base_imponible_centavos >= 0),
  iva_centavos INTEGER NOT NULL CHECK (iva_centavos >= 0),
  iva_porcentaje INTEGER NOT NULL CHECK (iva_porcentaje >= 0),
  creado_en TEXT NOT NULL DEFAULT (datetime('now')),
  completada_en TEXT,
  CHECK (descuento_centavos <= subtotal_centavos),
  CHECK (total_centavos = subtotal_centavos - descuento_centavos),
  CHECK (base_imponible_centavos + iva_centavos = total_centavos),
  CHECK (descuento_tipo <> 'ninguno' OR descuento_centavos = 0),
  CHECK (descuento_tipo <> 'promocion' OR promocion_id IS NOT NULL)
);

CREATE INDEX idx_ventas_estado ON ventas(estado);
CREATE INDEX idx_ventas_creado ON ventas(creado_en);

CREATE TABLE venta_detalles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  venta_id TEXT NOT NULL REFERENCES ventas(id),
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  nombre_producto TEXT NOT NULL,
  precio_unitario_centavos INTEGER NOT NULL CHECK (precio_unitario_centavos >= 0),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  subtotal_centavos INTEGER NOT NULL CHECK (subtotal_centavos >= 0),
  receta_snapshot TEXT NOT NULL DEFAULT '[]'
);

CREATE INDEX idx_detalles_venta ON venta_detalles(venta_id);

CREATE TABLE pagos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  venta_id TEXT NOT NULL REFERENCES ventas(id),
  idempotency_key TEXT NOT NULL UNIQUE,
  metodo TEXT NOT NULL CHECK (metodo IN ('efectivo', 'tarjeta', 'transferencia')),
  estado TEXT NOT NULL CHECK (estado IN ('aprobado', 'rechazado')),
  monto_centavos INTEGER NOT NULL CHECK (monto_centavos >= 0),
  monto_recibido_centavos INTEGER CHECK (monto_recibido_centavos >= 0),
  vuelto_centavos INTEGER CHECK (vuelto_centavos >= 0),
  tarjeta_digitos TEXT CHECK (tarjeta_digitos IS NULL OR length(tarjeta_digitos) = 4),
  referencia TEXT,
  motivo_rechazo TEXT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_pagos_venta ON pagos(venta_id);

CREATE UNIQUE INDEX ux_pagos_un_aprobado_por_venta
  ON pagos(venta_id) WHERE estado = 'aprobado';

CREATE UNIQUE INDEX ux_pagos_referencia_aprobada
  ON pagos(referencia) WHERE estado = 'aprobado' AND metodo = 'transferencia';

CREATE TABLE secuencias_comprobante (
  serie TEXT PRIMARY KEY,
  ultimo_numero INTEGER NOT NULL DEFAULT 0 CHECK (ultimo_numero >= 0)
);

CREATE TABLE facturas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  serie TEXT NOT NULL REFERENCES secuencias_comprobante(serie),
  numero INTEGER NOT NULL CHECK (numero > 0),
  venta_id TEXT NOT NULL UNIQUE REFERENCES ventas(id),
  estado TEXT NOT NULL DEFAULT 'emitida' CHECK (estado IN ('emitida', 'anulada')),
  fecha_emision TEXT NOT NULL DEFAULT (datetime('now')),
  anulada_en TEXT,
  anulada_por INTEGER REFERENCES usuarios(id),
  motivo_anulacion TEXT,
  anulada_con_merma INTEGER CHECK (anulada_con_merma IN (0, 1)),
  UNIQUE (serie, numero),
  CHECK (
    (estado = 'emitida' AND anulada_en IS NULL) OR
    (estado = 'anulada' AND anulada_en IS NOT NULL AND anulada_por IS NOT NULL
      AND motivo_anulacion IS NOT NULL AND length(trim(motivo_anulacion)) > 0)
  )
);

CREATE TRIGGER trg_facturas_no_borrar
BEFORE DELETE ON facturas
BEGIN
  SELECT RAISE(ABORT, 'Las facturas no se pueden eliminar');
END;

CREATE TABLE movimientos_inventario (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  insumo_id INTEGER NOT NULL REFERENCES insumos(id),
  tipo TEXT NOT NULL
    CHECK (tipo IN ('entrada', 'salida', 'ajuste', 'reversion', 'merma')),
  cantidad INTEGER NOT NULL CHECK (cantidad <> 0),
  stock_resultante INTEGER NOT NULL CHECK (stock_resultante >= 0),
  venta_id TEXT REFERENCES ventas(id),
  factura_id INTEGER REFERENCES facturas(id),
  motivo TEXT,
  usuario_id INTEGER REFERENCES usuarios(id),
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_movimientos_insumo ON movimientos_inventario(insumo_id);
CREATE INDEX idx_movimientos_venta ON movimientos_inventario(venta_id);

INSERT INTO configuracion_sistema (clave, valor, descripcion) VALUES
  ('iva_porcentaje', '15', 'Porcentaje de IVA aplicado a las ventas'),
  ('nombre_negocio', 'La Rosinelda', 'Nombre comercial'),
  ('direccion_negocio', 'Ibarra, Imbabura, Ecuador', 'Direccion mostrada en comprobantes'),
  ('max_descuento_cajero_porcentaje', '15', 'Descuento manual maximo permitido al cajero');

INSERT INTO categorias (nombre, orden) VALUES
  ('Sabores', 1),
  ('Conos', 2),
  ('Copas', 3),
  ('Toppings', 4),
  ('Bebidas', 5);

INSERT INTO secuencias_comprobante (serie, ultimo_numero) VALUES ('001-001', 0);