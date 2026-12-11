// Genera sql/logros_seed.sql desde js/logros-catalogo.js. Córrelo (node tools/sembrar_logros_sql.js) cada vez que cambies el catálogo
// y luego importa ese archivo en MySQL (phpMyAdmin → Importar).
const fs = require("fs"), path = require("path"), vm = require("vm");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../js/logros-catalogo.js"), "utf8"), ctx);
const filas = ctx.window.LOGROS_CAT.map(l => `('${l.juego}_${l.id}', '${l.juego}', ${l.oculto ? 1 : 0})`);
const sql = "-- Generado por tools/sembrar_logros_sql.js. No lo edites a mano.\nINSERT INTO logros (clave, juego, oculto) VALUES\n" + filas.join(",\n") +
  "\nON DUPLICATE KEY UPDATE juego = VALUES(juego), oculto = VALUES(oculto);\n";
fs.writeFileSync(path.join(__dirname, "../sql/logros_seed.sql"), sql);
console.log("Escritos", filas.length, "logros en sql/logros_seed.sql");
