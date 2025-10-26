#!/usr/bin/env python3
# tools/make_thumbs.py
import sys
from pathlib import Path
from PIL import Image
import json
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('src', help='source directory with originals')
parser.add_argument('--out', required=True, help='output base directory for thumbs/full (category folder)')
parser.add_argument('--manifest', required=True, help='output manifest file path (json)')
parser.add_argument('--thumb', type=int, default=1200, help='max edge for thumbs')
parser.add_argument('--full', type=int, default=2500,
help='max edge for full images')
args = parser.parse_args()

src = Path(args.src)
out = Path(args.out)
manifest_path = Path(args.manifest)
out.mkdir(parents=True, exist_ok=True)
(out / 'thumbs').mkdir(parents=True, exist_ok=True)
(out / 'full').mkdir(parents=True, exist_ok=True)

entries = []
for p in sorted(src.iterdir()):
    if not p.is_file():
        continue
    try:
        with Image.open(p) as im:
            im = im.convert('RGB')
            w,h = im.size

            # thumbs
            max_thumb = args.thumb
            if max(w,h) > max_thumb:
                ratio = max_thumb / max(w,h)
                tsize = (int(w*ratio), int(h*ratio))
                thumb = im.resize(tsize, Image.LANCZOS)
            else:
                thumb = im
            name = p.stem
            thumb_name = f"{name}.webp"
            thumb_path = out / 'thumbs' / thumb_name
            thumb.save(thumb_path, 'WEBP', quality=80, method=6)

            # full
            max_full = args.full
            if max(w,h) > max_full:
                ratio2 = max_full / max(w,h)
                fsize = (int(w*ratio2), int(h*ratio2))
                full_img = im.resize(fsize, Image.LANCZOS)
            else:
                full_img = im
            full_name = f"{name}_full.webp"
            full_path = out / 'full' / full_name
            full_img.save(full_path, 'WEBP', quality=85, method=6)
            entries.append({
            'file': p.name,
            'thumb': (out / 'thumbs' / thumb_name).as_posix(),
            'full': (out / 'full' / full_name).as_posix(),
            'caption': ''
            })
    except Exception as e:
        print('skip', p, e)

with open(manifest_path, 'w', encoding='utf-8') as f:
    json.dump(entries, f, indent=2, ensure_ascii=False)
    
print('Wrote', len(entries), 'entries to', manifest_path)
