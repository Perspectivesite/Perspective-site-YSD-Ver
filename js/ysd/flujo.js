// «¿Y si se descubre todo?»: el flujo del juego.
// Acto 1 (calibración de 7 interacciones, ruta, 3 momentos) -> Acto 2 (3 días con estamina, ayuda y recaída) -> finales.
// Todos los números de balance están en la tabla NUM y las de lugares en BEATS, MOMENTOS, EVENTOS y PUESTOS.
(function () {
  "use strict";
  var Y = window.YSD = window.YSD || {}, Est = Y.Est, Mu = Y.Mundo, D = Y.Dialogo, Au = Y.Audio, F = Y.Flujo = {};
  var NUM = Est.NUM;
  Y.s = null;

  /* ====================== Datos de lugares y personas ====================== */
  var BEATS = [
    { id: "cal1", mapa: "casa", anc: "mama", npc: "mama", hora: "manana", txt: "Mamá, en la cocina" },
    { id: "cal2", mapa: "camino", anc: "iker", npc: "iker", hora: "manana", txt: "Iker, en el camino" },
    { id: "cal3", mapa: "escuela", anc: "cartel", hora: "manana", txt: "La entrada de la escuela" },
    { id: "cal4", mapa: "escuela", anc: "maestra", npc: "maestra", hora: "manana", txt: "El salón" },
    { id: "cal5", mapa: "escuela", anc: "banca_mc", hora: "manana", txt: "Tu banca" },
    { id: "cal6", mapa: "escuela", anc: "iker_pasillo", npc: "iker", hora: "tarde", txt: "Iker, en el pasillo" },
    { id: "cal7", mapa: "escuela", anc: "orient_pasillo", npc: "orientadora", hora: "tarde", txt: "La orientadora, en el pasillo" }
  ];
  var MOMENTOS = {
    1: [{ id: "m1", mapa: "escuela", anc: "banca_mc", txt: "Tu banca" }, { id: "m2", mapa: "escuela", anc: "casillero", txt: "Tu casillero" }, { id: "m3", mapa: "escuela", anc: "salon_puerta", txt: "La puerta del salón" }],
    2: [{ id: "m1", mapa: "casa", anc: "mesa", hora: "noche", txt: "La mesa" }, { id: "m2", mapa: "casa", anc: "tel", hora: "noche", txt: "El pasillo" }, { id: "m3", mapa: "casa", anc: "escritorio", hora: "noche", txt: "Tu escritorio" }],
    3: [{ id: "m1", mapa: "patio", anc: "banca", txt: "La banca del patio" }, { id: "m2", mapa: "patio", anc: "cumple", txt: "El patio" }, { id: "m3", mapa: "camino", anc: "mitad", hora: "tarde", txt: "El camino a casa" }],
    4: [{ id: "m1", mapa: "escuela", anc: "salon_puerta", txt: "La puerta del salón" }, { id: "m2", mapa: "escuela", anc: "comedor", txt: "El salón" }, { id: "m3", mapa: "casa", anc: "sala", hora: "tarde", txt: "La sala de tu casa" }]
  };
  // Dónde pasa cada evento de la ruta: a = la primera recaída (día 2), d4 = la grieta grande (día 4), d3 = la del último día.
  var EVENTOS = {
    1: { a: ["escuela", "pasillo_centro"], d4: ["escuela", "salon_centro"], d3: ["escuela", "casillero"] },
    2: { a: ["casa", "cocina"], d4: ["casa", "mesa"], d3: ["casa", "sala"] },
    3: { a: ["patio", "centro"], d4: ["patio", "grupo"], d3: ["escuela", "entrada"] },
    4: { a: ["escuela", "salon_centro"], d4: ["escuela", "pasillo_centro"], d3: ["escuela", "comedor"] }
  };
  var CLAVE_EV = { recaida_a: "a", grieta: "d4", recaida_d3: "d3" };
  function lugEvento(q, ev) { return EVENTOS[q.ruta][CLAVE_EV[ev.id] || "a"]; }
  var PERS = {
    mama: { n: "Mamá", sprite: "mama", quien: "Mamá" }, papa: { n: "Papá", sprite: "papa", quien: "Papá" }, tia: { n: "Tía", sprite: "tia", quien: "Tía" },
    iker: { n: "Iker", sprite: "iker", tipo: "walk", quien: "Iker" }, maestra: { n: "la maestra", sprite: "maestra", quien: "Maestra" },
    orientadora: { n: "la orientadora", sprite: "orientadora", quien: "Orientadora" }, psicologa: { n: "la psicóloga", sprite: "psicologa", quien: "Psicóloga" },
    grupo: { n: "el grupo", sprite: "comp_a", tipo: "grupo", quien: "Compañeros" }
  };
  var PUESTOS = {
    1: [["orientadora", "escuela", "oficina"], ["iker", "escuela", "iker_pasillo"], ["mama", "casa", "mama"], ["grupo", "patio", "grupo"]],
    2: [["orientadora", "escuela", "oficina"], ["maestra", "escuela", "maestra"], ["tia", "casa", "tia"], ["mama", "casa", "mama"], ["papa", "casa", "papa"]],
    3: [["iker", "patio", "banca2"], ["psicologa", "escuela", "oficina"], ["maestra", "escuela", "maestra"], ["grupo", "patio", "grupo"]],
    4: [["maestra", "escuela", "maestra"], ["orientadora", "escuela", "oficina"], ["grupo", "escuela", "salon_fondo"]]
  };
  var AYUDA = {
    1: { orientadora: ["funciona"], iker: ["medias"], mama: ["bloquea"], grupo: ["bloquea"] },
    2: { orientadora: ["funciona"], maestra: ["funciona"], tia: ["medias"], mama: ["bloquea"], papa: ["bloquea"] },
    3: { iker: ["bloquea", "funciona"], psicologa: ["funciona"], maestra: ["medias"], grupo: ["bloquea"] },
    4: { maestra: ["funciona"], orientadora: ["medias"], grupo: ["bloquea"] }
  };
  var RANGO = { bloquea: 0, medias: 1, funciona: 2 };
  var NOMBRE_RUTA = { 1: "Escuela", 2: "Casa y notas", 3: "Chistes", 4: "Mínimo" };
  F.NOMBRE_RUTA = NOMBRE_RUTA; F.PERS = PERS; F.AYUDA = AYUDA; F.PUESTOS = PUESTOS;
  var CLAVE_CAL = { evita: 1, casa: 2, disimula: 3, minimo: 4 };
  // Parada de camión (camino). Solo cuando hay salida con amigos: por la tarde, una vez al día. e = energía que suma (+) o resta (−) la salida
  // según la ruta; null = esa ruta no te deja hacerlo. txt = lo que se cuenta al subir. Si antes pasó algo muy malo o muy bueno, sale una escena contemplativa.
  var PARADA = {
    1: { e: 1, txt: ["Iker y otros dos te hacen un lugar en el camión. Nadie pregunta nada difícil.", "Por un rato solo van de un lado a otro, hablando de cualquier cosa."] },
    2: { e: -1, txt: ["Te subes con ellos aunque lo que quieres es estar en casa.", "Sonríes en los momentos correctos. Cuando bajas, el cuerpo pesa más."] },
    3: { e: -1, txt: ["Haces reír a todos durante todo el trayecto.", "Nadie nota lo que te cuesta. Al bajar estás vacío, como una pila gastada."] },
    4: { e: null, txt: ["Hoy no. Solo quieres hacer lo mínimo y que el día termine.", "Dejas pasar el camión."] }
  };
  F.PARADA = PARADA;
  var RECOMPENSA_CONT = { soleado: { e: 1, c: 0 }, nublado: { e: 1, c: 0, apoyo: 1 }, lluvia: { e: 1, c: -1 } };

  /* ====================== Utilidades de estado ====================== */
  function s() { return Y.s; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  Y.clima = function () { var q = Y.s; if (!q || !q.dia) return "soleado"; return q.clima[q.dia - 1] || "soleado"; };
  // Turno matutino: de 7:30 a 13:00 en la escuela (dos clases con recreo en medio); la tarde es libre y la noche, en casa.
  // Cada bloque del día es un momento con su hora en el reloj. Lo que haces (platicar, descansar, cumplir un pendiente) mueve el reloj.
  var HORARIO = [["6:30", "Mañana"], ["7:00", "Mañana"], ["7:30", "Entrada"], ["8:00", "Primera clase"], ["10:00", "Recreo"], ["10:30", "Segunda clase"],
    ["13:00", "Salida"], ["15:00", "Tarde"], ["17:00", "Tarde"], ["19:00", "Noche"], ["21:00", "Noche"], ["22:30", "Noche"]];
  var B = { entrada: 2, clase1: 3, recreo: 4, clase2: 5, salida: 6, tarde: 7, cierra: 8, noche: 9 };
  F.HORARIO = HORARIO; F.B = B; Mu.reloj = function () { return F.reloj(); };
  // al entrar a estos momentos el reloj hace una pausa (negro + hora) para que se note que pasó el tiempo y la gente se movió
  var PAUSA_EN = { "Primera clase": 1, "Recreo": 1, "Segunda clase": 1, "Salida": 1, "Noche": 1 };
  F.reloj = function () {
    var q = Y.s; if (!q || q.fase !== "acto2" || !q.hoy || Mu.sueno) return null;
    return HORARIO[Math.min(q.bloque, HORARIO.length - 1)];
  };
  F.hora = function () {
    var q = Y.s; if (!q) return "manana";
    if (q.fase === "acto2") return q.bloque < B.salida ? "manana" : q.bloque < B.noche ? "tarde" : "noche";
    return q.horaForzada || "manana";
  };
  function rnd(sem) { var x = Math.sin(sem * 9301 + 49297) * 233280; return x - Math.floor(x); }

  F.climas = function (oculto) {
    var L = ["soleado", "nublado", "lluvia"], r = [], i;
    for (i = 0; i < NUM.dias; i++) r.push(L[Math.floor(rnd(oculto + i * 7) * 3)]);
    if (r[0] === r[1] && r[1] === r[2]) r[2] = L[(L.indexOf(r[2]) + 1) % 3];
    return r;
  };

  F.refrescar = function () {
    var q = Y.s; if (!q) return;
    var a = Mu.amb; a.estamina = q.estamina; a.carga = q.carga; a.ruta = q.ruta; a.hora = F.hora(); a.clima = Y.clima();
    var c = Y.canvas, p = Y.panel;
    if (c) {
      if (Est.cfg.efectos) {
        var base = q.ruta === 3 ? 1.3 : q.ruta === 4 ? 0.6 : 1;
        var sat = clamp(base * (1 - q.carga * 0.055) * (q.estamina <= 3 ? 0.85 : 1) * (q.estamina <= 1 ? 0.8 : 1), 0.2, 1.5);
        c.style.filter = "saturate(" + sat.toFixed(2) + ") brightness(" + (1 - q.carga * 0.012).toFixed(2) + ")";
      } else c.style.filter = "";
    }
    if (p) p.style.fontSize = Est.cfg.efectos ? clamp(100 - q.carga * 2, 80, 100) + "%" : "";
    Au.apagar(Est.cfg.efectos ? q.carga / NUM.cargaMax * 0.85 : 0);
    F.audioAmbiente();
    if (Y.UI && Y.UI.hud) Y.UI.hud();
  };

  F.audioAmbiente = function () {
    var q = Y.s; if (!q || Mu.sueno) return;
    var m = Mu.lugar(), t = null;     // el sonido ambiente es del lugar, no de cada sala
    if (Y.clima() === "lluvia" && (m === "camino" || m === "patio")) t = "lluvia";
    else if (m === "camino") t = "trafico";
    else if (m === "patio") t = "viento";
    if (Mu.aura && (m === "camino" || m === "patio")) t = "viento";
    else if (m === "escuela") t = "murmullo";
    else if (m === "casa" && q.ruta === 2) t = "tele";
    Au.ambiente(t);
  };

  /* ====================== Efectos ====================== */
  F.cambiarEst = function (d) {
    var q = s(); q.estamina = clamp(q.estamina + d, 0, NUM.estMax);
    Au.sfx(d < 0 ? "bateria" : "bateria_sube");
    F.refrescar();
    if (q.estamina <= 0 && q.fase === "acto2") { F.cierre(); return false; }
    return true;
  };
  F.cambiarCarga = function (d) { var q = s(); q.carga = clamp(q.carga + d, 0, NUM.cargaMax); F.refrescar(); };
  F.cambiarApoyo = function (d) { var q = s(); q.apoyo = clamp(q.apoyo + d, 0, 3); if (Y.UI && Y.UI.hud) Y.UI.hud(); };

  Y.efecto = function (k, modo, n) {
    var q = s();
    if (CLAVE_CAL[k]) { if (modo === "=") q.cal[k] = n; else { q.cal[k] += n; if (n > 0) q.hist.push(k); } return; }
    switch (k) {
      case "sost": q.sostenidos += n; if (q.momento) q.momento.sost = true; break;
      case "estamina": if (modo === "=") { q.estamina = clamp(n, 0, NUM.estMax); F.refrescar(); } else F.cambiarEst(n); break;
      case "carga": if (modo === "=") { q.carga = clamp(n, 0, NUM.cargaMax); F.refrescar(); } else F.cambiarCarga(n); break;
      case "apoyo": F.cambiarApoyo(modo === "=" ? n - q.apoyo : n); break;
      case "ocultar": case "noche": case "comida": case "silencio": case "nota":
        q.flags[k] = modo === "=" ? n : Math.max(0, q.flags[k] + n); break;
      case "intento": q.intentos += n; break;
    }
  };
  Y.fijar = function (k, v) { var q = s(); if (k in q.flags) q.flags[k] = v; else q[k] = v; };
  Y.dar = function (o) { var q = s(); if (q.inv.indexOf(o) < 0) q.inv.push(o); };

  Y.calcularRuta = function () {
    var q = s(), max = -1, cand = [];
    Object.keys(CLAVE_CAL).forEach(function (k) { if (q.cal[k] > max) { max = q.cal[k]; cand = [k]; } else if (q.cal[k] === max) cand.push(k); });
    // Una sola señal no basta: el «mínimo» (la ruta más dura) necesita al menos 3 de las 7; si no, gana la mayor de las otras y, sin señales, «evita».
    if (cand.length === 1 && cand[0] === "minimo" && q.cal.minimo < 3) {
      var otras = ["evita", "casa", "disimula"].sort(function (a, b) { return q.cal[b] - q.cal[a]; });
      cand = [q.cal[otras[0]] > 0 ? otras[0] : "evita"];
    } else if (max < 1) cand = ["evita"];
    var elegido = cand[0];
    if (cand.length > 1) {            // empate: gana la que se eligió más recientemente
      for (var i = q.hist.length - 1; i >= 0; i--) if (cand.indexOf(q.hist[i]) >= 0) { elegido = q.hist[i]; break; }
    }
    q.ruta = CLAVE_CAL[elegido];
    Est.logro("lunes");
    F.cambioDeRuta();
  };

  F.cambioDeRuta = function () {
    var q = s();
    F.musicaMundo();
    F.refrescar();
  };

  /* ====================== Colocar el mundo ====================== */
  function lista() { var q = s(); return BEATS.concat(q.ruta ? MOMENTOS[q.ruta] : []); }
  F.lista = lista;

  function figurantes() {
    var q = s(); if (q && q.fase === "acto2" && (q.bloque < B.entrada || q.bloque >= B.cierra)) return;   // escuela vacía antes de entrar y ya cerrada
    Mu.ponerNpc({ id: "fig1", mapa: "escuela_pasillo", x: 1, y: 3, sprite: "comp_a", tipo: "2f", quien: "Compañero", texto: ["Pasa de largo, con prisa."], col: false, patrulla: { a: [1, 3], b: [12, 3], vel: 1.0, hacia: true } });
    Mu.ponerNpc({ id: "fig2", mapa: "escuela_salones", x: 20, y: 3, sprite: "comp_b", tipo: "2f", quien: "Compañera", texto: ["Va hablando con alguien más."], col: false, patrulla: { a: [20, 3], b: [2, 3], vel: 0.8, hacia: true } });
    Mu.ponerNpc({ id: "fig3", mapa: "patio", x: 5, y: 11, sprite: "comp_c", tipo: "2f", quien: "Compañero", texto: ["Está jugando con una pelota."], col: false, patrulla: { a: [5, 11], b: [17, 11], vel: 0.7, hacia: true } });
    Mu.ponerNpc({ id: "fig4", mapa: "escuela_ala", x: 9, y: 3, sprite: "comp_c", tipo: "2f", quien: "Compañero", texto: ["Espera afuera de dirección. Mueve la pierna sin parar."], col: false });
    Mu.ponerNpc({ id: "fig5", mapa: "escuela_talleres", x: 4, y: 3, sprite: "comp_b", tipo: "2f", quien: "Compañera", texto: ["Lee recargada en la pared. Ni te ve pasar, y está bien."], col: false });
  }

  function poner(id, mapa, anc) {
    var p = PERS[id];
    Mu.ponerNpc({ id: id, mapa: mapa, anc: anc, sprite: p.sprite, tipo: p.tipo || "2f", quien: p.quien, texto: [], persona: id });
  }

  // Gente que tiene que estar ahí para que la escena tenga sentido (si alguien habla o se ríe, que se vea).
  function extra(id, mapa, anc, def, dx) {
    var p = Mu.anc(mapa, anc);
    Mu.ponerNpc(Object.assign({ id: id, mapa: mapa, x: p.x + (dx || 0), y: p.y, tipo: "2f", col: false }, def));
  }
  var GENTE = {
    maestra: { sprite: "maestra", quien: "Maestra", texto: ["La maestra revisa unas hojas."] },
    grupo: { sprite: "comp_a", tipo: "grupo", quien: "Compañeros", texto: ["Platican entre ellos. No voltean."] },
    comp: { sprite: "comp_c", quien: "Compañero", texto: ["Está copiando la tarea de alguien."] },
    mama: { sprite: "mama", quien: "Mamá", texto: ["Mamá está en lo suyo."] },
    papa: { sprite: "papa", quien: "Papá", texto: ["Papá ve el celular."] },
    iker: { sprite: "iker", tipo: "walk", quien: "Iker", texto: ["Iker se ríe de algo con los demás."] }
  };
  function salon(sinMaestra) {
    if (!sinMaestra && !Mu.npc("maestra")) extra("x_maestra", "escuela", "maestra", GENTE.maestra);
    if (!Mu.npc("grupo")) extra("x_grupo", "escuela", "salon_fondo", GENTE.grupo);
    extra("x_comp", "escuela", "comedor", GENTE.comp, 1);
  }
  // Recreo: todos en el patio. Salida: gente afuera de la escuela, en la calle y tus amigos en la parada (si hay salida hoy).
  function recreo() {
    if (!Mu.npc("grupo")) extra("x_grupo", "patio", "grupo", GENTE.grupo);
    extra("x_comp", "patio", "cumple", { sprite: "comp_c", quien: "Compañero", texto: ["Se come unas papas con limón. No te ofrece, pero tampoco te corre."] }, 1);
    extra("x_maestra", "escuela", "maestra", { sprite: "maestra", quien: "Maestra", texto: ["La maestra califica exámenes mientras los demás salen al recreo."] });
  }
  function salida(q) {
    Mu.ponerNpc({ id: "x_sal1", mapa: "escuela_afuera", x: 9, y: 7, sprite: "comp_a", tipo: "grupo", quien: "Compañeros", texto: ["Se van en bola. Alguien grita que mañana hay examen."], col: false });
    Mu.ponerNpc({ id: "x_sal2", mapa: "escuela_afuera", x: 1.5, y: 6, sprite: "comp_b", tipo: "2f", quien: "Compañera", texto: ["Espera a que pasen por ella. Ve el celular cada diez segundos."], col: false });
    Mu.ponerNpc({ id: "x_sal3", mapa: "escuela_afuera", x: 2, y: 6.6, sprite: "comp_c", tipo: "2f", quien: "Compañero", texto: ["Ya va tarde para algo. Pasa corriendo."], col: false, patrulla: { a: [2, 6.6], b: [10, 6.6], vel: 1.1, hacia: true } });
    Mu.ponerNpc({ id: "x_sal4", mapa: "camino", x: 42, y: 6, sprite: "comp_a", tipo: "2f", quien: "Compañero", texto: ["Camina con los audífonos puestos."], col: false, patrulla: { a: [42, 6], b: [24, 6], vel: 0.9, hacia: true } });
    if (F.haySalida()) {
      var P = PARADA[q.ruta];
      Mu.ponerNpc({ id: "x_parada", mapa: "camino", x: 32.5, y: 5, sprite: "comp_a", tipo: "grupo", quien: "Tus amigos", col: false,
        texto: [P && P.e != null ? "Tus amigos esperan el camión. Te hacen una seña." : "Tus amigos esperan el camión."], al: function () { F.parada(); } });
    }
  }
  // por escena del acto 1 (beat o momento de la ruta)
  var POBLAR = {
    cal4: function () { salon(true); }, cal5: function () { salon(); },
    r1_m1: function () { salon(); },
    r2_m1: function () { extra("x_mama", "casa", "mama", GENTE.mama); extra("x_papa", "casa", "papa", GENTE.papa); },
    r2_m2: function () { extra("x_mama", "casa", "mama", GENTE.mama); },
    r3_m1: function () { extra("x_iker", "patio", "banca2", GENTE.iker); extra("x_grupo", "patio", "grupo", GENTE.grupo); },
    r3_m2: function () { extra("x_grupo", "patio", "grupo", GENTE.grupo); extra("x_comp", "patio", "cumple", GENTE.comp, 1); },
    r4_m1: function () { extra("x_maestra", "escuela", "salon_puerta", GENTE.maestra, 1); },
    r4_m2: function () { salon(true); }
  };

  // Iker te acompaña en el camino si caminaron juntos (cal2_b); si no, se queda donde lo dejaste.
  function acompanante(q) {
    if (q.paso !== 2 || q.fase !== "acto1" || Mu.lugar() === "escuela") return;
    var eleccion = q.hist[1];
    if (eleccion === "disimula") {
      Mu.ponerNpc({ id: "iker_sigue", mapa: "camino", anc: "iker", sprite: "iker", tipo: "walk", quien: "Iker", col: false,
        texto: ["Iker camina a tu lado. Te cuenta de un video que vio anoche.", "Tú asientes en las partes que toca."] });
      Mu.seguir("iker_sigue");
    } else extra("iker_queda", "camino", "iker", { sprite: "iker", tipo: "walk", quien: "Iker", texto: eleccion === "evita" ? ["Iker sigue ahí, con la mano a medio bajar."] : ["Iker se quedó atrás, viendo su celular."] });
  }

  // Coloca NPC, zonas y marcador según el estado. Se llama al empezar un paso o un día y al cargar una partida.
  F.montar = function () {
    var q = s(); if (Mu.sueno) return;
    Mu.limpiarNpcs(); Mu.limpiarZonas(); Mu.objetivo = null; Mu.dejarDeSeguir();
    figurantes();
    if (q.fase === "acto1") {
      var b = lista()[q.paso];
      if (!b) return;
      if (b.hora) q.horaForzada = b.hora;
      if (b.npc) poner(b.npc, b.mapa, b.anc);
      Mu.objetivo = { mapa: b.mapa, anc: b.anc, texto: b.txt };
      Mu.zona("beat", b.mapa, b.anc, 1, function () { F.dispararBeat(b); });
      if (q.ruta) Mu.ponerNpc({ id: "mama_dec", mapa: "casa", anc: "mama", sprite: "mama", tipo: "2f", quien: "Mamá", texto: ["¿Todo bien, MC?"], persona: "mama" });
      else Mu.ponerNpc({ id: "mama_dec", mapa: "casa", anc: "mama", sprite: "mama", tipo: "2f", quien: "Mamá", texto: ["Apúrate, que se te hace tarde."], persona: "mama" });
      if (b.npc === "mama") Mu.quitarNpc("mama_dec");
      var pob = POBLAR[b.id] || POBLAR["r" + q.ruta + "_" + b.id];
      if (pob) pob();
      acompanante(q);
    } else if (q.fase === "acto2") {
      (PUESTOS[q.ruta] || []).forEach(function (pu) { poner(pu[0], pu[1], pu[2]); });
      var b = q.bloque;
      if (b === B.recreo) recreo();
      else if (b >= B.entrada && b <= B.clase2) salon();   // en clases el salón tiene gente
      if (b >= B.salida && b < B.cierra) salida(q);
      var ev = q.hoy && q.hoy.evento, t = q.hoy ? F.tareaActual() : null;
      if (t) {
        Mu.objetivo = t.objetivo;
        if (t.mapa) Mu.zona("tarea", t.mapa, t.anc, 1, function () { F.hacerTarea(t); });
      } else if (q.hoy) Mu.objetivo = { mapa: "casa", anc: "cama", texto: "Ir a dormir (tu cama)" };
      else Mu.objetivo = null;
      if (ev && !ev.hecho) {
        var lug = lugEvento(q, ev);
        if (!t || q.bloque >= ventanaEvento(lug).obj) Mu.objetivo = { mapa: lug[0], anc: lug[1], texto: "Algo está pasando" };
        Mu.zona("evento", lug[0], lug[1], 1, function () { F.eventoRecaida(false); });
      }
    }
    if (q.fase === "acto2" && q.hoy && q.hoy.forzar && !q.hoy.contVisto && LUGAR_MOMENTO[q.hoy.forzar]) Mu.objetivo = LUGAR_MOMENTO[q.hoy.forzar];   // truco
    F.ponerRecuerdos();
    F.avisarObjetivo();
    F.refrescar();
  };
  // Cada vez que cambia el objetivo suena un aviso y sale «Nuevo objetivo: …» (al cargar una partida no).
  F.avisarObjetivo = function () {
    var txt = Mu.objetivo ? Mu.objetivo.texto : null;
    if (txt && F.ultObjetivo !== undefined && txt !== F.ultObjetivo && Mu.aviso) Mu.aviso("Nuevo objetivo: " + txt, 3800, "objetivo", "objetivo");
    F.ultObjetivo = txt;
  };
  // El evento de la ruta: si es en la escuela, se marca desde el recreo y llega solo en la segunda clase; si es en casa, desde la tarde y llega en la noche.
  function ventanaEvento(lug) { return lug[0] === "casa" ? { obj: B.tarde, forzar: B.noche } : { obj: B.recreo, forzar: B.clase2 }; }

  /* ====================== Pendientes del día ====================== */
  // Cada día tiene una rutina que hay que cumplir en orden (solo la actual está activa y marcada). Pasar el tiempo es cumplirla;
  // la cama no deja terminar el día hasta que termines los pendientes. «hablar» se cumple con cualquier conversación de hoy.
  var TAREAS = [
    // desde = la hora (bloque) en que empieza: si llegas antes, el reloj salta a esa hora. hasta = último bloque en que todavía
    // se puede cumplir; si el tiempo pasa de ahí (descansar, platicar, salir…), se pierde solo y pasa al siguiente.
    // pasa = cuántos bloques corre el reloj al cumplirla (1 si no se dice). orden = en qué lugar del día va (las invitaciones se meten entre estas).
    { id: "desayuno", orden: 0, mapa: "casa", anc: "mesa", txt: "Desayunar en la mesa", hasta: 1 },
    { id: "mochila", orden: 10, mapa: "casa", anc: "escritorio", txt: "Alistar tu mochila", hasta: 2 },
    { id: "entrada", orden: 20, mapa: "escuela", anc: "entrada", txt: "Llegar a la escuela (entran 7:30)", desde: B.entrada, hasta: B.clase1, pasa: 0 },
    { id: "clase", orden: 30, mapa: "escuela", anc: "salon_centro", txt: "Entrar a la primera clase (8:00)", desde: B.clase1, hasta: B.clase1 },
    { id: "hablar", orden: 40, txt: "Hablar con alguien", hasta: B.clase2 },
    { id: "clase2", orden: 50, mapa: "escuela", anc: "salon_centro", txt: "Volver al salón: segunda clase (10:30)", desde: B.clase2, hasta: B.clase2 },
    { id: "volver", orden: 60, mapa: "casa", anc: "sala", txt: "Volver a casa", desde: B.salida, hasta: 99 },
    { id: "tarea", orden: 70, mapa: "casa", anc: "escritorio", txt: "Hacer la tarea (tu escritorio)", desde: B.tarde, hasta: B.noche },
    { id: "cena", orden: 80, mapa: "casa", anc: "mesa", txt: "Cenar (la mesa, 19:00)", desde: B.noche, hasta: 10 }
  ];
  // Invitaciones del celular: si contestas que sí (op), se vuelven un pendiente del día. salida = ir con ellos (e = energía que suma o cuesta);
  // persona = se cumple al platicar con esa persona. hace = pendientes que también quedan hechos (la tarea en casa de Iker).
  var INVITA = {
    msg_1_d1_b: { op: 0, orden: 55, txt: "Ir con Iker a hacer la tarea (la parada, a la salida)", mapa: "camino", anc: "parada", desde: B.salida, hasta: B.cierra, salida: true, e: 1, hace: ["tarea"],
      quien: "Iker te espera en la parada.", rot: "En casa de Iker…", lineas: ["Hacen la tarea en la mesa de su cocina, con la tele prendida.", "Iker no pregunta nada difícil. Por un rato, eso basta."] },
    msg_1_d2_b: { op: 0, orden: 55, txt: "Ir a estudiar con Iker: hay pizza (la parada, a la salida)", mapa: "camino", anc: "parada", desde: B.salida, hasta: B.cierra, salida: true, e: 1, hace: ["tarea"],
      quien: "Iker te espera en la parada.", rot: "En casa de Iker…", lineas: ["La mamá de Iker sirve pizza y te pregunta por tu familia.", "Contestas «bien». Por un rato casi es cierto."] },
    msg_3_d2_b: { op: 0, orden: 55, txt: "Ir por un café con Iker (afuera de la escuela, a la salida)", mapa: "escuela_afuera", anc: "afuera", desde: B.salida, hasta: B.tarde, salida: true, e: -1,
      quien: "Iker te espera afuera de la escuela.", rot: "En el café…", lineas: ["Iker paga los dos cafés. Tú pones los chistes.", "Se ríe tanto que no nota que el tuyo se enfrió sin tocarlo."] },
    msg_4_d1_a: { op: 0, orden: 55, txt: "Ir con tus compañeros (la parada, a la salida)", mapa: "camino", anc: "parada", desde: B.salida, hasta: B.cierra, salida: true, e: -1,
      quien: "Tus compañeros esperan en la parada.", rot: "Con tus compañeros…", lineas: ["Dan vueltas por la plaza sin ningún plan.", "Te ríes cuando todos se ríen. De regreso ya no recuerdas de qué."] },
    msg_4_d2_b: { op: 0, orden: 55, txt: "Ir a comer con tus compañeros (afuera de la escuela, a la salida)", mapa: "escuela_afuera", anc: "afuera", desde: B.salida, hasta: B.tarde, salida: true, e: -1,
      quien: "Tus compañeros esperan afuera de la escuela.", rot: "En la fonda…", lineas: ["Pides lo mismo que el de al lado para no tener que pensar.", "Comes la mitad. Nadie lo nota."] },
    msg_4_d2_a: { op: 0, orden: 45, txt: "Pasar con la maestra (en el recreo)", persona: "maestra", mapa: "escuela", anc: "maestra", hasta: B.salida },
    msg_2_d2_c: { op: 0, orden: 65, txt: "Platicar con tu tía (en casa, en la tarde)", persona: "tia", mapa: "casa", anc: "tia", hasta: 10 }
  };
  F.INVITA = INVITA;
  var TXT_TAREA = {
    desayuno: ["Te sientas a la mesa.", { 1: "Revisas la hora tres veces. Si sales ya, te ahorras la conversación.", 2: "Apuntas en la libreta lo que tienes que hacer hoy. Que no se te olvide nada.", 3: "Mamá dice algo y contestas con un chiste. Se ríe. Tú no tanto.", 4: "Masticas sin ganas. Terminas solo por terminar." }],
    mochila: ["Revisas lo que cabe en la mochila.", { 1: "Metes los cuadernos sin abrirlos. Mejor no ver lo que debes.", 2: "La revisas dos veces. Todo en su lugar.", 3: "Te guardas una broma para el camino, por si hace falta.", 4: "Pesa más de lo que debería." }],
    entrada: ["Llegas a la escuela.", { 1: "Entras por el lado donde hay menos gente.", 2: "Ya sabes cuántos pasos hay hasta el salón. Los cuentas.", 3: "Saludas a todos, a todos. Sonríes.", 4: "Todo suena igual que ayer." }],
    clase: ["Te sientas en tu lugar. Empieza la clase.", { 1: "Te sientas cerca de la puerta. Por si acaso.", 2: "Anotas todo, incluso lo que no hace falta.", 3: "Alguien comenta algo y lo remataste con un chiste. Risas. Eso sí sale fácil.", 4: "La clase pasa. Escuchas la mitad." }],
    clase2: ["Suena el timbre. Otra vez a tu lugar.", { 1: "La maestra pregunta algo al salón. Bajas la mirada hasta que contesta otro.", 2: "Copias el pizarrón con letra perfecta. Si la letra está bien, todo está bien.", 3: "Haces una cara cuando la maestra se voltea. Medio salón se ríe.", 4: "Ves el reloj del salón. Las manecillas casi no se mueven." }],
    volver: ["Llegas a casa.", { 1: "Cierras la puerta y por fin no hay que explicar nada.", 2: "Dejas la mochila. Mañana, otra lista.", 3: "Ya nadie te mira. La sonrisa se afloja.", 4: "El día se sintió más largo de lo que fue." }],
    tarea: ["Abres el cuaderno en tu escritorio.", { 1: "Haces lo que puedes. Lo que no entiendes, lo dejas en blanco.", 2: "Revisas cada ejercicio dos veces. Luego una tercera.", 3: "Le mandas al grupo un meme de la tarea. Contestas tus chistes; la tarea, a medias.", 4: "Copias el enunciado. Te quedas viendo la hoja un buen rato." }],
    cena: ["Se sientan a cenar.", { 1: "Te sirven y comes rápido. «¿Y la escuela?» «Bien.»", 2: "Papá pregunta por las calificaciones. Contestas antes de que termine la pregunta.", 3: "Cuentas lo más chistoso del día. En casa también hay público.", 4: "Mueves la comida en el plato. Nadie insiste." }]
  };
  // Pendientes que te devuelven una barrita: comer siempre, y el que «sale bien» en cada ruta (en la de chistes, la clase donde todos se ríen).
  var RECARGA = { desayuno: { 1: 1, 2: 1, 3: 1, 4: 1 }, cena: { 1: 1, 2: 1, 3: 1, 4: 1 }, volver: { 1: 1 }, mochila: { 2: 1 }, clase: { 3: 1 }, entrada: { 4: 1 } };
  // Los pendientes de hoy: la rutina más las invitaciones que aceptaste, en el orden del día.
  function tareasHoy(q) {
    var l = TAREAS.slice();
    Object.keys((q.hoy && q.hoy.inv) || {}).forEach(function (id) { if (INVITA[id]) l.push(Object.assign({ id: "inv_" + id }, INVITA[id])); });
    return l.sort(function (a, b) { return a.orden - b.orden; });
  }
  function tareaHecha(q, t) {
    var h = q.hoy; h.tareas = h.tareas || {};
    if (h.tareas[t.id]) return true;                    // 1 = hecha, "perdida" = se pasó la hora
    if (t.id === "hablar") return Object.keys(h.hablado).length + Object.keys(h.ayudado).length > 0;
    if (t.persona) return !!(h.hablado[t.persona] || h.ayudado[t.persona]);
    return false;
  }
  // Marca como perdidos los pendientes cuya hora ya pasó (o todos, al dormir) y avisa. Lo perdido no da su barrita de energía
  // (sin castigo de carga: con él, la ruta más dura terminaba el primer día).
  F.revisarPendientes = function (todos) {
    var q = s(); if (!q || q.fase !== "acto2" || !q.hoy) return [];
    q.hoy.tareas = q.hoy.tareas || {};
    if (todos && Mu.lugar() === "casa" && !q.hoy.tareas.volver) q.hoy.tareas.volver = 1;   // dormir en casa cuenta como haber vuelto
    var perdidos = tareasHoy(q).filter(function (t) { return !tareaHecha(q, t) && (todos || q.bloque > t.hasta); });
    perdidos.forEach(function (t) { q.hoy.tareas[t.id] = "perdida"; });
    if (perdidos.length) {
      if (!todos && Mu.aviso) Mu.aviso(perdidos.length > 2 ? "Se te pasaron " + perdidos.length + " pendientes" : "Se te pasó: " + perdidos.map(function (t) { return t.txt.replace(/ \(.*\)$/, "").toLowerCase(); }).join(", "), 4000);
      if (!F.enEvento && !Mu.bloq) { F.montar(); if (!D.activo()) F.recordar(); }
    }
    return perdidos;
  };
  F.tareaActual = function () {
    var q = s(), l = tareasHoy(q), t = null;
    for (var i = 0; i < l.length; i++) if (!tareaHecha(q, l[i])) { t = l[i]; break; }
    if (!t) return null;
    var r = Object.assign({}, t);
    if (t.id === "hablar") {
      var p = (PUESTOS[q.ruta] || []).filter(function (pu) { return pu[1] !== "casa" && AYUDA[q.ruta][pu[0]]; })[0] || (PUESTOS[q.ruta] || [])[0];
      r.mapa = null;
      r.objetivo = p ? { mapa: p[1], anc: p[2], texto: (q.bloque === B.recreo ? "Recreo: habla" : "Hablar") + " con " + PERS[p[0]].n } : { mapa: "escuela", anc: "maestra", texto: t.txt };
    } else {
      r.objetivo = { mapa: t.mapa, anc: t.anc, texto: t.txt };
      if (t.persona) r.mapa = null;                    // se cumple platicando, no al llegar
    }
    return r;
  };
  F.pendientes = function () {
    var q = s(); return tareasHoy(q).filter(function (t) { return !tareaHecha(q, t); }).map(function (t) { return t.txt.replace(/ \(.*\)$/, ""); });
  };
  // El reloj salta hacia adelante (llegar antes de tiempo no te adelanta nada).
  F.adelantar = function (b) { var q = s(); if (b != null && q.bloque < b) { q.bloque = b; F.refrescar(); } };
  F.hacerTarea = function (t) {
    var q = s(); if (!q.hoy || q.hoy.tareas[t.id]) return;
    if (t.salida) return F.irInvitacion(t);
    q.hoy.tareas[t.id] = 1; Mu.quitarZona("tarea");
    F.adelantar(t.desde);
    var tx = TXT_TAREA[t.id], lineas = [tx[0], tx[1][q.ruta]].filter(Boolean), tmp = "_t" + Date.now();
    var gana = RECARGA[t.id] && RECARGA[t.id][q.ruta] && q.estamina < NUM.estMax ? RECARGA[t.id][q.ruta] : 0;
    if (gana) lineas.push("(+" + gana + " de energía)");
    D.nodos[tmp] = lineas.map(function (x) { return { t: "n", x: x }; });
    Au.sfx("pausa");
    D.correr(tmp, function () {
      delete D.nodos[tmp];
      if (gana) { q.estamina = clamp(q.estamina + gana, 0, NUM.estMax); Au.sfx("bateria_sube"); F.refrescar(); }
      if (t.pasa !== 0) F.tick(t.pasa || 1);
      if (q.fase === "acto2" && !F.terminando) { F.montar(); F.guardarAuto(); F.recordar(); }
    });
  };
  // Contestaste el celular: si era una invitación y dijiste que sí, se anota como pendiente.
  F.alResponder = function (m, i) {
    var q = s(), v = INVITA[m.id]; if (!v || v.op !== i || !q.hoy) return;
    if (q.bloque > v.hasta) { if (Mu.aviso) Mu.aviso("Ya es tarde para eso. Contestaste cuando ya se habían ido.", 3800); return; }
    q.hoy.inv = q.hoy.inv || {}; q.hoy.inv[m.id] = 1;
    if (Mu.aviso) Mu.aviso("Anotado: " + v.txt.replace(/ \(.*\)$/, ""), 3800, "objetivo");
    F.montar();
  };
  // Llegaste a donde te esperan: vas con ellos (como la parada de camión, pero con su propia escena) y se pasa la tarde.
  F.irInvitacion = function (t) {
    var q = s(), vol = function () { F.recordar(); };
    var costo = t.e < 0 ? " (−1 energía)" : t.e > 0 ? " (+1 energía)" : "";
    D.menu({ titulo: t.txt.replace(/ \(.*\)$/, ""), cancelar: vol, html: '<p class="g-sub">' + D.esc(t.quien) + "</p>" }, [
      { t: "Ir" + costo, f: function () {
        function ir() {
          q.hoy.tareas[t.id] = 1; (t.hace || []).forEach(function (id) { q.hoy.tareas[id] = 1; });
          Mu.quitarZona("tarea"); F.adelantar(t.desde);
          F.subirAlCamion({ e: Math.max(0, t.e || 0), txt: t.lineas, rot: t.rot, bloques: 2 });
        }
        if (t.e < 0) F.gastar(1, ir, vol); else ir();
      } },
      { t: "Ahorita no", f: vol }
    ]);
  };

  /* ====================== Acto 1 ====================== */
  F.nueva = function (slot) {
    Est.prog.partidas++; Est.guardarProg();
    var q = Y.s = Est.nuevo(slot);
    F.musicaMundo();
    Mu.irAAncla("casa", "cama", 0);
    Mu.E.fade = 1;
    F.montar();
    D.correr("com_inicio", function () {
      Mu.fundido(false, 900, function () { F.guardarAuto(); F.recordar(); });
    });
  };

  F.dispararBeat = function (b) {
    var q = s(); Mu.zonas.length = 0;
    if (b.id.indexOf("cal") === 0) return D.correr(b.id, alFinBeat);
    // momento de sostenerte de la ruta
    var nodo = "r" + q.ruta + "_" + b.id;
    function correr() {
      q.momento = { sost: false };
      D.correr(nodo, function (res) {
        var m = q.momento; q.momento = null;
        if (m && !m.sost) { q.fallos++; F.cambiarCarga(1); }
        alFinBeat(res);
      });
    }
    correr();      // (los minijuegos de ruta se quitaron: distraían del objetivo; el código sigue en extras.js, Y.Mini)
  };

  function alFinBeat(res) {
    var q = s();
    if (res && res.indexOf("final:") === 0) return F.finalizar(res.slice(6));
    q.paso++;
    if (q.paso >= lista().length) return F.empezarActo2();
    var sig = lista()[q.paso], hAntes = q.horaForzada || "manana", hSig = sig.hora || hAntes;
    if (hSig !== hAntes) {          // cambió la hora (p. ej. del salón en clase al pasillo en la tarde): pausa para que se note
      Mu.bloq++;
      return Mu.fundido(true, 450, function () {
        F.montar();
        Mu.rotulo(hSig === "noche" ? "En la noche…" : "Más tarde…", 1300, true, function () {
          Mu.fundido(false, 500, function () { Mu.bloq = Math.max(0, Mu.bloq - 1); F.guardarAuto(); F.recordar(); });
        });
      });
    }
    F.montar(); F.guardarAuto(); F.recordar();
  }

  F.recordar = function () { if (Y.UI && Y.UI.panelBase) Y.UI.panelBase(); };
  F.guardarAuto = function () {
    var q = s(); if (!q) return;
    q.mapa = Mu.E.mapa; q.x = Mu.E.x; q.y = Mu.E.y; q.dir = Mu.E.dir;
    if (Y.UI && Y.UI.miniatura) { var m = Y.UI.miniatura(); if (m) q.mini = m; }
    Est.guardar(q);
  };

  /* ====================== Acto 2 ====================== */
  F.empezarActo2 = function () {
    var q = s();
    q.fase = "acto2"; q.dia = 0;
    Mu.limpiarZonas(); Mu.objetivo = null;
    if (q.sostenidos >= 3 + 0 && q.fallos === 0) Est.logro("sostener");
    q.estamina = Math.max(NUM.estMin0, NUM.estMax - q.fallos);
    q.apoyo = 0;
    if (!q.oculto) q.oculto = 1 + Math.floor(Math.random() * 100);
    q.diaRec = 1 + (q.oculto % 2);
    q.clima = F.climas(q.oculto);
    F.refrescar();
    Mu.bloq++;
    Mu.fundido(true, 700, function () {
      D.correr("r" + q.ruta + "_acto2", function () { Mu.bloq--; F.iniciarDia(1); });
    });
  };

  F.iniciarDia = function (d) {
    var q = s();
    q.dia = d; q.bloque = 0; q.momento = null; Mu.terminarAura(true);
    q.hoy = { desc: {}, ayudado: {}, hablado: {}, rec: false, sec: {}, msgs: {}, evento: null, nuevos: 0, malo: 0, bueno: 0, salida: 0, tareas: {}, inv: {} };
    // Los eventos van amarrados a la historia y cada uno pega más: día 2 la primera recaída, día 4 la grieta, el último día la final.
    if (d === NUM.dias) q.hoy.evento = { id: "recaida_d3", hecho: false };
    else if (d === 4) q.hoy.evento = { id: "grieta", hecho: false };
    else if (d === 2) q.hoy.evento = { id: "recaida_a", hecho: false };
    Mu.irAAncla("casa", "cama", 0);
    Mu.E.fade = 1;
    F.montar();
    F.guardarAuto();
    F.musicaMundo();
    F.refrescar();
    Mu.bloq++;
    Mu.rotulo("Día " + d, 1600, true, function () {
      D.correr("r" + q.ruta + "_d" + d, function () {
        Mu.fundido(false, 700, function () {
          Mu.bloq--;
          var dur = F.dormido; F.dormido = 0;
          if (dur) { Au.sfx("bateria_sube"); if (Mu.aviso) Mu.aviso("Dormiste: +" + dur + " de energía", 3300); }
          if (Y.Celular) setTimeout(function () { Y.Celular.entregar(); }, dur ? 3500 : 0);
          F.recordar();
        });
      });
    });
  };

  // Pasa tiempo. n bloques de 8 por día. A la tarde, si la recaída aún no llegó, te alcanza.
  F.tick = function (n) {
    var q = s(); if (q.fase !== "acto2") return;
    var antes = (HORARIO[q.bloque] || [])[1];
    q.bloque += n;
    F.refrescar();
    if (q.bloque >= NUM.bloques) return F.terminarDia();
    F.revisarPendientes(false);
    if (q.bloque >= B.cierra && /^(escuela|patio)$/.test(Mu.lugar()) && !F.enEvento) F.cerrarEscuela();
    var ev = q.hoy.evento;
    if (ev && !ev.hecho && q.bloque >= ventanaEvento(lugEvento(q, ev)).forzar && !Mu.bloq) F.eventoRecaida(true);
    var ahora = HORARIO[q.bloque];
    if (ahora && ahora[1] !== antes && PAUSA_EN[ahora[1]] && !F.cierraEscuela && !F.enEvento && !F.terminando) F.pausaHora(ahora);
  };
  // Pausa de hora: negro, «10:00 · Recreo» (con timbre si estás en la escuela) y la gente ya en su nuevo lugar.
  F.pausaHora = function (h) {
    if (F.enPausa) return; F.enPausa = true;
    Mu.bloq++; Mu.E.fade = 1; F.montar();
    if (h[1] !== "Noche" && /^(escuela|patio)$/.test(Mu.lugar())) Au.sfx("timbre");
    Mu.rotulo(h[0] + "  ·  " + h[1], 1500, true, function () {
      Mu.fundido(false, 450, function () { Mu.bloq = Math.max(0, Mu.bloq - 1); F.enPausa = false; F.recordar(); });
    });
  };

  // De noche cierran la escuela: si sigues ahí, te mandan a tu casa.
  F.cerrarEscuela = function () {
    if (F.cierraEscuela) return; F.cierraEscuela = true; Mu.bloq++;
    Mu.fundido(true, 400, function () {
      Mu.rotulo("Ya es de noche. El conserje cierra la escuela.", 1700, true, function () {
        Mu.irAAncla("casa_afuera", "banqueta", 3);
        Mu.fundido(false, 500, function () { Mu.bloq = Math.max(0, Mu.bloq - 1); F.cierraEscuela = false; F.montar(); F.recordar(); });
      });
    });
  };

  F.eventoRecaida = function (forzado) {
    var q = s(), ev = q.hoy.evento;
    if (!ev || ev.hecho || F.enEvento) return;
    F.enEvento = true; ev.hecho = true;
    Mu.quitarZona("evento"); Mu.objetivo = null;
    var lug = lugEvento(q, ev);
    function correr() {
      q.momento = { sost: false };
      D.correr("r" + q.ruta + "_" + ev.id, function (res) {
        var m = q.momento; q.momento = null; F.enEvento = false;
        if (res && res.indexOf("final:") === 0) return F.finalizar(res.slice(6));
        if (m && !m.sost) {
          q.recaidas++; q.hoy.rec = true; F.cambiarCarga(ev.id === "grieta" ? 2 : 1);     // la grieta pesa el doble
          if (q.carga >= 5) q.flags.ocultar = 1;
          if (ev.id === "recaida_d3") return F.finalizar("recaida");
        }
        F.refrescar(); F.recordar();
      });
    }
    if (forzado) {
      Mu.bloq++;
      Mu.fundido(true, 500, function () {
        Mu.rotulo("Más tarde…", 1200, true, function () {
          Mu.irAAncla(lug[0], lug[1], 0);
          F.montar(); Mu.quitarZona("evento");
          Mu.fundido(false, 500, function () { Mu.bloq--; correr(); });
        });
      });
    } else correr();
  };

  /* ---------- Fin del día ---------- */
  F.terminarDia = function () {
    var q = s();
    if (F.terminando) return; F.terminando = true;
    Mu.bloq++;
    Mu.limpiarZonas(); Mu.objetivo = null;
    Mu.fundido(true, 700, function () {
      Mu.rotulo(q.dia < NUM.dias ? "Se hace de noche." : "Última noche.", 1500, true, function () {
        F.noche(function () {
          F.terminando = false; Mu.bloq--;
          if (q.fase !== "acto2") return;
          if (q.carga >= NUM.cargaMax) return F.cierre();
          if (q.dia >= NUM.dias) return F.evaluarFinal();
          var rec = q.hoy.rec;
          // dormir siempre recarga algo (aunque hoy hubo recaída: 1)
          var gana = rec ? 1 : (q.carga >= NUM.cargaCansado ? NUM.recuperaCansado : NUM.recupera);
          var antes = q.estamina;
          q.estamina = clamp(q.estamina + gana, 0, NUM.estMax);
          F.dormido = q.estamina - antes;
          if (!rec) q.carga = clamp(q.carga - 1, 0, NUM.cargaMax);
          if (Y.Celular) Y.Celular.cerrarDia();
          F.iniciarDia(q.dia + 1);
        });
      });
    });
  };

  // Eventos secretos (se omiten con la opción del menú) y libreta, en ese orden.
  F.noche = function (fin) {
    var q = s(), cola = [];
    if (q.flags.comida) cola.push("comida");
    if ((q.carga >= 6 || q.estamina <= 1) && !q.hoy.sec.noche) cola.push("noche");
    if (q.carga >= NUM.cargaCansado) q.flags.ocultar = 1;
    if (q.flags.ocultar) cola.push("ocultar");
    q.secretos = q.secretos || {};
    cola = cola.filter(function (t) { return !q.secretos[t]; });
    (function sig() {
      var t = cola.shift();
      if (!t) return sueno();
      q.secretos[t] = 1; q.flags[t] = 0; q.hoy.sec[t] = 1;
      if (Est.cfg.omitir) { return D.aviso("Escena sensible omitida, como pediste en las opciones.", "Seguir", sig); }
      Mu.fundido(true, 1, null);
      D.correr("sec_" + t + "_" + q.ruta, function () {
        F.cambiarCarga(1);
        D.aviso(Y.UI.recursosHTML(true), "Seguir", sig);
      }, { pausa: true });
    })();
    function sueno() { if (F.sueno && q.dia >= 2 && q.dia <= 4 && !Est.cfg.omitir) F.sueno(q.dia - 1, libreta); else libreta(); }
    function libreta() { if (Y.Libreta) Y.Libreta.noche(fin); else fin(); }
  };

  F.evaluarFinal = function () {
    var q = s();
    if (q.estamina <= 0 || q.carga >= NUM.cargaMax) return F.cierre();
    if (F.verdaderoAbierto() && F.recuerdosCompletos() && q.recaidas === 0 && q.apoyo >= 2) return F.finalizar("verdadero");
    // «Lo cuentas» ya no es suerte: te lo ganas sin recaer, con apoyo, y habiéndote acercado a todas las personas de tu camino
    var todos = Object.keys(AYUDA[q.ruta]).every(function (id) { return (q.apoyosVistos || {})[id]; });
    if (q.apoyo >= 3 && q.recaidas === 0 && todos) return F.finalizar("secreto");
    if (q.apoyo >= 2) return F.finalizar("bueno");
    F.finalizar("abierto");
  };

  F.cierre = function () {
    var q = s();
    if (q.fase === "fin" || F.cerrando) return;
    F.cerrando = true;
    if (D.activo()) D.abortar("cierre");
    F.finalizar("falso");
  };

  /* ====================== Finales ====================== */
  var TITULOS = { falso: "Cierre y desgaste", recaida: "Recaída", bueno: "Un respiro", abierto: "Queda abierto", secreto: "Lo cuentas", verdadero: "Lo extraño" };
  // El final verdadero se abre cuando ya viste otros dos finales distintos (en cualquier camino): el juego se acuerda.
  F.verdaderoAbierto = function () {
    var q = s(), P = Est.prog, n = 0;
    if (q && q.verdaderoForzado) return true;
    [1, 2, 3, 4].forEach(function (r) { n += P.finales[r] ? Object.keys(P.finales[r]).filter(function (k) { return k !== "verdadero"; }).length : 0; });
    return n >= 2;
  };
  F.TITULOS = TITULOS;

  F.finalizar = function (tipo) {
    var q = s();
    q.fase = "fin"; F.cerrando = true; F.enEvento = false; F.terminando = false;
    Mu.bloq = 0; D.cerrarMenu(); Mu.modo = null;
    Mu.limpiarZonas(); Mu.objetivo = null;
    if (tipo === "secreto" || tipo === "verdadero") Au.musica("titulo");
    var nodo = tipo === "verdadero" ? "fin_verdadero" : "r" + q.ruta + "_fin_" + tipo;
    function listo() { F.cerrando = false; if (F.creditos) F.creditos(tipo, function () { F.pantallaFinal(tipo); }); else F.pantallaFinal(tipo); }
    Mu.fundido(true, 600, function () {
      if (tipo === "secreto") { Mu.irAAncla("patio", "banca2", 3); q.horaForzada = "atardecer"; Mu.amb.hora = "atardecer"; }
      if (Mu.limpiarAvisos) Mu.limpiarAvisos();
      if (tipo === "verdadero") { Mu.irAAncla("camino", "parada", 0); q.horaForzada = "atardecer"; Mu.amb.hora = "atardecer"; Mu.amb.clima = "soleado"; }
      if (D.nodos[nodo]) D.correr(nodo, listo); else listo();
    });
  };

  F.pantallaFinal = function (tipo) {
    var q = s(), r = q.ruta;
    Mu.fundido(true, 1, null);
    if (tipo === "secreto") { Au.desentonada(false); Au.musica("neverending"); }   // pantalla oscura y suena el tema final
    var P = Est.prog;
    if (!q.trucos) { P.finales[r] = P.finales[r] || {}; P.finales[r][tipo] = 1; }     // con trucos no cuenta para abrir el final verdadero
    if (tipo === "bueno" || tipo === "secreto") Est.logro("estabilizar");
    if (tipo === "secreto") Est.logro("contarlo");
    if (tipo === "verdadero") { Est.logro("lo_extrano"); Est.logro("estabilizar"); }
    if (r === 4) Est.logro("monotono");
    if (tipo !== "falso" && tipo !== "recaida" && q.recaidas === 0) Est.logro("sin_recaidas");
    if (r === 1 && q.flags.nota && (tipo === "bueno" || tipo === "abierto")) Est.logro("lo_guarde");
    if ([1, 2, 3, 4].every(function (k) { return P.finales[k] && Object.keys(P.finales[k]).length; })) Est.logro("cuatro_caminos");
    if (Y.Tarjetas) Y.Tarjetas.desbloquear("profesional");
    Est.guardarProg();
    Est.borrar && 0;
    Y.UI.pantallaFinal(tipo, TITULOS[tipo], q);
  };

  // Volver al último guardado automático (inicio del día, o el paso de la calibración).
  F.volverAlGuardado = function () {
    var slot = s() && s().slot, g = slot && Est.cargar(slot);
    if (g && g.fase !== "fin") { F.reanudar(g); return true; }
    return false;
  };

  F.reanudar = function (g) {
    Y.s = g; F.cerrando = false; F.enEvento = false; F.terminando = false;
    Mu.bloq = 0; Mu.modo = null; Mu.E.fade = 0;
    if (g.fase === "acto2") { Mu.cargarMapa(g.mapa, Math.floor(g.x / 32), Math.floor(g.y / 32) - 1, g.dir); }
    else Mu.cargarMapa(g.mapa || "casa_cuarto", Math.floor(g.x / 32), Math.floor(g.y / 32) - 1, g.dir);
    F.musicaMundo();
    F.montar();
    if (g.fase === "acto2" && g.dia && g.bloque === 0 && !g.hoy.nuevos && Y.Celular) Y.Celular.entregar(true);
    Y.UI.mostrarJuego(); F.recordar();
  };

  /* ====================== Interacción con personas y objetos ====================== */
  F.gastar = function (n, hecho, cancelar) {
    var q = s();
    if (q.fase !== "acto2") return hecho();
    if (q.estamina - n <= 0) {
      return D.menu({ titulo: "Sin fuerzas", html: '<div class="g-callout soft">Esto te dejaría sin fuerzas. Podrías cerrarte por completo. ¿Seguro?</div>', cancelar: cancelar }, [
        { t: "Hacerlo igual", f: function () { if (F.cambiarEst(-n)) hecho(); } },
        { t: "Mejor descanso un poco", f: function () { if (cancelar) cancelar(); else F.recordar(); } }
      ]);
    }
    if (F.cambiarEst(-n)) hecho();
  };

  /* ====================== Recuerdos (el pasado de MC) ====================== */
  // Objetos que aparecen desde cierto día y brillan dorado: al tocarlos, un recuerdo del abuelo. El cuarto llega en el sueño.
  var RECUERDOS = [
    { id: "foto", dia: 3, mapa: "casa_cuarto", x: 5, y: 2, nodo: "rec_foto" },
    { id: "reloj", dia: 3, mapa: "casa_cocina", x: 8, y: 2, nodo: "rec_reloj" },
    { id: "silbido", dia: 4, mapa: "camino", x: 32, y: 4, nodo: "rec_silbido" }
  ];
  F.RECUERDOS = RECUERDOS;
  F.recuerdosCompletos = function () { var r = s().recuerdos || {}; return RECUERDOS.every(function (x) { return r[x.id]; }) && r.funeral; };
  F.ponerRecuerdos = function () {
    var q = s(); Mu.brillos = [];
    if (q.fase !== "acto2" || !q.hoy) return;
    var r = q.recuerdos || {};
    RECUERDOS.forEach(function (x) { if (q.dia >= x.dia && !r[x.id]) Mu.brillos.push({ id: x.id, mapa: x.mapa, x: x.x, y: x.y, w: 1, h: 1, nodo: x.nodo }); });
  };
  Y.alBrillo = function (b) {
    var q = s(); if (F.enEvento) return;
    q.recuerdos = q.recuerdos || {}; q.recuerdos[b.id] = 1;
    Mu.brillos = Mu.brillos.filter(function (x) { return x !== b; });
    Mu.bloq++; Au.sfx("logro");
    Mu.destello(function () {
      Mu.bloq = Math.max(0, Mu.bloq - 1);
      D.correr(b.nodo, function () {
        var n = RECUERDOS.filter(function (x) { return q.recuerdos[x.id]; }).length + (q.recuerdos.funeral ? 1 : 0);
        Mu.aviso("Recuerdo " + n + " de 4", 3000);
        if (n >= 4) Est.logro("album");
        F.guardarAuto(); F.recordar();
      });
    });
  };

  Y.alNpc = function (npc) {
    var q = s();
    if (npc.al) return npc.al(npc);
    if (q.fase !== "acto2" || !npc.persona || !AYUDA[q.ruta][npc.persona]) {
      var textos = npc.texto && npc.texto.length ? npc.texto : (npc.persona === "mama" ? ["Mamá te mira un momento y sigue con lo suyo."] : ["..."]);
      return F.decirBreve(npc.quien, textos);
    }
    F.menuNpc(npc.persona);
  };

  F.decirBreve = function (quien, textos) {
    var q = s(), tmp = "_t" + Date.now();
    D.nodos[tmp] = textos.map(function (x) { return quien === "Narración" ? { t: "n", x: x } : { t: "d", q: quien, r: "", x: x }; });
    D.correr(tmp, function () { delete D.nodos[tmp]; F.recordar(); });
  };

  F.menuNpc = function (id) {
    var q = s(), p = PERS[id], h = q.hoy, ayuda = AYUDA[q.ruta][id];
    var yaCont = h.hablado[id], yaAyuda = h.ayudado[id] || (q.resultados[id] === "funciona" && ayuda.length === 1);
    var vol = function () { F.recordar(); };
    D.menu({ titulo: "Hablar con " + p.n, cancelar: vol, html: '<p class="g-sub">' + D.esc(p.n.charAt(0).toUpperCase() + p.n.slice(1)) + " está aquí.</p>" }, [
      { t: "Platicar (−1 energía)", off: yaCont ? "ya hablaron hoy" : "", f: function () { F.platicar(id); } },
      { t: "Pedir ayuda (−1 energía)", off: h.ayudado[id] ? "ya lo intentaste hoy" : (q.resultados[id] === "funciona" && ayuda.length === 1 ? "ya te escuchó" : ""), f: function () { F.pedirAyuda(id); } },
      { t: "Nada, solo saludo", f: function () { F.decirBreve(p.quien, ["Hola."]); } }
    ]);
  };

  F.vistoApoyo = function (id) { var q = s(); q.apoyosVistos = q.apoyosVistos || {}; q.apoyosVistos[id] = 1; };

  F.platicar = function (id) {
    var q = s();
    F.gastar(1, function () {
      if (!q.hoy.hablado[id]) { q.conf = q.conf || {}; q.conf[id] = (q.conf[id] || 0) + 1; }   // confianza: un día distinto platicando, un punto
      q.hoy.hablado[id] = 1; F.vistoApoyo(id);
      D.correr("r" + q.ruta + "_hb_" + id, function () { F.tick(1); if (!F.enEvento && !F.terminando) F.montar(); F.recordar(); });
    }, function () { F.recordar(); });
  };

  // Sin confianza no sale: si nunca han platicado, MC se acerca, no le salen las palabras y termina platicando (eso sí suma confianza).
  F.pedirAyuda = function (id) {
    var q = s(); q.conf = q.conf || {};
    if (!q.conf[id] && !q.hoy.hablado[id]) {
      var tmp = "_sc" + Date.now();
      D.nodos[tmp] = [{ t: "n", x: "Te acercas para decirle algo importante." }, { t: "n", x: "Pero las palabras se atoran. Casi no han hablado." }, { t: "n", x: "Mejor platican de otra cosa. Por algo se empieza." }];
      return D.correr(tmp, function () { delete D.nodos[tmp]; F.platicar(id); });
    }
    var lista = AYUDA[q.ruta][id], n = q.ayudas[id] || 0, res = lista[Math.min(n, lista.length - 1)];
    F.gastar(1, function () {
      q.hoy.ayudado[id] = 1; q.ayudas[id] = n + 1; q.intentos++; F.vistoApoyo(id);
      Est.logro("primera_palabra");
      var previo = RANGO[q.resultados[id]] != null ? RANGO[q.resultados[id]] : -1;
      D.correr("r" + q.ruta + "_ay_" + id + "_" + res, function () {
        if (res === "funciona") q.hoy.bueno = 1; else if (res === "bloquea") q.hoy.malo = 1;   // para la parada de camión
        if (RANGO[res] > previo) { F.cambiarApoyo(RANGO[res] - Math.max(previo, 0)); q.resultados[id] = res; }
        if (res === "funciona") { F.cambiarCarga(-1); Est.logro("alguien_escucho"); if (q.ruta === 3 && id === "iker" && n >= 1) Est.logro("segundo_intento"); if (Y.Tarjetas) Y.Tarjetas.desbloquear("si_te_cuentan"); }
        else if (res === "medias") { F.cambiarCarga(0); if (Y.Tarjetas) Y.Tarjetas.desbloquear("a_medias"); }
        else F.cambiarCarga(1);
        if (Y.Tarjetas) Y.Tarjetas.desbloquear("hablar_amigo");
        F.tick(1); if (!F.enEvento && !F.terminando) F.montar(); F.recordar();
      });
    }, function () { F.recordar(); });
  };

  Y.alEvento = function (ev) {
    var q = s(), clave = ev.x + "_" + ev.y;
    if (Mu.sueno) { Mu.pensar(["No.", "Aquí no.", "Sigue caminando."][Math.floor(Math.random() * 3)]); return; }
    var vol = function () { F.recordar(); };
    if (ev.tipo === "dormir" && q.fase === "acto2") {
      var yaDesc = q.hoy.desc[clave];
      return D.menu({ titulo: "Tu cama", cancelar: vol, html: '<p class="g-sub">Tu cama. Cinco minutos más. Siempre son cinco minutos más.</p>' }, [
        { t: "Echarte un rato", off: yaDesc ? "ya descansaste aquí hoy" : "", f: function () { q.hoy.desc[clave] = 1; F.recuperar(1, function () { F.decirBreve("Narración", ["Cierras los ojos un rato. Cuando los abres ya pasó un buen rato. No resuelve nada, pero pesa un poco menos."]); }, 2); } },
        { t: "Dormir y terminar el día", off: q.bloque < B.tarde ? "todavía es temprano" : "", f: function () {
          var falta = F.pendientes();
          D.menu({ titulo: "Dormir", cancelar: vol, html: '<div class="g-callout soft">Esto termina el día de hoy.' + (falta.length ? " Lo que no hiciste se queda sin hacer: " + falta.join(", ").toLowerCase() + "." : "") + "</div>" },
            [{ t: "Sí, dormir", f: function () { F.revisarPendientes(true); F.terminarDia(); } }, { t: "Todavía no", f: vol }]);
        } },
        { t: "Nada", f: vol }
      ]);
    }
    if (ev.tipo === "descansar" && q.fase === "acto2") {
      return D.menu({ titulo: "Banca", cancelar: vol, html: '<p class="g-sub">' + D.esc(ev.texto[0]) + "</p>" }, [
        { t: "Sentarte un rato", off: q.hoy.desc[clave] ? "ya descansaste aquí hoy" : "", f: function () { q.hoy.desc[clave] = 1; F.recuperar(1, function () { F.decirBreve("Narración", ["Por un rato nadie te pide nada."]); }); } },
        { t: "Nada", f: vol }
      ]);
    }
    if (ev.tipo === "contemplar" && Y.Cont) {
      if (!F.contDisponible(ev)) return F.decirBreve(ev.quien || "Narración", ev.texto || ["..."]);   // fuera de su momento es un lugar normal
      return D.menu({ titulo: "Quedarte mirando", cancelar: vol, html: '<p class="g-sub">' + D.esc(ev.texto[0]) + "</p>" }, [
        { t: "Quedarte mirando un rato", f: function () { F.contemplar(ev, clave); } },
        { t: "Seguir", f: vol }
      ]);
    }
    if (ev.tipo === "parada") return F.parada(ev);
    F.decirBreve(ev.quien || "Narración", ev.texto || ["..."]);
  };

  // Comentario de un objeto del ambiente (Z frente a una maceta, un sillón…). Ver js/ysd/inspeccion.js.
  var vistosObj = {};
  Y.alObjeto = function (o) {
    var L = Y.INSPEC && Y.INSPEC[o.id]; if (!L || !L.length) return;
    var k = o.sala + "_" + o.id, n = vistosObj[k] = (vistosObj[k] || 0) + 1;
    F.decirBreve("Narración", [L[(n - 1) % L.length]]);
  };

  /* ---------- Música por reglas (js/ysd/musica_config.js) ---------- */
  // Ánimo general de la partida: «malo» si hubo recaídas o la energía está al límite; «bueno» con apoyo y energía; si no, «neutro».
  function tonoRuta(q) {
    if (q.fase !== "acto2") return "neutro";
    if (q.recaidas >= 2 || q.estamina <= 1) return "malo";
    if (q.apoyo >= 2 && q.estamina >= 4) return "bueno";
    return "neutro";
  }
  F.ctxMusica = function (escena) {
    var q = s();
    return { acto: q.fase === "acto2" ? 2 : 1, ruta: q.ruta || 0, camino: tonoRuta(q), tono: q.hoy ? F.tonoDelDia() : null, hora: F.hora(), clima: Y.clima(),
      mapa: Mu.E.mapa, lugar: Mu.lugar(), escena: escena || "", bloque: q.bloque || 0, dia: q.dia || 0, estamina: q.estamina, recaidas: q.recaidas || 0, apoyo: q.apoyo || 0 };
  };
  F.elegirMusica = function (tipo, escena) {
    var l = (Y.MUSICA && Y.MUSICA[tipo]) || [], c = F.ctxMusica(escena);
    if (tipo === "mundo") c.momento = F.momentoSala();      // la canción especial solo suena donde está el momento de hoy
    for (var i = 0; i < l.length; i++) { try { if ((tipo !== "mundo" || !F.veto[l[i].pista]) && (!l[i].cuando || l[i].cuando(c))) return l[i].pista; } catch (e) {} }
    return null;
  };
  F.veto = {};   // canciones que ya terminaron (o de un día anterior): no vuelven hasta que se acaben las demás
  var ESPECIALES = { duet: 1, sunset: 1, lluvia: 1, neverending: 1 };
  // seguir = true al terminar una escena contemplativa: la canción sigue sonando hasta que cambies de sala.
  F.musicaMundo = function (seguir) {
    var q = s();
    if (seguir && F.contPista && Au.actual() === F.contPista) { Au.musica(F.contPista); F.sigue = { pista: F.contPista, dia: s().dia }; F.enCont = false; return; }
    F.enCont = false; F.sigue = null;
    var n = F.elegirMusica("mundo") || (q.ruta ? "ruta" + q.ruta : "calibracion");
    Au.musica(n); Au.desentonada(q.ruta === 3 && !ESPECIALES[n]);
  };
  F.musicaCont = function (escena) {       // música de escena contemplativa: la primera regla que cumpla; si no, la genérica
    var q = s(), n = (q.hoy && q.hoy.forzar) || F.elegirMusica("contemplativa", escena) || "contemplativa";
    if (q.fase === "acto2" && q.hoy) {        // este momento ya se gastó: la canción no vuelve a tocar otro día
      q.contUsadas = q.contUsadas || {}; q.contUsadas[n] = q.dia; q.hoy.contVisto = 1; q.hoy.forzar = null;
    }
    F.enCont = true; F.contPista = n; F.sigue = null;
    Au.desentonada(false);
    Au.drop(n);
  };
  // Al acabar una canción (no en escenas contemplativas): se veta y toca la siguiente que cumpla las reglas. true = ya cambió.
  Au.alTerminar = function (nombre) {
    var q = s(); if (!q || F.enCont || q.fase === "fin" || F.cerrando || nombre === "neverending") return false;
    if (F.sigue && F.sigue.pista === nombre) return false;     // la canción de la escena contemplativa se repite hasta dormir
    F.veto[nombre] = 1; F.sigue = null;
    var n = F.elegirMusica("mundo");
    if (!n) { F.veto = {}; return false; }                    // no hay otra: se repite esta
    Au.musica(n); Au.desentonada(q.ruta === 3 && !ESPECIALES[n]);
    return true;
  };
  // Revisa cada segundo si, por la sala, la hora, el clima o el ánimo, toca otra canción (no durante escenas contemplativas ni finales).
  setInterval(function () {
    var q = s(); if (!q || q.fase === "fin" || F.enCont || F.cerrando || Mu.modo || Mu.cargando || Y.modal || !Mu.E || Mu.sueno) return;
    if (q.fase === "acto2" && q.dia !== F.ultDia) {                 // día nuevo: la canción de ayer se acaba y toca otra
      if (F.ultDia != null) { var act = Au.actual(); F.veto = {}; if (act) F.veto[act] = 1; F.sigue = null; }
      F.ultDia = q.dia;
    }
    if (F.sigue) { if (F.sigue.dia === q.dia && Au.actual() === F.sigue.pista) return; F.sigue = null; }   // la de la escena sigue hasta dormir
    var n = F.elegirMusica("mundo") || (q.ruta ? "ruta" + q.ruta : "calibracion");
    if (n !== Au.actual()) { Au.musica(n); Au.desentonada(q.ruta === 3 && !ESPECIALES[n]); }
  }, 1000);

  /* ---------- Parada de camión ---------- */
  // Muy malo = una recaída hoy o una ayuda que bloqueó. Muy bueno = una ayuda que funcionó. Si no, el día va neutro.
  F.tonoDelDia = function () {
    var h = s().hoy || {};
    return h.rec || h.malo ? "malo" : h.bueno ? "bueno" : null;
  };
  F.haySalida = function () {
    var q = s();
    return q.fase === "acto2" && q.bloque >= B.salida && q.bloque < B.noche && !q.hoy.salida;
  };
  F.parada = function (ev) {
    var q = s(), vol = function () { F.recordar(); };
    if (q.fase !== "acto2" || !F.haySalida()) return F.decirBreve("Narración", [q.fase === "acto2" && q.hoy.salida ? "Ya fuiste hoy. El camión se aleja sin ti." : "La parada del camión. Hoy nadie te espera aquí."]);
    var P = PARADA[q.ruta];
    if (!P || P.e == null) return F.decirBreve("Narración", P ? P.txt : ["No hoy."]);
    var costo = P.e < 0 ? "−1 energía" : "+1 energía";
    D.menu({ titulo: "Parada de camión", cancelar: vol, html: '<p class="g-sub">Tus amigos van a salir. Puedes ir con ellos.</p>' }, [
      { t: "Ir con ellos (" + costo + ")", f: function () { if (P.e < 0) F.gastar(1, function () { F.subirAlCamion(P); }, vol); else F.subirAlCamion(P); } },
      { t: "Otro día", f: vol }
    ]);
  };
  F.subirAlCamion = function (P) {
    var q = s(), tono = F.tonoDelDia();
    q.hoy.salida = 1; Mu.bloq++;
    if (P.e > 0) { q.estamina = clamp(q.estamina + P.e, 0, NUM.estMax); F.refrescar(); Au.sfx("bateria_sube"); }
    function cerrar() {
      Mu.fundido(false, 500, function () {
        Mu.bloq--;
        F.decirBreve("Narración", P.txt);
        var prev = D.alCerrar;       // al cerrar el texto pasa el tiempo
        D.alCerrar = function () { D.alCerrar = prev; if (prev) prev(); F.tick(P.bloques || 1); F.montar(); };
      });
    }
    Mu.fundido(true, 500, function () {
      Mu.rotulo(P.rot || "En el camión…", 1100, true, function () {
        if (!tono || !Y.Cont || !F.momentoHoy("trayecto", true)) return cerrar();   // día neutro (o ya hubo momento): no se dispara nada
        F.musicaCont("trayecto");
        // la escena entra desde el negro y sale al negro (sin destello del mundo entre medias)
        Y.Cont.mostrar("trayecto", function () { F.musicaMundo(true); Est.logro("pausa"); cerrar(); }, true);
      });
    });
  };

  F.recuperar = function (n, despues, bloques) {
    var q = s();
    q.estamina = clamp(q.estamina + n, 0, NUM.estMax); F.refrescar();
    Au.sfx("bateria_sube");
    if (despues) despues();
    // el texto cierra y entonces pasa el tiempo
    var prev = D.alCerrar;
    D.alCerrar = function () { D.alCerrar = prev; if (prev) prev(); F.tick(bloques || 1); };
  };

  // Una escena contemplativa solo se abre en su momento: cuando para ese lugar toca una de las canciones especiales
  // (Duet, Sunset of Seven Suns, It's Raining Somewhere Else, según musica_config.js) y solo una vez al día. Así no se «farmea» energía.
  // Los momentos especiales son pocos: máximo 2 por partida, nunca dos días seguidos, y cada canción especial (Duet, Sunset,
  // It's Raining…) solo una vez. Devuelve la canción del momento si hoy toca en esa escena; si no, null.
  // cualquiera = true acepta también la canción genérica (el camión: basta con que el día haya sido muy bueno o muy malo).
  var MAX_MOMENTOS = 2;
  F.momentoHoy = function (escena, cualquiera) {
    var q = s(); if (!q || q.fase !== "acto2" || !q.hoy || q.hoy.contVisto) return null;
    if (q.hoy.forzar) return q.hoy.forzar;                                   // truco
    var n = F.elegirMusica("contemplativa", escena); if (!n || (!ESPECIALES[n] && !cualquiera)) return null;
    var u = q.contUsadas || {}, dias = Object.keys(u).map(function (k) { return u[k]; });
    if (u[n] || dias.length >= MAX_MOMENTOS || dias.indexOf(q.dia - 1) >= 0) return null;
    return n;
  };
  // ¿Hay un momento disponible en la sala donde estás? (para que su canción suene al llegar ahí)
  F.momentoSala = function () {
    var M = window.YSD_DATOS.mapas[Mu.E.mapa], r = null;
    ((M && M.eventos) || []).forEach(function (ev) { if (!r && ev.tipo === "contemplar") r = F.momentoHoy(ev.escena); });
    return r;
  };
  F.contDisponible = function (ev) { return !!F.momentoHoy(ev.escena); };
  Mu.contDisponible = F.contDisponible;
  F.contemplar = function (ev, clave) {
    var q = s();
    if (q.hoy) q.hoy.contVisto = 1;
    Est.logro("pausa");
    var rec = q.fase === "acto2" && !q.hoy.desc[clave] ? RECOMPENSA_CONT[Y.clima()] : null;
    Mu.bloq++;
    F.musicaCont(ev.escena);
    Y.Cont.mostrar(ev.escena, function () {
      Mu.bloq--;
      F.musicaMundo(true);
      if (q.fase === "acto2") {
        q.hoy.desc[clave] = 1;
        var texto = "Respiras un rato.";
        if (rec) {
          var ok = rec.apoyo ? q.apoyo >= rec.apoyo : true;
          if (ok) { q.estamina = clamp(q.estamina + rec.e, 0, NUM.estMax); Au.sfx("bateria_sube"); }
          if (rec.c) q.carga = clamp(q.carga + rec.c, 0, NUM.cargaMax);
          if (!ok) texto = "El cielo está gris y no te mueve nada. Pero lo miraste, y cuenta.";
        }
        F.refrescar(); Au.sfx("pausa");
        F.tick(1);
        if (Y.Tarjetas) Y.Tarjetas.desbloquear("pausa");
      }
      F.recordar();
    });
  };

  /* ====================== Transiciones de mapa ====================== */
  Mu.enMapa = function (nombre, previo) {
    var q = s(); if (!q) return;
    if (Mu.sueno) {           // en el sueño, cualquier puerta (o TP) lleva al lugar del sueño
      if (!Mu.sueno.enLugar && nombre !== "casa_cuarto" && nombre !== Mu.sueno.mapa) { Mu.alPuerta = function () {}; Mu.sueno.alLugar(); }
      return;
    }
    F.audioAmbiente();
    if (Mu.seguidor === "iker_sigue" && Mu.lugar(nombre) === "escuela") {
      Mu.quitarNpc("iker_sigue"); Mu.dejarDeSeguir();
      F.decirBreve("Iker", ["Bueno, te veo en el salón. Voy por un jugo."]);
    }
    // moverse entre salas de un mismo lugar (cuarto, pasillo, cocina) no gasta tiempo; cambiar de lugar sí
    // (cambiar de lugar ya no gasta tiempo: el tiempo pasa al cumplir los pendientes del día y al hablar, descansar o salir con amigos)
  };

  /* ====================== Pensamientos intrusos ====================== */
  // Con la carga alta, mientras caminas, aparece a veces una frase junto a MC. Así la carga se siente sin ver números.
  var PENSAMIENTOS = {
    0: ["¿Y si ya se dieron cuenta?", "Aguanta. Tantito más.", "No es para tanto. ¿O sí?", "Si te ven así, se acaba todo.", "Ya mañana. Siempre ya mañana."],
    1: ["Seguro se están riendo.", "No voltees.", "Camina normal. Normal."],
    2: ["¿Y la calificación?", "No les des otro problema.", "Hay gente peor. Hay gente peor."],
    3: ["Di algo chistoso. Rápido.", "Si dejas de reírte se van a dar cuenta.", "Sonríe. Sonríe."],
    4: ["Da igual.", "Nomás que se acabe el día.", "Ok. Ok. Ok."]
  };
  var proxPens = 0;
  setInterval(function () {
    var q = s(), t = Date.now();
    if (!q || q.fase !== "acto2" || q.carga < 6 || Mu.sueno || Mu.bloq || Mu.modo || D.activo() || !Mu.E.mov) return;
    if (!proxPens) { proxPens = t + 8000; return; }
    if (t < proxPens) return;
    var l = PENSAMIENTOS[0].concat(PENSAMIENTOS[q.ruta] || []);
    Mu.pensar(l[Math.floor(Math.random() * l.length)]);
    proxPens = t + (q.carga >= 8 ? 14000 : 24000) + Math.random() * 8000;
  }, 1000);

  /* ====================== Sueños entre días ====================== */
  // Las noches 2, 3 y 4 MC despierta y su cuarto está mal. Al salir llega a una versión oscura de su miedo (según la ruta),
  // con siluetas que murmuran. Al llegar a la meta pasa la escena del sueño (sueno_N_R); en el segundo, el recuerdo del funeral.
  // Si la carga está alta, los murmullos son más y más duros. No se puede fallar: es para sentirlo, no para ganarlo.
  var SUENOS = {
    1: { mapa: "escuela_salon", x: 6, y: 7, dir: 3, meta: ["escuela_salon", "banca_mc"],
         sombras: [["grupo", 1, 2], ["grupo", 5, 2], ["grupo", 8, 4], ["grupo", 2, 4], ["maestra", 7, 1.6]],
         susurros: ["Ahí viene.", "¿Ya viste su banca?", "Ni se da cuenta.", "Shh, shh."], duros: ["Nadie te quiere aquí.", "Ni para qué vienes."] },
    2: { mapa: "casa_cocina", x: 4, y: 5, dir: 3, meta: ["casa_cocina", "mesa"],
         sombras: [["mama", 3, 3.4], ["papa", 6, 3.4], ["tia", 8, 4]],
         susurros: ["¿Y la calificación?", "Con todo lo que hacemos por ti.", "Hay gente con problemas de verdad."], duros: ["Otra vez nos fallaste.", "¿Por qué no puedes ser normal?"] },
    3: { mapa: "patio", x: 11, y: 13, dir: 3, meta: ["patio", "banca"],
         sombras: [["grupo", 12, 6], ["grupo", 15, 9], ["grupo", 7, 10], ["iker", 9, 4]],
         susurros: ["¡Otro chiste!", "Jajaja.", "Ni le hagas caso, siempre está así.", "¿Y si no es broma?"], duros: ["Sin chistes no eres nadie.", "Nadie te pidió que estuvieras triste."] },
    4: { mapa: "escuela_salones", x: 1, y: 3, dir: 2, meta: ["escuela_salones", "salones_fin"], vueltas: 2,
         sombras: [["grupo", 5, 2], ["grupo", 12, 2], ["orientadora", 16, 3]],
         susurros: ["…", "¿Quién era?", "Ni lo noté.", "Otra vez lo mismo."], duros: ["Igual nadie te va a preguntar.", "Ni tú sabes qué te pasa."] }
  };
  var DESPERTAR = { 1: "…¿Qué hora es? Todo está muy callado.", 2: "Otra vez. Ya sé dónde estoy. Ya sé que no es de verdad.", 3: "No quiero ir. Pero las piernas van solas." };
  var latido = null;
  F.sueno = function (n, fin) {
    if (Mu.sueno) return;
    var q = s(), S = SUENOS[q.ruta], b0 = Mu.bloq, vueltas = 0;
    var duro = q.carga >= 6;
    function susurrar() {
      if (!Mu.sueno || D.activo()) return;
      var l = S.susurros.concat(duro || n === 3 ? S.duros : []);
      Mu.pensar(l[Math.floor(Math.random() * l.length)]);
    }
    function ponerSombras() {
      Mu.limpiarNpcs();
      S.sombras.forEach(function (o, i) {
        var p = PERS[o[0]] || { sprite: o[0], tipo: "2f" };
        Mu.ponerNpc({ id: "sombra" + i, mapa: S.mapa, x: o[1], y: o[2], sprite: p.sprite, tipo: p.tipo === "walk" ? "walk" : p.tipo === "grupo" ? "grupo" : "2f", sombra: true, col: false,
          quien: "Alguien", texto: [S.susurros[i % S.susurros.length]] });
      });
    }
    function alLugar() {
      Mu.sueno.enLugar = true;
      Mu.teletransportar(S.mapa, S.x, S.y, S.dir);
      ponerSombras();
      Mu.objetivo = { mapa: S.meta[0], anc: S.meta[1], texto: "…" };
      Mu.zona("sueno", S.meta[0], S.meta[1], 1, llegar);
    }
    function llegar() {
      if (S.vueltas && vueltas < S.vueltas) {             // el pasillo no se acaba: vuelves al principio
        vueltas++; Mu.quitarZona("sueno");
        Mu.bloq++;
        return Mu.fundido(true, 250, function () { alLugar(); Mu.pensar(vueltas === 1 ? "¿Otra vez?" : "Otra vez."); Mu.fundido(false, 250, function () { Mu.bloq--; }); });
      }
      Mu.quitarZona("sueno"); Mu.objetivo = null;
      D.correr("sueno_" + n + "_" + q.ruta, function () {
        if (n === 2 && D.nodos.rec_funeral) {
          q.recuerdos = q.recuerdos || {}; q.recuerdos.funeral = 1;
          if (F.recuerdosCompletos()) Est.logro("album");
          return Mu.destello(function () { D.correr("rec_funeral", despertar); });
        }
        despertar();
      }, { pausa: true });
    }
    function despertar() {
      clearInterval(latido); latido = null;
      Mu.bloq++;
      Mu.fundido(true, 900, function () {
        Mu.sueno = null; Mu.alPuerta = null; Mu.limpiarNpcs(); Mu.limpiarZonas(); Mu.objetivo = null;
        Mu.irAAncla("casa", "cama", 0);
        Mu.bloq = b0;
        fin();
      });
    }
    Mu.fundido(true, 400, function () {
      Mu.sueno = { n: n, t0: performance.now(), vel: 0.7, duro: duro, mapa: S.mapa, alLugar: alLugar };
      Au.musica(null); Au.ambiente(null);
      Mu.limpiarNpcs(); Mu.limpiarZonas(); Mu.brillos = [];
      Mu.irAAncla("casa", "cama", 0);
      Mu.amb.hora = "noche";
      Mu.bloq = 0;
      Mu.objetivo = { mapa: "casa_pasillo", anc: "pasillo", texto: "Sal de tu cuarto" };
      Mu.alPuerta = function (p) { if (Mu.sueno && Mu.E.mapa === "casa_cuarto") { Mu.alPuerta = function () {}; Mu.bloq++; Mu.fundido(true, 500, function () { alLugar(); Mu.fundido(false, 700, function () { Mu.bloq--; }); }); } };
      latido = setInterval(function () { if (Mu.sueno) { Au.sfx("latido"); if (Math.random() < (duro ? 0.35 : 0.2)) susurrar(); } }, 1300);
      F.recordar();                       // quita del panel el «Seguir» del aviso anterior
      Mu.fundido(false, 1200, function () { Mu.pensar(DESPERTAR[n]); });
    });
  };

  /* ====================== Créditos ====================== */
  // Al terminar un final: créditos con «Neverending» (se pueden acelerar con Z) y luego una escena corta según el final.
  // Pon aquí los nombres del equipo.
  var CREDITOS = [
    ["¿Y si se descubre todo?", "t"], ["Un juego de Perspective", "s"], ["", ""],
    ["Historia, arte, sprites y música", "h"], ["Equipo Perspective", ""], ["", ""],
    ["Programación", "h"], ["Equipo Perspective", ""], ["", ""],
    ["Gracias por jugar.", "s"], ["", ""],
    ["Si algo de esto te sonó a algo que vives,", ""], ["platícalo con alguien de confianza.", ""], ["No tienes que cargarlo solo.", ""]
  ];
  F.CREDITOS = CREDITOS;
  var POST = { falso: "post_malo", recaida: "post_malo", abierto: "post_malo", bueno: "post_bueno", secreto: "post_bueno", verdadero: "post_verdadero" };
  F.creditos = function (tipo, cb) {
    var t0 = performance.now(), rapido = 1, pos = 0, ult = t0, alto = 0;
    Au.desentonada(false); Au.musica("neverending");
    Mu.E.fade = 0;                      // el fundido a negro taparía los créditos
    Mu.modo = {
      tecla: function (ev) { if (/^(z|Z|Enter| )$/.test(ev.key)) { rapido = rapido > 1 ? 1 : 5; return true; } return false; },
      clic: function () { rapido = rapido > 1 ? 1 : 5; },
      actualizar: function () {},
      dibujar: function (ctx) {
        var ahora = performance.now(), dt = Math.min(100, ahora - ult); ult = ahora;
        pos += dt * 0.028 * rapido;
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 640, 360);
        var y = 380 - pos; ctx.textAlign = "center";
        CREDITOS.forEach(function (c) {
          ctx.font = c[1] === "t" ? "bold 26px 'Open Sans', sans-serif" : c[1] === "h" ? "12px 'Open Sans', sans-serif" : c[1] === "s" ? "italic 16px 'Open Sans', sans-serif" : "15px 'Open Sans', sans-serif";
          ctx.fillStyle = c[1] === "h" ? "#8a96b8" : "#eef0f6";
          if (y > -30 && y < 400) ctx.fillText(c[0], 320, y);
          y += c[1] === "t" ? 46 : c[1] === "h" ? 22 : 30;
        });
        alto = y + pos - 380;
        ctx.textAlign = "left";
        ctx.fillStyle = "rgba(200,205,220,.35)"; ctx.font = "10px 'Open Sans', sans-serif"; ctx.fillText(rapido > 1 ? "Z para ir normal" : "Z para acelerar", 12, 350);
        if (pos > alto + 420) { Mu.modo = null; escena(); }
      }
    };
    function escena() {
      var nodo = POST[tipo]; if (!D.nodos[nodo]) return cb();
      var q = s();
      Mu.E.fade = 1;
      if (Mu.limpiarAvisos) Mu.limpiarAvisos();
      q.horaForzada = tipo === "verdadero" ? "atardecer" : POST[tipo] === "post_bueno" ? "manana" : "noche";
      if (tipo === "verdadero") Mu.irAAncla("camino", "parada", 0);
      else Mu.irAAncla("casa", "cama", 0);
      Mu.amb.hora = q.horaForzada; Mu.amb.clima = POST[tipo] === "post_malo" ? Mu.amb.clima : "soleado";
      Mu.limpiarNpcs(); Mu.limpiarZonas(); Mu.objetivo = null;
      if (tipo === "verdadero") Mu.ponerNpc({ id: "papa_post", mapa: "camino", x: 27, y: 5, sprite: "papa", tipo: "2f", quien: "Papá", texto: ["…"], col: false });
      Mu.fundido(false, 1200, function () { D.correr(nodo, function () { Mu.fundido(true, 1200, cb); }); });
    }
  };

  /* ====================== Aura ====================== */
  F.auraDisponible = function () { var q = s(); return !!(q && q.fase === "acto2" && q.hoy && q.contUsadas && q.contUsadas.sunset === q.dia); };
  F.aura = function () {
    var q = s(); if (!F.auraDisponible() || Mu.modo || D.activo()) return false;
    var m = Mu.auraModo();
    if (m === "on") { Mu.terminarAura(); return true; }
    if (m || Mu.bloq || !Mu.lugarAura()) return false;
    Mu.empezarAura(function () { Au.dropYa("sunset"); F.sigue = { pista: "sunset", dia: q.dia }; F.audioAmbiente(); });
    return true;
  };
  Mu.alTerminarAura = function () { F.audioAmbiente(); };
  document.addEventListener("keydown", function (ev) {
    if ((ev.key === "p" || ev.key === "P") && !ev.repeat && Y.canvas && Y.canvas.offsetParent && !/^(INPUT|TEXTAREA|SELECT)$/.test((ev.target && ev.target.tagName) || "")) {
      if (F.aura()) ev.preventDefault();
    }
  });

  /* ====================== Trucos (como los de GTA) ====================== */
  // Se escriben con el teclado mientras juegas, sin espacios (p. ej. «sunset»). Mientras escribes un código, la C y la M
  // no abren el celular ni el menú. En celular: toca 5 veces seguidas la esquina de arriba a la izquierda (el reloj) y se
  // abre el menú de trucos. Con trucos la partida ya no gana logros.
  var LUGAR_MOMENTO = {
    sunset: { mapa: "patio", anc: "banca", texto: "Ve a la banca del patio" },
    lluvia: { mapa: "patio", anc: "banca", texto: "Ve a la banca del patio (está lloviendo)" },
    duet: { mapa: "casa", anc: "ventana", texto: "Ve a la ventana de tu cuarto" }
  };
  var TRUCOS = [
    { cod: "trucosysd", n: "Abre este menú", f: function () { F.menuTrucos(); } },
    { cod: "act2", n: "Saltar a los días (acto 2)", f: function () { return trucoActo2(); } },
    { cod: "tp", n: "Ir a cualquier lugar", f: function () { F.menuTP(); return true; } },
    { cod: "sunset", n: "Atardecer: el momento de «Sunset»", f: function () { return trucoMomento("sunset"); } },
    { cod: "raining", n: "Lluvia: el momento de «It's Raining Somewhere Else»", f: function () { return trucoMomento("lluvia"); } },
    { cod: "duet", n: "Noche: el momento de «Duet»", f: function () { return trucoMomento("duet"); } },
    { cod: "fulleng", n: "Energía llena y sin carga", f: function () { var q = s(); q.estamina = NUM.estMax; q.carga = 0; Au.sfx("bateria_sube"); F.refrescar(); return true; } },
    { cod: "neverending", n: "Último día, camino al final verdadero", f: function () { return trucoFinal(); } }
  ];
  F.TRUCOS = TRUCOS;
  function soloDias() { var q = s(); if (q && q.fase === "acto2" && q.hoy) return true; Mu.aviso("Ese truco funciona en los días. Primero escribe ACT2.", 3800); return false; }
  function trucoActo2() {
    var q = s(); if (q.fase !== "acto1") { Mu.aviso("Ya estás en los días.", 3000); return false; }
    if (!q.ruta) Y.calcularRuta();
    if (D.menuAbierto()) D.cerrarMenu();
    Mu.limpiarZonas(); F.empezarActo2(); return true;
  }
  // Prepara el día para que el momento pase: la hora, el clima y el ánimo que pide la canción. Tú vas al lugar y suena.
  function trucoMomento(n) {
    if (!soloDias()) return false;
    var q = s(), h = q.hoy;
    if (n === "sunset") { q.bloque = B.tarde; q.clima[q.dia - 1] = "soleado"; h.bueno = 1; h.malo = 0; h.rec = false; q.apoyo = Math.max(q.apoyo, 2); q.estamina = Math.max(q.estamina, 4); q.recaidas = Math.min(q.recaidas, 1); }
    if (n === "lluvia") { q.clima[q.dia - 1] = "lluvia"; if (q.bloque >= B.cierra) q.bloque = B.tarde; }
    if (n === "duet") { q.bloque = Math.max(q.bloque, B.noche); h.malo = 1; }
    h.contVisto = 0; h.forzar = n; if (q.contUsadas) delete q.contUsadas[n];
    F.refrescar(); F.montar(); F.recordar();
    if (n === "duet" && /^(escuela|patio)$/.test(Mu.lugar())) F.cerrarEscuela();
    return true;
  }
  function trucoFinal() {
    if (!soloDias()) return false;
    var q = s();
    q.apoyo = 3; q.recaidas = 0; q.carga = 0; q.estamina = NUM.estMax; q.oculto = Math.max(q.oculto || 0, 36);
    q.recuerdos = { foto: 1, reloj: 1, silbido: 1, funeral: 1 }; q.verdaderoForzado = true;
    q.apoyosVistos = {}; Object.keys(AYUDA[q.ruta]).forEach(function (id) { q.apoyosVistos[id] = 1; });
    if (D.menuAbierto()) D.cerrarMenu();
    Mu.limpiarZonas();
    F.iniciarDia(NUM.dias);
    q.hoy.evento = null;                 // sin la recaída del último día: si llegas a la noche y duermes, sale el final verdadero
    F.montar();
    return true;
  }
  function usarTruco(t) {
    var q = s(); if (!q || q.fase === "fin" || F.terminando || F.cerrando) return;
    if (D.menuAbierto()) { D.cerrarMenu(); F.recordar(); }     // si una letra abrió un menú a medio código, se cierra
    var ok = t.f();
    if (ok !== false && t.cod !== "truquito") {
      q.trucos = true;
      Mu.aviso("Truco activado: " + t.n, 4000, "logro", "truco");
    }
  }
  // TP: lista de lugares; al elegir uno apareces ahí (en un punto donde se puede caminar).
  var LUGARES_TP = [
    ["Tu cuarto", "casa_cuarto", 3, 4, 0], ["Cocina y sala", "casa_cocina", 5, 4, 0], ["Pasillo de la casa", "casa_pasillo", 3, 3, 0],
    ["Tu calle", "casa_afuera", 17, 7, 0], ["La avenida", "camino", 23, 7, 2], ["La parada del camión", "camino", 31, 7, 3],
    ["Afuera de la escuela", "escuela_afuera", 7, 6, 3], ["Vestíbulo", "escuela_pasillo", 6, 4, 3], ["Patio", "patio", 11, 12, 3],
    ["Pasillo de salones", "escuela_salones", 10, 3, 0], ["Tu salón", "escuela_salon", 6, 6, 3], ["Pasillo de oficinas", "escuela_ala", 8, 3, 0],
    ["Orientación", "escuela_oficina", 3, 4, 3], ["Baños", "escuela_banos", 3, 4, 3], ["Talleres", "escuela_talleres", 8, 3, 0]
  ];
  F.LUGARES_TP = LUGARES_TP;
  F.menuTP = function () {
    var q = s(); if (!q || q.fase === "fin" || Mu.modo) return;
    if (D.menuAbierto()) D.cerrarMenu();
    D.menu({ titulo: "TP: ¿a dónde?", cancelar: function () { F.recordar(); } }, LUGARES_TP.map(function (l) {
      return { t: l[0], f: function () {
        s().trucos = true;
        if (Mu.terminarAura) Mu.terminarAura(true);
        Mu.teletransportar(l[1], l[2], l[3], l[4]);
        F.montar(); F.recordar();
      } };
    }).concat([{ t: "Cancelar", f: function () { F.recordar(); } }]));
  };
  F.menuTrucos = function () {
    var q = s(); if (!q || q.fase === "fin" || Mu.modo || D.activo() || Mu.bloq) return;
    D.menu({ titulo: "Trucos", cancelar: function () { F.recordar(); }, html: '<p class="g-sub">Para probar el juego. En computadora también se escriben mientras caminas, sin espacios. Con trucos la partida ya no gana logros.</p>' },
      TRUCOS.filter(function (t) { return t.cod !== "truquito"; }).map(function (t) {
        return { t: t.cod.toUpperCase() + " · " + t.n, f: function () { F.recordar(); usarTruco(t); } };
      }).concat([{ t: "Cerrar", f: function () { F.recordar(); } }]));
  };
  Mu.alTrucos = F.menuTrucos;
  var tecleado = "", ultTecla = 0;
  document.addEventListener("keydown", function (ev) {
    if (!Y.s || ev.ctrlKey || ev.metaKey || ev.altKey || !ev.key || ev.key.length !== 1 || !/[a-z0-9ñ]/i.test(ev.key)) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((ev.target && ev.target.tagName) || "") || !Y.canvas || !Y.canvas.offsetParent) return;
    var t = Date.now(); if (t - ultTecla > 2500) tecleado = ""; ultTecla = t;
    tecleado = (tecleado + ev.key.toLowerCase()).slice(-14);
    var hecho = null, aMedias = false;
    TRUCOS.forEach(function (tr) {
      if (!hecho && tecleado.slice(-tr.cod.length) === tr.cod) hecho = tr;
      for (var k = 2; k < tr.cod.length; k++) if (tecleado.slice(-k) === tr.cod.slice(0, k)) aMedias = true;
    });
    // a medio código, las teclas de acción (C celular, M menú, Z, X) no hacen lo suyo; las de caminar sí
    if (aMedias && /^[cmzx]$/i.test(ev.key)) { ev.preventDefault(); ev.stopPropagation(); }
    if (hecho) { tecleado = ""; ev.preventDefault(); ev.stopPropagation(); usarTruco(hecho); }
  }, true);
})();
