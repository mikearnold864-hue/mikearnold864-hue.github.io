sed "s/follow-the-steps-the-letters-and-revelation-test/follow-the-steps-$1-test/" shot.cjs > shot_$1.cjs
TIGHT=${T-} timeout 250 node shot_$1.cjs /tmp/w/$2 "$3" $4 $5 2>&1 | grep -v "agent-pr"; python3 sheet.py /tmp/w/$2 $6 $7; rm shot_$1.cjs
