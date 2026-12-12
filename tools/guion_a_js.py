"""Compila docs/guion/*.md a js/ysd/guion.js y valida el guion de «¿Y si se descubre todo?».

Uso:  python3 tools/guion_a_js.py          compila y valida (sale con error si algo está mal)
      python3 tools/guion_a_js.py --solo-validar

El formato está explicado en docs/guion/_formato.md.
"""
import glob
import json
import os
import re
import sys

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CARPETA = os.path.join(RAIZ, "docs", "guion")
SALIDA = os.path.join(RAIZ, "js", "ysd", "guion.js")

HABLANTES = {"MC", "Mamá", "Papá", "Iker", "Maestra", "Orientadora", "Psicóloga", "Tía", "Primo", "Narración",
             "Alguien", "Todos", "Compañero", "Compañera", "Compañeros", "Amigos", "Voz", "Pensamiento"}
EFECTOS = {"evita", "casa", "disimula", "minimo", "sost", "estamina", "carga", "apoyo", "ocultar", "noche", "comida",
           "silencio", "nota", "intento"}
COMANDOS = {"ir", "si", "set", "suma", "calcular_ruta", "ir_ruta", "acto2", "final", "musica", "sfx", "fade", "rotulo",
            "espera", "dar", "logro", "emote", "de", "msg", "inv", "comida", "confianza", "ultimo", "fin", "nombre"}
PROHIBIDAS = re.compile(
    r"trastorno|suicid|me corto|cortarme|cortarse|navaja|cuchilla|pastilla|sobredosis|calor[ií]as|\bkilos?\b|"
    r"no hay salida|quiero morir|quitarme la vida|matarme|adelgaz", re.I)

# Globos de emoción (@emote quien tipo): solo en escenas ligeras. Los nodos de ayuda, secretos, recaídas, finales y momentos de sostener nunca.
EMOTE_TIPOS = {"exclamacion", "interrogacion", "enojo", "gota", "idea", "puntos", "corazon", "zzz", "musica", "brillo"}
EMOTE_QUIEN = {"mc", "iker", "mama", "papa", "tia", "maestra", "orientadora", "psicologa", "grupo"}
EMOTE_NODOS = re.compile(r"^(com_inicio|cal\d+(_[a-z])?|r\d_intro|r\d_d\d)$")

RE_NODO = re.compile(r"^##\s+([a-z0-9_]+)\s*$")
RE_OPC = re.compile(r"^-\s+(.+?)\s*->\s*(\.|[a-z0-9_]+)\s*(\{[^}]*\})?\s*(\?.+)?$")
RE_DIAL = re.compile(r"^([A-ZÁÉÍÓÚÑ][^:()>]{0,23}?)(?:\(([a-z_]+)\))?:\s+(.+)$")
RE_EF = re.compile(r"^\s*([a-z]+)\s*([:=])\s*([+-]?\d+)\s*$")

ERRORES = []


def err(arch, n, msg):
    ERRORES.append("%s:%d: %s" % (os.path.basename(arch), n, msg))


def efectos(txt, arch, n):
    res = []
    if not txt:
        return res
    for trozo in txt.strip("{}").split(","):
        if not trozo.strip():
            continue
        m = RE_EF.match(trozo)
        if not m or m.group(1) not in EFECTOS:
            err(arch, n, "efecto no válido: %r" % trozo.strip())
            continue
        modo = "=" if m.group(2) == "=" else "+"
        res.append([m.group(1), modo, int(m.group(3))])
    return res


def parsear(arch):
    nodos, actual, n = {}, None, 0
    for n, crudo in enumerate(open(arch, encoding="utf-8"), 1):
        ln = crudo.rstrip("\n").strip()
        m = RE_NODO.match(ln)
        if m:
            actual = m.group(1)
            if actual in nodos or any(actual in d for d in TODOS):
                err(arch, n, "nodo repetido: " + actual)
            nodos[actual] = {"ops": [], "arch": arch, "lin": n}
            continue
        if actual is None or not ln or ln.startswith("//") or ln.startswith("#"):
            continue
        ops = nodos[actual]["ops"]
        if PROHIBIDAS.search(ln):
            err(arch, n, "palabra o contenido que nunca debe aparecer: " + PROHIBIDAS.search(ln).group(0))
        if len(ln) > 260:
            err(arch, n, "línea demasiado larga (máximo 260 caracteres)")
        if ln.startswith("@"):
            partes = ln[1:].split(None, 1)
            cmd, arg = partes[0], (partes[1] if len(partes) > 1 else "")
            if cmd not in COMANDOS:
                err(arch, n, "comando desconocido: @" + cmd)
            if cmd == "emote":
                pa = arg.split()
                if len(pa) != 2 or pa[0] not in EMOTE_QUIEN or pa[1] not in EMOTE_TIPOS:
                    err(arch, n, "@emote necesita «quien tipo» (quien: %s; tipo: %s)" % (", ".join(sorted(EMOTE_QUIEN)), ", ".join(sorted(EMOTE_TIPOS))))
                if not EMOTE_NODOS.match(actual or ""):
                    err(arch, n, "los @emote solo van en escenas ligeras (com_inicio, cal*, rX_intro, rX_dN); «%s» es una escena seria" % actual)
            op = {"t": "c", "n": cmd, "a": arg}
            if cmd == "si":
                ms = re.match(r"^(.+?)\s*->\s*([a-z0-9_]+)$", arg)
                if not ms:
                    err(arch, n, "@si necesita «condición -> nodo»")
                else:
                    op = {"t": "si", "c": ms.group(1), "a": ms.group(2)}
            elif cmd == "ir":
                op = {"t": "ir", "a": arg}
            ops.append(op)
        elif ln.startswith(">"):
            ops.append({"t": "n", "x": ln[1:].strip()})
        elif ln.startswith("- "):
            mo = RE_OPC.match(ln)
            if not mo:
                err(arch, n, "opción mal escrita. Debe ser: - Texto -> nodo {efectos} ?condición")
                continue
            o = {"x": mo.group(1), "a": mo.group(2), "e": efectos(mo.group(3), arch, n)}
            if mo.group(4):
                o["c"] = mo.group(4).lstrip("? ").strip()
            if ops and ops[-1]["t"] == "o":
                ops[-1]["o"].append(o)
            else:
                ops.append({"t": "o", "o": [o]})
        else:
            md = RE_DIAL.match(ln)
            if not md:
                err(arch, n, "línea no reconocida (usa «Nombre: texto», «> narración», «@comando» o «- opción -> nodo»)")
                continue
            if md.group(1).strip() not in HABLANTES:
                err(arch, n, "hablante desconocido: " + md.group(1))
            ops.append({"t": "d", "q": md.group(1).strip(), "r": md.group(2) or "", "x": md.group(3)})
    return nodos


def destinos(nodo):
    for op in nodo["ops"]:
        if op["t"] in ("ir", "si"):
            yield op["a"]
        elif op["t"] == "o":
            for o in op["o"]:
                if o["a"] != ".":
                    yield o["a"]
        elif op["t"] == "c" and op["n"] == "ir_ruta":
            for r in "1234":
                yield "r%s_%s" % (r, op["a"].strip())


def requeridos():
    req = ["aviso", "com_inicio", "rec_bueno"] + ["cal%d" % i for i in range(1, 8)]
    # Pasado de MC, final verdadero y escenas después de los créditos (comunes a las 4 rutas)
    req += ["rec_foto", "rec_reloj", "rec_silbido", "rec_funeral", "fin_verdadero", "post_malo", "post_bueno", "post_verdadero"]
    ay = {"1": [("orientadora", ["funciona"]), ("iker", ["medias"]), ("mama", ["bloquea"]), ("grupo", ["bloquea"])],
          "2": [("orientadora", ["funciona"]), ("maestra", ["funciona"]), ("tia", ["medias"]), ("mama", ["bloquea"]), ("papa", ["bloquea"])],
          "3": [("iker", ["bloquea", "funciona"]), ("psicologa", ["funciona"]), ("maestra", ["medias"]), ("grupo", ["bloquea"])],
          "4": [("maestra", ["funciona"]), ("orientadora", ["medias"]), ("grupo", ["bloquea"])]}
    for r in "1234":
        for s in ("intro", "m1", "m2", "m3", "acto2", "d1", "d2", "d3", "d4", "d5", "recaida_a", "grieta", "recaida_d3",
                  "fin_falso", "fin_recaida", "fin_bueno", "fin_abierto", "fin_secreto"):
            req.append("r%s_%s" % (r, s))
        for npc, resultados in ay[r]:
            req.append("r%s_hb_%s" % (r, npc))
            for res in resultados:
                req.append("r%s_ay_%s_%s" % (r, npc, res))
        for ev in ("noche", "ocultar", "comida"):
            req.append("sec_%s_%s" % (ev, r))
        for n in "123":
            req.append("sueno_%s_%s" % (n, r))
    return req


def mensajes(nodos):
    """Los nodos msg_R_dD_k se convierten en mensajes del celular."""
    res = []
    for id_, nd in sorted(nodos.items()):
        m = re.match(r"^msg_([1-4])_d([1-5])_[a-z0-9]+$", id_)
        if not m:
            continue
        msg = {"id": id_, "ruta": int(m.group(1)), "dia": int(m.group(2)), "de": "", "texto": "", "inv": False,
               "comida": False, "confianza": False, "ultimo": False, "op": []}
        for op in nd["ops"]:
            if op["t"] == "c":
                if op["n"] == "de":
                    msg["de"] = op["a"].strip()
                elif op["n"] in ("msg", "inv"):
                    msg["texto"] = op["a"].strip()
                    msg["inv"] = op["n"] == "inv"
                elif op["n"] in ("comida", "confianza", "ultimo"):
                    msg[op["n"]] = True
            elif op["t"] == "o":
                msg["op"] = [{"x": o["x"], "e": o["e"]} for o in op["o"]]
        if not msg["de"] or not msg["texto"]:
            err(nd["arch"], nd["lin"], "mensaje sin @de o sin @msg/@inv: " + id_)
        res.append(msg)
    return res


TODOS = []


def main():
    solo = "--solo-validar" in sys.argv
    archivos = sorted(f for f in glob.glob(os.path.join(CARPETA, "*.md")) if not os.path.basename(f).startswith("_"))
    nodos = {}
    for f in archivos:
        d = parsear(f)
        TODOS.append(d)
        nodos.update(d)
    for id_, nd in nodos.items():
        for dest in destinos(nd):
            if dest not in nodos:
                err(nd["arch"], nd["lin"], "el nodo %s apunta a «%s», que no existe" % (id_, dest))
    faltan = [r for r in requeridos() if r not in nodos]
    if faltan and not os.environ.get("YSD_PARCIAL"):
        ERRORES.append("faltan %d nodos requeridos, por ejemplo: %s" % (len(faltan), ", ".join(faltan[:8])))
    msgs = mensajes(nodos)
    if ERRORES:
        print("\n".join(ERRORES[:60]))
        print("%d problema(s)." % len(ERRORES))
        sys.exit(1)
    if not solo:
        salida = {"nodos": {k: v["ops"] for k, v in nodos.items()}, "msgs": msgs}
        with open(SALIDA, "w", encoding="utf-8") as f:
            f.write("// Generado por tools/guion_a_js.py desde docs/guion/*.md. No editar a mano.\n"
                    "window.YSD_GUION = " + json.dumps(salida, ensure_ascii=False) + ";\n")
    palabras = sum(len(op.get("x", "").split()) for nd in nodos.values() for op in nd["ops"] if op["t"] in ("d", "n"))
    print("OK: %d nodos, %d mensajes, %d palabras de diálogo." % (len(nodos), len(msgs), palabras))


if __name__ == "__main__":
    main()
