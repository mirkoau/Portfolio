"""Social share images (1200x630 JPG) for the case studies: a centre crop of each cover.
Run from the repo root after changing a cover:  python scripts/make-og.py
The home image (assets/og/home.jpg) is a screenshot of the hero, taken with Playwright:
1200x630 viewport, light scheme, reduced motion, then saved as JPG (see CLAUDE.md)."""
import json
from PIL import Image

W, H = 1200, 630
data = json.load(open('content/data.json', encoding='utf-8'))
for group in data['work']:
    for p in group['projects']:
        if p.get('comingSoon'):
            continue
        im = Image.open(p['cover']['src']).convert('RGB')
        h = round(im.height * W / im.width)
        im = im.resize((W, h), Image.LANCZOS)
        top = (h - H) // 2
        im.crop((0, top, W, top + H)).save(f"assets/og/{p['id']}.jpg", 'JPEG', quality=86, optimize=True, progressive=True)
        print(p['id'])
