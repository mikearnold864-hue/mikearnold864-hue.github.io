#!/bin/bash
# fz.sh name stop "line:sec,.." step cols "look,cam[,fov]" [lesson] : a film strip close up -> /tmp/w/name.jpg
cd /home/claude/l5; find /tmp/w -name "$1_[0-9][0-9][0-9].jpg" -delete; ZOOM="$6" timeout 280 node film.cjs ${7:-the-church-begins} $2 "$3" $4 $1 420 380 > /tmp/w/$1.log 2>&1; python3 strip.py $1 $5 ${PW:-300}; grep -i err /tmp/w/$1.log
