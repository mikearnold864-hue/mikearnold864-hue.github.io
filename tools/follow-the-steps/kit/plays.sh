#!/bin/bash
# plays.sh : all eight stops, played like a child, four browsers at once -> /tmp/w/pl/*.txt
cd /home/claude/l5; for r in "0 1 1366 700" "2 3 390 844" "4 5 844 390" "6 7 360 640"; do set -- $r; SEC=290 timeout 420 node play.cjs $3 $4 /tmp/w/pl/p$1 $1 $2 > /tmp/w/pl/p$1.txt 2>&1 & done; wait; echo done > /tmp/w/pl/done
