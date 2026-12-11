-- Perspective: cuentas y logros (MySQL 5.7+ / MariaDB 10.3+). Corre este archivo una vez y luego sql/logros_seed.sql.
CREATE TABLE IF NOT EXISTS usuarios (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  correo     VARCHAR(190) NOT NULL UNIQUE,
  clave_hash VARCHAR(255) NOT NULL,
  creado     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Catálogo: lo siembra sql/logros_seed.sql a partir de js/logros-catalogo.js
CREATE TABLE IF NOT EXISTS logros (
  clave   VARCHAR(60) NOT NULL PRIMARY KEY,      -- juego_id, p. ej. ysd_lunes
  juego   VARCHAR(20) NOT NULL,
  oculto  TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS usuario_logros (
  usuario_id  INT UNSIGNED NOT NULL,
  clave       VARCHAR(60) NOT NULL,
  obtenido_en DATETIME NOT NULL,
  PRIMARY KEY (usuario_id, clave),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (clave) REFERENCES logros(clave) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Juegos que cada persona con cuenta ha abierto (denominador del porcentaje)
CREATE TABLE IF NOT EXISTS usuario_juegos (
  usuario_id INT UNSIGNED NOT NULL,
  juego      VARCHAR(20) NOT NULL,
  desde      DATETIME NOT NULL,
  PRIMARY KEY (usuario_id, juego),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
