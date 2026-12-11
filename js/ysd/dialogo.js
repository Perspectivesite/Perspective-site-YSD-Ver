// «¿Y si se descubre todo?»: lector del guion (nodos compilados), cuadros de diálogo con retrato y menús del panel.
(function () {
  "use strict";
  var Y = window.YSD = window.YSD || {}, Est = Y.Est, Mu = Y.Mundo, D = Y.Dialogo = {};
  var G = window.YSD_GUION || { nodos: {}, msgs: [] };
  var area, panel, sr, N, R = null, P = null;     // R: lector activo; P: menú activo
  var IMG = "../assets/ysd/ysd_ret_";
  var VOCES = { "MC": "tu", "Mamá": "carmen", "Papá": "mateo", "Iker": "valeria", "Maestra": "prof", "Orientadora": "prof",
    "Psicóloga": "prof", "Tía": "carmen", "Primo": "valeria", "Narración": "narra" };
  var RET = { "MC": "mc", "Mamá": "mama", "Papá": "papa", "Iker": "iker", "Maestra": "maestra", "Orientadora": "orientadora",
    "Psicóloga": "psicologa", "Tía": "tia" };

  D.nodos = G.nodos; D.msgs = G.msgs;
  D.init = function (a, p, s) {
    area = a; panel = p; sr = s;
    N = D.N = Motor.Novela({ area: a, panel: p, sr: s, nodos: {}, tipos: {}, voces: VOCES });
    panel.addEventListener("click", clic);
    area.addEventListener("keydown", tecla);
  };
  D.vel = function () { return [54, 32, 14][Est.cfg.vel == null ? 1 : Est.cfg.vel]; };
  D.activo = function () { return !!(R || P); };

  /* ---------- Cuadros ---------- */
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  D.esc = esc;
  function retrato(q, expr) {
    var id = RET[q]; if (!id) return "";
    var src = IMG + id + "_" + (expr || "neutro") + ".png", fb = IMG + id + "_neutro.png";
    return '<img class="ysd-ret px" alt="" width="106" height="106" src="' + src + '" data-fb="' + (src === fb ? "" : fb) + '" ' +
      'onerror="if(this.dataset.fb){var f=this.dataset.fb;this.dataset.fb=\'\';this.src=f}else{this.style.display=\'none\'}">';
  }
  D.cuadro = function (q, texto, expr, cls) {
    var nom = q === "Narración" ? "" : q;
    return '<div class="ysd-fila">' + retrato(q, expr) + N.caja(nom, texto, "", cls || (q === "Narración" ? " d-pens" : "")) + "</div>";
  };
  D.hablar = function () { N.hablar({ ms: D.vel }); };

  function escribiendo() { var b = panel.querySelector("[data-esperar]"); return !!b && b.style.visibility === "hidden"; }

  /* ---------- Condiciones ---------- */
  function alcance() {
    var s = Y.s, o = { ruta: s.ruta, dia: s.dia, estamina: s.estamina, carga: s.carga, apoyo: s.apoyo, recaidas: s.recaidas,
      sostenidos: s.sostenidos, clima: Y.clima ? Y.clima() : "soleado" };
    Object.keys(s.flags).forEach(function (k) { o[k] = s.flags[k]; });
    Object.keys(s.cal).forEach(function (k) { o[k] = s.cal[k]; });
    return o;
  }
  D.ev = function (expr) {
    try { return !!new Function("s", "with(s){return (" + expr + ");}")(alcance()); } catch (e) { return false; }
  };

  /* ---------- Lector ---------- */
  // D.correr(id, fin, opc): ejecuta el nodo id (y los que enlace). fin(resultado) cuando termina o se interrumpe.
  // opc.pausa: muestra siempre el botón de pausa (eventos sensibles).
  D.correr = function (id, fin, opc) {
    if (!G.nodos[id]) { console.warn("nodo inexistente", id); if (fin) fin("falta"); return; }
    if (R) { var a = arguments, t = setInterval(function () { if (!R) { clearInterval(t); D.correr.apply(null, a); } }, 120); return; }   // no pisar el diálogo en curso
    R = { id: id, ops: G.nodos[id], pc: 0, fin: fin, opc: opc || {}, vistas: 0 };
    Mu.bloq++; Y.Audio.bajar(true);
    paso();
  };
  D.cerrado = function () { return !R; };

  function terminar(res) {
    if (!R) return;
    var f = R.fin; R = null;
    Mu.bloq = Math.max(0, Mu.bloq - 1); Y.Audio.bajar(false);
    if (D.alCerrar) D.alCerrar();
    if (f) f(res);
  }
  D.abortar = function (res) { if (R) R.fin = null; terminar(res || "abortado"); };

  function saltar(id) {
    if (!G.nodos[id]) { terminar("falta"); return; }
    R.id = id; R.ops = G.nodos[id]; R.pc = 0; paso();
  }

  function pausaHtml() {
    return R.opc.pausa ? '<button class="g-btn ghost ysd-pausa" data-accion="pausa">Pausar y salir de esta escena</button>' : "";
  }

  function paso() {
    if (!R) return;
    var op = R.ops[R.pc++];
    if (!op) return terminar();
    switch (op.t) {
      case "d": case "n": return linea(op);
      case "o": return opciones(op);
      case "ir":
        if (/^cal[1-7]$/.test(op.a)) return terminar("beat:" + op.a);
        return saltar(op.a);
      case "si": if (D.ev(op.c)) return saltar(op.a); return paso();
      case "c": return comando(op);
    }
    paso();
  }

  function linea(op) {
    var q = op.t === "n" ? "Narración" : op.q, x = op.x;
    if (sr) sr.textContent = (q === "Narración" ? "" : q + ": ") + Motor.huecos(x).sr;
    var ult = !R.ops[R.pc] || R.ops[R.pc].t === "c" && !R.ops[R.pc + 1];
    N.pintar(D.cuadro(q, x, op.r) + '<button class="g-btn" data-esperar data-accion="sig">Continuar</button>' + pausaHtml(), true);
    D.hablar();
  }

  function opciones(op) {
    var ops = op.o.filter(function (o) { return !o.c || D.ev(o.c); });
    if (!ops.length) return paso();
    R.opciones = ops; R.opOp = op;
    var h = ops.map(function (o, k) {
      return '<button class="g-btn ghost d-op" data-accion="op" data-i="' + k + '"><span class="ysd-num">' + (k + 1) + '</span> ' + esc(o.x) + "</button>";
    }).join("");
    N.pintar('<div class="d-ops" data-esperar role="group" aria-label="¿Qué haces?">' + h + "</div>" + pausaHtml(), true);
    if (sr) sr.textContent = "Elige: " + ops.map(function (o, k) { return (k + 1) + ", " + o.x; }).join(". ");
    // sin texto que escribir: los botones aparecen ya
    var d = panel.querySelector("[data-esperar]"); if (d) d.style.visibility = "";
    var b = panel.querySelector(".d-op"); if (b) b.focus({ preventScroll: true });
  }

  function elegir(i) {
    var o = R.opciones && R.opciones[i]; if (!o) return;
    var op = R.opOp; R.opciones = null;
    (o.e || []).forEach(function (e) { Y.efecto(e[0], e[1], e[2]); });
    if (Y.alOpcion) Y.alOpcion(o, R.id);
    if (!R) return;                          // un efecto puede cerrar la partida (estamina en 0)
    if (o.a === ".") return paso();
    saltar(o.a);
  }

  function comando(op) {
    var a = (op.a || "").trim();
    switch (op.n) {
      case "musica": Y.Audio.musica(a); break;
      case "sfx": Y.Audio.sfx(a); break;
      case "dar": if (Y.dar) Y.dar(a); break;
      case "logro": Est.logro(a); break;
      case "emote": var me = /^(\S+)\s+(\S+)$/.exec(a); if (me) Mu.emote(me[1], me[2]); break;
      case "set": var m = /^([a-z]+)\s*=\s*(.+)$/.exec(a); if (m && Y.fijar) Y.fijar(m[1], D.ev(m[2]) ? 1 : 0, m[2]); break;
      case "calcular_ruta": Y.calcularRuta(); break;
      case "ir_ruta": return saltar("r" + Y.s.ruta + "_" + a);
      case "final": return terminar("final:" + a);
      case "fade": Mu.fundido(true, 700, function () { setTimeout(function () { paso(); }, 300); }); return;
      case "espera": setTimeout(function () { if (R) paso(); }, Motor.reducirMovimiento ? 100 : +a || 600); return;
      case "rotulo": N.pintar("<p></p>", true); Mu.rotulo(a, 2000, true, function () { if (R) paso(); }); return;
    }
    paso();
  }

  function siguiente() { if (R) paso(); }

  /* ---------- Menús del panel ---------- */
  // opciones: [{t, f (se ejecuta al elegir), off (texto si no se puede), nota}]; cfg: {titulo, html, cancelar}
  D.menu = function (cfg, opciones) {
    P = { op: opciones, cancelar: cfg.cancelar, titulo: cfg.titulo };
    Mu.bloq++;
    var h = (cfg.html || "") + '<div class="d-ops" role="group" aria-label="' + esc(cfg.titulo || "Opciones") + '">' +
      opciones.map(function (o, k) {
        return '<button class="g-btn ghost d-op" data-accion="mop" data-i="' + k + '"' + (o.off ? ' aria-disabled="true"' : "") + '><span class="ysd-num">' + (k + 1) + "</span> " + esc(o.t) +
          (o.off ? ' <small class="ysd-off">(' + esc(o.off) + ")</small>" : "") + "</button>";
      }).join("") + "</div>" + (cfg.cancelar ? '<button class="g-btn" data-accion="mcan">Volver</button>' : "");
    N.pintar(h, true);
    if (cfg.sr && sr) sr.textContent = cfg.sr;
    var b = panel.querySelector(".d-op"); if (b) b.focus({ preventScroll: true });
  };
  function cerrarMenu() { P = null; Mu.bloq = Math.max(0, Mu.bloq - 1); }
  D.cerrarMenu = cerrarMenu;
  D.menuAbierto = function () { return !!P; };

  // Una sola caja de texto con botón (para avisos del sistema)
  D.aviso = function (html, boton, cb) {
    Mu.bloq++;
    N.pintar('<div class="g-callout">' + html + '</div><button class="g-btn" data-accion="aviso">' + esc(boton || "Continuar") + "</button>", true);
    P = { aviso: cb };
    var b = panel.querySelector('[data-accion="aviso"]'); if (b) b.focus({ preventScroll: true });
  };

  /* ---------- Entrada ---------- */
  function clic(ev) {
    var b = ev.target.closest("[data-accion]");
    if (R && N.clic(ev)) return;
    if (!b) return;
    var acc = b.getAttribute("data-accion");
    if (acc === "sig") siguiente();
    else if (acc === "op" && R) elegir(+b.getAttribute("data-i"));
    else if (acc === "pausa" && R) { Y.Audio.sfx("pausa"); terminar("pausa"); }
    else if (acc === "mop" && P) {
      var o = P.op[+b.getAttribute("data-i")]; if (!o || o.off) return;
      cerrarMenu(); o.f();
    } else if (acc === "mcan" && P) { var c = P.cancelar; cerrarMenu(); if (c) c(); }
    else if (acc === "aviso" && P) { var cb = P.aviso; cerrarMenu(); if (cb) cb(); }
  }

  var CEL = { "Celular": 1, "Mensajes": 1, "Mensaje": 1, "Responder": 1 };
  function tecla(ev) {
    var z = ev.key === "z" || ev.key === "Z";
    if (R) {
      if (ev.key === "Escape" && R.opc.pausa) { ev.preventDefault(); Y.Audio.sfx("pausa"); terminar("pausa"); return; }
      if (R.opciones && /^[1-9]$/.test(ev.key)) { ev.preventDefault(); elegir(+ev.key - 1); return; }
      if (!(z || ev.key === "Enter" || ev.key === " ")) return;
      if (escribiendo()) { ev.preventDefault(); N.saltar(); } else if (z && !R.opciones) { ev.preventDefault(); siguiente(); }
      return;
    }
    if (P) {
      var k = (ev.key || "").toLowerCase();
      // C cierra el celular (desde cualquiera de sus pantallas) y M el menú de pausa
      if (k === "c" && CEL[P.titulo] || k === "m" && P.titulo === "Menú") { ev.preventDefault(); cerrarMenu(); if (Y.Flujo) Y.Flujo.recordar(); return; }
      if (ev.key === "Escape" && P.cancelar) { ev.preventDefault(); var c = P.cancelar; cerrarMenu(); c(); return; }
      if (P.op && /^[1-9]$/.test(ev.key)) {
        var o = P.op[+ev.key - 1]; if (o && !o.off) { ev.preventDefault(); cerrarMenu(); o.f(); }
      }
    }
  }
})();
