import sys,re,os,json,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,'/home/claude/mikearnold864-hue.github.io/tools/voices');import build as B
from pocketsphinx import Decoder,get_model_path
mp=get_model_path();mp=mp if os.path.exists(mp+'/en-us/en-us') else mp
def dec(**k):return Decoder(samprate=16000,loglevel='FATAL',**k)
import glob
lmphone=glob.glob(mp+'/en-us/*phone*');hmm=glob.glob(mp+'/en-us/en-us')[0]
A=dec(hmm=hmm,allphone=lmphone[0],lw=2.0,beam=1e-20,pbeam=1e-20);W=dec()
def pcm(f):return subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','16000','-af','adelay=250,apad=pad_dur=0.25','-f','s16le','-'],capture_output=True).stdout
def al(f,text):
    b=pcm(f);W.set_align_text(text);W.start_utt();W.process_raw(b,full_utt=True);W.end_utt()
    try:W.set_alignment();W.start_utt();W.process_raw(b,full_utt=True);W.end_utt();r=[]
    except Exception as e:return str(e)
    for w in W.get_alignment():
        if w.name.startswith('beautiful'):r=[(p.name,p.duration*10,p.score) for p in w]
    W.activate_search();return r
def ph(f):
    b=pcm(f);A.start_utt();A.process_raw(b,full_utt=True);A.end_utt();return ' '.join(s.word for s in A.seg())
R='/home/claude/mikearnold864-hue.github.io/'
def clip(l,k):
    F=R+f'follow-the-steps-{l}-test/';p,o,n=json.load(open(F+'script.json'))['pack'][k+'.mp3'];g='/tmp/w/c.mp3';open(g,'wb').write(open(F+p,'rb').read()[o:o+n]);return g
if __name__=='__main__':
    for v in('voice','voice2'):
        g=R+f'stickers/{v}/c5.mp3';print(v,'c5',ph(g),al(g,'beautiful'))
        for l,k,t in(('beginnings','2-1','god put adam and eve in a beautiful garden they could eat from every tree except one'),('captivity','2-1',"then judah in the south stopped listening too the king of babylon came he broke down jerusalem's walls and burned god's beautiful temple"),('kingdoms','5-4','solomon built a beautiful temple for god it took seven years')):
            g=clip(l,f'{v}/{k}');q=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',g],capture_output=True,text=True).stdout.strip();print(v,l,q,ph(g),al(g,t))
    orig=B.K().tokenizer.phonemize
    for name,p in(('now','bjˈuːɾifəl'),('t','bjˈuːtəfəl'),('flap','bjˈuːɾəfəl'),('I','bjˈuːɾɪfəl'),('ti','bjˈuːtɪfəl')):
        for w in('grace','thomas'):
            for tt,al_t in(('Beautiful!','beautiful'),('Solomon built a beautiful temple for God. It took seven years!','solomon built a beautiful temple for god it took seven years')):
                B.phon=lambda t,p=p:orig(t,'en-us').replace('bjˈuːɾifəl',p)
                f=f'/tmp/w/{name}_{w}_{len(tt)}.mp3';B.mp3(B.line([(w,tt)]),f);print(name,w,ph(f)[:130],'|',al(f,al_t))
