import sys
from PIL import Image
a=[Image.open(f'/tmp/w/{k}.jpg') for k in sys.argv[1:]];W=max(i.width for i in a);S=Image.new('RGB',(W,sum(i.height for i in a)));y=0
for i in a:S.paste(i,(0,y));y+=i.height
S.save('/tmp/w/x.jpg',quality=85)
