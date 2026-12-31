import sys
from PIL import Image,ImageDraw
o=sys.argv[1];c=int(sys.argv[2]) if len(sys.argv)>2 else 3;L=open(o+'.list').read().split();I=[Image.open(f) for f in L];w=int(sys.argv[3]) if len(sys.argv)>3 else 560;h=int(I[0].height*w/I[0].width);S=Image.new('RGB',(w*c,h*-(-len(I)//c)))
for k,(f,i) in enumerate(zip(L,I)):S.paste(i.resize((w,h)),(k%c*w,k//c*h));ImageDraw.Draw(S).text((k%c*w+6,k//c*h+4),f.split('/')[-1][:-4],fill='yellow',stroke_width=2,stroke_fill='black')
S.save(o+'.jpg',quality=86)
