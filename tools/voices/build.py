#!/usr/bin/env python3
"""Records the computer voices for Ark Away and Follow the Steps, and puts them in the games. See README.md.
    python3 tools/voices/build.py ark            every Noah and God line in Ark Away
    python3 tools/voices/build.py moses 3-3 3-5  only those lines
Games: ark, moses, beginnings, wanderings, promised-land, kingdoms, captivity, jesus-comes"""
import re,json,os,sys,base64,subprocess,tempfile,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../');T=tempfile.mkdtemp()
_K=None
def K():
    global _K
    if _K is None:_K=Kokoro('/root/tts/kokoro-v1.0.onnx','/root/tts/voices-v1.0.bin')
    return _K
# blend, speed, pitch, room
CAST={
 'grace':({'af_heart':.72,'af_bella':.28},.9,1,0),                       # tells the stories
 'thomas':({'am_michael':.5,'bm_george':.3,'am_fenrir':.2},.88,.97,0),   # the other storyteller a family can pick
 'noah':({'am_michael':.5,'bm_george':.3,'am_fenrir':.2},.79,.97,0),      # the Thomas voice, slower: warm and friendly, reading to a small child
 'god':({'bm_george':.4,'am_onyx':.3,'am_michael':.3},.975,.77,1),       # strong and deep, never harsh. Mike asked for 1.25 times the first speed (.78)
 'reader':({'bm_george':.6,'bm_daniel':.4},.86,1,0),                     # Bible verses
 'moses':({'am_onyx':.75,'am_michael':.25},.88,.94,0),
 'pharaoh':({'am_adam':.4,'bm_george':.35,'bm_daniel':.25},.95,.95,0),
}
FIX=[('LORD','Lord'),('’',"'"),('“',''),('”','')]
def phon(t):
    for a,b in FIX:t=t.replace(a,b)
    p=K().tokenizer.phonemize(t,'en-us')
    if t.startswith('Hooray'):p=re.sub('^h\\S*?(?=!)','huːɹˈeɪ',p)
    return p
def raw(who,t,sp=1):
    mix,s,pt,_=CAST[who];v=sum(K().get_voice_style(k)*w for k,w in mix.items()).astype('float32')
    x,sr=K().create(phon(t),voice=v,speed=float(np.clip(s*sp/pt,.5,2)),is_phonemes=True)
    i=np.where(np.abs(x)>.008)[0];x=np.r_[x[max(0,i[0]-700):i[-1]+2600]].astype('float64')
    x[:300]*=np.linspace(0,1,300);x[-1800:]*=np.linspace(1,0,1800)**1.5
    return x,sr
def shape(who,x,sr):
    _,_,pt,room=CAST[who];sf.write(T+'/a.wav',x,sr)
    low='equalizer=f=120:t=q:w=1:g=3,equalizer=f=250:t=q:w=1:g=1.5' if who=='god' else 'equalizer=f=190:t=q:w=1:g=2.2'
    echo='aecho=.9:.55:37|61|97:.13|.09|.06' if room else 'aecho=.92:.5:23|41:.07|.045'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+'/a.wav','-af',f'asetrate={int(sr*pt)},aresample=44100,highpass=f={45 if room else 65},{low},equalizer=f=3400:t=q:w=1.2:g=-1.2,equalizer=f=7800:t=q:w=1.4:g=-2.5,acompressor=threshold=-20dB:ratio=2.2:attack=12:release=160:makeup=1.6,{echo}','-ac','1','-c:a','pcm_f32le',T+'/b.wav'],check=True)
    return sf.read(T+'/b.wav')[0]
def lufs(x):
    import pyloudnorm as p
    y=np.r_[x]
    while len(y)<44100*.9:y=np.r_[y,x]
    return p.Meter(44100,block_size=.4).integrated_loudness(y)
def line(segs,target=-17,gap=.28,sp=1):
    """segs: [(who,text),...]; a number in the list is a pause in seconds"""
    out=[]
    for s in segs:
        if isinstance(s,(int,float)):out.append(np.zeros(int(44100*s)));continue
        y=shape(s[0],*raw(s[0],s[1],sp));y=y*10**((target-lufs(y))/20)
        if out and np.any(out[-1]):out.append(np.zeros(int(44100*gap)))
        out.append(y)
    y=np.concatenate(out);pk=10**(-1.5/20)
    m=np.abs(y)>pk*.8;y[m]=np.sign(y[m])*pk*(.8+.2*np.tanh((np.abs(y[m])/pk-.8)/.2))
    return y
def mp3(y,path,rate='64k'):
    sf.write(T+'/c.wav',y,44100,subtype='FLOAT');subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+'/c.wav','-ac','1','-ar','44100','-b:a',rate,'-map_metadata','-1',path],check=True)
# ---- who says what. God's own words always go to the god voice, wherever they come up
P={}  # key -> segs ; key ('moses',id) ('ark',id) (lesson,'voice/x')
S=json.load(open(R+'follow-the-steps-test/script.json'))['lines']
GOD={'2-6','3-7','3-8','3-9','4-5','4-6','4-7'}
for k,v in S.items():
    w=v['who'];P['moses',k]=[({'Moses':'moses','Pharaoh':'pharaoh'}.get(w) or('god' if k in GOD else 'reader' if w=='Scripture' else 'grace'),v['t'])]
P['moses','2-3']=[('grace','God called to him out of the bush,'),('god','Moses!'),.25,('god','Moses!')]
s=open(R+'ark-away-test/index.html').read()
L=json.JSONDecoder().raw_decode(s[s.index('LNS={"A1"')+4:])[0]
for k,t in L.items():
    if k in('P2','Q11','R2','R10'):P['ark',k]=[('god',t)]
    elif k[0] in 'LMNOST':P['ark',k]=[('noah',t)]
for k,t in(('N2','Two! Four!'),('N3','Two! Four! Six!'),('N4','Two! Four! Six! Eight!')):
    q=[]
    for w in t.split():q+=[('noah',w),.32]
    P['ark',k]=q[:-1]
P['ark','S13']=[('noah','Yum!'),.1,('noah','Yum!')]
for l,ks in {'beginnings':['3-v','5-v','7-v'],'wanderings':['1-v','2-v','3-v','4-v','5-v'],'promised-land':['1-v'],'kingdoms':['4-v'],'captivity':['2-v'],'jesus-comes':['7-v']}.items():
    J=json.load(open(R+f'follow-the-steps-{l}-test/script.json'))['lines']
    for k in ks:P[l,f'voice/{k}']=[('god',J[k]['t'])]
Q={('beginnings','1-2'):['God said,','Let there be light,','and there was light!'],('beginnings','2-3'):['Then they were ashamed, and they hid from God. God called out,','Where are you?'],('promised-land','1-1'):['Moses had died, and God chose Joshua to lead his people. God told him,','Be strong, and very brave. I will be with you.']}
J=json.load(open(R+'follow-the-steps-wanderings-test/script.json'))
for n,c in enumerate(J['ten']):
    a=J['lines'][f'c-{n+1}']['t'];x,y=a.split(c['v']);Q['wanderings',f'c-{n+1}']=[x.strip(),c['v'],y.strip()]
for (l,k),q in Q.items():
    for d,w in(('voice','grace'),('voice2','thomas')):P[l,f'{d}/{k}']=[(w if i%2==0 else 'god',t) for i,t in enumerate(q)]
# ---- record, then put the lines in the games
def ms(b):
    open(T+'/m.mp3','wb').write(b);return round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',T+'/m.mp3'],capture_output=True,text=True,check=True).stdout)*1000)
def main(game,ids):
    ks=[k for l,k in P if l==game and(not ids or k in ids)]
    if not ks or set(ids)-set(ks):raise SystemExit(f'{game}: unknown line {sorted(set(ids)-set(ks))}, or a line this tool leaves alone')
    new={}
    for k in ks:
        mp3(line(P[game,k]),T+'/n.mp3','80k' if game=='moses' else '64k');new[k]=open(T+'/n.mp3','rb').read();print(game,k,flush=True)
    if game=='ark':
        f=R+'ark-away-test/index.html';s=open(f,encoding='utf8').read();D=json.JSONDecoder()
        i=s.index('const VO=')+9;VO,e=D.raw_decode(s[i:]);j=s.index('VD={',i)+3;VD,e2=D.raw_decode(s[j:])
        for k,b in new.items():VO[k]=base64.b64encode(b).decode();VD[k]=ms(b)
        s=s[:j]+json.dumps(VD)+s[j+e2:];s=s[:i]+json.dumps(VO)+s[i+e:];open(f,'w',encoding='utf8').write(s)
    elif game=='moses':
        for k,b in new.items():open(R+f'follow-the-steps-test/voice/{k}.mp3','wb').write(b)
    else:
        F=R+f'follow-the-steps-{game}-test/';raw=open(F+'script.json',encoding='utf8').read();J=json.loads(raw);K=J['pack'];new={k+'.mp3':b for k,b in new.items()};assert all(k in K for k in new)
        B={p:open(F+p,'rb').read() for p in {q[0] for q in K.values()}};data={k:new.get(k) or B[q[0]][q[1]:q[1]+q[2]] for k,q in K.items()}
        for p in B:
            b=b''
            for k in sorted((k for k in K if K[k][0]==p),key=lambda k:K[k][1]):K[k]=[p,len(b),len(data[k])];b+=data[k]
            if b!=B[p]:open(F+p,'wb').write(b)
        open(F+'script.json','w',encoding='utf8').write(json.dumps(J,ensure_ascii=False,separators=(',',':'))+('\n' if raw.endswith('\n') else ''))
if __name__=='__main__':
    if len(sys.argv)<2:raise SystemExit(__doc__)
    main(sys.argv[1],sys.argv[2:])
