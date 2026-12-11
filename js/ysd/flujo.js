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
  var EVENTOS = {
    1: { a: ["escuela", "pasillo_centro"], d3: ["escuela", "casillero"] },
    2: { a: ["casa", "cocina"], d3: ["casa", "sala"] },
    3: { a: ["patio", "centro"], d3: ["escuela", "entrada"] },
    4: { a: ["escuela", "salon_centro"], d3: ["escuela", "comedor"] }
  };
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
  F.hora = function () {
    var q = Y.s; if (!q) return "manana";
    if (q.fase === "acto2") return q.bloque < 4 ? "manana" : q.bloque < 7 ? "tarde" : "noche";
    return q.horaForzada || "manana";
  };
  function rnd(sem) { var x = Math.sin(sem * 9301 + 49297) * 233280; return x - Math.floor(x); }

  F.climas = function (oculto) {
    var L = ["soleado", "nublado", "lluvia"], r = [], i;
    for (i = 0; i < 3; i++) r.push(L[Math.floor(rnd(oculto + i * 7) * 3)]);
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
    var q = Y.s; if (!q) return;
    var m = Mu.lugar(), t = null;     // el sonido ambiente es del lugar, no de cada sala
    if (Y.clima() === "lluvia" && (m === "camino" || m === "patio")) t = "lluvia";
    else if (m === "camino") t = "trafico";
    else if (m === "patio") t = "viento";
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
    Mu.ponerNpc({ id: "fig1", mapa: "escuela_pasillo", x: 3, y: 2, sprite: "comp_a", tipo: "2f", quien: "Compañero", texto: ["Pasa de largo, con prisa."], col: false, patrulla: { a: [3, 2], b: [24, 2], vel: 1.0, hacia: true } });
    Mu.ponerNpc({ id: "fig2", mapa: "escuela_pasillo", x: 24, y: 3, sprite: "comp_b", tipo: "2f", quien: "Compañera", texto: ["Va hablando con alguien más."], col: false, patrulla: { a: [24, 3], b: [7, 3], vel: 0.8, hacia: true } });
    Mu.ponerNpc({ id: "fig3", mapa: "patio", x: 5, y: 9, sprite: "comp_c", tipo: "2f", quien: "Compañero", texto: ["Está jugando con una pelota."], col: false, patrulla: { a: [5, 9], b: [15, 9], vel: 0.7, hacia: true } });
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
    var q = s();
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
      if (F.hora() !== "noche") salon();                 // de día el salón tiene gente
      var ev = q.hoy && q.hoy.evento, t = q.hoy ? F.tareaActual() : null;
      if (t) {
        Mu.objetivo = t.objetivo;
        if (t.mapa) Mu.zona("tarea", t.mapa, t.anc, 1, function () { F.hacerTarea(t); });
      } else if (q.hoy) Mu.objetivo = { mapa: "casa", anc: "cama", texto: "Ir a dormir (tu cama)" };
      else Mu.objetivo = null;
      if (ev && !ev.hecho) {
        var lug = EVENTOS[q.ruta][ev.id === "recaida_d3" ? "d3" : "a"];
        if (!t || q.bloque >= 4) Mu.objetivo = { mapa: lug[0], anc: lug[1], texto: "Algo está pasando" };
        Mu.zona("evento", lug[0], lug[1], 1, function () { F.eventoRecaida(false); });
      }
    }
    F.refrescar();
  };

  /* ====================== Pendientes del día ====================== */
  // Cada día tiene una rutina que hay que cumplir en orden (solo la actual está activa y marcada). Pasar el tiempo es cumplirla;
  // la cama no deja terminar el día hasta que termines los pendientes. «hablar» se cumple con cualquier conversación de hoy.
  var TAREAS = [
    { id: "desayuno", mapa: "casa", anc: "mesa", txt: "Desayunar en la mesa" },
    { id: "mochila", mapa: "casa", anc: "escritorio", txt: "Alistar tu mochila" },
    { id: "entrada", mapa: "escuela", anc: "entrada", txt: "Llegar a la escuela" },
    { id: "clase", mapa: "escuela", anc: "salon_centro", txt: "Entrar a tu salón" },
    { id: "hablar", txt: "Hablar con alguien" },
    { id: "volver", mapa: "casa", anc: "sala", txt: "Volver a casa" }
  ];
  var TXT_TAREA = {
    desayuno: ["Te sientas a la mesa.", { 1: "Revisas la hora tres veces. Si sales ya, te ahorras la conversación.", 2: "Apuntas en la libreta lo que tienes que hacer hoy. Que no se te olvide nada.", 3: "Mamá dice algo y contestas con un chiste. Se ríe. Tú no tanto.", 4: "Masticas sin ganas. Terminas solo por terminar." }],
    mochila: ["Revisas lo que cabe en la mochila.", { 1: "Metes los cuadernos sin abrirlos. Mejor no ver lo que debes.", 2: "La revisas dos veces. Todo en su lugar.", 3: "Te guardas una broma para el camino, por si hace falta.", 4: "Pesa más de lo que debería." }],
    entrada: ["Llegas a la escuela.", { 1: "Entras por el lado donde hay menos gente.", 2: "Ya sabes cuántos pasos hay hasta el salón. Los cuentas.", 3: "Saludas a todos, a todos. Sonríes.", 4: "Todo suena igual que ayer." }],
    clase: ["Te sientas en tu lugar. Empieza la clase.", { 1: "Te sientas cerca de la puerta. Por si acaso.", 2: "Anotas todo, incluso lo que no hace falta.", 3: "Alguien comenta algo y lo remataste con un chiste. Risas. Eso sí sale fácil.", 4: "La clase pasa. Escuchas la mitad." }],
    volver: ["Llegas a casa.", { 1: "Cierras la puerta y por fin no hay que explicar nada.", 2: "Dejas la mochila. Mañana, otra lista.", 3: "Ya nadie te mira. La sonrisa se afloja.", 4: "El día se sintió más largo de lo que fue." }]
  };
  // Pendientes que te devuelven una barrita: comer siempre, y el que «sale bien» en cada ruta (en la de chistes, la clase donde todos se ríen).
  var RECARGA = { desayuno: { 1: 1, 2: 1, 3: 1, 4: 1 }, volver: { 1: 1 }, mochila: { 2: 1 }, clase: { 3: 1 }, entrada: { 4: 1 } };
  function tareaHecha(q, id) {
    var h = q.hoy; h.tareas = h.tareas || {};
    if (id === "hablar") return Object.keys(h.hablado).length + Object.keys(h.ayudado).length > 0;
    return !!h.tareas[id];
  }
  F.tareaActual = function () {
    var q = s(), t;
    for (var i = 0; i < TAREAS.length; i++) if (!tareaHecha(q, TAREAS[i].id)) { t = TAREAS[i]; break; }
    if (!t) return null;
    if (t.id !== "hablar") return { id: t.id, mapa: t.mapa, anc: t.anc, txt: t.txt, objetivo: { mapa: t.mapa, anc: t.anc, texto: t.txt } };
    var p = (PUESTOS[q.ruta] || []).filter(function (pu) { return pu[1] !== "casa" && AYUDA[q.ruta][pu[0]]; })[0] || (PUESTOS[q.ruta] || [])[0];
    return { id: "hablar", txt: t.txt, objetivo: p ? { mapa: p[1], anc: p[2], texto: "Hablar con " + PERS[p[0]].n } : { mapa: "escuela", anc: "maestra", texto: t.txt } };
  };
  F.pendientes = function () {
    var q = s(); return TAREAS.filter(function (t) { return !tareaHecha(q, t.id); }).map(function (t) { return t.txt; });
  };
  F.hacerTarea = function (t) {
    var q = s(); if (!q.hoy || q.hoy.tareas[t.id]) return;
    q.hoy.tareas[t.id] = 1; Mu.quitarZona("tarea");
    var tx = TXT_TAREA[t.id], lineas = [tx[0], tx[1][q.ruta]].filter(Boolean), tmp = "_t" + Date.now();
    var gana = RECARGA[t.id] && RECARGA[t.id][q.ruta] && q.estamina < NUM.estMax ? RECARGA[t.id][q.ruta] : 0;
    if (gana) lineas.push("(+" + gana + " de energía)");
    D.nodos[tmp] = lineas.map(function (x) { return { t: "n", x: x }; });
    Au.sfx("pausa");
    D.correr(tmp, function () {
      delete D.nodos[tmp];
      if (gana) { q.estamina = clamp(q.estamina + gana, 0, NUM.estMax); Au.sfx("bateria_sube"); F.refrescar(); }
      if (t.id === "volver") q.bloque = Math.max(q.bloque, 6);       // al llegar a casa ya es de noche (el tick de abajo la deja en 7)
      F.tick(1);
      if (q.fase === "acto2" && !F.terminando) { F.montar(); F.guardarAuto(); F.recordar(); }
    });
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
    if (q.paso === 7 && q.ruta) { /* tras la intro de ruta */ }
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
    q.dia = d; q.bloque = 0; q.momento = null;
    q.hoy = { desc: {}, ayudado: {}, hablado: {}, rec: false, sec: {}, msgs: {}, evento: null, nuevos: 0, malo: 0, bueno: 0, salida: 0, tareas: {} };
    if (d === 3) q.hoy.evento = { id: "recaida_d3", hecho: false };
    else if (d === q.diaRec) q.hoy.evento = { id: "recaida_a", hecho: false };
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
    q.bloque += n;
    F.refrescar();
    if (q.bloque >= NUM.bloques) return F.terminarDia();
    var ev = q.hoy.evento;
    if (ev && !ev.hecho && q.bloque >= 5 && !Mu.bloq) F.eventoRecaida(true);
  };

  F.eventoRecaida = function (forzado) {
    var q = s(), ev = q.hoy.evento;
    if (!ev || ev.hecho || F.enEvento) return;
    F.enEvento = true; ev.hecho = true;
    Mu.quitarZona("evento"); Mu.objetivo = null;
    var lug = EVENTOS[q.ruta][ev.id === "recaida_d3" ? "d3" : "a"];
    function correr() {
      q.momento = { sost: false };
      D.correr("r" + q.ruta + "_" + ev.id, function (res) {
        var m = q.momento; q.momento = null; F.enEvento = false;
        if (res && res.indexOf("final:") === 0) return F.finalizar(res.slice(6));
        if (m && !m.sost) {
          q.recaidas++; q.hoy.rec = true; F.cambiarCarga(1);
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
      Mu.rotulo(q.dia < 3 ? "Se hace de noche." : "Última noche.", 1500, true, function () {
        F.noche(function () {
          F.terminando = false; Mu.bloq--;
          if (q.fase !== "acto2") return;
          if (q.carga >= NUM.cargaMax) return F.cierre();
          if (q.dia >= 3) return F.evaluarFinal();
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
      if (!t) return libreta();
      q.secretos[t] = 1; q.flags[t] = 0; q.hoy.sec[t] = 1;
      if (Est.cfg.omitir) { return D.aviso("Escena sensible omitida, como pediste en las opciones.", "Seguir", sig); }
      Mu.fundido(true, 1, null);
      D.correr("sec_" + t + "_" + q.ruta, function () {
        F.cambiarCarga(1);
        D.aviso(Y.UI.recursosHTML(true), "Seguir", sig);
      }, { pausa: true });
    })();
    function libreta() { if (Y.Libreta) Y.Libreta.noche(fin); else fin(); }
  };

  F.evaluarFinal = function () {
    var q = s();
    if (q.estamina <= 0 || q.carga >= NUM.cargaMax) return F.cierre();
    if (q.apoyo >= 3 && q.recaidas === 0 && q.oculto > 35) return F.finalizar("secreto");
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
  var TITULOS = { falso: "Cierre y desgaste", recaida: "Recaída", bueno: "Un respiro", abierto: "Queda abierto", secreto: "Lo cuentas" };
  F.TITULOS = TITULOS;

  F.finalizar = function (tipo) {
    var q = s();
    q.fase = "fin"; F.cerrando = true; F.enEvento = false; F.terminando = false;
    Mu.bloq = 0; D.cerrarMenu(); Mu.modo = null;
    Mu.limpiarZonas(); Mu.objetivo = null;
    if (tipo === "secreto") Au.musica("titulo");
    var nodo = "r" + q.ruta + "_fin_" + tipo;
    function listo() { F.cerrando = false; F.pantallaFinal(tipo); }
    Mu.fundido(true, 600, function () {
      if (tipo === "secreto") { Mu.irAAncla("patio", "banca2", 3); Mu.amb.hora = "tarde"; }
      if (D.nodos[nodo]) D.correr(nodo, listo); else listo();
    });
  };

  F.pantallaFinal = function (tipo) {
    var q = s(), r = q.ruta;
    Mu.fundido(true, 1, null);
    if (tipo === "secreto") { Au.desentonada(false); Au.musica("neverending"); }   // pantalla oscura y suena el tema final
    var P = Est.prog; P.finales[r] = P.finales[r] || {}; P.finales[r][tipo] = 1;
    if (tipo === "bueno" || tipo === "secreto") Est.logro("estabilizar");
    if (tipo === "secreto") Est.logro("contarlo");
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

  Y.alNpc = function (npc) {
    var q = s();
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
      q.hoy.hablado[id] = 1; F.vistoApoyo(id);
      D.correr("r" + q.ruta + "_hb_" + id, function () { F.tick(1); if (!F.enEvento && !F.terminando) F.montar(); F.recordar(); });
    }, function () { F.recordar(); });
  };

  F.pedirAyuda = function (id) {
    var q = s(), lista = AYUDA[q.ruta][id], n = q.ayudas[id] || 0, res = lista[Math.min(n, lista.length - 1)];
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
    var vol = function () { F.recordar(); };
    if (ev.tipo === "dormir" && q.fase === "acto2") {
      var yaDesc = q.hoy.desc[clave];
      return D.menu({ titulo: "Tu cama", cancelar: vol, html: '<p class="g-sub">Tu cama. Cinco minutos más. Siempre son cinco minutos más.</p>' }, [
        { t: "Echarte un rato", off: yaDesc ? "ya descansaste aquí hoy" : "", f: function () { q.hoy.desc[clave] = 1; F.recuperar(1, function () { F.decirBreve("Narración", ["Cierras los ojos un rato. No resuelve nada, pero pesa un poco menos."]); }); } },
        { t: "Dormir y terminar el día", off: F.pendientes().length ? "te falta: " + F.pendientes()[0].toLowerCase() : "", f: function () { D.menu({ titulo: "Dormir", cancelar: vol, html: '<div class="g-callout soft">Esto termina el día de hoy.</div>' }, [{ t: "Sí, dormir", f: function () { F.terminarDia(); } }, { t: "Todavía no", f: vol }]); } },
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
    var n = F.elegirMusica("contemplativa", escena) || "contemplativa";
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
    var q = s(); if (!q || q.fase === "fin" || F.enCont || F.cerrando || Mu.modo || Mu.cargando || Y.modal || !Mu.E) return;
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
    return q.fase === "acto2" && q.bloque >= 3 && q.bloque < 7 && !q.hoy.salida;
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
        D.alCerrar = function () { D.alCerrar = prev; if (prev) prev(); F.tick(1); };
      });
    }
    Mu.fundido(true, 500, function () {
      Mu.rotulo("En el camión…", 1100, true, function () {
        if (!tono || !Y.Cont) return cerrar();           // día neutro: no se dispara nada
        F.musicaCont("trayecto");
        // la escena entra desde el negro y sale al negro (sin destello del mundo entre medias)
        Y.Cont.mostrar("trayecto", function () { F.musicaMundo(true); Est.logro("pausa"); cerrar(); }, true);
      });
    });
  };

  F.recuperar = function (n, despues) {
    var q = s();
    q.estamina = clamp(q.estamina + n, 0, NUM.estMax); F.refrescar();
    Au.sfx("bateria_sube");
    if (despues) despues();
    // el texto cierra y entonces pasa el tiempo
    var prev = D.alCerrar;
    D.alCerrar = function () { D.alCerrar = prev; if (prev) prev(); F.tick(1); };
  };

  // Una escena contemplativa solo se abre en su momento: cuando para ese lugar toca una de las canciones especiales
  // (Duet, Sunset of Seven Suns, It's Raining Somewhere Else, según musica_config.js) y solo una vez al día. Así no se «farmea» energía.
  F.contDisponible = function (ev) {
    var q = s(); if (!q || q.fase !== "acto2" || !q.hoy || q.hoy.contVisto) return false;
    return !!ESPECIALES[F.elegirMusica("contemplativa", ev.escena)];
  };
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
    F.audioAmbiente();
    if (Mu.seguidor === "iker_sigue" && Mu.lugar(nombre) === "escuela") {
      Mu.quitarNpc("iker_sigue"); Mu.dejarDeSeguir();
      F.decirBreve("Iker", ["Bueno, te veo en el salón. Voy por un jugo."]);
    }
    // moverse entre salas de un mismo lugar (cuarto, pasillo, cocina) no gasta tiempo; cambiar de lugar sí
    // (cambiar de lugar ya no gasta tiempo: el tiempo pasa al cumplir los pendientes del día y al hablar, descansar o salir con amigos)
  };
})();
