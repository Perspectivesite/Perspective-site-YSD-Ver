// «¿Y si se descubre todo?»: audio. Música por escena con fundido, bajada bajo el diálogo, capa desentonada,
// apagado por carga (filtro pasa-bajos) y ambientes generados por código (lluvia, viento, tráfico, murmullo, tele).
// Las pistas se buscan en assets/audio/musica/ysd_<nombre>.mp3 (o .ogg). Si falta una, queda en silencio y el juego sigue.
(function () {
  "use strict";
  var Y = window.YSD = window.YSD || {};
  var S = Motor.Sonido, A = Y.Audio = {};
  Y.Son = S;
  var BASE = "../assets/audio/musica/ysd_";
  var pistas = {};                         // nombre -> {a, g, f, nodo}
  var actual = null, desent = null, duck = 1, muffle = 0, amb = null, intervalo = 0;

  function ctx() { return S.ctx; }
  function objetivo() { return S.musOn ? S.vol * 0.7 * duck : 0; }
  // Volumen propio de cada canción (Y.MUSICA.vol[nombre]); por defecto Y.MUSICA.volDefecto (< 1: la música suena más baja que los efectos).
  function volDe(nombre) {
    var M = Y.MUSICA || {}, v = M.vol && M.vol[nombre];
    return v != null ? v : (M.volDefecto != null ? M.volDefecto : 0.6);
  }

  function crear(nombre, tasa) {
    var p = { nombre: nombre, a: new Audio(), vol: 0, meta: 0, ok: false };
    p.a.loop = true; p.a.preload = "auto";
    if (tasa) { p.a.playbackRate = tasa; if ("preservesPitch" in p.a) p.a.preservesPitch = false; if ("mozPreservesPitch" in p.a) p.a.mozPreservesPitch = false; }
    p.cfg = (Y.MUSICA && Y.MUSICA.pistas && Y.MUSICA.pistas[nombre]) || null;   // bucle [inicio, fin] y drop (segundos)
    p.a.addEventListener("loadedmetadata", function () { if (p.irA != null) { try { p.a.currentTime = p.irA; } catch (e) {} p.irA = null; } });
    var urls = [BASE + nombre + ".mp3", BASE + nombre + ".ogg"], i = 0;
    function probar() { if (i >= urls.length) return; p.a.src = urls[i]; p.a.load(); }
    p.a.addEventListener("canplay", function () { p.ok = true; S.musOk = true; if (S.ui) { var b = S.ui.querySelector('[data-k="mus"]'); if (b) b.disabled = false; } refrescar(); }, { once: true });
    p.a.addEventListener("error", function () { i++; probar(); });
    probar();
    try {
      if (ctx() && ctx().createMediaElementSource) {
        p.nodo = ctx().createMediaElementSource(p.a);
        p.f = ctx().createBiquadFilter(); p.f.type = "lowpass"; p.f.frequency.value = 20000;
        p.g = ctx().createGain(); p.g.gain.value = 0;
        p.nodo.connect(p.f); p.f.connect(p.g); p.g.connect(ctx().destination);
      }
    } catch (e) { p.nodo = null; }
    return p;
  }

  function poner(p, v) {
    p.vol = v;
    var x = v * (p.mult == null ? 1 : p.mult);
    if (p.g) p.g.gain.value = x; else p.a.volume = Math.max(0, Math.min(1, x));
  }

  function refrescar() {
    Object.keys(pistas).forEach(function (k) {
      var p = pistas[k];
      var meta = (p === actual ? objetivo() : p === desent ? objetivo() * 0.38 : 0) * volDe(p.nombre);
      p.meta = meta;
      if (p.f) { var fr = 20000 * Math.pow(0.045, muffle); try { p.f.frequency.value = fr; } catch (e) {} }
      if (meta > 0 && p.ok && S.musOn && S.ctx && S.ctx.state === "running") { if (p.a.paused) { var r = p.a.play(); if (r && r.catch) r.catch(function () {}); } }
      else if (meta === 0 && p.vol <= 0.002 && !p.a.paused) p.a.pause();
      else if (!S.musOn && !p.a.paused) p.a.pause();
    });
  }

  function paso() {                          // acerca el volumen real al objetivo (fundidos)
    Object.keys(pistas).forEach(function (k) {
      var p = pistas[k], d = p.meta - p.vol;
      if (Math.abs(d) < 0.004) { if (p.vol !== p.meta) poner(p, p.meta); }
      else poner(p, p.vol + d * 0.12);
      if (p !== actual && p !== desent && p.vol <= 0.004) { p.a.pause(); delete pistas[k]; }
    });
    ajustarAmbiente();
  }

  // Salto con fundido corto: baja el volumen (120 ms), salta y lo sube (280 ms). Si no está sonando, salta directo.
  function saltar(p, t) {
    if (p.dip) { p.dip.destino = t; return; }
    if (p.a.paused || p.a.readyState < 1) { fijar(p, t); return; }
    var c = p.cfg || {};
    p.dip = { t0: performance.now(), destino: t, fase: 0, fo: c.fo || 200, fi: c.fi || 450 };
  }
  function animarFundidos() {
    var ahora = performance.now();
    Object.keys(pistas).forEach(function (k) {
      var p = pistas[k], d = p.dip, a = p.a;
      if (d) {
        if (d.fase === 0) {
          p.mult = Math.max(0, 1 - (ahora - d.t0) / d.fo);
          if (ahora - d.t0 >= d.fo) { try { a.currentTime = d.destino; } catch (e) {} d.fase = 1; d.t1 = ahora; }
        } else {
          p.mult = Math.min(1, (ahora - d.t1) / d.fi);
          if (p.mult >= 1) { p.mult = 1; p.dip = null; }
        }
        poner(p, p.vol); return;
      }
      if (a.paused || a.readyState < 1) return;
      var b = p.cfg && p.cfg.bucle, t = a.currentTime, dur = a.duration;
      var fo = ((p.cfg && p.cfg.fo) || 200) / 1000;
      if (b && !p.enDrop && !p.libre && t >= b[1] - fo) saltar(p, b[0]);                   // vuelve al inicio del tramo (el fundido de salida termina justo en el borde)
      else if (dur && isFinite(dur) && p === actual) {
        if (t < dur - 3) p.fin = 0;
        else if (!p.fin && t >= dur - 2.5) {                                              // casi al final: pide la siguiente canción (cruce de ~1 s)
          p.fin = A.alTerminar && A.alTerminar(p.nombre) ? 2 : 1;
        } else if (p.fin === 1 && t >= dur - fo - 0.1) saltar(p, 0);                       // nadie la reemplaza: se repite desde el 0
      }
    });
  }
  function asegurar() {
    if (intervalo) return;
    intervalo = setInterval(function () { refrescar(); paso(); }, 80);
    setInterval(animarFundidos, 25);
  }
  function fijar(p, t) { if (p.a.readyState >= 1) { try { p.a.currentTime = t; } catch (e) {} } else p.irA = t; }

  A.musica = function (nombre) {
    asegurar();
    if (actual && actual.nombre === nombre) {            // misma pista: si estaba en el drop, la música sigue (ya no vuelve al tramo en bucle)
      if (actual.enDrop) { actual.enDrop = false; actual.libre = true; }
      return;
    }
    if (!nombre) { actual = null; A.desentonada(false); refrescar(); return; }
    var prev = actual;
    actual = pistas[nombre] || (pistas[nombre] = crear(nombre));
    if (prev && prev !== actual && desent && desent.nombre === prev.nombre) A.desentonada(false);
    refrescar();
  };
  // Suena el drop: si la pista ya está sonando salta a su momento fuerte; si no, la pone desde ahí (o desde el inicio si no tiene drop)
  A.drop = function (nombre) {
    A.musica(nombre);
    var p = actual;
    if (!p || p.nombre !== nombre || !p.cfg || p.cfg.drop == null) return;
    var lead = p.cfg.antes == null ? 4 : p.cfg.antes, d = p.cfg.drop;
    p.enDrop = true; p.libre = false;
    var t = p.a.readyState >= 1 ? p.a.currentTime : 0;
    if (p.a.readyState < 1 || t < d - lead) fijar2(p, d - lead);    // aún falta mucho: entra unos segundos antes del drop
  };
  function fijar2(p, t) { saltar(p, Math.max(0, t)); }
  A.dropYa = function (nombre) {
    A.musica(nombre);
    var p = actual; if (!p || p.nombre !== nombre || !p.cfg || p.cfg.drop == null) return;
    p.enDrop = false; p.libre = true;
    var t = p.a.readyState >= 1 ? p.a.currentTime : 0;
    if (t < p.cfg.drop) fijar(p, p.cfg.drop);
  };
  A.actual = function () { return actual ? actual.nombre : null; };
  A.desentonada = function (on) {
    asegurar();
    // al apagarla se queda en la lista con volumen 0 y paso() la pausa y la borra cuando termina de bajar
    // (antes se borraba de la lista sin pausarla y seguía sonando encima de todo: la «música sobrepuesta»)
    if (!on) { desent = null; refrescar(); return; }
    if (!Y.MUSICA || !Y.MUSICA.desentonada) return;      // efecto de la ruta 3 apagado por defecto (se oía como un error)
    if (!actual || desent) return;
    var p = crear(actual.nombre, 0.93);
    pistas["~" + actual.nombre] = p; desent = p;
    refrescar();
  };
  A.bajar = function (on) { duck = on ? 0.55 : 1; };            // se oye menos durante el diálogo
  A.apagar = function (n) { muffle = Math.max(0, Math.min(1, n)); };   // 0 claro, 1 muy apagado (carga alta)
  A.parar = function () { A.musica(null); A.ambiente(null); };

  /* ---------- Ambientes por código ---------- */
  function ruido(tipo) {
    var c = ctx(), len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      if (tipo === "marron") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    var s = c.createBufferSource(); s.buffer = buf; s.loop = true; return s;
  }
  var TIPOS = {
    lluvia: { n: "blanco", f: "bandpass", fr: 3200, q: 0.5, v: 0.11 },
    viento: { n: "marron", f: "lowpass", fr: 420, q: 0.7, v: 0.22, lfo: 0.15 },
    trafico: { n: "marron", f: "lowpass", fr: 200, q: 0.7, v: 0.2, lfo: 0.07 },
    murmullo: { n: "blanco", f: "bandpass", fr: 650, q: 1.4, v: 0.05, lfo: 0.4 },
    tele: { n: "blanco", f: "bandpass", fr: 1400, q: 2.5, v: 0.02, lfo: 0.9 }
  };
  A.ambiente = function (tipo) {
    asegurar();
    if (amb && amb.tipo === tipo) return;
    if (amb) { try { amb.src.stop(); } catch (e) {} amb = null; }
    if (!tipo || !TIPOS[tipo] || !ctx() || S.ctx.state === "suspended") { if (tipo && TIPOS[tipo]) amb = { tipo: tipo, pend: true }; return; }
    var t = TIPOS[tipo], c = ctx();
    try {
      var src = ruido(t.n), f = c.createBiquadFilter(), g = c.createGain();
      f.type = t.f; f.frequency.value = t.fr; f.Q.value = t.q; g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(c.destination); src.start();
      var lfo = null;
      if (t.lfo && !Motor.reducirMovimiento) {
        lfo = c.createOscillator(); var lg = c.createGain(); lfo.frequency.value = t.lfo; lg.gain.value = t.v * 0.5;
        lfo.connect(lg); lg.connect(g.gain); lfo.start();
      }
      amb = { tipo: tipo, src: src, g: g, f: f, v: t.v, lfo: lfo, vol: 0 };
    } catch (e) { amb = null; }
  };
  function ajustarAmbiente() {
    if (!amb) return;
    if (amb.pend) { if (ctx() && S.ctx.state === "running") { var t = amb.tipo; amb = null; A.ambiente(t); } return; }
    var meta = S.sfxOn ? amb.v * S.vol * 1.6 * (1 - muffle * 0.5) : 0;
    amb.vol += (meta - amb.vol) * 0.1;
    try { amb.g.gain.value = amb.vol; amb.f.frequency.value = (TIPOS[amb.tipo].fr) * (1 - muffle * 0.6); } catch (e) {}
  }

  /* ---------- Efectos propios ---------- */
  A.sfx = function (n) {
    if (!S.sfxOn || !S.ctx) { return; }
    switch (n) {
      case "alarma": for (var i = 0; i < 6; i++) S.tono(i % 2 ? 880 : 740, 0.12, "square", 0.12, i * 0.2); break;
      case "logro": S.tono(659, 0.1, "triangle", 0.25, 0); S.tono(784, 0.1, "triangle", 0.25, 0.1); S.tono(1047, 0.32, "triangle", 0.25, 0.2); S.tono(1568, 0.25, "sine", 0.12, 0.3); break;
      case "notificacion": S.tono(988, 0.09, "sine", 0.3, 0); S.tono(1319, 0.18, "sine", 0.3, 0.1); S.tono(988, 0.09, "sine", 0.25, 0.55); S.tono(1319, 0.18, "sine", 0.25, 0.65); break;
      case "mensaje": S.tono(880, 0.08, "triangle", 0.18, 0); S.tono(1175, 0.12, "triangle", 0.18, 0.09); break;
      case "objetivo": S.tono(587, 0.07, "triangle", 0.16, 0); S.tono(880, 0.16, "triangle", 0.16, 0.08); break;
      case "latido": S.tono(58, 0.12, "sine", 0.4, 0); S.tono(52, 0.16, "sine", 0.32, 0.2); break;
      case "silbido": [784, 880, 988, 880, 784, 659].forEach(function (f, i) { S.tono(f, 0.22, "sine", 0.12, i * 0.24); }); break;
      case "silbido2": [784, 880, 988, 1175].forEach(function (f, i) { S.tono(f * 0.75, 0.26, "sine", 0.07, i * 0.28); }); break;
      case "timbre": S.tono(660, 0.35, "sine", 0.2, 0); S.tono(523, 0.5, "sine", 0.2, 0.35); break;
      case "paso": S.tono(90 + Math.random() * 30, 0.04, "triangle", 0.1); break;
      case "paso_baldosa": S.tono(300 + Math.random() * 40, 0.03, "square", 0.05); break;
      case "paso_pasto": S.tono(55 + Math.random() * 20, 0.07, "sine", 0.09); S.tono(900 + Math.random() * 300, 0.02, "triangle", 0.025, 0.01); break;
      case "paso_calle": S.tono(130 + Math.random() * 20, 0.05, "sine", 0.1); break;
      case "puerta": S.tono(150, 0.12, "square", 0.1, 0, 90); break;
      case "pausa": S.tono(392, 0.3, "sine", 0.15, 0); S.tono(523, 0.45, "sine", 0.15, 0.2); break;
      case "bateria": S.tono(420, 0.12, "triangle", 0.22, 0); S.tono(320, 0.14, "triangle", 0.22, 0.12); S.tono(210, 0.3, "triangle", 0.22, 0.26); break;
      case "bateria_sube": S.tono(260, 0.1, "triangle", 0.2, 0); S.tono(340, 0.1, "triangle", 0.2, 0.1); S.tono(460, 0.22, "triangle", 0.2, 0.2); break;
      default: S.sfx(n);
    }
  };
})();
