#!/usr/bin/env python3
"""Makes /stickers from the lessons themselves, so a sticker always matches its stop. Run after adding a lesson or changing a stop, picture or voice line:
    python3 tools/stickers/build.py          pictures, words and the voice lines cut from the lessons
    python3 tools/stickers/build.py tts      also records the book's own lines again (needs the Kokoro voice files, see README)"""
import json,re,os,sys,subprocess,shutil
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'../..');OUT=os.path.join(ROOT,'stickers')
# id, name on the tab, color, letter for the files, folder. New lessons go in here, in the order the tabs should show
LESSONS=[('beginnings','Beginnings','#12707d','b','follow-the-steps-beginnings-test'),('moses','Deliverance','#b93222','m','follow-the-steps-test'),('wanderings','Wanderings','#a34a0c','w','follow-the-steps-wanderings-test'),('promised-land','Promised Land','#5b3f9e','p','follow-the-steps-promised-land-test'),('kingdoms','Kingdoms','#7d5a00','k','follow-the-steps-kingdoms-test'),('captivity','Captivity','#8a3a5c','e','follow-the-steps-captivity-test'),('jesus-comes','Jesus Comes','#1f5f9e','j','follow-the-steps-jesus-comes-test'),('jesus-ministers','Jesus Ministers','#1b6b52','n','follow-the-steps-jesus-ministers-test'),('jesus-dies-and-lives','Jesus Dies and Lives','#8f3a1f','d','follow-the-steps-jesus-dies-and-lives-test'),('the-church-begins','The Church Begins','#6b2f7a','h','follow-the-steps-the-church-begins-test'),('the-letters-and-revelation','Letters and Revelation','#1d5a7c','r','follow-the-steps-the-letters-and-revelation-test')]
# Ark Away has no hand signals: word, picture, what God did, and the question from the end of its chapter
ARK=dict(id='ark',name='Noah’s Ark',color='#2a5fa8',ask='Talk about it',v=['x'],s=[['Build the ark','a1','Noah listened to God, and he did what God asked.','Who can you listen to today?'],['Two by two','a2','God took care of every animal, two by two.','Who can you help take care of today?'],['Feeding time','a3','God is glad when we take good care of animals.','How can you be gentle with an animal?'],['Forty days of rain','a4','God never forgot Noah, and he never forgets you.','Who can you pray for today?'],['The little dove','a5','When the rain stopped, Noah thanked God.','What are you thankful for today?'],['The rainbow','a6','When God makes a promise, he always keeps it.','What colors can you see in the rainbow?']])
SAY={'earn':'You earned a sticker! Tap it, to put it in your book.','c1':'Hooray!','c2':'Well done!','c3':'You did it!','c4':'Way to go!','c5':'Beautiful!','full':'Hooray! You filled the whole page!'}
for q in ARK['s']:SAY[q[1]+'x']=f'{q[0]}. {q[2]} {q[3]}'
CAST={'voice':({'af_heart':.72,'af_bella':.28},.9,1),'voice2':({'am_michael':.5,'bm_george':.3,'am_fenrir':.2},.88,.97)} # Grace, Thomas
for d in('voice','voice2'):os.makedirs(f'{OUT}/{d}',exist_ok=True)
book=[]
for id,name,color,c,folder in LESSONS:
    F=f'{ROOT}/{folder}';a=open(F+'/app.js',encoding='utf8').read();S=json.load(open(F+'/script.json',encoding='utf8'));P=S.get('pack',{})
    i=a.index('const ICON = [');icons=json.loads(subprocess.run(['node','-e','const ic=b=>b;'+a[i:a.index('];',i)+2]+';process.stdout.write(JSON.stringify(ICON))'],capture_output=True,text=True,check=True).stdout);assert len(icons)==len(S['stops']),(id,len(icons))
    m=re.search(r'<defs>(<linearGradient id="i.*?)</defs>',a,re.S);defs=dict(re.findall(r'(?=<linearGradient id="(\w+)")(<linearGradient.*?</linearGradient>)',m[1],re.S))
    def clip(v,line):
        k=f'{v}/{line}.mp3'
        if k in P:f,o,n=P[k];return open(f'{F}/{f}','rb').read()[o:o+n]
        for d in(v,'voice'):
            if os.path.exists(f'{F}/{d}/{line}.mp3'):return open(f'{F}/{d}/{line}.mp3','rb').read()
        raise SystemExit(f'{id}: no voice line {line}')
    st=[]
    for n,s in enumerate(S['stops']):
        k=f'{c}{n+1}';b=icons[n];g=''.join(defs[x] for x in dict.fromkeys(re.findall(r'url\(#(i\w+)\)',b)) if x in defs)
        open(f'{OUT}/{k}.svg','w',encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="288" height="288"><defs>{g}</defs>{b}</svg>')
        for v in CAST:
            for x,l in(('b','back'),('m','motion')):open(f'{OUT}/{v}/{k}{x}.mp3','wb').write(clip(v,s[l]))
        st.append([s['word'],k,s['sum'],s['move']])
    book.append(dict(id=id,name=name,color=color,ask='Do the hand signal',s=st))
for q in ARK['s']:shutil.copy(f'{HERE}/art/{q[1]}.svg',OUT)
shutil.copy(f'{HERE}/art/trixon.png',OUT) # the small T logo in the corner of every page
book.append(ARK)
if 'tts' in sys.argv:
    import numpy as np,soundfile as sf
    from kokoro_onnx import Kokoro
    K=Kokoro('/root/tts/kokoro-v1.0.onnx','/root/tts/voices-v1.0.bin')
    for d,(mix,sp,pt) in CAST.items():
        v=sum(K.get_voice_style(k)*w for k,w in mix.items()).astype('float32')
        for k,t in SAY.items():
            if len(sys.argv)>2 and k not in sys.argv[2:]:continue
            ph=K.tokenizer.phonemize(t.replace('’',"'"),'en-us');ph=re.sub('bjˈuːɾ[iɪ]f','bjˈuːtəf',ph);ph=re.sub('^h\\S*?(?=!)','huːɹˈeɪ',ph) if t.startswith('Hooray') else ph;x,sr=K.create(ph,voice=v,speed=sp/pt*(.9 if t.startswith('Hooray') else 1),is_phonemes=True);i=np.where(np.abs(x)>.008)[0];x=np.r_[x[max(0,i[0]-700):i[-1]+2600]];x[:300]*=np.linspace(0,1,300);x[-1800:]*=np.linspace(1,0,1800)**1.5;sf.write('/tmp/x.wav',x,sr)
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/x.wav','-af',f'asetrate={int(sr*pt)},aresample=44100,highpass=f=65,equalizer=f=190:t=q:w=1:g=2.2,equalizer=f=3400:t=q:w=1.2:g=-1.2,equalizer=f=7800:t=q:w=1.4:g=-2.5,acompressor=threshold=-20dB:ratio=2.2:attack=12:release=160:makeup=1.6,aecho=.92:.5:23|41:.07|.045,loudnorm=I=-17:TP=-1.5:LRA=9','-ac','1','-ar','44100','-b:a','64k',f'{OUT}/{d}/{k}.mp3'],check=True);print(d,k,round(len(x)/sr/pt,1),'s')
for d in CAST:
    for k in SAY:assert os.path.exists(f'{OUT}/{d}/{k}.mp3'),f'{d}/{k}: run with tts'
js=open(HERE+'/engine.js',encoding='utf8').read().replace('/*BOOK*/[]',json.dumps(book,ensure_ascii=False,separators=(',',':')))
open(OUT+'/book.js','w',encoding='utf8').write(js)
# what each game saves so the book opens without a connection
L=['/stickers/book.js','/stickers/trixon.png']+[f"/stickers/{q[1]}.svg" for b in book for q in b['s']]+[f'/stickers/voice/{k}.mp3' for k in('earn','c1','c2','c3','c4','c5','full')]
open(OUT+'/files.js','w').write('self.STICKERS='+json.dumps(L)+';\n');print(len(L)-9,'stickers')
