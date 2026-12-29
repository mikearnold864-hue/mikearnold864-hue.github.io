/* © 2026 TrixOn Games. All rights reserved. TrixOn Games™ and the TrixOn logo are trademarks of TrixOn Games. The original artwork, characters, logos, text, sounds and code in this game may not be copied, changed or redistributed without written permission. Fonts and other third-party software belong to their owners and are used under license. */
// Every sound is made here in the browser: cards, chimes, fanfares and a quiet lounge band.
const Snd={on:true,mus:true,ctx:null,
 wake(){try{if(!this.ctx){const c=this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.out=c.createDynamicsCompressor();this.out.threshold.value=-14;this.out.connect(c.destination);this.fx=c.createGain();this.fx.gain.value=.9;this.fx.connect(this.out);
   const n=c.sampleRate*1.9|0,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}this.rv=c.createConvolver();this.rv.buffer=b;const w=c.createGain();w.gain.value=.32;this.rv.connect(w).connect(this.out);
   this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const q=this.noise.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;this.band=c.createGain();this.band.gain.value=0;this.band.connect(this.out);this.band.connect(this.rv)}
  if(this.ctx.state!='running')this.ctx.resume();this.music()}catch(e){}},
 ok(){return this.on&&this.ctx&&this.ctx.state=='running'},
 tone(f,d,len,v,type='sine',to=f,wet=.5,bus){const c=this.ctx,t=c.currentTime+d,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to!=f)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(bus||this.fx);if(wet){const w=c.createGain();w.gain.value=wet;g.connect(w).connect(this.rv)}o.start(t);o.stop(t+len+.03)},
 hiss(d,len,v,f,q=1,type='bandpass',to=f,wet=.2,bus){const c=this.ctx,t=c.currentTime+d,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to!=f)b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.01,len/4));g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g);g.connect(bus||this.fx);if(wet){const w=c.createGain();w.gain.value=wet;g.connect(w).connect(this.rv)}s.start(t,Math.random()*.5);s.stop(t+len+.03)},
 bell(f,d,v,len=1.3){this.tone(f,d,len,v,'sine',f,.9);this.tone(f*2.76,d,len*.45,v*.35,'sine',f*2.76,.7);this.tone(f*5.4,d,len*.2,v*.16,'sine',f*5.4,.6)},
 brass(f,d,len,v){for(const x of[1,1.004,2,3])this.tone(f*x,d,len,v/(x<2?1:x*1.4),'sawtooth',f*x,.35)},
 play(k,n=0){if(!this.ok())return;const T=(...a)=>this.tone(...a),H=(...a)=>this.hiss(...a),B=(...a)=>this.bell(...a);
  if(k=='tap'){T(620,0,.05,.07,'triangle',480,.1)}
  else if(k=='deal'){H(0,.05,.22,3200+Math.random()*900,1.2,'bandpass',1500,.1);T(230,.01,.04,.07,'sine',130,0)}
  else if(k=='lift'){H(0,.06,.12,2600,1,'bandpass',4200,.1)}
  else if(k=='slap'){H(0,.035,.5,1900,.7,'lowpass',500,.25);T(165,0,.12,.4,'sine',62,.2);H(.012,.05,.13,5200,1,'highpass',5200,.2)}
  else if(k=='whoosh'){H(0,.38,.2,420,1.1,'bandpass',2600,.4)}
  else if(k=='shuffle'){for(let i=0;i<16;i++)H(i*.032,.03,.12+i*.006,2300+i*110,1.5,'bandpass',1500,.1);H(.6,.14,.3,1200,.8,'lowpass',400,.2)}
  else if(k=='bid'){T(392+n*18,0,.11,.13,'triangle',392+n*18,.4);T(587+n*22,.07,.16,.12,'triangle',587+n*22,.4)}
  else if(k=='pass'){T(300,0,.16,.1,'triangle',210,.3)}
  else if(k=='yours'){B(784,0,.07,.5);B(1047,.09,.07,.7)}
  else if(k=='trump'){T(98,0,1.3,.45,'sine',92,.5);H(0,.5,.12,300,.6,'lowpass',90,.4);[196,247,294,392].forEach((f,i)=>this.brass(f,.12+i*.09,.5,.045));B(1568,.5,.06,1.6)}
  else if(k=='meld'){const f=[523,587,659,784,880,1047][n%6];B(f,0,.11);B(f*1.5,.06,.07)}
  else if(k=='run'){[523,659,784,1047,1319].forEach((f,i)=>B(f,i*.075,.1));this.brass(262,.36,.6,.04);this.brass(392,.36,.6,.035)}
  else if(k=='pinochle'){H(0,.7,.22,300,1,'bandpass',6000,.6);[659,831,988,1319,1661,1976].forEach((f,i)=>B(f,.32+i*.06,.1,1.8));[165,247,330,415].forEach(f=>this.brass(f,.36,1.1,.05));T(82,.34,.9,.4,'sine',60,.4)}
  else if(k=='coin'){B(1319+n*30,0,.035,.28)}
  else if(k=='win'){B(659,0,.08,.6);B(988,.08,.09,.9)}
  else if(k=='big'){B(784,0,.09,.7);B(988,.07,.09,.8);B(1319,.14,.1,1.1)}
  else if(k=='lose'){T(294,0,.18,.09,'triangle',262,.4);T(220,.1,.28,.09,'triangle',196,.4)}
  else if(k=='no'){T(180,0,.09,.14,'square',150,.05);T(150,.1,.12,.12,'square',120,.05)}
  else if(k=='made'){[[262,0],[330,.13],[392,.26],[523,.39]].forEach(([f,d])=>this.brass(f,d,.24,.06));[262,330,392,523].forEach(f=>this.brass(f,.56,1.2,.045));[1047,1319,1568,2093].forEach((f,i)=>B(f,.6+i*.08,.08,1.6));T(65,.56,.9,.4,'sine',60,.3)}
  else if(k=='set'){[[330,0],[311,.24],[294,.48],[220,.74]].forEach(([f,d])=>this.brass(f,d,d>.7?1:.24,.05));T(55,.74,1,.35,'sine',45,.4)}
  else if(k=='game'){for(let r=0;r<3;r++)[392,523,659,784].forEach((f,i)=>this.brass(f*[1,1.125,1.333][r],r*.42+i*.09,.22,.055));[523,659,784,1047].forEach(f=>this.brass(f,1.35,1.8,.05));for(let i=0;i<12;i++)B(1047*Math.pow(2,[0,4,7,12][i%4]/12),1.4+i*.07,.06,1.5)}
  else if(k=='letter'){B([392,440,494,587,659,784,880,988][n%8]*1.5,0,.07,.9);T(110,0,.12,.25,'sine',70,.2)}
  else if(k=='fly'){H(0,.5,.13,500,1,'bandpass',2200,.4)}
  else if(k=='dance'){[988,1319,1568,1976].forEach((f,i)=>B(f,i*.1,.035,1))}},
 // ---- the music: slow, warm chords with a few soft notes. No drums and no walking bass.
 pad(f,at,len,v){const c=this.ctx,o=c.createOscillator(),l=c.createBiquadFilter(),g=c.createGain();o.type='triangle';o.frequency.value=f;o.detune.value=Math.random()*6-3;l.type='lowpass';l.frequency.value=900;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+len*.35);g.gain.linearRampToValueAtTime(0,at+len);o.connect(l).connect(g).connect(this.band);o.start(at);o.stop(at+len+.05)},
 note(f,at,v){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.04);g.gain.exponentialRampToValueAtTime(.0001,at+2.6);o.connect(g).connect(this.band);o.start(at);o.stop(at+2.7)},
 music(){const c=this.ctx;if(!c)return;const go=this.mus&&this.on&&!document.hidden;this.band.gain.cancelScheduledValues(c.currentTime);this.band.gain.setTargetAtTime(go?.17:0,c.currentTime,go?1.6:.3);clearInterval(this.tm);if(!go)return;const BAR=5.2,CH=[[41,57,60,64,67],[38,57,60,65,69],[46,58,62,65,69],[48,58,62,64,67]],hz=m=>440*Math.pow(2,(m-69)/12);this.beat??=0;this.at=Math.max(this.at||0,c.currentTime+.2);
  this.tm=setInterval(()=>{if(c.state!='running')return;if(this.at<c.currentTime)this.at=c.currentTime+.1;while(this.at<c.currentTime+.6){const k=CH[this.beat++%4],t=this.at;for(const m of k.slice(1))this.pad(hz(m),t,BAR*1.45,.045);this.pad(hz(k[0]),t,BAR*1.3,.07);
   for(const q of[.25,.5,.75])if(Math.random()<.55)this.note(hz(k[1+(Math.random()*4|0)]+12),t+BAR*q,.035);this.at+=BAR}},200)}};
document.addEventListener('visibilitychange',()=>Snd.ctx&&Snd.music());
