#!/usr/bin/env python3
"""Render a high-quality EXO PDF as fast-loading WebP pages.

Source: public/revista-exo.pdf (print/download quality).
Output: public/revista/paginas/001.webp ... 052.webp.
No changes to PDF, colors, proportions, typography, or page sequence.
"""
import json
from pathlib import Path

import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "public" / "revista-exo.pdf"
OUT = ROOT / "public" / "revista" / "paginas"
WIDTH = 1400
QUALITY = 88
EXPECTED_PAGES = 52

document = fitz.open(PDF)
if len(document) != EXPECTED_PAGES:
    raise SystemExit(f"Expected {EXPECTED_PAGES} pages, found {len(document)}. Original file left unchanged.")
OUT.mkdir(parents=True, exist_ok=True)
for old in OUT.glob("*.webp"):
    old.unlink()

for index, page in enumerate(document, 1):
    scale = WIDTH / page.rect.width
    pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), colorspace=fitz.csRGB, alpha=False)
    image = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    image.save(OUT / f"{index:03}.webp", "WEBP", quality=QUALITY, method=4)
    if index % 10 == 0:
        print(f"Prepared {index}/{len(document)} pages", flush=True)

manifest = {
    "title": "EXO · Edición 01 · Rusia",
    "pageCount": len(document),
    "width": WIDTH,
    "pageAspect": 630 / 810,
    "format": "WebP",
    "quality": QUALITY,
    "pages": [f"/revista/paginas/{i:03}.webp" for i in range(1, len(document)+1)],
}
(OUT.parent / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Rendered {len(document)} pages; originals preserved.", flush=True)
