"""Convierte las fuentes a WOFF2 y deja solo el alfabeto latino (con tildes, eñes y signos del español).

Uso:  python3 scripts/fuentes.py      (necesita: pip install fonttools brotli)

La licencia OFL de Lato reserva el nombre "Lato" para la fuente sin modificar: por eso el nombre interno cambia.
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

FUENTES = Path(__file__).resolve().parent.parent / "public/fonts"
LISTA = {
    "Oswald/Oswald-VariableFont_wght.ttf": ("titulos.woff2", "Ingecotol Titulos"),
    "Lato/Lato-Regular.ttf": ("texto.woff2", "Ingecotol Texto"),
    "Lato/Lato-Bold.ttf": ("texto-negrita.woff2", "Ingecotol Texto Negrita"),
}
CARACTERES = [*range(0x20, 0x7F), *range(0xA0, 0x180), *range(0x2010, 0x2028), 0x2039, 0x203A, 0x20AC, 0x2122, 0x2212, 0xD7]

for origen, (salida, nombre) in LISTA.items():
    fuente = TTFont(FUENTES / origen)
    opciones = subset.Options(flavor="woff2", layout_features=["kern", "liga", "mark", "mkmk", "ccmp", "locl"])
    recorte = subset.Subsetter(opciones)
    recorte.populate(unicodes=CARACTERES)
    recorte.subset(fuente)
    for registro in fuente["name"].names:
        if registro.nameID in (1, 3, 4, 16):
            registro.string = nombre
        elif registro.nameID == 6:
            registro.string = nombre.replace(" ", "")
    fuente.flavor = "woff2"
    fuente.save(FUENTES / salida)
    faltan = [c for c in "áéíóúüñÁÉÍÓÚÜÑ¿¡°$–—“”•" if ord(c) not in fuente.getBestCmap()]
    print(f"{(FUENTES / origen).stat().st_size:>7} -> {(FUENTES / salida).stat().st_size:>6}  {salida}  faltan: {faltan or 'ninguno'}")
