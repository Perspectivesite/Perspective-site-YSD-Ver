// Logros de Perspective, guardados en este navegador (localStorage). Funciona sin cuenta y sin Firebase.
// Si hay sesión, nube.js los sube. Uso en los juegos: Logros.dar("depresion", "terminar").
// La etiqueta <script src=".../logros.js" data-juego="x"> también registra que ese juego se abrió.
(function () {
  "use strict";
  var K = "perspective_logros_v1";
  var mem = null;

  function leer() {
    if (mem) return mem;
    try { var d = JSON.parse(window.localStorage.getItem(K)); if (d && d.logros && d.juegos) return (mem = d); } catch (e) {}
    return (mem = { logros: {}, juegos: {} });
  }
  function guardar() { try { window.localStorage.setItem(K, JSON.stringify(mem)); } catch (e) {} }
  function cambio() { if (window.Nube && window.Nube.sync) window.Nube.sync(); }

  var L = window.Logros = {
    datos: leer,
    dar: function (juego, id, ts) {
      var d = leer(), k = juego + "_" + id;
      if (d.logros[k]) return false;
      if (!(window.LOGROS_CAT || []).some(function (l) { return l.juego === juego && l.id === id; })) return false;
      d.logros[k] = ts || Date.now();
      guardar(); cambio();
      return true;
    },
    abrir: function (juego) {
      var d = leer();
      if (d.juegos[juego] || !(window.LOGROS_JUEGOS || {})[juego]) return;
      d.juegos[juego] = Date.now();
      guardar(); cambio();
    },
    // Une lo que viene de la nube con lo local (nunca borra nada local).
    mezclar: function (nube) {
      var d = leer();
      ["logros", "juegos"].forEach(function (t) {
        Object.keys(nube[t] || {}).forEach(function (k) { if (!d[t][k]) d[t][k] = nube[t][k]; });
      });
      guardar();
    }
  };

  var s = document.currentScript;
  if (s && s.dataset.juego) L.abrir(s.dataset.juego);
})();
