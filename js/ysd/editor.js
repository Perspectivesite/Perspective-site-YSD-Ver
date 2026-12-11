// Editor de salas (solo con ?dev=1). Sirve para colocar, sobre tu dibujo, lo que el juego necesita saber:
//   amarillo = puntos del guion (dónde está cada personaje, dónde ocurre cada momento), verde = puertas,
//   azul = cosas con las que se interactúa, blanco = dónde apareces al llegar por una puerta, rojo = lo que no se puede pisar.
// Clic y arrastra para mover. Mayús + clic te teletransporta ahí. «Copiar ajustes» deja en el portapapeles el texto que va en js/ysd/ajustes.js.
(function () {
  "use strict";
  if (!/[?&]dev=1/.test(location.search)) return;
  var Y = window.YSD = window.YSD || {}, D = window.YSD_DATOS, T = 32;
  var CLAVE = "ysd_editor_v1";
  var ed = { sel: null, cambiadas: {}, col: true, rejilla: false, imán: true, arrastre: null };

  function guardarLocal() { try { localStorage.setItem(CLAVE, JSON.stringify(exportar())); } catch (e) {} }
  function exportar() {
    var o = {};
    Object.keys(ed.cambiadas).forEach(function (id) {
      var m = D.mapas[id];
      o[id] = { anclas: m.anclas, puertas: m.puertas, eventos: m.eventos, inicio: m.inicio };
    });
    return o;
  }
  function redondear(v) { return Math.round(v * 100) / 100; }
  function marcar(id) { ed.cambiadas[id] = 1; guardarLocal(); }

  // Se aplican primero los ajustes pegados en ajustes.js y encima lo que haya guardado este navegador (aún sin pegar).
  function recuperar() {
    try {
      var g = JSON.parse(localStorage.getItem(CLAVE) || "{}");
      if (Y.Mundo) Y.Mundo.aplicarAjustes(g);
      Object.keys(g).forEach(function (id) { ed.cambiadas[id] = 1; });
    } catch (e) {}
  }

  /* ---------- Elementos de la sala actual ---------- */
  function elementos() {
    var Mu = Y.Mundo, id = Mu.E.mapa, m = D.mapas[id], L = [];
    Object.keys(m.anclas).forEach(function (k) { L.push({ t: "ancla", sala: id, k: k, x: m.anclas[k][0], y: m.anclas[k][1] }); });
    (m.puertas || []).forEach(function (p, i) { L.push({ t: "puerta", sala: id, i: i, r: p }); });
    (m.eventos || []).forEach(function (e, i) { L.push({ t: "evento", sala: id, i: i, r: e }); });
    if (m.inicio) L.push({ t: "inicio", sala: id, r: m.inicio });
    Object.keys(D.mapas).forEach(function (o) {
      D.mapas[o].puertas.forEach(function (p, i) { if (p.a === id) L.push({ t: "llegada", sala: o, i: i, p: p }); });
    });
    return L;
  }
  function caja(el) {   // rectángulo en píxeles de la sala
    if (el.t === "ancla") return { x: el.x * T + 4, y: el.y * T + 4, w: 24, h: 24 };
    if (el.t === "llegada") return { x: el.p.tx * T + 4, y: el.p.ty * T + 4, w: 24, h: 24 };
    if (el.t === "inicio") return { x: el.r.x * T + 4, y: el.r.y * T + 4, w: 24, h: 24 };
    return { x: el.r.x * T, y: el.r.y * T, w: el.r.w * T, h: el.r.h * T };
  }
  function nombre(el) {
    return el.t === "ancla" ? el.k : el.t === "puerta" ? "puerta → " + el.r.a : el.t === "evento" ? "evento " + el.r.tipo :
      el.t === "inicio" ? "inicio" : "llegada desde " + el.sala;
  }
  function mover(el, px, py) {   // px, py = esquina superior izquierda deseada en píxeles
    var snap = ed.imán ? 8 : 1;
    function q(v) { return redondear(Math.round(v / snap) * snap / T); }
    if (el.t === "ancla") { var m = D.mapas[el.sala]; m.anclas[el.k] = [q(px - 4), q(py - 4)]; el.x = m.anclas[el.k][0]; el.y = m.anclas[el.k][1]; }
    else if (el.t === "llegada") { el.p.tx = q(px - 4); el.p.ty = q(py - 4); }
    else { el.r.x = q(px - (el.t === "inicio" ? 4 : 0)); el.r.y = q(py - (el.t === "inicio" ? 4 : 0)); }
    marcar(el.sala);
  }

  /* ---------- Dibujo encima del juego ---------- */
  function dibujar(ctx, cam) {
    var Mu = Y.Mundo, id = Mu.E.mapa, m = D.mapas[id], tam = Mu.tam(), x, y;
    ctx.save();
    if (ed.col) {
      ctx.fillStyle = "rgba(255,40,40,.35)";
      var paso = 8, x0 = Math.max(0, Math.floor(cam.x / paso)), y0 = Math.max(0, Math.floor(cam.y / paso));
      for (y = y0; y < Math.min(tam.h / paso, y0 + 46); y++) for (x = x0; x < Math.min(tam.w / paso, x0 + 82); x++)
        if (Mu.solidoPx(x * paso + 4, y * paso + 4)) ctx.fillRect(x * paso - cam.x, y * paso - cam.y, paso, paso);
    }
    if (ed.rejilla) {
      ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 1; ctx.beginPath();
      for (x = Math.ceil(cam.x / T) * T; x < cam.x + 640; x += T) { ctx.moveTo(x - cam.x + .5, 0); ctx.lineTo(x - cam.x + .5, 360); }
      for (y = Math.ceil(cam.y / T) * T; y < cam.y + 360; y += T) { ctx.moveTo(0, y - cam.y + .5); ctx.lineTo(640, y - cam.y + .5); }
      ctx.stroke();
    }
    ctx.font = "10px monospace";
    elementos().forEach(function (el) {
      var b = caja(el), sel = ed.sel && ed.sel.t === el.t && ed.sel.sala === el.sala && ed.sel.k === el.k && ed.sel.i === el.i;
      var col = el.t === "ancla" ? "#ffd400" : el.t === "puerta" ? "#38e070" : el.t === "evento" ? "#4aa8ff" : el.t === "inicio" ? "#ff7be5" : "#ffffff";
      var bx = Math.round(b.x - cam.x), by = Math.round(b.y - cam.y);
      if (el.t === "puerta" || el.t === "evento") { ctx.fillStyle = col + "40"; ctx.fillRect(bx, by, b.w, b.h); }
      ctx.strokeStyle = col; ctx.lineWidth = sel ? 3 : 1; ctx.strokeRect(bx + .5, by + .5, b.w, b.h);
      ctx.fillStyle = "#000"; ctx.fillText(nombre(el), bx + 1, by - 1); ctx.fillStyle = col; ctx.fillText(nombre(el), bx, by - 2);
    });
    ctx.restore();
  }

  /* ---------- Ratón ---------- */
  function aSala(ev, canvas) {
    var r = canvas.getBoundingClientRect(), cam = Y.Mundo.camara();
    return { x: (ev.clientX - r.left) * 640 / r.width / cam.z + cam.x, y: (ev.clientY - r.top) * 360 / r.height / cam.z + cam.y };
  }
  function bajo(p) {
    var L = elementos(), i, mejor = null;
    // los puntos pequeños tienen prioridad sobre los rectángulos grandes
    for (i = L.length - 1; i >= 0; i--) {
      var b = caja(L[i]); if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { if (!mejor || b.w * b.h < caja(mejor).w * caja(mejor).h) mejor = L[i]; }
    }
    return mejor;
  }

  /* ---------- Panel ---------- */
  function montar() {
    var area = document.getElementById("juego"), canvas = Y.canvas || document.getElementById("g-canvas");
    if (!area || !canvas) return false;
    var box = document.createElement("div"); box.className = "ysd-dev ysd-edit";
    var opciones = Object.keys(D.mapas).map(function (id) { return '<option value="' + id + '">' + D.mapas[id].nombre + " (" + id + ")</option>"; }).join("");
    box.innerHTML = "<strong>Editor de salas</strong> · <select data-e=\"sala\">" + opciones + '</select> <button data-e="ir">Ir a la sala</button> ' +
      '<label><input type="checkbox" data-e="col" checked> colisión</label> <label><input type="checkbox" data-e="rejilla"> cuadrícula</label> ' +
      '<label><input type="checkbox" data-e="imán" checked> imán a 8 px</label>' +
      '<div data-e="info" style="margin:6px 0">Clic en un elemento para moverlo. Mayús + clic: teletransporta al personaje.</div>' +
      '<div data-e="campos"></div>' +
      '<button data-e="copiar">Copiar ajustes</button> <button data-e="borrar">Descartar mis cambios</button>' +
      '<textarea data-e="salida" readonly rows="4" style="display:none;width:100%;margin-top:6px;font:11px monospace"></textarea>';
    area.appendChild(box);
    var info = box.querySelector('[data-e="info"]'), campos = box.querySelector('[data-e="campos"]'), salida = box.querySelector('[data-e="salida"]');

    function pintarCampos() {
      var el = ed.sel; campos.innerHTML = ""; if (!el) return;
      var vals = el.t === "ancla" ? [["x", el.x], ["y", el.y]] : el.t === "llegada" ? [["x", el.p.tx], ["y", el.p.ty]] : el.t === "inicio" ? [["x", el.r.x], ["y", el.r.y]] :
        [["x", el.r.x], ["y", el.r.y], ["w", el.r.w], ["h", el.r.h]];
      info.textContent = nombre(el) + "  (unidades de 32 px; admite decimales)";
      vals.forEach(function (v) {
        var l = document.createElement("label"); l.style.marginRight = "8px"; l.textContent = v[0] + " ";
        var i = document.createElement("input"); i.type = "number"; i.step = "0.25"; i.value = v[1]; i.style.width = "70px";
        i.addEventListener("change", function () {
          var n = parseFloat(i.value); if (isNaN(n)) return;
          if (el.t === "ancla") { var a = D.mapas[el.sala].anclas[el.k]; a[v[0] === "x" ? 0 : 1] = n; el.x = a[0]; el.y = a[1]; }
          else if (el.t === "llegada") el.p[v[0] === "x" ? "tx" : "ty"] = n;
          else el.r[v[0]] = n;
          marcar(el.sala);
        });
        l.appendChild(i); campos.appendChild(l);
      });
    }

    canvas.addEventListener("pointerdown", function (ev) {
      var p = aSala(ev, canvas), Mu = Y.Mundo;
      if (ev.shiftKey) { Mu.E.x = Math.round(p.x); Mu.E.y = Math.round(p.y); return; }
      var el = bajo(p); ed.sel = el; pintarCampos();
      if (el) { var b = caja(el); ed.arrastre = { dx: p.x - b.x, dy: p.y - b.y }; try { canvas.setPointerCapture(ev.pointerId); } catch (e) {} }
    });
    canvas.addEventListener("pointermove", function (ev) {
      if (!ed.arrastre || !ed.sel) return;
      var p = aSala(ev, canvas); mover(ed.sel, p.x - ed.arrastre.dx, p.y - ed.arrastre.dy);
    });
    function soltar() { if (ed.arrastre) { ed.arrastre = null; pintarCampos(); } }
    canvas.addEventListener("pointerup", soltar); canvas.addEventListener("pointercancel", soltar);

    box.addEventListener("change", function (ev) {
      var k = ev.target.getAttribute("data-e");
      if (k === "col" || k === "rejilla" || k === "imán") ed[k] = ev.target.checked;
    });
    box.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-e]"); if (!b) return; var k = b.getAttribute("data-e"), Mu = Y.Mundo;
      if (k === "ir") {
        var id = box.querySelector('[data-e="sala"]').value, ini = D.mapas[id].inicio; ed.sel = null; pintarCampos();
        Mu.teletransportar(id, ini.x, ini.y, ini.dir || 0);
      } else if (k === "copiar") {
        var txt = "window.YSD_AJUSTES = " + JSON.stringify(exportar(), null, 1) + ";\n";
        salida.style.display = "block"; salida.value = txt; salida.select();
        var aviso = function () { info.textContent = "Selecciona el texto de abajo y cópialo a js/ysd/ajustes.js."; };
        try { navigator.clipboard.writeText(txt).then(function () { info.textContent = "Copiado. Pégalo en js/ysd/ajustes.js, reemplazando lo que haya."; }, aviso); } catch (e) { aviso(); }
      } else if (k === "borrar") {
        try { localStorage.removeItem(CLAVE); } catch (e) {}
        info.textContent = "Cambios descartados. Recarga la página para volver a los ajustes de ajustes.js.";
      }
    });
    return true;
  }

  recuperar();
  var intentos = 0, iv = setInterval(function () {
    if (Y.Mundo && Y.canvas && montar()) { Y.Mundo.encima = dibujar; clearInterval(iv); }
    else if (++intentos > 200) clearInterval(iv);
  }, 100);
})();
