# ap.sh <lesson folder>... : puts the kneeling and sitting fixes into the lesson's original people.js
cd /home/claude/mikearnold864-hue.github.io; for L in "$@"; do P=$L/people.js; git show ${REF:-43391c838c5bd93802f380d5c39851c20e28c585}:$P > $P; python3 /home/claude/l5/legs.py $P && node --check $P; done
