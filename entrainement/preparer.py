#!/usr/bin/env python3
"""Convertit un ou plusieurs exports « entrainement_*.json » de l'appli en jeu de données YOLO.

Chaque pièce pointée devient une boîte carrée de côté 2*r centrée sur le point.
Les photos sont découpées en tuiles de 640 px qui se chevauchent (les piles sont denses).
Usage : python3 preparer.py sortie/ export1.json [export2.json ...]
"""
import base64, io, json, random, sys, pathlib
from PIL import Image

FAMS = ['montant', 'moise', 'moiseRenf', 'diagonale', 'plancher', 'plinthe', 'verin', 'autre']
TILE, STEP = 640, 480

def main(out, files):
    out = pathlib.Path(out)
    for sub in ('images/train', 'images/val', 'labels/train', 'labels/val'):
        (out / sub).mkdir(parents=True, exist_ok=True)
    random.seed(0); n = 0
    items = [it for f in files for it in json.load(open(f))['items']]
    for k, it in enumerate(items):
        img = Image.open(io.BytesIO(base64.b64decode(it['image'].split(',', 1)[1]))).convert('RGB')
        sx, sy = img.width / it['w'], img.height / it['h']
        r = it['r'] * sx; cls = FAMS.index(it['fam']) if it['fam'] in FAMS else FAMS.index('autre')
        pts = [(x * sx, y * sy) for x, y in it['points']]
        split = 'val' if k % 5 == 4 else 'train'
        xs = list(range(0, max(1, img.width - TILE) + 1, STEP)) or [0]
        ys = list(range(0, max(1, img.height - TILE) + 1, STEP)) or [0]
        if xs[-1] + TILE < img.width: xs.append(img.width - TILE)
        if ys[-1] + TILE < img.height: ys.append(img.height - TILE)
        for x0 in xs:
            for y0 in ys:
                tile = img.crop((x0, y0, x0 + TILE, y0 + TILE))
                lines = []
                for x, y in pts:
                    if x0 <= x < x0 + TILE and y0 <= y < y0 + TILE:
                        w = min(2 * r, TILE) / TILE
                        lines.append(f'{cls} {(x - x0) / TILE:.5f} {(y - y0) / TILE:.5f} {w:.5f} {w:.5f}')
                name = f'{k:03d}_{x0}_{y0}'
                tile.save(out / f'images/{split}/{name}.jpg', quality=92)
                (out / f'labels/{split}/{name}.txt').write_text('\n'.join(lines))
                n += 1
    val = 'images/val' if any((out / 'images/val').iterdir()) else 'images/train'  # trop peu de photos : on valide sur l'entraînement
    (out / 'data.yaml').write_text(f'path: {out.resolve()}\ntrain: images/train\nval: {val}\nnames: {FAMS}\n')
    print(f'{len(items)} photos -> {n} tuiles dans {out}')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
