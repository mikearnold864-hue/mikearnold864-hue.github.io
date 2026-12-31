cd /home/claude/l5; python3 -W ignore mk.py >/dev/null; export P=follow-the-steps-the-church-begins-test ST=6 TS=.4,1,1.4,1.8,2.2,2.6,2.9,3.2,3.6,6.1
KIDS=$1 node near6.cjs q0 300 300 & KIDS=$2 node near6.cjs q2 300 300; wait
python3 - $1 $2 <<'P'
import sys
from PIL import Image
o=Image.new('RGB',(1500,1520))
for j,k in enumerate(('q0-'+sys.argv[1],'q2-'+sys.argv[2])):
    im=Image.open(f'/tmp/w/{k}.jpg')
    for i in range(10): o.paste(im.crop((0,i*380,300,i*380+380)),((i%5)*300,(i//5)*380+j*760))
o.save('/tmp/w/s.jpg')
P
