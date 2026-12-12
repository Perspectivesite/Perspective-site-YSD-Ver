"""Decorado de las salas en pixel art (estilo de MC e Iker: contorno oscuro y 2-3 tonos por color).

Por cada sala escribe en assets/ysd/salas/:
  <id>_detalle.png  objetos pintados encima de los tiles y debajo del personaje (botes, bebederos, cancha, fachadas, el vocho...)
  <id>_col.png      colisión: la de los tiles + la base de cada objeto nuevo
Luego corre tools/salas_a_js.py (este script ya lo hace al final).

  python3 tools/decorado.py            -> todas las salas
  python3 tools/decorado.py --vista    -> además deja previews en ../decorado_preview/
"""
import json
import os
import subprocess
import sys
from PIL import Image, ImageDraw

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SALAS = os.path.join(RAIZ, "assets", "ysd", "salas")
T = 32
OUT = (11, 15, 26)
s = open(os.path.join(RAIZ, "js", "ysd", "mapas.js"), encoding="utf-8").read()
DATOS = json.loads(s[s.index("{"):s.rindex("}") + 1])
MAPAS, SOLIDOS = DATOS["mapas"], set(DATOS["solidos"])


def osc(c, k=0.75):
    return tuple(int(v * k) for v in c[:3])


def cla(c, k=0.25):
    return tuple(min(255, int(v + (255 - v) * k)) for v in c[:3])


def lienzo(w, h):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def contorno(im):
    """Agrega el contorno oscuro de 1 px alrededor de lo opaco (como en los sprites de MC)."""
    w, h = im.size
    px = im.load()
    sal = im.copy()
    q = sal.load()
    for y in range(h):
        for x in range(w):
            if px[x, y][3] == 0 and any(0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] > 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                q[x, y] = OUT + (255,)
    return sal


def R(d, x0, y0, x1, y1, c):
    d.rectangle([x0, y0, x1, y1], fill=tuple(c[:3]) + ((c[3],) if len(c) > 3 else (255,)))


# ------------------------------------------------------------------ fuente de 3x5 para letreros
FUENTE = {
    "A": "010101111101101", "B": "110101110101110", "C": "011100100100011", "D": "110101101101110", "E": "111100110100111",
    "F": "111100110100100", "G": "011100101101011", "I": "111010010010111", "L": "100100100100111", "N": "101111111111101",
    "O": "010101101101010", "P": "110101110100100", "R": "110101110101101", "S": "011100010001110", "T": "111010010010010",
    "U": "101101101101111", "V": "101101101101010", "Y": "101101010010010", "M": "101111111101101", "H": "101101111101101",
    "K": "101101110101101", "Z": "111001010100111", "4": "101101111001001", "2": "110001010100111", "7": "111001010010010",
    "0": "111101101101111", "1": "010110010010111", " ": "000000000000000", ".": "000000000000010", "!": "010010010000010",
    "°": "010101010000000", "Ñ": "111000110101101", "3": "111001011001111", ">": "100010001010100", "?": "110001010000010",
}


def texto(d, x, y, t, c, esc=1):
    for k, ch in enumerate(t.upper()):
        g = FUENTE.get(ch, FUENTE[" "])
        for i, b in enumerate(g):
            if b == "1":
                R(d, x + (k * 4 + i % 3) * esc, y + (i // 3) * esc, x + (k * 4 + i % 3) * esc + esc - 1, y + (i // 3) * esc + esc - 1, c)


def ancho_texto(t, esc=1):
    return (len(t) * 4 - 1) * esc


# ------------------------------------------------------------------ objetos (cada uno devuelve una imagen con contorno)
def bote(color=(52, 98, 170), w=16, h=20):
    im, d = lienzo(w, h)
    R(d, 1, 4, w - 2, h - 1, color)
    for x in range(3, w - 2, 4):
        R(d, x, 6, x, h - 3, osc(color, 0.8))
    R(d, w - 3, 4, w - 2, h - 1, osc(color, 0.7))
    R(d, 0, 2, w - 1, 4, cla(color, 0.2))
    R(d, w // 2 - 2, 0, w // 2 + 1, 1, osc(color, 0.6))
    R(d, 2, 3, w - 3, 3, cla(color, 0.45))
    return contorno(im)


def tambo():
    im, d = lienzo(18, 22)
    c = (44, 84, 168)
    R(d, 1, 2, 16, 21, c)
    for y in (5, 12, 19):
        R(d, 1, y, 16, y, osc(c, 0.75))
    R(d, 13, 2, 16, 21, osc(c, 0.8))
    R(d, 0, 0, 17, 2, cla(c, 0.2))
    R(d, 3, 6, 5, 10, cla(c, 0.35))
    return contorno(im)


def cartel_ayuda():
    """Cartel de pedir ayuda: corazón, dos manos y un teléfono (reemplaza un tile que ya no existe en tu hoja)."""
    im, d = lienzo(26, 22)
    R(d, 0, 0, 25, 21, (250, 236, 200))
    R(d, 0, 0, 25, 4, (90, 170, 150))
    d.polygon([(13, 18), (6, 11), (6, 8), (9, 6), (13, 9), (17, 6), (20, 8), (20, 11)], fill=(220, 70, 90, 255))
    R(d, 9, 8, 10, 9, (250, 160, 170))
    R(d, 3, 19, 22, 19, (60, 60, 70))
    return contorno(im)


def letrero_flecha(txt, flecha):
    w = ancho_texto(txt + " " + flecha) + 6
    im, d = lienzo(w, 11)
    R(d, 0, 0, w - 1, 10, (40, 110, 70))
    texto(d, 3, 3, txt + " " + flecha, (250, 250, 248))
    return contorno(im)


def letrero(txt, fondo):
    w = ancho_texto(txt) + 6
    im, d = lienzo(w, 11)
    R(d, 0, 0, w - 1, 10, fondo)
    texto(d, 3, 3, txt, (250, 250, 248))
    if "Ñ" in txt:
        k = txt.index("Ñ")
        R(d, 3 + k * 4, 1, 3 + k * 4 + 2, 1, (250, 250, 248))
    return contorno(im)


def puerta_salon(txt, doble=False):
    """Puerta de salón cerrada (de madera, con ventanita) y su letrero encima, para la pared de arriba (tile de 32x32 + letrero)."""
    w = 2 * T if doble else 28
    im, d = lienzo(w + 2, 36)
    madera, madera_s = (132, 88, 56), (100, 66, 42)
    R(d, 1, 8, w, 35, (90, 60, 40))
    hojas = [(3, w // 2 - 1), (w // 2 + 1, w - 2)] if doble else [(3, w - 2)]
    for x0, x1 in hojas:
        R(d, x0, 10, x1, 35, madera)
        R(d, x1 - 1, 10, x1, 35, madera_s)
        R(d, x0 + 3, 13, x1 - 3, 20, (120, 160, 190))      # ventanita
        R(d, x0 + 4, 14, x0 + 6, 17, (190, 220, 240))
        R(d, x1 - 4, 25, x1 - 3, 27, (230, 200, 90))        # manija
    lw = ancho_texto(txt) + 6
    lx = (w + 2 - lw) // 2
    R(d, lx, 0, lx + lw - 1, 8, (40, 70, 130))
    texto(d, lx + 3, 2, txt, (250, 250, 248))
    return contorno(im)


HOJA_TILES = Image.open(os.path.join(RAIZ, "assets", "ysd", "ysd_tiles.png")).convert("RGBA")


def tile(i):
    return HOJA_TILES.crop(((i % 8) * T, (i // 8) * T, (i % 8) * T + T, (i // 8) * T + T))


# Lo que se ve del otro lado de una puerta abierta: (fondo, piso)
DENTRO = {"patio": ((214, 222, 206), (168, 146, 112)), "pasillo": ((62, 58, 72), (204, 194, 168)),
          "salon": ((56, 52, 66), (196, 186, 160)), "oficina": ((58, 54, 68), (186, 176, 152)), "banos": ((60, 70, 84), (196, 220, 232))}


def puerta_escuela_abierta(dentro="pasillo"):
    """Puerta doble de la escuela, ABIERTA (64x32, va encima de los dos tiles 52 de la pared de abajo).
    Marco metálico, las dos hojas de madera abiertas hacia dentro y lo que hay del otro lado. Se pisa para cambiar de sala."""
    fondo, piso = DENTRO[dentro]
    im = Image.new("RGBA", (2 * T, T), (0, 0, 0, 0))
    im.alpha_composite(tile(30), (0, 0)); im.alpha_composite(tile(30), (T, 0))      # la misma pared de la escuela alrededor
    d = ImageDraw.Draw(im)
    R(d, 3, 0, 60, 31, OUT)
    R(d, 4, 1, 59, 31, (96, 104, 118))                       # marco
    R(d, 4, 1, 59, 2, (134, 142, 154)); R(d, 4, 1, 5, 31, (134, 142, 154)); R(d, 58, 3, 59, 31, (70, 76, 88))
    R(d, 7, 4, 56, 31, OUT)
    R(d, 8, 4, 55, 20, fondo)                                # el otro lado
    R(d, 8, 21, 55, 31, piso)
    R(d, 8, 21, 55, 21, osc(piso, 0.8))
    R(d, 8, 4, 55, 5, osc(fondo, 0.7))
    for x0, x1, filo in ((8, 13, 13), (50, 55, 50)):        # hojas abiertas, de canto
        R(d, x0, 4, x1, 29, (132, 88, 56))
        R(d, filo, 4, filo, 29, (100, 66, 42))
        R(d, x0 + 1, 8, x1 - 1, 14, (120, 160, 190))         # su ventanita
        R(d, x0 + 1, 8, x0 + 2, 10, (190, 220, 240))
        R(d, x0, 28, x1, 29, (84, 56, 36))
    R(d, 8, 30, 55, 31, (150, 150, 158))                     # umbral
    return im


def puertas_abiertas(S, dentro):
    """Pinta la puerta de escuela encima de cada par de tiles 52 de la sala (de izquierda a derecha, uno por cada «dentro»)."""
    pares = [(x, y) for y in range(S.M["h"]) for x in range(S.M["w"] - 1) if S.M["suelo"][y][x] == 52 and S.M["suelo"][y][x + 1] == 52]
    assert len(pares) == len(dentro), (S.id, pares)
    for (x, y), que in zip(pares, dentro):
        S.poner(puerta_escuela_abierta(que), x * T, y * T)


def cartel_feria():
    im, d = lienzo(26, 22)
    R(d, 0, 0, 25, 21, (240, 240, 236))
    d.ellipse([7, 4, 18, 15], outline=(60, 110, 200, 255))
    d.ellipse([10, 7, 15, 12], fill=(240, 140, 60, 255))
    R(d, 3, 18, 22, 18, (60, 60, 70))
    return contorno(im)


def espejo():
    im, d = lienzo(3 * T - 4, 22)
    R(d, 0, 0, 3 * T - 5, 21, (190, 196, 204))
    R(d, 2, 2, 3 * T - 7, 19, (170, 200, 220))
    for k in range(10):
        R(d, 8 + k, 16 - k, 9 + k, 16 - k, (220, 236, 246))
        R(d, 40 + k, 16 - k, 40 + k, 16 - k, (220, 236, 246))
    return contorno(im)


def lavabo():
    im, d = lienzo(24, 22)
    R(d, 0, 0, 23, 9, (244, 246, 248))
    R(d, 3, 2, 20, 7, (200, 214, 224))
    R(d, 10, 0, 13, 1, (150, 156, 166))
    R(d, 9, 10, 14, 21, (220, 224, 228))
    R(d, 13, 10, 14, 21, (190, 194, 200))
    return contorno(im)


def lavabos():
    """Barra de lavabos (3 tachas) pegada a la pared, de 3 tiles de ancho."""
    w = 3 * T + 4
    im, d = lienzo(w, 26)
    R(d, 0, 4, w - 1, 13, (176, 170, 160))                  # barra de granito
    R(d, 0, 4, w - 1, 5, (206, 200, 190))
    for k in range(w // 6):
        d.point((3 + k * 6, 8 + (k % 3)), fill=(140, 134, 126, 255))
    R(d, 0, 14, w - 1, 25, (120, 112, 104))                 # frente de la barra
    R(d, 0, 14, w - 1, 14, (96, 90, 84))
    for k in range(3):
        cx = 16 + k * 32
        d.ellipse([cx - 10, 6, cx + 10, 12], fill=(244, 246, 248, 255), outline=(150, 160, 170, 255))
        R(d, cx - 1, 0, cx + 1, 6, (170, 176, 186))         # llave
        R(d, cx - 3, 0, cx + 3, 1, (200, 206, 214))
    return contorno(im)


def cubiculos():
    """Dos cubículos vistos de frente (puertas color gris azulado), ocupan 3 tiles de ancho."""
    w, h = 3 * T, 3 * T + 4
    im, d = lienzo(w, h)
    c, cs = (126, 150, 176), (96, 118, 142)
    R(d, 0, 0, w - 1, h - 1, cs)
    for k, x0 in enumerate((2, w // 2 + 1)):
        R(d, x0, 4, x0 + w // 2 - 4, h - 8, c)
        R(d, x0 + w // 2 - 6, 40, x0 + w // 2 - 5, 46, (230, 200, 90))
        R(d, x0 + 4, 8, x0 + 10, 12, (200, 80, 80) if k else (90, 170, 100))   # libre / ocupado
    R(d, w // 2 - 1, 0, w // 2, h - 1, (80, 96, 116))
    R(d, 0, 0, w - 1, 2, cla(c, 0.3))
    return contorno(im)


def bebedero():
    im, d = lienzo(24, 30)
    acero, acero_s, base = (196, 202, 210), (150, 156, 166), (130, 134, 140)
    R(d, 8, 12, 15, 29, base)
    R(d, 13, 12, 15, 29, osc(base, 0.8))
    R(d, 0, 4, 23, 12, acero)
    R(d, 2, 5, 21, 9, acero_s)
    R(d, 3, 6, 20, 8, (120, 160, 200))
    R(d, 11, 2, 13, 5, (90, 94, 100))
    R(d, 0, 4, 23, 4, cla(acero, 0.5))
    R(d, 18, 10, 20, 11, (200, 60, 60))
    return contorno(im)


def reloj():
    im, d = lienzo(14, 14)
    d.ellipse([0, 0, 13, 13], fill=(240, 240, 236, 255))
    d.ellipse([1, 1, 12, 12], outline=(170, 50, 50, 255))
    R(d, 6, 3, 6, 7, OUT)
    R(d, 7, 7, 9, 7, OUT)
    return contorno(im)


def extintor():
    im, d = lienzo(9, 18)
    R(d, 1, 4, 7, 17, (200, 44, 44))
    R(d, 6, 4, 7, 17, (150, 30, 30))
    R(d, 2, 5, 3, 12, (240, 110, 100))
    R(d, 2, 0, 5, 3, (50, 50, 56))
    R(d, 3, 8, 5, 11, (240, 240, 236))
    return contorno(im)


def tablero():
    im, d = lienzo(56, 28)
    R(d, 0, 0, 55, 27, (122, 80, 52))
    R(d, 2, 2, 53, 25, (186, 138, 88))
    hojas = [((240, 240, 236), 4, 4, 14, 16), ((250, 220, 90), 17, 3, 27, 11), ((240, 150, 170), 30, 5, 40, 17), ((140, 190, 240), 43, 3, 51, 13),
             ((240, 240, 236), 18, 14, 28, 23), ((160, 220, 150), 42, 15, 51, 23), ((250, 170, 80), 5, 18, 13, 23)]
    for c, x0, y0, x1, y1 in hojas:
        R(d, x0, y0, x1, y1, c)
        R(d, x0 + 1, y0 + 2, x1 - 1, y0 + 2, osc(c, 0.7))
        R(d, x0 + 1, y0 + 4, x1 - 3, y0 + 4, osc(c, 0.7))
        R(d, (x0 + x1) // 2, y0, (x0 + x1) // 2, y0, (210, 50, 50))
    # calaverita (Día de Muertos)
    R(d, 32, 9, 37, 13, (250, 250, 250))
    R(d, 33, 10, 33, 10, OUT)
    R(d, 36, 10, 36, 10, OUT)
    return contorno(im)


def papel_picado(largo):
    im, d = lienzo(largo, 22)
    colores = [(236, 72, 140), (60, 170, 230), (250, 200, 50), (90, 190, 100), (250, 130, 50), (160, 90, 210)]
    puntos = []
    for x in range(0, largo):
        t = (x % 96) / 96
        puntos.append((x, 2 + int(5 * 4 * t * (1 - t))))
    d.line(puntos, fill=(230, 230, 230, 255))
    for k, x in enumerate(range(4, largo - 12, 16)):
        y = puntos[x][1] + 1
        c = colores[k % len(colores)]
        R(d, x, y, x + 11, y + 12, c)
        for (a, b) in ((3, 4), (7, 4), (5, 8), (2, 10), (9, 10)):      # cortes del papel
            d.point((x + a, y + b), fill=(0, 0, 0, 0))
        for xx in range(x, x + 12, 2):
            d.point((xx, y + 12), fill=(0, 0, 0, 0))
    return im          # sin contorno: el papel picado es ligero


def poster_tabla():
    im, d = lienzo(28, 20)
    R(d, 0, 0, 27, 19, (244, 242, 236))
    cs = [(240, 140, 140), (250, 210, 110), (150, 210, 150), (140, 180, 240), (200, 160, 230)]
    for fy in range(4):
        for fx in range(8):
            if fy == 0 and 1 <= fx <= 6:
                continue
            R(d, 2 + fx * 3, 3 + fy * 4, 3 + fx * 3, 5 + fy * 4, cs[(fx + fy) % len(cs)])
    return contorno(im)


def mochila(c=(60, 90, 170)):
    im, d = lienzo(12, 12)
    R(d, 1, 2, 10, 11, c)
    R(d, 1, 2, 10, 5, cla(c, 0.25))
    R(d, 3, 7, 8, 10, osc(c, 0.8))
    R(d, 4, 0, 7, 1, osc(c, 0.6))
    return contorno(im)


def garrafon():
    im, d = lienzo(18, 36)
    R(d, 1, 14, 16, 35, (232, 232, 228))
    R(d, 13, 14, 16, 35, (196, 196, 192))
    R(d, 4, 20, 6, 22, (200, 60, 60))
    R(d, 10, 20, 12, 22, (60, 110, 200))
    R(d, 3, 2, 14, 13, (120, 190, 240))
    R(d, 4, 3, 6, 11, (190, 230, 255))
    R(d, 7, 0, 10, 2, (90, 150, 220))
    return contorno(im)


def archivero():
    im, d = lienzo(22, 36)
    c = (150, 156, 164)
    R(d, 0, 0, 21, 35, c)
    R(d, 18, 0, 21, 35, osc(c, 0.8))
    for k in range(3):
        y = 2 + k * 11
        R(d, 2, y, 17, y + 9, cla(c, 0.15))
        R(d, 7, y + 4, 12, y + 5, (80, 82, 90))
    return contorno(im)


def aro(espejo=False):
    """Canasta de básquet vista desde enfrente: poste, tablero con su cuadro y aro sin red."""
    im, d = lienzo(30, 64)
    R(d, 13, 16, 16, 63, (84, 86, 94))
    R(d, 15, 16, 16, 63, (60, 62, 68))
    R(d, 1, 0, 28, 18, (240, 240, 236))
    R(d, 3, 2, 26, 16, (250, 250, 248))
    R(d, 9, 7, 20, 15, (210, 60, 50))
    R(d, 11, 9, 18, 15, (250, 250, 248))
    R(d, 8, 18, 21, 20, (230, 110, 40))
    for x in (9, 12, 15, 18):
        R(d, x, 21, x, 25, (230, 230, 230))           # lo que queda de la red
    return contorno(im)


def asta():
    """Asta bandera de la plaza cívica: base de concreto, poste alto y la bandera (tricolor sencilla)."""
    im, d = lienzo(40, 104)
    R(d, 6, 92, 33, 103, (176, 172, 164)); R(d, 6, 92, 33, 94, (206, 202, 194)); R(d, 30, 95, 33, 103, (140, 136, 128))
    R(d, 18, 2, 20, 91, (186, 190, 198)); R(d, 20, 2, 20, 91, (130, 134, 142))
    R(d, 17, 0, 21, 2, (214, 186, 80))
    for i, c in enumerate(((0, 122, 70), (244, 244, 240), (196, 34, 44))):     # verde, blanco, rojo
        R(d, 21 + i * 6, 4, 26 + i * 6, 18, c)
    R(d, 28, 9, 30, 12, (150, 110, 60))
    R(d, 21, 18, 38, 18, (0, 0, 0, 40))
    return contorno(im)


def jardinera(ancho=3):
    """Jardinera de concreto con arbustitos, de ancho tiles."""
    w = ancho * T
    im, d = lienzo(w, 30)
    R(d, 0, 14, w - 1, 29, (170, 160, 148)); R(d, 0, 14, w - 1, 16, (196, 188, 176)); R(d, 0, 27, w - 1, 29, (130, 122, 112))
    R(d, 2, 17, w - 3, 19, (92, 70, 50))
    for k, x in enumerate(range(6, w - 4, 11)):
        c = (62, 132, 70) if k % 2 == 0 else (80, 150, 76)
        d.ellipse([x - 6, 4 + (k % 2) * 3, x + 6, 19], fill=c + (255,))
        d.ellipse([x - 3, 6 + (k % 2) * 3, x + 1, 10 + (k % 2) * 3], fill=cla(c, 0.3) + (255,))
    return contorno(im)


def cooperativa():
    w, h = 96, 72
    im, d = lienzo(w, h)
    madera, madera_s = (150, 100, 64), (110, 72, 46)
    R(d, 4, 22, w - 5, h - 1, (226, 208, 170))          # caseta
    R(d, w - 10, 22, w - 5, h - 1, (196, 178, 140))
    R(d, 10, 28, w - 11, 52, (60, 48, 40))              # ventanilla
    for k, x in enumerate(range(12, w - 12, 7)):        # productos en el estante
        c = [(220, 60, 50), (250, 200, 60), (60, 160, 220), (240, 120, 40), (120, 190, 90)][k % 5]
        R(d, x, 32, x + 4, 38, c)
        R(d, x + 1, 42, x + 4, 48, [(250, 220, 120), (200, 80, 160), (240, 240, 236)][k % 3])
    R(d, 4, 52, w - 5, 58, madera)                      # mostrador
    R(d, 4, 52, w - 5, 52, (190, 140, 96))
    R(d, 4, 58, w - 5, 59, madera_s)
    for x in range(0, w, 8):                            # toldo a rayas
        R(d, x, 12, x + 3, 22, (210, 52, 52))
        R(d, x + 4, 12, x + 7, 22, (244, 240, 232))
    for x in range(0, w, 8):
        d.polygon([(x, 22), (x + 3, 22), (x + 1, 25)], fill=(210, 52, 52, 255))
        d.polygon([(x + 4, 22), (x + 7, 22), (x + 5, 25)], fill=(244, 240, 232, 255))
    R(d, 14, 0, w - 15, 11, (250, 214, 60))              # letrero
    tt = "COOPERATIVA"
    texto(d, (w - ancho_texto(tt)) // 2, 3, tt, (120, 40, 30))
    # garrafón de agua de jamaica y un frasco de dulces sobre el mostrador
    R(d, 14, 44, 20, 51, (170, 40, 80))
    R(d, w - 24, 45, w - 18, 51, (240, 240, 236))
    R(d, w - 23, 47, w - 19, 50, (240, 120, 60))
    return contorno(im)


def perro():
    im, d = lienzo(26, 16)
    c = (176, 120, 70)
    d.ellipse([2, 3, 23, 15], fill=c + (255,))
    d.ellipse([4, 4, 14, 12], fill=cla(c, 0.2) + (255,))
    d.ellipse([16, 1, 25, 10], fill=c + (255,))           # cabeza
    R(d, 23, 2, 24, 4, osc(c, 0.6))                       # oreja
    R(d, 19, 5, 21, 5, OUT)                               # ojo cerrado
    R(d, 24, 7, 25, 8, OUT)                               # nariz
    d.line([(3, 12), (0, 9)], fill=osc(c, 0.8) + (255,), width=2)   # cola
    return contorno(im)


def bici():
    im, d = lienzo(32, 22)
    llanta, cuadro = (30, 30, 34), (200, 50, 50)
    for cx in (7, 24):
        d.ellipse([cx - 7, 8, cx + 7, 21], outline=llanta + (255,), width=2)
        d.point((cx, 14), fill=(160, 160, 160, 255))
    d.line([(7, 14), (14, 14), (20, 6), (24, 14)], fill=cuadro + (255,), width=2)
    d.line([(14, 14), (11, 6), (20, 6)], fill=cuadro + (255,), width=2)
    R(d, 9, 4, 13, 5, (40, 40, 44))                       # asiento
    d.line([(20, 6), (21, 2), (25, 2)], fill=(80, 80, 86, 255), width=1)
    return im


def vocho():
    w, h = 84, 46
    im, d = lienzo(w, h)
    c = (82, 150, 196)
    cs, cl = osc(c, 0.75), cla(c, 0.3)
    d.rounded_rectangle([2, 14, w - 3, 38], radius=10, fill=c + (255,))      # carrocería
    d.ellipse([16, 2, w - 18, 30], fill=c + (255,))                          # techo redondo
    d.ellipse([20, 5, w - 22, 26], fill=cl + (255,))
    d.polygon([(22, 14), (32, 6), (52, 6), (62, 14)], fill=(50, 70, 100, 255))   # ventanas
    R(d, 41, 6, 42, 14, c)
    R(d, 2, 30, w - 3, 38, cs)
    R(d, 6, 22, 12, 25, (250, 240, 200))                                    # faros
    R(d, w - 13, 22, w - 7, 25, (230, 70, 60))
    for cx in (20, w - 21):                                                  # llantas
        d.ellipse([cx - 8, 30, cx + 8, 45], fill=(28, 28, 32, 255))
        d.ellipse([cx - 3, 35, cx + 3, 41], fill=(170, 170, 176, 255))
    R(d, 4, 33, w - 5, 34, (200, 204, 210))                                  # defensa
    return contorno(im)


def coladera():
    im, d = lienzo(16, 8)
    R(d, 0, 0, 15, 7, (70, 72, 78))
    for x in range(2, 15, 3):
        R(d, x, 1, x, 6, (30, 30, 34))
    return im


# ------------------------------------------------------------------ fachadas
def fachada_casa(muro=(212, 138, 98), puerta=(140, 92, 58), numero="27", cortina=(220, 200, 140)):
    """Casa de un piso, vista de frente: azotea con tinaco y tanque de gas, muro (terracota la tuya), dos ventanas con herrería,
    puerta (en el tile 4 de la imagen), medidor de luz y número. Mide 10 tiles x 3 filas. Las vecinas cambian colores y número."""
    w, h = 10 * T, 3 * T
    im, d = lienzo(w, h)
    muro_s = tuple(max(0, int(c * 0.83)) for c in muro); muro_l = tuple(min(255, int(c * 1.1) + 8) for c in muro)
    R(d, 0, 18, w - 1, h - 1, muro)
    for y in range(24, h - 6, 6):                       # aplanado con textura muy leve
        for x in range((y // 6) % 2 * 9, w, 18):
            R(d, x, y, x + 4, y, muro_l)
    R(d, 0, h - 8, w - 1, h - 1, muro_s)                # zócalo
    R(d, 0, 12, w - 1, 18, (200, 196, 188))             # pretil de la azotea
    R(d, 0, 12, w - 1, 12, (230, 226, 220))
    R(d, 0, 18, w - 1, 19, (150, 146, 140))
    R(d, 0, 0, w - 1, 11, (156, 152, 146))              # azotea (se ve un poco desde la calle)
    # tinaco, tanque de gas y antena
    tx = 236
    R(d, tx, 0, tx + 21, 11, (36, 36, 42))
    R(d, tx + 2, 0, tx + 19, 1, (70, 70, 80))
    for y in (4, 8):
        R(d, tx, y, tx + 21, y, (24, 24, 28))
    R(d, 196, 3, 221, 11, (236, 236, 232))
    R(d, 196, 3, 221, 4, (250, 250, 248))
    R(d, 206, 0, 210, 3, (150, 150, 156))
    R(d, 60, 0, 60, 11, (60, 60, 66))
    R(d, 54, 3, 66, 3, (60, 60, 66))
    R(d, 56, 6, 64, 6, (60, 60, 66))
    # ventanas con herrería y cortina
    for x0, ancho in ((24, 56), (186, 72)):
        R(d, x0 - 3, 30, x0 + ancho + 2, 72, muro_l)    # marco
        R(d, x0, 33, x0 + ancho - 1, 68, (70, 96, 130))
        R(d, x0, 33, x0 + ancho // 3, 68, cortina)   # cortina recogida
        R(d, x0 + ancho // 3, 33, x0 + ancho // 3 + 1, 68, (190, 170, 110))
        for x in range(x0 + 4, x0 + ancho, 7):
            R(d, x, 33, x, 68, (34, 34, 38))
        R(d, x0, 46, x0 + ancho - 1, 46, (34, 34, 38))
        R(d, x0 - 4, 69, x0 + ancho + 3, 72, (200, 196, 188))   # alféizar
    # puerta (tile x=5 de la sala = x 4*32 dentro de esta imagen)
    px0 = 4 * T + 4
    R(d, px0 - 3, 36, px0 + 26, h - 1, tuple(int(c * 0.78) for c in puerta))
    R(d, px0, 39, px0 + 23, h - 1, puerta)
    for y in (46, 62, 78):
        R(d, px0 + 3, y, px0 + 20, y + 10, tuple(int(c * 0.88) for c in puerta))
    R(d, px0 + 19, 64, px0 + 20, 66, (230, 200, 90))
    R(d, px0 + 6, 28, px0 + 17, 33, (250, 236, 170))     # foco
    # número y medidor de luz
    R(d, px0 + 34, 40, px0 + 47, 48, (240, 240, 236))
    texto(d, px0 + 35, 42, numero, (40, 60, 120))
    R(d, px0 + 34, 56, px0 + 45, 70, (176, 180, 186))
    R(d, px0 + 36, 58, px0 + 43, 62, (230, 236, 240))
    d.line([(px0 + 40, 56), (px0 + 40, 18)], fill=(30, 30, 34, 255))
    return im


def fachada_escuela():
    """Fachada de la escuela (14 tiles x 4 filas): letrero, ventanas del primer piso, muro con franja y el portón verde (x 6..7)."""
    w, h = 14 * T, 4 * T
    im, d = lienzo(w, h)
    muro, muro_s, franja = (224, 214, 190), (190, 180, 156), (128, 40, 52)
    R(d, 0, 0, w - 1, h - 1, muro)
    R(d, 0, 0, w - 1, 3, (150, 146, 140))
    R(d, 0, 4, w - 1, 6, (200, 196, 188))
    R(d, 0, h - 26, w - 1, h - 1, franja)               # zócalo guinda
    R(d, 0, h - 26, w - 1, h - 25, cla(franja, 0.3))
    # letrero
    tt = "ESCUELA SECUNDARIA TECNICA 42"
    ew = ancho_texto(tt, 2) + 16
    lx = (w - ew) // 2
    R(d, lx, 10, lx + ew, 30, (40, 70, 130))
    R(d, lx + 2, 12, lx + ew - 2, 28, (54, 90, 160))
    texto(d, lx + 8, 15, tt, (250, 250, 248), 2)
    # ventanas del primer piso
    for x0 in list(range(14, 6 * T - 20, 40)) + list(range(8 * T + 14, w - 30, 40)):
        R(d, x0 - 2, 38, x0 + 28, 72, muro_s)
        R(d, x0, 40, x0 + 26, 70, (84, 120, 160))
        R(d, x0 + 2, 42, x0 + 9, 50, (150, 186, 214))
        for x in range(x0 + 5, x0 + 26, 6):
            R(d, x, 40, x, 70, (40, 40, 46))
    # escudo
    d.ellipse([w // 2 - 12, 36, w // 2 + 12, 60], fill=(250, 214, 60, 255), outline=OUT + (255,))
    R(d, w // 2 - 5, 42, w // 2 + 4, 54, (40, 70, 130))
    texto(d, w // 2 - 3, 45, "42", (250, 250, 248))
    # portón verde, abierto (en los tiles x 6..7, fila 3)
    gx0, gx1 = 6 * T - 6, 8 * T + 5
    R(d, gx0 - 4, 62, gx1 + 4, 70, (100, 104, 110))      # dintel
    R(d, gx0, 70, gx1, h - 1, (40, 36, 34))                # se ve hacia adentro (oscuro)
    R(d, gx0 + 2, 74, gx1 - 2, h - 1, (70, 64, 58))
    R(d, gx0, 70, gx0 + 9, h - 1, (40, 120, 70))           # hojas del portón abiertas hacia los lados
    R(d, gx1 - 9, 70, gx1, h - 1, (40, 120, 70))
    for x in (gx0 + 3, gx0 + 6, gx1 - 6, gx1 - 3):
        R(d, x, 70, x, h - 1, (26, 84, 46))
    return im


def escaleras():
    """Escaleras al segundo piso vistas de frente (3 tiles x 2 filas), con barandal y la cadena de «Solo turno vespertino»."""
    w, h = 3 * T, 2 * T
    im, d = lienzo(w, h)
    for k in range(8):                                   # escalones: de abajo (claros) a arriba (oscuros)
        y0 = h - 6 - k * 7
        c = 196 - k * 14
        R(d, 6, y0 - 6, w - 7, y0, (c, c - 4, c - 12))
        R(d, 6, y0, w - 7, y0, (c - 40, c - 44, c - 52))
    R(d, 2, 4, 5, h - 1, (90, 96, 110)); R(d, w - 6, 4, w - 3, h - 1, (90, 96, 110))   # barandales
    R(d, 2, 4, w - 3, 6, (120, 126, 140))
    for x in range(8, w - 8, 6):                          # cadena
        d.ellipse([x, 34, x + 6, 38], outline=(200, 170, 60, 255))
    R(d, w // 2 - 16, 40, w // 2 + 16, 50, (240, 236, 220))
    texto(d, w // 2 - 14, 42, "SOLO TV", (180, 40, 40))
    return contorno(im)


def cruce_peatonal(ancho, alto):
    """Franjas blancas de un paso de cebra (para pintar sobre el asfalto)."""
    im, d = lienzo(ancho, alto)
    for y in range(4, alto - 4, 12):
        R(d, 4, y, ancho - 5, y + 6, (236, 236, 228, 215))
    return im


# ------------------------------------------------------------------ armado por sala
def sombra(d, cx, cy, rx, ry=4, a=70):
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(10, 8, 20, a))


class Sala:
    def __init__(self, sid):
        self.id, self.M = sid, MAPAS[sid]
        self.w, self.h = self.M["w"] * T, self.M["h"] * T
        self.det = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        self.sob = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))     # capa 3: encima de los personajes
        self.som = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        self.ds = ImageDraw.Draw(self.som)
        self.col = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        dc = ImageDraw.Draw(self.col)
        for y in range(self.M["h"]):
            for x in range(self.M["w"]):
                if self.M["suelo"][y][x] in SOLIDOS or self.M["deco"][y][x] in SOLIDOS:
                    dc.rectangle([x * T, y * T, x * T + T - 1, y * T + T - 1], fill=(255, 0, 0, 255))
        self.dc = dc
        self.libres = []

    def poner(self, img, x, y, base=None, sombra_rx=None, encima=None):
        """Pega img con su esquina en (x, y) px. base = (x0, y0, x1, y1) en px: lo que no se puede pisar.
        encima: None = todo debajo del personaje; True = todo encima (papel picado); un número n = los n px de abajo van
        debajo y lo demás encima (así se puede pasar «por detrás» de una canasta o del vocho)."""
        if sombra_rx:
            sombra(self.ds, x + img.width // 2, y + img.height - 1, sombra_rx)
        if encima is True:
            self.sob.alpha_composite(img, (int(x), int(y)))
        elif encima:
            corte = max(0, img.height - encima)
            self.sob.alpha_composite(img.crop((0, 0, img.width, corte)), (int(x), int(y)))
            self.det.alpha_composite(img.crop((0, corte, img.width, img.height)), (int(x), int(y) + corte))
        else:
            self.det.alpha_composite(img, (int(x), int(y)))
        if base:
            self.dc.rectangle(base, fill=(255, 0, 0, 255))

    def libre(self, x0, y0, x1, y1):
        """Quita colisión (p. ej. donde una fachada pintada tenía tiles sólidos que ya no aplican)."""
        self.dc.rectangle([x0, y0, x1, y1], fill=(0, 0, 0, 0))

    def guardar(self):
        os.makedirs(SALAS, exist_ok=True)
        final = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        final.alpha_composite(self.som)
        final.alpha_composite(self.det)
        final.save(os.path.join(SALAS, self.id + "_detalle.png"))
        ruta_sob = os.path.join(SALAS, self.id + "_sobre.png")
        if self.sob.getbbox():
            self.sob.save(ruta_sob)
        elif os.path.exists(ruta_sob):
            os.remove(ruta_sob)
        self.col.save(os.path.join(SALAS, self.id + "_col.png"))


def en_tile(img, tx, ty, ax=0.5, ay=1.0, dy=0):
    """Esquina para pegar img centrada en el tile (tx, ty) con los pies en el borde de abajo del tile."""
    return tx * T + T // 2 - int(img.width * ax), ty * T + T - int(img.height * ay) + dy


def pared_libre(M, y, xs):
    return [x for x in xs if M["suelo"][y][x] == 30]


def decorar():
    hechas = []
    # --- vestíbulo: periódico mural, carteles, reloj, extintor, letreros de prefectura y del patio
    S = Sala("escuela_pasillo")
    puertas_abiertas(S, ["patio"])
    S.poner(papel_picado(S.w), 0, 2, encima=True)
    S.poner(tablero(), 3 * T + 4, 34)
    S.poner(reloj(), 8 * T + 9, 36)
    S.poner(extintor(), 5 * T + 11, 40)
    S.poner(cartel_ayuda(), 2 * T + 3, 36)
    S.poner(letrero_flecha("PATIO", "^"), 6 * T + 8, 20)
    S.poner(letrero("PREFECTURA", (150, 60, 60)), 12 * T - 4, 44)
    S.guardar(); hechas.append(S.id)

    # --- pasillo de oficinas: orientación, dirección (cerrada) y baños
    S = Sala("escuela_ala")
    puertas_abiertas(S, ["oficina", "banos"])
    S.poner(papel_picado(S.w), 0, 2, encima=True)
    S.poner(letrero("ORIENTACION", (60, 110, 160)), 3 * T - 6, 22)
    S.poner(puerta_salon("DIRECCION", doble=True), 7 * T, 30)
    S.poner(letrero("BAÑOS", (40, 110, 170)), 11 * T + 12, 22)
    S.poner(cartel_feria(), 14 * T + 3, 36)
    S.poner(reloj(), 9 * T + 22, 38)
    S.guardar(); hechas.append(S.id)

    # --- pasillo de salones: 1°A y 2°B cerrados, tu salón abierto, escaleras al fondo
    S = Sala("escuela_salones")
    puertas_abiertas(S, ["salon"])
    S.poner(papel_picado(S.w), 0, 2, encima=True)
    S.poner(puerta_salon("1°A"), 2 * T, 30)
    S.poner(puerta_salon("2°B"), 7 * T, 30)
    S.poner(letrero("3°B", (60, 120, 70)), 13 * T + 20, 22)
    S.poner(escaleras(), 18 * T, 0, (18 * T, 0, 21 * T - 1, 2 * T - 1))
    S.poner(reloj(), 5 * T + 9, 38)
    S.poner(extintor(), 16 * T + 11, 40)
    S.guardar(); hechas.append(S.id)

    # --- talleres: laboratorio y taller cerrados, la biblioteca por la ventana
    S = Sala("escuela_talleres")
    S.poner(puerta_salon("LAB"), 2 * T, 30)
    S.poner(letrero("BIBLIOTECA", (110, 80, 50)), 6 * T + 6, 22)
    S.poner(puerta_salon("DIBUJO"), 10 * T, 30)
    S.poner(cartel_feria(), 12 * T + 18, 36)
    S.guardar(); hechas.append(S.id)

    # --- baños: azulejo, espejo y lavabos a la izquierda, cubículos a la derecha
    S = Sala("escuela_banos")
    dl = ImageDraw.Draw(S.det)
    for y in range(2 * T, 5 * T, 16):                       # azulejo del piso
        for x in range(0, S.w, 16):
            c = (206, 226, 236) if (x // 16 + y // 16) % 2 else (232, 242, 246)
            dl.rectangle([x, y, x + 15, y + 15], fill=c + (255,))
            dl.line([(x, y), (x + 15, y)], fill=(180, 200, 212, 255))
            dl.line([(x, y), (x, y + 15)], fill=(180, 200, 212, 255))
    for y in range(T, 2 * T, 8):                            # azulejo de la pared
        for x in range(0, S.w, 8):
            dl.rectangle([x, y, x + 7, y + 7], fill=(240, 244, 246, 255), outline=(200, 210, 216, 255))
    dl.rectangle([0, T + 18, S.w - 1, T + 21], fill=(60, 130, 180, 255))
    S.poner(espejo(), T + 2, 6)
    la = lavabos(); S.poner(la, T - 2, 2 * T - 10, (T, 2 * T, 4 * T - 1, 2 * T + 14), 0)
    cu = cubiculos(); S.poner(cu, 5 * T, T - 4, (5 * T, 2 * T, 8 * T - 1, 4 * T - 1), 0)
    S.guardar(); hechas.append(S.id)

    # --- salón
    S = Sala("escuela_salon")
    S.poner(reloj(), 8 * T + 9, 12)
    pared = pared_libre(S.M, 1, range(S.M["w"]))
    if pared:
        S.poner(poster_tabla(), pared[-1] * T + 2, 40)
        if len(pared) > 1:
            S.poner(poster_tabla(), pared[0] * T + 2, 40)
    bo = bote((60, 140, 80)); x, y = en_tile(bo, 0, 7, dy=-4); S.poner(bo, x, y, (7, 7 * T + 10, 24, 7 * T + 28), 8)
    for (px, py, c) in ((3 * T + 4, 4 * T + 18, (60, 90, 170)), (10 * T + 14, 6 * T + 16, (190, 60, 60)), (6 * T + 2, 3 * T + 18, (90, 160, 90))):
        S.poner(mochila(c), px, py)
    S.guardar(); hechas.append(S.id)

    # --- orientación
    S = Sala("escuela_oficina")
    a = archivero(); x, y = en_tile(a, 5, 2, dy=-2); S.poner(a, x, y, (5 * T + 4, 2 * T, 5 * T + 27, 2 * T + 28), 12)
    g = garrafon(); x, y = en_tile(g, 6, 2, dy=-2); S.poner(g, x, y, (6 * T + 6, 2 * T, 6 * T + 25, 2 * T + 28), 10)
    S.poner(reloj(), 4 * T + 9, 14)
    bo = bote((150, 156, 164), 14, 16); x, y = en_tile(bo, 0, 5, dy=-6); S.poner(bo, x, y, (8, 5 * T + 12, 24, 5 * T + 26), 7)
    S.guardar(); hechas.append(S.id)

    # --- patio: cancha con líneas, canastas, cooperativa, bebedero y botes
    S = Sala("patio")
    puertas_abiertas(S, ["pasillo"])
    cancha = [(x, y) for y in range(S.M["h"]) for x in range(S.M["w"]) if S.M["suelo"][y][x] == 42]
    if cancha:
        x0 = min(c[0] for c in cancha) * T; x1 = (max(c[0] for c in cancha) + 1) * T - 1
        y0 = min(c[1] for c in cancha) * T; y1 = (max(c[1] for c in cancha) + 1) * T - 1
        dl = ImageDraw.Draw(S.det)
        blanco = (245, 245, 240, 230)
        dl.rectangle([x0 + 3, y0 + 3, x1 - 3, y1 - 3], outline=blanco, width=2)
        cx = (x0 + x1) // 2; cy = (y0 + y1) // 2
        dl.line([(cx, y0 + 3), (cx, y1 - 3)], fill=blanco, width=2)
        dl.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], outline=blanco, width=2)
        for lado in (0, 1):                                 # zonas de tiro libre
            kx0 = x0 + 3 if lado == 0 else x1 - 3 - 44
            dl.rectangle([kx0, cy - 22, kx0 + 44, cy + 22], outline=blanco, width=2)
            fx = kx0 + 44 if lado == 0 else kx0
            dl.arc([fx - 16, cy - 16, fx + 16, cy + 16], 270 if lado == 0 else 90, 90 if lado == 0 else 270, fill=blanco, width=2)
        for lado, ax in ((0, x0 - 18), (1, x1 - 12)):       # canastas fuera de cada extremo
            ar = aro()
            S.poner(ar, ax, cy - ar.height + 8, (ax + 10, cy - 6, ax + 20, cy + 8), 10, encima=ar.height - 27)   # tablero y aro encima; el poste, debajo
    co = cooperativa(); S.poner(co, 18 * T, 14 * T - co.height, (18 * T + 4, 12 * T + 30, 21 * T - 5, 14 * T - 1), 40, encima=26)
    b = bebedero(); x, y = en_tile(b, 8, 2, dy=-4); S.poner(b, x, y, (8 * T + 2, 2 * T, 8 * T + 29, 2 * T + 24), 12)   # pegado al edificio
    for tx, ty in ((1, 12), (22, 12), (14, 2)):
        bo = bote((60, 140, 80)); x, y = en_tile(bo, tx, ty, dy=-4); S.poner(bo, x, y, (tx * T + 7, ty * T + 10, tx * T + 24, ty * T + 28), 8)
    ab = asta(); x, y = en_tile(ab, 3, 13, dy=-2); S.poner(ab, x, y, (3 * T + 2, 13 * T + 4, 3 * T + 29, 13 * T + 28), 16, encima=14)   # plaza cívica
    for tx in (6, 15):
        ja = jardinera(); S.poner(ja, tx * T, 15 * T - ja.height - 2, (tx * T, 15 * T - 18, tx * T + 3 * T - 1, 15 * T - 3), None)
    S.guardar(); hechas.append(S.id)

    # --- tu calle: tu casa al centro y dos vecinas (mismas fachadas con otros colores), perro, bici, tambo, vocho
    S = Sala("casa_afuera")
    S.poner(fachada_casa((150, 170, 196), (90, 120, 70), "25", (230, 190, 200)), 1 * T, 0)
    S.poner(fachada_casa(), 12 * T, 0)
    S.poner(fachada_casa((214, 196, 120), (120, 60, 50), "29", (190, 220, 200)), 23 * T, 0)
    for tx in (5, 16, 27):
        S.libre(tx * T, 2 * T, tx * T + T - 1, 2 * T + T - 1)
    for tx in (5, 27):                                       # las puertas vecinas no se abren: se pueden ver, no pisar
        S.dc.rectangle([tx * T, 2 * T, tx * T + T - 1, 2 * T + T - 1], fill=(255, 0, 0, 255))
    pe = perro(); x, y = en_tile(pe, 14, 4, dy=-6); S.poner(pe, x, y, (14 * T + 2, 4 * T + 8, 14 * T + 29, 4 * T + 28), 12)
    bi = bici(); x, y = en_tile(bi, 19, 4, dy=-4); S.poner(bi, x, y, (19 * T, 4 * T + 10, 19 * T + 31, 4 * T + 28), 14)
    ta = tambo(); x, y = en_tile(ta, 2, 7, dy=-4); S.poner(ta, x, y, (2 * T + 6, 7 * T + 8, 2 * T + 25, 7 * T + 28), 9)
    v = vocho(); S.poner(v, 28 * T + 4, 10 * T - v.height + 2, (28 * T + 6, 9 * T + 4, 31 * T - 6, 10 * T - 2), 40, encima=16)
    for tx in (9, 21):
        S.poner(coladera(), tx * T + 8, 8 * T + 2)
    S.guardar(); hechas.append(S.id)

    # --- entrada de la escuela: fachada pintada con el portón
    S = Sala("escuela_afuera")
    S.poner(fachada_escuela(), 0, 0)
    S.libre(6 * T, 3 * T, 8 * T - 1, 4 * T - 1)
    ta = tambo(); x, y = en_tile(ta, 11, 6, dy=-4); S.poner(ta, x, y, (11 * T + 6, 6 * T + 8, 11 * T + 25, 6 * T + 28), 9)
    S.poner(coladera(), 9 * T, 8 * T + 4)
    S.guardar(); hechas.append(S.id)

    # --- avenida: cruce peatonal donde llega tu calle, vocho estacionado, tambos y coladeras
    S = Sala("camino")
    S.poner(cruce_peatonal(4 * T, 3 * T), 4 * T, 7 * T)
    v = vocho(); S.poner(v, 28 * T + 4, 10 * T - v.height + 2, (28 * T + 6, 9 * T + 4, 31 * T - 6, 10 * T - 2), 40, encima=16)
    for tx in (10, 33):
        ta = tambo(); x, y = en_tile(ta, tx, 4, dy=-4); S.poner(ta, x, y, (tx * T + 6, 4 * T + 8, tx * T + 25, 4 * T + 28), 9)
    for tx in (13, 19, 37):
        S.poner(coladera(), tx * T + 8, 7 * T + 2)
        S.poner(coladera(), tx * T + 20, 9 * T + 22)
    S.guardar(); hechas.append(S.id)
    return hechas


def vista(hechas):
    out = os.path.join(RAIZ, "..", "decorado_preview")
    os.makedirs(out, exist_ok=True)
    for sid in hechas:
        im = Image.open(os.path.join(SALAS, sid + "_detalle.png"))
        bg = Image.new("RGBA", im.size, (120, 120, 130, 255))
        bg.alpha_composite(Image.open(os.path.join(SALAS, sid + "_col.png")).point(lambda v: v // 4))
        bg.alpha_composite(im)
        bg.save(os.path.join(out, sid + ".png"))


if __name__ == "__main__":
    h = decorar()
    print("salas decoradas:", ", ".join(h))
    subprocess.run([sys.executable, os.path.join(RAIZ, "tools", "salas_a_js.py")], check=False)
    if "--vista" in sys.argv:
        vista(h)
