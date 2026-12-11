"""Fondo de la pantalla de título: la ventana del cuarto al atardecer, en capas (base, árboles A/B para el viento, marco).

  python3 tools/portada.py  -> assets/ysd/ysd_portada_base.png, _arboles.png, _arboles2.png, _marco.png (640x360)
"""
import os
import sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fondos_contemplativos as fc  # noqa: E402

A = fc.SAL
HORA, SOL = "tarde", 190


def main():
    cielo = Image.open(os.path.join(A, "ysd_cont_cielo_%s.png" % HORA)).convert("RGBA")
    base = Image.new("RGBA", (640, 360), (0, 0, 0, 255))
    base.alpha_composite(cielo.crop((0, 358, 640, 360)).resize((640, SOL)), (0, 360 - SOL))
    base.alpha_composite(cielo, (0, -SOL))
    for capa in ("lejos", "medio"):
        base.alpha_composite(fc.ventana(HORA, capa).im.resize((640, 360), Image.NEAREST))
    base.convert("RGB").save(os.path.join(A, "ysd_portada_base.png"))
    medio = fc.ventana(HORA, "medio")
    medio.anim[0].guardar(os.path.join(A, "ysd_portada_arboles.png"))
    medio.anim[1].guardar(os.path.join(A, "ysd_portada_arboles2.png"))
    fc.ventana(HORA, "cerca").guardar(os.path.join(A, "ysd_portada_marco.png"))
    print("portada lista")


if __name__ == "__main__":
    main()
