import sys,json,re,difflib,subprocess
from concurrent.futures import ProcessPoolExecutor
from pocketsphinx import Decoder
F='/home/claude/mikearnold864-hue.github.io/follow-the-steps-the-letters-and-revelation-test/';S=json.load(open(F+'script.json'));P=S['pack'];W=None
nm=lambda t:re.sub(r"[^a-z' ]",'',t.lower().replace('’',"'").replace('-',' ')).split()
def go(k):
    global W
    if W is None:W=Decoder(samprate=16000,loglevel='FATAL')
    p,o,n=P[k];b=open(F+p,'rb').read()[o:o+n]
    r=subprocess.run(['ffmpeg','-loglevel','error','-i','-','-ac','1','-ar','16000','-af','adelay=250,apad=pad_dur=0.25','-f','s16le','-'],input=b,capture_output=True).stdout
    W.start_utt();W.process_raw(r,full_utt=True);W.end_utt();h=W.hyp();h=h.hypstr if h else ''
    a=nm(S['lines'][k.split('/')[1][:-4]]['t']);c=nm(re.sub(r'\(\d+\)','',h));m=difflib.SequenceMatcher(None,a,c)
    return k,len(r)/32000-.5,m.ratio(),[(' '.join(a[i:j]),' '.join(c[x:y])) for t,i,j,x,y in m.get_opcodes() if t!='equal']
if __name__=='__main__':
    K=[k for k in P if k.startswith('voice/')and not k.startswith('voice/9-')]
    with ProcessPoolExecutor(4) as e:
        for k,d,r,x in e.map(go,K,chunksize=4):print(k[6:-4],round(d,1),round(r,2),x)
