// «¿Y si se descubre todo?»: reglas de música. Las canciones están en assets/audio/musica/ysd_<nombre>.mp3.
// `pistas`: tiempos en segundos de las canciones con tramo en bucle y «drop» (la parte fuerte que suena en las escenas contemplativas).
//   bucle: [inicio, fin]  mientras caminas, la canción da vueltas en ese tramo (con un fundido corto en cada vuelta)
//   drop:  segundo        al empezar una escena contemplativa con esa canción, entra unos 4 s antes (antes: 4) y llega al drop.
//   Al levantarte de la escena la canción sigue completa (ya no vuelve al bucle) hasta que cambies de sala; al terminar vuelve al segundo 0.
// `mundo` (recorrido) y `contemplativa` (escena): la primera regla cuya condición se cumpla. Variables de c:
//   acto (1|2), camino ("bueno"|"neutro"|"malo": ánimo de la partida), tono ("bueno"|"malo"|null: lo que pasó hoy antes),
//   hora ("manana"|"tarde"|"noche"), clima ("soleado"|"nublado"|"lluvia"), mapa (sala), lugar (casa|camino|escuela|patio: la calle, afuera de la casa y la entrada de la escuela son «camino»), escena ("ventana"|"banca"|"trayecto"),
//   ruta (0..4), estamina, recaidas, apoyo, bloque, dia. Solo en `mundo`: momento (la canción especial del momento disponible en esta sala, o null).
(function () {
  "use strict";
  var Y = window.YSD = window.YSD || {};
  function casa(c) { return /^casa_/.test(c.mapa); }
  function escuela(c) { return /^escuela_/.test(c.mapa); }
  // Lluvia de «It's Raining Somewhere Else»: en la parada o el patio, lloviendo, con camino neutro o malo (o bueno si antes pasó algo malo).
  function lluvia(c) { return c.clima === "lluvia" && (c.camino !== "bueno" || c.tono === "malo"); }

  Y.MUSICA = {
    // Volumen de cada canción (0–1), igualado a ~-21 LUFS medidos con ffmpeg; sube o baja el que se oiga fuerte o flojo.
    vol: {"12am": 0.52, "13am": 0.99, "acrofobia": 0.51, "antes": 0.68, "arboles": 0.57, "aurora": 0.65, "biblioteca": 0.94, "duet": 0.5, "espacios": 0.54, "frio": 1, "lluvia": 0.47, "neverending": 0.42, "nieve": 0.49, "peligro": 1, "perdida": 0.38, "respite": 0.48, "sunset": 0.41},
    volDefecto: 0.6,
    pistas: {
      // fo / fi = milisegundos de fundido al salir / entrar en cada vuelta del bucle (por defecto 200 / 450)
      duet:   { bucle: [20, 28], drop: 29, fo: 900, fi: 1400 },
      sunset: { bucle: [0, 13],  drop: 14 },
      lluvia: { bucle: [0, 18],  drop: 18 }
    },
    mundo: [
      // Las especiales ya no suenan por todos lados: solo en la sala donde hoy hay un momento contemplativo (c.momento),
      // y después de la escena siguen hasta dormir. Así no se repiten diario (ver F.momentoHoy en flujo.js).
      { pista: "lluvia", cuando: function (c) { return c.momento === "lluvia"; } },
      { pista: "sunset", cuando: function (c) { return c.momento === "sunset"; } },
      { pista: "duet",   cuando: function (c) { return c.momento === "duet"; } },
      { pista: "12am",   cuando: function (c) { return c.hora === "noche" && c.mapa === "casa_cuarto"; } },
      { pista: "13am",   cuando: function (c) { return c.hora === "noche" && casa(c); } },
      { pista: "espacios",   cuando: function (c) { return c.tono === "malo" && casa(c); } },
      { pista: "biblioteca", cuando: function (c) { return c.tono === "malo"; } },
      { pista: "acrofobia",  cuando: function (c) { return c.ruta === 4; } },
      { pista: "peligro",    cuando: function (c) { return c.mapa === "escuela_oficina"; } },
      { pista: "biblioteca", cuando: escuela },
      { pista: "arboles",    cuando: function (c) { return c.mapa === "patio"; } },
      { pista: "nieve",      cuando: function (c) { return c.lugar === "camino" && c.clima !== "soleado"; } },
      { pista: "antes",      cuando: function (c) { return c.lugar === "camino"; } },
      { pista: "respite",    cuando: casa },
      { pista: "frio" }
    ],
    contemplativa: [
      { pista: "lluvia", cuando: function (c) { return (c.escena === "trayecto" || c.escena === "banca") && lluvia(c); } },
      { pista: "sunset", cuando: function (c) { return c.camino === "bueno" && c.hora === "tarde" && c.tono === "bueno"; } },
      { pista: "duet",   cuando: function (c) { return c.camino === "malo" || c.tono === "malo"; } },
      { pista: "aurora" }
    ]
  };
})();
