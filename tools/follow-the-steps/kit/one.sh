#!/bin/bash
# one.sh name shots cols : without rebuilding
cd /home/claude/l5; timeout 200 node shot.cjs /tmp/w/$1 "$2" ${4:-720} ${5:-470} 2>&1 | grep -v "agent-pr\|accounts.g\|per-tool"; python3 sheet.py /tmp/w/$1 ${3:-3} ${6:-560}
