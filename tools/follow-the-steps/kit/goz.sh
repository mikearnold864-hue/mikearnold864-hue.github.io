#!/bin/bash
# go.sh name shots [cols] [w h]
cd /home/claude/l5; python3 -W ignore mk.py && node --check ../mikearnold864-hue.github.io/follow-the-steps-the-letters-and-revelation-test/world.js && timeout 560 node shotz.cjs /tmp/w/$1 "$2" ${4:-720} ${5:-470} 2>&1 | grep -v "agent-pr\|accounts.g\|^Allowed\|^If a host\|per-tool"; python3 sheet.py /tmp/w/$1 ${3:-3} ${6:-560}
