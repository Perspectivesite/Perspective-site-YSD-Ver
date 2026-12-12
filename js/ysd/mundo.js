// «¿Y si se descubre todo?»: el mundo en 2D (640x360), al estilo Undertale / Deltarune.
// El mundo son SALAS. Cada sala es una imagen pintada (assets/ysd/salas/<id>.png, y <id>_sobre.png para lo que va encima del personaje)
// con su propio tamaño; se carga entera al entrar y se libera al irse. Si una sala aún no tiene imagen, se dibuja con tiles (boceto).
// La colisión sale de una máscara pintada (<id>_col.png, convertida a rejilla de 8 px por tools/salas_a_js.py) o, sin ella, de los tiles.
// Los puntos del guion (anclas), puertas, eventos y NPC se colocan en tiles de 32 px (admiten decimales) dentro de cada sala.
// Caminar, cámara, NPC, zonas que disparan escenas, marcador de objetivo, tintes por hora/clima/ruta y los modos que toman el lienzo.
(function () {
  "use strict";
  var Y = window.YSD = window.YSD || {}, D = window.YSD_DATOS, Mu = Y.Mundo = {};
  var T = 32, W = 640, H = 360, VEL = 96, CORRER = 1.7;
  var VW = W, VH = H;            // lo que se ve del mundo (W/zoom x H/zoom). La cámara sigue al personaje dentro de ese marco.
  // Zoom de la cámara: 1 = se ve mucho, 2 = muy cerca. Se elige en Opciones (Est.cfg.zoom); salas con M.zoom propio lo ignoran.
  function zoom() { var z = M && M.zoom || (Y.Est && Y.Est.cfg && Y.Est.cfg.zoom); return z >= 1 && z <= 2 ? z : 1.5; }
  // Como Undertale: una sala que casi cabe en pantalla se muestra entera y quieta (se aleja un poco, hasta 20%); las grandes siguen al personaje.
  function marco() {
    var z = zoom(), fit = PW && PH ? Math.min(W / PW, H / PH) : 0;
    if (!(M && M.zoom) && fit >= 1 && fit < z && fit >= z * 0.8) z = fit;
    z *= 1 + 0.14 * auraK().barras;
    VW = W / z; VH = H / z; return z;
  }
  var DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]];            // abajo, izquierda, derecha, arriba
  var PASOS = [0, 1, 2, 1];
  var SOLIDOS = {};
  D.solidos.forEach(function (i) { SOLIDOS[i] = 1; });
  Mu.T = T; Mu.W = W; Mu.H = H;

  var E = Mu.E = { mapa: null, x: 0, y: 0, dir: 0, t: 0, mov: false, fade: 0, trans: false, rot: null, paso: 0, resp: 0 };
  var M = null, teclas = {};
  var PW = 0, PH = 0;            // tamaño de la sala actual en píxeles
  var SALAS = window.YSD_SALAS || {};   // salas con arte pintado (lo escribe tools/salas_a_js.py)
  var imgs = {}, tokenCarga = 0, esperando = [];
  Mu.cargando = false;

  // Ajustes de colocación hechos con el editor (js/ysd/ajustes.js): puntos del guion, puertas, eventos e inicio de cada sala.
  Mu.aplicarAjustes = function (aj) {
    Object.keys(aj || {}).forEach(function (id) {
      var m = D.mapas[id], a = aj[id]; if (!m) return;
      if (a.anclas) Object.keys(a.anclas).forEach(function (k) { m.anclas[k] = a.anclas[k]; });
      ["puertas", "eventos"].forEach(function (k) { if (a[k]) m[k] = a[k]; });
      if (a.inicio) m.inicio = a.inicio;
    });
  };
  Mu.aplicarAjustes(window.YSD_AJUSTES);
  Mu.bloq = 0;                 // mientras sea > 0 no se camina ni se interactúa (diálogo, menú, escena)
  Mu.npcs = []; Mu.zonas = []; Mu.objetivo = null; Mu.modo = null;

  // Globos de emoción sobre la cabeza (!, ?, enojo…). assets/ysd/ysd_emotes.png: 2 cuadros de 24x24 por emote, un emote por fila, en este orden.
  var EMOTES = ["exclamacion", "interrogacion", "enojo", "gota", "idea", "puntos", "corazon", "zzz", "musica", "brillo"];
  Mu.EMOTES = EMOTES; Mu.emotes = [];
  // quien: "mc" o el id de un personaje de la sala. Solo se muestran si el jugador no los apagó en Opciones y la carga no es alta
  // (son para escenas ligeras: el guion además los limita a esas escenas, ver tools/guion_a_js.py).
  Mu.emote = function (quien, tipo, ms) {
    var i = EMOTES.indexOf(tipo), q = Y.s, cfg = Y.Est && Y.Est.cfg;
    if (i < 0 || (cfg && cfg.emotes === false) || (q && q.carga >= 7)) return false;
    Mu.emotes = Mu.emotes.filter(function (e) { return e.quien !== quien; });
    Mu.emotes.push({ quien: quien, i: i, t0: performance.now(), ms: ms || 1600 });
    return true;
  };
  Mu.amb = { hora: "manana", clima: "soleado", ruta: 0, estamina: 6, carga: 0, exterior: false };
  Mu.mapa = function () { return M; };
  Mu.tam = function () { return { w: PW, h: PH }; };
  Mu.teclas = teclas;

  var J = null, canvas = null;
  Mu.init = function (juego, lienzo) { J = juego; canvas = lienzo; conectar(); };

  /* ---------- Salas ---------- */
  // Los «lugares» (casa, escuela, camino, patio) agrupan salas. El guion habla de lugar + punto; aquí se resuelve a la sala que lo tiene.
  Mu.sala = function (mapa, anc) {
    if (D.mapas[mapa]) return mapa;
    var L = D.lugares[mapa] || [], i;
    if (anc) for (i = 0; i < L.length; i++) if (D.mapas[L[i]].anclas[anc]) return L[i];
    return L[0];
  };
  Mu.lugar = function (sala) { var m = D.mapas[Mu.sala(sala || E.mapa)]; return m ? m.lugar : null; };

  function arte(id) { var S = SALAS[id]; return S && (S.fondo || S.detalle || S.sobre || S.col) ? S : null; }  // fondo = sala pintada entera; detalle/sobre = capas pintadas sobre el boceto de tiles
  function url(id, suf) { return J.base + "salas/" + id + suf + ".png"; }
  function pedir(id) {              // carga (una sola vez) las imágenes de una sala; nunca rechaza
    var S = arte(id); if (!S) return Promise.resolve();
    if (imgs[id]) return imgs[id].p;
    var o = imgs[id] = { fondo: null, detalle: null, sobre: null };
    function una(suf) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = url(id, suf); }); }
    o.p = Promise.all([S.fondo ? una("") : null, S.detalle ? una("_detalle") : null, S.sobre ? una("_sobre") : null]).then(function (r) { o.fondo = r[0]; o.detalle = r[1]; o.sobre = r[2]; });
    return o.p;
  }
  // Tras entrar: precarga las salas a las que dan las puertas y suelta las demás (una sala a la vez en memoria, más sus vecinas).
  function vecinas(id) {
    var v = {}; (D.mapas[id].puertas || []).forEach(function (p) { v[p.a] = 1; }); v[id] = 1;
    Object.keys(v).forEach(pedir);
    Object.keys(imgs).forEach(function (k) { if (!v[k]) delete imgs[k]; });
  }
  function pintarImagen(ctx, im, cam) {
    if (!im) return;
    var sx = Math.max(0, cam.x), dx = cam.x < 0 ? -cam.x : 0, sy = Math.max(0, cam.y), dy = cam.y < 0 ? -cam.y : 0;
    var w = Math.min(im.width - sx, Math.ceil(VW) + 1 - dx), h = Math.min(im.height - sy, Math.ceil(VH) + 1 - dy);
    if (w > 0 && h > 0) ctx.drawImage(im, sx, sy, w, h, dx, dy, w, h);
  }
  function fondoListo() { var o = imgs[E.mapa]; return !!(o && o.fondo); }
  Mu.cuandoListo = function (cb) { if (!Mu.cargando) cb(); else esperando.push(cb); };

  Mu._reiniciarLluvia = function () { lluviaMundo = null; };
  Mu.cargarMapa = function (nombre, tx, ty, dir) {
    nombre = Mu.sala(nombre);
    M = D.mapas[nombre]; E.mapa = nombre;
    E.x = tx * T + T / 2; E.y = (ty + 1) * T; E.dir = dir == null ? 0 : dir; E.t = 0;
    var S = arte(nombre);
    PW = S && S.fondo && S.w ? S.w : M.w * T; PH = S && S.fondo && S.h ? S.h : M.h * T;
    Mu.amb.exterior = M.lugar === "camino" || M.lugar === "patio";
    Mu.zonas.forEach(function (z) { z.dentro = false; });
    var tok = ++tokenCarga;
    Mu.cargando = !!S;
    pedir(nombre).then(function () {
      if (tok !== tokenCarga) return;
      Mu.cargando = false; vecinas(nombre);
      var cbs = esperando; esperando = []; cbs.forEach(function (f) { f(); });
    });
  };

  Mu.anc = function (mapa, nombre) { var sala = Mu.sala(mapa, nombre), a = D.mapas[sala].anclas[nombre]; return { x: a[0], y: a[1], mapa: sala }; };
  Mu.irAAncla = function (mapa, nombre, dir) { var p = Mu.anc(mapa, nombre); Mu.teletransportar(p.mapa, p.x, p.y, dir == null ? 0 : dir); };

  Mu.fundido = function (alNegro, ms, cb) {
    var d0 = E.fade, d1 = alNegro ? 1 : 0;
    J.tween(Motor.reducirMovimiento ? 1 : ms, function (p) { E.fade = d0 + (d1 - d0) * p; }, function () { E.fade = d1; if (cb) cb(); });
  };

  Mu.ir = function (nombre, tx, ty, dir, cb) {
    if (E.trans) return;
    var previo = E.mapa;
    E.trans = true;     // las teclas (o el joystick) que traías se conservan: si venías corriendo, sigues corriendo en la otra sala
    Y.Audio.sfx("puerta");
    Mu.fundido(true, 180, function () {
      Mu.cargarMapa(nombre, tx, ty, dir);
      if (Y.sr) Y.sr.textContent = "Lugar: " + M.nombre;
      Mu.cuandoListo(function () {      // el fundido a negro se queda hasta que la sala termina de cargar
        Mu.fundido(false, 180, function () { E.trans = false; if (Mu.enMapa) Mu.enMapa(nombre, previo); if (cb) cb(); });
      });
    });
  };

  Mu.teletransportar = function (nombre, tx, ty, dir) { Mu.cargarMapa(nombre, tx, ty, dir); if (Mu.enMapa) Mu.enMapa(nombre, null); };

  // Colisión en tiles (boceto) y en píxeles (máscara pintada de 8 px por celda).
  function solido(tx, ty) {
    var S = arte(E.mapa);
    if (S && S.col) return solidoPx(tx * T + T / 2, ty * T + T / 2);
    if (tx < 0 || ty < 0 || tx >= M.w || ty >= M.h) return true;
    return !!(SOLIDOS[M.suelo[ty][tx]] || SOLIDOS[M.deco[ty][tx]]);
  }
  function solidoPx(px, py) {
    if (px < 0 || py < 0 || px >= PW || py >= PH) return true;
    var S = arte(E.mapa);
    if (S && S.col) { var f = S.col[py >> 3]; return !f || f.charAt(px >> 3) === "1"; }
    return solido(Math.floor(px / T), Math.floor(py / T));
  }
  Mu.solido = solido; Mu.solidoPx = solidoPx;

  function npcsAqui() { return Mu.npcs.filter(function (n) { return n.mapa === E.mapa && !n.oculto; }); }
  Mu.npcsAqui = npcsAqui;

  function chocaNpc(x, y, n) {
    var w = n.tipo === "grupo" ? 1.6 : 1, ox = n.tipo === "grupo" ? -0.3 : 0;
    return x + 9 > (n.x + ox) * T + 4 && x - 9 < (n.x + ox + w) * T - 4 && y > n.y * T + 10 && y - 12 < (n.y + 1) * T;
  }
  // Los pies del personaje son un rectángulo de 18x12 centrado en (x, y). y es el borde inferior.
  function libre(x, y) {
    var S = arte(E.mapa), i, j;
    if (S && S.col) {      // máscara pintada: se prueban puntos del rectángulo de los pies, a menos de 8 px entre sí
      var xs = [x - 9, x - 3, x + 3, x + 8], ys = [y - 12, y - 6, y - 1];
      for (i = 0; i < xs.length; i++) for (j = 0; j < ys.length; j++) if (solidoPx(Math.floor(xs[i]), Math.floor(ys[j]))) return false;
    } else {
      var tx0 = Math.floor((x - 9) / T), tx1 = Math.floor((x + 8) / T), ty0 = Math.floor((y - 12) / T), ty1 = Math.floor((y - 1) / T);
      for (var ty = ty0; ty <= ty1; ty++) for (var tx = tx0; tx <= tx1; tx++) if (solido(tx, ty)) return false;
    }
    return !npcsAqui().some(function (n) { return n.col !== false && chocaNpc(x, y, n); });
  }
  function dentro(r, px, py) { return px >= r.x * T && px < (r.x + r.w) * T && py >= r.y * T && py < (r.y + r.h) * T; }

  /* ---------- NPC ---------- */
  // def: {id, mapa, anc:[nombre] | x,y, sprite, tipo: "2f" | "walk" | "grupo", quien, texto, col}
  Mu.ponerNpc = function (def) {
    Mu.quitarNpc(def.id);
    var p = def.anc ? Mu.anc(def.mapa, def.anc) : { x: def.x, y: def.y, mapa: Mu.sala(def.mapa) };
    var n = Object.assign({ tipo: "2f", dir: 0, quien: "", texto: [], x: p.x, y: p.y, anim: 0 }, def, { x: p.x, y: p.y, mapa: p.mapa });
    Mu.npcs.push(n);
    return n;
  };
  Mu.quitarNpc = function (id) { Mu.npcs = Mu.npcs.filter(function (n) { return n.id !== id; }); };
  Mu.npc = function (id) { return Mu.npcs.filter(function (n) { return n.id === id; })[0] || null; };
  Mu.limpiarNpcs = function () { Mu.npcs = []; };
  Mu.mover = function (id, tx, ty, ms, cb) {
    var n = Mu.npc(id); if (!n) { if (cb) cb(); return; }
    var dx = tx - n.x, dy = ty - n.y;
    n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
    n.mv = { x0: n.x, y0: n.y, x1: tx, y1: ty, t: 0, dur: Motor.reducirMovimiento ? 1 : ms, cb: cb };
  };

  /* ---------- Zonas que disparan escenas ---------- */
  // Rectángulo en tiles alrededor de un ancla del mapa. r = radio horizontal; el vertical es 1.
  Mu.zona = function (id, mapa, anc, r, fn, una) {
    var p = Mu.anc(mapa, anc);
    Mu.zonas = Mu.zonas.filter(function (z) { return z.id !== id; });
    Mu.zonas.push({ id: id, mapa: p.mapa, x: p.x - r, y: p.y - 1, w: 2 * r + 1, h: 3, fn: fn, una: una !== false, dentro: false });
  };
  Mu.quitarZona = function (id) { Mu.zonas = Mu.zonas.filter(function (z) { return z.id !== id; }); };
  Mu.limpiarZonas = function () { Mu.zonas = []; };

  /* ---------- Objetivo ---------- */
  // Mu.objetivo = {mapa (lugar o sala), anc, texto}. Si estás en la sala, un marcador flota sobre el ancla; si no, uno señala la puerta correcta.
  function puertaHacia(desde, hasta) {
    if (desde === hasta || !D.mapas[hasta]) return null;
    var prev = {}, cola = [desde], i, p;
    prev[desde] = null;
    while (cola.length) {
      var m = cola.shift();
      var ps = D.mapas[m].puertas;
      for (i = 0; i < ps.length; i++) {
        p = ps[i];
        if (!(p.a in prev)) { prev[p.a] = { de: m, p: p }; cola.push(p.a); }
      }
    }
    if (!(hasta in prev)) return null;
    var cur = hasta, paso = null;
    while (prev[cur]) { paso = prev[cur]; cur = paso.de; }
    return paso ? paso.p : null;
  }
  Mu.puertaHacia = puertaHacia;

  function marcador(ctx, px, py, cam, color) {
    var b = Motor.reducirMovimiento ? 0 : Math.round(Math.sin(J.t / 260) * 3);
    var x = Math.round(px - cam.x), y = Math.round(py - cam.y + b);
    ctx.fillStyle = "#0b0f1a"; ctx.beginPath(); ctx.moveTo(x - 8, y - 2); ctx.lineTo(x + 8, y - 2); ctx.lineTo(x, y + 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = color || "#f0cf7a"; ctx.beginPath(); ctx.moveTo(x - 5, y - 1); ctx.lineTo(x + 5, y - 1); ctx.lineTo(x, y + 6); ctx.closePath(); ctx.fill();
  }

  /* ---------- Conversación mínima de interacción (la usa el flujo) ---------- */
  function objetivoDelante() {
    var d = DIRS[E.dir], px = E.x + d[0] * 20, py = E.y - 10 + d[1] * 20, hit = null;
    (Mu.brillos || []).forEach(function (b) { if (b.mapa === E.mapa && dentro(b, px, py)) hit = { brillo: b }; });
    if (hit) return hit;
    npcsAqui().forEach(function (n) { if (dentro({ x: n.x, y: n.y, w: n.tipo === "grupo" ? 2 : 1, h: 1 }, px, py)) hit = { npc: n }; });
    if (!hit) (M.eventos || []).forEach(function (ev) { if (dentro(ev, px, py)) hit = { ev: ev }; });
    if (!hit && Y.INSPEC) {          // objetos del ambiente (maceta, sillón…): un comentario por tile, según el id
      var tx = Math.floor(px / T), ty = Math.floor(py / T);
      if (tx >= 0 && ty >= 0 && tx < M.w && ty < M.h) {
        var id = Y.INSPEC[M.deco[ty][tx]] ? M.deco[ty][tx] : Y.INSPEC[M.suelo[ty][tx]] ? M.suelo[ty][tx] : 0;
        if (id) hit = { obj: { id: id, tx: tx, ty: ty, sala: E.mapa } };
      }
    }
    return hit;
  }
  Mu.interactuar = function () {
    var hit = objetivoDelante();
    if (!hit) return;
    if (hit.brillo && Y.alBrillo) return Y.alBrillo(hit.brillo);
    if (hit.npc && Y.alNpc) Y.alNpc(hit.npc);
    else if (hit.ev && Y.alEvento) Y.alEvento(hit.ev);
    else if (hit.obj && Y.alObjeto) Y.alObjeto(hit.obj);
  };

  /* ---------- Entrada ---------- */
  var MAPA_TECLAS = { ArrowLeft: "i", a: "i", A: "i", ArrowRight: "d", d: "d", D: "d", ArrowUp: "u", w: "u", W: "u", ArrowDown: "b", s: "b", S: "b", x: "s", X: "s" };   // X para correr
  function libreEntrada() { return !Mu.bloq && !E.trans && !Mu.modo && !Y.modal && !Mu.cargando; }

  function conectar() {
    canvas.addEventListener("keydown", alTeclear);
    // Si el foco se quedó fuera del lienzo (en un botón del panel o en la página), las teclas igual llegan al juego:
    // así para salir de una escena contemplativa o seguir caminando no hay que agarrar el mouse y hacer clic.
    document.addEventListener("keydown", function (ev) {
      var tg = ev.target || {};
      if (tg === canvas || ev.defaultPrevented || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName || "") || !canvas.offsetParent) return;
      if (Mu.modo && Mu.modo.tecla) { alTeclear(ev); canvas.focus({ preventScroll: true }); return; }
      if ((tg === document.body || tg === document.documentElement) && libreEntrada() && Mu.E.mapa) { alTeclear(ev); if (ev.defaultPrevented) canvas.focus({ preventScroll: true }); }
    });
    document.addEventListener("keyup", function (ev) { if (ev.target !== canvas) { var k = MAPA_TECLAS[ev.key]; if (k) teclas[k] = false; } });
    function alTeclear(ev) {
      if (Mu.modo && Mu.modo.tecla) { if (Mu.modo.tecla(ev)) ev.preventDefault(); return; }
      if (!libreEntrada()) return;
      Y.Son.iniciar();
      var k = MAPA_TECLAS[ev.key];
      if (k) { teclas[k] = true; ev.preventDefault(); }
      else if (ev.key === "z" || ev.key === "Z" || ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); if (!ev.repeat) Mu.interactuar(); }
      else if ((ev.key === "Escape" || ev.key === "m" || ev.key === "M") && Y.abrirMenu) { ev.preventDefault(); ev.stopPropagation(); Y.abrirMenu(); }
      else if ((ev.key === "c" || ev.key === "C") && Y.Celular && Y.s && Y.s.fase === "acto2") { ev.preventDefault(); ev.stopPropagation(); Y.Celular.abrir(); }
    }
    canvas.addEventListener("keyup", function (ev) { if (Mu.modo && Mu.modo.arriba) Mu.modo.arriba(ev); var k = MAPA_TECLAS[ev.key]; if (k) teclas[k] = false; });
    canvas.addEventListener("blur", function () { Object.keys(teclas).forEach(function (k) { teclas[k] = false; }); });
    var toquesReloj = [];
    canvas.addEventListener("click", function (ev) {
      Y.Son.iniciar(); canvas.focus({ preventScroll: true }); if (Mu.modo && Mu.modo.clic) return Mu.modo.clic();
      // 5 toques seguidos en la esquina del reloj abren el menú de trucos (para celular, donde no se pueden escribir)
      var r = canvas.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * H / r.height, t = performance.now();
      if (x > 180 || y > 46) return;
      toquesReloj = toquesReloj.filter(function (k) { return t - k < 2500; }); toquesReloj.push(t);
      if (toquesReloj.length >= 5 && Mu.alTrucos) { toquesReloj = []; Mu.alTrucos(); }
    });
    canvas.addEventListener("pointerdown", function (ev) { if (Mu.modo && Mu.modo.puntero) Mu.modo.puntero(ev, canvas); });
  }
  // Para el joystick táctil: pulsa o suelta una dirección ("i","d","u","b","s") o la acción ("z").
  Mu.pulsar = function (k, on) {
    if (k === "z") { if (on) { if (Mu.modo && Mu.modo.tecla) Mu.modo.tecla({ key: "z", preventDefault: function () {} }); else if (libreEntrada()) Mu.interactuar(); } return; }
    teclas[k] = on;
  };

  /* ---------- Bucle ---------- */
  var tPaso = 0;
  Mu.velocidad = function () { var e = Mu.amb.estamina; return (e <= 1 ? 0.6 : e <= 3 ? 0.8 : 1) * (Mu.amb.carga >= 8 ? 0.85 : 1) * (Mu.sueno ? Mu.sueno.vel || 0.7 : 1); };

  function moverNpcs(dt) {
    Mu.npcs.forEach(function (n) {
      if (n.mv) {
        n.mv.t += dt; var p = Math.min(1, n.mv.t / n.mv.dur);
        n.x = n.mv.x0 + (n.mv.x1 - n.mv.x0) * p; n.y = n.mv.y0 + (n.mv.y1 - n.mv.y0) * p; n.anim += dt;
        if (p >= 1) { var cb = n.mv.cb; n.mv = null; n.anim = 0; if (cb) cb(); }
      } else if (n.patrulla && n.mapa === E.mapa && !Mu.bloq) {
        var a = n.patrulla, dest = a.hacia ? a.b : a.a, dx = dest[0] - n.x, dy = dest[1] - n.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 0.06) { a.hacia = !a.hacia; n.anim = 0; return; }
        var v = (a.vel || 1.1) * dt / 1000, nx = n.x + dx / d * v, ny = n.y + dy / d * v;
        var pxp = E.x, pyp = E.y;
        var choca = pxp + 9 > nx * T + 2 && pxp - 9 < (nx + 1) * T - 2 && pyp > ny * T + 6 && pyp - 12 < (ny + 1) * T;
        if (!choca) { n.x = nx; n.y = ny; n.anim += dt; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
      }
    });
  }

  function zonas() {
    var px = E.x, py = E.y - 4;
    (M.puertas || []).forEach(function (p) { if (dentro(p, px, py) && !E.trans) { if (Mu.alPuerta) Mu.alPuerta(p); else Mu.ir(p.a, p.tx, p.ty, p.dir); } });
    // una sola zona por cuadro (dos diálogos a la vez dejaban el juego trabado); el evento va antes que el pendiente
    var orden = Mu.zonas.slice().sort(function (a, b) { return (b.id === "evento") - (a.id === "evento"); }), disparo = null;
    orden.forEach(function (z) {
      if (z.mapa !== E.mapa) return;
      var d = dentro(z, px, py);
      if (d && !z.dentro && !disparo) { z.dentro = true; disparo = z; }
      else if (!d) z.dentro = false;
    });
    if (disparo) { if (disparo.una) Mu.quitarZona(disparo.id); disparo.fn(disparo); }
  }

  var PISOS = { 2: "baldosa", 29: "baldosa", 36: "baldosa", 42: "baldosa", 19: "pasto", 20: "calle", 25: "calle", 26: "calle" };   // el resto (madera, alfombra) usa el paso normal
  function sonidoPaso() {
    var tx = Math.floor(E.x / 32), ty = Math.floor((E.y - 4) / 32), f = M.suelo[ty] && M.suelo[ty][tx];
    return "paso" + (PISOS[f] ? "_" + PISOS[f] : "");
  }

  function actualizar(dt) {
    if (Mu.modo) { if (Mu.modo.actualizar) Mu.modo.actualizar(dt); return; }
    if (!M) return;
    moverNpcs(dt);
    moverSeguidor(dt);
    if (E.aura && E.aura.modo === "on" && !Mu.lugarAura()) Mu.terminarAura();     // te alejaste de la ventana
    if (Mu.bloq || E.trans || Y.modal || Mu.cargando) { E.mov = false; return; }
    var vx = (teclas.d ? 1 : 0) - (teclas.i ? 1 : 0), vy = (teclas.b ? 1 : 0) - (teclas.u ? 1 : 0);
    E.mov = !!(vx || vy);
    if (!E.mov) { E.t = 0; zonas(); return; }
    if (vx) E.dir = vx < 0 ? 1 : 2; else E.dir = vy < 0 ? 3 : 0;
    var v = VEL * Mu.velocidad() * (teclas.s ? CORRER : 1) * dt / 1000 / ((vx && vy) ? 1.414 : 1);
    if (vx && libre(E.x + vx * v, E.y)) E.x += vx * v;
    if (vy && libre(E.x, E.y + vy * v)) E.y += vy * v;
    E.t += dt; tPaso += dt;
    if (tPaso > 330) { tPaso = 0; Y.Audio.sfx(sonidoPaso()); }
    zonas();
  }

  /* ---------- Acompañante (como en Deltarune: camina detrás de ti) ---------- */
  var rastro = [];
  Mu.seguidor = null;
  var DETRAS = [[0, -1], [1, 0], [-1, 0], [0, 1]];        // por E.dir (abajo, izq, der, arriba): dónde queda «detrás»
  Mu.seguir = function (id, cb) {
    var n = Mu.npc(id); Mu.seguidor = null; rastro = [];
    if (!n) { if (cb) cb(); return; }
    var d = DETRAS[E.dir] || [0, -1], tx = (E.x - 16) / T + d[0] * 0.9, ty = E.y / T - 1 + d[1] * 0.9;
    var dist = Math.abs(tx - n.x) + Math.abs(ty - n.y);
    if (dist < 0.2) { Mu.seguidor = id; if (cb) cb(); return; }
    Mu.bloq++; E.mov = false;
    Mu.mover(id, tx, ty, Math.min(1400, 260 + dist * 320), function () {
      n.dir = E.dir; Mu.seguidor = id; Mu.bloq = Math.max(0, Mu.bloq - 1);
      rastro = [[E.x - d[0] * 30, E.y - d[1] * 30, E.dir]];
      if (cb) cb();
    });
  };
  Mu.dejarDeSeguir = function () { Mu.seguidor = null; rastro = []; };
  function moverSeguidor(dt) {
    var n = Mu.seguidor && Mu.npc(Mu.seguidor); if (!n) return;
    if (n.mapa !== E.mapa) {                        // cambió de sala: entra contigo por la puerta, un paso detrás
      var dd = DETRAS[E.dir] || [0, -1];
      n.mapa = E.mapa; rastro = []; n.x = (E.x - 16) / T + dd[0] * 0.9; n.y = E.y / T - 1 + dd[1] * 0.9; n.dir = E.dir;
    }
    var u = rastro[rastro.length - 1];
    if (E.mov && (!u || Math.abs(u[0] - E.x) + Math.abs(u[1] - E.y) >= 2)) rastro.push([E.x, E.y, E.dir]);
    if (rastro.length > 80) rastro.shift();
    var acum = 0, i = rastro.length - 1, objetivo = null;
    for (; i > 0; i--) { acum += Math.abs(rastro[i][0] - rastro[i - 1][0]) + Math.abs(rastro[i][1] - rastro[i - 1][1]); if (acum >= 34) { objetivo = rastro[i - 1]; break; } }
    n.andando = false;
    if (objetivo) {
      var nx = (objetivo[0] - 16) / T, ny = objetivo[1] / T - 1;
      n.andando = Math.abs(nx - n.x) + Math.abs(ny - n.y) > 0.01;
      n.x = nx; n.y = ny; n.dir = objetivo[2];
      rastro.splice(0, i - 1);
    }
    if (n.andando) n.anim = (n.anim || 0) + dt;
  }
  // Lugares para quedarte mirando (escenas contemplativas): un destello que flota encima y, de cerca, «Z · Quedarte mirando».
  // Si ya lo miraste hoy, el destello se ve apagado.
  // Recuerdos: brillo dorado que flota sobre el objeto, con «Z · Recordar» cuando estás cerca.
  Mu.brillos = [];
  function brillosRecuerdo(ctx, cam) {
    var t = Motor.reducirMovimiento ? 0 : J.t;
    Mu.brillos.forEach(function (b) {
      if (b.mapa !== E.mapa) return;
      var cx = Math.round((b.x + 0.5) * T - cam.x), cy = Math.round(b.y * T + 10 - cam.y + Math.sin(t / 450) * 3), r = 4 + Math.sin(t / 260);
      ctx.save(); ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t / 300); ctx.fillStyle = "#ffd98a";
      ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.8); ctx.lineTo(cx + r * 0.45, cy - r * 0.45); ctx.lineTo(cx + r * 1.8, cy); ctx.lineTo(cx + r * 0.45, cy + r * 0.45);
      ctx.lineTo(cx, cy + r * 1.8); ctx.lineTo(cx - r * 0.45, cy + r * 0.45); ctx.lineTo(cx - r * 1.8, cy); ctx.lineTo(cx - r * 0.45, cy - r * 0.45); ctx.closePath(); ctx.fill();
      var dx = E.x - (b.x + 0.5) * T, dy = E.y - (b.y + 1) * T;
      if (Math.abs(dx) < 48 && Math.abs(dy) < 60) {
        ctx.globalAlpha = 1; ctx.font = "bold 9px 'Open Sans', sans-serif"; ctx.textAlign = "center";
        var w = ctx.measureText("Z · Recordar").width + 10;
        ctx.fillStyle = "rgba(11,15,26,.8)"; ctx.fillRect(cx - w / 2, cy - 30, w, 14);
        ctx.fillStyle = "#ffe9b8"; ctx.fillText("Z · Recordar", cx, cy - 20);
      }
      ctx.restore();
    });
  }
  // Sueño: todo más oscuro y morado, viñeta que late con el corazón y grano, como una pesadilla.
  Mu.dibujarSueno = function (ctx, cam) {
    var S = Mu.sueno, t = Motor.reducirMovimiento ? 0 : performance.now() - S.t0, lat = Math.pow(Math.max(0, Math.sin(t / 1300 * Math.PI * 2)), 8), i;
    ctx.save();
    ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = S.duro ? "#b07a92" : "#9a8ab8"; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    var g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.85);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(" + (S.duro ? "40,0,10," : "5,0,20,") + (0.5 + 0.2 * lat).toFixed(2) + ")");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!Motor.reducirMovimiento) for (i = 0; i < 70; i++) { ctx.fillStyle = "rgba(255,255,255," + (Math.random() * 0.08).toFixed(3) + ")"; ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1); }
    ctx.restore();
  };
  // Destello blanco (al tocar un recuerdo): sube a blanco y baja; cb a la mitad.
  Mu.destello = function (cb) { E.flash = { t0: performance.now(), cb: cb, hecho: false }; };
  // Pensamientos intrusos: texto que aparece junto a MC, se queda un momento y se desvanece.
  Mu.pensar = function (texto) { E.pens = { texto: texto, t0: performance.now(), dx: (Math.random() - 0.5) * 60 }; };
  function pensamiento(ctx, cam) {
    var P = E.pens; if (!P) return;
    var tr = performance.now() - P.t0, dur = 4200; if (tr > dur) { E.pens = null; return; }
    var a = tr < 600 ? tr / 600 : tr > dur - 900 ? (dur - tr) / 900 : 1, z = cam.z;
    var x = (E.x - cam.x) * z + P.dx, y = (E.y - 48 - cam.y) * z - tr / 120;
    ctx.save(); ctx.globalAlpha = a * 0.9; ctx.font = "italic 13px 'Open Sans', sans-serif"; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillText(P.texto, x + 1, y + 1);
    ctx.fillStyle = Mu.sueno ? "#ff9a9a" : "#e6e6f0"; ctx.fillText(P.texto, x, y);
    ctx.restore();
  }
  function destello(ctx) {
    var F = E.flash; if (!F) return;
    var p = (performance.now() - F.t0) / 900;
    if (p >= 0.5 && !F.hecho) { F.hecho = true; if (F.cb) F.cb(); }
    if (p >= 1) { E.flash = null; return; }
    ctx.fillStyle = "rgba(255,250,235," + (p < 0.5 ? p * 2 : (1 - p) * 2).toFixed(3) + ")"; ctx.fillRect(0, 0, W, H);
  }

  function lugaresContemplar(ctx, cam) {
    var q = Y.s, t = Motor.reducirMovimiento ? 0 : J.t;
    (M.eventos || []).forEach(function (ev) {
      if (ev.tipo !== "contemplar" || !(Mu.contDisponible && Mu.contDisponible(ev))) return;
      var visto = q && q.hoy && q.hoy.desc && q.hoy.desc[ev.x + "_" + ev.y];
      var cx = Math.round((ev.x + (ev.w || 1) / 2) * T - cam.x), cy = Math.round(ev.y * T - 14 - cam.y + Math.sin(t / 400) * 3);
      var a = visto ? 0.35 : 0.65 + 0.35 * Math.sin(t / 300), r = 5 + (visto ? 0 : Math.sin(t / 300));
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = visto ? "#9aa6c8" : "#dfe9ff";
      ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.8); ctx.lineTo(cx + r * 0.45, cy - r * 0.45); ctx.lineTo(cx + r * 1.8, cy); ctx.lineTo(cx + r * 0.45, cy + r * 0.45);
      ctx.lineTo(cx, cy + r * 1.8); ctx.lineTo(cx - r * 0.45, cy + r * 0.45); ctx.lineTo(cx - r * 1.8, cy); ctx.lineTo(cx - r * 0.45, cy - r * 0.45); ctx.closePath(); ctx.fill();
      var dx = E.x - (ev.x + (ev.w || 1) / 2) * T, dy = E.y - (ev.y + (ev.h || 1)) * T;
      if (!visto && Math.abs(dx) < 48 && Math.abs(dy) < 56) {
        ctx.globalAlpha = 1; ctx.font = "bold 9px 'Open Sans', sans-serif"; ctx.textAlign = "center";
        var txt = "Z · Quedarte mirando", w = ctx.measureText(txt).width + 10;
        ctx.fillStyle = "rgba(11,15,26,.8)"; ctx.fillRect(cx - w / 2, cy - 30, w, 14);
        ctx.fillStyle = "#dfe9ff"; ctx.fillText(txt, cx, cy - 20); ctx.textAlign = "left";
      }
      ctx.restore();
    });
  }

  // Aviso corto arriba a la derecha (p. ej. «Nuevo mensaje»).
  // Avisos en fila (uno tras otro). Esperan a que no haya negro ni rótulo para empezar a contar; sfx suena cuando aparece.
  // grupo: un aviso nuevo del mismo grupo reemplaza a los viejos (p. ej. solo importa el objetivo más reciente).
  Mu.aviso = function (texto, ms, sfx, grupo) {
    E.avisos = E.avisos || [];
    if (grupo) E.avisos = E.avisos.filter(function (a, i) { return a.grupo !== grupo || (i === 0 && a.t0 != null && performance.now() - a.t0 < 900); });
    if (E.avisos.some(function (a) { return a.texto === texto; })) return;
    E.avisos.push({ texto: texto, t0: null, ms: ms || 4000, sfx: sfx, grupo: grupo });
    if (E.avisos.length > 4) E.avisos.splice(1, 1);
  };
  Mu.limpiarAvisos = function () { E.avisos = []; };
  Mu.avisoActual = function () { var a = E.avisos && E.avisos[0]; return a && a.t0 != null ? a.texto : ""; };

  function camara() {
    var mw = PW, mh = PH, z = marco();
    return {
      z: z,
      x: mw <= VW ? -Math.round((VW - mw) / 2) : Math.max(0, Math.min(Math.ceil(mw - VW), Math.round(E.x - VW / 2))),
      y: mh <= VH ? -Math.round((VH - mh) / 2) : Math.max(0, Math.min(Math.ceil(mh - VH), Math.round(E.y - 24 - VH / 2)))
    };
  }
  Mu.camara = function () { return M ? camara() : { x: 0, y: 0, z: 1 }; };

  /* ---------- Dibujo ---------- */
  var TINTE_HORA = { manana: "#ffe6bd", tarde: "#ffffff", noche: "#7f8cc0", atardecer: "#ffb07a" };   // atardecer: solo en los finales
  var TINTE_CLIMA = { soleado: "#ffffff", nublado: "#d3d8e2", lluvia: "#bcc6d8" };
  var TINTE_RUTA = { 0: "#ffffff", 1: "#d3e2ff", 2: "#ffdcc2", 3: "#ffffff", 4: "#e2e2e2" };

  function sprite(n) { return J.sprites[n]; }

  // Cuadro de una hoja de caminar. Hoja nueva (128 de ancho): 4 cuadros x 4 filas (abajo, arriba, derecha, izquierda), sin espejo.
  // Hoja vieja (96 de ancho): 3 cuadros x 3 filas (abajo, lado, arriba), el lado izquierdo es espejo del derecho.
  function cuadroWalk(img, dir, mov, ms) {
    if (img.width >= 128) return { c: mov ? Math.floor(ms) % 4 : 0, f: dir === 0 ? 0 : dir === 3 ? 1 : dir === 2 ? 2 : 3, flip: false };
    return { c: mov ? PASOS[Math.floor(ms) % 4] : 1, f: dir === 0 ? 0 : dir === 3 ? 2 : 1, flip: dir === 1 };
  }

  // Siluetas (sueños): el mismo sprite pero negro, un poco transparente y temblando.
  var siluetas = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  function silueta(img) {
    var c = siluetas && siluetas.get(img); if (c) return c;
    c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    var g = c.getContext("2d"); g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#07040c"; g.fillRect(0, 0, c.width, c.height);
    if (siluetas) siluetas.set(img, c); return c;
  }
  function dibujarNpc(ctx, n, cam) {
    var px = Math.round(n.x * T - cam.x), py = Math.round((n.y + 1) * T - 46 - cam.y);
    var dib = function (img) { var a = [].slice.call(arguments); if (n.sombra) a[0] = silueta(img); ctx.drawImage.apply(ctx, a); };
    if (n.sombra) { ctx.save(); ctx.globalAlpha = 0.82; ctx.translate(Motor.reducirMovimiento ? 0 : Math.round(Math.sin(J.t / 90 + n.x)), 0); }
    if (n.tipo === "walk") {
      var s = sprite("ysd_per_" + n.sprite + "_walk");
      if (s) {
        var q = cuadroWalk(s.img, n.dir, n.mv || n.patrulla && n.anim || n.andando, n.anim / 130);
        if (q.flip) { ctx.save(); ctx.translate(px + 32, py); ctx.scale(-1, 1); dib(s.img, q.c * 32, q.f * 48, 32, 48, 0, 0, 32, 48); ctx.restore(); }
        else dib(s.img, q.c * 32, q.f * 48, 32, 48, px, py, 32, 48);
      }
    } else {
      var nombres = n.tipo === "grupo" ? ["comp_a", "comp_b", "comp_c"] : [n.sprite];
      nombres.forEach(function (nm, k) {
        var s = sprite("ysd_per_" + nm + "_2f"); if (!s) return;
        var f = Motor.reducirMovimiento ? 0 : Math.floor((J.t + k * 300 + (n.anim || 0)) / 700) % 2;
        var dx = n.tipo === "grupo" ? [-10, 14, 38][k] : 0, dy = n.tipo === "grupo" ? [0, 6, 0][k] : 0;
        dib(s.img, f * 32, 0, 32, 48, px + dx, py + dy + (n.mv && !Motor.reducirMovimiento ? -Math.abs(Math.sin(n.anim / 90)) * 2 : 0), 32, 48);
      });
    }
    if (n.sombra) ctx.restore();
  }

  /* ---------- Lluvia con partículas: gotas en dos profundidades, salpicaduras al caer y ráfagas de viento ---------- */
  // o: { ancho, alto, densidad (gotas/s), viento (vx por vy), cae: "suelo" (vista de arriba: cada gota cae un tramo y salpica)
  //      o "lado" (vista de lado: cruza toda la pantalla y salpica en la franja [sueloY0, sueloY1]) }
  Mu.crearLluvia = function (o) {
    var gotas = [], salp = [], acum = 0, tt = 0;
    function nueva(enCualquierY) {
      var cerca = Math.random() < 0.55, vy = (cerca ? 620 : 380) + Math.random() * 120;
      var y0 = o.cae === "suelo" ? (enCualquierY ? Math.random() * o.alto : -20) - 30 : -20 - Math.random() * 40;
      var fin = o.cae === "suelo" ? y0 + 40 + Math.random() * 110 : (o.sueloY0 != null ? o.sueloY0 + Math.random() * (o.sueloY1 - o.sueloY0) : o.alto + 20);
      return { x: Math.random() * (o.ancho + 80) - 40, y: y0, vy: vy, cerca: cerca, fin: fin, largo: cerca ? 9 + Math.random() * 5 : 5 + Math.random() * 3 };
    }
    return {
      paso: function (dt) {
        dt = Math.min(dt, 60); tt += dt;
        var viento = (o.viento || 0.12) * (1 + 0.5 * Math.sin(tt / 2300));
        acum += (o.densidad || 140) * dt / 1000;
        while (acum >= 1) { acum--; gotas.push(nueva(false)); }
        if (!gotas.length) for (var k = 0; k < (o.densidad || 140) * 0.5; k++) gotas.push(nueva(true));
        for (var i = gotas.length - 1; i >= 0; i--) {
          var g = gotas[i]; g.y += g.vy * dt / 1000; g.x -= g.vy * viento * dt / 1000;
          if (g.y >= g.fin) {
            if (g.cerca || Math.random() < 0.4) salp.push({ x: g.x, y: g.fin, t: 0, cerca: g.cerca });
            gotas.splice(i, 1);
          }
        }
        for (var j = salp.length - 1; j >= 0; j--) { salp[j].t += dt; if (salp[j].t > 220) salp.splice(j, 1); }
        this.viento = viento;
      },
      dibujar: function (ctx, ox, oy, alfa) {
        ox = ox || 0; oy = oy || 0; alfa = alfa == null ? 1 : alfa;
        var v = this.viento || 0.12;
        gotas.forEach(function (g) {
          ctx.fillStyle = g.cerca ? "rgba(214,230,255," + (0.7 * alfa).toFixed(2) + ")" : "rgba(186,206,240," + (0.38 * alfa).toFixed(2) + ")";
          var x = Math.round(g.x + ox), y = Math.round(g.y + oy), n = Math.round(g.largo);
          for (var k = 0; k < n; k += 2) ctx.fillRect(x + Math.round(v * k), y - k, 1, 2);      // trazo en píxeles, inclinado por el viento
        });
        salp.forEach(function (sp) {
          var x = Math.round(sp.x + ox), y = Math.round(sp.y + oy), f = sp.t < 70 ? 0 : sp.t < 150 ? 1 : 2, a = (1 - sp.t / 220) * (sp.cerca ? 0.8 : 0.5) * alfa;
          ctx.fillStyle = "rgba(220,234,255," + a.toFixed(2) + ")";
          if (f === 0) ctx.fillRect(x, y - 1, 1, 2);
          else if (f === 1) { ctx.fillRect(x - 2, y - 2, 1, 1); ctx.fillRect(x + 2, y - 2, 1, 1); ctx.fillRect(x - 1, y, 3, 1); }
          else { ctx.fillRect(x - 3, y, 2, 1); ctx.fillRect(x + 2, y, 2, 1); }
        });
      }
    };
  };
  var lluviaMundo = null, tLluvia = 0;
  function lloverMundo(ctx) {
    if (Motor.reducirMovimiento) return llover(ctx);
    if (!lluviaMundo) lluviaMundo = Mu.crearLluvia({ ancho: W, alto: H, densidad: 260, viento: 0.12, cae: "suelo" });
    var ahora = J.t, dt = tLluvia ? ahora - tLluvia : 16; tLluvia = ahora;
    lluviaMundo.paso(dt); lluviaMundo.dibujar(ctx);
  }

  /* ---------- Charcos con reflejo (afuera, cuando llueve), como en Waterfall ---------- */
  var PISO_CHARCO = { 20: 1, 25: 1, 26: 1, 36: 1, 42: 1, 19: 1 };
  function charcosDeSala() {
    var r = [], h;
    for (var y = 1; y < M.h - 1; y++) for (var x = 1; x < M.w - 1; x++) {
      if (solido(x, y) || !PISO_CHARCO[M.suelo[y][x]] || M.deco[y][x]) continue;
      h = Math.sin(x * 12.9898 + y * 78.233 + M.w * 3.1) * 43758.5453; h -= Math.floor(h);
      if (h > 0.11) continue;
      if (r.some(function (c) { return Math.abs(c.tx - x) < 3 && Math.abs(c.ty - y) < 2; })) continue;
      if ((M.puertas || []).some(function (p) { return x >= p.x - 1 && x <= p.x + p.w && y >= p.y - 1 && y <= p.y + p.h; })) continue;
      var k = (h * 1000) % 1;
      r.push({ tx: x, ty: y, cx: x * T + 16 + Math.round((k - 0.5) * 10), cy: y * T + 18, rx: 18 + Math.round(k * 12), ry: 7 + Math.round(k * 3), ondas: [], prox: 0 });
    }
    return r;
  }
  function charcos(ctx, cam, figuras) {
    var a = Mu.amb;
    if (!Mu.ambiente || !a.exterior || a.clima !== "lluvia") return;
    if (!M._charcos) M._charcos = charcosDeSala();
    var t = J.t;
    M._charcos.forEach(function (c) {
      var x = c.cx - cam.x, y = c.cy - cam.y;
      if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) return;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(x, y, c.rx, c.ry, 0, 0, 6.3);
      ctx.fillStyle = a.hora === "noche" ? "rgba(30,40,70,.6)" : "rgba(70,90,120,.5)"; ctx.fill();
      ctx.clip();
      ctx.globalAlpha = 0.5;                                    // reflejo de quien esté parado justo arriba del charco
      figuras.forEach(function (f) {
        if (Math.abs(f.x - c.cx) > c.rx + 12 || f.y < c.cy - c.ry - 26 || f.y > c.cy + c.ry + 2) return;
        var pie = f.y - cam.y - 1;
        ctx.save(); ctx.translate(0, 2 * pie); ctx.scale(1, -1); f.pintar(); ctx.restore();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(220,235,255,.22)";                // brillo del cielo en el agua
      ctx.fillRect(Math.round(x - c.rx + 3), Math.round(y - c.ry + 1), Math.round(c.rx * 0.8), 1);
      if (!Motor.reducirMovimiento) {                           // ondas de las gotas
        if (t > c.prox) { c.ondas.push({ x: (Math.random() - 0.5) * c.rx * 1.4, y: (Math.random() - 0.5) * c.ry, t0: t }); c.prox = t + 250 + Math.random() * 600; }
        c.ondas = c.ondas.filter(function (o) { return t - o.t0 < 700; });
        c.ondas.forEach(function (o) {
          var p = (t - o.t0) / 700;
          ctx.strokeStyle = "rgba(220,235,255," + (0.5 * (1 - p)).toFixed(2) + ")"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(Math.round(x + o.x), Math.round(y + o.y), 1 + p * 6, 0.5 + p * 2.2, 0, 0, 6.3); ctx.stroke();
        });
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(200,220,255,.18)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x, y, c.rx, c.ry, 0, 3.4, 6.0); ctx.stroke();
    });
  }

  function llover(ctx) {
    var t = J.t, n = Motor.reducirMovimiento ? 40 : 110;
    ctx.strokeStyle = "rgba(191,234,255,.45)"; ctx.lineWidth = 1; ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var x = (i * 97 + t * 0.05) % (W + 20), y = (i * 53 + (Motor.reducirMovimiento ? 0 : t * 0.45)) % H;
      ctx.moveTo(Math.round(x), Math.round(y)); ctx.lineTo(Math.round(x - 2), Math.round(y + 8));
    }
    ctx.stroke();
  }

  function multiplicar(ctx, color, a) {
    if (color === "#ffffff") return;
    ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = a == null ? 1 : a;
    ctx.fillStyle = color; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  }

  /* ---------- Suelos que giran, tiles pre-dibujados y cielo tras las ventanas ---------- */
  var ESP = {}, VENT = {}, DESP = D.desplazar || {};
  (D.espejo || []).forEach(function (i) { ESP[i] = 1; });
  (D.ventanas || []).forEach(function (i) { VENT[i] = 1; });
  // Espejo horizontal (0/1) de cada bloque de 2x2 tiles de un suelo, estable entre partidas. tools/vista_salas.py usa la misma cuenta.
  function giro(bx, by, id) {
    var h = Math.imul(bx + 1, 0x27d4eb2d) ^ Math.imul(by + 1, 0x165667b1) ^ Math.imul(id, 0x9e3779b1);
    h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13;
    return (h >>> 0) & 1;
  }
  Mu.giro = giro;
  function pieza(g, ts, id, x, y) {
    var sx = (id % 8) * T, sy = Math.floor(id / 8) * T, dy = y * T + (DESP[id] || 0);
    if (!(ESP[id] && giro(x >> 1, y >> 1, id))) { g.drawImage(ts, sx, sy, T, T, x * T, dy, T, T); return; }
    g.save(); g.translate(x * T + T, dy); g.scale(-1, 1);
    g.drawImage(ts, sx, sy, T, T, 0, 0, T, T); g.restore();
  }
  function lienzoCapas(capas, ts) {
    var c = document.createElement("canvas"); c.width = M.w * T; c.height = M.h * T;
    var g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    capas.forEach(function (L) { for (var y = 0; y < M.h; y++) for (var x = 0; x < M.w; x++) if (L[y][x]) pieza(g, ts, L[y][x], x, y); });
    return c;
  }
  /* ---------- Ambiente (capas de luz y sombra encima de los tiles; ?amb=0 lo apaga para comparar) ---------- */
  Mu.ambiente = !/[?&]amb=0/.test(location.search);
  // Sombra de contacto: el piso que toca una pared o un mueble se oscurece hacia ese lado. Se hornea una vez por sala.
  var VALLAS = { 22: 1, 47: 1, 48: 1, 53: 1, 54: 1, 55: 1, 56: 1, 79: 1 };
  function hornearSombras() {
    var c = document.createElement("canvas"); c.width = M.w * T; c.height = M.h * T;
    var g = c.getContext("2d"), x, y, ext = Mu.amb.exterior;
    function fuera(x, y) { return x < 0 || y < 0 || x >= M.w || y >= M.h; }
    function pared(x, y) { return fuera(x, y) || !!SOLIDOS[M.suelo[y][x]]; }                 // muros, rejas: capa de suelo
    function mueble(x, y) { return !fuera(x, y) && !SOLIDOS[M.suelo[y][x]] && !!SOLIDOS[M.deco[y][x]]; }
    function banda(x0, y0, w, h, dx, dy, a) {
      var gr = g.createLinearGradient(x0, y0, x0 + dx, y0 + dy);
      gr.addColorStop(0, "rgba(10,8,20," + a + ")"); gr.addColorStop(1, "rgba(10,8,20,0)");
      g.fillStyle = gr; g.fillRect(x0, y0, w, h);
    }
    // rejas y mallas no son «muebles»: dan sombra recta como una pared, no un óvalo por cada tile
    function valla(x, y) { return !fuera(x, y) && !!VALLAS[M.deco[y][x]]; }
    // muebles: una sola sombra por objeto (los tiles pegados en la misma fila se juntan: una banca de 2 tiles = 1 sombra)
    for (y = 0; y < M.h; y++) {
      for (x = 0; x < M.w; x++) {
        if (!mueble(x, y) || valla(x, y) || solido(x, y + 1)) continue;
        var x1 = x;
        while (x1 + 1 < M.w && mueble(x1 + 1, y) && !valla(x1 + 1, y) && !solido(x1 + 1, y + 1)) x1++;
        var ancho = (x1 - x + 1) * T;
        g.fillStyle = "rgba(10,8,20," + (ext ? 0.24 : 0.2) + ")";
        g.beginPath(); g.ellipse(x * T + ancho / 2, y * T + T - 1, ancho * 0.48, 5, 0, 0, 6.3); g.fill();
        x = x1;
      }
    }
    for (y = 0; y < M.h; y++) for (x = 0; x < M.w; x++) {
      var px = x * T, py = y * T;
      if (solido(x, y)) continue;
      if (valla(x, y - 1)) banda(px, py, T, 8, 0, 8, 0.16);
      if (pared(x, y - 1)) banda(px, py, T, 14, 0, 14, ext ? 0.22 : 0.34);   // el piso que toca la pared de arriba
      if (pared(x - 1, y) && !ext) banda(px, py, 8, T, 8, 0, 0.18);
      if (pared(x + 1, y) && !ext) banda(px + T - 6, py, 6, T, -6, 0, 0.12);
    }
    return c;
  }
  // Ventanas de la sala agrupadas en tramos horizontales [x0, x1, y] (la fila de abajo de cada ventana).
  function ventanasDeSala() {
    var r = [], tramos = [];
    [M.suelo, M.deco].forEach(function (L) { L.forEach(function (f, y) { f.forEach(function (i, x) { if (VENT[i]) r.push([x, y]); }); }); });
    r = r.filter(function (v) { return !r.some(function (w) { return w[0] === v[0] && w[1] === v[1] + 1; }); }).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
    r.forEach(function (v) { var u = tramos[tramos.length - 1]; if (u && u[2] === v[1] && u[1] === v[0] - 1) u[1] = v[0]; else tramos.push([v[0], v[0], v[1]]); });
    return tramos;
  }
  function ruido1(n) { var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
  // Debajo de los personajes: sombras de contacto, luz que entra por las ventanas y su polvo.
  function ambienteFondo(ctx, cam) {
    if (!Mu.ambiente) return;
    if (!M._ao) M._ao = hornearSombras();
    pintarImagen(ctx, M._ao, cam);
    var a = Mu.amb, t = Motor.reducirMovimiento ? 0 : J.t;
    if (a.exterior) return;
    if (!M._vent) M._vent = ventanasDeSala();
    var noche = a.hora === "noche", gris = a.clima !== "soleado" ? 0.45 : 1;
    var col = noche ? "150,170,255" : a.hora === "tarde" ? "255,170,90" : "255,226,160";
    var fuerza = (noche ? 0.07 : a.hora === "tarde" ? 0.16 : 0.13) * gris, sesgo = a.hora === "manana" ? 0.7 : a.hora === "tarde" ? -0.9 : 0.2;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    M._vent.forEach(function (v, k) {
      var y0 = v[2] + 1; while (y0 < M.h && solido(v[0], y0)) y0++;
      if (y0 >= M.h) return;
      var largo = 3.2, x0 = v[0] * T - cam.x, w = (v[1] - v[0] + 1) * T, top = y0 * T - cam.y, bot = top + largo * T, d = sesgo * largo * T;
      var gr = ctx.createLinearGradient(0, top, 0, bot);
      gr.addColorStop(0, "rgba(" + col + "," + fuerza + ")"); gr.addColorStop(1, "rgba(" + col + ",0)");
      ctx.fillStyle = gr; ctx.beginPath();
      ctx.moveTo(x0 + 4, top); ctx.lineTo(x0 + w - 4, top); ctx.lineTo(x0 + w - 4 + d, bot); ctx.lineTo(x0 + 4 + d, bot); ctx.closePath(); ctx.fill();
      if (!noche && gris === 1) {                          // polvo flotando dentro de la luz
        ctx.fillStyle = "rgba(255,240,210,.6)";
        for (var i = 0; i < 4 + 3 * (v[1] - v[0] + 1); i++) {
          var f = ((t / (5200 + i * 700)) + ruido1(k * 13 + i)) % 1, yy = top + f * largo * T, xx = x0 + 6 + ruido1(i * 7 + k) * (w - 12) + d * f + Math.sin(t / 900 + i) * 3;
          ctx.globalAlpha = Math.sin(f * Math.PI) * 0.8; ctx.fillRect(Math.round(xx), Math.round(yy), 1, 1);
        }
        ctx.globalAlpha = 1;
      }
    });
    ctx.restore();
  }
  function sombraPie(ctx, x, y, w) {
    if (!Mu.ambiente) return;
    ctx.fillStyle = "rgba(10,8,20,.34)"; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), w || 11, 4.5, 0, 0, 6.3); ctx.fill();
  }
  // Encima de todo (en el mundo): sombras de nubes, hojas que vuelan de día y luciérnagas de noche, afuera.
  function ambienteFrente(ctx, cam) {
    if (!Mu.ambiente || !Mu.amb.exterior || Motor.reducirMovimiento) return;
    var a = Mu.amb, t = J.t, i;
    if (a.hora !== "noche" && a.clima === "soleado") {
      ctx.fillStyle = "rgba(20,20,50,.08)";
      for (i = 0; i < 3; i++) {
        var cx = ((t * 0.012 + i * 420) % (PW + 600)) - 300 - cam.x, cy = 60 + ruido1(i + 3) * Math.max(60, PH - 120) - cam.y;
        ctx.beginPath(); ctx.ellipse(cx, cy, 150, 60, 0, 0, 6.3); ctx.ellipse(cx + 90, cy + 20, 110, 50, 0, 0, 6.3); ctx.fill();
      }
    }
    var w = auraK().viento, nh = Math.round(9 + 21 * w), rapido = 1 + 2.2 * w;
    vientoT += Math.max(0, Math.min(100, t - (vientoUlt || t))) * rapido; vientoUlt = t;   // tiempo propio del viento: acelera sin saltos
    var tv = vientoT;
    if ((a.hora !== "noche" || w > 0) && a.clima !== "lluvia") {
      for (i = 0; i < nh; i++) {
        var p = ((tv / (9000 + i * 900)) + ruido1(i)) % 1, lx = p * (VW + 80) - 40 + Math.sin(tv / 700 + i) * 10 * rapido, ly = ruido1(i * 3) * VH * 0.9 + p * 60 * rapido + Math.sin(t / 500 + i * 2) * 6;
        ctx.fillStyle = ["#6f9a3c", "#d98a3a", "#a8c25a"][i % 3]; ctx.globalAlpha = 0.85;
        ctx.fillRect(Math.round(lx), Math.round(ly), 2, 2); ctx.fillRect(Math.round(lx) + 1, Math.round(ly) - 1, 1, 1);
      }
      ctx.globalAlpha = 1;
    }
    if (a.hora === "noche" && a.clima !== "lluvia") {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < 10; i++) {
        var fx = ruido1(i * 5) * VW + Math.sin(t / 1800 + i) * 24, fy = ruido1(i * 9) * VH + Math.cos(t / 1500 + i * 3) * 18, br = 0.5 + 0.5 * Math.sin(t / 400 + i * 1.7);
        var g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 7); g.addColorStop(0, "rgba(230,255,140," + (0.7 * br).toFixed(2) + ")"); g.addColorStop(1, "rgba(230,255,140,0)");
        ctx.fillStyle = g; ctx.fillRect(fx - 7, fy - 7, 14, 14);
      }
      ctx.restore();
    }
  }

  // La sala de tiles se dibuja una vez a un lienzo (con los giros) y luego solo se recorta: así la cámara es barata.
  function hornear(ts) {
    if (M._h && M._h.ts === ts) return M._h;
    var vent = false;
    [M.suelo, M.deco].forEach(function (L) { L.forEach(function (f) { f.forEach(function (i) { if (VENT[i]) vent = true; }); }); });
    return (M._h = { ts: ts, base: lienzoCapas([M.suelo, M.deco], ts), sobre: lienzoCapas([M.sobre], ts), vent: vent });
  }
  var CIELOS = { manana: ["#8ec9f0", "#f6e3b8"], tarde: ["#6fa8dc", "#f0b98a"], noche: ["#0a0f2a", "#26356b"] };
  // Lo que se ve a través del cristal (vacío) de las ventanas: cielo de la hora y clima actuales.
  function cieloVentana(ctx, cam) {
    ctx.save(); ctx.beginPath(); ctx.rect(-cam.x * cam.z, -cam.y * cam.z, PW * cam.z, PH * cam.z); ctx.clip();   // solo dentro de la sala
    var a = Mu.amb, c = CIELOS[a.hora] || CIELOS.manana, t = J.t, i, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (a.hora === "noche") { ctx.fillStyle = "#f5f1d0"; for (i = 0; i < 26; i++) ctx.fillRect((i * 83) % W, (i * 41) % (H * 0.7), 2, 2); }
    else if (a.clima === "soleado") { ctx.fillStyle = "#fff4b8"; ctx.beginPath(); ctx.arc(W * 0.72, H * 0.22, 26, 0, 6.3); ctx.fill(); }
    if (a.clima !== "soleado") {
      ctx.fillStyle = a.clima === "lluvia" ? "rgba(96,108,126,.7)" : "rgba(170,180,194,.55)"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = a.clima === "lluvia" ? "rgba(120,132,150,.8)" : "rgba(236,240,246,.8)";
      for (i = 0; i < 6; i++) {
        var x = (i * 131 + (Motor.reducirMovimiento ? 0 : t * 0.01 * (1 + i % 3))) % (W + 160) - 80, y = 20 + (i * 47) % 150;
        ctx.beginPath(); ctx.ellipse(x, y, 70, 20, 0, 0, 6.3); ctx.ellipse(x + 40, y + 6, 50, 16, 0, 0, 6.3); ctx.ellipse(x - 36, y + 8, 44, 14, 0, 0, 6.3); ctx.fill();
      }
      if (a.clima === "lluvia") llover(ctx);
    }
    ctx.restore();
  }

  // Imagen limpia de la sala cargada (sin personajes ni textos), con el cielo y el clima de (hora, clima) detrás de las ventanas.
  // La usa tools/entregar_bases.py para las capturas «ventana con clima».
  Mu.vista = function (hora, clima) {
    var a = Mu.amb, prev = [a.hora, a.clima], h = hornear(sprite("ysd_tiles").img);
    a.hora = hora; a.clima = clima;
    var c = document.createElement("canvas"); c.width = Math.max(PW, W); c.height = Math.max(PH, H);
    var g = c.getContext("2d");
    if (h.vent) cieloVentana(g, { x: 0, y: 0, z: 1 });
    g.drawImage(h.base, 0, 0); g.drawImage(h.sobre, 0, 0);
    a.hora = prev[0]; a.clima = prev[1];
    var o = document.createElement("canvas"); o.width = PW; o.height = PH; o.getContext("2d").drawImage(c, 0, 0);
    return o;
  };

  function dibujar(ctx) {
    ctx.fillStyle = "#0b0f1a"; ctx.fillRect(0, 0, W, H);
    if (Mu.modo) { Mu.modo.dibujar(ctx); pie(ctx, true); return; }
    if (!M) return;
    if (Mu.cargando) { pie(ctx, true); return; }          // la sala se está cargando: pantalla negra, sin mostrar nada a medias
    var cam = camara(), ts = sprite("ysd_tiles").img, mc = sprite("ysd_per_mc_walk").img, im = imgs[E.mapa], pintada = fondoListo();
    var hor = pintada ? null : hornear(ts);
    if (hor && hor.vent) cieloVentana(ctx, cam);              // detrás de los tiles: solo se ve por el cristal vacío de las ventanas
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.scale(cam.z, cam.z);
    if (pintada) pintarImagen(ctx, im.fondo, cam); else pintarImagen(ctx, hor.base, cam);
    if (im) pintarImagen(ctx, im.detalle, cam);       // detalles pintados a mano encima de los tiles (debajo del personaje)
    ambienteFondo(ctx, cam);

    var ents = npcsAqui().map(function (n) { return { y: (n.y + 1) * T, dibujar: function () {
      if (n.tipo === "grupo") [-10, 14, 38].forEach(function (dx, k) { sombraPie(ctx, n.x * T + 16 + dx - cam.x, (n.y + 1) * T - 3 + [0, 6, 0][k] - cam.y, 9); });
      else sombraPie(ctx, n.x * T + 16 - cam.x, (n.y + 1) * T - 3 - cam.y);
      dibujarNpc(ctx, n, cam);
    } }; });
    function pintarMC() {
      var q = cuadroWalk(mc, E.dir, E.mov, E.t / (130 / Mu.velocidad()));
      var dx = Math.round(E.x - 16 - cam.x), dy = Math.round(E.y - 46 - cam.y);
      if (q.flip) { ctx.save(); ctx.translate(dx + 32, dy); ctx.scale(-1, 1); ctx.drawImage(mc, q.c * 32, q.f * 48, 32, 48, 0, 0, 32, 48); ctx.restore(); }
      else ctx.drawImage(mc, q.c * 32, q.f * 48, 32, 48, dx, dy, 32, 48);
    }
    charcos(ctx, cam, [{ x: E.x, y: E.y, pintar: pintarMC }].concat(npcsAqui().map(function (n) {
      return { x: n.x * T + 16, y: (n.y + 1) * T, pintar: function () { dibujarNpc(ctx, n, cam); } };
    })));
    ents.push({ y: E.y, dibujar: function () {
      sombraPie(ctx, E.x - cam.x, E.y - 3 - cam.y);
      pintarMC();
    } });
    ents.sort(function (a, b) { return a.y - b.y; }).forEach(function (e) { e.dibujar(); });
    if (!pintada) pintarImagen(ctx, hor.sobre, cam);
    if (im) pintarImagen(ctx, im.sobre, cam);

    // globos de emoción
    if (Mu.emotes.length) {
      var ah = performance.now(), es = sprite("ysd_emotes");
      Mu.emotes = Mu.emotes.filter(function (e) { return ah - e.t0 < e.ms; });
      if (es) Mu.emotes.forEach(function (e) {
        var cx, cy;
        if (e.quien === "mc") { cx = E.x; cy = E.y - 46; }
        else {
          var n = npcsAqui().filter(function (m) { return m.id === e.quien || m.persona === e.quien; })[0]; if (!n) return;
          cx = n.x * T + T / 2 + (n.tipo === "grupo" ? 14 : 0); cy = (n.y + 1) * T - 46;
        }
        var f = Motor.reducirMovimiento ? 0 : Math.floor((ah - e.t0) / 380) % 2, resto = e.ms - (ah - e.t0);
        ctx.globalAlpha = Math.min(1, resto / 250, (ah - e.t0) / 120 + 0.2);
        ctx.drawImage(es.img, f * 24, e.i * 24, 24, 24, Math.round(cx - 12 - cam.x), Math.round(cy - 20 - cam.y), 24, 24);
        ctx.globalAlpha = 1;
      });
    }
    // marcador de objetivo
    var ob = Mu.objetivo;
    if (ob && !Mu.bloq) {
      var salaOb = Mu.sala(ob.mapa, ob.anc);
      if (salaOb === E.mapa) { var p = Mu.anc(ob.mapa, ob.anc); marcador(ctx, p.x * T + T / 2, p.y * T - 22, cam); }
      else {
        var pu = puertaHacia(E.mapa, salaOb);
        if (pu) marcador(ctx, (pu.x + pu.w / 2) * T, (pu.y + pu.h / 2) * T - 18, cam, "#07acec");
      }
    }

    ambienteFrente(ctx, cam);
    lugaresContemplar(ctx, cam);
    brillosRecuerdo(ctx, cam);
    if (Mu.encima) Mu.encima(ctx, cam);
    ctx.restore();

    // clima, hora, ruta
    var a = Mu.amb;
    if (a.clima === "soleado" && a.exterior && a.hora !== "noche" && !Motor.reducirMovimiento) {
      ctx.fillStyle = "rgba(255,240,180,.06)";
      for (var k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(60 + k * 170, 0); ctx.lineTo(120 + k * 170, 0); ctx.lineTo(60 + k * 170, H); ctx.lineTo(10 + k * 170, H); ctx.fill(); }
    }
    multiplicar(ctx, TINTE_HORA[a.hora] || "#fff", a.hora === "noche" ? 0.95 : 0.7);
    multiplicar(ctx, TINTE_CLIMA[a.clima] || "#fff", 0.7);
    multiplicar(ctx, TINTE_RUTA[a.ruta] || "#fff", 0.6);
    luzFarolas(ctx, cam, a);
    if (E.aura) auraLuz(ctx, cam, a);
    if (Mu.sueno && Mu.dibujarSueno) Mu.dibujarSueno(ctx, cam);
    pensamiento(ctx, cam);
    destello(ctx);
    if (a.clima === "lluvia" && a.exterior) lloverMundo(ctx);
    // viñeta: se cierra con la carga
    var vg = 0.16 + 0.035 * a.carga, g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, "rgba(11,15,26,0)"); g.addColorStop(1, "rgba(11,15,26," + Math.min(0.7, vg).toFixed(2) + ")");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    pie(ctx);
  }

  // Farolas (tiles 23 base / 24 cabeza): de noche, y un poco con lluvia o tarde gris, tiran un halo cálido.
  function luzFarolas(ctx, cam, a) {
    var fuerza = a.hora === "noche" ? 1 : a.clima === "lluvia" ? 0.35 : 0;
    if (!fuerza || !M || !a.exterior) return;
    if (!M._farolas) {
      M._farolas = [];
      // la cabeza de la farola (24) puede estar en cualquier capa; si no hay cabeza, se usa la base (23)
      [M.suelo, M.deco, M.sobre].forEach(function (L) { L.forEach(function (f, y) { f.forEach(function (i, x) { if (i === 24) M._farolas.push([x, y + 1]); }); }); });
      if (!M._farolas.length) M.deco.forEach(function (f, y) { f.forEach(function (i, x) { if (i === 23) M._farolas.push([x, y]); }); });
    }
    var t = Motor.reducirMovimiento ? 0 : J.t / 1000, z = cam.z;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    M._farolas.forEach(function (l, n) {
      var cx = ((l[0] + 0.5) * T - cam.x) * z, cy = ((l[1] - 0.6) * T - cam.y) * z, r = 92 * z, k = fuerza * (0.9 + 0.1 * Math.sin(t * 3 + n * 2));
      if (cx < -r || cx > W + r || cy < -r || cy > H + r) return;
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, "rgba(255,214,130," + (0.55 * k).toFixed(3) + ")"); g.addColorStop(0.45, "rgba(255,190,100," + (0.22 * k).toFixed(3) + ")"); g.addColorStop(1, "rgba(255,170,80,0)");
      ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    });
    ctx.restore();
  }

  // Reloj de la esquina (acto 2): la hora y qué toca («8:00 · Primera clase»).
  function reloj(ctx) {
    var r = Mu.reloj && Mu.reloj(); if (!r) return;
    ctx.save(); ctx.font = "bold 15px 'Open Sans', sans-serif";
    var w1 = ctx.measureText(r[0]).width; ctx.font = "12px 'Open Sans', sans-serif";
    var w = 34 + w1 + 8 + ctx.measureText(r[1]).width + 12, x = 10, y = 10;
    ctx.fillStyle = "rgba(11,15,26,.78)"; ctx.fillRect(x, y, w, 28);
    ctx.fillStyle = "#07acec"; ctx.fillRect(x, y, 3, 28);
    var cx = x + 18, cy = y + 14;                       // carátula
    ctx.strokeStyle = "#f5f5f5"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.stroke();
    var hm = r[0].split(":"), ah = ((+hm[0] % 12) + (+hm[1]) / 60) / 12 * Math.PI * 2 - Math.PI / 2, am = (+hm[1]) / 60 * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ah) * 4, cy + Math.sin(ah) * 4); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(am) * 5.5, cy + Math.sin(am) * 5.5); ctx.stroke();
    ctx.textAlign = "left"; ctx.fillStyle = "#f5f5f5"; ctx.font = "bold 15px 'Open Sans', sans-serif"; ctx.fillText(r[0], x + 32, y + 19);
    ctx.fillStyle = "#b9c4dc"; ctx.font = "12px 'Open Sans', sans-serif"; ctx.fillText(r[1], x + 32 + w1 + 8, y + 19);
    ctx.restore();
  }

  // Aura: solo afuera o junto a una ventana. Entra con una transición: barras de cine, la cámara se acerca, el viento sube,
  // y en el golpe un destello con una onda de luz (ahí cae el drop). Sale con las barras retirándose.
  var vientoT = 0, vientoUlt = 0, ENTRA = 1500, GOLPE = 0.72, SALE = 600;
  function suave(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function auraK() {
    var A = E.aura; if (!A) return { barras: 0, brillo: 0, viento: 0, destello: 0, onda: 0 };
    var p = (performance.now() - A.t0) / (A.modo === "sale" ? SALE : ENTRA);
    if (A.modo === "entra") {
      if (p >= GOLPE && !A.golpe) { A.golpe = true; if (A.alGolpe) A.alGolpe(); }
      if (p >= 1) { A.modo = "on"; Mu.bloq = Math.max(0, Mu.bloq - 1); if (A.alFin) A.alFin(); }
      var d = p < GOLPE ? 0 : (p - GOLPE) / (1 - GOLPE);
      return { barras: suave(p / GOLPE), brillo: suave(d), viento: suave(p), destello: p < GOLPE ? 0 : 1 - d, onda: d };
    }
    if (A.modo === "sale") {
      if (p >= 1) { E.aura = null; return auraK(); }
      var r = 1 - suave(p); return { barras: r, brillo: r, viento: r, destello: 0, onda: 0 };
    }
    return { barras: 1, brillo: 1, viento: 1, destello: 0, onda: 0 };
  }
  Mu.lugarAura = function () {
    if (!M) return null;
    if (Mu.amb && Mu.amb.exterior) return "afuera";
    var tx = E.x / T, ty = E.y / T;
    if (!M._vent) M._vent = ventanasDeSala();
    return M._vent.some(function (v) { return tx >= v[0] - 1.5 && tx <= v[1] + 2.5 && ty - v[2] <= 4; }) ? "ventana" : null;
  };
  Mu.auraModo = function () { return E.aura ? E.aura.modo : null; };
  Mu.empezarAura = function (alGolpe, alFin) {
    if (E.aura) return;
    E.aura = { modo: "entra", t0: performance.now(), alGolpe: alGolpe, alFin: alFin };
    Mu.aura = true; E.dir = 0; E.mov = false; Mu.bloq++;
  };
  Mu.terminarAura = function (yaMismo) {
    if (!E.aura) return;
    if (E.aura.modo === "entra") Mu.bloq = Math.max(0, Mu.bloq - 1);
    Mu.aura = false;
    if (yaMismo) E.aura = null; else E.aura = { modo: "sale", t0: performance.now() };
    if (Mu.alTerminarAura) Mu.alTerminarAura();
  };
  function auraLuz(ctx, cam, a) {
    var K = auraK(); if (!E.aura && !K.barras) return;
    var t = Motor.reducirMovimiento ? 0 : J.t, z = cam.z, px = (E.x - cam.x) * z, py = (E.y - 14 - cam.y) * z, k = (0.85 + 0.15 * Math.sin(t / 260)) * K.brillo, i;
    ctx.save(); ctx.beginPath(); ctx.rect(-cam.x * z, -cam.y * z, PW * z, PH * z); ctx.clip();   // la luz solo dentro de la sala
    ctx.globalCompositeOperation = "lighter";
    if (a.exterior || Mu.lugarAura() === "ventana") {
      ctx.fillStyle = "rgba(255,190,110," + ((a.exterior ? 0.16 : 0.09) * K.brillo).toFixed(3) + ")"; ctx.fillRect(0, 0, W, H);
      for (i = 0; i < 5; i++) {
        var rx = 40 + i * 140 + Math.sin(t / 1300 + i) * 30;
        ctx.fillStyle = "rgba(255,226,160," + ((0.07 + 0.04 * Math.sin(t / 700 + i * 2)) * K.brillo).toFixed(3) + ")";
        ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx + 70, 0); ctx.lineTo(rx - 40, H); ctx.lineTo(rx - 130, H); ctx.fill();
      }
    }
    var r = 70 * z * k, g = ctx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, "rgba(255,230,150,0)"); g.addColorStop(0.3, "rgba(255,220,140,.32)"); g.addColorStop(0.6, "rgba(255,170,80,.16)"); g.addColorStop(1, "rgba(255,150,60,0)");   // anillo: MC se sigue viendo
    ctx.fillStyle = g; ctx.fillRect(px - r, py - r, r * 2, r * 2);
    for (i = 0; i < 16; i++) {
      var f = ((t / 1400 + ruido1(i * 7)) % 1), sx = px + (ruido1(i) - 0.5) * 44 * z + Math.sin(t / 300 + i) * 4, sy = py + 18 * z - f * 70 * z;
      ctx.fillStyle = "rgba(255,240,180," + ((1 - f) * K.brillo).toFixed(2) + ")"; ctx.fillRect(Math.round(sx), Math.round(sy), 2 * z, 2 * z);
    }
    if (K.onda > 0 && K.onda < 1) {                          // la onda de luz del golpe
      ctx.strokeStyle = "rgba(255,236,170," + (1 - K.onda).toFixed(2) + ")"; ctx.lineWidth = 6 * (1 - K.onda) + 1;
      ctx.beginPath(); ctx.arc(px, py, 20 * z + K.onda * Math.max(W, H) * 0.7, 0, Math.PI * 2); ctx.stroke();
    }
    if (K.destello > 0) { ctx.fillStyle = "rgba(255,248,225," + (0.75 * K.destello * K.destello).toFixed(3) + ")"; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
    if (K.barras > 0) {                                       // barras de cine
      var bh = Math.round(H * 0.11 * K.barras);
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
    }
  }

  function pie(ctx, sinReloj) {
    if (!sinReloj) reloj(ctx);
    var av = E.avisos && E.avisos[0];
    if (av && av.t0 == null && E.fade < 0.3 && !E.rot) { av.t0 = performance.now(); if (av.sfx) Y.Audio.sfx(av.sfx); }
    if (av && av.t0 != null) {
      var tr = performance.now() - av.t0;
      if (tr > av.ms) E.avisos.shift();
      else {
        var al = Math.min(1, tr / 200, (av.ms - tr) / 400);
        ctx.save(); ctx.globalAlpha = al; ctx.font = "bold 14px 'Open Sans', sans-serif";
        var txt = av.texto; while (ctx.measureText(txt).width > W - 80 && txt.length > 8) txt = txt.slice(0, -2);   // que nunca se salga del juego
        if (txt !== av.texto) txt = txt.replace(/[ ,]*$/, "") + "…";
        var w = ctx.measureText(txt).width + 28, x = W - w - 12, y = 12 + (Motor.reducirMovimiento ? 0 : Math.round(Math.max(0, 1 - tr / 250) * -10));
        ctx.fillStyle = "rgba(11,15,26,.88)"; ctx.fillRect(x, y, w, 30);
        ctx.fillStyle = "#f0cf7a"; ctx.fillRect(x, y, 4, 30);
        ctx.fillStyle = "#f5f5f5"; ctx.textAlign = "left"; ctx.fillText(txt, x + 16, y + 20);
        ctx.restore();
      }
    }
    if (E.fade > 0) { ctx.fillStyle = "rgba(11,15,26," + E.fade + ")"; ctx.fillRect(0, 0, W, H); }
    if (E.rot) {
      ctx.fillStyle = "rgba(11,15,26," + Math.min(1, E.rot.a) + ")"; if (E.rot.negro) ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = Math.min(1, E.rot.a);
      ctx.font = "bold 22px 'Open Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#f5f5f5";
      ctx.fillText(E.rot.texto, W / 2, H / 2 + 8);
      ctx.globalAlpha = 1; ctx.textAlign = "left";
    }
  }

  // Rótulo grande (por ejemplo «Septiembre. Lunes.»). Con fondo negro opcional.
  Mu.rotulo = function (texto, ms, negro, cb) {
    E.rot = { texto: texto, a: 0, negro: negro !== false };
    var tot = Motor.reducirMovimiento ? 400 : ms || 1800;
    J.tween(tot, function (p) { E.rot.a = p < 0.2 ? p / 0.2 : p > 0.8 ? (1 - p) / 0.2 : 1; }, function () { E.rot = null; if (cb) cb(); });
  };

  Mu.iniciarBucle = function () { J.actualizar = actualizar; J.dibujar = dibujar; J.iniciar(); };
})();
