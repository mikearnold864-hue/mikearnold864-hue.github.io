# puts the shared fixes into the lessons that are already online
import engfix,sys
R='/home/claude/mikearnold864-hue.github.io/follow-the-steps-'
for l in sys.argv[1:]:
    p=R+l+'/world.js';s=open(p,encoding='utf8').read();did=[]
    for o,n in engfix.FIX:
        if s.count(o)==1:s=s.replace(o,n);did.append('ok')
        else:did.append(s.count(o))
    try:
        s=engfix.lend(s);did.append('lend')
        if 'cutNow' not in s:raise SystemExit('no cutNow '+l)
    except (AssertionError,ValueError) as e:did.append('nolend')
    if s.count("light: o.light || 1.4")==1:s=s.replace("light: o.light || 1.4","light: o.light === undefined ? 1.4 : o.light");did.append('light')
    open(p,'w',encoding='utf8').write(s)
    p=R+l+'/people.js';q=open(p,encoding='utf8').read()
    for f in (engfix.people,engfix.arms,engfix.full,engfix.hands):
        try:q=f(q);did.append(f.__name__)
        except AssertionError:did.append('no '+f.__name__)
    open(p,'w',encoding='utf8').write(q);print(l,did)
