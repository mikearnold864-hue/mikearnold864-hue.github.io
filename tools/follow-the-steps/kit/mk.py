import re,os,shutil
R='/home/claude/mikearnold864-hue.github.io/';A=R+'follow-the-steps-jesus-comes-test/';D=R+'follow-the-steps-jesus-dies-and-lives-test/'
L=open('/home/claude/l3/base_world.js',encoding='utf8').read().split('\n')
f=lambda s:next(i for i,l in enumerate(L) if l.startswith(s))
a=f('/* 1. The Long Wait');b=f('let kid = 0, walker');e=f('const POSE = [');c=f('function clearPose()')
eng='\n'.join(L[:a]);tail1='\n'.join(L[b:e]);tail2='\n'.join(L[c:])
def rep(s,o,n,k=1):
    assert s.count(o)==k,(s.count(o),o[:90]);return s.replace(o,n)
def line(s,start,new):
    i=s.index('\n'+start)+1;j=s.index('\n',i);return s[:i]+new+s[j:]
eng=re.sub(r"  const GR = \[\[.*?\]\]\.map","  const GR = [['#c4ae76', .5], ['#c8ae7c', .3], ['#8f8a5a', .66], ['#cbb48a', .04], ['#c2aa78', .3], ['#bfb07a', .46], ['#b9ae76', .55], ['#c4ae76', .6]].map",eng,1)
eng=line(eng,'const FOGC',"const FOGC = ['#cfd8d2', '#d8d2b0', '#38456f', '#e4cda0', '#7f8a90', '#dcb58a', '#d6d8c4', '#c8c8bc'].map(lin), DAY = [1, 1, .26, .96, .6, .92, 1, .92];")
eng=line(eng,'const MOOD = [[',"const MOOD = [['#5aa6d6', '#f2ead2', .62, 1.72, 0, '#fff0d0'], ['#4fa3da', '#e8f2dc', .64, 1.7, 0, '#fff2d4'], ['#0a1232', '#4c5c98', .56, .74, 1, '#a9b8ff'], ['#7a9cc4', '#f0c8a4', .62, 1.6, 0, '#ffd9a0'], ['#4a4e58', '#8a9094', .6, .62, .2, '#cdd8ea'], ['#c88a5a', '#f4c890', .56, 1.36, .04, '#ffbf80'], ['#7fb8dc', '#ffeccc', .62, 1.64, 0, '#ffeccc'], ['#6f94ae', '#e2dccb', .62, 1.34, 0, '#fff0dc']].map(m => [new THREE.Color(m[0]), new THREE.Color(m[1]), m[2], m[3], m[4], lin(m[5])]);")
eng=rep(eng,'rnd(98, 196) : rnd(40, 98)','rnd(112, 196) : rnd(112, 140)')
eng=rep(eng,'z = i % 3 ? rnd(-24, -11) : rnd(6, 11)','z = i % 3 || Math.abs(x - 120) < 15 ? rnd(-24, -11) : rnd(6, 11)')
eng=rep(eng,'// Beginnings: eight places along one walk','// Jesus Dies and Lives: eight places along one walk')
S='/home/claude/l3/src/';rd=lambda n:open(S+n,encoding='utf8').read().rstrip('\n')
STUB="BUILD[%d] = function* () { const i = %d; S[i] = { tap: 1, wt: 1, hot: () => tgt(i, 0, 1, -5), sky: () => 1, wide: [0, 1.7, -5, 3.4, 0, .18], shots: Array(8).fill([0, 1.7, -5, 3.4, 0, .18]) }; };"
sc=[rd(f's{n}.js') if os.path.exists(S+f's{n}.js') else STUB%(n-1,n-1) for n in range(1,9)]
poses=rd('pose.js') if os.path.exists(S+'pose.js') else '\n'.join(L[e:c])
tail2=re.sub(r"const TALL = \{.*?\};",rd('tall.js') if os.path.exists(S+'tall.js') else 'const TALL = {};',tail2,1)
tail2=rep(tail2,"w = pose === 7 || pose === 3 ? 1.42 : 1.34","w = pose === 0 ? 1.62 : pose === 4 || pose === 7 ? 1.46 : 1.34")
eng=rep(eng,'const kidProps = () => { };','let kidProps = () => { };')
tail2=rep(tail2,'if (raw < .5) step(Math.min(.066, sdt));','step(raw < .5 ? Math.min(.066, sdt) : .066); /* a very slow device still moves on */')
from ground import fix
import engfix
for o,n in engfix.FIX:
    if o in eng:eng=rep(eng,o,n)
    elif o in tail1:tail1=rep(tail1,o,n)
    else:tail2=rep(tail2,o,n)
eng=engfix.lend(eng)
eng=rep(eng,"light: o.light || 1.4","light: o.light === undefined ? 1.4 : o.light")
# the picture starts and stops softly when it moves between shots
tail2=rep(tail2,"C[n] = lerp(C[n], v, n === 'x' && moving ? 1 - Math.exp(-4 * dt) : k);","{ if (jump) { C[n] = v; CV[n] = 0; } else { const o = n === 'x' && moving ? 7 : 3.7, d = C[n] - v, q = ((CV[n] || 0) + o * d) * dt, e = Math.exp(-o * dt); C[n] = v + (d + q) * e; CV[n] = ((CV[n] || 0) - o * q) * e; } }")
tail2=rep(tail2,"  const k = jump ? 1 : 1 - Math.exp(-2.3 * dt); for","  for")
tail2=rep(tail2,"function aim(jump, dt = 0) {","const CV = {}; function aim(jump, dt = 0) {")
# rooms lit by lamps: one steady warm light from above gives clear, soft shadows
tail2=rep(tail2,"dim = gloom = 1; noGround","dim = gloom = 1; roomK = 0; noGround")
tail2=rep(tail2,"  clearView(); gnd.visible","  roomE = cutNow || skyJump ? roomK : lerp(roomE, roomK, 1 - Math.exp(-3 * dt)); clearView(); gnd.visible")
tail2=rep(tail2,"sun.color.copy(a[5]).lerp(b[5], k);","sun.color.copy(a[5]).lerp(b[5], k); if (roomE > .001) { sun.color.lerp(warmC, roomE); sun.intensity = lerp(sun.intensity, 1.7, roomE); hemi.intensity = lerp(hemi.intensity, .34, roomE); }")
tail2=rep(tail2,"let rkey = null;","let rkey = null; const warmC = lin('#ffd2a0');")
eng=rep(eng,"let cutNow = false;","let cutNow = false, roomK = 0, roomE = 0;")
open(D+'world.js','w',encoding='utf8').write(fix('\n'.join([eng,rd('props.js'),*sc,'',tail1,poses,tail2])))
B={0:'captivity-test/bg3',1:'captivity-test/bg0',2:'captivity-test/bg4',3:'captivity-test/bg5',4:'promised-land-test/bg3',5:'captivity-test/bg7',6:'beginnings-test/bg0',7:'captivity-test/bg2'}
for k,v in B.items():shutil.copy(R+'follow-the-steps-'+v+'.jpg',D+f'bg{k}.jpg')
