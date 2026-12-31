#!/bin/bash
# g.sh name "shots" cols [w h pw] : builds, then takes the pictures in 3 browsers at once. NB=1 skips the build
cd /home/claude/l5; [ -n "$NB" ] || { python3 -W ignore mk.py && node --check ../mikearnold864-hue.github.io/follow-the-steps-the-letters-and-revelation-test/world.js || exit 1; }
IFS=',' read -ra A <<< "$2"; n=${#A[@]}; p=$(( n<3 ? n : 3 )); : > /tmp/w/$1.list
for ((k=0;k<p;k++)); do s=$((k*n/p)); e=$(((k+1)*n/p)); L=$(IFS=,; echo "${A[*]:s:e-s}"); timeout 170 node shot.cjs /tmp/w/$1-$k "$L" ${4:-640} ${5:-420} 2>&1 | grep -v "agent-pr\|accounts.g\|per-tool\|no errors" > /tmp/w/$1-$k.log & done; wait
if ls /tmp/w/$1-*.log >/dev/null 2>&1 && grep -q "reading 'stand'\|NOTREADY" /tmp/w/$1-?.log; then grep -hv "^ *at \|stand.)\|wide" /tmp/w/$1-?.log | sort -u | head -4 | cut -c1-400; python3 -c "from PIL import Image;Image.new('RGB',(40,40)).save('/tmp/w/$1.jpg')"; exit 1; fi; cat /tmp/w/$1-?.log | sort -u | head -5 | cut -c1-500; for ((k=0;k<p;k++)); do cat /tmp/w/$1-$k.list; echo; done | grep . > /tmp/w/$1.list; python3 sheet.py /tmp/w/$1 ${3:-3} ${6:-560}
