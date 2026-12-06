import numpy as np, glob, os
from scipy import ndimage
from PIL import Image, ImageFilter
from collections import deque
SRC='/home/claude/mat/assets'
dirs={'02_personagens':'characters','03_animais':'animals','04_evidencias':'evidence','05_imunologia':'immunology','07_objetos_interface':'objects'}
for d,t in dirs.items():
  for f in sorted(glob.glob(f'{SRC}/{d}/*.png')):
    im=Image.open(f)
    if im.mode!='RGBA': continue
    a=np.array(im).astype(np.int32); H,W,_=a.shape
    r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b)
    whiteish=(mn>200)&((mx-mn)<40)
    passable=(al<250)|whiteish
    seen=np.zeros((H,W),bool); q=deque()
    for y in range(H):
      for x in (0,W-1):
        if passable[y,x]: seen[y,x]=True; q.append((y,x))
    for x in range(W):
      for y in (0,H-1):
        if passable[y,x] and not seen[y,x]: seen[y,x]=True; q.append((y,x))
    ys,xs=np.where(al==0)
    for y,x in zip(ys,xs):
      if not seen[y,x]: seen[y,x]=True; q.append((y,x))
    while q:
      y,x=q.popleft()
      for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
        ny,nx=y+dy,x+dx
        if 0<=ny<H and 0<=nx<W and not seen[ny,nx] and passable[ny,nx]:
          seen[ny,nx]=True; q.append((ny,nx))
    al2=np.where(seen,0,al)
    # Fundo branco puro preso entre pernas/braços (regiões fechadas): o corpo dos animais é creme, não branco puro
    pure=(mn>=248)&(al2>200)
    lab,n=ndimage.label(pure)
    if n:
      sizes=ndimage.sum(pure,lab,range(1,n+1))
      for k,sz in enumerate(sizes,1):
        if sz>25: al2[lab==k]=0
    al2=al2.astype(np.uint8)
    alpha=Image.fromarray(al2).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    out=Image.fromarray(a.astype(np.uint8)); out.putalpha(alpha)
    out=out.resize((W*2,H*2),Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2,percent=60,threshold=2))
    name=os.path.basename(f)[:-4].replace('_','-')
    out.save(f'public/assets/{t}/{name}.webp','WEBP',quality=84,method=6)
print('ok')
