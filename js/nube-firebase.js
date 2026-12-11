// Cuentas y logros en la nube (Firebase Auth + Firestore, SDK «compat» cargado solo si hay configuración).
// Modelo y reglas: docs/firebase.md y firestore.rules. Sin configuración, Nube.activo = false y no pasa nada.
(function () {
  "use strict";
  if (window.NUBE !== "firebase") return;          // js/config.js decide: "firebase" usa este archivo, "mysql" usa js/nube.js
  var cfg = window.FIREBASE_CONFIG;
  var N = window.Nube = { activo: !!(cfg && cfg.apiKey), usuario: null, error: null, listo: null, alCambiar: null };
  if (!N.activo) { N.sync = function () {}; return; }

  var V = "10.12.2", BASE = "https://www.gstatic.com/firebasejs/" + V + "/firebase-";
  var auth, db, FV, busy = false, otra = false, SES = "perspective_sesion";
  var siempre = document.currentScript && document.currentScript.dataset.siempre; // logros.html: siempre conecta

  function script(u) {
    return new Promise(function (ok, mal) {
      var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = function () { mal(new Error("No se pudo cargar " + u)); };
      document.head.appendChild(s);
    });
  }
  function avisar() { if (N.alCambiar) N.alCambiar(); }
  function ms(t) { return t && t.toMillis ? t.toMillis() : Date.now(); }

  N.iniciar = function () {
    if (N.listo) return N.listo;
    N.listo = script(BASE + "app-compat.js")
      .then(function () { return Promise.all([script(BASE + "auth-compat.js"), script(BASE + "firestore-compat.js")]); })
      .then(function () {
        window.firebase.initializeApp(cfg);
        auth = window.firebase.auth(); db = window.firebase.firestore(); FV = window.firebase.firestore.FieldValue;
        return new Promise(function (ok) {
          var primera = true;
          auth.onAuthStateChanged(function (u) {
            N.usuario = u;
            try { window.localStorage.setItem(SES, u ? "1" : ""); } catch (e) {}
            if (u) N.sync();
            avisar();
            if (primera) { primera = false; ok(); }
          });
        });
      })
      .catch(function (e) { N.error = e; console.warn("[nube]", e); avisar(); });
    return N.listo;
  };

  function subir(doc, contador, datos, campo) {
    var b = db.batch(), c = {};
    c[campo] = FV.increment(1);
    b.set(doc, datos);
    b.set(contador, c, { merge: true });
    return b.commit();
  }

  // Une lo local con lo de la cuenta y sube lo que falte. Los contadores suben en el mismo lote.
  N.sync = function () {
    if (!auth || !N.usuario) { if (!N.listo && window.localStorage.getItem(SES)) N.iniciar(); return; }
    if (busy) { otra = true; return; }
    busy = true;
    var ref = db.collection("usuarios").doc(N.usuario.uid), nube = { logros: {}, juegos: {} };
    Promise.all([ref.collection("logros").get(), ref.collection("juegos").get()]).then(function (r) {
      r[0].forEach(function (d) { nube.logros[d.id] = ms(d.data().obtenidoEn); });
      r[1].forEach(function (d) { nube.juegos[d.id] = ms(d.data().desde); });
      window.Logros.mezclar(nube);
      var loc = window.Logros.datos(), seq = Promise.resolve();
      Object.keys(loc.juegos).filter(function (j) { return !nube.juegos[j]; }).forEach(function (j) {
        seq = seq.then(function () {
          return subir(ref.collection("juegos").doc(j), db.collection("conteoJuegos").doc(j), { desde: FV.serverTimestamp() }, "jugadores");
        }).catch(function (e) { console.warn("[nube] juego", j, e); });
      });
      Object.keys(loc.logros).filter(function (k) { return !nube.logros[k]; }).forEach(function (k) {
        seq = seq.then(function () {
          return subir(ref.collection("logros").doc(k), db.collection("conteoLogros").doc(k), { juego: k.split("_")[0], obtenidoEn: FV.serverTimestamp() }, "desbloqueos");
        }).catch(function (e) { console.warn("[nube] logro", k, e); });
      });
      return seq;
    }).catch(function (e) { N.error = e; console.warn("[nube]", e); })
      .then(function () { busy = false; avisar(); if (otra) { otra = false; N.sync(); } });
  };

  // Porcentaje: { logros: {clave: desbloqueos}, juegos: {juego: jugadores} }
  N.conteos = function () {
    return Promise.all([db.collection("conteoLogros").get(), db.collection("conteoJuegos").get()]).then(function (r) {
      var o = { logros: {}, juegos: {} };
      r[0].forEach(function (d) { o.logros[d.id] = d.data().desbloqueos || 0; });
      r[1].forEach(function (d) { o.juegos[d.id] = d.data().jugadores || 0; });
      return o;
    });
  };

  N.registrar = function (mail, clave) { return auth.createUserWithEmailAndPassword(mail, clave); };
  N.entrar = function (mail, clave) { return auth.signInWithEmailAndPassword(mail, clave); };
  N.google = function () { return auth.signInWithPopup(new window.firebase.auth.GoogleAuthProvider()); };
  N.salir = function () { return auth.signOut(); };

  // Borra logros y juegos de la cuenta (restando contadores), el documento y la cuenta de acceso.
  N.borrar = function () {
    var u = auth.currentUser, ref = db.collection("usuarios").doc(u.uid), seq = Promise.resolve();
    return Promise.all([ref.collection("logros").get(), ref.collection("juegos").get()]).then(function (r) {
      [["logros", "conteoLogros", "desbloqueos", r[0]], ["juegos", "conteoJuegos", "jugadores", r[1]]].forEach(function (t) {
        t[3].forEach(function (d) {
          seq = seq.then(function () {
            var b = db.batch(), c = {};
            c[t[2]] = FV.increment(-1);
            b.delete(d.ref);
            b.set(db.collection(t[1]).doc(d.id), c, { merge: true });
            return b.commit();
          });
        });
      });
      return seq;
    }).then(function () { return ref.delete(); })
      .then(function () { return u.delete(); })
      .catch(function (e) {
        if (e && e.code === "auth/requires-recent-login") { return auth.signOut().then(function () { throw e; }); }
        throw e;
      });
  };

  if (siempre || window.localStorage.getItem(SES)) N.iniciar();
})();
