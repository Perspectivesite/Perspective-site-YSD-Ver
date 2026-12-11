"""Retratos del diálogo hechos con el sprite del personaje (recorte de cabeza y hombros, ampliado) + un globo de emoción encima.

  python3 tools/retratos_de_sprites.py     -> assets/ysd/ysd_ret_<quien>_<expresion>.png (106x106)

Así, si cambias un sprite, vuelves a correr esto y los retratos cambian con él. La expresión se dice con el globo (ysd_emotes.png).
"""
import os
from PIL import Image, ImageDraw

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
A = os.path.join(RAIZ, "assets", "ysd")
TAM = 106
EMOTES = ["exclamacion", "interrogacion", "enojo", "gota", "idea", "puntos", "corazon", "zzz", "musica", "brillo"]
# quien: (sprite, tipo, color de fondo)
QUIEN = {
    "mc": ("mc", "walk", (52, 62, 104)), "iker": ("iker", "walk", (120, 78, 40)), "mama": ("mama", "2f", (118, 52, 60)),
    "papa": ("papa", "2f", (40, 92, 96)), "tia": ("tia", "2f", (78, 60, 110)), "maestra": ("maestra", "2f", (44, 90, 60)),
    "orientadora": ("orientadora", "2f", (96, 84, 130)), "psicologa": ("psicologa", "2f", (40, 96, 100)),
}
# expresión -> globo (None = sin globo)
GLOBO = {"neutro": None, "cansado": "zzz", "triste": "puntos", "forzada": "gota", "escuchado": "corazon", "esperanzado": "brillo",
         "ansioso": "exclamacion", "preocupado": "interrogacion", "sonrie": "musica", "serio": "puntos", "amable": "corazon"}
EXPR = {
    "mc": ["neutro", "cansado", "triste", "forzada", "escuchado", "esperanzado", "ansioso"], "iker": ["neutro", "preocupado", "sonrie"],
    "mama": ["neutro", "preocupado", "serio"], "papa": ["neutro", "serio"], "tia": ["neutro", "amable"], "maestra": ["neutro", "amable"],
    "orientadora": ["neutro", "amable"], "psicologa": ["neutro", "amable"],
}


def cabeza(sprite, tipo):
    im = Image.open(os.path.join(A, "ysd_per_%s_%s.png" % (sprite, tipo))).convert("RGBA").crop((0, 0, 32, 48))
    x0, y0, x1, y1 = im.getbbox()
    alto = max(14, int((y1 - y0) * (0.62 if tipo == "walk" else 0.55))) + 2      # cabeza y hombros, con 2 px de aire arriba
    cx = (x0 + x1) // 2
    lado = max(alto, x1 - x0 + 4)
    caja = (cx - lado // 2, y0 - 2, cx - lado // 2 + lado, y0 - 2 + alto)
    return im.crop(caja)


def fondo(color):
    im = Image.new("RGBA", (TAM, TAM), (11, 15, 26, 255))
    d = ImageDraw.Draw(im)
    for k in range(TAM // 2, 0, -2):                         # degradado radial en escalones (pixel art)
        t = k / (TAM / 2)
        c = tuple(int(11 + (v - 11) * (1 - t) ** 0.8) for v in color)
        d.ellipse([TAM / 2 - k * 1.2, TAM * 0.62 - k, TAM / 2 + k * 1.2, TAM * 0.62 + k], fill=c + (255,))
    return im


def main():
    hoja = Image.open(os.path.join(A, "ysd_emotes.png")).convert("RGBA")
    n = 0
    for quien, (sp, tipo, col) in QUIEN.items():
        cab = cabeza(sp, tipo)
        esc = max(1, min(88 // cab.width, 88 // cab.height))
        cab = cab.resize((cab.width * esc, cab.height * esc), Image.NEAREST)
        for expr in EXPR[quien]:
            im = fondo(col)
            im.alpha_composite(cab, ((TAM - cab.width) // 2, TAM - cab.height))
            g = GLOBO.get(expr)
            if g:
                e = hoja.crop((0, EMOTES.index(g) * 24, 24, EMOTES.index(g) * 24 + 24)).resize((44, 44), Image.NEAREST)
                im.alpha_composite(e, (TAM - 46, 2))
            im.save(os.path.join(A, "ysd_ret_%s_%s.png" % (quien, expr)))
            n += 1
    print("retratos:", n)


if __name__ == "__main__":
    main()
