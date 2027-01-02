#!/usr/bin/env python3
"""Records the computer voices for Ark Away and Follow the Steps, and puts them in the games. See README.md.
    python3 tools/voices/build.py ark            every Noah line in Ark Away
    python3 tools/voices/build.py moses 3-3 3-5  only those lines
Games: ark, ark-es (only the four verses where God speaks, in Spanish), moses, beginnings, wanderings, promised-land, kingdoms, captivity, jesus-comes, jesus-ministers, jesus-dies-and-lives, the-church-begins, the-letters-and-revelation"""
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
 'dora':({'ef_dora':1},.9,1,0),                                          # the storyteller in Spanish Ark Away. She reads every verse
 'reader':({'bm_george':.6,'bm_daniel':.4},.86,1,0),                     # Bible verses
 'moses':({'am_onyx':.75,'am_michael':.25},.88,.94,0),
 'pharaoh':({'am_adam':.4,'bm_george':.35,'bm_daniel':.25},.95,.95,0),
 'jesus':({'am_michael':.7,'am_liam':.3},.86,.96,0),                     # matched by measurement to his lines in Jesus Comes
 'peter':({'am_onyx':.45,'am_fenrir':.55},.98,1.02,0),'andrew':({'am_puck':.6,'am_adam':.4},.92,1,0),'son':({'am_puck':.5,'am_liam':.5},.86,1.05,0),'father':({'bm_george':.5,'am_onyx':.5},.9,.93,0),
}
# how Noah says it, from the notes in italics in the recording script. speed, pitch, how far the voice rises and falls (1 = as the computer reads it), loudness in dB
MOOD={
 'shout':(.95,1.08,1.55,1.5),    # "All aboard!" called out, the big finish
 'joy':(1.12,1.08,1.6,.5),       # excited, proud
 'warm':(1.04,1.03,1.45,0),      # big, warm and welcoming; old friends at the door
 'ask':(1.06,1.05,1.6,0),        # a real question to a child
 'count':(.95,1.03,1.4,0),       # slow and steady, so a child can count along
 'story':(1.0,1.0,1.45,-.5),     # telling a grandchild about the big adventure
 'awe':(.92,1.04,1.6,.5),        # Thomas, amazed: "My Lord and my God!"
 'soft':(.93,.97,1.3,-2),        # calm, thankful, a little hushed
}
# Noah's lines, one mood for each sentence
SAY={'L':'warm','M':'joy warm','O':'shout joy joy','T':'joy',
 'L1':'joy warm ask','L2':'joy warm','O4':'shout warm','O7':'shout soft','O13':'shout warm','O16':'shout warm','O17':'shout joy joy','O19':'shout joy ask','O20':'shout warm',
 'S1':'story ask','S2':'ask','S3':'joy','S4':'joy warm','S5':'joy warm','S6':'joy warm','S7':'ask','S8':'ask','S9':'ask','S10':'ask','S11':'ask','S12':'ask','S14':'warm',
 'S15':'joy story','S16':'count','S17':'count','S18':'joy','S19':'shout','S20':'story soft','S21':'soft joy','S22':'ask','S23':'soft warm','S24':'joy joy','S25':'joy soft','S26':'joy soft','S27':'story joy','S28':'ask',
 'S29':'joy joy','S30':'joy warm','S31':'joy joy','S32':'joy joy','S33':'joy joy','S34':'story','S35':'soft','S36':'soft','T5':'story','T6':'joy warm'}
FIX=[('LORD','Lord'),('’',"'"),('“',''),('”','')]
def phon(t,lang='en-us'):
    for a,b in FIX:t=t.replace(a,b)
    if lang=='es':return K().tokenizer.phonemize(t.replace('SEÑOR','Señor'),'es')
    p=K().tokenizer.phonemize(t,'en-us')
    p=re.sub('bjˈuːɾ[iɪ]f','bjˈuːtəf',p) # beautiful: without this the voices drop the t and say "byoo-ee-ful"
    p=re.sub('dʒ(?=ˈɔɪ)','ʤ',p);p=p.replace('ɔɪ','Y') # the "oy" sound: otherwise joy comes out as "jolly" and "a baby boy" as "a baby by" (Trixi, Jan 1 2027)
    p=p.replace('pˈɪlɚɹ ʌv fˈaɪɚ','pˈɪləɹ ˌʌv fˈIəɹ').replace('fˈaɪɚ','fˈIəɹ') # "pillar of fire": the same kind of slip as the "oy" sound, the long i in fire came out wrong (Mike, Jan 1 2027)
    p=p.replace('bɑːɹnˈɑːbəz','bˈɑːɹnəbəs');p=re.sub('fɪlˈɪpi(?!ə)','fˈɪlɪpaɪ',p);p=p.replace('sˈiːləz','sˈaɪləs') # names: BARN-a-bas, PHIL-i-pie and SY-lus (Trixi and Mike, Jan 1 2027), not barn-A-bas and Phil-I-ppi
    for a,b in(('ɡˈɛθsɪmˌeɪn','ɡɛθsˈɛməni'),('pˈɪleɪt','pˈaɪlət'),('sˈaɪsɹɚ','sˈɪsəɹə'),('sˈaɪsɹə','sˈɪsəɹə'),('næftˈɑːli','nˈæftəlˌaɪ')):p=p.replace(a,b) # geth-SEM-uh-nee, PIE-lut, SIS-er-uh, NAF-tuh-lie
    if t.startswith('Hooray'):p=re.sub('^h\\S*?(?=!)','huːɹˈeɪ',p)
    return p
def lift(x,sr,wide):
    """Widens the rise and fall of the voice around its own middle note"""
    import parselmouth;from parselmouth.praat import call
    m=call(parselmouth.Sound(x,sr),'To Manipulation',.01,60,400);t=call(m,'Extract pitch tier')
    if call(t,'Get number of points')<3:return x
    n=int(call(t,'Get number of points'));f=[call(t,'Get value at index',i+1) for i in range(n)];mid=float(np.median(f))
    q=[(call(t,'Get time from index',i+1),float(np.clip(mid*(v/mid)**wide,mid*.6,mid*2.1))) for i,v in enumerate(f)]
    call(t,'Remove points between',0,len(x)/sr+1)
    for a,v in q:call(t,'Add point',a,v)
    call([m,t],'Replace pitch tier');return call(m,'Get resynthesis (overlap-add)').values[0]
def raw(who,t,sp=1,mood=None):
    mix,s,pt,_=CAST[who];md=MOOD.get(mood,(1,1,1,0));s*=md[0];pt*=md[1];v=sum(K().get_voice_style(k)*w for k,w in mix.items()).astype('float32')
    x,sr=K().create(phon(t,'es' if who=='dora' else 'en-us'),voice=v,speed=float(np.clip(s*sp/pt,.5,2)),is_phonemes=True)
    i=np.where(np.abs(x)>.008)[0];x=np.r_[x[max(0,i[0]-700):i[-1]+2600]].astype('float64')
    if md[2]!=1:x=lift(x,sr,md[2])
    x[:300]*=np.linspace(0,1,300);x[-1800:]*=np.linspace(1,0,1800)**1.5
    return x,sr
def shape(who,x,sr,mood=None):
    _,_,pt,room=CAST[who];pt*=MOOD.get(mood,(1,1))[1];sf.write(T+'/a.wav',x,sr)
    low='equalizer=f=120:t=q:w=1:g=3,equalizer=f=250:t=q:w=1:g=1.5' if who=='god' else 'equalizer=f=190:t=q:w=1:g=2.2'
    echo='aecho=.9:.55:37|61|97:.13|.09|.06' if room else 'aecho=.92:.5:23|41:.07|.045'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+'/a.wav','-af',f'asetrate={int(sr*pt)},aresample=44100,highpass=f={45 if room else 65},{low},equalizer=f=3400:t=q:w=1.2:g=-1.2,equalizer=f=7800:t=q:w=1.4:g=-2.5,acompressor=threshold=-20dB:ratio=2.2:attack=12:release=160:makeup=1.6,{echo}','-ac','1','-c:a','pcm_f32le',T+'/b.wav'],check=True)
    return sf.read(T+'/b.wav')[0]
def clean_d(y,sr=44100):
    """Softens the breath after a last d, so "God" is never heard as "Gods" """
    from scipy.signal import butter,sosfilt
    n=int(.01*sr);hs=sosfilt(butter(4,3500,'hp',fs=sr,output='sos'),y);e=np.array([np.sqrt(np.mean(hs[i:i+n]**2)) for i in range(0,len(y)-n,n)])
    s=len(e)-45;k=s+int(np.argmax(e[s:]));i=(k-12+int(np.argmin(e[k-12:k])))*n+int(.004*sr)
    lo=sosfilt(butter(4,1800,'lp',fs=sr,output='sos'),y[i:]);z=y.copy();z[i:]=lo*.45*np.exp(-np.arange(len(lo))/(.035*sr));w=int(.004*sr);u=np.linspace(0,1,w);z[i:i+w]=y[i:i+w]*(1-u)+z[i:i+w]*u;return z
CLEAN={('jesus-dies-and-lives','voice/7-9')}  # lines that need it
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
        md=s[2] if len(s)>2 else None;y=shape(s[0],*raw(s[0],s[1],sp,md),md);y=y*10**((target+(MOOD[md][3] if md else 0)-lufs(y))/20)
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
    if k[0] in 'LMNOST': # every other line, the four verses where God speaks included, is Trixi's own recording
        q=re.findall(r'[^.!?]+[.!?]+',t);w=(SAY.get(k) or SAY.get(k[0],'warm')).split();P['ark',k]=[('noah',a.strip(),w[min(i,len(w)-1)]) for i,a in enumerate(q)]
for k,t in(('N2','Two! Four!'),('N3','Two! Four! Six!'),('N4','Two! Four! Six! Eight!')):
    q=[]
    for w in t.split():q+=[('noah',w,'count'),.32]
    P['ark',k]=q[:-1]
es=open(R+'ark-away-es-test/index.html',encoding='utf8').read();L=json.JSONDecoder().raw_decode(es[es.index('LNS={')+4:])[0]
for k in('P2','Q11','R2','R10'):P['ark-es',k]=[('dora',L[k])]
P['ark','S13']=[('noah','Yum!','joy'),.1,('noah','Yum!','warm')]
for l,ks in {'beginnings':['3-v','5-v','7-v'],'wanderings':['1-v','2-v','3-v','4-v','5-v'],'promised-land':['1-v'],'kingdoms':['4-v'],'captivity':['2-v'],'jesus-comes':['7-v']}.items():
    J=json.load(open(R+f'follow-the-steps-{l}-test/script.json'))['lines']
    for k in ks:P[l,f'voice/{k}']=[('god',J[k]['t'])]
Q={('beginnings','1-2'):['God said,','Let there be light,','and there was light!'],('beginnings','2-3'):['Then they were ashamed, and they hid from God. God called out,','Where are you?'],('promised-land','1-1'):['Now Joshua was the leader of God’s people. God told him,','Be strong, and very brave. I will be with you.']}
J=json.load(open(R+'follow-the-steps-wanderings-test/script.json'))
for n,c in enumerate(J['ten']):
    a=J['lines'][f'c-{n+1}']['t'];x,y=a.split(c['v']);Q['wanderings',f'c-{n+1}']=[x.strip(),c['v'],y.strip()]
for (l,k),q in Q.items():
    for d,w in(('voice','grace'),('voice2','thomas')):P[l,f'{d}/{k}']=[(w if i%2==0 else 'god',t) for i,t in enumerate(q)]
for l,k in(('beginnings','2-1'),('captivity','2-1'),('kingdoms','5-4')): # lines with the word beautiful
    t=json.load(open(R+f'follow-the-steps-{l}-test/script.json'))['lines'][k]['t']
    for d,w in(('voice','grace'),('voice2','thomas')):P[l,f'{d}/{k}']=[(w,t)]
# Wanderings: its first two stops (Manna and Rock), and the lines around them
for k,v in J['lines'].items():
    if k[:2] in('1-','2-') and v['who']!='Scripture' or k in('0-1','3-1','7-3'):
        w={'Father':'father','Moses':'moses'}.get(v['who'])
        for d,g in((('voice',w),) if w else (('voice','grace'),('voice2','thomas'))):P['wanderings',f'{d}/{k}']=[(g,v['t'])]
for d,w in(('voice','grace'),('voice2','thomas')):P['wanderings',d+'/7-2']=[(w,J['lines']['7-2']['t'])]  # "pillar of fire"
# Jesus Ministers: every line is recorded here, apart from the shared 9- lines, which come from Jesus Comes
SPD={'3-6':.82,'8-6':.86,'3-4':1.08,'6-7':1.06,'6-4':.94,'6-6':.92,**{f'p-{k}':.92 for k in range(1,7)}}
for k,v in json.load(open(R+'follow-the-steps-jesus-ministers-test/script.json'))['lines'].items():
    if k[0]=='9' and k not in('9-4','9-9'):continue
    w=v['who']
    for d,g in((('voice','grace'),('voice2','thomas')) if w=='Storyteller' else (('voice',{'Scripture':'reader'}.get(w,w.lower())),)):P['jesus-ministers',f'{d}/{k}']=[(g,v['t'])]
# Jesus Dies and Lives: the same, with voices for Pilate, the angel and the disciple Thomas (the storyteller Thomas is another voice)
CAST.update({'pilate':({'bm_lewis':.6,'am_onyx':.4},.92,.98,0),'angel':({'am_puck':.5,'am_michael':.5},.88,1.04,0),'thomasd':({'am_eric':.6,'am_liam':.4},.84,.99,0)})
SPX={'5-4':.86,'3-5':.88,'7-2':.8,'5-6':.92,'5-7':.94,'8-4':.96}
for k,v in json.load(open(R+'follow-the-steps-jesus-dies-and-lives-test/script.json'))['lines'].items():
    if k[0]=='9' and k not in('9-4','9-9'):continue
    w=v['who']
    for d,g in((('voice','grace'),('voice2','thomas')) if w=='Storyteller' else (('voice',{'Scripture':'reader','Thomas':'thomasd'}.get(w,w.lower())),)):P['jesus-dies-and-lives',f'{d}/{k}']=[(g,v['t'])]
for d,w in(('voice','grace'),('voice2','thomas')):P['jesus-dies-and-lives',d+'/8-7']=[(w,'So they went back to Jerusalem, full of joy!'),(w,'Soon, they would tell the whole world!')]  # two sentences, so "joy" ends cleanly
P['jesus-dies-and-lives','voice/7-9']=[('thomasd','My Lord, and my God!','awe')]  # the comma keeps the "and" clear
CAST['angel1']=({'bf_isabella':.5,'af_aoede':.5},.92,1.04,0)  # the shepherds' angel in Jesus Comes
P['jesus-comes','voice/4-3']=[('angel1','Don’t be afraid! I bring you good news of great joy, for all the people.'),('angel1','A Savior is born!')]
# ---- record, then put the lines in the games
def ms(b):
    open(T+'/m.mp3','wb').write(b);return round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',T+'/m.mp3'],capture_output=True,text=True,check=True).stdout)*1000)
def main(game,ids):
    ks=[k for l,k in P if l==game and(not ids or k in ids)]
    if not ks or set(ids)-set(ks):raise SystemExit(f'{game}: unknown line {sorted(set(ids)-set(ks))}, or a line this tool leaves alone')
    new={}
    for k in ks:
        y=line(P[game,k],sp={'jesus-ministers':SPD,'jesus-dies-and-lives':SPX}.get(game,{}).get(k.split('/')[-1],1))
        if (game,k) in CLEAN:y=clean_d(y)
        mp3(y,T+'/n.mp3','80k' if game=='moses' else '64k');new[k]=open(T+'/n.mp3','rb').read();print(game,k,flush=True)
    if game in('ark','ark-es'):
        f=R+{'ark':'ark-away-test','ark-es':'ark-away-es-test'}[game]+'/index.html';s=open(f,encoding='utf8').read();D=json.JSONDecoder()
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
# lines with names the voices said wrong, in both storytellers' voices
for l,ks in {'the-church-begins':['3-5'],'the-letters-and-revelation':['1-1','1-6','1-b','2-3','3-1','3-2','3-b'],
  'beginnings':['4-4','4-b','6-2'],
  'jesus-comes':['6-0','6-s','6-b'],'kingdoms':['1-1'],'promised-land':['3-2','5-2','5-5']}.items():
    J=json.load(open(R+f'follow-the-steps-{l}-test/script.json'))['lines']
    for k in ks:
        for d,w in(('voice','grace'),('voice2','thomas')):P[l,f'{d}/{k}']=[(w,J[k]['t'])]
for d,w in(('voice','grace'),('voice2','thomas')):P['promised-land',d+'/8-6']=[(w,'Ruth and Boaz were married, and they had a baby boy!'),(w,'One day, his grandson would be a king.'),(w,'His name was David!')]  # three sentences, so "boy" ends cleanly
if __name__=='__main__':
    if len(sys.argv)<2:raise SystemExit(__doc__)
    main(sys.argv[1],sys.argv[2:])
