# integ.py : puts the lesson into the site: sticker book, links in every lesson, the card on the New Testament tab. Safe to run again.
import re,glob,subprocess
R='/home/claude/mikearnold864-hue.github.io/';N='follow-the-steps-the-letters-and-revelation-test';T='New Testament 5: The Letters and Revelation'
def ed(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s)
    if n!=s:open(R+p,'w',encoding='utf8').write(n);print('changed',p)
def st(s):
    if N in s:return s
    o="'the-church-begins','The\xa0Church Begins','#6b2f7a','h','follow-the-steps-the-church-begins-test')";assert s.count(o)==1
    return s.replace(o,o+f",('the-letters-and-revelation','Letters\xa0and Revelation','#1d5a7c','r','{N}')")
ed('tools/stickers/build.py',st)
def en(s):
    if "'the-letters-and-revelation'" in s:return s
    m=re.search(r"'the-church-begins': \[[^\]]*\]",s);assert m
    return s[:m.end()]+", 'the-letters-and-revelation': ['ANTIOCH', 'PHILIPPI', 'MALTA', 'ROME', 'EPHESUS', 'PATMOS']"+s[m.end():]
ed('tools/stickers/engine.js',en)
g4="${go('/follow-the-steps-the-church-begins-test/', 'New Testament 4: The Church Begins', 1)}";g5="${go('/%s/', '%s', 1)}"%(N,T)
a3='<a href="/follow-the-steps-jesus-dies-and-lives-test/">New Testament 3: Jesus Dies and Lives</a>';a4='<a href="/follow-the-steps-the-church-begins-test/">New Testament 4: The Church Begins</a>';a5=f'<a href="/{N}/">{T}</a>'
for p in sorted(glob.glob(R+'follow-the-steps*test/app.js')):
    q=p[len(R):]
    if q.startswith(N):continue
    def f(s):
        if N in s:return s
        s=re.sub('(?:'+re.escape(g4)+')+',lambda m:g4+g5,s);assert s.count(g5)==1,q;assert s.count(a4)==(q!='follow-the-steps-test/app.js'),q
        return s.replace(a4,(a3+' · ' if 'church-begins' in q and a3 not in s else '')+('' if 'church-begins' in q else a4+' · ')+a5)
    ed(q,f)
def ix(s):
    if N in s:return s
    m=re.search(r'<a class="g" href="/follow-the-steps-the-church-begins-test/".*?</a>',s,re.S);assert m
    c=f'<a class="g" href="/{N}/" style="--c:#1D5A7C;--e:#FFC533"><img src="the-letters-and-revelation.png" alt="" width="96" height="96"><span><b>Follow the Steps: The Letters and Revelation</b><small>New Testament 5. From Paul’s first journey to the day God makes all things new, in eight stops with hand signals.</small></span><i>Play</i></a>'
    return s[:m.end()]+c+s[m.end():]
ed('index.html',ix)
print(subprocess.run(['python3','tools/stickers/build.py'],cwd=R,capture_output=True,text=True))
