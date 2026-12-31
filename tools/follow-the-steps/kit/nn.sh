#!/bin/bash
# nn.sh [kids] : every signal close up -> /tmp/w/n-<kid>.jpg
cd /home/claude/l5; python3 -W ignore mk.py; export P=follow-the-steps-the-letters-and-revelation-test; node --check /home/claude/mikearnold864-hue.github.io/$P/world.js || exit 1; K=${1:-0}
for k in ${K//,/ }; do KIDS=$k ST=${2:-0,1,2,3,4,5,6,7} timeout 100 node near4.cjs n 300 300 & done | grep -v "^done\|ready\|kid"; wait
