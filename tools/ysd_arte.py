"""Genera el arte provisional y los mapas de «¿Y si se descubre todo?» (640x360, tiles de 32x32).

Salida:
  assets/ysd/ysd_tiles.png            tileset (8 columnas, id = columna + 8*fila, el 0 queda vacío)
  assets/ysd/ysd_per_mc_walk.png      MC placeholder 96x144 (abajo, lado, arriba; 3 cuadros cada una)
  assets/ysd/ysd_per_mama_2f.png      Mamá placeholder 64x48
  js/ysd/mapas.js                     mapas como datos (funciona también abriendo el HTML sin servidor)

Se usa la paleta assets/paleta-ysd-32.gpl. Los PNG de personajes se reemplazan por los dibujados a mano con el mismo nombre.
"""
import json
import os
import sys
import random
from PIL import Image, ImageDraw

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SAL = os.path.join(RAIZ, "assets", "ysd")
T = 32


def cargar_paleta():
    cols = []
    for ln in open(os.path.join(RAIZ, "assets", "paleta-ysd-32.gpl"), encoding="utf-8"):
        p = ln.split()
        if len(p) >= 4 and p[0].isdigit():
            cols.append(tuple(int(v) for v in p[:3]))
    assert len(cols) == 32, len(cols)
    return cols


PAL = cargar_paleta()


def c(n):  # color por número de la paleta (1 a 32)
    return PAL[n - 1] + (255,)


FORZAR = "--forzar" in __import__("sys").argv


def guardar(im, nombre):
    """Los PNG de personajes, retratos, objetos y escenas son provisionales: si ya existe uno (por ejemplo el que dibujaste tú), no se toca.
    Usa --forzar para regenerarlos todos."""
    ruta = os.path.join(SAL, nombre)
    if FORZAR or not os.path.exists(ruta):
        im.save(ruta)


def lienzo(w, h):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def rnd(sem):
    return random.Random(sem)


# ------------------------------------------------------------------ tiles
def piso_madera():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(10))
    r = rnd(1)
    for y in (0, 16):
        d.line([0, y + 15, T - 1, y + 15], fill=c(9))
    for x, y in ((9, 0), (22, 16)):
        d.line([x, y, x, y + 14], fill=c(9))
    for _ in range(14):
        d.point((r.randrange(T), r.randrange(T)), fill=c(18))
    return im


def piso_cocina():
    im, d = lienzo(T, T)
    for ty in range(2):
        for tx in range(2):
            d.rectangle([tx * 16, ty * 16, tx * 16 + 15, ty * 16 + 15], fill=c(17) if (tx + ty) % 2 == 0 else c(18))
    return im


def pared():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(17))
    for x in range(0, T, 8):
        d.line([x, 0, x, 25], fill=c(18))
    d.rectangle([0, 24, T - 1, T - 1], fill=c(28))
    d.line([0, 24, T - 1, 24], fill=c(9))
    d.line([0, 0, T - 1, 0], fill=c(18))
    return im


def techo():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(2))
    d.line([0, T - 1, T - 1, T - 1], fill=c(3))
    d.line([0, T - 2, T - 1, T - 2], fill=c(3))
    return im


def ventana():
    im = pared()
    d = ImageDraw.Draw(im)
    d.rectangle([5, 3, 26, 22], fill=c(28))
    im.paste((0, 0, 0, 0), [7, 5, 24, 20])      # cristal VACÍO: detrás se ve el cielo y el clima de la hora
    d = ImageDraw.Draw(im)
    d.line([15, 5, 15, 20], fill=c(28))
    d.line([16, 5, 16, 20], fill=c(28))
    d.line([7, 12, 24, 12], fill=c(28))
    return im


def puerta_pared():
    im = pared()
    d = ImageDraw.Draw(im)
    d.rectangle([6, 1, 25, T - 1], fill=c(28))
    d.rectangle([8, 3, 23, T - 1], fill=c(9))
    d.rectangle([11, 6, 20, 15], outline=c(28))
    d.rectangle([11, 18, 20, 28], outline=c(28))
    d.rectangle([21, 17, 22, 18], fill=c(11))
    return im


def alfombra():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(23))
    d.rectangle([2, 2, T - 3, T - 3], outline=c(24))
    d.polygon([(16, 8), (24, 16), (16, 24), (8, 16)], outline=c(24))
    return im


def cama():  # 64x64
    im, d = lienzo(64, 64)
    d.rectangle([2, 2, 61, 61], fill=c(28))
    d.rectangle([4, 4, 59, 14], fill=c(9))
    d.rectangle([5, 16, 58, 58], fill=c(3))
    for y in range(22, 58, 8):
        d.line([5, y, 58, y], fill=c(4))
    d.rectangle([9, 17, 28, 27], fill=c(16))
    d.rectangle([33, 17, 52, 27], fill=c(16))
    d.line([9, 27, 28, 27], fill=c(31))
    d.line([33, 27, 52, 27], fill=c(31))
    d.rectangle([5, 44, 58, 58], fill=c(30))
    d.rectangle([2, 58, 61, 61], fill=c(28))
    return im


def mesa():  # 64x32
    im, d = lienzo(64, 32)
    d.rectangle([2, 4, 61, 22], fill=c(10))
    d.rectangle([2, 4, 61, 6], fill=c(11))
    d.rectangle([2, 20, 61, 24], fill=c(9))
    d.rectangle([5, 24, 8, 30], fill=c(28))
    d.rectangle([55, 24, 58, 30], fill=c(28))
    d.ellipse([26, 8, 36, 14], fill=c(16))
    return im


def sofa():  # 64x32
    im, d = lienzo(64, 32)
    d.rectangle([2, 2, 61, 28], fill=c(26))
    d.rectangle([4, 4, 59, 14], fill=c(25))
    d.rectangle([4, 15, 59, 26], fill=c(25))
    d.line([31, 4, 31, 26], fill=c(26))
    d.rectangle([2, 14, 7, 28], fill=c(26))
    d.rectangle([56, 14, 61, 28], fill=c(26))
    return im


def mostrador():
    im, d = lienzo(T, T)
    d.rectangle([0, 6, T - 1, 12], fill=c(31))
    d.rectangle([0, 12, T - 1, T - 1], fill=c(9))
    d.line([0, 12, T - 1, 12], fill=c(28))
    d.rectangle([4, 16, 27, 28], outline=c(28))
    return im


def planta():
    im, d = lienzo(T, T)
    d.polygon([(9, 18), (23, 18), (21, 30), (11, 30)], fill=c(12))
    d.rectangle([9, 17, 23, 19], fill=c(29))
    for ang in ((16, 4), (7, 9), (25, 9), (11, 13), (21, 13)):
        d.line([16, 17, ang[0], ang[1]], fill=c(7), width=3)
        d.ellipse([ang[0] - 3, ang[1] - 3, ang[0] + 3, ang[1] + 3], fill=c(8))
    return im


def estante():
    im = pared()
    d = ImageDraw.Draw(im)
    d.rectangle([3, 2, 28, 30], fill=c(28))
    cols = (13, 5, 11, 8, 12, 24)
    for fila, y in enumerate((4, 14, 24)):
        d.line([4, y + 8, 27, y + 8], fill=c(9))
        x = 5
        for i in range(6):
            w = 3 + (i + fila) % 2
            d.rectangle([x, y + 1, x + w, y + 7], fill=c(cols[(i + fila * 2) % 6]))
            x += w + 1
    return im


def hierba():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(8))
    r = rnd(7)
    for _ in range(26):
        x, y = r.randrange(T), r.randrange(T)
        d.point((x, y), fill=c(27) if r.random() < .6 else c(7))
    return im


def acera():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(31))
    d.line([0, 15, T - 1, 15], fill=c(32))
    d.line([15, 0, 15, 15], fill=c(32))
    d.line([7, 16, 7, T - 1], fill=c(32))
    d.line([0, T - 1, T - 1, T - 1], fill=c(32))
    return im


def arbusto():
    im, d = lienzo(T, T)
    d.ellipse([2, 6, 29, 30], fill=c(26))
    d.ellipse([4, 6, 27, 24], fill=c(7))
    d.ellipse([9, 8, 20, 15], fill=c(8))
    for x, y in ((8, 17), (19, 14), (22, 20)):
        d.point((x, y), fill=c(27))
    return im


def reja():
    im, d = lienzo(T, T)
    d.rectangle([0, 10, T - 1, 12], fill=c(28))
    d.rectangle([0, 20, T - 1, 22], fill=c(28))
    for x in (3, 13, 23):
        d.rectangle([x, 6, x + 3, 28], fill=c(10))
        d.rectangle([x, 6, x + 3, 8], fill=c(11))
    return im


def farola_base():
    im, d = lienzo(T, T)
    d.rectangle([13, 0, 18, 24], fill=c(2))
    d.rectangle([9, 24, 22, 30], fill=c(3))
    d.line([9, 24, 22, 24], fill=c(4))
    return im


def farola_top():
    im, d = lienzo(T, T)
    d.rectangle([13, 12, 18, T - 1], fill=c(2))
    d.rectangle([7, 2, 24, 12], fill=c(3))
    d.rectangle([9, 4, 22, 10], fill=c(11))
    return im


def calle():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(30))
    r = rnd(3)
    for _ in range(16):
        d.point((r.randrange(T), r.randrange(T)), fill=c(3))
    return im


def calle_linea():
    im = calle()
    d = ImageDraw.Draw(im)
    d.rectangle([2, 14, 13, 17], fill=c(11))
    d.rectangle([18, 14, 29, 17], fill=c(11))
    return im


def tapete():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(10))
    d.rectangle([3, 4, 28, 27], fill=c(13))
    d.rectangle([5, 6, 26, 25], outline=c(21))
    return im


def pared_b():
    """Parte de ARRIBA de la pared de la casa (sin zócalo): va sobre «pared» para que no se repita el zócalo."""
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(17))
    for x in range(0, T, 8):
        d.line([x, 0, x, T - 1], fill=c(18))
    d.line([0, 0, T - 1, 0], fill=c(18))
    return im


def pared_escuela_b():
    """Parte de ARRIBA de la pared de la escuela (sin zócalo)."""
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(4))
    d.rectangle([0, 0, T - 1, 3], fill=c(30))
    d.line([0, 4, T - 1, 4], fill=c(6))
    return im


def puerta_abierta():
    """Puerta ABIERTA de la casa: un cuadro oscuro con marco. Se puede pisar (cambia de sala)."""
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(17))
    d.rectangle([4, 0, 27, T - 1], fill=c(28))
    d.rectangle([7, 3, 24, T - 1], fill=c(1))
    d.line([4, 0, 4, T - 1], fill=c(9))
    d.line([27, 0, 27, T - 1], fill=c(9))
    return im


def _poste(d, x0, y0, y1):
    d.rectangle([x0, y0, x0 + 5, y1], fill=c(32))
    d.rectangle([x0, y0, x0 + 1, y1], fill=c(31))
    d.rectangle([x0 - 2, y0 - 2, x0 + 7, y0 + 1], fill=c(31))


def malla_esq(arriba, izq):
    """Esquina de la malla: poste de esquina + tramo hacia dentro (horizontal) y hacia abajo/arriba (lateral)."""
    im, d = lienzo(T, T)
    px = 4 if izq else 22
    _poste(d, px, 4, T - 1) if arriba else _poste(d, px, 0, 26)
    yy = (6, 8) if arriba else (22, 24)
    if izq:
        d.rectangle([px + 6, yy[0], T - 1, yy[1]], fill=c(32))
    else:
        d.rectangle([0, yy[0], px - 1, yy[1]], fill=c(32))
    return im


def estante_inv():
    """Estante de libros «al revés» (visto por detrás, para ponerlo de frente al muro del fondo)."""
    im, d = lienzo(T, T)
    d.ellipse([2, 26, 30, 31], fill=(0, 0, 0, 60))
    d.rectangle([3, 2, 28, 28], fill=c(28))
    d.rectangle([5, 4, 26, 26], fill=c(10))
    for y in (10, 17, 24):
        d.line([5, y, 26, y], fill=c(9))
    d.rectangle([3, 2, 28, 3], fill=c(11))
    return im


def electro(tipo):
    """Muebles de cocina de 1 tile (refri, fregadero, estufa, barra con enchufe): placeholders sobre la barra."""
    im = mostrador()
    d = ImageDraw.Draw(im)
    if tipo == "refri":
        d.rectangle([4, 0, 27, T - 1], fill=c(31)); d.rectangle([4, 0, 27, T - 1], outline=c(28)); d.rectangle([22, 6, 24, 14], fill=c(28))
    elif tipo == "chico":
        d.rectangle([4, 8, 27, T - 1], fill=c(31)); d.rectangle([4, 8, 27, T - 1], outline=c(28)); d.rectangle([22, 12, 24, 18], fill=c(28))
    elif tipo == "fregadero":
        d.rectangle([6, 8, 25, 14], fill=c(32)); d.rectangle([8, 10, 23, 13], fill=c(6))
    elif tipo == "estufa":
        d.rectangle([2, 6, 29, T - 1], fill=c(28)); d.rectangle([5, 10, 26, 14], fill=c(32))
        for x in (8, 14, 20):
            d.rectangle([x, 8, x + 2, 9], fill=c(5))
    else:
        d.rectangle([13, 8, 18, 11], fill=c(17))
    return im


def parada():  # 64x32: techito, banca y letrero de la parada de camión
    im, d = lienzo(64, 32)
    d.ellipse([2, 27, 62, 31], fill=(0, 0, 0, 60))
    d.rectangle([2, 2, 61, 6], fill=c(28))
    d.rectangle([2, 2, 61, 3], fill=c(31))
    d.rectangle([4, 6, 6, 28], fill=c(28))
    d.rectangle([57, 6, 59, 28], fill=c(28))
    d.rectangle([7, 7, 56, 18], fill=c(6))
    d.rectangle([7, 22, 56, 25], fill=c(10))
    d.rectangle([48, 8, 55, 14], fill=c(16))
    d.rectangle([50, 10, 53, 11], fill=c(5))
    return im


def cartel_b():
    im = pared_escuela()
    d = ImageDraw.Draw(im)
    d.rectangle([8, 3, 23, 20], fill=c(5))
    d.rectangle([8, 3, 23, 20], outline=c(28))
    d.ellipse([12, 6, 19, 13], fill=c(16))
    d.rectangle([11, 15, 20, 16], fill=c(32))
    return im


def cartel_c():
    im = pared_escuela()
    d = ImageDraw.Draw(im)
    d.rectangle([5, 5, 14, 19], fill=c(20))
    d.rectangle([17, 3, 27, 17], fill=c(16))
    d.rectangle([5, 5, 14, 19], outline=c(28))
    d.rectangle([17, 3, 27, 17], outline=c(28))
    d.line([7, 9, 12, 9], fill=c(32))
    d.line([19, 7, 25, 7], fill=c(32))
    d.line([19, 10, 24, 10], fill=c(32))
    return im


def cartel():
    im = pared_escuela()
    d = ImageDraw.Draw(im)
    d.rectangle([6, 2, 25, 22], fill=c(16))
    d.rectangle([6, 2, 25, 22], outline=c(28))
    d.rectangle([9, 5, 22, 9], fill=c(5))
    d.rectangle([9, 12, 22, 13], fill=c(32))
    d.rectangle([9, 16, 18, 17], fill=c(32))
    d.ellipse([19, 14, 23, 19], fill=c(20))
    return im


def piso_escuela():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(31))
    d.rectangle([0, 0, 15, 15], fill=c(17))
    d.rectangle([16, 16, 31, 31], fill=c(17))
    r = rnd(21)
    for _ in range(10):
        d.point((r.randrange(T), r.randrange(T)), fill=c(32))
    return im


def pared_escuela():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(4))
    d.rectangle([0, 0, T - 1, 3], fill=c(30))
    d.rectangle([0, 22, T - 1, T - 1], fill=c(30))
    d.line([0, 22, T - 1, 22], fill=c(3))
    d.line([0, 4, T - 1, 4], fill=c(6))
    return im


def pizarron():  # 64x32
    im = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    base = pared_escuela()
    im.paste(base, (0, 0))
    im.paste(base, (32, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([4, 3, 59, 22], fill=c(28))
    d.rectangle([6, 5, 57, 20], fill=c(26))
    d.line([10, 10, 30, 10], fill=c(16))
    d.line([10, 14, 38, 14], fill=c(16))
    d.line([42, 17, 50, 17], fill=c(11))
    d.rectangle([6, 21, 57, 22], fill=c(9))
    return im


def pupitre():
    im, d = lienzo(T, T)
    d.ellipse([7, 26, 25, 31], fill=(0, 0, 0, 60))
    d.rectangle([5, 8, 26, 18], fill=c(10))
    d.rectangle([5, 8, 26, 10], fill=c(11))
    d.rectangle([5, 17, 26, 19], fill=c(9))
    d.rectangle([7, 19, 9, 27], fill=c(32))
    d.rectangle([22, 19, 24, 27], fill=c(32))
    d.rectangle([9, 20, 22, 26], fill=c(30))
    return im


def casillero():
    im = pared_escuela()
    d = ImageDraw.Draw(im)
    for k in range(2):
        x = 2 + k * 15
        d.rectangle([x, 1, x + 12, 30], fill=c(30))
        d.rectangle([x, 1, x + 12, 30], outline=c(3))
        for y in (5, 8, 11):
            d.line([x + 3, y, x + 9, y], fill=c(2))
        d.rectangle([x + 9, 17, x + 10, 19], fill=c(32))
    return im


def puerta_escuela():
    im = pared_escuela()
    d = ImageDraw.Draw(im)
    d.rectangle([4, 1, 27, T - 1], fill=c(28))
    d.rectangle([6, 3, 25, T - 1], fill=c(10))
    d.rectangle([10, 6, 21, 15], fill=c(6))
    d.rectangle([22, 18, 23, 20], fill=c(11))
    return im


def piso_patio():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(31))
    r = rnd(33)
    for _ in range(18):
        d.point((r.randrange(T), r.randrange(T)), fill=c(32))
    return im


def banca():  # 64x32: 2 tiles (izquierda y derecha)
    im, d = lienzo(64, T)
    d.ellipse([3, 26, 61, 31], fill=(0, 0, 0, 60))
    d.rectangle([2, 10, 61, 14], fill=c(10))
    d.rectangle([2, 10, 61, 11], fill=c(11))
    d.rectangle([2, 16, 61, 20], fill=c(10))
    d.rectangle([4, 20, 7, 28], fill=c(28))
    d.rectangle([56, 20, 59, 28], fill=c(28))
    return im


def arbol_base():
    im, d = lienzo(T, T)
    d.ellipse([6, 24, 26, 31], fill=(0, 0, 0, 60))
    d.rectangle([12, 0, 19, 28], fill=c(9))
    d.rectangle([12, 0, 14, 28], fill=c(28))
    d.rectangle([9, 26, 22, 29], fill=c(9))
    return im


def arbol_top():
    im, d = lienzo(T, T)
    d.ellipse([-4, 2, 35, 40], fill=c(26))
    d.ellipse([0, 0, 31, 30], fill=c(7))
    d.ellipse([6, 4, 20, 14], fill=c(8))
    r = rnd(5)
    for _ in range(12):
        d.point((r.randrange(4, 28), r.randrange(2, 24)), fill=c(27))
    return im


def ventana_escuela():
    im = pared_escuela()
    d = ImageDraw.Draw(im)
    d.rectangle([4, 4, 27, 21], fill=c(3))
    im.paste((0, 0, 0, 0), [6, 6, 25, 19])      # cristal vacío (se ve el clima detrás)
    d = ImageDraw.Draw(im)
    d.line([15, 6, 15, 19], fill=c(3))
    d.line([16, 6, 16, 19], fill=c(3))
    return im


def escritorio():
    im, d = lienzo(T, T)
    d.ellipse([3, 26, 29, 31], fill=(0, 0, 0, 60))
    d.rectangle([2, 8, 29, 20], fill=c(9))
    d.rectangle([2, 8, 29, 10], fill=c(10))
    d.rectangle([4, 20, 7, 28], fill=c(28))
    d.rectangle([24, 20, 27, 28], fill=c(28))
    d.rectangle([6, 3, 13, 8], fill=c(16))
    d.rectangle([17, 4, 24, 8], fill=c(5))
    return im


def escritorio_cuarto():
    im, d = lienzo(T, T)
    d.ellipse([3, 26, 29, 31], fill=(0, 0, 0, 60))
    d.rectangle([2, 8, 29, 20], fill=c(10))
    d.rectangle([2, 8, 29, 10], fill=c(11))
    d.rectangle([4, 20, 7, 28], fill=c(28))
    d.rectangle([24, 20, 27, 28], fill=c(28))
    d.rectangle([5, 2, 15, 8], fill=c(16))
    d.rectangle([17, 3, 25, 8], fill=c(5))
    d.rectangle([18, 4, 24, 7], fill=c(2))
    return im


def espejo():
    im = pared()
    d = ImageDraw.Draw(im)
    d.rectangle([8, 2, 23, 23], fill=c(28))
    d.rectangle([10, 4, 21, 21], fill=c(6))
    d.line([12, 18, 18, 6], fill=c(16))
    return im


def puerta_oficina():
    im = puerta_escuela()
    d = ImageDraw.Draw(im)
    d.rectangle([11, 8, 20, 12], fill=c(16))
    d.rectangle([13, 10, 18, 10], fill=c(5))
    return im


def cancha():
    im, d = lienzo(T, T)
    d.rectangle([0, 0, T - 1, T - 1], fill=c(4))
    r = rnd(34)
    for _ in range(12):
        d.point((r.randrange(T), r.randrange(T)), fill=c(32))
    return im


def sillon():
    im, d = lienzo(T, T)
    d.ellipse([3, 26, 29, 31], fill=(0, 0, 0, 60))
    d.rectangle([3, 6, 28, 26], fill=c(25))
    d.rectangle([5, 14, 26, 24], fill=c(8))
    d.rectangle([3, 6, 28, 9], fill=c(7))
    return im


def malla():
    im, d = lienzo(T, T)
    d.rectangle([0, 6, T - 1, 8], fill=c(32))
    d.rectangle([0, 24, T - 1, 26], fill=c(32))
    for x in range(0, T, 6):
        d.line([x, 8, x + 5, 24], fill=c(31))
    return im


# id -> (nombre, función). Un id de 2x2 o 2x1 ocupa varios números seguidos y se corta de una pieza grande.
IDS = {}
SOLIDOS = []
# Suelos que el juego voltea en HORIZONTAL (espejo) al azar por bloques de 2x2 tiles, para que no se note el patrón repetido.
ESPEJO = [1, 19, 36]          # madera, pasto y patio. NO los cuadros de cocina ni de escuela: son un diseño
# Tiles con el cristal transparente: el juego dibuja el cielo y el clima detrás (van en la capa de suelo del mapa).
VENTANAS = [5, 40, 63, 64]
# Tiles que se dibujan unos píxeles más abajo (id: píxeles): la copa del árbol (39) baja 8 para tapar el borde de arriba del tronco.
# px que se mueve el dibujo de un tile (positivo = abajo). La cocina sube 12 px para quedar pegada a la pared.
DESPLAZAR = {39: 8, 16: -12, 66: -12, 67: -12, 68: -12, 69: -12, 70: -12}


def reg(i, nombre, im, solido=False):
    IDS[i] = (nombre, im)
    if solido:
        SOLIDOS.append(i)


def malla2():
    """Cerca de alambre vista de lado (para tramos verticales): un poste con travesaños."""
    im, d = lienzo(T, T)
    d.rectangle([13, 4, 18, T - 1], fill=c(32))
    d.rectangle([13, 4, 14, T - 1], fill=c(31))
    d.rectangle([11, 2, 20, 5], fill=c(31))
    d.rectangle([11, 10, 20, 12], fill=c(32))
    d.rectangle([11, 22, 20, 24], fill=c(32))
    return im


def escritorio_cuarto2():  # 64x32: 2 tiles (izquierda con papeles y lámpara, derecha con pantalla)
    im, d = lienzo(64, 32)
    d.ellipse([3, 26, 61, 31], fill=(0, 0, 0, 60))
    d.rectangle([2, 8, 61, 20], fill=c(10))
    d.rectangle([2, 8, 61, 10], fill=c(11))
    d.rectangle([4, 20, 7, 28], fill=c(28))
    d.rectangle([56, 20, 59, 28], fill=c(28))
    d.rectangle([6, 3, 18, 8], fill=c(16))
    d.rectangle([22, 2, 24, 8], fill=c(28))
    d.rectangle([40, 1, 55, 8], fill=c(5))
    d.rectangle([42, 2, 53, 7], fill=c(2))
    return im


def preparar_tileset():
    reg(1, "piso_madera", piso_madera())
    reg(2, "piso_cocina", piso_cocina())
    reg(3, "pared", pared(), True)
    reg(4, "techo", techo(), True)
    reg(5, "ventana", ventana(), True)
    reg(6, "puerta_pared", puerta_pared(), True)
    reg(7, "alfombra", alfombra())
    cm = cama()
    for k, (cx, cy) in enumerate(((0, 0), (32, 0), (0, 32), (32, 32))):
        reg(8 + k, "cama%d" % k, cm.crop((cx, cy, cx + 32, cy + 32)), True)
    me = mesa()
    for k in range(2):
        reg(12 + k, "mesa%d" % k, me.crop((k * 32, 0, k * 32 + 32, 32)), True)
    so = sofa()
    for k in range(2):
        reg(14 + k, "sofa%d" % k, so.crop((k * 32, 0, k * 32 + 32, 32)), True)
    reg(16, "mostrador", mostrador(), True)
    reg(17, "planta", planta(), True)
    reg(18, "estante", estante(), True)
    reg(19, "hierba", hierba())
    reg(20, "acera", acera())
    reg(21, "arbusto", arbusto(), True)
    reg(22, "reja", reja(), True)
    reg(23, "farola_base", farola_base(), True)
    reg(24, "farola_top", farola_top())
    reg(25, "calle", calle())
    reg(26, "calle_linea", calle_linea())
    reg(27, "tapete", tapete())
    reg(28, "cartel", cartel(), True)
    reg(29, "piso_escuela", piso_escuela())
    reg(30, "pared_escuela", pared_escuela(), True)
    pz = pizarron()
    reg(31, "pizarron_i", pz.crop((0, 0, 32, 32)), True)
    reg(32, "pizarron_d", pz.crop((32, 0, 64, 32)), True)
    reg(33, "pupitre", pupitre(), True)
    reg(34, "casillero", casillero(), True)
    reg(35, "puerta_escuela", puerta_escuela(), True)
    reg(36, "piso_patio", piso_patio())
    ba = banca()
    reg(37, "banca_izq", ba.crop((0, 0, 32, 32)), True)
    reg(38, "arbol_base", arbol_base(), True)
    reg(39, "arbol_top", arbol_top())
    reg(40, "ventana_escuela", ventana_escuela(), True)
    reg(41, "escritorio", escritorio(), True)
    reg(42, "cancha", cancha())
    reg(43, "sillon", sillon(), True)
    reg(45, "espejo", espejo(), True)
    reg(46, "puerta_oficina", puerta_oficina(), True)
    reg(47, "malla", malla(), True)
    reg(48, "malla2", malla2(), True)
    # ids nuevos (50 en adelante): ver tools/tiles_ids.md
    reg(50, "pared_b", pared_b(), True)
    reg(51, "pared_escuela_b", pared_escuela_b(), True)
    reg(52, "puerta_abierta", puerta_abierta())
    reg(53, "malla_esq_arriba_izq", malla_esq(True, True), True)
    reg(54, "malla_esq_arriba_der", malla_esq(True, False), True)
    reg(55, "malla_esq_abajo_izq", malla_esq(False, True), True)
    reg(56, "malla_esq_abajo_der", malla_esq(False, False), True)
    reg(60, "cartel_b", cartel_b(), True)
    reg(61, "cartel_c", cartel_c(), True)
    reg(62, "banca_der", ba.crop((32, 0, 64, 32)), True)
    reg(63, "ventana_escuela_c", ventana_escuela(), True)     # las ventanas de la escuela son de 3 tiles: 40 + 63 + 64
    reg(64, "ventana_escuela_d", ventana_escuela(), True)
    reg(65, "escritorio_der", escritorio(), True)
    pa = parada().resize((128, 64), Image.NEAREST)            # parada de camión de 4x2 tiles (ids 71..74 arriba = techo, 75..78 abajo = banca)
    for k in range(8):
        reg(71 + k, "parada_%s%d" % ("techo" if k < 4 else "banca", k % 4), pa.crop(((k % 4) * 32, (k // 4) * 32, (k % 4) * 32 + 32, (k // 4) * 32 + 32)), k >= 4)
    reg(79, "malla_lado_der", malla2().transpose(Image.FLIP_LEFT_RIGHT), True)   # el poste del lado derecho del patio (mira al revés que el 48)
    reg(66, "refri", electro("refri"), True)
    reg(67, "refri_chico", electro("chico"), True)
    reg(68, "fregadero", electro("fregadero"), True)
    reg(69, "estufa", electro("estufa"), True)
    reg(70, "barra_enchufe", electro("enchufe"), True)             # el escritorio de la maestra es de 2 tiles: 41 + 65
    em = escritorio_cuarto2()
    reg(44, "escritorio_cuarto_izq", em.crop((0, 0, 32, 32)), True)
    reg(49, "escritorio_cuarto_der", em.crop((32, 0, 64, 32)), True)
    hoja = Image.new("RGBA", (8 * T, ((max(IDS) // 8) + 1) * T), (0, 0, 0, 0))
    for i, (_, im) in IDS.items():
        hoja.paste(im, ((i % 8) * T, (i // 8) * T))
    ruta = os.path.join(SAL, "ysd_tiles.png")
    # La hoja de tiles ya es tuya: solo se reescribe con --tiles (o si no existe). Con --tiles vuelve el placeholder de este script.
    if "--tiles" in __import__("sys").argv or not os.path.exists(ruta):
        hoja.save(ruta)
    hoja.save(os.path.join(RAIZ, "tools", "ysd_tiles_placeholder.png"))


# ------------------------------------------------------------------ personajes
def contorno(im):
    """Pone el contorno oscuro alrededor de lo pintado (4 vecinos)."""
    w, h = im.size
    px = im.load()
    marcar = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] and px[nx, ny] != c(1):
                        marcar.append((x, y))
                        break
    for p in marcar:
        px[p] = c(1)
    return im


def persona(direccion, cuadro, ropa, pelo, pantalon, falda=False):
    """32x48. direccion: 0 abajo, 1 lado (mira a la derecha), 2 arriba. cuadro: 0, 1 (piernas juntas) o 2 al caminar; 3 = quieto sin rebote."""
    im, d = lienzo(32, 48)
    paso = {0: -2, 1: 0, 2: 2, 3: 0}[cuadro]
    rebote = 1 if cuadro == 1 else 0
    d.ellipse([7, 41, 25, 47], fill=(0, 0, 0, 70))
    # piernas
    if direccion == 1:
        d.rectangle([13 - paso, 33, 18 - paso, 43 + (1 if paso < 0 else 0)], fill=c(pantalon))
        d.rectangle([14 + paso, 33, 19 + paso, 43 + (1 if paso > 0 else 0)], fill=c(pantalon))
        d.rectangle([13 - paso, 42, 20 - paso, 44], fill=c(1))
        d.rectangle([14 + paso, 42, 21 + paso, 44], fill=c(1))
    else:
        d.rectangle([10, 33, 15, 42 - (paso if paso > 0 else 0) // 2 + 1], fill=c(pantalon))
        d.rectangle([17, 33, 22, 42 + (paso if paso < 0 else 0) // 2 + 1], fill=c(pantalon))
        d.rectangle([10, 41 + max(paso, 0) // 2, 15, 44], fill=c(1))
        d.rectangle([17, 41 + max(-paso, 0) // 2, 22, 44], fill=c(1))
    # cuerpo
    if falda:
        d.polygon([(8, 21 - rebote), (24, 21 - rebote), (26, 38), (6, 38)], fill=c(ropa))
    else:
        d.rectangle([8 if direccion != 1 else 10, 20 - rebote, 23 if direccion != 1 else 21, 34 - rebote], fill=c(ropa))
    # brazos
    if direccion == 1:
        d.rectangle([14, 21 - rebote, 18, 31 - rebote - paso // 2], fill=c(ropa))
        d.rectangle([14, 30 - rebote - paso // 2, 18, 33 - rebote - paso // 2], fill=c(14))
    else:
        d.rectangle([5, 21 - rebote, 8, 31 - rebote + paso // 2], fill=c(ropa))
        d.rectangle([23, 21 - rebote, 26, 31 - rebote - paso // 2], fill=c(ropa))
        d.rectangle([5, 30 - rebote + paso // 2, 8, 33 - rebote + paso // 2], fill=c(14))
        d.rectangle([23, 30 - rebote - paso // 2, 26, 33 - rebote - paso // 2], fill=c(14))
    # cabeza
    y0 = 3 - rebote
    d.rounded_rectangle([8, y0, 23, y0 + 17], radius=5, fill=c(14))
    if direccion == 0:
        d.rectangle([8, y0 - 1, 23, y0 + 5], fill=c(pelo))
        d.rectangle([8, y0, 10, y0 + 9], fill=c(pelo))
        d.rectangle([21, y0, 23, y0 + 9], fill=c(pelo))
        d.rectangle([12, y0 + 10, 13, y0 + 12], fill=c(1))
        d.rectangle([18, y0 + 10, 19, y0 + 12], fill=c(1))
        d.rectangle([15, y0 + 15, 16, y0 + 15], fill=c(20))
    elif direccion == 1:
        d.rectangle([8, y0 - 1, 23, y0 + 5], fill=c(pelo))
        d.rectangle([8, y0, 14, y0 + 14], fill=c(pelo))
        d.rectangle([19, y0 + 10, 20, y0 + 12], fill=c(1))
    else:
        d.rounded_rectangle([8, y0 - 1, 23, y0 + 16], radius=5, fill=c(pelo))
    return contorno(im)


def hoja_mc():
    im = Image.new("RGBA", (96, 144), (0, 0, 0, 0))
    for fila in range(3):
        for col in range(3):
            im.paste(persona(fila, col, 3, 9, 2), (col * 32, fila * 48))
    guardar(im, "ysd_per_mc_walk.png")


def hoja_2f(nombre, ropa, pelo, pantalon, falda=False):
    im = Image.new("RGBA", (64, 48), (0, 0, 0, 0))
    for col in range(2):
        im.paste(persona(0, 1 if col else 3, ropa, pelo, pantalon, falda), (col * 32, 0))
    guardar(im, "ysd_per_%s_2f.png" % nombre)


def hoja_walk(nombre, ropa, pelo, pantalon):
    im = Image.new("RGBA", (96, 144), (0, 0, 0, 0))
    for fila in range(3):
        for col in range(3):
            im.paste(persona(fila, col, ropa, pelo, pantalon), (col * 32, fila * 48))
    guardar(im, "ysd_per_%s_walk.png" % nombre)


# nombre -> (ropa, pelo, pantalon, falda). Provisionales: se reemplazan por tu arte con el mismo nombre de archivo.
NPCS = {
    "mama": (13, 28, 31, True), "papa": (25, 28, 2, False), "tia": (23, 9, 30, True),
    "maestra": (7, 9, 28, True), "orientadora": (24, 29, 30, True), "psicologa": (25, 28, 3, False),
    "comp_a": (5, 11, 3, False), "comp_b": (13, 9, 2, False), "comp_c": (8, 28, 30, False),
}


def retrato(quien, expr, ropa, pelo, piel=14):
    """106x106 provisional: busto con la expresión. Tu arte lo reemplaza con el mismo nombre."""
    im, d = lienzo(106, 106)
    d.rounded_rectangle([14, 78, 92, 112], radius=14, fill=c(ropa), outline=c(1))
    d.rectangle([44, 66, 62, 82], fill=c(piel))
    d.ellipse([22, 12, 84, 78], fill=c(piel), outline=c(1))
    d.pieslice([20, 8, 86, 66], 180, 360, fill=c(pelo), outline=c(1))
    d.rectangle([20, 34, 30, 56], fill=c(pelo))
    d.rectangle([76, 34, 86, 56], fill=c(pelo))
    ojo_y = 44
    if expr in ("cansado",):
        for x in (36, 62):
            d.rectangle([x, ojo_y, x + 9, ojo_y + 3], fill=c(1))
            d.arc([x, ojo_y + 6, x + 9, ojo_y + 12], 0, 180, fill=c(15))
    elif expr in ("forzada", "sonrie", "amable", "escuchado", "esperanzado"):
        for x in (36, 62):
            d.arc([x, ojo_y - 2, x + 9, ojo_y + 8], 180, 360, fill=c(1), width=2)
    else:
        for x in (38, 64):
            d.rectangle([x, ojo_y, x + 5, ojo_y + 7], fill=c(1))
    if expr in ("triste", "preocupado", "ansioso"):
        d.line([34, ojo_y - 8, 46, ojo_y - 12], fill=c(1), width=2)
        d.line([60, ojo_y - 12, 72, ojo_y - 8], fill=c(1), width=2)
    if expr in ("forzada", "sonrie"):
        d.arc([36, 54, 70, 74], 10, 170, fill=c(1), width=2)
    elif expr in ("amable", "escuchado", "esperanzado"):
        d.arc([40, 58, 66, 72], 20, 160, fill=c(1), width=2)
    elif expr in ("triste", "cansado", "preocupado"):
        d.arc([42, 62, 64, 74], 200, 340, fill=c(1), width=2)
    elif expr == "ansioso":
        d.line([42, 66, 48, 63, 54, 67, 60, 63, 64, 66], fill=c(1), width=2)
    else:
        d.line([44, 66, 62, 66], fill=c(1), width=2)
    guardar(im, "ysd_ret_%s_%s.png" % (quien, expr))


RETRATOS = {
    "mc": ((3, 9), ["neutro", "cansado", "triste", "forzada", "escuchado", "esperanzado", "ansioso"]),
    "iker": ((12, 28), ["neutro", "preocupado", "sonrie"]),
    "mama": ((13, 28), ["neutro", "preocupado", "serio"]),
    "papa": ((25, 28), ["neutro", "serio"]),
    "tia": ((23, 9), ["neutro", "amable"]),
    "maestra": ((7, 9), ["neutro", "amable"]),
    "orientadora": ((24, 29), ["neutro", "amable"]),
    "psicologa": ((25, 28), ["neutro", "amable"]),
}


EMOTES = ["exclamacion", "interrogacion", "enojo", "gota", "idea", "puntos", "corazon", "zzz", "musica", "brillo"]  # una fila por emote


def emote(tipo, f):
    """24x24, 2 cuadros (f=0 y f=1: el segundo sube 2 px). Globo blanco con un símbolo; es solo un placeholder."""
    im, d = lienzo(24, 24)
    y0 = 2 - 2 * f
    n, rojo, azul, amar, rosa = c(1), c(15), c(24), c(21), c(14)
    d.rounded_rectangle([2, y0 + 1, 21, y0 + 15], radius=3, fill=(255, 255, 255, 255), outline=n)
    d.polygon([(8, y0 + 15), (12, y0 + 15), (9, y0 + 19)], fill=(255, 255, 255, 255), outline=n)
    d.line([(9, y0 + 15), (11, y0 + 15)], fill=(255, 255, 255, 255))
    x, y = 12, y0 + 8
    if tipo == "exclamacion":
        d.rectangle([x - 1, y - 5, x, y + 1], fill=rojo); d.rectangle([x - 1, y + 3, x, y + 4], fill=rojo)
    elif tipo == "interrogacion":
        d.line([(x - 3, y - 4), (x, y - 5), (x + 2, y - 3), (x + 1, y), (x - 1, y + 1)], fill=azul, width=2); d.rectangle([x - 1, y + 3, x, y + 4], fill=azul)
    elif tipo == "enojo":
        for dx, dy in ((-3, -3), (3, -3), (-3, 3), (3, 3)):
            d.line([(x + dx, y + dy), (x + dx // 3, y + dy // 3)], fill=rojo, width=2)
    elif tipo == "gota":
        d.polygon([(x, y - 5), (x - 3, y + 1), (x + 3, y + 1)], fill=azul); d.ellipse([x - 3, y - 1, x + 3, y + 4], fill=azul)
    elif tipo == "idea":
        d.ellipse([x - 4, y - 5, x + 4, y + 2], fill=amar, outline=n); d.rectangle([x - 2, y + 3, x + 2, y + 4], fill=c(32))
    elif tipo == "puntos":
        for k in (-4, 0, 4):
            d.rectangle([x + k - 1, y + 1, x + k, y + 2], fill=n)
    elif tipo == "corazon":
        d.ellipse([x - 5, y - 4, x, y + 1], fill=rosa); d.ellipse([x, y - 4, x + 5, y + 1], fill=rosa); d.polygon([(x - 5, y - 1), (x + 5, y - 1), (x, y + 5)], fill=rosa)
    elif tipo == "zzz":
        for k, (dx, dy) in enumerate(((-4, 2), (0, -1), (4, -4))):
            d.line([(x + dx - 1, y + dy - 1), (x + dx + 1, y + dy - 1), (x + dx - 1, y + dy + 1), (x + dx + 1, y + dy + 1)], fill=azul, width=1)
    elif tipo == "musica":
        d.ellipse([x - 4, y + 1, x, y + 4], fill=n); d.line([(x - 1, y + 2), (x - 1, y - 5)], fill=n); d.line([(x - 1, y - 5), (x + 3, y - 3)], fill=n, width=2)
    elif tipo == "brillo":
        d.polygon([(x, y - 6), (x + 2, y - 1), (x + 6, y), (x + 2, y + 1), (x, y + 6), (x - 2, y + 1), (x - 6, y), (x - 2, y - 1)], fill=amar)
    return im


def emotes_hoja():
    im = Image.new("RGBA", (48, 24 * len(EMOTES)), (0, 0, 0, 0))
    for i, t in enumerate(EMOTES):
        for f in (0, 1):
            im.alpha_composite(emote(t, f), (f * 24, i * 24))
    guardar(im, "ysd_emotes.png")


def objeto(nombre, fn, w=32, h=32):
    im, d = lienzo(w, h)
    fn(d)
    guardar(im, "ysd_obj_%s.png" % nombre)


def objetos():
    emotes_hoja()
    objeto("hoja", lambda d: (d.rectangle([7, 3, 24, 28], fill=c(16), outline=c(1)), d.line([10, 9, 21, 9], fill=c(32)),
                              d.line([10, 13, 21, 13], fill=c(32)), d.text((11, 17), "7", fill=c(13))))
    objeto("nota", lambda d: (d.polygon([(6, 8), (25, 6), (27, 24), (8, 27)], fill=c(11), outline=c(1)),
                              d.line([10, 13, 22, 12], fill=c(29)), d.line([10, 18, 20, 17], fill=c(29))))
    objeto("cuaderno", lambda d: (d.rectangle([6, 4, 25, 28], fill=c(5), outline=c(1)), d.rectangle([6, 4, 9, 28], fill=c(3)),
                                  d.rectangle([13, 8, 22, 13], fill=c(16))))
    objeto("mochila", lambda d: (d.rounded_rectangle([6, 6, 25, 29], radius=5, fill=c(12), outline=c(1)),
                                 d.rectangle([9, 17, 22, 25], fill=c(29)), d.arc([10, 1, 21, 10], 180, 360, fill=c(1), width=2)))
    objeto("plato", lambda d: (d.ellipse([3, 10, 28, 26], fill=c(16), outline=c(1)), d.ellipse([9, 14, 22, 22], outline=c(31))))
    objeto("cartel", lambda d: (d.rectangle([6, 4, 25, 44], fill=c(16), outline=c(1)), d.rectangle([9, 8, 22, 18], fill=c(5)),
                                d.rectangle([9, 24, 22, 26], fill=c(32)), d.rectangle([9, 30, 18, 32], fill=c(32))), 32, 48)


def contemplativas():
    """3 escenas x 2 capas de 640x360 (lejana y cercana). El cielo, las nubes y el clima los pone el motor entre ellas."""
    W, H = 640, 360
    for nombre, arboles in (("ventana", False), ("trayecto", False), ("banca", True)):
        lej, d = lienzo(W, H)
        r = rnd({"ventana": 1, "trayecto": 2, "banca": 3}[nombre])
        x = 0
        while x < W:
            w = min(r.choice([40, 56, 72, 88]), W - x)
            if W - x - w < 40:
                w = W - x
            h = r.randrange(70, 170)
            col = c(30) if not arboles else c(26)
            if arboles:
                d.ellipse([x - 6, H - 120 - h // 2, x + w + 6, H - 60], fill=col)
            else:
                d.rectangle([x, H - 60 - h, x + w - 2, H - 60], fill=col)
                for wy in range(H - 60 - h + 10, H - 70, 18):
                    for wx in range(x + 8, x + w - 10, 16):
                        d.rectangle([wx, wy, wx + 5, wy + 8], fill=c(11) if r.random() < .2 else c(3))
            x += w
        d.rectangle([0, H - 60, W, H], fill=c(3 if not arboles else 7))
        guardar(lej, "ysd_cont_%s_lejos.png" % nombre)
        cer, d = lienzo(W, H)
        if nombre == "ventana":
            d.rectangle([0, 0, W, H], fill=c(28))
            for x0 in (40, 340):
                d.rectangle([x0, 30, x0 + 260, 280], fill=(0, 0, 0, 0))
            d.rectangle([0, 290, W, H], fill=c(9))
            d.rectangle([0, 282, W, 292], fill=c(10))
        elif nombre == "trayecto":
            d.rectangle([0, 0, W, 24], fill=c(2))
            d.rectangle([0, 300, W, H], fill=c(2))
            for x0 in (0, 310, 620):
                d.rectangle([x0, 0, x0 + 20, H], fill=c(2))
            d.rectangle([60, 320, 190, 332], fill=c(32))
        else:
            d.rectangle([0, 310, W, H], fill=c(28))
            for x0 in range(10, W, 60):
                d.rectangle([x0, 270, x0 + 8, 330], fill=c(28))
            d.rectangle([0, 262, W, 272], fill=c(9))
        guardar(cer, "ysd_cont_%s_cerca.png" % nombre)


# ------------------------------------------------------------------ mapas
def vacio(w, h, v=0):
    return [[v] * w for _ in range(h)]


def rect(m, x0, y0, x1, y1, v):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            m[y][x] = v


def paredes(suelo, x0, y0, x1, y1, alta, baja):
    """Pared de dos filas: la de arriba sin zócalo (alta) y la de abajo con zócalo (baja), para que no se repita el zócalo."""
    rect(suelo, x0, y0, x1, y0, alta)
    rect(suelo, x0, y0 + 1, x1, y0 + 1, baja)


def mapa_casa():
    # Casa chica y con sentido: el cuarto (con su puerta abierta) y el baño y el cuarto de los papás dan a un pasillo corto de 2 tiles;
    # la cocina-sala se abre al final del pasillo. Los muebles grandes van pegados a la pared y mirando hacia adentro de la sala.
    # Las ventanas van en la capa de suelo (no en deco) porque su cristal es transparente: detrás se ve el cielo.
    w, h = 20, 13
    suelo, deco, sobre = vacio(w, h, 4), vacio(w, h), vacio(w, h)
    # cuarto: x 0..7, y 0..6
    paredes(suelo, 0, 0, 7, 1, 50, 3)
    rect(suelo, 0, 2, 7, 5, 1)
    rect(suelo, 0, 6, 7, 6, 3)
    suelo[6][1] = 52                       # puerta abierta
    suelo[1][3] = 5                        # ventana entre los dos libreros
    deco[1][2] = 18
    deco[1][4] = 18
    deco[1][5] = 45                        # espejo
    deco[2][6], deco[2][7] = 44, 49        # escritorio (2 tiles) en la esquina
    for k, (dx, dy) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))):
        deco[2 + dy][dx] = 8 + k           # cama en la otra esquina, con la cabecera contra la pared
    rect(suelo, 3, 3, 5, 4, 7)             # tapete: el único de la casa
    # cocina y sala: x 10..19, y 0..6
    paredes(suelo, 10, 0, 19, 1, 50, 3)
    rect(suelo, 10, 2, 19, 5, 2)
    rect(suelo, 10, 6, 19, 6, 3)
    rect(suelo, 13, 6, 14, 6, 2)           # hueco hacia el pasillo
    suelo[1][12] = 5
    suelo[1][16] = 5
    for k, t in enumerate((66, 16, 68, 70, 69, 16)):
        deco[2][10 + k] = t                # refri, barra, fregadero, barra con enchufe, estufa, barra
    deco[1][10], deco[2][10] = 67, 66      # refri de 2 tiles: parte de arriba (sobre la pared) y parte de abajo
    deco[2][17], deco[2][18] = 14, 15      # sofá contra la pared
    deco[2][19] = 17
    deco[4][13], deco[4][14] = 12, 13      # mesa
    # pasillo: x 0..8, y 8..12. Puerta abierta del cuarto, baño, cuarto de los papás (cerradas) y el hueco a la cocina.
    paredes(suelo, 0, 8, 8, 9, 50, 3)
    rect(suelo, 0, 10, 8, 11, 1)
    rect(suelo, 0, 12, 8, 12, 3)
    rect(suelo, 7, 8, 8, 9, 1)
    suelo[9][1] = 52
    deco[9][3] = 6
    deco[9][5] = 6
    suelo[12][4] = 52                      # puerta de la calle (abierta)
    suelo[11][4] = 27                      # tapete de la entrada
    anclas = {
        "cama": [1, 4], "escritorio": [6, 3], "ventana": [3, 2], "espejo": [5, 2], "mama": [11, 3], "mesa": [14, 5],
        "papa": [16, 4], "tia": [18, 4], "sofa": [18, 3], "tel": [6, 11], "pasillo": [3, 11], "sala": [17, 5],
        "salida": [4, 11], "cocina": [12, 3],
    }
    return {
        "nombre": "Casa", "w": w, "h": h, "suelo": suelo, "deco": deco, "sobre": sobre, "anclas": anclas,
        "inicio": {"x": 3, "y": 5, "dir": 0},  # dir: 0 abajo, 1 izquierda, 2 derecha, 3 arriba,
        "puertas": [{"x": 4, "y": 12, "w": 1, "h": 1, "a": "afuera_casa", "tx": 5, "ty": 3, "dir": 0}],
        "eventos": [
            {"x": 0, "y": 2, "w": 2, "h": 2, "tipo": "dormir", "quien": "Narración", "texto": ["Tu cama. Cinco minutos más. Siempre son cinco minutos más."]},
            {"x": 3, "y": 1, "w": 1, "h": 1, "tipo": "contemplar", "escena": "ventana", "quien": "Narración", "texto": ["Afuera todavía no sale el sol del todo."]},
            {"x": 5, "y": 1, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Te quedas un momento frente al espejo. Después apartas la mirada."]},
            {"x": 6, "y": 2, "w": 2, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Tu escritorio. La tarea espera, como siempre."]},
            {"x": 12, "y": 2, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Los platos de anoche siguen ahí."]},
            {"x": 13, "y": 4, "w": 2, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["La mesa. Hay un lugar para ti, como siempre."]},
            {"x": 3, "y": 9, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["El baño. Está desocupado, pero no hace falta entrar."]},
            {"x": 5, "y": 9, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["El cuarto de tus papás. La puerta está cerrada y no tienes nada que buscar ahí."]},
        ],
        "npcs": [],
    }


def mapa_camino():
    # Calle residencial: calle al centro, banqueta y reja a los dos lados, farolas cada 8 tiles (alternadas entre una banqueta y otra),
    # una hilera de árboles detrás de cada reja con arbustos entre ellos, y la parada de camión (4x2) sobre la banqueta de arriba.
    w, h = 46, 14
    suelo, deco, sobre = vacio(w, h, 19), vacio(w, h), vacio(w, h)
    rect(suelo, 0, 4, w - 1, 6, 20)
    rect(suelo, 0, 7, w - 1, 9, 25)
    rect(suelo, 0, 8, w - 1, 8, 26)
    rect(suelo, 0, 10, w - 1, 11, 20)
    rect(deco, 0, 3, w - 1, 3, 22)         # reja norte
    rect(deco, 0, 12, w - 1, 12, 22)       # reja sur
    for x in (12, 26, 40):                 # portones (huecos en la reja)
        deco[3][x] = 0
    for x in (7, 20, 34):
        deco[12][x] = 0
    r = rnd(23)

    def arbol(x, y):
        deco[y][x] = 38                    # tronco
        sobre[y - 1][x] = 39               # copa (el motor la baja unos píxeles para que tape el tronco)

    x = 4
    while x < w - 3:                       # norte: un árbol cada ~6 tiles, arbusto entre cada par
        arbol(x, 2)
        if x + 3 < w - 1:
            deco[2][x + 3] = 21
            if r.random() < .5:
                deco[2][x + 4] = 21
        x += 6 + r.choice((0, 0, 1))
    x = 8
    while x < w - 3:                       # sur: hilera más separada
        arbol(x, 13)
        if x + 3 < w - 1:
            deco[13][x + 3] = 21
        x += 7 + r.choice((0, 1))
    for x in (6, 14, 22, 38):              # farolas norte: en la orilla de la banqueta, junto al asfalto
        deco[6][x] = 23
        sobre[5][x] = 24
    for x in (10, 18, 26, 34, 42):         # farolas sur: también en la orilla, del lado de la calle
        deco[10][x] = 23
        sobre[9][x] = 24
    for k in range(4):                     # parada de camión de 4x2 tiles: arriba (techo, sobre el personaje) y abajo (banca, sólida)
        sobre[3][30 + k] = 71 + k
        deco[4][30 + k] = 75 + k
    return {
        "nombre": "Camino", "w": w, "h": h, "suelo": suelo, "deco": deco, "sobre": sobre,
        "anclas": {"iker": [29, 6], "mitad": [23, 6], "poste": [22, 5], "casa": [2, 6], "escuela": [43, 6], "parada": [31, 5]},
        "inicio": {"x": 2, "y": 6, "dir": 2},
        "puertas": [
            {"x": 0, "y": 4, "w": 1, "h": 3, "a": "afuera_casa", "tx": 10, "ty": 6, "dir": 1},
            {"x": 45, "y": 4, "w": 1, "h": 6, "a": "afuera_escuela", "tx": 1, "ty": 6, "dir": 2},
        ],
        "eventos": [
            {"x": 22, "y": 6, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["El poste de luz sigue ahí, igual que siempre."]},
            {"x": 30, "y": 4, "w": 4, "h": 1, "tipo": "parada", "quien": "Narración", "texto": ["La parada del camión."]},
            {"x": 28, "y": 9, "w": 3, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Un vocho azul. Lleva estacionado ahí desde que tienes memoria. Nadie sabe de quién es."]},
            {"x": 10, "y": 4, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Un tambo de basura. Pasa el camión los martes y los viernes. Hoy no es ni martes ni viernes."]},
        ],
        "npcs": [],
    }


def mapa_escuela():
    # Escuela chica: el salón (x 0..11) y la oficina de orientación (x 12..19) se abren a un pasillo corto (x 0..17, y 10..15)
    # con la entrada al sur y la salida al patio al este.
    w, h = 20, 17
    suelo, deco, sobre = vacio(w, h, 4), vacio(w, h), vacio(w, h)
    paredes(suelo, 0, 0, 11, 1, 51, 30)
    rect(suelo, 0, 2, 11, 7, 29)
    paredes(suelo, 12, 0, 19, 1, 51, 30)
    rect(suelo, 12, 2, 19, 5, 1)
    # pasillo: pared norte (y 10..11), piso (y 12..13), pared sur con la entrada, tapete afuera
    paredes(suelo, 0, 10, 17, 11, 51, 30)
    rect(suelo, 0, 12, 17, 13, 29)
    rect(suelo, 0, 14, 17, 14, 30)
    rect(suelo, 6, 8, 7, 11, 29)      # puerta del salón
    rect(suelo, 14, 6, 15, 11, 29)    # puerta de orientación
    rect(suelo, 9, 14, 10, 15, 29)    # entrada
    rect(suelo, 9, 15, 10, 15, 27)
    rect(suelo, 17, 12, 17, 13, 27)   # salida al patio
    # salón: 3 parejas de pupitres por fila (6 por fila), 5 filas; la puerta da al pasillo central entre parejas
    for x in (1, 8):
        suelo[1][x], suelo[1][x + 1], suelo[1][x + 2] = 40, 63, 64   # ventanas de 3 tiles (cristal transparente: van en el suelo)
    deco[1][6], deco[1][7] = 31, 32   # pizarrón
    deco[2][0], deco[2][1] = 41, 65    # escritorio de la maestra (esquina, 2 tiles); la fila 2 queda libre de lado a lado
    for y in range(3, 8):
        for x in (1, 2, 4, 5, 8, 9):
            deco[y][x] = 33
    deco[2][11] = 17
    # orientación: escritorio al centro con la orientadora detrás y la ventana de frente; el sillón contra la pared de arriba
    # (el sprite mira hacia abajo); el centro queda libre para las sillas que dibujes
    suelo[1][14], suelo[1][15], suelo[1][16] = 40, 63, 64
    deco[3][15], deco[3][16] = 41, 65
    deco[2][12], deco[2][13] = 14, 15
    deco[2][19] = 17
    # pasillo
    for x in range(9, 13):
        deco[11][x] = 34              # casilleros
    deco[11][2] = 28                  # cartel (los otros dos carteles los pinta tools/decorado.py)
    anclas = {
        "entrada": [9, 14], "cartel": [10, 14], "maestra": [7, 2], "banca_mc": [3, 6], "pupitre_mc": [3, 5],
        "salon_puerta": [6, 7], "salon_centro": [7, 5], "iker_pasillo": [4, 13], "orient_pasillo": [13, 13],
        "oficina": [15, 2], "casillero": [10, 12], "pasillo_centro": [8, 13], "patio_puerta": [16, 13],
        "salon_fondo": [10, 7], "comedor": [7, 4],
    }
    return {
        "nombre": "Escuela", "w": w, "h": h, "suelo": suelo, "deco": deco, "sobre": sobre, "anclas": anclas,
        "inicio": {"x": 9, "y": 14, "dir": 3},
        "puertas": [
            {"x": 9, "y": 15, "w": 2, "h": 1, "a": "afuera_escuela", "tx": 6, "ty": 4, "dir": 0},
            {"x": 17, "y": 12, "w": 1, "h": 2, "a": "patio", "tx": 2, "ty": 6, "dir": 2},
            {"x": 0, "y": 12, "w": 1, "h": 2, "a": "escuela_ala", "tx": 18, "ty": 2, "dir": 1},
        ],
        "eventos": [
            {"x": 2, "y": 6, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Tu banca. Desde aquí se ve todo el salón."]},
            {"x": 6, "y": 1, "w": 2, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["En el pizarrón quedó escrita la fecha de hoy."]},
            {"x": 9, "y": 11, "w": 4, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Los casilleros, uno junto a otro. El tuyo es uno más."]},
            {"x": 2, "y": 11, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Un cartel de colores sobre pedir ayuda. Hay un número abajo."]},
            {"x": 4, "y": 11, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Un cartel sobre pedir ayuda a alguien de confianza."]},
            {"x": 8, "y": 11, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["El reloj del pasillo va cinco minutos adelantado. O atrasado. Nadie sabe bien."]},
            {"x": 0, "y": 11, "w": 2, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["El periódico mural del mes. A una de las calaveritas ya le arrancaron la mitad."]},
            {"x": 5, "y": 11, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Un extintor. La etiqueta de revisión es de hace tres años."]},
            {"x": 17, "y": 2, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Expedientes. En alguno de esos cajones está tu nombre."]},
            {"x": 18, "y": 2, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["El garrafón está a la mitad. Hay vasitos de papel apilados."]},
        ],
        "npcs": [],
    }


def mapa_patio():
    # Patio escolar simétrico: cerca con esquinas, cancha al centro, dos bancas contra la cerca norte mirando a la cancha
    # (centradas respecto a ella) y un árbol en cada esquina; la puerta del oeste lleva a la cancha por un camino libre.
    w, h = 20, 12
    suelo, deco, sobre = vacio(w, h, 19), vacio(w, h), vacio(w, h)
    rect(suelo, 1, 2, 18, 9, 36)
    rect(suelo, 6, 4, 13, 7, 42)
    rect(suelo, 0, 5, 1, 7, 36)
    rect(deco, 1, 1, w - 2, 1, 47)
    rect(deco, 1, 10, w - 2, 10, 47)
    rect(deco, 0, 2, 0, 9, 48)
    rect(deco, w - 1, 2, w - 1, 9, 79)
    deco[1][0], deco[1][w - 1], deco[10][0], deco[10][w - 1] = 53, 54, 55, 56
    rect(deco, 0, 5, 0, 7, 0)         # hueco de la puerta
    for x, y in ((3, 3), (16, 3), (3, 9), (16, 9)):
        deco[y][x] = 38
        sobre[y - 1][x] = 39
    deco[2][6], deco[2][7] = 37, 62
    deco[2][12], deco[2][13] = 37, 62
    anclas = {"entrada": [2, 6], "banca": [7, 3], "banca2": [13, 3], "centro": [9, 6], "grupo": [12, 6], "cumple": [9, 6],
              "fondo": [16, 6]}
    return {
        "nombre": "Patio", "w": w, "h": h, "suelo": suelo, "deco": deco, "sobre": sobre, "anclas": anclas,
        "inicio": {"x": 2, "y": 6, "dir": 2},
        "puertas": [{"x": 0, "y": 5, "w": 1, "h": 3, "a": "escuela", "tx": 16, "ty": 13, "dir": 1}],
        "eventos": [
            {"x": 6, "y": 2, "w": 2, "h": 1, "tipo": "contemplar", "escena": "banca", "quien": "Narración", "texto": ["Te sientas un rato en la banca."]},
            {"x": 12, "y": 2, "w": 2, "h": 1, "tipo": "descansar", "quien": "Narración", "texto": ["Te sientas en la banca. Por un rato nadie te pide nada."]},
            {"x": 12, "y": 8, "w": 3, "h": 2, "tipo": "texto", "quien": "Narración", "texto": ["La cooperativa: tortas, papitas con chile, Maruchan, tamarindos.", "Doña Lupe ya te conoce. Hoy no tienes hambre."]},
            {"x": 9, "y": 2, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["El bebedero del patio. Siempre hay alguien echándole agua a otro."]},
            {"x": 1, "y": 4, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Un bote de basura. Alrededor hay más basura que adentro."]},
            {"x": 18, "y": 4, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Un bote de basura con una calcomanía de «¡No tires basura!». Irónico."]},
        ],
        "npcs": [],
    }


def mapa_escuela_ala():
    # Ala de salones, al oeste del pasillo: dirección, 1°A, 2°A (cerrados: se pintan en tools/decorado.py) y los baños.
    w, h = 20, 6
    suelo, deco, sobre = vacio(w, h, 4), vacio(w, h), vacio(w, h)
    paredes(suelo, 0, 0, w - 1, 1, 51, 30)
    rect(suelo, 0, 2, w - 1, 3, 29)
    rect(suelo, 0, 4, w - 1, 4, 30)
    suelo[1][4], suelo[1][5], suelo[1][6] = 40, 63, 64      # ventana al patio
    suelo[1][14], suelo[1][15] = 52, 52                      # puerta de los baños (abierta)
    rect(suelo, w - 1, 2, w - 1, 3, 27)                      # tapete hacia el pasillo
    anclas = {"ala_centro": [10, 3], "banos_puerta": [14, 2]}
    T = lambda x, y, ww, txt: {"x": x, "y": y, "w": ww, "h": 1, "tipo": "texto", "quien": "Narración", "texto": txt}
    return {
        "nombre": "Pasillo de salones", "w": w, "h": h, "suelo": suelo, "deco": deco, "sobre": sobre, "anclas": anclas,
        "inicio": {"x": 18, "y": 2, "dir": 1},
        "puertas": [
            {"x": w - 1, "y": 2, "w": 1, "h": 2, "a": "escuela", "tx": 1, "ty": 12, "dir": 2},
            {"x": 14, "y": 1, "w": 2, "h": 1, "a": "escuela_banos", "tx": 3, "ty": 4, "dir": 3},
        ],
        "eventos": [
            T(1, 1, 2, ["Dirección. La puerta está cerrada; adentro se oye una radio con las noticias."]),
            T(4, 1, 3, ["Desde la ventana se ve el patio. Alguien juega solo con un balón."]),
            T(8, 1, 2, ["1°A. Están en clase. Alguien lee en voz alta y se traba en cada palabra."]),
            T(11, 1, 2, ["2°A. El salón está vacío; las sillas siguen arriba de las bancas desde ayer."]),
            T(17, 1, 1, ["Un cartel de la feria de ciencias. Es del año pasado."]),
        ],
        "npcs": [],
    }


def mapa_escuela_banos():
    # Baños: lavabos con espejo a la izquierda, cubículos a la derecha, puerta abajo. Los pinta tools/decorado.py.
    w, h = 8, 6
    suelo, deco, sobre = vacio(w, h, 4), vacio(w, h), vacio(w, h)
    paredes(suelo, 0, 0, w - 1, 1, 51, 30)
    rect(suelo, 0, 2, w - 1, 4, 29)
    rect(suelo, 3, 5, 4, 5, 29)                              # salida (sin tapete)
    anclas = {"banos": [3, 3]}
    T = lambda x, y, ww, txt: {"x": x, "y": y, "w": ww, "h": 1, "tipo": "texto", "quien": "Narración", "texto": txt}
    return {
        "nombre": "Baños", "w": w, "h": h, "suelo": suelo, "deco": deco, "sobre": sobre, "anclas": anclas,
        "inicio": {"x": 3, "y": 4, "dir": 3},
        "puertas": [{"x": 3, "y": 5, "w": 2, "h": 1, "a": "escuela_ala", "tx": 14, "ty": 2, "dir": 0}],
        "eventos": [
            T(1, 2, 3, ["Te ves en el espejo. Tienes ojeras.", "Te echas agua en la cara. Por un segundo no piensas en nada."]),
            T(5, 3, 3, ["Un cubículo. En la puerta alguien escribió «ánimo». Alguien más le dibujó una carita."]),
        ],
        "npcs": [],
    }


def mapa_afuera_casa():
    # Frente de la casa: fachada con la puerta, un jardincito con arbustos y macetas, la reja con su portón y la banqueta.
    # La banqueta sigue a la derecha hacia el camino; a la izquierda la cierra un seto.
    w, h = 12, 8
    suelo, deco, sobre = vacio(w, h, 19), vacio(w, h), vacio(w, h)
    rect(suelo, 1, 0, 10, 0, 4)            # techo
    rect(suelo, 1, 1, 10, 1, 50)           # fachada (dos filas de muro)
    rect(suelo, 1, 2, 10, 2, 3)
    suelo[2][5] = 52                       # puerta (abierta) de la casa
    suelo[3][5] = 27                       # tapete
    rect(suelo, 5, 4, 5, 4, 20)            # caminito al portón
    deco[3][3] = 17                        # macetas junto a la puerta
    deco[3][7] = 17
    for x in (1, 2, 9, 10):
        deco[3][x] = 21                    # arbustos pegados a la fachada
    deco[3][0] = 38                        # árbol al lado de la casa
    sobre[2][0] = 39
    rect(deco, 0, 5, w - 1, 5, 22)         # reja
    deco[5][5] = 0                         # portón
    rect(suelo, 0, 5, w - 1, 7, 20)        # banqueta
    suelo[5][5] = 20
    rect(deco, 0, 6, 0, 7, 21)             # seto que cierra la banqueta a la izquierda
    deco[7][9] = 23                        # farola en la orilla de la banqueta
    sobre[6][9] = 24
    anclas = {"puerta_casa": [5, 3], "banqueta": [6, 6], "jardin": [7, 4]}
    return {
        "nombre": "Afuera de tu casa", "w": w, "h": h, "suelo": suelo, "deco": deco, "sobre": sobre, "anclas": anclas,
        "inicio": {"x": 5, "y": 3, "dir": 0},
        "puertas": [
            {"x": 5, "y": 2, "w": 1, "h": 1, "a": "casa", "tx": 4, "ty": 11, "dir": 3},
            {"x": 11, "y": 6, "w": 1, "h": 2, "a": "camino", "tx": 1, "ty": 5, "dir": 2},
        ],
        "eventos": [
            {"x": 2, "y": 2, "w": 2, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Tu casa. Desde afuera se ve igual que todas las de la cuadra.", "Nadie que pase sabría nada."]},
            {"x": 7, "y": 3, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Las macetas de tu mamá. Alguien las riega todas las mañanas, aunque nadie diga nada."]},
            {"x": 3, "y": 4, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["El perro duerme hecho bolita. Abre un ojo, te ve, mueve la cola dos veces y lo vuelve a cerrar."]},
            {"x": 8, "y": 4, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Tu bici. Hace meses que no la usas. Tiene la llanta de atrás medio baja."]},
            {"x": 9, "y": 7, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["El poste tiene pegados anuncios viejos: clases de inglés, un perrito perdido, «se renta cuarto»."]},
        ],
        "npcs": [],
    }


def mapa_afuera_escuela():
    # Frente de la escuela: fachada alta (la pinta tools/decorado.py encima: letrero, ventanas y portón), explanada,
    # malla con su portón, banqueta y calle.
    w, h = 14, 10
    suelo, deco, sobre = vacio(w, h, 20), vacio(w, h), vacio(w, h)
    rect(suelo, 0, 0, w - 1, 1, 51)        # fachada (4 filas)
    rect(suelo, 0, 2, w - 1, 3, 30)
    suelo[3][6] = 52                       # portón (abierto)
    suelo[3][7] = 52
    rect(suelo, 0, 4, w - 1, 4, 36)        # explanada
    rect(deco, 0, 5, w - 1, 5, 47)         # malla
    deco[5][6] = 0                         # hueco del portón de la malla
    deco[5][7] = 0
    rect(suelo, 6, 5, 7, 5, 36)
    deco[4][1] = 38                        # árboles en la explanada
    sobre[3][1] = 39
    deco[4][12] = 38
    sobre[3][12] = 39
    deco[7][3] = 23                        # farola en la orilla, junto a la calle
    sobre[6][3] = 24
    rect(suelo, 0, 8, w - 1, 8, 25)        # calle
    rect(suelo, 0, 9, w - 1, 9, 26)
    rect(deco, w - 1, 6, w - 1, 7, 21)     # seto: la banqueta termina aquí
    anclas = {"escuela_puerta": [6, 4], "afuera": [7, 6]}
    return {
        "nombre": "Entrada de la escuela", "w": w, "h": h, "suelo": suelo, "deco": deco, "sobre": sobre, "anclas": anclas,
        "inicio": {"x": 2, "y": 6, "dir": 2},
        "puertas": [
            {"x": 6, "y": 3, "w": 2, "h": 1, "a": "escuela", "tx": 9, "ty": 14, "dir": 3},
            {"x": 0, "y": 6, "w": 1, "h": 2, "a": "camino", "tx": 44, "ty": 6, "dir": 1},
        ],
        "eventos": [
            {"x": 2, "y": 3, "w": 2, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["«Escuela Secundaria Técnica 42». A la placa ya se le cayó un tornillo y cuelga de lado."]},
            {"x": 10, "y": 3, "w": 2, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Horario de entrada: 7:00. Cierre de puerta: 7:10. Alguien escribió abajo «no aplica para la maestra»."]},
            {"x": 3, "y": 7, "w": 1, "h": 1, "tipo": "texto", "quien": "Narración", "texto": ["Alguien dejó un chicle pegado en el poste. Ya es parte del poste."]},
        ],
        "npcs": [],
    }


# ------------------------------------------------------------------ salas
# Los cuatro lugares de arriba son el «boceto» (se dibujan con tiles). El juego los usa recortados en SALAS, como en Undertale:
# cada sala es su propio espacio con su propio tamaño; entre salas hay puertas con fundido y cada una se carga al entrar.
# (id, lugar, nombre, boceto, (x0, y0, x1, y1) en tiles del boceto, inclusivo)
SALAS = [
    ("casa_cuarto", "casa", "Tu cuarto", "casa", (0, 0, 7, 6)),
    ("casa_cocina", "casa", "Cocina y sala", "casa", (10, 0, 19, 6)),
    ("casa_pasillo", "casa", "Pasillo de la casa", "casa", (0, 8, 8, 12)),
    ("camino", "camino", "Camino", "camino", (0, 0, 45, 13)),
    ("escuela_salon", "escuela", "Salón", "escuela", (0, 0, 11, 8)),
    ("escuela_oficina", "escuela", "Orientación", "escuela", (12, 0, 19, 6)),
    ("escuela_pasillo", "escuela", "Pasillo y entrada", "escuela", (0, 10, 17, 15)),
    ("patio", "patio", "Patio", "patio", (0, 0, 19, 11)),
    ("escuela_ala", "escuela", "Pasillo de salones", "escuela_ala", (0, 0, 19, 5)),
    ("escuela_banos", "escuela", "Baños", "escuela_banos", (0, 0, 7, 5)),
    ("casa_afuera", "camino", "Afuera de tu casa", "afuera_casa", (0, 0, 11, 7)),
    ("escuela_afuera", "camino", "Entrada de la escuela", "afuera_escuela", (0, 0, 13, 9)),
]
# puertas entre salas del mismo lugar: (sala de origen, rect de la puerta, sala de destino, tile de llegada, dirección). Coordenadas del boceto.
UNIONES = [
    ("casa_cuarto", (1, 6, 1, 1), "casa_pasillo", (1, 10), 0), ("casa_pasillo", (1, 9, 1, 1), "casa_cuarto", (1, 5), 3),
    ("casa_cocina", (13, 6, 2, 1), "casa_pasillo", (7, 10), 0), ("casa_pasillo", (7, 8, 2, 1), "casa_cocina", (13, 5), 3),
    ("escuela_salon", (6, 8, 2, 1), "escuela_pasillo", (6, 12), 0), ("escuela_pasillo", (6, 10, 2, 1), "escuela_salon", (6, 7), 3),
    ("escuela_oficina", (14, 6, 2, 1), "escuela_pasillo", (14, 12), 0), ("escuela_pasillo", (14, 10, 2, 1), "escuela_oficina", (14, 5), 3),
]
# sala -> inicio (tile del boceto)
INICIOS = {"casa_cuarto": (3, 5, 0)}


def cortar(L, r):
    x0, y0, x1, y1 = r
    return [list(fila[x0:x1 + 1]) for fila in L[y0:y1 + 1]]


def construir_salas(fuentes):
    rect_de = {sid: r for sid, _, _, _, r in SALAS}
    lugar_de = {sid: (lugar, bo) for sid, lugar, _, bo, _ in SALAS}

    def ubicar(boceto, tx, ty, preferida=None):
        for sid, lugar, _, bo, (x0, y0, x1, y1) in SALAS:
            if bo == boceto and x0 <= tx <= x1 and y0 <= ty <= y1 and (preferida is None or sid == preferida):
                return sid, tx - x0, ty - y0
        raise ValueError("sin sala para %s %s,%s" % (boceto, tx, ty))

    salas = {}
    for sid, lugar, nombre, bo, r in SALAS:
        f = fuentes[bo]; x0, y0, x1, y1 = r
        def dentro(x, y, w=1, h=1):
            return x0 <= x and x + w - 1 <= x1 and y0 <= y and y + h - 1 <= y1
        puertas = []
        for p in f["puertas"]:
            if dentro(p["x"], p["y"], p["w"], p["h"]):
                sd, tx, ty = ubicar(p["a"], p["tx"], p["ty"])
                puertas.append(dict(p, x=p["x"] - x0, y=p["y"] - y0, a=sd, tx=tx, ty=ty))
        for so, (px, py, pw, ph), sd, (tx, ty), d in UNIONES:
            if so == sid:
                _, ltx, lty = ubicar(lugar_de[sd][1], tx, ty, sd)
                puertas.append({"x": px - x0, "y": py - y0, "w": pw, "h": ph, "a": sd, "tx": ltx, "ty": lty, "dir": d})
        ini = INICIOS.get(sid)
        inicio = {"x": ini[0] - x0, "y": ini[1] - y0, "dir": ini[2]} if ini else None
        if inicio is None and dentro(f["inicio"]["x"], f["inicio"]["y"]):
            inicio = {"x": f["inicio"]["x"] - x0, "y": f["inicio"]["y"] - y0, "dir": f["inicio"]["dir"]}
        if inicio is None:  # sin inicio propio: la primera puerta
            inicio = {"x": puertas[0]["x"], "y": puertas[0]["y"] - 1 if puertas[0]["y"] else 1, "dir": 0}
        salas[sid] = {
            "nombre": nombre, "lugar": lugar, "w": x1 - x0 + 1, "h": y1 - y0 + 1,
            "suelo": cortar(f["suelo"], r), "deco": cortar(f["deco"], r), "sobre": cortar(f["sobre"], r),
            "anclas": {k: [v[0] - x0, v[1] - y0] for k, v in f["anclas"].items() if dentro(v[0], v[1])},
            "inicio": inicio, "puertas": puertas,
            "eventos": [dict(e, x=e["x"] - x0, y=e["y"] - y0) for e in f["eventos"] if dentro(e["x"], e["y"], e["w"], e["h"])],
            "npcs": [],
        }
    return salas


FUENTES = lambda: {"casa": mapa_casa(), "camino": mapa_camino(), "escuela": mapa_escuela(), "patio": mapa_patio(),
                   "afuera_casa": mapa_afuera_casa(), "afuera_escuela": mapa_afuera_escuela(),
                   "escuela_ala": mapa_escuela_ala(), "escuela_banos": mapa_escuela_banos()}


def solo_mapas():
    """Regenera solo js/ysd/mapas.js (salas, puertas, anclas), sin tocar ninguna imagen: conserva sólidos, espejos y ventanas de la hoja actual."""
    ruta = os.path.join(RAIZ, "js", "ysd", "mapas.js")
    s = open(ruta, encoding="utf-8").read()
    meta = json.loads(s[s.index("{"):s.rindex("}") + 1])
    meta["mapas"] = construir_salas(FUENTES())
    lugares = {}
    for sid, lugar, *_ in SALAS:
        lugares.setdefault(lugar, []).append(sid)
    meta["lugares"] = lugares
    meta["desplazar"] = {str(k): v for k, v in DESPLAZAR.items()}
    with open(ruta, "w", encoding="utf-8") as f:
        f.write("// Generado por tools/ysd_arte.py. No editar a mano.\nwindow.YSD_DATOS = " + json.dumps(meta, ensure_ascii=False) + ";\n")
    print("salas:", ", ".join(meta["mapas"]))


def main():
    if "--solo-mapas" in sys.argv:
        return solo_mapas()
    os.makedirs(SAL, exist_ok=True)
    os.makedirs(os.path.join(RAIZ, "js", "ysd"), exist_ok=True)
    preparar_tileset()
    hoja_mc()
    hoja_walk("iker", 12, 28, 30)
    for nombre, (ropa, pelo, pant, falda) in NPCS.items():
        hoja_2f(nombre, ropa, pelo, pant, falda)
    for quien, ((ropa, pelo), exprs) in RETRATOS.items():
        for e in exprs:
            retrato(quien, e, ropa, pelo)
    objetos()
    contemplativas()
    fuentes = FUENTES()
    datos = construir_salas(fuentes)
    lugares = {}
    for sid, lugar, *_ in SALAS:
        lugares.setdefault(lugar, []).append(sid)
    meta = {"solidos": sorted(SOLIDOS), "mapas": datos, "lugares": lugares, "espejo": ESPEJO, "ventanas": VENTANAS, "desplazar": DESPLAZAR}
    filas = ["# Tiles de «¿Y si se descubre todo?»", "", "Generado por `tools/ysd_arte.py`. Hoja `assets/ysd/ysd_tiles.png`: 8 columnas, id = columna + 8 × fila (el 0 queda vacío).", "",
             "| id | nombre | sólido | espejo 2x2 | cristal vacío |", "|---|---|---|---|---|"]
    for i in sorted(IDS):
        filas.append("| %d | %s | %s | %s | %s |" % (i, IDS[i][0], "sí" if i in SOLIDOS else "", "sí" if i in ESPEJO else "", "sí" if i in VENTANAS else ""))
    open(os.path.join(RAIZ, "docs", "tiles-ysd.md"), "w", encoding="utf-8").write("\n".join(filas) + "\n")
    with open(os.path.join(RAIZ, "js", "ysd", "mapas.js"), "w", encoding="utf-8") as f:
        f.write("// Generado por tools/ysd_arte.py. No editar a mano.\nwindow.YSD_DATOS = " + json.dumps(meta, ensure_ascii=False) + ";\n")


if __name__ == "__main__":
    main()
