# Música de ysd: tus canciones, escenas contemplativas y «drop»

Todo se configura en **`js/ysd/musica_config.js`**. No hay que tocar el motor.

## 1. Pon tus canciones
Copia cada una a `assets/audio/musica/` con el nombre `ysd_<nombre>.mp3` (por ejemplo `ysd_sunset.mp3`, nombre `sunset`). Se recomienda mp3 de 1 a 5 MB; si pesan mucho, comprímelas a 128 kbps.

## 2. Cómo funciona la idea del «drop»
Cada canción es un solo archivo con una parte tranquila y una parte fuerte (el drop). Le dices al juego en qué segundos están:

```js
pistas: { sunset: { bucle: [0, 95], drop: 96 } }
```
- `bucle: [inicio, fin]`: mientras caminas, la canción da vueltas solo en ese tramo.
- `drop: segundo`: cuando empieza una escena contemplativa que usa esa misma canción, salta a ese segundo y suena fuerte.
- Al cerrar la escena vuelve al tramo en bucle.

Si no ves la escena, el drop nunca suena. Una canción sin `bucle` ni `drop` se comporta como una normal.

## 3. Reglas: qué suena y cuándo
```js
mundo: [         // mientras recorres el mapa (primera regla que se cumpla)
  { pista: "sunset", cuando: function (c) { return c.acto === 1; } }
],
contemplativa: [ // dentro de la escena contemplativa (primera que se cumpla)
  { pista: "sunset", cuando: function (c) { return c.hora === "tarde" && c.tono === "bueno"; } },
  { pista: "tristeza", cuando: function (c) { return c.tono === "malo" && c.clima === "lluvia"; } }
]
```
Si ninguna regla se cumple: en `mundo` suena la de la ruta (`ysd_ruta1`…, `ysd_calibracion`) y en `contemplativa` suena `ysd_contemplativa`. Si un archivo no existe, queda en silencio y el juego sigue.

`c` trae: `acto` (1 o 2), `ruta` (0 a 4), `tono` ("bueno", "malo" o null: lo que pasó ese día), `hora` ("manana", "tarde", "noche"), `clima` ("soleado", "nublado", "lluvia"), `escena` ("ventana", "banca", "trayecto"), `bloque`, `dia`, `estamina`.

Para el ejemplo de Sunset of Seven Suns: suena en bucle en todo el acto 1, y en una escena de tarde con día bueno salta al drop.

## 4. Cosas que debes saber
- **Para que el salto al drop funcione, el servidor tiene que aceptar «Range»** (cualquier hosting normal lo hace). El servidor simple de Python (`python3 -m http.server`) no lo hace y el salto no funciona. Para probar en tu computadora usa `python3 tools/servir_con_rango.py <carpeta>` (puerto 8766).
- Si cambias de una canción a otra distinta, hay fundido; al volver a la primera empieza desde el principio, no desde donde iba.
- El bucle por tramo se revisa 40 veces por segundo, así que puede haber un corte mínimo. Si se nota, termina el tramo en un silencio o un compás limpio.
- Las canciones pasan por el interruptor de música de Opciones y por el volumen del juego, igual que las demás.
- Probado con una pista de prueba: el bucle regresa al inicio del tramo, el drop salta al segundo indicado y al cerrar vuelve al tramo. No lo he probado con tus archivos reales ni en Firefox o Safari.

## Reglas reales (OST del equipo)

Las reglas viven en `js/ysd/musica_config.js` (comentadas). Resumen:
- **ysd_neverending**: sólo en el final secreto, pantalla oscura.
- **ysd_duet** (triste): camino malo (recaídas o energía ≤2) y, en escena contemplativa, camino/día malo. Bucle 0:20–0:28, drop 0:29.
- **ysd_sunset**: camino bueno + tarde + evento anterior bueno. Bucle 0:00–0:13, drop 0:14.
- **ysd_lluvia**: parada/patio lloviendo con camino neutro/malo (o bueno si antes pasó algo malo). Bucle 0:00–0:18, drop 0:18.
- Ambientales: 12am (cuarto de noche), 13am (casa de noche), espacios/biblioteca (mal día), acrofobia (ruta 4), peligro (oficina), biblioteca (escuela), arboles (patio), nieve (camino nublado), antes (camino), respite (casa de día), frio (resto), aurora (contemplativa por defecto).
- Escena contemplativa: 6 s obligatorios; entra ~4 s antes del drop; al salir la canción sigue hasta cambiar de sala; al acabar vuelve al 0. Todos los saltos llevan fundido corto.
- Para buscar (seek) en local hace falta `tools/servir_con_rango.py <carpeta>`; un hosting normal ya soporta Range.
