// «¿Y si se descubre todo?»: pantallas (aviso, título, ranuras, opciones, logros, tarjetas, recursos, finales),
// HUD, menú de pausa, controles táctiles, arranque y modo desarrollador (?dev=1).
(function () {
  "use strict";
  var area = document.getElementById("juego");
  var Y = window.YSD, Est = Y.Est, Mu = Y.Mundo, D = Y.Dialogo, Au = Y.Audio, F = Y.Flujo, S = Motor.Sonido;
  if (!area || !window.Motor || !window.YSD_DATOS) return;
  var UI = Y.UI = {};
  var W = 640, H = 360;
  var PISTA = "Flechas o WASD para caminar. X para correr. Z, Enter o espacio para hablar o mirar. M o Esc: menú. C: celular.";

  // Línea de ayuda. Confirma el número en el sitio oficial antes de publicar.
  Y.AYUDA = { linea: "Línea de la Vida", tel: "800 911 2000", telHref: "8009112000", emergencias: "911" };

  area.innerHTML =
    '<div id="g-audio"></div>' +
    '<div id="ysd-pantalla" class="ysd-pantalla" hidden></div>' +
    '<div class="g-stage" id="ysd-stage" hidden>' +
    '<canvas id="g-canvas" tabindex="0" role="application" aria-label="Mundo en 2D. Camina con las flechas o WASD y pulsa Z, Enter o espacio para interactuar."></canvas>' +
    '<div class="ysd-hud" id="ysd-hud"></div><div class="ysd-tactil" id="ysd-tactil"></div></div>' +
    '<p class="sr-only" id="g-sr" aria-live="polite"></p>' +
    '<div id="g-panel" hidden></div>' +
    '<div id="ysd-toast" role="status" aria-live="polite"></div>';
  var pantalla = document.getElementById("ysd-pantalla"), stage = document.getElementById("ysd-stage");
  var canvas = document.getElementById("g-canvas"), panel = document.getElementById("g-panel"), sr = document.getElementById("g-sr");
  var hud = document.getElementById("ysd-hud"), tactil = document.getElementById("ysd-tactil"), toastEl = document.getElementById("ysd-toast");
  S.controles(document.getElementById("g-audio"));
  Y.canvas = canvas; Y.panel = panel; Y.sr = sr; Y.area = area;

  var J = Y.J = new Motor.Juego(canvas, { ancho: W, alto: H, base: "../assets/ysd/" });
  Mu.init(J, canvas); D.init(area, panel, sr);
  var esc = D.esc;

  /* ---------- Utilidades ---------- */
  var toastT = 0;
  UI.toast = function (t) { toastEl.textContent = t; toastEl.classList.add("v"); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("v"); }, 3800); };
  Est.alLogro = function (l) { if (Y.Audio) Y.Audio.sfx("logro"); UI.toast("Logro: " + (l.oculto ? "¡descubriste uno oculto!" : l.nom)); };

  function aplicarCfg() {
    var c = Est.cfg;
    area.classList.remove("ysd-t0", "ysd-t1", "ysd-t2"); area.classList.add("ysd-t" + (c.tam == null ? 1 : c.tam));
    Motor.reducirMovimiento = !!c.reducir || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    tactil.classList.toggle("v", c.tactil === "si" || (c.tactil !== "no" && coarse));
    if (Y.s && F) F.refrescar();
  }
  UI.aplicarCfg = aplicarCfg;

  UI.recursosHTML = function (corto) {
    var A = Y.AYUDA;
    return '<div class="ysd-recursos"><strong>No tienes que cargarlo solo.</strong><br>' +
      (corto ? "" : "Hablar con alguien ayuda, aunque salga a medias. ") +
      A.linea + ' (México): <a href="tel:' + A.telHref + '">' + A.tel + "</a>. Si estás en peligro ahora mismo: " +
      '<a href="tel:' + A.emergencias + '">' + A.emergencias + "</a>." +
      (corto ? "" : "<br>También puedes hablar con una persona adulta de confianza, con la orientación de tu escuela o con un servicio de salud.") + "</div>";
  };

  // Todas las pantallas (aviso, título, logros, tarjetas, opciones, ayuda) se ven dentro de la misma caja negra del tamaño del
  // juego, como si fueran parte de él (clase: es-portada / es-aviso para las que ocupan toda la caja).
  function mostrarPantalla(html, clase) {
    stage.hidden = true; panel.hidden = true; pantalla.hidden = false; pantalla.innerHTML = html;
    pantalla.className = "ysd-pantalla" + (clase ? " " + clase : ""); pantalla.scrollTop = 0;
    var f = pantalla.querySelector("[data-foco]") || pantalla.querySelector("button, a");
    if (f) { f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); }
    area.scrollIntoView({ block: "start", behavior: "auto" });
  }
  UI.mostrarJuego = function () {
    pantalla.hidden = true; stage.hidden = false; panel.hidden = false; aplicarCfg();
    window.dispatchEvent(new Event("resize"));
    canvas.focus({ preventScroll: true }); UI.hud();
  };
  UI.panelBase = function () {
    var q = Y.s, ob = Mu.objetivo;
    panel.innerHTML = '<p class="ysd-pista">' + (ob ? "<strong>Objetivo:</strong> " + esc(ob.texto) + ". " : "") + PISTA + "</p>";
    if (Mu.E.mapa && Y.sr) sr.textContent = (ob ? "Objetivo: " + ob.texto + ". " : "") + "Puedes caminar.";
    canvas.focus({ preventScroll: true });
    UI.hud();
  };
  D.alCerrar = null;

  /* ---------- HUD ---------- */
  var HORAS = { manana: "mañana", tarde: "tarde", noche: "noche" };
  UI.hud = function () {
    var q = Y.s; if (!q) { hud.innerHTML = ""; return; }
    var seg = "", i, est = q.estamina, cls = est <= 1 ? " critica" : est <= 3 ? " baja" : "";
    for (i = 0; i < Est.NUM.estMax; i++) seg += '<i class="' + (i < est ? "on" : "") + '"></i>';
    var nuevos = Y.Celular && q.fase === "acto2" && q.hoy ? Y.Celular.sinLeer() : 0;
    var rl = F.reloj && F.reloj();
    var lugar = q.fase === "acto2" ? "Día " + q.dia + " · " + (rl ? rl[0] + " · " + rl[1].toLowerCase() : HORAS[F.hora()]) + " · " + Y.clima() : "Lunes de septiembre";
    var ob = Mu.objetivo ? "Objetivo: " + Mu.objetivo.texto : "";
    hud.innerHTML = '<span>Energía <span class="ysd-bat' + cls + '" role="img" aria-label="Energía ' + est + " de " + Est.NUM.estMax + '">' + seg + "</span></span>" +
      "<span>" + esc(lugar) + "</span>" +
      '<span><button type="button" data-h="cel"' + (q.fase === "acto2" ? "" : " disabled") + ' aria-label="Celular' + (nuevos ? ", " + nuevos + " mensajes sin leer" : "") + '">Celular' + (nuevos ? '<span class="ysd-badge">' + nuevos + "</span>" : "") + "</button> " +
      '<button type="button" data-h="menu">Menú</button></span>' + (ob ? '<span class="ysd-obj">' + esc(ob) + "</span>" : "");
  };
  hud.addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    if (Mu.bloq || Y.modal || Mu.modo || Mu.E.trans) return;
    if (b.getAttribute("data-h") === "cel") Y.Celular.abrir(); else Y.abrirMenu();
  });

  /* ---------- Controles táctiles ---------- */
  tactil.innerHTML = '<div class="ysd-joy" id="ysd-joy" aria-label="Joystick: arrastra para caminar" role="group"><div class="ysd-knob" id="ysd-knob"></div></div>' +
    '<div class="ysd-acc"><button data-k="z" aria-label="Acción">Acción</button><button data-k="correr" class="ysd-correr" aria-pressed="false" aria-label="Correr (toca para activar o desactivar)">Correr</button><button data-k="menu" aria-label="Menú">Menú</button><button data-k="full" class="ysd-fullbtn" aria-label="Pantalla completa">⛶</button></div>';
  var joy = document.getElementById("ysd-joy"), knob = document.getElementById("ysd-knob"), joyId = null, joyK = { i: 0, d: 0, u: 0, b: 0 };
  function joyDir(dx, dy, R) {              // dx, dy relativos al centro; zona muerta del 30%; las diagonales salen solas
    var m = Math.sqrt(dx * dx + dy * dy), n = { i: 0, d: 0, u: 0, b: 0 };
    if (m > R * 0.3) { var ax = dx / m, ay = dy / m; n.d = ax > 0.38 ? 1 : 0; n.i = ax < -0.38 ? 1 : 0; n.b = ay > 0.38 ? 1 : 0; n.u = ay < -0.38 ? 1 : 0; }
    Object.keys(n).forEach(function (k) { if (n[k] !== joyK[k]) { joyK[k] = n[k]; Mu.pulsar(k, !!n[k]); } });
  }
  function joyMover(ev) {
    var r = joy.getBoundingClientRect(), R = r.width / 2, dx = ev.clientX - (r.left + R), dy = ev.clientY - (r.top + R), m = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, (R * 0.62) / m);
    knob.style.transform = "translate(" + (dx * k) + "px," + (dy * k) + "px)";
    joyDir(dx, dy, R);
  }
  function joySoltar() { joyId = null; knob.style.transform = ""; joyDir(0, 0, 1); }
  joy.addEventListener("pointerdown", function (ev) {
    if (joyId !== null) return; ev.preventDefault(); S.iniciar(); joyId = ev.pointerId;
    try { joy.setPointerCapture(ev.pointerId); } catch (e) {} joyMover(ev);
  });
  joy.addEventListener("pointermove", function (ev) { if (ev.pointerId === joyId) { ev.preventDefault(); joyMover(ev); } });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { joy.addEventListener(t, function (ev) { if (ev.pointerId === joyId) joySoltar(); }); });
  ["pointerdown", "pointerup", "pointercancel", "pointerleave"].forEach(function (tipo) {
    tactil.addEventListener(tipo, function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      var k = b.getAttribute("data-k"), on = tipo === "pointerdown";
      ev.preventDefault(); S.iniciar();
      if (k === "full") return;                 // se maneja en «click» (el navegador exige un gesto completo)
      if (k === "menu") { if (on && !Mu.bloq && !Mu.modo) Y.abrirMenu(); return; }
      if (k === "correr") {                      // en el celular correr es un interruptor: tocas una vez y corres hasta que lo vuelves a tocar
        if (!on || ev.type !== "pointerdown") return;
        var act = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", act ? "true" : "false"); Mu.pulsar("s", act); return;
      }
      Mu.pulsar(k, on);
    });
  });
  function alternarPantalla() { if (S.enPantalla && S.enPantalla()) S.salirPantalla(); else if (S.entrarPantalla) S.entrarPantalla(); }
  tactil.addEventListener("click", function (ev) { if (ev.target.closest('[data-k="full"]')) { S.iniciar(); alternarPantalla(); } });

  // Modo «mando»: en pantalla completa con controles táctiles, el juego ocupa toda la pantalla y el joystick y la acción flotan encima (css/ysd.css, .ysd-gp).
  function modoMando() {
    var on = area.classList.contains("g-full") && tactil.classList.contains("v") && !stage.hidden;
    if (area.classList.contains("ysd-gp") !== on) area.classList.toggle("ysd-gp", on);
    window.dispatchEvent(new Event("resize"));
  }
  if (window.MutationObserver) {
    new MutationObserver(modoMando).observe(area, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(modoMando).observe(tactil, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(modoMando).observe(stage, { attributes: true, attributeFilter: ["hidden"] });
  }

  /* ---------- Aviso de contenido ---------- */
  function avisoTexto() { return (D.nodos.aviso || []).map(function (o) { return "<p>" + esc(o.x) + "</p>"; }).join(""); }
  // Lo primero que se ve al entrar (como en Doki Doki): pantalla negra, el aviso aparece línea por línea y luego el menú.
  UI.aviso = function (alSeguir) {
    var lineas = (D.nodos.aviso || []).map(function (o, i) { return '<p style="animation-delay:' + (0.3 + i * 0.55).toFixed(2) + 's">' + esc(o.x) + "</p>"; }).join("");
    var tarde = (0.3 + (D.nodos.aviso || []).length * 0.55).toFixed(2);
    mostrarPantalla('<div class="ysd-aviso"><p class="ysd-aviso-eti" style="animation-delay:0s">Aviso de contenido</p>' + lineas +
      '<div class="ysd-aviso-pie" style="animation-delay:' + tarde + 's"><div class="ysd-aviso-ayuda">' + UI.recursosHTML(false) + "</div>" +
      '<label class="g-check"><input type="checkbox" id="ysd-omitir"' + (Est.cfg.omitir ? " checked" : "") + "><span>Omitir las escenas sensibles (se puede cambiar en Opciones)</span></label>" +
      '<button class="g-btn" data-a="ok" data-foco>Entiendo, continuar</button> <span class="ysd-tecla">o pulsa Z / Enter</span></div></div>', "es-aviso");
    function seguir() {
      Est.cfg.omitir = document.getElementById("ysd-omitir").checked; Est.cfg.aviso = true; Est.guardarCfg();
      pantalla.onkeydown = null;
      var av = pantalla.querySelector(".ysd-aviso"); if (av) av.classList.add("sale");
      S.iniciar(); setTimeout(alSeguir, Motor.reducirMovimiento ? 0 : 450);
    }
    pantalla.onclick = function (ev) { if (ev.target.closest('[data-a="ok"]')) seguir(); };
    pantalla.onkeydown = function (ev) { if ((ev.key === "z" || ev.key === "Z") && !ev.target.closest("input")) { ev.preventDefault(); seguir(); } };
  };

  /* ---------- Título ---------- */
  // Título: la ventana del cuarto al atardecer (los árboles se mecen) y el menú a la izquierda, como lista.
  UI.titulo = function () {
    Au.parar(); Au.musica("antes");
    var hay = !!Est.ultimaRanura(), R = "../assets/ysd/ysd_portada_";
    var op = function (a, t, prim) { return '<li><button class="ysd-op' + (prim ? " prim" : "") + '" data-a="' + a + '"' + (prim ? " data-foco" : "") + ">" + t + "</button></li>"; };
    mostrarPantalla('<div class="ysd-portada">' +
      '<div class="ysd-escena" aria-hidden="true"><img src="' + R + 'base.png" alt=""><img class="arb a" src="' + R + 'arboles.png" alt=""><img class="arb b" src="' + R + 'arboles2.png" alt=""><img src="' + R + 'marco.png" alt=""></div>' +
      '<div class="ysd-portada-menu"><h2 class="ysd-logo">¿Y si se descubre <br>todo?</h2>' +
      '<p class="ysd-lema">Vivir la depresión desde adentro.</p><ul>' +
      (hay ? op("cont", "Continuar", true) : "") + op("nueva", "Nueva partida", !hay) + op("logros", "Logros") + op("tarjetas", "Archivo de tarjetas") +
      op("opciones", "Opciones") + op("aviso", "Aviso de contenido") + op("recursos", "Ayuda real") + "</ul></div>" +
      '<p class="ysd-portada-pie">Menú: flechas y Z / Enter · Juego: flechas, Z, X correr, C celular, M menú</p></div>', "es-portada");
    pantalla.onclick = function (ev) {
      var b = ev.target.closest("[data-a]"); if (!b) return;
      S.iniciar();
      var a = b.getAttribute("data-a");
      if (a === "nueva") UI.ranuras("nueva"); else if (a === "cont") UI.ranuras("cont");
      else if (a === "logros") UI.logros(); else if (a === "tarjetas") UI.tarjetas(); else if (a === "opciones") UI.opciones(UI.titulo);
      else if (a === "aviso") UI.aviso(UI.titulo); else if (a === "recursos") UI.recursos(UI.titulo);
    };
  };

  function volverBtn(f) { return '<p class="ysd-volver"><button class="g-btn" data-a="volver">Volver</button> <span class="ysd-tecla">o pulsa X / Esc</span></p>'; }

  // Teclado en las pantallas (también en pantalla completa, aunque el foco se haya perdido): flechas para elegir (o para bajar
  // y subir si solo hay «Volver»), Z / Enter para entrar, X / Esc / Retroceso para volver.
  document.addEventListener("keydown", function (ev) {
    if (pantalla.hidden || ev.defaultPrevented || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    var k = ev.key, act = document.activeElement, dentro = act && pantalla.contains(act);
    var bs = [].slice.call(pantalla.querySelectorAll("button, a[href], input")).filter(function (b) { return b.offsetParent && !b.disabled; });
    if (k === "ArrowDown" || k === "ArrowUp") {
      var d = k === "ArrowDown" ? 1 : -1, i = bs.indexOf(act);
      ev.preventDefault();
      if (bs.length <= 1) return pantalla.scrollBy({ top: d * 90 });
      var n = bs[i < 0 ? (d > 0 ? 0 : bs.length - 1) : (i + d + bs.length) % bs.length];
      n.focus({ preventScroll: true }); n.scrollIntoView({ block: "nearest" });
    } else if (k === "z" || k === "Z" || ((k === "Enter" || k === " ") && !dentro)) {
      var b = dentro && act.matches("button, a[href]") ? act : pantalla.querySelector("[data-foco]:is(button, a)") || bs.filter(function (x) { return x.tagName === "BUTTON"; })[0];
      if (b) { ev.preventDefault(); b.click(); }
    } else if (k === "x" || k === "X" || k === "Escape" || k === "Backspace") {
      var v = pantalla.querySelector('[data-a="volver"]'); if (v) { ev.preventDefault(); v.click(); }
    }
  });

  UI.recursos = function (volver) {
    mostrarPantalla('<h2 data-foco>Ayuda real</h2><div class="g-callout">' + UI.recursosHTML(false) + "</div>" +
      '<p class="g-sub">Este juego no sustituye a un profesional. Hablar con alguien de confianza ya es un paso.</p>' + volverBtn());
    pantalla.onclick = function (ev) { if (ev.target.closest('[data-a="volver"]')) volver(); };
  };

  UI.logros = function () {
    var L = Est.logros;
    mostrarPantalla('<h2 data-foco>Logros</h2><p class="g-sub">' + Object.keys(L).length + " de " + Est.LOGROS.length + " desbloqueados. Los logros ocultos aparecen como «???».</p>" +
      Est.LOGROS.map(function (l) {
        var ok = !!L[l.id];
        return '<div class="ysd-logro' + (ok ? "" : " bloq") + '"><strong>' + esc(ok || !l.oculto ? l.nom : "???") + "</strong>" + esc(ok || !l.oculto ? l.desc : "Un logro oculto.") + (ok ? " ✓" : "") + "</div>";
      }).join("") + volverBtn());
    pantalla.onclick = function (ev) { if (ev.target.closest('[data-a="volver"]')) UI.titulo(); };
  };

  UI.tarjetas = function () {
    mostrarPantalla('<h2 data-foco>Archivo de tarjetas</h2><p class="g-sub">Información real. Se desbloquea mientras juegas.</p>' + Y.Tarjetas.html() + volverBtn());
    pantalla.onclick = function (ev) { if (ev.target.closest('[data-a="volver"]')) UI.titulo(); };
  };

  /* ---------- Opciones ---------- */
  var OPC = [
    { k: "omitir", t: "Omitir escenas sensibles", v: [[false, "No"], [true, "Sí"]] },
    { k: "vel", t: "Velocidad del texto", v: [[0, "Lenta"], [1, "Normal"], [2, "Rápida"], [3, "Al instante"]] },
    { k: "tam", t: "Tamaño del texto", v: [[0, "Chico"], [1, "Normal"], [2, "Grande"]] },
    { k: "reducir", t: "Reducir movimiento", v: [[false, "No"], [true, "Sí"]] },
    { k: "emotes", t: "Globos de emoción sobre los personajes (!, ?…)", v: [[true, "Sí"], [false, "No"]] },
    { k: "zoom", t: "Cámara (qué tan cerca)", v: [[1.5, "Media"], [2, "Cerca"], [1, "Lejos"]] },
    { k: "efectos", t: "Efectos de carga (color, sonido y texto)", v: [[true, "Sí"], [false, "No"]] },
    { k: "tactil", t: "Controles táctiles", v: [["auto", "Automático"], ["si", "Siempre"], ["no", "Nunca"]] }
  ];
  UI.opciones = function (volver) {
    function pintar() {
      mostrarPantalla('<h2 data-foco>Opciones</h2>' + OPC.map(function (o) {
        var cur = Est.cfg[o.k]; if (cur === undefined) cur = o.v[0][0];
        var lab = o.v.filter(function (x) { return x[0] === cur; })[0] || o.v[0];
        return '<div class="ysd-opt"><span>' + o.t + '</span><button class="g-btn ghost" style="margin:0" data-o="' + o.k + '" aria-label="' + esc(o.t) + ": " + lab[1] + '. Pulsa para cambiar.">' + lab[1] + "</button></div>";
      }).join("") + '<p class="g-sub">El sonido (efectos, música y volumen) se cambia en la barra de arriba.</p>' + volverBtn());
      pantalla.onclick = function (ev) {
        if (ev.target.closest('[data-a="volver"]')) { Est.guardarCfg(); aplicarCfg(); return volver(); }
        var b = ev.target.closest("[data-o]"); if (!b) return;
        var o = OPC.filter(function (x) { return x.k === b.getAttribute("data-o"); })[0];
        var cur = Est.cfg[o.k]; if (cur === undefined) cur = o.v[0][0];
        var i = 0; o.v.forEach(function (x, k) { if (x[0] === cur) i = k; });
        Est.cfg[o.k] = o.v[(i + 1) % o.v.length][0]; Est.guardarCfg(); aplicarCfg(); pintar();
        var nb = pantalla.querySelector('[data-o="' + o.k + '"]'); if (nb) nb.focus();
      };
    }
    pintar();
  };

  // Foto reducida del juego para la ranura (128x72, jpeg). Devuelve "" si el navegador no deja leer el canvas.
  UI.miniatura = function () {
    try { var c = document.createElement("canvas"); c.width = 128; c.height = 72; c.getContext("2d").drawImage(canvas, 0, 0, 128, 72); return c.toDataURL("image/jpeg", 0.6); } catch (e) { return ""; }
  };
  /* ---------- Ranuras ---------- */
  function fechaTxt(t) { try { return new Date(t).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" }); } catch (e) { return ""; } }
  UI.ranuras = function (modo, conf) {
    var lista = Est.listar();
    mostrarPantalla('<h2 data-foco>' + (modo === "nueva" ? "Nueva partida: elige una ranura" : "Continuar") + "</h2>" +
      lista.map(function (r) {
        var res = Est.resumenTxt(r) + (r.vacio ? "" : " · " + fechaTxt(r.fecha));
        var foto = r.mini ? '<img class="ysd-mini" alt="" src="' + r.mini + '">' : '<span class="ysd-mini ysd-mini-v"></span>';
        var btn = modo === "nueva"
          ? (conf === r.slot ? '<span>¿Reemplazar? <button class="g-btn" data-s="' + r.slot + '" data-a="si">Sí</button> <button class="g-btn ghost" data-a="no">No</button></span>'
            : '<button class="g-btn" data-s="' + r.slot + '" data-a="empezar">' + (r.vacio ? "Empezar aquí" : "Reemplazar") + "</button>")
          : (r.vacio ? "" : '<button class="g-btn" data-s="' + r.slot + '" data-a="jugar">Jugar</button> <button class="g-btn ghost" data-s="' + r.slot + '" data-a="borrar" aria-label="Borrar ranura ' + r.slot + '">Borrar</button>');
        return '<div class="ysd-slot"><span class="ysd-slot-i">' + foto + '<span><strong>Ranura ' + r.slot + "</strong><br>" + esc(res) + "</span></span><span>" + btn + "</span></div>";
      }).join("") + volverBtn());
    pantalla.onclick = function (ev) {
      var b = ev.target.closest("[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a"), sl = +b.getAttribute("data-s");
      if (a === "volver") return UI.titulo();
      if (a === "no") return UI.ranuras(modo);
      if (a === "empezar") { var r = Est.listar()[sl - 1]; if (!r.vacio) return UI.ranuras(modo, sl); return UI.empezar(sl); }
      if (a === "si") return UI.empezar(sl);
      if (a === "borrar") { Est.borrar(sl); return UI.ranuras(modo); }
      if (a === "jugar") UI.continuar(sl);
    };
  };

  UI.empezar = function (slot) {
    if (!Est.cfg.aviso) return UI.aviso(function () { UI.empezar(slot); });
    Est.borrar(slot); Au.parar(); UI.mostrarJuego(); F.nueva(slot);
  };
  UI.continuar = function (slot) {
    var g = Est.cargar(slot); if (!g) return UI.titulo();
    if (g.fase === "fin") return UI.titulo();
    Au.parar(); F.reanudar(g);
  };

  /* ---------- Menú dentro del juego ---------- */
  Y.abrirMenu = function () {
    var q = Y.s; if (!q || Mu.bloq || Mu.modo) return;
    var vol = function () { F.recordar(); };
    var volMenu = function () { Y.abrirMenu(); };
    function pagina(titulo, html) { D.menu({ titulo: titulo, html: "<h3>" + esc(titulo) + "</h3>" + html, cancelar: volMenu }, []); }
    D.menu({ titulo: "Menú", cancelar: vol, html: '<h3>Pausa</h3><p class="g-sub">El juego está en pausa.</p>' }, [
      { t: "Seguir jugando", f: vol },
      { t: "Celular", off: q.fase === "acto2" ? "" : "después de la mañana", f: function () { Y.Celular.abrir(); } },
      { t: "Libreta de MC", f: function () { pagina("Libreta de MC", Y.Libreta.html()); } },
      { t: "Mapa de apoyos", f: function () { pagina("Mapa de apoyos", Y.Apoyos.html()); } },
      { t: "Archivo de tarjetas", f: function () { pagina("Archivo de tarjetas", Y.Tarjetas.html()); } },
      { t: "Guardar partida (elegir ranura)", f: function () { UI.menuRanuras("guardar"); } },
      { t: "Cargar partida", f: function () { UI.menuRanuras("cargar"); } },
      { t: S.enPantalla && S.enPantalla() ? "Salir de pantalla completa" : "Pantalla completa", f: function () { alternarPantalla(); vol(); } },
      { t: "Opciones", f: function () { UI.mostrarOpcionesJuego(); } },
      { t: "Ayuda real", f: function () { pagina("Ayuda real", '<div class="g-callout">' + UI.recursosHTML(false) + "</div>"); } },
      { t: "Salir al título", f: function () { F.guardarAuto(); Mu.limpiarZonas(); Y.s = null; Au.parar(); canvas.style.filter = ""; UI.titulo(); } }
    ]);
  };
  // Guardar / cargar desde la pausa: lista de ranuras con su resumen. Guardar en una ranura distinta mueve tu partida a esa ranura.
  UI.menuRanuras = function (modo, conf) {
    var q = Y.s, vol = function () { Y.abrirMenu(); }, lista = Est.listar();
    var items = lista.filter(function (r) { return modo === "guardar" || !r.vacio; }).map(function (r) {
      var rot = "Ranura " + r.slot + (r.slot === q.slot ? " (actual)" : "") + ": " + Est.resumenTxt(r) + (r.vacio ? "" : " · " + fechaTxt(r.fecha));
      return { t: conf === r.slot ? "¿" + (modo === "guardar" ? "Sobrescribir" : "Cargar") + " la ranura " + r.slot + "? Pulsa de nuevo" : rot, f: function () {
        if (modo === "guardar") {
          if (!r.vacio && r.slot !== q.slot && conf !== r.slot) return UI.menuRanuras(modo, r.slot);
          F.guardarAuto(); Est.guardarEn(q, r.slot); UI.toast("Partida guardada en la ranura " + r.slot + "."); vol();
        } else {
          if (conf !== r.slot) return UI.menuRanuras(modo, r.slot);
          if (r.slot !== q.slot) F.guardarAuto();      // al volver a la misma ranura se descarta lo no guardado, a propósito
          Mu.limpiarZonas(); Au.parar(); UI.continuar(r.slot);
        }
      } };
    });
    if (!items.length) items.push({ t: "No hay partidas guardadas", off: "vacío", f: function () {} });
    D.menu({ titulo: modo === "guardar" ? "Guardar" : "Cargar", cancelar: vol,
      html: "<h3>" + (modo === "guardar" ? "Guardar partida" : "Cargar partida") + '</h3><p class="g-sub">' + (modo === "guardar" ? "Elige una ranura. Tu partida seguirá en ella." : "Si cargas otra ranura, tu partida actual se guarda en la suya. Si cargas la misma, pierdes lo que no guardaste.") + "</p>" }, items);
  };
  UI.mostrarOpcionesJuego = function () {
    var q = Y.s, h = '<h3>Opciones</h3>';
    var vol = function () { Y.abrirMenu(); };
    D.menu({ titulo: "Opciones", html: h, cancelar: vol }, OPC.map(function (o) {
      var cur = Est.cfg[o.k]; if (cur === undefined) cur = o.v[0][0];
      var lab = o.v.filter(function (x) { return x[0] === cur; })[0] || o.v[0];
      return { t: o.t + ": " + lab[1], f: function () {
        var i = 0; o.v.forEach(function (x, k) { if (x[0] === cur) i = k; });
        Est.cfg[o.k] = o.v[(i + 1) % o.v.length][0]; Est.guardarCfg(); aplicarCfg(); UI.mostrarOpcionesJuego();
      } };
    }));
  };

  /* ---------- Pantalla final ---------- */
  var TXT_FINAL = {
    falso: "La historia se detiene aquí: cierre y desgaste. No es el único camino. Puedes volver al último guardado y probar otra forma de sostenerte.",
    recaida: "Hubo una recaída. Es parte de lo que pasa, y no define lo que sigue. Puedes volver al último guardado e intentarlo distinto.",
    abierto: "El día pasa sin cerrarse del todo. Queda abierto. Puedes volver al último guardado y buscar apoyo antes.",
    bueno: "No se arregló todo. Es una estabilización, no una cura. Pero esta vez no lo cargaste solo.",
    secreto: "Lo contaste, y todos escucharon. Nadie arregló nada, pero ya no estás solo con esto.",
    verdadero: "Dijiste lo que llevabas cinco años aguantando. Extrañar a alguien no se cura. Pero ya no tienes que hacerlo a escondidas."
  };
  UI.pantallaFinal = function (tipo, titulo, q) {
    Au.ambiente(null); Au.apagar(0); canvas.style.filter = "";
    var bueno = tipo === "bueno" || tipo === "secreto" || tipo === "verdadero";
    var rec = (D.nodos.rec_bueno || []).map(function (o) { return "<p>" + esc(o.x) + "</p>"; }).join("");
    var P = Est.prog, total = 0;
    [1, 2, 3, 4].forEach(function (r) { total += P.finales[r] ? Object.keys(P.finales[r]).length : 0; });
    var puede = Est.cargar(q.slot) && Est.cargar(q.slot).fase !== "fin";
    // Pista para el final verdadero (sin decir cómo): si te faltan recuerdos, o si ya los tienes pero el juego aún no lo abre.
    var pista = "";
    if (tipo !== "verdadero" && q.recuerdos && Object.keys(q.recuerdos).length) {
      pista = F.recuerdosCompletos() && !F.verdaderoAbierto() ? "Hay algo que MC todavía no ha dicho. Quizá en otra vuelta." :
        !F.recuerdosCompletos() ? "Algunos recuerdos se quedaron sin encontrar." : "";
    }
    mostrarPantalla('<div><h2 data-foco>Final: ' + esc(titulo) + " · " + esc(F.NOMBRE_RUTA[q.ruta]) + "</h2><p>" + esc(TXT_FINAL[tipo]) + "</p>" + (bueno ? rec : "") +
      '<div class="g-callout">' + UI.recursosHTML(false) + "</div>" +
      (pista ? '<p class="g-sub"><em>' + esc(pista) + "</em></p>" : "") +
      '<p class="g-sub">Finales vistos: ' + total + " (5 por camino, y uno más).</p>" +
      (!bueno && puede ? '<button class="g-btn" data-a="guardado">Volver al guardado</button>' : "") +
      '<button class="g-btn ghost" data-a="titulo">Ir al título</button></div>');
    pantalla.onclick = function (ev) {
      var b = ev.target.closest("[data-a]"); if (!b) return;
      if (b.getAttribute("data-a") === "guardado") { if (!F.volverAlGuardado()) UI.titulo(); } else { Y.s = null; UI.titulo(); }
    };
  };

  /* ---------- Arranque ---------- */
  var NOMBRES = ["ysd_tiles", "ysd_per_mc_walk", "ysd_per_iker_walk"];
  ["mama", "papa", "tia", "maestra", "orientadora", "psicologa", "comp_a", "comp_b", "comp_c"].forEach(function (n) { NOMBRES.push("ysd_per_" + n + "_2f"); });
  NOMBRES.push("ysd_obj_hoja", "ysd_emotes");

  aplicarCfg();
  J.cargar(NOMBRES).then(function () {
    var ini = window.YSD_DATOS.mapas.casa_cuarto.inicio;
    Mu.cargarMapa("casa_cuarto", ini.x, ini.y, ini.dir);
    Mu.iniciarBucle();
    Est.ultimaRanura(); 
    UI.aviso(UI.titulo);                   // siempre se entra por el aviso, y de ahí al título
    if (window.__ysdListo) window.__ysdListo();
  });

  /* ---------- Modo desarrollador (?dev=1) ---------- */
  if (/[?&]dev=1/.test(location.search)) {
    var dev = Y.dev = {};
    dev.estado = function () { var q = Y.s; return q && { fase: q.fase, ruta: q.ruta, paso: q.paso, dia: q.dia, bloque: q.bloque, est: q.estamina, carga: q.carga, apoyo: q.apoyo, rec: q.recaidas, sost: q.sostenidos, oculto: q.oculto, mapa: Mu.E.mapa, bloq: Mu.bloq, dialogo: D.activo(), modo: !!Mu.modo, obj: Mu.objetivo && (Mu.objetivo.mapa + ":" + Mu.objetivo.anc) }; };
    dev.set = function (k, v) { var q = Y.s; if (k === "estamina") { q.estamina = v; F.refrescar(); } else if (k === "carga") { q.carga = v; F.refrescar(); } else if (k === "apoyo") { q.apoyo = v; UI.hud(); } else if (k === "oculto") q.oculto = v; else q[k] = v; };
    dev.saltarDia = function () { F.terminarDia(); };
    // llega al objetivo actual sin caminar (la zona se activa sola)
    dev.llegar = function () {
      var o = Mu.objetivo; if (!o) return "sin objetivo";
      var p = Mu.anc(o.mapa, o.anc);
      Mu.teletransportar(p.mapa, p.x, p.y + 1, 3); return "teletransportado a " + p.mapa;
    };
    dev.empezar = function (ruta, slot) {
      Est.cfg.aviso = true; Est.cfg.omitir = false; UI.empezar(slot || 1);
    };
    // Crea una partida lista en la ruta y el paso indicados (sin pasar por la calibración)
    dev.irA = function (ruta, paso) {
      Est.cfg.aviso = true; Au.parar(); UI.mostrarJuego();
      var q = Y.s = Est.nuevo(1); q.ruta = ruta; q.paso = paso || 7; q.cal[["", "evita", "casa", "disimula", "minimo"][ruta]] = 3;
      var ini = window.YSD_DATOS.mapas.casa_cuarto.inicio; Mu.cargarMapa("casa_cuarto", ini.x, ini.y, 0); F.montar(); F.cambioDeRuta();
      return dev.estado();
    };
    // Siguiente tecla para llegar caminando a un tile (BFS). Devuelve "u","b","i","d" o "" si ya llegó o no hay camino.
    dev.dir = function (tx, ty) {
      var E = Mu.E, sx = Math.floor(E.x / 32), sy = Math.floor((E.y - 1) / 32), M = Mu.mapa();
      if (sx === tx && sy === ty) return "";
      var prev = {}, cola = [[sx, sy]], k0 = sx + "," + sy; prev[k0] = null;
      var V = [[1, 0, "d"], [-1, 0, "i"], [0, 1, "b"], [0, -1, "u"]];
      while (cola.length) {
        var c = cola.shift();
        if (c[0] === tx && c[1] === ty) break;
        for (var i = 0; i < 4; i++) {
          var nx = c[0] + V[i][0], ny = c[1] + V[i][1], k = nx + "," + ny;
          if (!(k in prev) && !Mu.solido(nx, ny)) { prev[k] = { de: c, d: V[i][2] }; cola.push([nx, ny]); }
        }
      }
      var cur = tx + "," + ty; if (!(cur in prev)) return "";
      var d = "", p = prev[cur];
      while (p) { d = p.d; var pc = p.de; p = prev[pc[0] + "," + pc[1]]; }
      // alinear con el centro del tile antes de avanzar en la otra dirección (pasillos de un tile)
      var cx = sx * 32 + 16, off = E.x - cx;
      if ((d === "u" || d === "b") && Math.abs(off) > 4) return off > 0 ? "i" : "d";
      // los pies miden 12 px de alto: si asoman a la fila de arriba, bajar antes de ir de lado
      if ((d === "i" || d === "d") && E.y - sy * 32 < 12) return "b";
      return d;
    };
    dev.npc = function (id) { var n = Mu.npc(id); if (!n) return "no hay " + id; Y.alNpc(n); return "ok"; };
    dev.evento = function () { F.eventoRecaida(true); };
    dev.panelBtns = function () { return [].map.call(panel.querySelectorAll("button"), function (b) { return { a: b.getAttribute("data-accion"), i: b.getAttribute("data-i"), t: b.textContent.trim(), oculto: b.style.visibility === "hidden", off: b.getAttribute("aria-disabled") === "true" }; }); };
    // Un paso de «jugador automático». pol.opcion(textos)->índice, pol.menu(textos)->índice (-1 = volver)
    dev.paso = function (pol) {
      pol = pol || {};
      if (!pantalla.hidden) {
        var b = pantalla.querySelector("[data-a]"); return "pantalla " + (b ? b.getAttribute("data-a") : "");
      }
      var bs = panel.querySelectorAll("button"), vis = [].filter.call(bs, function (b) { return b.style.visibility !== "hidden"; });
      var sig = panel.querySelector('[data-accion="sig"]'), ops = panel.querySelectorAll('[data-accion="op"]'), mops = panel.querySelectorAll('[data-accion="mop"]'), av = panel.querySelector('[data-accion="aviso"]');
      if (Mu.modo) { var ev = new KeyboardEvent("keydown", { key: "Escape" }); canvas.dispatchEvent(ev); canvas.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape" })); if (Mu.modo && Mu.modo.tecla) Mu.modo.tecla({ key: "z", preventDefault: function () {} }); return "modo"; }
      if (ops.length) { var t = [].map.call(ops, function (b) { return b.textContent.replace(/^\d+\s*/, ""); }); var i = pol.opcion ? pol.opcion(t) : 0; ops[Math.max(0, Math.min(i, ops.length - 1))].click(); return "opcion " + i; }
      if (mops.length) {
        var tm = [].map.call(mops, function (b) { return b.textContent.replace(/^\d+\s*/, ""); }); var im = pol.menu ? pol.menu(tm) : -1;
        if (im >= 0 && im < mops.length && mops[im].getAttribute("aria-disabled") !== "true") { mops[im].click(); return "menu " + im; }
        var can = panel.querySelector('[data-accion="mcan"]'); if (can) { can.click(); return "menu cancelar"; }
        for (var k = mops.length - 1; k >= 0; k--) if (mops[k].getAttribute("aria-disabled") !== "true") { mops[k].click(); return "menu último"; }
      }
      if (av) { av.click(); return "aviso"; }
      if (sig) { if (sig.style.visibility === "hidden") { D.N.saltar(); return "saltar"; } sig.click(); return "sig"; }
      if (!Mu.bloq && !Mu.E.trans && Y.s) return "libre";
      return "espera";
    };
    var d = document.createElement("div"); d.className = "ysd-dev";
    d.innerHTML = "<strong>Modo desarrollador</strong> (window.YSD.dev) · " +
      '<button data-d="e+">Energía +1</button><button data-d="e-">Energía −1</button><button data-d="c+">Carga +1</button><button data-d="c-">Carga −1</button>' +
      '<button data-d="a+">Apoyo +1</button><button data-d="dia">Terminar día</button><button data-d="ir">Ir al objetivo</button>';
    area.appendChild(d);
    d.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-d]"), q = Y.s; if (!b || !q) return;
      var k = b.getAttribute("data-d");
      if (k === "e+") F.cambiarEst(1); else if (k === "e-") F.cambiarEst(-1); else if (k === "c+") F.cambiarCarga(1); else if (k === "c-") F.cambiarCarga(-1);
      else if (k === "a+") F.cambiarApoyo(1); else if (k === "dia") F.terminarDia(); else if (k === "ir") dev.llegar();
    });
    Y.F = F; Y.Mu = Mu; Y.D = D;
  }
})();
