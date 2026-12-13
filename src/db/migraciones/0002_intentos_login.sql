CREATE TABLE intentos_login (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  exitoso INTEGER NOT NULL CHECK (exitoso IN (0, 1)),
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_intentos_login_email ON intentos_login(email, creado_en);