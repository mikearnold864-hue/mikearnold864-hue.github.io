import glob,sys
from PIL import Image
n,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);F=sorted(glob.glob(f'/tmp/w/{n}_[0-9][0-9][0-9].jpg'));a,b=Image.open(F[0]).size;h=w*b//a
S=Image.new('RGB',(c*w,((len(F)+c-1)//c)*h))
for k,f in enumerate(F):S.paste(Image.open(f).resize((w,h)),(k%c*w,k//c*h))
S.save(f'/tmp/w/{n}.jpg')
