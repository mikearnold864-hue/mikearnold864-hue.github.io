import json,sys,os
only=sys.argv[1:];sys.argv=['x']
R='/home/claude/mikearnold864-hue.github.io/';sys.path.insert(0,R+'tools/voices')
import build as B
from script import L,out,KEEP
B.CAST.update({'paul':({'am_fenrir':.35,'am_eric':.65},.92,.97,0),'man':({'am_adam':.6,'am_echo':.4},.9,.98,0),'lydia':({'af_sarah':.6,'bf_emma':.4},.9,1,0),'jailer':({'bm_lewis':.5,'am_adam':.5},.92,.95,0),'angel':({'am_puck':.5,'am_michael':.5},.88,1.04,0),'stephen':({'am_liam':.6,'am_eric':.4},.86,1.02,0),'philip':({'am_puck':.45,'am_adam':.55},.93,1.03,0),'ethiopian':({'am_onyx':.5,'bm_lewis':.5},.9,.93,0),'ananias':({'bm_george':.45,'am_eric':.55},.86,.97,0)})
W={'Paul':'paul','Man':'man','Lydia':'lydia','Jailer':'jailer','Angel':'angel','Scripture':'reader','Jesus':'jesus','Peter':'peter','Stephen':'stephen','Philip':'philip','Ethiopian':'ethiopian','Ananias':'ananias','God':'god'}
SP={'7-4':.92,'8-7':.9,'3-7':1.02}
F=R+'follow-the-steps-jesus-comes-test/';J=json.load(open(F+'script.json'));P=J['pack']
os.makedirs('mp3/voice',exist_ok=True);os.makedirs('mp3/voice2',exist_ok=True)
for k in KEEP:
    L[k]=J['lines'][k]
    for d in('voice','voice2'):
        p,o,n=P[f'{d}/{k}.mp3'];open(f'mp3/{d}/{k}.mp3','wb').write(open(F+p,'rb').read()[o:o+n])
SH=os.environ.get('SH','');tx=f'mp3/texts{SH}.json';import glob;T={}
for q in glob.glob('mp3/texts*.json'):T.update(json.load(open(q)))
for k,v in L.items():
    if k in KEEP or SH and k[0] not in SH:continue
    for d in(['voice','voice2'] if v['who']=='Storyteller' else ['voice']):
        w=W.get(v['who']) or('grace' if d=='voice' else 'thomas');f=f'mp3/{d}/{k}.mp3';key=f'{d}/{k}'
        if os.path.exists(f) and T.get(key)==v['t'] and k not in only:continue
        B.mp3(B.line([(w,v['t'])],sp=SP.get(k,1)),f);T[key]=v['t'];json.dump(T,open(tx,'w'));print(key,flush=True)
if SH:sys.exit()
T={}
import glob
for q in glob.glob('mp3/texts*.json'):T.update(json.load(open(q)))
json.dump(T,open(tx,'w'))
D='/home/claude/mikearnold864-hue.github.io/follow-the-steps-the-letters-and-revelation-test/';os.makedirs(D+'v',exist_ok=True)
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
