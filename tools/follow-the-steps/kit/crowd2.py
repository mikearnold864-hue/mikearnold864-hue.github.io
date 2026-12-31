# crowd2.py <world.js> : puts the people-with-faces crowd (from src/props4.js) into Jesus Ministers
import sys,re
s=open('/home/claude/l5/src/props4.js',encoding='utf8').read();a=s.index("// Background people: eight");b=s.index("// One person hands something");e="par.add(g); return g; };\n"
W=sys.argv[1];t=open(W,encoding='utf8').read()
if "// Background people: eight" in t:i=t.index("// Background people: eight");j=t.index(e,t.index("const crowdM = function"))+len(e)
else:i=t.index("const crowdM = (par, spots)");j=t.index("return g; };\n",i)+13
t=t[:i]+s[a:b]+t[j:];t=re.sub(r"(?<!yield\* )\bcrowdM\((?!par)","yield* crowdM(",t);open(W,'w',encoding='utf8').write(t)
