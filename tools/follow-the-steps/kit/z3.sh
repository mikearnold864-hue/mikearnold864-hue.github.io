#!/bin/bash
# z3.sh "look xyz,cam xyz" "shots" ... : close-ups, up to 4 browsers at once, no more than one build; W H C P set sizes; result /tmp/w/x.jpg
cd /home/claude/l5; [ -n "$NB" ] || { python3 -W ignore mk.py && node --check ../mikearnold864-hue.github.io/follow-the-steps-the-letters-and-revelation-test/world.js || exit 1; }
n=0; L=""; while [ $# -gt 1 ]; do k=z$n; q=$(python3 -c "import sys;print([float(x) for x in sys.argv[1].split(',')])" "$1"); (ZOOM="$q" timeout 200 node shotz.cjs /tmp/w/$k "$2" ${W:-640} ${H:-480} 2>&1 | grep -v "agent-pr\|accounts.g\|per-tool\|no errors"; python3 sheet.py /tmp/w/$k ${C:-2} ${P:-520}) & L="$L $k"; n=$((n+1)); shift 2; [ $((n%3)) = 0 ] && wait; done; wait; python3 join.py $L
