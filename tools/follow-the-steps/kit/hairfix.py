# hairfix.py : long hair and head cloths rest on the back, never in it (wind from behind, or looking up). Safe to run twice
import glob,re
P=[(" transformed += wl * f * (.82 + .18 * g1) + (nn * (g1 * .5 + g2 * .16) + vec3(0., 1., 0.) * (.25 * wm + g2 * .05)) * f * (.04 + wm * .3) * sc;",None),
("const df = (o.flow ? '#define FLOW","const df = (o.back ? '#define BACK\\n' : '') + (o.flow ? '#define FLOW")]
src=open('/home/claude/mikearnold864-hue.github.io/follow-the-steps-the-letters-and-revelation-test/people.js',encoding='utf8').read()
i=src.index(' vec3 dd = wl');j=src.index(' transformed += dd;')+len(' transformed += dd;');new=src[i:j]
for f in sorted(glob.glob('/home/claude/mikearnold864-hue.github.io/follow-the-steps*/people.js')):
    s=open(f,encoding='utf8').read()
    if '#ifdef BACK' in s: print('has it',f.split('/')[-2]);continue
    ok=s.count(P[0][0])==1 and s.count(P[1][0])==1 and 'strandHair = (n, c)' in s and "std('hc' + o.cloth" in s
    if not ok: print('SKIP',f.split('/')[-2],s.count(P[0][0]),s.count(P[1][0]));continue
    s=s.replace(P[0][0],new).replace(*P[1])
    for k in ("strandHair = (n, c)","std('hc' + o.cloth"):
        a=s.find(k);b=s.find("{ flow: 1 }",a);assert 0<b-a<900,(f,k,b-a);s=s[:b]+"{ flow: 1, back: 1 }"+s[b+11:]
    open(f,'w',encoding='utf8').write(s);print('fixed',f.split('/')[-2])
