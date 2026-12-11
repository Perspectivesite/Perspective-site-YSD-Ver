# Cuentas y logros con PHP + MySQL (sustituye a Firebase)

Los logros de los 4 juegos ahora se guardan en MySQL a través de una API en PHP (`api/index.php`). El sitio sigue siendo HTML y JS; solo el servidor necesita **PHP 7.4 o más nuevo con PDO MySQL** (casi cualquier hosting lo trae).

## Instalar (10 minutos)
1. **Sube** toda la carpeta del sitio al hosting (con `api/`, `sql/` y `js/`).
2. **Crea la base de datos** en MySQL (phpMyAdmin → Nueva) y un usuario con permisos sobre ella.
3. **Importa** `sql/schema.sql` y después `sql/logros_seed.sql` (phpMyAdmin → Importar).
4. **Copia** `api/config.ejemplo.php` como `api/config.php` y pon tu servidor, base, usuario y contraseña. Este archivo no se sube a repositorios (`api/.htaccess` lo bloquea en Apache; si el servidor no es Apache, ponlo fuera de la carpeta pública y cambia la ruta en `index.php`).
5. Abre `logros.html`, crea una cuenta y ábrela en otro navegador: los logros deben aparecer.

Si el servidor no responde, el sitio y los juegos funcionan igual: los logros se quedan en el navegador y se suben cuando haya conexión.

## Tablas
| Tabla | Contenido |
|---|---|
| `usuarios` | `correo` (único) y `clave_hash` (password_hash; nunca la clave) |
| `logros` | Catálogo: `clave` (`juego_id`), `juego`, `oculto`. Se siembra desde `js/logros-catalogo.js` con `node tools/sembrar_logros_sql.js` |
| `usuario_logros` | `usuario_id`, `clave`, `obtenido_en` |
| `usuario_juegos` | `usuario_id`, `juego`, `desde`. Es el denominador del porcentaje |

Porcentaje de un logro = jugadores con ese logro ÷ jugadores con cuenta que abrieron ese juego (se calcula con `COUNT` en la acción `conteos`; ya no hay contadores aparte).

## Qué cambió respecto a Firebase
- **No hay «Entrar con Google».** Con MySQL haría falta un OAuth propio con credenciales de Google; el botón se oculta solo.
- `js/nube.js` es nuevo y mantiene la misma interfaz, así que `logros.js`, los 4 juegos y la página de logros casi no cambiaron. La versión anterior queda en `js/nube-firebase.OLD.js`; `firestore.rules`, `firebase.json` y `tools/sembrar_logros.js` ya no se usan.
- `js/config.js` ahora solo contiene `window.NUBE_API = true` (con `false` se apagan las cuentas).

## Seguridad básica incluida
Contraseñas con `password_hash`; sesión por cookie `HttpOnly` y `SameSite=Lax`; las acciones que cambian datos exigen POST con la cabecera `X-Requested-With`; los logros y juegos que se envían se validan contra el catálogo; las consultas usan parámetros (sin inyección SQL). **No incluye** límite de intentos de acceso ni recuperación de contraseña.

## Probado
La API se probó con SQLite (registro, correo repetido, clave corta, sync que ignora logros falsos, conteos, entrar, salir, borrar y petición sin cabecera) y la página `logros.html` de punta a punta en Chromium. **No se probó contra MySQL real**: la única diferencia es `INSERT IGNORE` en vez de `INSERT OR IGNORE`, que la API elige sola.
