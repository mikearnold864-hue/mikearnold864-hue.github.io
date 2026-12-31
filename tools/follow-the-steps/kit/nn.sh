#!/bin/bash
# nn.sh [kids] : every signal close up -> /tmp/w/n-<kid>.jpg
cd /home/claude/l4; python3 -W ignore mk.py; export P=follow-the-steps-the-church-begins-test KIDS=${1:-0}
(ST=0,1,2,3 timeout 150 node near4.cjs na 300 300 & ST=4,5,6,7 timeout 150 node near4.cjs nb 300 300; wait) | grep -v "^done\|ready\|kid"
for k in ${KIDS//,/ }; do python3 -c "
from PIL import Image
a,b=Image.open('/tmp/w/na-$k.jpg'),Image.open('/tmp/w/nb-$k.jpg');c=Image.new('RGB',(a.width+b.width,a.height));c.paste(a,(0,0));c.paste(b,(a.width,0));c.save('/tmp/w/n-$k.jpg')"; done
