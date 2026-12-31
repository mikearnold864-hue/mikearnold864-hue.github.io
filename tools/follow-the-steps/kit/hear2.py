import json,subprocess,re
from pocketsphinx import Decoder
F='/home/claude/mikearnold864-hue.github.io/follow-the-steps-the-letters-and-revelation-test/';S=json.load(open(F+'script.json'));P=S['pack'];D=Decoder(samprate=16000,loglevel='FATAL')
for k,pp in (('7-4',(1,1.15,1.3)),('6-3',(1,1.1)),('6-5',(1,1.1)),('5-8',(1,1.1)),('8-s',(1,.93)),('4-0',(1,.93)),('6-b',(1,.93))):
    p,o,n=P[f'voice/{k}.mp3'];b=open(F+p,'rb').read()[o:o+n];print(k,S['lines'][k]['t'])
    for q in pp:
        r=subprocess.run(['ffmpeg','-loglevel','error','-i','-','-ac','1','-af',f'aresample=48000,asetrate={int(48000*q)},aresample=48000,atempo={1/q:.4f},aresample=16000,adelay=250,apad=pad_dur=0.25','-ar','16000','-f','s16le','-'],input=b,capture_output=True).stdout
        D.start_utt();D.process_raw(r,full_utt=True);D.end_utt();h=D.hyp();print('   ',q,h.hypstr if h else '')
