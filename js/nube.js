// Cuentas y logros en el servidor (PHP + MySQL, carpeta api/). Misma interfaz que tenía la versión de Firebase.
// Si el servidor no responde, no pasa nada: los logros se quedan en el navegador (js/logros.js).
(function () {
  "use strict";
  if (window.NUBE === "firebase") return;          // con Firebase se usa js/nube-firebase.js
  var script = document.currentScript;
  var URL_API = script && script.src ? new URL("../api/index.php", script.src).href : "api/index.php";
  var N = window.Nube = { activo: window.NUBE_API !== false, usuario: null, error: null, listo: null, alCambiar: null };
  if (!N.activo) { N.sync = function () {}; return; }

  var busy = false, otra = false, SES = "perspective_sesion";
  var siempre = script && script.dataset.siempre;

  function avisar() { if (N.alCambiar) N.alCambiar(); }
  function llamar(cuerpo) {
    return fetch(URL_API, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" }, body: JSON.stringify(cuerpo) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) { var e = new Error(d.error || "http-" + r.status); e.code = d.error || "http-" + r.status; throw e; }
          return d;
        });
      });
  }
  function poner(u) { N.usuario = u; try { window.localStorage.setItem(SES, u ? "1" : ""); } catch (e) {} }

  N.iniciar = function () {
    if (N.listo) return N.listo;
    N.listo = llamar({ a: "yo" }).then(function (d) { poner(d.usuario); if (N.usuario) N.sync(); })
      .catch(function (e) { N.error = e; console.warn("[nube]", e); })
      .then(avisar);
    return N.listo;
  };

  // Une lo local con lo de la cuenta: sube lo que falte y trae lo que no esté en este navegador.
  N.sync = function () {
    if (!N.usuario) { if (!N.listo && window.localStorage.getItem(SES)) N.iniciar(); return; }
    if (busy) { otra = true; return; }
    busy = true;
    llamar({ a: "sync", logros: window.Logros.datos().logros, juegos: window.Logros.datos().juegos })
      .then(function (nube) { window.Logros.mezclar(nube); })
      .catch(function (e) { N.error = e; console.warn("[nube]", e); })
      .then(function () { busy = false; avisar(); if (otra) { otra = false; N.sync(); } });
  };

  // Porcentaje: { logros: {clave: desbloqueos}, juegos: {juego: jugadores} }
  N.conteos = function () { return llamar({ a: "conteos" }); };

  function entrada(a, mail, clave) {
    return llamar({ a: a, mail: mail, clave: clave }).then(function (d) { poner(d.usuario); N.sync(); avisar(); });
  }
  N.registrar = function (mail, clave) { return entrada("registrar", mail, clave); };
  N.entrar = function (mail, clave) { return entrada("entrar", mail, clave); };
  N.sinGoogle = true;   // con MySQL no hay «Entrar con Google» (haría falta OAuth propio)
  N.salir = function () { return llamar({ a: "salir" }).then(function () { poner(null); avisar(); }); };
  N.borrar = function () { return llamar({ a: "borrar" }).then(function () { poner(null); avisar(); }); };

  if (siempre || window.localStorage.getItem(SES)) N.iniciar();
})();
