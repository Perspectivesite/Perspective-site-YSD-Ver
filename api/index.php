<?php
// API de cuentas y logros de Perspective (PHP + MySQL). Una sola entrada: POST JSON {"a": "<acción>", ...}.
// Acciones: yo, registrar, entrar, salir, sync, conteos, borrar. Errores: {"error":"auth/..."} con código HTTP 4xx.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function fin(array $d, int $code = 200): void { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function mal(string $e, int $code = 400): void { fin(['error' => $e], $code); }

$cfg = @include __DIR__ . '/config.php';
if (!is_array($cfg)) mal('servidor-sin-configurar', 503);
try {
  $db = new PDO($cfg['dsn'], $cfg['user'] ?? null, $cfg['pass'] ?? null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
} catch (Throwable $e) { mal('servidor-sin-base', 503); }
$ignore = $db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite' ? 'INSERT OR IGNORE' : 'INSERT IGNORE';

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'secure' => !empty($_SERVER['HTTPS']), 'path' => '/']);
session_name('perspective');
session_start();

$in = json_decode(file_get_contents('php://input') ?: '[]', true);
if (!is_array($in)) $in = [];
$a = (string)($in['a'] ?? ($_GET['a'] ?? ''));
$lectura = in_array($a, ['yo', 'conteos'], true);
// Las acciones que cambian algo exigen POST con la cabecera X-Requested-With (un formulario de otro sitio no puede enviarla).
if (!$lectura && ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'fetch')) mal('peticion-invalida', 400);

function uid(): int { return (int)($_SESSION['uid'] ?? 0); }
function necesita(): int { $u = uid(); if (!$u) mal('auth/no-sesion', 401); return $u; }
function ts(int $ms): string { $s = max(0, min((int)($ms / 1000), time())); return gmdate('Y-m-d H:i:s', $s); }

switch ($a) {
  case 'yo':
    $r = null;
    if (uid()) { $s = $db->prepare('SELECT correo FROM usuarios WHERE id = ?'); $s->execute([uid()]); $r = $s->fetch(); if (!$r) unset($_SESSION['uid']); }
    fin(['usuario' => $r ? ['email' => $r['correo']] : null]);

  case 'registrar':
  case 'entrar':
    $mail = strtolower(trim((string)($in['mail'] ?? ''))); $clave = (string)($in['clave'] ?? '');
    if (!filter_var($mail, FILTER_VALIDATE_EMAIL) || strlen($mail) > 190) mal('auth/invalid-email');
    if ($a === 'registrar') {
      if (strlen($clave) < 6 || strlen($clave) > 200) mal('auth/weak-password');
      $s = $db->prepare('SELECT 1 FROM usuarios WHERE correo = ?'); $s->execute([$mail]);
      if ($s->fetch()) mal('auth/email-already-in-use', 409);
      $db->prepare('INSERT INTO usuarios (correo, clave_hash, creado) VALUES (?, ?, ?)')->execute([$mail, password_hash($clave, PASSWORD_DEFAULT), gmdate('Y-m-d H:i:s')]);
      $id = (int)$db->lastInsertId();
    } else {
      $s = $db->prepare('SELECT id, clave_hash FROM usuarios WHERE correo = ?'); $s->execute([$mail]); $u = $s->fetch();
      // Siempre se hace un password_verify para que tardar lo mismo no revele si el correo existe.
      $ok = password_verify($clave, $u['clave_hash'] ?? '$2y$10$usesomesillystringforsaleeIdkjjkdsfhjkdsfhjkdsfhjkdsfhjkdsfhj');
      if (!$u || !$ok) mal('auth/invalid-credential', 401);
      $id = (int)$u['id'];
    }
    session_regenerate_id(true); $_SESSION['uid'] = $id;
    fin(['usuario' => ['email' => $mail]]);

  case 'salir':
    $_SESSION = []; session_destroy(); fin(['ok' => true]);

  case 'sync':   // recibe lo local, guarda lo que falte (nunca borra) y devuelve todo lo de la cuenta
    $u = necesita();
    $cat = $db->query('SELECT clave, juego FROM logros')->fetchAll(PDO::FETCH_KEY_PAIR);
    $juegos = array_unique(array_values($cat));
    $db->beginTransaction();
    foreach ((array)($in['logros'] ?? []) as $k => $ms) {
      if (isset($cat[$k])) $db->prepare("$ignore INTO usuario_logros (usuario_id, clave, obtenido_en) VALUES (?, ?, ?)")->execute([$u, $k, ts((int)$ms)]);
    }
    foreach ((array)($in['juegos'] ?? []) as $j => $ms) {
      if (in_array($j, $juegos, true)) $db->prepare("$ignore INTO usuario_juegos (usuario_id, juego, desde) VALUES (?, ?, ?)")->execute([$u, $j, ts((int)$ms)]);
    }
    $db->commit();
    $out = ['logros' => [], 'juegos' => []];
    $s = $db->prepare('SELECT clave, obtenido_en FROM usuario_logros WHERE usuario_id = ?'); $s->execute([$u]);
    foreach ($s as $r) $out['logros'][$r['clave']] = strtotime($r['obtenido_en'] . ' UTC') * 1000;
    $s = $db->prepare('SELECT juego, desde FROM usuario_juegos WHERE usuario_id = ?'); $s->execute([$u]);
    foreach ($s as $r) $out['juegos'][$r['juego']] = strtotime($r['desde'] . ' UTC') * 1000;
    fin($out);

  case 'conteos':   // para el porcentaje: desbloqueos por logro y jugadores por juego (solo números, sin datos de nadie)
    $out = ['logros' => new stdClass(), 'juegos' => new stdClass()]; $l = []; $j = [];
    foreach ($db->query('SELECT clave, COUNT(*) AS n FROM usuario_logros GROUP BY clave') as $r) $l[$r['clave']] = (int)$r['n'];
    foreach ($db->query('SELECT juego, COUNT(*) AS n FROM usuario_juegos GROUP BY juego') as $r) $j[$r['juego']] = (int)$r['n'];
    fin(['logros' => $l ?: new stdClass(), 'juegos' => $j ?: new stdClass()]);

  case 'borrar':
    $u = necesita();
    $db->beginTransaction();
    foreach (['usuario_logros', 'usuario_juegos'] as $t) $db->prepare("DELETE FROM $t WHERE usuario_id = ?")->execute([$u]);
    $db->prepare('DELETE FROM usuarios WHERE id = ?')->execute([$u]);
    $db->commit();
    $_SESSION = []; session_destroy(); fin(['ok' => true]);

  default: mal('accion-desconocida');
}
