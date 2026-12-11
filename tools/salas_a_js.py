"""Convierte las salas pintadas en datos para el juego. Corre esto cada vez que añadas o cambies imágenes en assets/ysd/salas/:

    python3 tools/salas_a_js.py

Por cada sala <id> (ids en js/ysd/mapas.js: casa_cuarto, casa_cocina, casa_pasillo, camino, escuela_salon, escuela_oficina,
escuela_pasillo, patio) busca en assets/ysd/salas/:
    <id>.png          el fondo pintado (todo lo que va DEBAJO del personaje). Con esto la sala deja de dibujarse con tiles.
    <id>_detalle.png  opcional, mismo tamaño que la sala de tiles (o que <id>.png): detalles pintados que van ENCIMA de los tiles y DEBAJO
                      del personaje. Con transparencia. Sirve para añadir detalle a un boceto de tiles sin pintar toda la sala.
    <id>_sobre.png    opcional, mismo tamaño: lo que va ENCIMA del personaje (copas, marcos, parte alta de paredes). Con transparencia.
    <id>_col.png      opcional, mismo tamaño: máscara de colisión. Con transparencia: lo OPACO no se puede pisar (el color da igual,
                      rojo es lo cómodo). Sin transparencia: lo NEGRO es libre y cualquier otro color es sólido.
Escribe js/ysd/salas.js. El tamaño de la sala sale del tamaño de la imagen (no hace falta que sea múltiplo de 32).
"""
import json
import os
import re
import sys
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DIR = os.path.join(RAIZ, "assets", "ysd", "salas")
CELDA = 8
s = open(os.path.join(RAIZ, "js", "ysd", "mapas.js"), encoding="utf-8").read()
DATOS = json.loads(s[s.index("{"):s.rindex("}") + 1])
MAPAS = DATOS["mapas"]


def mascara(im):
    """Rejilla de celdas de 8 px: '1' = sólido. Una celda es sólida si al menos un cuarto de sus píxeles lo son."""
    im = im.convert("RGBA"); w, h = im.size; px = im.load()
    tiene_alfa = any(px[x, y][3] < 255 for y in range(0, h, 4) for x in range(0, w, 4))
    filas = []
    for cy in range((h + CELDA - 1) // CELDA):
        fila = []
        for cx in range((w + CELDA - 1) // CELDA):
            tot = sol = 0
            for y in range(cy * CELDA, min(h, cy * CELDA + CELDA)):
                for x in range(cx * CELDA, min(w, cx * CELDA + CELDA)):
                    r, g, b, a = px[x, y]; tot += 1
                    if (a >= 128 if tiene_alfa else (r, g, b) != (0, 0, 0)): sol += 1
            fila.append("1" if sol * 4 >= tot else "0")
        filas.append("".join(fila))
    return filas


def main():
    salas, avisos = {}, []
    arch = sorted(os.listdir(DIR)) if os.path.isdir(DIR) else []
    ids = {}
    for nombre in arch:
        m = re.fullmatch(r"(.+?)(_detalle|_sobre|_col)?\.png", nombre)
        if not m: continue
        if m.group(1) not in MAPAS:
            avisos.append("«%s» no es una sala conocida (ids: %s)" % (nombre, ", ".join(MAPAS))); continue
        ids.setdefault(m.group(1), {})[m.group(2) or ""] = os.path.join(DIR, nombre)
    for sid, F in sorted(ids.items()):
        M = MAPAS[sid]
        if "" in F:
            w, h = Image.open(F[""]).size; S = {"w": w, "h": h, "fondo": True}; ref = "%s.png" % sid
        else:   # sin fondo pintado: la sala sigue siendo de tiles, con capas pintadas encima
            w, h = M["w"] * 32, M["h"] * 32; S = {"w": w, "h": h}; ref = "el boceto de tiles"
        for suf, clave in (("_detalle", "detalle"), ("_sobre", "sobre")):
            if suf in F:
                if Image.open(F[suf]).size != (w, h): avisos.append("%s%s.png no mide lo mismo que %s (%dx%d): se ignora" % (sid, suf, ref, w, h))
                else: S[clave] = True
        if "_col" in F:
            if Image.open(F["_col"]).size != (w, h): avisos.append("%s_col.png no mide lo mismo que %s (%dx%d): se ignora" % (sid, ref, w, h))
            else: S["col"] = mascara(Image.open(F["_col"]))
        elif "" in F:
            avisos.append("%s: no hay %s_col.png; la colisión sigue la cuadrícula del boceto, que no va a coincidir con tu dibujo" % (sid, sid))
        # puntos fuera de la sala o sobre zona sólida
        sol = (lambda px, py: S["col"][py // CELDA][px // CELDA] == "1") if "col" in S else None
        def revisa(txt, tx, ty):
            if not (0 <= tx * 32 < w and 0 <= ty * 32 < h): avisos.append("%s: %s queda fuera de la sala (%.2f, %.2f)" % (sid, txt, tx, ty))
            elif sol and sol(int(tx * 32 + 16), int(ty * 32 + 28)): avisos.append("%s: %s cae sobre una zona sólida (%.2f, %.2f)" % (sid, txt, tx, ty))
        for k, (ax, ay) in M["anclas"].items(): revisa("el punto «%s»" % k, ax, ay)
        for o, MM in MAPAS.items():
            for p in MM["puertas"]:
                if p["a"] == sid: revisa("la llegada desde %s" % o, p["tx"], p["ty"])
        if S.get("fondo") or S.get("detalle") or S.get("sobre") or S.get("col"): salas[sid] = S
    # escenas contemplativas: todas las imágenes assets/ysd/ysd_cont_*.png (así el juego no pide archivos que no existen)
    cont = sorted(f[:-4] for f in os.listdir(os.path.join(RAIZ, "assets", "ysd")) if f.startswith("ysd_cont_") and f.endswith(".png"))
    with open(os.path.join(RAIZ, "js", "ysd", "salas.js"), "w", encoding="utf-8") as f:
        f.write("// Generado por tools/salas_a_js.py. No editar a mano.\nwindow.YSD_SALAS = " + json.dumps(salas, separators=(",", ":")) + ";\n")
        f.write("window.YSD_CONT = " + json.dumps(cont) + ";\n")
    print("salas con arte pintado:", ", ".join(salas) or "ninguna (todas usan el boceto de tiles)")
    print("imágenes de escenas contemplativas:", len(cont))
    for a in avisos: print("AVISO:", a)


if __name__ == "__main__":
    main()
