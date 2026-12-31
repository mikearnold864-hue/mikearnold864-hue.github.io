# plall.sh "lesson from to w h" ... : at most 4 at once, real play-throughs
cd /home/claude/l5; n=0; for r in "$@"; do set -- $r; LES=$1 SEC=300 timeout 420 node playl.cjs $4 $5 /tmp/w/pl/$1-$2 $2 $3 > /tmp/w/pl/$1-$2.txt 2>&1 & n=$((n+1)); [ $((n%4)) = 0 ] && wait; done; wait; echo done
