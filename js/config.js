// Dónde se guardan cuentas y logros:
//   "firebase" -> Firebase Auth + Firestore (js/nube-firebase.js, reglas en firestore.rules). Ver docs/firebase.md.
//   "mysql"    -> PHP + MySQL (carpeta api/, js/nube.js). Ver docs/mysql-logros.md.
// Sin conexión, los logros siempre se quedan en el navegador y se suben cuando se pueda.
window.NUBE = "firebase";

// La apiKey de Firebase para web es pública por diseño: lo que protege los datos son las reglas (firestore.rules).
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCa0AlJKaigm8GLkfUnjyXosq713uyia9U",
  authDomain: "perspecitve-site.firebaseapp.com",
  projectId: "perspecitve-site",
  storageBucket: "perspecitve-site.firebasestorage.app",
  messagingSenderId: "121684741365",
  appId: "1:121684741365:web:74e7d57ce8aa20123bc9bc"
};

// Pon false para apagar las cuentas por completo (solo navegador).
window.NUBE_API = true;
