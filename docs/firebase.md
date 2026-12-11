# Cuentas y logros con Firebase

`js/config.js` tiene `window.NUBE = "firebase"` y la configuración de tu proyecto (`perspecitve-site`). Para volver a MySQL, cambia a `"mysql"` (ver `mysql-logros.md`).

## Activar (una vez, en console.firebase.google.com)
1. **Authentication → Comenzar → Método de acceso:** activa **Correo electrónico/contraseña**. Si quieres el botón «Entrar con Google», activa también **Google**.
2. **Authentication → Configuración → Dominios autorizados:** agrega el dominio donde subas el sitio (por ejemplo `tuusuario.github.io`). `localhost` ya viene.
3. **Firestore Database → Crear base de datos** (modo producción, la región que quieras).
4. **Firestore → Reglas:** pega el contenido de `firestore.rules` y publica. Sin estas reglas, nadie puede escribir (o cualquiera podría, si dejaste el modo de prueba).

Ya no hace falta sembrar el catálogo de logros: las reglas validan que la clave tenga la forma `juego_id`.

## Probar
Abre `logros.html` (con un servidor local, por ejemplo `python3 -m http.server`, o ya subido), crea una cuenta, consigue un logro en un juego y revisa en Firestore → `usuarios/<uid>/logros`.

## Qué se guarda
- `usuarios/{uid}/logros/{clave}`: `juego`, `obtenidoEn`.
- `usuarios/{uid}/juegos/{juego}`: `desde` (qué juegos abrió esa cuenta).
- `conteoLogros/{clave}.desbloqueos` y `conteoJuegos/{juego}.jugadores`: contadores para los porcentajes.
- Correo y contraseña los guarda Firebase Authentication (no Firestore). Las partidas guardadas siguen solo en el navegador.

## Subir
Con Firebase el sitio puede ir en cualquier hosting estático (GitHub Pages, Netlify, Firebase Hosting). Con Firebase Hosting: `npm i -g firebase-tools`, `firebase login`, `firebase init` (elige el proyecto existente, sin sobrescribir `firebase.json` ni `firestore.rules`) y `firebase deploy`.

## Pasar después a MySQL
Ver la sección 6 de `PLAN_YSD_ULTIMO_DIA.md`: exportar usuarios y Firestore, convertir a `INSERT` y cambiar `window.NUBE` a `"mysql"`. Las contraseñas no se pueden migrar.
