# Audio de Perspective

## Música
Los archivos están en `assets/audio/musica/`. Si falta un archivo, el juego funciona en silencio
(el botón «Música» aparece desactivado). Formatos: `.mp3` y, opcional, `.ogg` con el mismo nombre.

| Archivo | Juego | Uso |
|---|---|---|
| `alz_musica.mp3` / `.ogg` | Alzheimer | Música del juego |
| `aut_musica_calma.mp3` / `.ogg` | Autismo | Capa base, tranquila. Baja de volumen cuando sube el nivel sensorial |
| `aut_musica_ruido.mp3` (solo mp3, opcional) | Autismo | Capa de «ruido» del mismo tempo y tono. Sube con el nivel sensorial; se mantiene baja con audífonos. Si no existe, el juego funciona sin ella |
| `dep_musica.mp3` / `.ogg` | Depresión | Música del juego |

- La música empieza al pulsar «Empezar» (los navegadores no permiten sonido automático).
- Si cambias una pista, que haga bucle sin corte (revísalo en Audacity) y que pese como máximo 1-2 MB.

## Licencia de la música
Todas las pistas de `assets/audio/musica/` son **CC0 1.0 (dedicación al dominio público)**: pueden
usarse, copiarse, modificarse y distribuirse, incluso con fines comerciales, sin pedir permiso y sin
atribución obligatoria. Más información: https://creativecommons.org/publicdomain/zero/1.0/deed.es

## Efectos de sonido
No hay archivos: el motor los genera por código (acierto, error, clic, telas que suben y bajan, ayuda, fin).
El jugador puede silenciar efectos y música y ajustar el volumen; se recuerda su elección.

## «¿Y si se descubre todo?» (cuarto juego)
Las pistas van en `assets/audio/musica/` con prefijo `ysd_`, en `.mp3` y, opcional, `.ogg` con el mismo nombre.
Si falta una, ese tramo queda en silencio y el juego sigue (el botón «Música» no se rompe).

| Archivo | Cuándo suena |
|---|---|
| `ysd_titulo` | Pantalla de título |
| `ysd_calibracion` | Primer acto, mientras se calibra la ruta (los 7 momentos) |
| `ysd_ruta1` | Ruta 1, Escuela |
| `ysd_ruta2` | Ruta 2, Casa y notas |
| `ysd_ruta3` | Ruta 3, Chistes |
| `ysd_ruta4` | Ruta 4, Mínimo |
| `ysd_contemplativa` | Escenas contemplativas (ventana, cielo, etc.) |

- Los guiones pueden pedir una pista con `@musica nombre` (el nombre es lo que va después de `ysd_`).
- Los ambientes (lluvia, viento, tráfico, murmullo, tele) y los efectos (alarma, mensaje, timbre, paso, puerta, pausa, batería) los genera el motor por código: no hay archivos que hacer.
- **Licencia**: si usas música de Omori o de Doki Doki Literature Club, es solo para uso privado.
  Si el sitio llega a publicarse, cámbiala por música propia o CC0 antes de subirlo.
