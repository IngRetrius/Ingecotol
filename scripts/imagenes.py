"""Genera las versiones livianas (WebP, varios anchos) de las imágenes del sitio.

Uso:  python3 scripts/imagenes.py      (necesita Pillow: pip install pillow)

Lee los originales de public/images/, escribe en public/images/web/ y deja en src/data/imagenes.json
las medidas y rutas que usa el componente Imagen. No toca los originales.
Imagen nueva: agregarla a GRUPOS (o en una carpeta que ya esté), correr esto y usar <Imagen nombre="carpeta/archivo" />.
"""
import json
import re
from pathlib import Path

from PIL import Image

SITIO = Path(__file__).resolve().parent.parent
ORIGEN = SITIO / "public/images"
DESTINO = ORIGEN / "web"

# patrón de originales -> anchos. Nunca se agranda: el ancho mayor es el del original.
GRUPOS = [
    ("Logo blanco.png", [256, 400]),
    ("Logo ingecotol.png", [480, 900]),
    ("Logo Ingecotol FC 2d.png", [480, 900]),
    ("fc/equipo-recortado.png", [600, 900, 1170]),
    ("tienda/*/*", [320, 700, 1024]),
    ("soluciones/*", [800, 1200, 1600]),
    ("inicio/sede-apagada-2000.webp", [800, 1100, 1500, 2000]),
    ("inicio/sede-encendida-2000.webp", [800, 1100, 1500, 2000]),
    ("clientes/tolima-1280.webp", [640, 960, 1280]),
    ("clientes/ibague-relieve.webp", [480, 800, 1400]),
    ("clientes/ibague-software.webp", [640, 1000, 1400, 1920]),
]


def sin_espacios(texto):
    return re.sub(r"[^a-z0-9/]+", "-", texto.lower()).strip("-")


def main():
    datos = {}
    for patron, anchos in GRUPOS:
        for archivo in sorted(ORIGEN.glob(patron)):
            if archivo.suffix == ".mp4" or "-luz" in archivo.stem:
                continue
            imagen = Image.open(archivo)
            ancho, alto = imagen.size
            transparente = imagen.mode in ("RGBA", "LA", "P") and imagen.convert("RGBA").getchannel("A").getextrema()[0] < 255
            imagen = imagen.convert("RGBA" if transparente else "RGB")
            nombre = sin_espacios(archivo.relative_to(ORIGEN).with_suffix("").as_posix())
            versiones = []
            for w in sorted({min(a, ancho) for a in anchos}):
                # Un original que ya es WebP se usa tal cual en su tamaño completo: no se comprime dos veces.
                if w == ancho and archivo.suffix == ".webp":
                    versiones.append([w, "/" + archivo.relative_to(SITIO / "public").as_posix()])
                    continue
                salida = DESTINO / f"{nombre}-{w}.webp"
                salida.parent.mkdir(parents=True, exist_ok=True)
                copia = imagen if w == ancho else imagen.resize((w, round(alto * w / ancho)), Image.LANCZOS)
                copia.save(salida, quality=82, method=6, alpha_quality=90)
                versiones.append([w, "/" + salida.relative_to(SITIO / "public").as_posix()])
            datos[nombre] = {"ancho": ancho, "alto": alto, "versiones": versiones}
            print(f"{archivo.stat().st_size // 1024:>6} KB -> {[(SITIO / 'public' / r[1:]).stat().st_size // 1024 for _, r in versiones]}  {nombre}")
    lineas = ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in datos.items())
    (SITIO / "src/data/imagenes.json").write_text("{\n" + lineas + "\n}\n")


if __name__ == "__main__":
    main()
