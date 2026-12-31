import json,sys,os
only=sys.argv[1:];sys.argv=['x']
R='/home/claude/mikearnold864-hue.github.io/';sys.path.insert(0,R+'tools/voices')
import build as B
from script import L,out,KEEP
B.CAST.update({'pilate':({'bm_lewis':.6,'am_onyx':.4},.92,.98,0),'angel':({'am_puck':.5,'am_michael':.5},.88,1.04,0),'thomasd':({'am_eric':.6,'am_liam':.4},.84,.99,0),'jesus':({'am_michael':.7,'am_liam':.3},.86,.96,0),'peter':({'am_onyx':.45,'am_fenrir':.55},.98,1.02,0),'andrew':({'am_puck':.6,'am_adam':.4},.92,1,0),'son':({'am_puck':.5,'am_liam':.5},.86,1.05,0),'father':({'bm_george':.5,'am_onyx':.5},.9,.93,0)})
W={'Pilate':'pilate','Angel':'angel','Thomas':'thomasd','Scripture':'reader','Jesus':'jesus','Peter':'peter','Andrew':'andrew','Son':'son','Father':'father'}
SP={'5-4':.86,'3-5':.88,'7-2':.8,'5-6':.92,'5-7':.94,'8-4':.96}
F=R+'follow-the-steps-jesus-comes-test/';J=json.load(open(F+'script.json'));P=J['pack']
os.makedirs('mp3/voice',exist_ok=True);os.makedirs('mp3/voice2',exist_ok=True)
for k in KEEP:
    L[k]=J['lines'][k]
    for d in('voice','voice2'):
        p,o,n=P[f'{d}/{k}.mp3'];open(f'mp3/{d}/{k}.mp3','wb').write(open(F+p,'rb').read()[o:o+n])
tx='mp3/texts.json';T=json.load(open(tx)) if os.path.exists(tx) else {}
for k,v in L.items():
    if k in KEEP:continue
    for d in(['voice','voice2'] if v['who']=='Storyteller' else ['voice']):
        w=W.get(v['who']) or('grace' if d=='voice' else 'thomas');f=f'mp3/{d}/{k}.mp3';key=f'{d}/{k}'
        if os.path.exists(f) and T.get(key)==v['t'] and k not in only:continue
        B.mp3(B.line([(w,v['t'])],sp=SP.get(k,1)),f);T[key]=v['t'];json.dump(T,open(tx,'w'));print(key,flush=True)
D='/home/claude/mikearnold864-hue.github.io/follow-the-steps-jesus-dies-and-lives-test/';os.makedirs(D+'v',exist_ok=True)
for f in os.listdir(D+'v'):os.remove(D+'v/'+f)
pack={}
for d in('voice','voice2'):
    by={}
    for k in L:
        if os.path.exists(f'mp3/{d}/{k}.mp3'):by.setdefault(k.split('-')[0],[]).append(k)
    for n,ks in by.items():
        b=b''
        for k in ks:q=open(f'mp3/{d}/{k}.mp3','rb').read();pack[f'{d}/{k}.mp3']=[f'v/{d}-{n}.mp3',len(b),len(q)];b+=q
        open(D+f'v/{d}-{n}.mp3','wb').write(b)
json.dump(dict(lines=L,stops=out,pack=pack),open(D+'script.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('PACKED',len(pack),sum(os.path.getsize(D+'v/'+f) for f in os.listdir(D+'v'))//1024,'KB')
