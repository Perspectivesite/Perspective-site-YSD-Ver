// «¿Y si se descubre todo?»: celular, mini-juegos, escenas contemplativas, libreta, tarjetas y mapa de apoyos.
(function () {
  "use strict";
  var Y = window.YSD = window.YSD || {}, Est = Y.Est, Mu = Y.Mundo, D = Y.Dialogo, Au = Y.Audio, F = Y.Flujo;
  var W = 640, H = 360;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function esc(t) { return D.esc(t); }

  /* ============================== CELULAR ============================== */
  var Cel = Y.Celular = {};
  Cel.mensajes = function () {
    var q = Y.s; if (!q || !q.hoy) return [];
    return D.msgs.filter(function (m) { return m.ruta === q.ruta && m.dia === q.dia && q.hoy.msgs[m.id]; });
  };
  Cel.entregar = function (callado) {
    var q = Y.s, n = 0;
    D.msgs.forEach(function (m) {
      if (m.ruta !== q.ruta || m.dia !== q.dia) return;
      if (q.flags.silencio && !m.ultimo) return;       // el celular queda en silencio, salvo el último mensaje
      if (!q.hoy.msgs[m.id]) { q.hoy.msgs[m.id] = { e: "nuevo" }; n++; }
    });
    q.hoy.nuevos = Cel.mensajes().length;
    if (n && !callado) { Au.sfx("notificacion"); if (Mu.aviso) Mu.aviso("Nuevo mensaje en el celular  ·  C", 5000); }
    if (Y.UI) Y.UI.hud();
  };
  Cel.sinLeer = function () { return Cel.mensajes().filter(function (m) { return q().hoy.msgs[m.id].e === "nuevo"; }).length; };
  function q() { return Y.s; }

  Cel.cerrarDia = function () {
    var s = q();
    Cel.mensajes().forEach(function (m) {
      var st = s.hoy.msgs[m.id];
      if (m.op.length && st.e !== "resp") {
        s.ignorados++;
        if (m.comida) s.flags.comida = 1;
      }
    });
    if (s.ignorados >= 3) s.flags.silencio = 1;
  };

  Cel.abrir = function () {
    var s = q(); if (!s || s.fase !== "acto2" || Mu.bloq || Y.modal) return;
    var vol = function () { F.recordar(); };
    var ms = Cel.mensajes();
    var bat = Math.round(s.estamina / Est.NUM.estMax * 100);
    var cab = '<div class="ysd-cel"><p class="ysd-cel-top"><strong>Celular</strong> <span>Batería: ' + bat + "%</span></p>" +
      (s.flags.silencio ? '<p class="g-sub">Llevas días sin contestar. El celular quedó en silencio.</p>' : "") + "</div>";
    if (!ms.length) return D.menu({ titulo: "Celular", cancelar: vol, html: cab + '<p class="g-sub">No hay mensajes hoy.</p>' }, []);
    D.menu({ titulo: "Mensajes", cancelar: vol, html: cab }, ms.map(function (m) {
      var st = s.hoy.msgs[m.id];
      var marca = st.e === "nuevo" ? "● " : st.e === "resp" ? "✓ " : "";
      return { t: marca + m.de + ": " + m.texto.slice(0, 44) + (m.texto.length > 44 ? "…" : ""), f: function () { Cel.leer(m); } };
    }));
  };

  Cel.leer = function (m) {
    var s = q(), st = s.hoy.msgs[m.id]; if (st.e === "nuevo") st.e = "leido";
    if (Y.UI) Y.UI.hud();
    var html = '<div class="ysd-cel"><p class="ysd-cel-de">' + esc(m.de) + '</p><p class="ysd-burbuja">' + esc(m.texto) + "</p>" +
      (st.e === "resp" ? '<p class="ysd-burbuja yo">' + esc(m.op[st.r].x) + "</p>" : "") + "</div>";
    if (st.e === "resp" || !m.op.length) {
      return D.menu({ titulo: "Mensaje", cancelar: Cel.abrir, html: html }, []);
    }
    var gratis = m.ultimo;
    D.menu({ titulo: "Responder", cancelar: Cel.abrir, html: html + '<p class="g-sub">' + (gratis ? "Este mensaje siempre puedes contestarlo." : "Contestar cuesta 1 de energía.") + "</p>" },
      m.op.map(function (o, i) {
        return { t: o.x, f: function () { Cel.responder(m, i); } };
      }).concat([{ t: "Dejarlo para después", f: Cel.abrir }]));
  };

  Cel.responder = function (m, i) {
    var s = q(), st = s.hoy.msgs[m.id];
    function enviar() {
      st.e = "resp"; st.r = i; s.ignorados = 0; Au.sfx("mensaje");
      (m.op[i].e || []).forEach(function (e) { Y.efecto(e[0], e[1], e[2]); });
      if (m.comida && i >= 1) s.flags.comida = 1;
      if (m.confianza) { s.intentos++; Est.logro("primera_palabra"); if (i === 0) { F.cambiarApoyo(1); if (Y.Tarjetas) Y.Tarjetas.desbloquear("hablar_amigo"); } }
      if (m.ultimo) Est.logro("ultimo_mensaje");
      if (F.alResponder) F.alResponder(m, i);          // si era una invitación y dijiste que sí, se vuelve objetivo
      F.refrescar(); Cel.abrir();
    }
    if (m.ultimo) return enviar();
    F.gastar(1, enviar, Cel.abrir);
  };

  /* ============================== CONTEMPLATIVAS ============================== */
  var Cont = Y.Cont = {};
  var TEXTOS = {
    ventana: { soleado: "La luz entra torcida por la ventana. Se ve el mismo barrio de siempre.", nublado: "Todo gris. La ventana tiene huellas viejas.", lluvia: "La lluvia resbala por el vidrio. Se oye más fuerte aquí adentro." },
    trayecto: { soleado: "El camino de todos los días. Hoy casi no pesa.", nublado: "El camino se ve del mismo gris que todo.", lluvia: "La lluvia hace que todos caminen más rápido. Tú no." },
    banca: { soleado: "Desde la banca se ve todo el patio. Nadie te pide nada.", nublado: "El patio visto desde aquí parece un lugar más tranquilo.", lluvia: "La lluvia vacía el patio. Por fin hay silencio." }
  };
  var CIELO = { manana: ["#f2c28d", "#9fc6e8"], tarde: ["#7fb1de", "#cfe3f2"], noche: ["#0e1530", "#2b3b6b"] };

  // Imágenes pintadas por capa, de la más específica a la más general (todas opcionales; sin ninguna, el cielo se dibuja con código):
  //   ysd_cont_<escena>_<capa>_<hora>_<clima>, ysd_cont_<escena>_<capa>_<hora>, ysd_cont_<escena>_<capa>   (capa: cielo, lejos, cerca)
  //   ysd_cont_cielo_<hora>_<clima>, ysd_cont_cielo_<hora>   (un cielo compartido por las tres escenas)
  //   hora: manana, tarde, noche. clima: soleado, nublado, lluvia. Solo se piden los archivos que existen (js/ysd/salas.js los lista).
  var CONTM = window.YSD_CONT || [], contImgs = {};
  function contEstado(n) {
    if (CONTM.indexOf(n) < 0) return null;
    var o = contImgs[n];
    if (!o) { o = contImgs[n] = { im: new Image(), e: "carga" }; o.im.onload = function () { o.e = "ok"; }; o.im.onerror = function () { o.e = "no"; }; o.im.src = Y.J.base + n + ".png"; }
    return o;
  }
  // La primera imagen lista; null si no hay ninguna; si una más específica todavía carga, espera (null) en vez de enseñar la general un instante.
  function contElegir(lista) {
    for (var i = 0; i < lista.length; i++) { var o = contEstado(lista[i]); if (!o || o.e === "no") continue; return o.e === "ok" ? o.im : null; }
    return null;
  }
  var PERMANENCIA = 6000;
  var VELOCIDAD = { trayecto: [0.004, 0.045] };
  Cont.SOL_ARRIBA = 190;   // px que sube el cielo de mañana/tarde para que se vea el sol (0 = como lo pintaste)
  // Vidrios de cada escena (en píxeles de la pantalla): ahí resbalan las gotas cuando llueve.
  var VIDRIOS = { ventana: [[124, 36, 516, 264]], trayecto: [[28, 40, 308, 248], [332, 40, 612, 248]] };
  var VIENTO = { trayecto: 0.45, ventana: 0.1, banca: 0.16 };
  // Nubes en pixel art (se dibujan a media resolución y se amplían x2 sin suavizar)
  function nubeSprite(sem, ancho) {
    var c = document.createElement("canvas"), w = ancho, h = Math.round(ancho * 0.34); c.width = w; c.height = h;
    var g = c.getContext("2d"), rnd = function (k) { var x = Math.sin(sem * 91.7 + k * 12.3) * 9137.1; return x - Math.floor(x); };
    g.fillStyle = "#fff";
    for (var k = 0; k < 7; k++) {
      var r = h * (0.28 + rnd(k) * 0.22), x = r + rnd(k + 9) * (w - 2 * r), y = h - r - rnd(k + 20) * h * 0.25;
      g.beginPath(); g.arc(Math.round(x), Math.round(y), Math.round(r), 0, 6.3); g.fill();
    }
    g.fillRect(Math.round(h * 0.3), h - Math.round(h * 0.3), w - Math.round(h * 0.6), Math.round(h * 0.3));
    return c;
  }
  var NUBES = null;
  function colorNube(hora, clima) {
    if (clima === "lluvia") return hora === "noche" ? [40, 46, 64, 0.85] : [96, 104, 122, 0.8];
    if (clima === "nublado") return hora === "noche" ? [52, 58, 84, 0.75] : [196, 200, 210, 0.75];
    return hora === "noche" ? [60, 70, 110, 0.5] : hora === "tarde" ? [255, 178, 160, 0.6] : [255, 244, 228, 0.7];
  }

  Cont.mostrar = function (escena, cb, quedarNegro) {
    var hora = Mu.amb.hora, clima = Y.clima(), t0 = 0, hecho = false, J = Y.J;
    var P = "ysd_cont_" + escena + "_", HC = "_" + hora + "_" + clima, H1 = "_" + hora;
    function cadena(capa) { return [P + capa + HC, P + capa + H1, P + capa]; }
    var LCIELO = [P + "cielo" + HC, P + "cielo" + H1, P + "cielo", "ysd_cont_cielo" + HC, "ysd_cont_cielo" + H1];
    var LLEJOS = cadena("lejos"), LMEDIO = cadena("medio"), LCERCA = cadena("cerca");
    var LARB = [cadena("arboles"), cadena("arboles2")], LRAMA = [cadena("rama"), cadena("rama2")];
    var VEL = VELOCIDAD[escena] || [0, 0];       // px por ms de la capa lejana y la media (el camión avanza; la ventana y la banca no)
    var llueve = clima === "lluvia", mv0 = !Motor.reducirMovimiento;
    // --- partículas propias de esta escena ---
    var lluvia = llueve ? Mu.crearLluvia({ ancho: W, alto: H, densidad: escena === "banca" ? 260 : 220, viento: VIENTO[escena], cae: "lado",
      sueloY0: escena === "banca" ? 282 : null, sueloY1: escena === "banca" ? 312 : null }) : null;
    var vidrio = [];                               // gotas en el vidrio: se quedan un rato y luego resbalan dejando rastro
    if (llueve && VIDRIOS[escena]) VIDRIOS[escena].forEach(function (r) { for (var k = 0; k < 26; k++) vidrio.push(gotaVidrio(r, true)); });
    function gotaVidrio(r, cualquiera) {
      return { r: r, x: r[0] + 3 + Math.random() * (r[2] - r[0] - 6), y: cualquiera ? r[1] + Math.random() * (r[3] - r[1]) : r[1] + Math.random() * 30,
        quieta: 400 + Math.random() * 3000, v: 0, rastro: 0, tam: Math.random() < 0.3 ? 2 : 1 };
    }
    if (!NUBES) NUBES = [nubeSprite(1, 70), nubeSprite(2, 54), nubeSprite(3, 90), nubeSprite(4, 62), nubeSprite(5, 80)];
    var nNubes = clima === "soleado" ? 3 : clima === "nublado" ? 5 : 6, cn = colorNube(hora, clima);
    var nubes = [];
    for (var k = 0; k < nNubes; k++) nubes.push({ s: NUBES[k % NUBES.length], x: Math.random() * W, y: 10 + Math.random() * (escena === "banca" ? 120 : 110), v: 0.004 + Math.random() * 0.006 });
    var tinte = document.createElement("canvas"); tinte.width = 200; tinte.height = 70;
    var pajaros = [], proxPajaros = 1500 + Math.random() * 3000, hojas = [], estrellas = [], fugaz = null, relampago = 0, proxRelampago = 6000 + Math.random() * 9000;
    if (hora === "noche" && !llueve) for (k = 0; k < 16; k++) estrellas.push({ x: Math.random() * W, y: Math.random() * 150, f: Math.random() * 6.28, v: 0.002 + Math.random() * 0.004 });

    function actualizar(dt) {
      t0 += dt; if (!mv0) return;
      if (lluvia) lluvia.paso(dt);
      vidrio.forEach(function (g, i) {
        if (g.quieta > 0) { g.quieta -= dt; if (g.quieta <= 0) g.v = 30 + Math.random() * 60; return; }
        g.y += g.v * dt / 1000; g.rastro = Math.min(14, g.rastro + g.v * dt / 1000);
        g.x += Math.sin(g.y / 9) * 0.05;
        if (g.y > g.r[3]) vidrio[i] = gotaVidrio(g.r, false);
      });
      nubes.forEach(function (n) { n.x += n.v * dt * (escena === "trayecto" ? 2.2 : 1); if (n.x > W + 20) { n.x = -n.s.width * 2 - 10; n.y = 10 + Math.random() * 110; } });
      if (hora !== "noche" && !llueve) {
        proxPajaros -= dt;
        if (proxPajaros <= 0) {                        // una parvada de 2 a 4 pájaros cruza el cielo
          var n = 2 + Math.floor(Math.random() * 3), y = 30 + Math.random() * 90, dir = Math.random() < 0.5 ? 1 : -1;
          for (var b = 0; b < n; b++) pajaros.push({ x: dir > 0 ? -20 - b * 16 : W + 20 + b * 16, y: y + (b % 2) * 8 + b * 3, v: dir * (0.05 + Math.random() * 0.015), f: Math.random() * 6 });
          proxPajaros = 7000 + Math.random() * 9000;
        }
      }
      pajaros = pajaros.filter(function (p) { p.x += p.v * dt; p.f += dt / 120; return p.x > -60 && p.x < W + 60; });
      if (escena === "banca" && !llueve && Math.random() < dt / 1400)          // hojas que se desprenden de la rama
        hojas.push({ x: 420 + Math.random() * 200, y: 30 + Math.random() * 30, vx: -0.02 - Math.random() * 0.03, vy: 0.025 + Math.random() * 0.02, f: Math.random() * 6 });
      hojas = hojas.filter(function (h) { h.x += h.vx * dt + Math.sin(h.f) * 0.3; h.y += h.vy * dt; h.f += dt / 300; return h.y < 300; });
      estrellas.forEach(function (e) { e.f += e.v * dt; });
      if (hora === "noche" && !llueve) {
        if (!fugaz && Math.random() < dt / 16000) fugaz = { x: 80 + Math.random() * 400, y: 10 + Math.random() * 60, t: 0 };
        if (fugaz) { fugaz.t += dt; if (fugaz.t > 700) fugaz = null; }
      }
      if (llueve) { proxRelampago -= dt; if (proxRelampago <= 0) { relampago = 1; proxRelampago = 9000 + Math.random() * 14000; } relampago = Math.max(0, relampago - dt / 260); }
    }
    function capaScroll(ctx, img, vel, t) {
      if (!img) return;
      var o = Math.floor((t * vel) % W); ctx.drawImage(img, -o, 0); if (o) ctx.drawImage(img, W - o, 0);
    }

    function cerrar() {
      if (hecho || t0 < PERMANENCIA) return; hecho = true;   // los primeros 6 s no se puede salir
      Mu.fundido(true, 300, function () { Mu.modo = null; if (quedarNegro) { if (cb) cb(); } else Mu.fundido(false, 300, function () { if (cb) cb(); }); });
    }
    Y.sr.textContent = TEXTOS[escena][clima] + " Quédate un momento; luego pulsa cualquier tecla para volver.";
    Mu.fundido(true, 300, function () {
      Mu.fundido(false, 300, null);
      Mu.modo = {
        actualizar: actualizar,
        tecla: function (ev) { if (ev.key === "Tab") return false; cerrar(); return true; },
        clic: cerrar,
        dibujar: function (ctx) {
          var mv = mv0 ? 1 : 0, t = J.t, cielo = contElegir(LCIELO), lejos = contElegir(LLEJOS), cerca = contElegir(LCERCA), medio = contElegir(LMEDIO);
          var viento = llueve ? 380 : 750, cuadro = mv ? Math.floor(t / viento) % 2 : 0;
          var arb = contElegir(LARB[cuadro]) || contElegir(LARB[0]), rama = contElegir(LRAMA[cuadro]) || contElegir(LRAMA[0]);
          ctx.imageSmoothingEnabled = false;
          // 1. cielo
          if (cielo) {
            // el sol de mañana y tarde está pegado al borde de abajo y los edificios lo tapan: subimos la imagen (Cont.SOL_ARRIBA px)
            var dy = hora !== "noche" && !llueve ? Cont.SOL_ARRIBA : 0;
            if (dy) ctx.drawImage(cielo, 0, cielo.height - 2, cielo.width, 2, 0, H - dy, W, dy);
            ctx.drawImage(cielo, 0, -dy);
          } else {
            var c = CIELO[hora] || CIELO.tarde, g = ctx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
          }
          // 2. estrellas que titilan, estrella fugaz
          estrellas.forEach(function (e) { var a = 0.35 + 0.65 * Math.abs(Math.sin(e.f)); ctx.fillStyle = "rgba(240,244,255," + a.toFixed(2) + ")"; ctx.fillRect(Math.round(e.x), Math.round(e.y), 2, 2); });
          if (fugaz) { var fp = fugaz.t / 700; ctx.fillStyle = "rgba(255,255,255," + (1 - fp).toFixed(2) + ")"; for (var q = 0; q < 10; q++) ctx.fillRect(Math.round(fugaz.x + fp * 160 - q * 4), Math.round(fugaz.y + fp * 50 - q * 1.25), 2, 1); }
          // 3. nubes que se mueven
          nubes.forEach(function (n) {
            var tc = tinte.getContext("2d"); tinte.width = n.s.width; tinte.height = n.s.height;
            tc.drawImage(n.s, 0, 0); tc.globalCompositeOperation = "source-in"; tc.fillStyle = "rgb(" + cn[0] + "," + cn[1] + "," + cn[2] + ")"; tc.fillRect(0, 0, tinte.width, tinte.height);
            ctx.globalAlpha = cn[3]; ctx.drawImage(tinte, Math.round(n.x), Math.round(n.y), n.s.width * 2, n.s.height * 2); ctx.globalAlpha = 1;
          });
          // 4. pájaros (2 cuadros: alas arriba / abajo)
          pajaros.forEach(function (p) {
            var x = Math.round(p.x), y = Math.round(p.y + Math.sin(p.f * 0.5) * 3), arriba = Math.sin(p.f) > 0;
            ctx.fillStyle = hora === "tarde" ? "#3a2440" : "#2e3346";
            ctx.fillRect(x - 1, y, 2, 2);
            if (arriba) { ctx.fillRect(x - 5, y - 2, 4, 2); ctx.fillRect(x + 1, y - 2, 4, 2); ctx.fillRect(x - 7, y - 4, 2, 2); ctx.fillRect(x + 5, y - 4, 2, 2); }
            else { ctx.fillRect(x - 5, y, 4, 2); ctx.fillRect(x + 1, y, 4, 2); ctx.fillRect(x - 7, y + 2, 2, 2); ctx.fillRect(x + 5, y + 2, 2, 2); }
          });
          // 5. lejos y medio (el camión avanza), árboles con viento
          capaScroll(ctx, lejos, VEL[0] * mv, t);
          capaScroll(ctx, medio, VEL[1] * mv, t);
          capaScroll(ctx, arb, VEL[1] * mv, t);
          // 6. lluvia de afuera (detrás del vidrio en la ventana y el camión; en la banca va adelante, después)
          if (lluvia && escena !== "banca") lluvia.dibujar(ctx);
          // 7. lo de cerca (marco, banca) y la rama
          var temblor = mv && VEL[1] ? Math.round(Math.sin(t / 180) * 0.6) : 0;    // en el camión, un temblor leve
          if (cerca) ctx.drawImage(cerca, 0, temblor);
          if (rama) ctx.drawImage(rama, 0, 0);
          hojas.forEach(function (h) { ctx.fillStyle = Math.sin(h.f) > 0 ? "#7aa84c" : "#5c8a3c"; ctx.fillRect(Math.round(h.x), Math.round(h.y), 3, 2); });
          if (lluvia && escena === "banca") lluvia.dibujar(ctx);
          // 8. gotas en el vidrio
          if (vidrio.length) {
            vidrio.forEach(function (gv) {
              ctx.save(); ctx.beginPath(); ctx.rect(gv.r[0], gv.r[1] + temblor, gv.r[2] - gv.r[0], gv.r[3] - gv.r[1]); ctx.clip();
              var x = Math.round(gv.x), y = Math.round(gv.y) + temblor;
              if (gv.rastro > 1) { ctx.fillStyle = "rgba(200,220,245,.22)"; ctx.fillRect(x, Math.round(y - gv.rastro), 1, Math.round(gv.rastro)); }
              ctx.fillStyle = "rgba(225,238,255,.55)"; ctx.fillRect(x, y, gv.tam, gv.tam + 1);
              ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(x, y, 1, 1);
              ctx.restore();
            });
          }
          if (relampago > 0) { ctx.fillStyle = "rgba(230,236,255," + (relampago * 0.35).toFixed(2) + ")"; ctx.fillRect(0, 0, W, H); }
          // texto (Cont.sinTexto = true lo quita: tools/entregar_bases.py lo usa para sacar las imágenes limpias)
          if (!Cont.sinTexto) {
            ctx.fillStyle = "rgba(11,15,26,.7)"; ctx.fillRect(0, H - 54, W, 54);
            ctx.fillStyle = "#f5f5f5"; ctx.font = "15px 'Open Sans', sans-serif"; ctx.textAlign = "center";
            ctx.fillText(TEXTOS[escena][clima], W / 2, H - 30);
            ctx.fillStyle = "#8aa0d0"; ctx.font = "12px 'Open Sans', sans-serif";
            ctx.fillText(t0 >= PERMANENCIA ? "Pulsa Z (o cualquier tecla, o toca la pantalla) para volver" : "Quédate un momento…", W / 2, H - 12); ctx.textAlign = "left";
          }
        }
      };
    });
  };

  /* ============================== MINI-JUEGOS ============================== */
  // Cada uno toma el lienzo, se puede omitir con Esc y fallar nunca castiga fuerte (carga +1 como máximo).
  var Mini = Y.Mini = {};
  var DEFS = {
    1: { titulo: "Esquivar roces", ayuda: "Muévete con las flechas (o con el joystick) para pasar entre la gente sin rozar a nadie." },
    2: { titulo: "Esconder la hoja", ayuda: "Pulsa Z, espacio o toca la pantalla muchas veces para doblar la hoja antes de que llegue Mamá." },
    3: { titulo: "Ritmo de risas", ayuda: "Pulsa Z, espacio o toca cuando la risa cruce la línea. Ríete en el momento justo." },
    4: { titulo: "Saltar escenas", ayuda: "Mantén Z, espacio o el dedo para dejar pasar el día. Suelta si quieres. No hay prisa." }
  };

  Mini.jugar = function (ruta, cb) {
    var J = Y.J, def = DEFS[ruta], t = 0, fase = "intro", resultado = null, hecho = false, k = {}, ptr = null;
    var tiempo = ruta === 4 ? 7000 : ruta === 2 ? 7000 : 18000;
    Mu.bloq++;
    var est = { x: W / 2, toques: 0, prog: 0, notas: [], hits: 0, falla: 0, sig: 0, gente: [], mama: W + 40, hold: 0 };
    var simp = Motor.reducirMovimiento;
    function terminar(ok, omitido) {
      if (hecho) return; hecho = true;
      resultado = ok; fase = "fin"; t = 0;
      Y.sr.textContent = omitido ? "Mini-juego omitido." : ok ? "Lo lograste." : "No salió, y está bien.";
      setTimeout(function () { Mu.modo = null; Mu.bloq--; Mu.fundido(false, 200, null); if (cb) cb(ok || omitido); }, 1400);
    }
    function accion() {
      if (fase === "intro") { fase = "juego"; t = 0; return; }
      if (fase !== "juego") return;
      if (ruta === 2) { est.toques++; est.prog = Math.min(1, est.prog + 0.09); Au.sfx("clic"); }
      if (ruta === 3) {
        var cerca = est.notas.filter(function (n) { return !n.hecha && Math.abs(n.y - 262) < 34; })[0];
        if (cerca) { cerca.hecha = true; cerca.ok = true; est.hits++; Y.Son.tono(520 + est.hits * 40, 0.12, "triangle", 0.15); }
        else { est.falla++; Y.Son.tono(180, 0.1, "triangle", 0.1); }
      }
    }
    // notas de ritmo, bien separadas y a un ritmo constante (sin parpadeos)
    for (var i = 0; i < 10; i++) est.notas.push({ y: -40 - i * 120, hecha: false, ok: false });
    for (var g = 0; g < 14; g++) est.gente.push({ x: 40 + (g * 97) % 560, y: -30 - g * 74, v: 60 + (g % 4) * 18, s: g % 3 });

    Y.sr.textContent = def.titulo + ". " + def.ayuda + " Esc para omitir.";
    Mu.fundido(true, 250, function () {
      Mu.fundido(false, 250, null);
      Mu.modo = {
        tecla: function (ev) {
          if (ev.key === "Escape" || ev.key === "s" && fase === "intro") { terminar(true, true); return true; }
          if (ev.key === "ArrowLeft" || ev.key === "a") { k.i = true; return true; }
          if (ev.key === "ArrowRight" || ev.key === "d") { k.d = true; return true; }
          if (ev.key === "z" || ev.key === "Z" || ev.key === " " || ev.key === "Enter") { if (!ev.repeat || ruta === 4) { k.z = true; if (!ev.repeat) accion(); } return true; }
          return false;
        },
        arriba: function (ev) {
          if (ev.key === "ArrowLeft" || ev.key === "a") k.i = false;
          if (ev.key === "ArrowRight" || ev.key === "d") k.d = false;
          if (ev.key === "z" || ev.key === "Z" || ev.key === " " || ev.key === "Enter") k.z = false;
        },
        puntero: function (ev, c) {
          var r = c.getBoundingClientRect(); ptr = (ev.clientX - r.left) / r.width * W;
          k.z = true; accion(); setTimeout(function () { k.z = false; if (ruta !== 1) ptr = null; }, ruta === 4 ? 1500 : 120);
        },
        clic: function () {},
        actualizar: function (dt) {
          if (fase === "intro") return;
          if (fase === "fin") { t += dt; return; }
          t += dt;
          if (ruta === 1) {
            var v = 170 * dt / 1000;
            if (ptr != null) { est.x += clamp(ptr - est.x, -v, v); }
            else est.x += ((k.d ? 1 : 0) - (k.i ? 1 : 0)) * v;
            est.x = clamp(est.x, 24, W - 24);
            est.gente.forEach(function (p) {
              p.y += p.v * dt / 1000;
              if (!p.toco && Math.abs(p.x - est.x) < 22 && Math.abs(p.y - 300) < 30) { p.toco = true; est.falla++; Y.Son.tono(160, 0.1, "triangle", 0.1); }
            });
            if (t > tiempo) terminar(est.falla <= 3);
          } else if (ruta === 2) {
            est.prog = Math.max(0, est.prog - 0.12 * dt / 1000);
            est.mama = W + 40 - (W - 150) * (t / tiempo);
            if (est.prog >= 1) terminar(true); else if (t > tiempo) terminar(false);
          } else if (ruta === 3) {
            est.notas.forEach(function (n) {
              n.y += 120 * dt / 1000;
              if (!n.hecha && n.y > 310) { n.hecha = true; est.falla++; }
            });
            if (est.notas.every(function (n) { return n.hecha; })) terminar(est.hits >= 6);
          } else if (ruta === 4) {
            if (k.z || ptr != null) est.prog = Math.min(1, est.prog + dt / 4500);
            if (est.prog >= 1) terminar(true);
          }
        },
        dibujar: function (ctx) {
          var tp = J.t, mc = J.sprites.ysd_per_mc_walk;
          ctx.fillStyle = ruta === 1 ? "#1f2a44" : ruta === 2 ? "#3a2a22" : ruta === 3 ? "#2e2a5a" : "#2b2e36"; ctx.fillRect(0, 0, W, H);
          ctx.font = "bold 20px 'Open Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#f5f5f5";
          if (fase === "intro") {
            ctx.fillText(def.titulo, W / 2, 120);
            ctx.font = "15px 'Open Sans', sans-serif"; wrap(ctx, def.ayuda, W / 2, 160, 460, 22);
            ctx.fillStyle = "#f0cf7a"; ctx.fillText("Pulsa Z, espacio o toca para empezar. Esc para omitir.", W / 2, 280); ctx.textAlign = "left"; return;
          }
          if (ruta === 1) {
            ctx.fillStyle = "#2c3a5e"; ctx.fillRect(0, 0, W, 330);
            est.gente.forEach(function (p) {
              var sp = J.sprites["ysd_per_comp_" + "abc"[p.s] + "_2f"]; if (sp && p.y > -48 && p.y < H) ctx.drawImage(sp.img, 0, 0, 32, 48, Math.round(p.x - 16), Math.round(p.y - 48), 32, 48);
            });
            ctx.drawImage(mc.img, 32, 96, 32, 48, Math.round(est.x - 16), 252, 32, 48);
            ctx.textAlign = "left"; ctx.font = "14px 'Open Sans', sans-serif"; ctx.fillStyle = "#f5f5f5"; ctx.fillText("Roces: " + est.falla, 14, 24);
            barra(ctx, t / tiempo);
          } else if (ruta === 2) {
            ctx.fillStyle = "#5a3d2a"; ctx.fillRect(0, 230, W, 130);
            var o = J.sprites.ysd_obj_hoja; if (o) ctx.drawImage(o.img, 0, 0, 32, 32, 120, 200 - est.prog * 40, 96, 96);
            var mm = J.sprites.ysd_per_mama_2f; if (mm) ctx.drawImage(mm.img, 0, 0, 32, 48, Math.round(est.mama), 190, 64, 96);
            ctx.fillStyle = "#f5f5f5"; ctx.font = "14px 'Open Sans', sans-serif"; ctx.textAlign = "left"; ctx.fillText("Hoja doblada", 14, 24);
            ctx.fillStyle = "#333"; ctx.fillRect(14, 32, 220, 12); ctx.fillStyle = "#6cc58a"; ctx.fillRect(14, 32, 220 * est.prog, 12);
            barra(ctx, t / tiempo);
          } else if (ruta === 3) {
            ctx.strokeStyle = "#f0cf7a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(220, 262); ctx.lineTo(420, 262); ctx.stroke();
            ctx.font = "bold 22px 'Open Sans', sans-serif"; ctx.textAlign = "center";
            est.notas.forEach(function (n) { if (n.y > -20 && n.y < H) { ctx.fillStyle = n.hecha ? (n.ok ? "#6cc58a" : "#555") : "#f5f5f5"; ctx.fillText("jaja", 320, n.y); } });
            ctx.textAlign = "left"; ctx.font = "14px 'Open Sans', sans-serif"; ctx.fillStyle = "#f5f5f5"; ctx.fillText("Risas: " + est.hits + " de 10", 14, 24);
          } else {
            var n = Math.floor(est.prog * 6);
            ctx.fillStyle = "#3a3d46"; ctx.fillRect(220, 90, 200, 140);
            ctx.fillStyle = "#f5f5f5"; ctx.font = "bold 18px 'Open Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillText("Alarma. Mochila. Puerta.", 320, 150); ctx.fillText("Otro día igual.", 320, 185);
            ctx.font = "14px 'Open Sans', sans-serif"; ctx.fillStyle = "#9aa0ad"; ctx.fillText("Día " + (n + 1) + " de 7", 320, 215);
            ctx.fillStyle = "#333"; ctx.fillRect(170, 270, 300, 12); ctx.fillStyle = "#9aa0ad"; ctx.fillRect(170, 270, 300 * est.prog, 12);
            ctx.textAlign = "left";
          }
          if (fase === "fin") {
            ctx.fillStyle = "rgba(11,15,26,.7)"; ctx.fillRect(0, 140, W, 70); ctx.fillStyle = "#f5f5f5"; ctx.font = "bold 20px 'Open Sans', sans-serif"; ctx.textAlign = "center";
            ctx.fillText(resultado ? "Lo lograste." : "No salió, y está bien.", W / 2, 183); ctx.textAlign = "left";
          }
        }
      };
    });
  };
  function barra(ctx, p) { ctx.fillStyle = "#333"; ctx.fillRect(14, H - 20, W - 28, 6); ctx.fillStyle = "#8aa0d0"; ctx.fillRect(14, H - 20, (W - 28) * clamp(p, 0, 1), 6); }
  function wrap(ctx, texto, x, y, ancho, lh) {
    var pal = texto.split(" "), ln = "";
    pal.forEach(function (p) { var t = ln + p + " "; if (ctx.measureText(t).width > ancho && ln) { ctx.fillText(ln, x, y); y += lh; ln = p + " "; } else ln = t; });
    ctx.fillText(ln, x, y);
  }

  /* ============================== LIBRETA ============================== */
  var Lib = Y.Libreta = {};
  var FRASES = [
    { r: 1, t: "Hoy me escondí de todos." }, { r: 2, t: "Hoy me encerré un rato. Mañana abro la puerta un poco." },
    { r: 3, t: "Hoy hice reír a todos. Nadie se dio cuenta." }, { r: 4, t: "Hoy no pasó nada. Y no sé si eso es bueno." },
    { c: function (s) { return s.apoyo >= 1; }, t: "Hoy me sentí escuchado." },
    { c: function (s) { return s.intentos > 0; }, t: "Hoy hablé con alguien y no fue tan malo." },
    { c: function (s) { return s.estamina <= 2; }, t: "Hoy no tuve fuerzas para casi nada." },
    { c: function (s) { return s.carga >= 4; }, t: "Hoy fue pesado, pero llegué hasta aquí." },
    { t: "Mañana quizá pueda pedir ayuda." }, { t: "Hoy descansé un poco y se sintió bien." }
  ];
  Lib.noche = function (fin) {
    var s = Y.s, op = [];
    FRASES.forEach(function (f) { if (op.length < 3 && ((f.r && f.r === s.ruta) || (f.c && f.c(s)))) op.push(f.t); });
    FRASES.forEach(function (f) { if (op.length < 3 && !f.r && !f.c) op.push(f.t); });
    Mu.fundido(true, 1, null);
    D.menu({ titulo: "Libreta de MC", html: '<div class="g-callout soft"><strong>Libreta.</strong> Antes de dormir anotas una frase. Solo una.</div>' },
      op.map(function (t) { return { t: t, f: function () { s.libreta.push({ dia: s.dia, t: t }); fin(); } }; })
        .concat([{ t: "No escribir hoy", f: fin }]));
  };
  Lib.html = function () {
    var s = Y.s, l = s && s.libreta || [];
    if (!l.length) return '<p class="g-sub">La libreta está vacía. Cada noche podrás anotar una frase.</p>';
    return '<ul class="ysd-lista">' + l.map(function (e) { return "<li><strong>Día " + e.dia + ".</strong> " + esc(e.t) + "</li>"; }).join("") + "</ul>";
  };

  /* ============================== TARJETAS ============================== */
  var Tar = Y.Tarjetas = {};
  Tar.LISTA = [
    { id: "que_es", t: "¿Qué es la depresión?", x: ["La depresión es una condición de salud, no una debilidad ni un capricho.", "Cambia cómo te sientes, cómo piensas y cuánta energía tienes. Es común en la adolescencia.", "Tiene tratamiento y mejora con apoyo."] },
    { id: "senales", t: "Señales que a veces se notan", x: ["Tristeza o vacío que dura semanas. Perder el interés en lo que antes gustaba. Cansancio casi todo el tiempo.", "Dormir mucho o muy poco. Cambios en el apetito. Costar concentrarse. Alejarte de la gente. Sentir que no vales.", "Una sola señal no es un diagnóstico. Si varias duran más de dos semanas, vale la pena hablarlo con alguien."] },
    { id: "mito_triste", t: "Mito: «solo es tristeza»", x: ["Realidad: la tristeza pasa y suele tener un motivo. La depresión dura, pesa y a veces no tiene un motivo claro.", "«Échale ganas» no la quita, igual que no se quita una gripe con fuerza de voluntad."] },
    { id: "mito_atencion", t: "Mito: «lo hace para llamar la atención»", x: ["Realidad: mucha gente lo esconde. Sonreír, hacer chistes o decir «estoy bien» puede ser la forma de taparlo."] },
    { id: "hablar_amigo", t: "Cómo hablar con un amigo", x: ["Escucha sin interrumpir ni dar sermón. Di algo como «me importas y aquí estoy».", "Pregunta cómo está. Si no responde, vuelve a intentarlo otro día.", "Ofrécete a acompañarlo a hablar con un adulto de confianza. Y cuida también de ti."] },
    { id: "si_te_cuentan", t: "Si alguien te cuenta", x: ["Agradece que confió en ti. Escucha antes de aconsejar.", "No prometas guardar un secreto si hay riesgo para su seguridad. Ayuda a que lo sepa un adulto de confianza o un profesional."] },
    { id: "a_medias", t: "Pedir ayuda a medias también cuenta", x: ["A veces la primera persona no sabe qué responder. Eso no significa que lo que sientes no importe.", "Intenta con otra persona: un maestro, la orientadora, un familiar. Cada intento suma."] },
    { id: "pausa", t: "Las pausas ayudan", x: ["Respirar despacio, mirar por la ventana o salir a caminar no curan nada, pero bajan la carga un rato.", "Son un respiro, no un reemplazo de la ayuda."] },
    { id: "profesional", t: "Cuándo buscar ayuda profesional", x: ["Si las señales duran más de dos semanas o afectan la escuela, el sueño o cómo te llevas con los demás, habla con un médico o un psicólogo.", "Si sientes que no puedes más o piensas en hacerte daño, busca ayuda ahora: llama al 911 o a la Línea de la Vida, 800 911 2000."] },
    { id: "lineas", t: "Dónde pedir ayuda", x: ["En la escuela: orientación, tutores o un maestro de confianza. En casa: un familiar. En tu servicio de salud: médico o psicólogo.", "Línea de la Vida (México): 800 911 2000. Emergencias: 911."] }
  ];
  Tar.desbloquear = function (id) {
    var P = Est.prog; if (P.tarjetas[id]) return;
    P.tarjetas[id] = 1; Est.guardarProg();
    var t = Tar.LISTA.filter(function (x) { return x.id === id; })[0];
    if (t && Y.UI && Y.UI.toast) Y.UI.toast("Nueva tarjeta: " + t.t);
  };
  Tar.html = function () {
    var P = Est.prog.tarjetas;
    return Tar.LISTA.map(function (c) {
      if (!P[c.id]) return '<div class="ysd-tarjeta bloq"><h3>???</h3><p>Se desbloquea al jugar.</p></div>';
      return '<div class="ysd-tarjeta"><h3>' + esc(c.t) + "</h3>" + c.x.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "</div>";
    }).join("");
  };

  /* ============================== MAPA DE APOYOS ============================== */
  Y.Apoyos = { html: function () {
    var s = Y.s; if (!s || !s.ruta) return '<p class="g-sub">Aún no hay a quién acercarte. Llegará.</p>';
    var li = F.PUESTOS[s.ruta].map(function (p) {
      var id = p[0], res = s.resultados && s.resultados[id], visto = s.apoyosVistos && s.apoyosVistos[id];
      var sim = res === "funciona" ? "● te escuchó" : res === "medias" ? "◐ ayudó a medias" : res === "bloquea" ? "○ no supo cómo ayudar" : visto ? "· hablaron" : "· aún no";
      return "<li><strong>" + esc(F.PERS[id].n.charAt(0).toUpperCase() + F.PERS[id].n.slice(1)) + "</strong>: " + sim + "</li>";
    }).join("");
    return '<p class="g-sub">Tus apoyos: ● te escuchó · ◐ a medias · ○ no supo · aún no.</p><ul class="ysd-lista">' + li + "</ul>";
  } };
})();
