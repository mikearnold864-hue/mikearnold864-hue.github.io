#!/usr/bin/env python3
"""Makes the Spanish copy of Ark Away from ark-away-test/index.html, so it always follows the English game. The words are in words.py.
    python3 tools/spanish/build.py voices [ids]   records the Spanish lines into tools/spanish/voice
    python3 tools/spanish/build.py page OUT.html  writes one self-contained page
Voices need the same setup as tools/voices (see its README)."""
import re,json,os,sys,base64,subprocess
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../../';sys.path[:0]=[H]
import words as W
V=H+'/voice/';b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
GOD={'P2','Q11','R2','R10'};who=lambda k:'god' if k in GOD else 'noe' if k[0] in 'LMNOST' else 'gracia'
# blend, speed, pitch, room: a warm Spanish storyteller, and Spanish cousins of the English Noah and God
CAST={'gracia':({'ef_dora':1},.92,1,0),'noe':({'em_alex':.65,'am_michael':.35},.74,.97,0),'god':({'em_alex':.45,'am_onyx':.35,'bm_george':.2},.95,.8,1)}
def voices(ids):
    import importlib.util as u
    sp=u.spec_from_file_location('v',H+'/../voices/build.py');b=u.module_from_spec(sp);sp.loader.exec_module(b)
    b.CAST.update(CAST)
    b.phon=lambda t:b.K().tokenizer.phonemize(re.sub('[“”]','',t.replace('SEÑOR','Señor')),'es-419')
    os.makedirs(V,exist_ok=True)
    for k in ids:b.mp3(b.line([(who(k),W.L[k])]),V+k+'.mp3')
def swap(s,a,b,need=True):
    if a not in s:
        if need:sys.exit('not found: '+a[:90])
    return s.replace(a,b)
def page(out):
    s=open(R+'ark-away-test/index.html').read();d=json.JSONDecoder()
    def blob(name):
        i=s.index(name)+len(name);v,n=d.raw_decode(s[i:]);return i,i+n,v
    i,j,vo=blob('const VO=');a,b,en=blob('LNS=');x,y,vd=blob('},VD=');assert j<a<y
    assert set(en)|{'U'+k for k in W.BOOK}==set(W.L),set(en)^set(W.L)
    head,tail=s[:i],s[y:]
    dur=lambda p:round(1000*float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout))
    data=json.dumps({k:b64(V+k+'.mp3') for k in W.L})+s[j:a]+json.dumps(W.L,ensure_ascii=False)+s[b:x]+json.dumps({k:dur(V+k+'.mp3') for k in W.L})
    # quoted lines: whole, then the halves the code joins together
    M=dict(W.Q)
    for k,t in en.items():M[t]=W.L[k]
    for n,t in enumerate(W.END):M[en[f'O{n+1}'].replace('All aboard! ','')]=t
    allq=re.findall(r"'((?:[^'\\\n]|\\.)*)'",re.sub(r'[A-Za-z0-9+/=]{300,}','',tail))
    for n,(p,q) in enumerate(W.K):
        t=en[f'K{n+1}'];hit=[z for z in allq if z and t.startswith(z+' ') and t[len(z)+1:] in allq];assert hit,t
        M[hit[0]]=p;M[t[len(hit[0])+1:]]=q
    M['That’s our story! Thank you for helping me, my friend!']=W.L['S36']
    def lit(m):
        t=m[1];r=re.match(r'^((?:1 )?[A-Z][a-z]+) (\d+:\d+)$',t)
        if r:return f"'{W.REFS.get(r[1],r[1])} {r[2]}'"
        return f"'{M[t]}'" if t in M else m[0]
    for a_,b_ in W.X:
        n=(a_ in head)+(a_ in tail)
        if not n:sys.exit('not found: '+a_[:90])
        head,tail=head.replace(a_,b_),tail.replace(a_,b_)
    head,k=head[:head.index('<script>{')],head[head.index('<script>{'):]
    q=re.compile(r"'((?:[^'\\\n]|\\.)*)'")
    k=re.sub(r"(?<=n:)'[^'\n]*'",lambda m:lit(q.match(m[0])),k);tail=q.sub(lit,tail)
    k=re.sub(r"p:'(\w+)'",lambda m:next((f"p:'{p}',n:'{n}',o:'{o}',w:'{w}'" for e,(n,p,o,w) in W.AN.items() if m[1] in(e,e+'s')),m[0]),k)
    p2=tail
    for e,(n,p,o,w) in W.AN.items():p2=re.sub(rf"(?<=\b{e}:{{)p:'\w+'",f"p:'{p}',n:'{n}',o:'{o}',w:'{w}'",p2)
    page=head+k+data+p2
    # one file: engine, font, sticker book and pictures all inside
    bk=open(R+'stickers/book.js').read();i=bk.index('var BOOK = ')+11;books,n=d.raw_decode(bk[i:]);ark=next(z for z in books if z['id']=='ark')
    ch=['Construye el arca','De dos en dos','Hora de comer','Cuarenta días de lluvia','La palomita','El arcoíris'];qa=[W.K[z] for z in(0,5,9,11,12,13)]
    ark|={'name':'El arca de Noé','ask':'Para conversar','s':[[ch[z],f'a{z+1}',*qa[z]] for z in range(6)]}
    bk=bk[:i]+json.dumps([ark],ensure_ascii=False)+bk[i+n:]
    for a_,b_ in W.B:bk=swap(bk,a_,b_)
    pics={f'a{z}':'data:image/svg+xml;base64,'+b64(R+f'stickers/a{z}.svg') for z in range(1,7)}
    bk=swap(bk,"return '/stickers/' + k + '.svg';",'return '+json.dumps(pics)+'[k];')
    page=re.sub(r'<script>/\* older browsers.*?</script>','',page)
    page=swap(page,'<script src="/stickers/book.js"></script>','<script>'+bk.replace('</script','<\\/script')+'</script>')
    page=swap(page,'<script src="three.min.js"></script>','<script>'+open(R+'ark-away-test/three.min.js').read().replace('</script','<\\/script')+'</script>')
    page=re.sub(r'url\((["\']?)outfit\.woff2\1\)','url(data:font/woff2;base64,'+b64(R+'ark-away-test/outfit.woff2')+')',page)
    page=re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>','',page);page=re.sub(r'<link rel="icon"[^>]*>','<link rel="icon" href="data:image/png;base64,'+b64(R+'ark-away-test/icon-192.png')+'">',page)
    page=re.sub(r"<script>if\('serviceWorker'in.*?</script>",'',page)
    page=re.sub(r'<meta name="claude:search"[^>]*>','<meta name="claude:search" content="Ark Away en español: un juego 3D del arca de Noé para niños pequeños. Spanish test copy.">',page)
    open(out,'w').write(page);print(out,len(page))
if __name__=='__main__':
    if sys.argv[1]=='page':page(sys.argv[2])
    else:voices(sys.argv[2:] or list(W.L))
