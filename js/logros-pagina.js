// Página «Mis logros»: lista por juego, porcentaje de jugadores (si hay nube) y cuenta.
(function () {
  "use strict";
  var MIN = 10; // no se muestra porcentaje con menos jugadores: con 2 personas "50 %" no dice nada
  var cuenta = document.getElementById("cuenta"), lista = document.getElementById("lista");
  var N = window.Nube, conteos = null, msg = "";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function pintarLista() {
    var mios = window.Logros.datos().logros, cat = window.LOGROS_CAT, html = "";
    Object.keys(window.LOGROS_JUEGOS).forEach(function (j) {
      var l = cat.filter(function (x) { return x.juego === j; });
      var n = l.filter(function (x) { return mios[j + "_" + x.id]; }).length;
      var jug = conteos && conteos.juegos[j];
      html += '<h2>' + esc(window.LOGROS_JUEGOS[j]) + '</h2><p class="g-sub">' + n + " de " + l.length + " desbloqueados</p>";
      l.forEach(function (x) {
        var k = j + "_" + x.id, ok = !!mios[k], ver = ok || !x.oculto;
        var pct = (ver && conteos && jug >= MIN) ? Math.min(100, Math.round(100 * (conteos.logros[k] || 0) / jug)) + " % de los jugadores" : "";
        html += '<div class="lg-logro' + (ok ? "" : " bloq") + '"><strong>' + esc(ver ? x.nom : "???") + (ok ? " ✓" : "") + "</strong>" +
          esc(ver ? x.desc : "Un logro oculto.") + (pct ? '<br><small>' + pct + "</small>" : "") + "</div>";
      });
    });
    lista.innerHTML = html;
  }

  function pintarCuenta() {
    if (!N || !N.activo) {
      cuenta.innerHTML = '<p class="g-sub">Tus logros se guardan en este navegador. Las cuentas y los porcentajes de otros jugadores todavía no están activos.</p>';
      return;
    }
    var h = "";
    if (N.error && !N.usuario) h += '<p class="g-sub">No se pudo conectar con el servidor. Tus logros siguen guardados aquí.</p>';
    if (N.usuario) {
      h += '<p>Sesión iniciada como <strong>' + esc(N.usuario.email || "tu cuenta") + '</strong>. Tus logros se sincronizan.</p>' +
        '<button class="g-btn ghost" data-a="salir">Cerrar sesión</button> <button class="g-btn ghost" data-a="borrar">Borrar mi cuenta y mis datos</button>';
    } else {
      h += '<p class="g-sub">Con una cuenta tus logros no se pierden si cambias de navegador. Es opcional: los juegos funcionan igual sin ella. ' +
        'Se guarda solo tu correo, qué logros tienes y qué juegos abriste. Nunca tus decisiones en las partidas.</p>' +
        '<form id="f-cuenta"><p><label>Correo<br><input type="email" name="mail" autocomplete="email" required></label></p>' +
        '<p><label>Contraseña (mínimo 6)<br><input type="password" name="clave" autocomplete="current-password" minlength="6" required></label></p>' +
        '<button class="g-btn" data-a="entrar" type="submit">Entrar</button> <button class="g-btn ghost" type="button" data-a="crear">Crear cuenta</button> ' +
        (N.sinGoogle ? '' : '<button class="g-btn ghost" type="button" data-a="google">Entrar con Google</button>') + '</form>';
    }
    cuenta.innerHTML = h + '<p role="status" id="msg">' + esc(msg) + "</p>";
  }

  var ERR = {
    "auth/invalid-credential": "Correo o contraseña incorrectos.", "auth/wrong-password": "Correo o contraseña incorrectos.",
    "auth/user-not-found": "Correo o contraseña incorrectos.", "auth/email-already-in-use": "Ese correo ya tiene una cuenta.",
    "auth/weak-password": "La contraseña es muy corta.", "auth/invalid-email": "El correo no es válido.",
    "auth/popup-closed-by-user": "Cerraste la ventana de Google.", "auth/requires-recent-login": "Tus datos se borraron. Para eliminar también la cuenta, entra otra vez y repite."
  };
  function correr(p) {
    msg = "";
    p.catch(function (e) { msg = ERR[e && e.code] || "No se pudo completar. Inténtalo de nuevo."; }).then(pintarCuenta);
  }

  cuenta.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-a]"); if (!b) return;
    var f = document.getElementById("f-cuenta"), a = b.dataset.a;
    if (a === "salir") correr(N.salir());
    else if (a === "google") correr(N.google());
    else if (a === "borrar") { if (confirm("Se borrarán tu cuenta y tus logros en la nube. Los de este navegador se quedan. ¿Seguir?")) correr(N.borrar()); }
    else if (a === "crear") { if (f.reportValidity()) correr(N.registrar(f.mail.value, f.clave.value)); }
  });
  cuenta.addEventListener("submit", function (ev) {
    ev.preventDefault(); var f = ev.target; correr(N.entrar(f.mail.value, f.clave.value));
  });

  function refrescar() { pintarLista(); if (!document.activeElement || !cuenta.contains(document.activeElement)) pintarCuenta(); }
  pintarLista(); pintarCuenta();
  if (N && N.activo) {
    N.alCambiar = refrescar;
    N.iniciar().then(function () { return N.conteos(); }).then(function (c) { conteos = c; pintarLista(); }).catch(function () {});
  }
})();
