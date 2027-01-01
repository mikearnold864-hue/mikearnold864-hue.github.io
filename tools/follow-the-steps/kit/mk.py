import re,os,shutil
R='/home/claude/mikearnold864-hue.github.io/';A=R+'follow-the-steps-jesus-comes-test/';D=R+'follow-the-steps-the-letters-and-revelation-test/'
L=open('/home/claude/l5/base_world.js',encoding='utf8').read().split('\n')
f=lambda s:next(i for i,l in enumerate(L) if l.startswith(s))
a=f('/* 1. The Long Wait');b=f('let kid = 0, walker');e=f('const POSE = [');c=f('function clearPose()')
eng='\n'.join(L[:a]);tail1='\n'.join(L[b:e]);tail2='\n'.join(L[c:])
def rep(s,o,n,k=1):
    assert s.count(o)==k,(s.count(o),o[:90]);return s.replace(o,n)
def line(s,start,new):
    i=s.index('\n'+start)+1;j=s.index('\n',i);return s[:i]+new+s[j:]
eng=re.sub(r"  const GR = \[\[.*?\]\]\.map","  const GR = [['#c4ae76', .4], ['#a9b070', .75], ['#8f8a5a', .4], ['#cdbb92', .06], ['#c9ab76', .12], ['#a8b266', .5], ['#b8a684', .1], ['#8fbf5a', .22]].map",eng,1)
eng=line(eng,'const FOGC',"const FOGC = ['#cfdcdc', '#cfe0d8', '#232f5a', '#4c5866', '#e6d0a8', '#f0cfa0', '#c8b8c0', '#e8f0e0'].map(lin), DAY = [1, 1, .26, .62, 1, .95, .85, 1];")
eng=line(eng,'const MOOD = [[',"const MOOD = [['#4fa3da', '#eef0dc', .62, 1.72, 0, '#fff0d0'], ['#5ab0de', '#eef4dc', .64, 1.7, 0, '#fff2d4'], ['#0a1232', '#4c5c98', .56, .74, 1, '#a9b8ff'], ['#3a4656', '#7c8a94', .72, .8, 0, '#c8d6e6'], ['#6aa6d6', '#f6e2bc', .6, 1.66, 0, '#ffecc4'], ['#6fa6d6', '#ffdca4', .6, 1.6, 0, '#ffd898'], ['#7a8fc0', '#f4c8b0', .6, 1.4, 0, '#ffd2a8'], ['#5ab4e8', '#fff6dc', .7, 1.76, 0, '#fff6dc']].map(m => [new THREE.Color(m[0]), new THREE.Color(m[1]), m[2], m[3], m[4], lin(m[5])]);")
eng=rep(eng,'rnd(98, 196) : rnd(40, 98)','rnd(112, 196) : rnd(112, 140)')
eng=rep(eng,'z = i % 3 ? rnd(-24, -11) : rnd(6, 11)','z = i % 3 || Math.abs(x - 120) < 15 ? rnd(-24, -11) : rnd(6, 11)')
eng=rep(eng,'// Beginnings: eight places along one walk','// The Letters and Revelation: eight places along one walk')
import json,base64;MAPU='data:image/webp;base64,'+base64.b64encode(open('/home/claude/l5/src/'+'map.webp','rb').read()).decode();MAPP=json.dumps({k:[round(x,4) for x in v] for k,v in json.load(open('/home/claude/l5/src/'+'map.json')).items()})
S='/home/claude/l5/src/';rd=lambda n:open(S+n,encoding='utf8').read().rstrip('\n')
STUB="BUILD[%d] = function* () { const i = %d; S[i] = { tap: 1, wt: 1, hot: () => tgt(i, 0, 1, -5), sky: () => 1, wide: [0, 1.7, -5, 3.4, 0, .18], shots: Array(8).fill([0, 1.7, -5, 3.4, 0, .18]) }; };"
sc=[rd(f's{n}.js') if os.path.exists(S+f's{n}.js') else STUB%(n-1,n-1) for n in range(1,9)]
poses=rd('pose.js') if os.path.exists(S+'pose.js') else '\n'.join(L[e:c])
tail2=re.sub(r"const TALL = \{.*?\};",rd('tall.js') if os.path.exists(S+'tall.js') else 'const TALL = {};',tail2,1)
tail2=rep(tail2,"w = pose === 7 || pose === 3 ? 1.42 : 1.34","w = pose === 0 || pose === 6 || pose === 7 ? 1.5 : pose === 1 || pose === 2 ? 1.44 : 1.36")
eng=rep(eng,'const kidProps = () => { };','let kidProps = () => { };')
tail2=rep(tail2,'if (raw < .5) step(Math.min(.066, sdt));','step(raw < .5 ? Math.min(.066, sdt) : .066); /* a very slow device still moves on */')
eng=rep(eng,"let cutNow = false;","let cutNow = false, quake = 0;")
tail2=rep(tail2,"cam.position.y = Math.max(.6, cam.position.y);","cam.position.y = Math.max(.6, cam.position.y); if (quake > .01 && !reduce) { cam.position.x += quake * (.07 * Math.sin(now * 41) + .05 * Math.sin(now * 67)); cam.position.y += quake * .06 * Math.sin(now * 53); }")
tail2=rep(tail2,"dim = gloom = 1; noGround","dim = gloom = 1; quake = 0; noGround")
k=eng.index('\n',eng.index('const clasp = '))+1;eng=eng[:k]+"// A speaker's open hands, held out at the waist with the palms up. Use this for talking: both hands held higher set off palmsUp(), which is for praise, and bend the wrists too far\nconst offer = (a, x = .5, u = 1.36) => { const s = Math.sin(now * 1.9) * .05; for (const [h, e] of [[0, 1], [1, -1]]) { bodyAt(a, e * (x + s * .5), u + e * s * .6, .5, tcv); clasp(a, h, tcv, [e * .4, .2, .88], [e * -.1, .95, -.2], .6); } a.curlN = [.14, .14]; };\n"+eng[k:]
# shadows are redrawn every time while anyone moves, or clothes flicker on slower devices
tail2=rep(tail2,'if (s > 1 && fc++ % s === 0)','if (s > 1 && (fc++ % s === 0 || onTheMove()))')
tail2=rep(tail2,'let pn2 = 0; function frame(ms)','// On slower devices shadows are redrawn only every second or third picture. A walking person had then already stepped into their own old shadow, and the clothes flickered dark and light. So while anyone in view moves, shadows are redrawn every time\nconst onTheMove = () => { let m = false; scene.traverseVisible(o => { if (!o.isSkinnedMesh || !o.castShadow) return; const e = o.skeleton.bones[Math.min(1, o.skeleton.bones.length - 1)].matrixWorld.elements, q = o.shAt || (o.shAt = [1e9, 0, 0]); if (Math.abs(e[12] - q[0]) + Math.abs(e[13] - q[1]) + Math.abs(e[14] - q[2]) > .006) m = true; q[0] = e[12]; q[1] = e[13]; q[2] = e[14]; }); return m; };\n'+'let pn2 = 0; function frame(ms)')
from ground import fix
import engfix,engfix2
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
tail2=rep(tail2,"dim = gloom = 1; quake = 0; noGround","dim = gloom = 1; quake = 0; roomK = 0; noGround")
tail2=rep(tail2,"  clearView(); gnd.visible","  roomE = cutNow || skyJump ? roomK : lerp(roomE, roomK, 1 - Math.exp(-3 * dt)); clearView(); gnd.visible")
tail2=rep(tail2,"sun.color.copy(a[5]).lerp(b[5], k);","sun.color.copy(a[5]).lerp(b[5], k); if (roomE > .001) { sun.color.lerp(warmC, roomE); sun.intensity = lerp(sun.intensity, 1.7, roomE); hemi.intensity = lerp(hemi.intensity, .34, roomE); }")
tail2=rep(tail2,"let rkey = null;","let rkey = null; const warmC = lin('#ffd2a0');")
eng=rep(eng,"let cutNow = false, quake = 0;","let cutNow = false, quake = 0, roomK = 0, roomE = 0;")
tail2=rep(tail2,"{ wayDone(a); live(a, dt); }","{ wayDone(a); live(a, dt); if (a.aft) { const f = a.aft; a.aft = null; f(); } }")
eng=rep(eng,"const calm = L => L.forEach(a => { ","const calm = L => L.forEach(a => { a.penH = a.aft = null; ")
open(D+'world.js','w',encoding='utf8').write(engfix2.patch(fix('\n'.join([eng,rd('props.js'),rd('props4.js'),rd('props5.js').replace('%%MAPP%%',MAPP).replace('%%MAP%%',MAPU),*sc,'',tail1,poses,tail2]))))
B={0:'captivity-test/bg0',1:'beginnings-test/bg0',2:'captivity-test/bg4',3:'beginnings-test/bg2',4:'captivity-test/bg6',5:'captivity-test/bg7',6:'captivity-test/bg5',7:'captivity-test/bg0'}
for k,v in B.items():shutil.copy(R+'follow-the-steps-'+v+'.jpg',D+f'bg{k}.jpg')
