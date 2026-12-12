// «¿Y si se descubre todo?»: estado de la partida, guardado en ranuras, configuración y logros.
// Todo vive en localStorage (con copia en memoria si el navegador lo bloquea). Espacio de nombres: window.YSD.
(function () {
  "use strict";
  var Y = window.YSD = window.YSD || {};
  var PRE = "ysd_", mem = {};

  function leer(k) { var v = null; try { v = window.localStorage.getItem(PRE + k); } catch (e) {} return v != null ? v : (mem[k] == null ? null : mem[k]); }
  function escribir(k, v) { mem[k] = v; try { window.localStorage.setItem(PRE + k, v); } catch (e) {} }
  function borrar(k) { delete mem[k]; try { window.localStorage.removeItem(PRE + k); } catch (e) {} }
  function json(k, def) { try { var v = leer(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }

  var Est = Y.Est = {};
  Est.RANURAS = 8;

  /* ---------- Configuración ---------- */
  Est.cfg = Object.assign({ omitir: false, vel: 1, tam: 1, reducir: false, efectos: true, emotes: true, zoom: 1.5, aviso: false }, json("cfg", {}));
  Est.guardarCfg = function () { escribir("cfg", JSON.stringify(Est.cfg)); };

  /* ---------- Progreso entre partidas (finales vistos, tarjetas) ---------- */
  Est.prog = Object.assign({ finales: {}, tarjetas: {}, partidas: 0 }, json("prog", {}));
  Est.guardarProg = function () { escribir("prog", JSON.stringify(Est.prog)); };

  /* ---------- Logros ---------- */
  Est.LOGROS = (window.LOGROS_CAT || []).filter(function (l) { return l.juego === "ysd"; });
  Est.logros = json("logros", {});
  if (window.Logros) Object.keys(Est.logros).forEach(function (id) { window.Logros.dar("ysd", id, Est.logros[id]); });
  Est.logro = function (id) {
    if (Est.logros[id]) return false;
    if (Y.s && Y.s.trucos) return false;          // con trucos no se ganan logros (no ensucian los porcentajes de la base)
    var l = Est.LOGROS.filter(function (x) { return x.id === id; })[0];
    if (!l) return false;
    Est.logros[id] = Date.now();
    escribir("logros", JSON.stringify(Est.logros));
    if (window.Logros) window.Logros.dar("ysd", id);
    if (Est.alLogro) Est.alLogro(l);
    return true;
  };

  /* ---------- Partida ---------- */
  Est.nuevo = function (slot) {
    return {
      v: 1, slot: slot, fase: "acto1", ruta: 0, paso: 0, dia: 0, bloque: 0,
      cal: { evita: 0, casa: 0, disimula: 0, minimo: 0 }, hist: [],
      estamina: 6, carga: 0, apoyo: 0, recaidas: 0, sostenidos: 0, fallos: 0, intentos: 0,
      flags: { noche: 0, ocultar: 0, comida: 0, silencio: 0, nota: 0 }, ignorados: 0,
      inv: [], oculto: 0, clima: [], hoy: null, resultados: {}, ayudas: {}, libreta: [],
      mapa: "casa_cuarto", x: 3, y: 5, dir: 0, t: 0
    };
  };

  function resumen(slot) {
    var s = json("slot" + slot, null);
    if (!s) return { slot: slot, vacio: true };
    return { slot: slot, vacio: false, fase: s.fase, ruta: s.ruta, dia: s.dia, fecha: s.t, estamina: s.estamina, mapa: s.mapa, mini: s.mini || "" };
  }
  Est.listar = function () { var r = []; for (var i = 1; i <= Est.RANURAS; i++) r.push(resumen(i)); return r; };
  Est.guardar = function (s) { s.t = Date.now(); escribir("slot" + s.slot, JSON.stringify(s)); };
  // Copia la partida actual en otra ranura (como guardar en Omori). La partida que sigues jugando pasa a esa ranura.
  Est.guardarEn = function (s, slot) { s.slot = slot; Est.guardar(s); };
  Est.LUGARES = { casa_cuarto: "Tu cuarto", casa_cocina: "Cocina", casa_pasillo: "Pasillo de la casa", camino: "La avenida", escuela_pasillo: "Vestíbulo", escuela_salones: "Pasillo de salones", escuela_talleres: "Talleres",
    escuela_salon: "El salón", escuela_oficina: "Orientación", patio: "El patio", escuela_ala: "Pasillo de oficinas", escuela_banos: "Baños",
    casa_afuera: "Tu calle", escuela_afuera: "Entrada de la escuela" };
  Est.resumenTxt = function (r) {
    if (r.vacio) return "Vacía";
    var f = r.fase === "acto2" ? "Día " + r.dia + " de 3" : r.fase === "fin" ? "Terminada" : "Lunes, la mañana";
    var ruta = r.ruta && Y.Flujo && Y.Flujo.NOMBRE_RUTA ? " · " + Y.Flujo.NOMBRE_RUTA[r.ruta] : "";
    return f + ruta + (Est.LUGARES[r.mapa] ? " · " + Est.LUGARES[r.mapa] : "");
  };
  Est.cargar = function (slot) { return json("slot" + slot, null); };
  Est.borrar = function (slot) { borrar("slot" + slot); };
  Est.ultimaRanura = function () { var l = Est.listar().filter(function (r) { return !r.vacio; }); l.sort(function (a, b) { return b.fecha - a.fecha; }); return l[0] || null; };

  /* ---------- Reglas de números (ajustables en un solo lugar) ---------- */
  Est.NUM = { estMax: 6, estMin0: 3, bloques: 12, cargaMax: 10, recupera: 2, recuperaCansado: 1, cargaCansado: 8, dias: 5 };
  Est.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
})();
