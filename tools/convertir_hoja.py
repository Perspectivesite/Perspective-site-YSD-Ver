"""Pasa TU hoja de tiles (con la numeración en que la dibujas) a la hoja que lee el juego (assets/ysd/ysd_tiles.png).

  python3 tools/convertir_hoja.py tu_hoja.png            # acepta la hoja a tamaño real (256 px de ancho) o ampliada x4 (1024 px)

El juego conserva SIEMPRE su propia numeración (docs/tiles-ysd.md) para que los mapas no cambien; este script solo coloca cada tile tuyo
en el id que le toca. Lo que no está en la tabla de abajo conserva el placeholder (tools/ysd_tiles_placeholder.png).
Si dibujas un tile nuevo o cambias de lugar uno, edita la tabla AQUI: id del juego -> id en tu hoja, o (id tuyo, "h"/"v"/"hv") para voltearlo.
Antes de escribir guarda la hoja que había en assets/ysd/ysd_tiles_anterior.png.
"""
import os
import shutil
import sys
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
T = 32
# id del juego: id en tu hoja  |  (id en tu hoja, volteo)
MAPA = {
    1: 1, 2: 2, 3: 3, 4: 5, 5: 6, 6: 7, 7: 17,
    8: 9, 9: 10, 10: 11, 11: 12,             # cama: arriba izq/der, abajo izq/der
    12: 13, 13: 14, 14: 15, 15: 16,          # mesa y sofá (2 tiles cada uno)
    16: 18, 17: 24, 18: 25, 19: 26, 20: 27, 21: 28, 22: 29, 23: 30, 24: 31, 25: 32, 26: 33, 27: 34, 28: 35,
    29: 36, 30: 37, 31: 39, 32: 40, 33: 41, 34: 42, 35: 43, 36: 45,
    37: 46, 62: 47,                          # banca izq/der
    38: 48, 39: 49,                          # árbol: tronco y copa
    40: 64, 63: 65, 64: 66,                  # ventana de la escuela (3 tiles)
    41: 50, 65: 51,                          # escritorio de la maestra / oficina (2 tiles)
    43: 53, 44: 54, 49: 55, 45: 56, 46: 57,
    47: 58, 48: 59, 79: 59,                # malla de frente y de lado (poste)
    50: 4,                                   # pared de la casa: parte de arriba (sin zócalo)
    51: 38,                                  # pared de la escuela: parte de arriba
    52: 8,                                   # puerta abierta
    53: 60, 54: 61, 55: 62, 56: 63,   # esquinas de malla: arriba izq., arriba der., abajo izq., abajo der.
    66: 19, 67: 20, 68: 21, 69: 22, 70: 23,  # refri, refri chico, fregadero, estufa, barra con enchufe
}
# La parada de camión es de 4x2 tiles (ids 71..74 el techo, 75..78 la banca). Tu parada (tus tiles 64 y 65, de 64x32) se agranda x2 mientras no dibujes una de 128x64.
PARADA_SUYA = (67, 68)
# Sin equivalente en tu hoja todavía (se queda el placeholder): 42 cancha, 60 y 61 carteles nuevos.


def tile(hoja, i):
    return hoja.crop(((i % 8) * T, (i // 8) * T, (i % 8) * T + T, (i // 8) * T + T))


def voltear(t, v):
    if "h" in v:
        t = t.transpose(Image.FLIP_LEFT_RIGHT)
    if "v" in v:
        t = t.transpose(Image.FLIP_TOP_BOTTOM)
    return t


def convertir(ruta_suya, salida):
    suya = Image.open(ruta_suya).convert("RGBA")
    if suya.width == 1024:                                  # hoja ampliada x4 (captura): vuelve a su tamaño
        suya = suya.resize((suya.width // 4, suya.height // 4), Image.NEAREST)
    assert suya.width == 256, "la hoja debe medir 256 px de ancho (o 1024 si está ampliada x4); mide %d" % suya.width
    base = Image.open(os.path.join(RAIZ, "tools", "ysd_tiles_placeholder.png")).convert("RGBA")
    n = 80
    hoja = Image.new("RGBA", (8 * T, ((n + 7) // 8) * T), (0, 0, 0, 0))
    hoja.alpha_composite(base)
    for mio, su in MAPA.items():
        i, v = (su, "") if isinstance(su, int) else su
        if (i // 8 + 1) * T > suya.height:
            print("aviso: tu hoja no llega al tile", i, "(para el id", mio, ")"); continue
        hoja.paste(voltear(tile(suya, i), v), ((mio % 8) * T, (mio // 8) * T))
    pa = Image.new("RGBA", (2 * T, T)); pa.paste(tile(suya, PARADA_SUYA[0]), (0, 0)); pa.paste(tile(suya, PARADA_SUYA[1]), (T, 0))
    pa = pa.resize((4 * T, 2 * T), Image.NEAREST)
    for k in range(8):
        hoja.paste(pa.crop(((k % 4) * T, (k // 4) * T, (k % 4) * T + T, (k // 4) * T + T)), (((71 + k) % 8) * T, ((71 + k) // 8) * T))
    destino = os.path.join(RAIZ, "assets", "ysd", "ysd_tiles.png")
    if salida is None and os.path.exists(destino):
        shutil.copy(destino, os.path.join(RAIZ, "assets", "ysd", "ysd_tiles_anterior.png"))
    hoja.save(salida or destino)
    return hoja


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    convertir(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
    print("hoja escrita:", sys.argv[2] if len(sys.argv) > 2 else "assets/ysd/ysd_tiles.png")
