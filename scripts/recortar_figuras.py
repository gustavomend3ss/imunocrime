"""Recorta as figuras do pack ImunoCrime_Assets_v1 (fundo transparente limpo, sem apagar partes brancas).

Uso: extraia o pack em /tmp/orig e rode `python3 scripts/recortar_figuras.py`.
Requer: pip install "rembg[cpu]" pillow numpy. A saída (PNG) vai para /tmp/rb/out2;
depois converta para WebP em public/assets/<pasta>/<nome>.webp.

- Personagens, animais e o carrapato: máscara de segmentação (modelo isnet-anime) ∩ transparência original.
- Demais figuras: transparência original suavizada, encolhida levemente para eliminar o halo branco.
- Em ambos os casos a cor da borda é "descontaminada" do branco do fundo.
"""
import json, os
from rembg import new_session, remove
from PIL import Image, ImageFilter
import numpy as np

man = json.load(open('/tmp/orig/manifest.json'))
OUT = '/tmp/rb/out2'
os.makedirs(OUT, exist_ok=True)
s = new_session('isnet-anime')
SEG = lambda m: m['path'].startswith(('02_', '03_')) or m['id'] in ('carrapato',)
k = 4
for m in man:
    if not m['transparent_background']:
        continue
    im = Image.open('/tmp/orig/' + m['path']).convert('RGBA')
    W, H = im.width * k, im.height * k
    oa = im.getchannel('A').resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    oa = np.array(oa).astype(np.float32) / 255
    oa = np.clip((oa - 0.35) / 0.5, 0, 1)
    bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
    bg.alpha_composite(im)
    big = bg.convert('RGB').resize((W, H), Image.LANCZOS)
    if SEG(m):
        seg = np.array(remove(big, session=s, only_mask=True, post_process_mask=False)).astype(np.float32) / 255
        a = np.minimum(seg, oa)
    else:
        a = oa
    c = np.array(big).astype(np.float32) / 255
    al = np.clip(a, 1e-3, 1)[..., None]
    fg = np.clip((c - (1 - al)) / al, 0, 1)
    fg = np.where(a[..., None] > 0.97, c, fg)
    o = Image.fromarray(np.dstack([fg * 255, a * 255]).astype(np.uint8), 'RGBA')
    bb = o.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    o = o.crop(bb)
    o = o.resize((max(1, o.width // 2), max(1, o.height // 2)), Image.LANCZOS)
    o.save(f"{OUT}/{m['id']}.png")
print('done')
