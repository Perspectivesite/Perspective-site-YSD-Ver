"""Genera las capas de las escenas contemplativas (ventana, banca, trayecto) en pixel art, por código.

Cada escena tiene 3 capas encima del cielo pintado:
  lejos  = siluetas lejanas (volcanes, ciudad al fondo), muy brumosas
  medio  = formas con color base y detalle (casas, escuela, calle)
  cerca  = el marco: ventana del cuarto, ventana del camión o la banca del patio
y cada capa sale en varias luces: mañana, tarde, noche, nublado y lluvia (archivos _<hora> y _<hora>_<clima>).

  python3 tools/fondos_contemplativos.py            -> escribe assets/ysd/ysd_cont_<escena>_<capa>_<hora>[_<clima>].png
  python3 tools/fondos_contemplativos.py --vista    -> además, previews con el cielo en ../fondos_preview/

Se dibuja a 320x180 y se escala x2 (vecino más cercano) a 640x360.
"""
import os
import random
import sys
from PIL import Image, ImageDraw

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SAL = os.path.join(RAIZ, "assets", "ysd")
W, H = 320, 180

# ---------------------------------------------------------------- luz
# mult: color de la luz; bruma: color del aire (se mezcla más cuanto más lejos); borde: luz de canto (lado: +1 derecha, -1 izquierda)
LUZ = {
    "manana":  dict(mult=(1.04, 0.97, 0.88), bruma=(246, 210, 160), borde=(255, 228, 160), lado=1, noche=False, sat=1.0),
    "tarde":   dict(mult=(0.95, 0.72, 0.74), bruma=(222, 120, 118), borde=(255, 168, 92), lado=-1, noche=False, sat=1.0),
    "noche":   dict(mult=(0.26, 0.29, 0.46), bruma=(26, 32, 66), borde=None, lado=1, noche=True, sat=0.8),
    "nublado": dict(mult=(0.82, 0.84, 0.88), bruma=(176, 182, 192), borde=None, lado=1, noche=False, sat=0.6),
    "lluvia":  dict(mult=(0.66, 0.70, 0.78), bruma=(132, 142, 158), borde=None, lado=1, noche=False, sat=0.45),
    "lluvia_noche": dict(mult=(0.22, 0.25, 0.36), bruma=(30, 36, 52), borde=None, lado=1, noche=True, sat=0.5),
    "nublado_noche": dict(mult=(0.24, 0.27, 0.40), bruma=(32, 38, 62), borde=None, lado=1, noche=True, sat=0.6),
}
# interior (marco de la ventana del cuarto o del camión): a contraluz de día; de noche, la lámpara del cuarto o la luz del camión
INTERIOR = {
    "ventana": {"manana": (0.80, 0.76, 0.72), "tarde": (0.78, 0.66, 0.64), "noche": (0.92, 0.78, 0.60), "nublado": (0.70, 0.71, 0.74),
                "lluvia": (0.62, 0.64, 0.68), "lluvia_noche": (0.86, 0.73, 0.57), "nublado_noche": (0.88, 0.75, 0.58)},
    "trayecto": {"manana": (0.78, 0.76, 0.74), "tarde": (0.74, 0.64, 0.64), "noche": (0.66, 0.78, 0.74), "nublado": (0.68, 0.70, 0.73),
                 "lluvia": (0.60, 0.63, 0.67), "lluvia_noche": (0.60, 0.72, 0.70), "nublado_noche": (0.62, 0.74, 0.72)},
}


def clamp(v):
    return max(0, min(255, int(round(v))))


class Pintor:
    """Lienzo con la luz de una hora. prof: 0 cerca .. 1 lejos (cuánta bruma)."""

    def __init__(self, luz, prof=0.0, mult=None, envolver=False, animados=False):
        # animados=True: las copas de los árboles (y ramas) van a dos capas aparte, cuadro A y B, que el juego alterna (viento)
        self.anim = [Pintor(luz, prof, mult, envolver), Pintor(luz, prof, mult, envolver)] if animados else None
        self.L = LUZ[luz]
        self.prof = prof
        self.mult = mult or self.L["mult"]
        self.im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
        self.envolver = envolver

    def c(self, rgb, a=255, extra=0.0, luz=True):
        r, g, b = rgb
        s = self.L["sat"]
        if s < 1:
            m = (r + g + b) / 3
            r, g, b = m + (r - m) * s, m + (g - m) * s, m + (b - m) * s
        if luz:
            r, g, b = r * self.mult[0], g * self.mult[1], b * self.mult[2]
        k = min(1, self.prof + extra)
        br = self.L["bruma"]
        r, g, b = r + (br[0] - r) * k, g + (br[1] - g) * k, b + (br[2] - b) * k
        return (clamp(r), clamp(g), clamp(b), a)

    def luzpropia(self, rgb, a=255):          # ventanas encendidas, focos: no les afecta la luz ni la bruma (casi)
        r, g, b = rgb
        br = self.L["bruma"]
        k = self.prof * 0.35
        return (clamp(r + (br[0] - r) * k), clamp(g + (br[1] - g) * k), clamp(b + (br[2] - b) * k), a)

    def rect(self, x0, y0, x1, y1, col):
        if x1 < x0 or y1 < y0:
            return
        xs = [0, -W, W] if self.envolver else [0]
        for o in xs:
            self.d.rectangle([x0 + o, y0, x1 + o, y1], fill=col)

    def px(self, x, y, col):
        self.rect(x, y, x, y, col)

    def elipse(self, x0, y0, x1, y1, col):
        xs = [0, -W, W] if self.envolver else [0]
        for o in xs:
            self.d.ellipse([x0 + o, y0, x1 + o, y1], fill=col)

    def poli(self, pts, col):
        xs = [0, -W, W] if self.envolver else [0]
        for o in xs:
            self.d.polygon([(x + o, y) for x, y in pts], fill=col)

    def linea(self, pts, col, w=1):
        xs = [0, -W, W] if self.envolver else [0]
        for o in xs:
            self.d.line([(x + o, y) for x, y in pts], fill=col, width=w)

    def velo(self, x0, y0, x1, y1, col):
        """Rectángulo semitransparente que SÍ se mezcla con lo de abajo."""
        capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(capa).rectangle([x0, y0, x1, y1], fill=col)
        self.im.alpha_composite(capa)

    def borde(self):
        return self.L["borde"]

    def guardar(self, ruta):
        self.im.resize((W * 2, H * 2), Image.NEAREST).save(ruta, optimize=True)


def oscuro(rgb, k):
    return tuple(int(v * k) for v in rgb)


def claro(rgb, k):
    return tuple(min(255, int(v + (255 - v) * k)) for v in rgb)


# ---------------------------------------------------------------- piezas comunes
def volcanes(p, x, base, escala=1.0):
    """Popocatépetl e Iztaccíhuatl, a lo lejos. Silueta + nieve."""
    cuerpo = p.c((92, 100, 132))
    nieve = p.c((236, 240, 248)) if not p.L["noche"] else p.c((150, 160, 200))
    s = escala
    # Iztaccíhuatl: la mujer dormida (cresta larga)
    izt = [(x, base), (x + 18 * s, base - 16 * s), (x + 30 * s, base - 22 * s), (x + 42 * s, base - 19 * s), (x + 55 * s, base - 25 * s),
           (x + 70 * s, base - 20 * s), (x + 84 * s, base - 12 * s), (x + 100 * s, base)]
    p.poli(izt, cuerpo)
    p.poli([(x + 25 * s, base - 19 * s), (x + 30 * s, base - 22 * s), (x + 42 * s, base - 19 * s), (x + 55 * s, base - 25 * s),
            (x + 66 * s, base - 21 * s), (x + 55 * s, base - 21 * s), (x + 44 * s, base - 16 * s), (x + 32 * s, base - 19 * s)], nieve)
    # Popocatépetl: cono
    cx = x + 128 * s
    p.poli([(cx - 44 * s, base), (cx - 7 * s, base - 40 * s), (cx + 7 * s, base - 40 * s), (cx + 46 * s, base)], cuerpo)
    p.poli([(cx - 15 * s, base - 28 * s), (cx - 7 * s, base - 40 * s), (cx + 7 * s, base - 40 * s), (cx + 16 * s, base - 28 * s),
            (cx + 8 * s, base - 31 * s), (cx + 1 * s, base - 27 * s), (cx - 6 * s, base - 31 * s)], nieve)
    if p.L["borde"]:
        b = p.c(p.L["borde"], extra=-0.2)
        lado = p.L["lado"]
        if lado > 0:
            p.linea([(cx + 7 * s, base - 40 * s), (cx + 46 * s, base)], b)
        else:
            p.linea([(cx - 7 * s, base - 40 * s), (cx - 44 * s, base)], b)


def ciudad_lejana(p, rnd, top, base, densidad=1.0):
    """Edificios al fondo: una sola tinta con bruma; de noche, puntitos de luz."""
    x = 0
    col = p.c((104, 112, 140))
    luzc = p.luzpropia((255, 214, 120))
    while x < W:
        w = rnd.randint(6, 16)
        h = rnd.randint(4, int((base - top)))
        p.rect(x, base - h, x + w - 1, base, col)
        if rnd.random() < 0.15:          # antena
            p.rect(x + w // 2, base - h - 4, x + w // 2, base - h, col)
        if p.L["noche"]:
            for _ in range(int(w * h / 18 * densidad)):
                if rnd.random() < 0.5:
                    p.px(x + rnd.randint(1, max(1, w - 2)), base - rnd.randint(1, max(1, h - 1)), luzc)
        x += w + rnd.randint(0, 2)


def tinaco(p, x, y, sombra_lado=1):
    """Tinaco negro en la azotea (6x7)."""
    cuerpo = p.c((40, 40, 46))
    p.rect(x, y + 1, x + 5, y + 6, cuerpo)
    p.rect(x + 1, y, x + 4, y, cuerpo)
    tapa = p.c((78, 78, 88))
    p.rect(x + 1, y + 1, x + 4, y + 1, tapa)
    for k in (3, 5):
        p.rect(x, y + k, x + 5, y + k, p.c((28, 28, 32)))
    b = p.borde()
    if b:
        xx = x + 5 if sombra_lado > 0 else x
        p.rect(xx, y + 1, xx, y + 6, p.c(oscuro(b, 0.6)))
    p.rect(x + 1, y + 7, x + 4, y + 7, p.c((70, 70, 70)))       # base


def antena(p, x, y, h=9):
    c = p.c((60, 60, 70))
    p.rect(x, y - h, x, y, c)
    p.rect(x - 3, y - h + 2, x + 3, y - h + 2, c)
    p.rect(x - 2, y - h + 4, x + 2, y - h + 4, c)


def arbol(p, cx, base, r=10, tono=(64, 112, 56)):
    """Árbol de 3 tonos: sombra, base, luz. Si el lienzo tiene capas animadas, la copa va ahí en dos cuadros (el B mecido 1 px)."""
    tronco = p.c((86, 60, 40))
    p.rect(cx - 1, base - r, cx + 1, base, tronco)
    destinos = [(p.anim[0], 0), (p.anim[1], 1)] if p.anim else [(p, 0)]
    for q, f in destinos:
        _copa(q, cx + f, base, r, tono, f)


def _copa(p, cx, base, r, tono, f):
    base_c, sombra_c, luz_c = p.c(tono), p.c(oscuro(tono, 0.7)), p.c(claro(tono, 0.25))
    p.elipse(cx - r, base - 2 * r - 4, cx + r, base - 4, sombra_c)
    p.elipse(cx - r + 1, base - 2 * r - 5 + f, cx + r - 2, base - 7, base_c)
    lado = p.L["lado"]
    hx = cx + (r // 3) * lado - f
    p.elipse(hx - r // 2, base - 2 * r - 4 + f, hx + r // 2, base - r - 4, luz_c)
    rr = random.Random(cx * 7 + base)
    for _ in range(r):                                     # hojitas sueltas en el borde (cambian de lugar entre cuadros)
        a = rr.random() * 6.28
        import math
        x = int(cx + math.cos(a) * (r - 1)) + (f if math.cos(a) > 0 else 0)
        y = int(base - r - 4 + math.sin(a) * (r - 1))
        p.px(x, y, luz_c if rr.random() < 0.5 else sombra_c)
    if p.borde():
        b = p.c(p.borde(), extra=0.1)
        for k in range(5):
            p.px(cx + lado * (r - 2) - lado * k, base - 2 * r + k - 1 + f, b)


def ropa_tendida(p, x0, x1, y, rnd):
    p.linea([(x0, y), (x1, y + 1)], p.c((200, 200, 200)))
    colores = [(196, 70, 70), (70, 120, 190), (230, 200, 80), (240, 240, 235), (90, 160, 110)]
    x = x0 + 2
    while x < x1 - 4:
        w = rnd.randint(3, 5)
        p.rect(x, y + 1, x + w - 1, y + rnd.randint(4, 6), p.c(rnd.choice(colores)))
        x += w + rnd.randint(2, 4)


def cables(p, puntos, y_extra=5):
    c = p.c((34, 34, 40))
    for (x0, y0), (x1, y1) in zip(puntos, puntos[1:]):
        pts = []
        for i in range(21):
            t = i / 20
            pts.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + y_extra * 4 * t * (1 - t)))
        p.linea(pts, c)


def poste_luz(p, x, top, base, foco=False):
    c = p.c((90, 88, 84))
    p.rect(x, top, x + 1, base, c)
    p.rect(x - 4, top + 3, x + 5, top + 3, c)
    if foco:
        p.rect(x + 2, top, x + 6, top + 1, c)
        if p.L["noche"]:
            p.rect(x + 4, top + 2, x + 6, top + 2, p.luzpropia((255, 220, 150)))


# ---------------------------------------------------------------- fachadas (calle y barrio)
FACHADAS = [(196, 112, 78), (216, 168, 72), (84, 152, 146), (214, 140, 160), (230, 218, 190), (96, 128, 180), (170, 190, 120), (224, 190, 150)]


def fachada(p, rnd, x, w, h, suelo, frente=True, techo_visible=0):
    """Casa o local mexicano: muro con color, cornisa, ventanas con herrería, puerta o cortina, tinaco."""
    base = rnd.choice(FACHADAS)
    top = suelo - h
    muro, sombra, luzc = p.c(base), p.c(oscuro(base, 0.72)), p.c(claro(base, 0.22))
    p.rect(x, top, x + w - 1, suelo, muro)
    if techo_visible:
        p.rect(x, top - techo_visible, x + w - 1, top - 1, p.c((150, 146, 140)))       # azotea vista desde arriba
        p.rect(x, top - techo_visible, x + w - 1, top - techo_visible, p.c((120, 116, 110)))
    # lado en sombra y cornisa
    lado = p.L["lado"]
    if lado > 0:
        p.rect(x, top, x + 1, suelo, sombra)
    else:
        p.rect(x + w - 2, top, x + w - 1, suelo, sombra)
    p.rect(x, top, x + w - 1, top + 1, luzc)
    p.rect(x, top + 2, x + w - 1, top + 2, sombra)
    if p.borde():
        p.rect(x, top, x + w - 1, top, p.c(p.borde(), extra=0.05))
    # pisos
    pisos = max(1, (h - 4) // 16)
    for k in range(pisos):
        fy = suelo - 16 * (k + 1) + 3
        es_planta_baja = k == 0
        if es_planta_baja and frente:
            if rnd.random() < 0.55:      # local con cortina metálica
                cx0, cx1 = x + 3, x + w - 4
                cortina = p.c((150, 152, 156))
                p.rect(cx0, fy + 1, cx1, suelo - 1, cortina)
                for yy in range(fy + 2, suelo - 1, 2):
                    p.rect(cx0, yy, cx1, yy, p.c((120, 122, 128)))
                if rnd.random() < 0.6:   # toldo a rayas
                    t1, t2 = rnd.choice([((200, 60, 60), (240, 236, 226)), ((40, 120, 80), (240, 236, 226)), ((60, 90, 170), (240, 236, 226))])
                    for xx in range(cx0 - 1, cx1 + 2):
                        p.rect(xx, fy - 2, xx, fy, p.c(t1 if (xx // 3) % 2 else t2))
                if p.L["noche"] and rnd.random() < 0.5:
                    p.rect(cx0, fy + 1, cx1, fy + 4, p.luzpropia((255, 230, 170)))
                continue
            # puerta
            dx = x + rnd.randint(3, max(3, w - 10))
            p.rect(dx, fy + 2, dx + 5, suelo - 1, p.c((92, 58, 40)))
            p.rect(dx + 4, fy + 8, dx + 4, fy + 8, p.c((220, 190, 90)))
        # ventanas
        n = max(1, (w - 4) // 11)
        paso = (w - 4) / n
        for i in range(n):
            vx = int(x + 3 + i * paso + (paso - 7) / 2)
            if es_planta_baja and frente and vx < x + 10:
                continue
            encendida = p.L["noche"] and rnd.random() < 0.55
            vidrio = p.luzpropia((255, 206, 120)) if encendida else p.c((60, 74, 96))
            p.rect(vx, fy + 2, vx + 6, fy + 9, vidrio)
            if not encendida:
                p.rect(vx + 1, fy + 2, vx + 2, fy + 4, p.c((120, 140, 170)))    # reflejo
            p.rect(vx, fy + 2, vx + 6, fy + 2, sombra)
            p.rect(vx - 1, fy + 10, vx + 7, fy + 10, luzc)                        # alféizar
            p.rect(vx + 3, fy + 2, vx + 3, fy + 9, p.c((40, 40, 44)))             # herrería
            if rnd.random() < 0.25 and not encendida:                            # maceta
                p.rect(vx + 1, fy + 8, vx + 2, fy + 9, p.c((80, 140, 70)))
    if rnd.random() < 0.6:
        tinaco(p, x + rnd.randint(2, max(2, w - 8)), top - 8, lado)
    if rnd.random() < 0.35:
        antena(p, x + rnd.randint(2, max(2, w - 3)), top - 1)
    return top


# ---------------------------------------------------------------- escenas
def trayecto(luz, capa):
    rnd = random.Random(7)
    if capa == "lejos":
        p = Pintor(luz, prof=0.62, envolver=True)
        volcanes(p, 150, 92, 1.0)
        ciudad_lejana(p, random.Random(3), 70, 96)
        p.rect(0, 96, W - 1, H - 1, p.c((96, 104, 130)))
        return p
    if capa == "medio":
        p = Pintor(luz, prof=0.12, envolver=True, animados=True)
        suelo = 118
        x = 0
        tops = []
        while x < W - 20:
            w = rnd.randint(30, 56)
            if x + w > W:
                w = W - x
            h = rnd.choice([34, 36, 50, 52, 66])
            t = fachada(p, rnd, x, w, h, suelo)
            tops.append((x, w, t))
            x += w
            if rnd.random() < 0.25 and x < W - 30:       # árbol entre casas
                arbol(p, x + 6, suelo, r=9)
        # banqueta, guarnición y calle
        p.rect(0, suelo + 1, W - 1, suelo + 9, p.c((170, 166, 158)))
        for xx in range(0, W, 12):
            p.rect(xx, suelo + 1, xx, suelo + 9, p.c((140, 136, 130)))
        p.rect(0, suelo + 10, W - 1, suelo + 11, p.c((200, 196, 186)))
        p.rect(0, suelo + 12, W - 1, H - 1, p.c((56, 58, 66)))
        for xx in range(0, W, 40):
            p.rect(xx + 6, H - 6, xx + 20, H - 5, p.c((210, 180, 70)))
        # postes y cables
        postes = [(10, 40), (120, 40), (230, 40), (330, 40)]
        for px_, top in postes[:-1]:
            poste_luz(p, px_, top, suelo + 4, foco=True)
        cables(p, [(px_ - 4, top + 3) for px_, top in postes], 6)
        cables(p, [(px_ + 5, top + 3) for px_, top in postes], 8)
        if p.L["noche"]:     # charcos de luz de los postes
            for px_, _ in postes[:-1]:
                for k in range(6):
                    p.velo(px_ - 8 + k, suelo + 2 + k, px_ + 10 - k, suelo + 2 + k, p.luzpropia((255, 214, 140), 40))
        return p
    # cerca: interior del camión
    p = Pintor(luz, mult=INTERIOR["trayecto"][luz])
    marco, marco_s, marco_l = (66, 72, 84), (44, 48, 58), (104, 110, 124)
    p.rect(0, 0, W - 1, H - 1, p.c(marco))
    p.d.rectangle([14, 20, 154, 124], fill=(0, 0, 0, 0))
    p.d.rectangle([166, 20, 306, 124], fill=(0, 0, 0, 0))
    for x0, x1 in ((14, 154), (166, 306)):
        p.rect(x0 - 2, 18, x1 + 2, 19, p.c(marco_s))                 # goma
        p.rect(x0 - 2, 125, x1 + 2, 127, p.c((30, 30, 34)))
        p.rect(x0 - 2, 18, x0 - 1, 127, p.c(marco_s))
        p.rect(x1 + 1, 18, x1 + 2, 127, p.c(marco_s))
        p.rect(x0 + 2, 21, x1 - 2, 21, p.c(marco_l, 120))          # reflejo arriba del vidrio
        for k in range(18):                                          # reflejo diagonal
            p.px(x0 + 24 + k, 108 - k * 4 // 3, p.c((255, 255, 255), 30))
            p.px(x0 + 27 + k, 108 - k * 4 // 3, p.c((255, 255, 255), 22))
        p.rect(x0, 46, x1, 48, p.c(marco_s))                          # ventanita corrediza de arriba
        p.rect(x0, 46, x1, 46, p.c(marco_l))
        p.rect((x0 + x1) // 2 - 1, 20, (x0 + x1) // 2 + 1, 46, p.c(marco_s))
    # techo con agarraderas
    p.rect(0, 0, W - 1, 8, p.c((180, 184, 190)))
    p.rect(0, 9, W - 1, 10, p.c((120, 124, 132)))
    for gx in (60, 120, 200, 260):
        p.linea([(gx, 10), (gx, 16)], p.c((40, 40, 44)))
        p.elipse(gx - 3, 15, gx + 3, 21, p.c((40, 40, 44)))
        p.elipse(gx - 2, 16, gx + 2, 20, (0, 0, 0, 0))
    if p.L["noche"]:
        p.rect(30, 3, 290, 5, p.luzpropia((230, 255, 240)))       # lámpara fluorescente
    # tubo amarillo y asientos
    p.rect(W - 16, 0, W - 13, H - 1, p.c((222, 180, 52)))
    p.rect(W - 16, 0, W - 16, H - 1, p.c((250, 220, 120)))
    asiento, asiento_s, asiento_l = (52, 82, 150), (34, 56, 108), (86, 118, 190)
    for sx in (20, 168):
        p.rect(sx, 142, sx + 120, H - 1, p.c(asiento))
        p.rect(sx, 142, sx + 120, 144, p.c(asiento_l))
        p.rect(sx + 118, 142, sx + 120, H - 1, p.c(asiento_s))
        for k in range(sx + 6, sx + 116, 10):                       # tela con dibujo
            p.rect(k, 150, k + 3, 151, p.c((180, 70, 70)))
            p.rect(k + 5, 160, k + 8, 161, p.c((230, 200, 80)))
        p.rect(sx + 4, 139, sx + 116, 141, p.c((200, 200, 205)))   # agarradera del asiento
    p.rect(0, 128, W - 1, 131, p.c(marco_l))
    return p


def ventana(luz, capa):
    rnd = random.Random(11)
    if capa == "lejos":
        p = Pintor(luz, prof=0.6, envolver=True)
        volcanes(p, 20, 122, 1.25)
        ciudad_lejana(p, random.Random(5), 104, 128, 0.7)
        p.rect(0, 128, W - 1, H - 1, p.c((100, 106, 128)))
        return p
    if capa == "medio":
        p = Pintor(luz, prof=0.14, envolver=True, animados=True)
        # cúpula de la iglesia del barrio
        cx = 236
        p.rect(cx - 10, 96, cx + 10, 130, p.c((214, 196, 166)))
        p.elipse(cx - 9, 84, cx + 9, 104, p.c((200, 120, 70)))
        p.elipse(cx - 6, 86, cx + 2, 98, p.c(claro((200, 120, 70), 0.25)))
        p.rect(cx, 76, cx, 84, p.c((60, 60, 60)))
        p.rect(cx - 2, 78, cx + 2, 78, p.c((60, 60, 60)))
        # casas vistas desde un segundo piso: azoteas y fachadas
        x, y = -6, 0
        filas = [(130, 26, 1.0), (152, 30, 0.0)]
        for suelo, alto, extra in filas:
            x = -rnd.randint(0, 20)
            while x < W:
                w = rnd.randint(30, 52)
                pp = p
                h = alto + rnd.randint(-4, 6)
                t = fachada(pp, rnd, x, w, h, suelo, frente=False, techo_visible=4)
                if rnd.random() < 0.3:
                    ropa_tendida(p, x + 4, x + w - 6, t - 9, rnd)
                x += w + rnd.randint(0, 3)
            if suelo == 130:
                arbol(p, 70, 128, r=12)
                arbol(p, 290, 130, r=10, tono=(80, 120, 60))
        p.rect(0, 168, W - 1, H - 1, p.c((86, 84, 88)))
        cables(p, [(-20, 90), (110, 96), (210, 92), (340, 90)], 7)
        poste_luz(p, 110, 90, 168, foco=True)
        poste_luz(p, 210, 86, 168)
        return p
    # cerca: la ventana del cuarto
    p = Pintor(luz, mult=INTERIOR["ventana"][luz])
    pared, pared_s = (232, 214, 178), (196, 176, 140)
    p.rect(0, 0, W - 1, H - 1, p.c(pared))
    for xx in range(0, W, 8):                                  # el mismo tapiz de tablas del cuarto
        p.rect(xx, 0, xx, H - 1, p.c(pared_s))
    ox0, oy0, ox1, oy1 = 62, 18, 258, 132
    p.d.rectangle([ox0, oy0, ox1, oy1], fill=(0, 0, 0, 0))
    madera, madera_s, madera_l = (122, 80, 52), (84, 54, 36), (160, 112, 74)
    p.rect(ox0 - 6, oy0 - 6, ox1 + 6, oy0 - 1, p.c(madera))
    p.rect(ox0 - 6, oy0 - 6, ox1 + 6, oy0 - 6, p.c(madera_l))
    p.rect(ox0 - 6, oy0, ox0 - 1, oy1, p.c(madera))
    p.rect(ox1 + 1, oy0, ox1 + 6, oy1, p.c(madera_s))
    p.rect((ox0 + ox1) // 2 - 2, oy0, (ox0 + ox1) // 2 + 2, oy1, p.c(madera))       # parteluz
    p.rect((ox0 + ox1) // 2 - 2, oy0, (ox0 + ox1) // 2 - 2, oy1, p.c(madera_l))
    p.rect(ox0, (oy0 + oy1) // 2 - 1, ox1, (oy0 + oy1) // 2 + 1, p.c(madera))       # travesaño
    p.rect(ox0, (oy0 + oy1) // 2 - 1, ox1, (oy0 + oy1) // 2 - 1, p.c(madera_l))
    for x0 in (ox0, (ox0 + ox1) // 2 + 3):                                          # reflejos en el vidrio
        for k in range(14):
            p.px(x0 + 18 + k, oy1 - 10 - k * 3 // 2, p.c((255, 255, 255), 26))
            p.px(x0 + 21 + k, oy1 - 10 - k * 3 // 2, p.c((255, 255, 255), 18))
    # alféizar con cosas de MC
    p.rect(ox0 - 14, oy1 + 1, ox1 + 14, oy1 + 7, p.c(madera_l))
    p.rect(ox0 - 14, oy1 + 8, ox1 + 14, oy1 + 10, p.c(madera_s))
    p.rect(ox0 + 14, oy1 - 9, ox0 + 22, oy1, p.c((186, 96, 64)))          # maceta
    p.rect(ox0 + 13, oy1 - 10, ox0 + 23, oy1 - 9, p.c((206, 116, 80)))
    p.rect(ox0 + 16, oy1 - 22, ox0 + 19, oy1 - 10, p.c((80, 150, 80)))   # nopalito
    p.rect(ox0 + 13, oy1 - 18, ox0 + 15, oy1 - 13, p.c((80, 150, 80)))
    p.rect(ox0 + 20, oy1 - 20, ox0 + 22, oy1 - 15, p.c((100, 170, 90)))
    p.rect(ox0 + 17, oy1 - 22, ox0 + 17, oy1 - 11, p.c((120, 190, 110)))
    p.rect(ox1 - 34, oy1 - 4, ox1 - 8, oy1, p.c((60, 90, 150)))           # cuadernos
    p.rect(ox1 - 32, oy1 - 7, ox1 - 10, oy1 - 5, p.c((200, 70, 70)))
    p.rect(ox1 - 30, oy1 - 9, ox1 - 12, oy1 - 8, p.c((236, 230, 210)))
    p.rect(ox1 - 46, oy1 - 8, ox1 - 40, oy1, p.c((236, 236, 236)))        # taza
    p.rect(ox1 - 40, oy1 - 6, ox1 - 38, oy1 - 3, p.c((236, 236, 236)))
    p.rect(ox1 - 45, oy1 - 8, ox1 - 41, oy1 - 8, p.c((90, 60, 40)))
    # cortinas
    tela, tela_s, tela_l = (70, 92, 150), (48, 64, 110), (100, 124, 184)
    for lado in (0, 1):
        x0 = 30 if lado == 0 else ox1 - 6
        x1 = ox0 + 10 if lado == 0 else W - 30
        p.rect(x0, 4, x1, H - 22, p.c(tela))
        for xx in range(x0 + 3, x1, 7):
            p.rect(xx, 4, xx + 1, H - 22, p.c(tela_s))
            p.rect(xx + 3, 4, xx + 3, H - 22, p.c(tela_l))
        p.rect(x0, H - 22, x1, H - 20, p.c(tela_s))
    p.rect(20, 2, W - 20, 4, p.c((60, 60, 64)))                            # barra
    if p.L["noche"]:                                                          # la lámpara del cuarto: luz cálida de abajo
        for k in range(30):
            p.velo(0, H - 1 - k, W - 1, H - 1 - k, p.luzpropia((255, 190, 110), max(0, 36 - k)))
    return p


def banca(luz, capa):
    rnd = random.Random(23)
    if capa == "lejos":
        p = Pintor(luz, prof=0.58, envolver=True)
        ciudad_lejana(p, random.Random(9), 92, 122, 0.6)
        x = 0
        while x < W:                                            # copas de árboles lejanos
            r = rnd.randint(7, 13)
            p.elipse(x - r, 116 - r * 2, x + r, 124, p.c((70, 100, 80)))
            x += r + rnd.randint(2, 8)
        p.rect(0, 122, W - 1, H - 1, p.c((90, 104, 96)))
        return p
    if capa == "medio":
        p = Pintor(luz, prof=0.1, envolver=True, animados=True)
        suelo = 140
        # edificio de la escuela, al otro lado del patio
        x0, x1, top = 40, 280, 82
        muro, muro_s, franja = (214, 204, 182), (176, 166, 146), (96, 116, 150)
        p.rect(x0, top, x1, suelo, p.c(muro))
        p.rect(x0, top, x1, top + 1, p.c(claro(muro, 0.3)))
        p.rect(x0, top + 2, x1, top + 3, p.c(muro_s))
        p.rect(x0, top + 27, x1, top + 31, p.c(franja))
        lado = p.L["lado"]
        if lado > 0:
            p.rect(x0, top, x0 + 2, suelo, p.c(muro_s))
        else:
            p.rect(x1 - 2, top, x1, suelo, p.c(muro_s))
        for fila, fy in enumerate((top + 8, top + 36)):
            for vx in range(x0 + 10, x1 - 14, 22):
                if fila == 1 and abs(vx - (x0 + x1) // 2) < 14:
                    continue
                encendida = p.L["noche"] and rnd.random() < 0.25
                p.rect(vx, fy, vx + 13, fy + 11, p.luzpropia((255, 214, 140)) if encendida else p.c((84, 110, 140)))
                if not encendida:
                    p.rect(vx + 1, fy + 1, vx + 4, fy + 4, p.c((150, 176, 200)))
                p.rect(vx + 6, fy, vx + 6, fy + 11, p.c((70, 70, 76)))
                p.rect(vx - 1, fy + 12, vx + 14, fy + 12, p.c(claro(muro, 0.3)))
        dx = (x0 + x1) // 2 - 7
        p.rect(dx, top + 38, dx + 14, suelo, p.c((70, 92, 130)))           # puerta
        p.rect(dx + 7, top + 38, dx + 7, suelo, p.c((50, 66, 96)))
        p.rect(dx - 3, top + 34, dx + 17, top + 36, p.c((180, 170, 150)))
        tinaco(p, x1 - 30, top - 8, lado)
        tinaco(p, x0 + 20, top - 8, lado)
        p.rect(x0 + 70, top - 30, x0 + 70, top, p.c((180, 180, 186)))       # asta con bandera
        p.rect(x0 + 71, top - 30, x0 + 80, top - 27, p.c((40, 120, 70)))
        p.rect(x0 + 81, top - 30, x0 + 90, top - 27, p.c((236, 236, 236)))
        p.rect(x0 + 91, top - 30, x0 + 100, top - 27, p.c((190, 50, 50)))
        # árboles a los lados y la reja
        arbol(p, 18, suelo, r=14)
        arbol(p, 304, suelo, r=13, tono=(74, 120, 62))
        # patio: cemento con la línea de la cancha
        p.rect(0, suelo + 1, W - 1, H - 1, p.c((176, 170, 160)))
        for yy in range(suelo + 6, H, 9):
            p.rect(0, yy, W - 1, yy, p.c((160, 154, 144)))
        p.rect(0, suelo + 18, W - 1, suelo + 19, p.c((226, 196, 80)))
        # canasta
        cx = 250
        p.rect(cx, suelo - 50, cx + 1, suelo + 14, p.c((70, 72, 80)))
        p.rect(cx - 14, suelo - 62, cx + 4, suelo - 48, p.c((236, 236, 236)))
        p.rect(cx - 10, suelo - 56, cx, suelo - 50, p.c((200, 60, 50)))
        p.rect(cx - 12, suelo - 47, cx - 2, suelo - 46, p.c((220, 90, 40)))
        return p
    # cerca: la banca y una rama encima (la rama va en dos cuadros aparte para que se mezca)
    p = Pintor(luz, animados=True)
    tabla, tabla_s, tabla_l = (136, 84, 52), (96, 58, 36), (176, 118, 76)
    for k, yy in enumerate((160, 168)):
        p.rect(0, yy, W - 1, yy + 6, p.c(tabla))
        p.rect(0, yy, W - 1, yy, p.c(tabla_l))
        p.rect(0, yy + 6, W - 1, yy + 6, p.c(tabla_s))
    p.rect(0, 175, W - 1, H - 1, p.c((40, 30, 24)))
    # mochila de MC sobre la banca
    p.rect(30, 138, 58, 160, p.c((40, 52, 86)))
    p.rect(32, 136, 56, 139, p.c((52, 66, 104)))
    p.rect(34, 148, 54, 156, p.c((30, 40, 70)))
    p.rect(42, 134, 46, 136, p.c((30, 40, 70)))
    p.rect(36, 150, 52, 150, p.c((200, 180, 90)))       # cierre
    # rama que entra por arriba a la derecha: cuadro A y cuadro B (la punta baja 1 px y las hojas se corren)
    hojas = [(70, 120, 58), (52, 92, 44), (100, 150, 74)]
    for f, q in enumerate(p.anim):
        c_rama = q.c((80, 58, 40))
        q.linea([(W, 6), (260, 14 + f), (220, 10 + f), (190, 18 + f * 2)], c_rama, 3)
        rr = random.Random(4)
        for _ in range(70):
            x = rr.randint(180, W + 4)
            y = rr.randint(0, 30) + max(0, (W - x)) // 14
            caida = f * (1 + (W - x) // 60)              # cuanto más a la punta, más se mueve
            q.elipse(x - 4 - f, y - 3 + caida, x + 4 - f, y + 3 + caida, q.c(rr.choice(hojas)))
        for _ in range(30):
            x = rr.randint(186, W)
            y = rr.randint(0, 26) + f * (1 + (W - x) // 60)
            q.px(x - f, y, q.c(claro(hojas[2], 0.3)))
    return p


ESCENAS = {"trayecto": trayecto, "ventana": ventana, "banca": banca}
VARIANTES = [  # (sufijo del archivo, luz)
    ("manana", "manana"), ("tarde", "tarde"), ("noche", "noche"),
    ("manana_nublado", "nublado"), ("tarde_nublado", "nublado"), ("noche_nublado", "nublado_noche"),
    ("manana_lluvia", "lluvia"), ("tarde_lluvia", "lluvia"), ("noche_lluvia", "lluvia_noche"),
]


def gotas(p, rect, rnd):
    """Gotas resbalando por el vidrio (para la lluvia en ventana y camión)."""
    x0, y0, x1, y1 = rect
    for _ in range(90):
        x = rnd.randint(x0 + 2, x1 - 2)
        y = rnd.randint(y0 + 2, y1 - 8)
        largo = rnd.randint(2, 9)
        p.d.line([(x, y), (x, y + largo)], fill=(200, 220, 240, 70))
        p.d.point((x, y + largo), fill=(230, 240, 255, 130))


def main():
    vista = "--vista" in sys.argv
    hechos = 0
    for esc, fn in ESCENAS.items():
        for suf, luz in VARIANTES:
            for capa in ("lejos", "medio", "cerca"):
                p = fn(luz, capa)                     # la lluvia ya no va pintada: el juego la anima encima
                p.guardar(os.path.join(SAL, "ysd_cont_%s_%s_%s.png" % (esc, capa, suf)))
                hechos += 1
                if p.anim:                            # medio -> arboles/arboles2 ; cerca de la banca -> rama/rama2
                    nom = "arboles" if capa == "medio" else "rama"
                    p.anim[0].guardar(os.path.join(SAL, "ysd_cont_%s_%s_%s.png" % (esc, nom, suf)))
                    p.anim[1].guardar(os.path.join(SAL, "ysd_cont_%s_%s2_%s.png" % (esc, nom, suf)))
                    hechos += 2
    # las imágenes genéricas viejas (sin hora) quedan como respaldo: se sobrescriben con la versión de mañana
    for esc, fn in ESCENAS.items():
        for capa in ("lejos", "medio", "cerca"):
            fn("manana", capa).guardar(os.path.join(SAL, "ysd_cont_%s_%s.png" % (esc, capa)))
    print("capas generadas:", hechos)
    if vista:
        previews()


def previews():
    out = os.path.join(RAIZ, "..", "fondos_preview")
    os.makedirs(out, exist_ok=True)
    for esc in ESCENAS:
        hoja = Image.new("RGB", (640 * 3, 360), (0, 0, 0))
        for i, (hora, clima) in enumerate((("manana", ""), ("tarde", ""), ("noche", ""))):
            cielo = Image.open(os.path.join(SAL, "ysd_cont_cielo_%s.png" % hora)).convert("RGBA")
            lienzo = Image.new("RGBA", (640, 360), (0, 0, 0, 255))
            dy = 190 if hora != "noche" else 0
            lienzo.alpha_composite(cielo, (0, -dy))
            if dy:
                franja = cielo.crop((0, 358, 640, 360)).resize((640, dy))
                lienzo.alpha_composite(franja, (0, 360 - dy))
                lienzo.alpha_composite(cielo, (0, -dy))
            for capa in ("lejos", "medio", "arboles", "cerca", "rama"):
                f = os.path.join(SAL, "ysd_cont_%s_%s_%s.png" % (esc, capa, hora))
                if os.path.exists(f):
                    lienzo.alpha_composite(Image.open(f).convert("RGBA"))
            hoja.paste(lienzo.convert("RGB"), (640 * i, 0))
        hoja.save(os.path.join(out, "%s.png" % esc))
        hoja2 = Image.new("RGB", (640 * 2, 360), (0, 0, 0))
        for i, suf in enumerate(("tarde_lluvia", "noche_lluvia")):
            cielo = Image.open(os.path.join(SAL, "ysd_cont_cielo_%s.png" % suf)).convert("RGBA")
            lienzo = Image.new("RGBA", (640, 360), (0, 0, 0, 255))
            lienzo.alpha_composite(cielo)
            for capa in ("lejos", "medio", "arboles", "cerca", "rama"):
                f = os.path.join(SAL, "ysd_cont_%s_%s_%s.png" % (esc, capa, suf))
                if os.path.exists(f):
                    lienzo.alpha_composite(Image.open(f).convert("RGBA"))
            hoja2.paste(lienzo.convert("RGB"), (640 * i, 0))
        hoja2.save(os.path.join(out, "%s_lluvia.png" % esc))
    print("previews en", os.path.abspath(out))


if __name__ == "__main__":
    main()
