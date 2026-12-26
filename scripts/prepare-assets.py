"""Rebuilds public/photos and public/eye from the reel's graded photos.  usage: python3 scripts/prepare-assets.py ../reel-v17/assets/photos"""
import sys
from PIL import Image
S=sys.argv[1]+'/'
op=lambda n:Image.open(S+n+'.jpg').convert('RGB')
def save(im,p,q=78): im.save('public/'+p+'.webp',quality=q,method=6)
def wide(n,w): im=op(n);return im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
# mosaic tiles: one 320x480 portrait per photo, stacked top to bottom. The number is where the crop sits, 0 is the top and 1 the bottom.
# Keep the count in step with TILE_COUNT in lib/eye-engine.ts
TILES=dict(corner=.6,bauble=1,branches=.5,castle=.75,church=.75,cn=.5,crossing=.7,cyclist=.6,dome=1,glassa=1,glassb=.75,gold2=.5,lens=.9,road=.5,slab=.85,tovel=.7,sunsetm=.5,terrace=1,tmirror=.5,tree=1,blossom=.6,walker=.9,yellow=.6)
TW,TH=320,480
def portrait(n,at):
    im=op(n);w,h=im.size;cw,ch=min(w,h*2/3),min(h,w*3/2);x,y=(w-cw)/2,(h-ch)*at
    return im.crop((round(x),round(y),round(x+cw),round(y+ch)))
sheet=Image.new('RGB',(TW,TH*len(TILES)))
for i,(n,at) in enumerate(TILES.items()): sheet.paste(portrait(n,at).resize((TW,TH),Image.LANCZOS),(0,TH*i))
save(sheet,'eye/tiles',74);print(len(TILES),'tiles')
save(op('eye').resize((1200,1080),Image.LANCZOS),'eye/eye',72)
save(portrait('tovel',.7).resize((1400,2100),Image.LANCZOS),'eye/first',74)
r=400;save(op('eye').crop((1200-r,1030-r,1200+r,1030+r)).resize((560,560),Image.LANCZOS),'eye/iris',86)
for i in range(9): save(op(f'iris{i}').resize((440,440),Image.LANCZOS),f'eye/world-{i}',78)
for n in 'blossom blossom-soft tree castle dome glassb lens church crossing yellow cyclist sunsetm slab bauble'.split(): save(wide(n,720),'photos/'+n)
for n in 'corner road tovel walker glassa terrace'.split(): save(wide(n,1080),'photos/'+n,74)
