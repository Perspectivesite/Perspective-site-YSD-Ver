"""Sprites de los NPC (mamá, papá, tía, maestra, orientadora, psicóloga, compañeros) en el estilo de los de MC e Iker:
misma cabeza grande con contorno oscuro, mismos colores de piel y contorno, cuerpo chico y zapatos claros. De frente, 2 cuadros (respira).

  python3 tools/sprites_npc_estilo.py   -> assets/ysd/ysd_per_<nombre>_2f.png (64x48: 2 cuadros de 32x48)
"""
import os
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
A = os.path.join(RAIZ, "assets", "ysd")
CONTORNO = (11, 15, 26)
ZAPATO, ZAPATO_S = (201, 201, 204), (177, 177, 179)


def osc(c, k=0.78):
    return tuple(int(v * k) for v in c)


# nombre: piel, pelo, peinado, ropa, abajo (pantalón o falda), extra
NPC = {
    "mama":        dict(piel=(226, 180, 124), pelo=(62, 40, 30), peinado="largo", ropa=(170, 54, 62), abajo=("pantalon", (44, 48, 74))),
    "papa":        dict(piel=(204, 146, 98), pelo=(26, 24, 26), peinado="corto", ropa=(44, 114, 122), abajo=("pantalon", (54, 54, 62)), bigote=True),
    "tia":         dict(piel=(232, 190, 136), pelo=(96, 54, 44), peinado="chongo", ropa=(112, 72, 152), abajo=("falda", (64, 44, 84))),
    "maestra":     dict(piel=(226, 178, 120), pelo=(104, 66, 40), peinado="chongo", ropa=(64, 124, 84), abajo=("falda", (76, 64, 64)), lentes=True),
    "orientadora": dict(piel=(238, 198, 146), pelo=(216, 176, 84), peinado="largo", ropa=(172, 152, 212), abajo=("pantalon", (92, 92, 104))),
    "psicologa":   dict(piel=(214, 160, 108), pelo=(44, 32, 32), peinado="bob", ropa=(62, 142, 150), abajo=("pantalon", (62, 62, 84)), lentes=True),
    "comp_a":      dict(piel=(238, 200, 150), pelo=(222, 190, 92), peinado="corto", ropa=(44, 142, 204), abajo=("pantalon", (48, 56, 90))),
    "comp_b":      dict(piel=(214, 158, 104), pelo=(92, 58, 36), peinado="corto", ropa=(192, 62, 62), abajo=("pantalon", (48, 56, 90))),
    "comp_c":      dict(piel=(198, 140, 92), pelo=(52, 36, 28), peinado="corto", ropa=(92, 172, 112), abajo=("pantalon", (54, 58, 72))),
}


def cuadro(d, respira):
    im = Image.new("RGBA", (32, 48), (0, 0, 0, 0))
    px = im.load()
    def pon(x, y, c):
        if 0 <= x < 32 and 0 <= y < 48:
            px[x, y] = c + (255,)
    dy = 1 if respira else 0                       # el segundo cuadro baja cabeza y torso 1 px
    piel, piel_s, pelo, pelo_l = d["piel"], osc(d["piel"], 0.86), d["pelo"], tuple(min(255, int(v * 1.25) + 12) for v in d["pelo"])
    ropa, ropa_s = d["ropa"], osc(d["ropa"])
    # ---- piernas y zapatos (no se mueven)
    tipo, abajo = d["abajo"]
    if tipo == "pantalon":
        for y in range(40, 44):
            for x in range(9, 24):
                c = CONTORNO if x in (9, 23) or (x == 16) or (y >= 42 and x in (15, 17)) else abajo
                if y >= 42 and x == 16:
                    continue
                pon(x, y, c if c != abajo else (osc(abajo, 0.85) if x in (10, 22) else abajo))
    else:                                           # falda en trapecio y piernas
        for i, y in enumerate(range(40, 43)):
            for x in range(9 - i, 24 + i):
                pon(x, y, CONTORNO if x in (9 - i, 23 + i) else (osc(abajo, 0.85) if x in (10 - i, 22 + i) else abajo))
        for x in range(8, 26):
            pon(x, 43, CONTORNO)
        for x in (11, 12, 13, 19, 20, 21):
            pon(x, 43, piel_s)
    for y in (44, 45):
        for x0 in (9, 17):
            for x in range(x0, x0 + 7):
                pon(x, y, CONTORNO if x in (x0, x0 + 6) else (ZAPATO if y == 44 else ZAPATO_S))
    for x0 in (9, 17):
        for x in range(x0, x0 + 7):
            pon(x, 46, CONTORNO)
    # ---- torso y brazos
    y0 = 32 + dy
    for x in range(8, 25):
        pon(x, y0, CONTORNO if x in (8, 24) else ropa)
    for y in range(y0 + 1, y0 + 7):
        for x in range(6, 27):
            if x in (6, 26) or x in (9, 23):
                pon(x, y, CONTORNO)
            elif x in (7, 8, 24, 25):
                pon(x, y, (piel if y >= y0 + 5 else ropa_s))     # brazos y manos
            else:
                pon(x, y, ropa_s if x in (10, 22) else ropa)
    for x in range(6, 27):
        pon(x, y0 + 7, CONTORNO if x not in range(10, 23) else ropa_s)
    pon(16, y0 + 1, osc(ropa, 0.6)); pon(16, y0 + 2, osc(ropa, 0.6))   # cuello de la camisa
    # ---- cabeza (contorno, piel, ojos, boca)
    hy = 18 + dy
    for x in range(9, 24):
        pon(x, hy, CONTORNO)
    for y in range(hy + 1, hy + 13):
        pon(8, y, CONTORNO); pon(24, y, CONTORNO)
        for x in range(9, 24):
            pon(x, y, piel)
    for x in range(9, 24):
        pon(x, hy + 13, CONTORNO)
    for x in range(10, 23):
        pon(x, hy + 12, piel_s)                            # barbilla en sombra
    for y in (hy + 10, hy + 11):
        pon(9, y, piel_s); pon(23, y, piel_s)
    for x in (15, 16, 17):
        pon(x, hy + 13, piel_s)                            # cuello
    for y in (hy + 7, hy + 8):
        pon(13, y, CONTORNO); pon(19, y, CONTORNO)        # ojos
    pon(15, hy + 10, piel_s); pon(16, hy + 10, osc(piel, 0.7)); pon(17, hy + 10, piel_s)   # boca
    if d.get("lentes"):
        for x in range(11, 22):
            if x not in (16,):
                pon(x, hy + 6, CONTORNO)
        for y in (hy + 7, hy + 8):
            for x in (11, 15, 17, 21):
                pon(x, y, CONTORNO)
        pon(16, hy + 7, CONTORNO)
    if d.get("bigote"):
        for x in range(14, 19):
            pon(x, hy + 9, osc(d["pelo"], 1.0))
    # ---- pelo
    for y in range(hy + 1, hy + 4):
        for x in range(9, 24):
            pon(x, y, pelo)
    for x in range(10, 23):
        pon(x, hy + 1, pelo_l if x % 3 else pelo)        # brillo
    estilo = d["peinado"]
    if estilo in ("corto", "bob", "largo", "chongo"):
        for x in (9, 10, 11, 21, 22, 23):
            pon(x, hy + 4, pelo)
        for x in (9, 10, 22, 23):
            pon(x, hy + 5, pelo)
        for x in (14, 15, 18):
            pon(x, hy + 4, pelo)                           # fleco
    if estilo in ("bob", "largo"):
        for y in range(hy + 5, hy + (10 if estilo == "bob" else 15)):
            pon(9, y, pelo); pon(23, y, pelo)
            if estilo == "largo":
                pon(8, y, pelo); pon(24, y, pelo)
        if estilo == "largo":
            for y in range(hy + 5, hy + 16):
                pon(7, y, CONTORNO if y > hy + 4 else pelo); pon(25, y, CONTORNO)
            for x in range(7, 26):
                if x in (7, 8, 24, 25):
                    pon(x, hy + 16, CONTORNO)
    if estilo == "chongo":
        for y in range(hy - 4, hy + 1):
            for x in range(13, 20):
                borde = y == hy - 4 or x in (13, 19)
                pon(x, y, CONTORNO if borde else (pelo_l if (x + y) % 3 == 0 else pelo))
    return im


def main():
    for n, d in NPC.items():
        hoja = Image.new("RGBA", (64, 48), (0, 0, 0, 0))
        hoja.alpha_composite(cuadro(d, False), (0, 0))
        hoja.alpha_composite(cuadro(d, True), (32, 0))
        hoja.save(os.path.join(A, "ysd_per_%s_2f.png" % n))
    print("sprites:", ", ".join(NPC))


if __name__ == "__main__":
    main()
