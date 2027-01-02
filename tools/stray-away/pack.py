# Stray Away: puts the renders into the game at the right sizes. python3 pack.py FAMILYDIR PLAYDIR GAMEFOLDER (family.py makes the first folder, play.py the second). webp for the game, png for older devices.
import sys
from PIL import Image
A,B,G=sys.argv[1:4]
def both(im,to,w,pw,q=86):
    h=lambda x:round(im.height*x/im.width);im.resize((w,h(w)),Image.LANCZOS).save(to+'.webp',quality=q,method=6);im.resize((pw,h(pw)),Image.LANCZOS).quantize(96,method=Image.Quantize.FASTOCTREE).save(to+'.png',optimize=True)
for st in'ah':
    for i in range(10):both(Image.open(f'{A}/{i}{st}.png'),f'{G}/cats/{i}{st}',320,200);both(Image.open(f'{A}/p{i}{st}.png'),f'{G}/cats/p{i}{st}',320,200)
    both(Image.open(f'{A}/10{st}.png'),f'{G}/cats/c{st}',320,200)
for who in('max','mittens'):                             # 8 steps across: running on top, playing below
    F=[[Image.open(f'{B}/{who}-{a}{k}.png') for k in range(8)] for a in('run','play')];w,h=F[0][0].size;S=Image.new('RGBA',(w*8,h*2))
    for y,r in enumerate(F):
        for x,f in enumerate(r):S.paste(f,(x*w,y*h))
    both(S,f'{G}/img/romp-{who}',w*8,1600,84)
both(Image.open(f'{B}/yarn.png'),f'{G}/img/yarn',160,120)
