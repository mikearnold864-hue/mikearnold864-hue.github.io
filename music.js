/* © 2026 TrixOn Games. All rights reserved. The original music and code in this file may not be copied, changed or redistributed without written permission. */
// Quiet background music for the card games, made here in the browser from original tunes: marimba, guitar and piano. No drums, no recordings.
// A game loads this file, puts Tunes.html(A,'seg' or 'sg',its own tune) in Settings, and calls Tunes.start(context,()=>A,save,its own tune) after a touch.
// Player choices live in the game's own save: A.music (on or off), A.tune and A.mvol. Older phones run this file as it is, so no ?. or ?? here.
(function(){
var KINDS=[['marimba','Marimba'],['guitar','Guitar'],['piano','Piano']],VOLS=[['Low',.45],['Medium',1],['High',2]],
 ABOUT={marimba:'Light and bouncy.',guitar:'Easy front porch guitar.',piano:'A gentle piano waltz.'};
var ctx,get,save,own='marimba',bus,wet,timer,at=0,step=0,now='',level=-1,bufs={};
var hz=function(m){return 440*Math.pow(2,(m-69)/12)},rnd=function(a){return(Math.random()*2-1)*a};
// marimba took the place of the first tune, chords, so anyone who had chords gets marimba
// first time: music starts on, unless this player already turned the game's sound off
function fill(A,d){if(typeof A.music!='boolean')A.music=A.sound!==false;if(!ABOUT[A.tune]){if(A.tune=='chords')d='marimba';d=d||own;A.tune=ABOUT[d]?d:'marimba'}if(!VOLS[A.mvol])A.mvol=1;return A}

// ---- instruments: each note is worked out once, then kept
function pluck(m,R){var f=hz(m),S=m<55?.4:m<66?.22:.1,n=R*2.6|0,o=new Float32Array(n),p=R/f-S,N=p|0,fr=p-N,d=new Float32Array(N+2),i,k=0,last=0,prev=0,keep=Math.pow(.001,1/(f*(m<55?4.2:3)));
 for(i=0;i<=N;i++){last+=.42*(Math.random()*2-1-last);d[i]=last}
 var pick=Math.max(1,N*.22|0),s=d.slice();for(i=0;i<=N;i++)d[i]=s[i]-.7*s[(i+N+1-pick)%(N+1)];
 for(i=0;i<n;i++){var a=d[k],b=d[(k+1)%(N+1)],v=a*fr+b*(1-fr);o[i]=v;d[k]=(v*(1-S)+prev*S)*keep;prev=v;k=(k+1)%(N+1)}
 return shape(o,R,.75,.0015)}
function hammer(m,R){var f=hz(m),n=R*3.2|0,o=new Float32Array(n),h,i;
 for(h=1;h<8;h++){var fh=f*h*Math.sqrt(1+.00035*h*h);if(fh>R*.42)break;var a=Math.pow(h,-1.75)*(h%7?1:.3),t=(m<60?1.5:1.05)/(1+.55*(h-1)),w=6.28319*fh/R,k=Math.exp(-1/(t*R)),e=a,q=rnd(3);for(i=0;i<n;i++){o[i]+=e*Math.sin(w*i+q);e*=k}}
 return shape(o,R,.6,.006)}
function shape(o,R,top,rise){var n=o.length,i,p=0,a=rise*R|0,z=R*.3|0;for(i=0;i<n;i++){if(i<a)o[i]*=i/a;if(n-i<z)o[i]*=(n-i)/z;p=Math.max(p,Math.abs(o[i]))}for(i=0;i<n;i++)o[i]*=top/p;return o}
function hit(kind,m,t,v){var c=ctx,id=kind+m,b=bufs[id];if(!b){var o=(kind=='g'?pluck:kind=='m'?mallet:hammer)(m,c.sampleRate);b=bufs[id]=c.createBuffer(1,o.length,c.sampleRate);b.getChannelData(0).set(o)}
 var s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=v*(1+rnd(.12));s.connect(g);g.connect(bus);s.start(Math.max(c.currentTime,t+rnd(.008)))}
function mallet(m,R){var f=hz(m),n=R*1.1|0,o=new Float32Array(n),P=[[1,1,m<60?.5:.34],[3.98,.16,.09],[9.7,.05,.03]],j,i;
 for(j=0;j<3;j++){var fh=f*P[j][0];if(fh>R*.42)break;var w=6.28319*fh/R,k=Math.exp(-6.9/(P[j][2]*2.4*R)),e=P[j][1];for(i=0;i<n;i++){o[i]+=e*Math.sin(w*i);e*=k}}
 return shape(o,R,.6,.003)}

// ---- the tunes. Melodies are one bar per group, one mark per eighth note, and a dot is a rest
var mel=function(s){return s.split('|').map(function(b){return b.trim().split(/\s+/).map(Number)})};
var MC={C:[48,64,67],Am:[45,60,64],Dm:[50,62,65],G:[43,59,65],F:[41,60,65],Em:[52,59,67]};
var mA='C Am Dm G C Am G C'.split(' '),mB='F G Em Am F G C G'.split(' ');
var mm=mel('76 . 79 . . 81 . 79|76 . . 72 . . . .|77 . 81 . . 79 . 77|74 . . . . . . .|76 . 79 . . 84 . 81|79 . . 76 . . . .|77 . 76 . . 74 . 71|72 . . . . . . .'),
 mn=mel('81 . . 77 . 81 . .|79 . . 74 . 79 . .|79 . 76 . . 71 . .|72 . . 76 . . . .|81 . . 77 . 81 . 84|83 . . 79 . 74 . .|76 . . 79 . . 76 .|74 . . . . . . .');
var GC={G:[43,50,55,59,62],Em:[40,52,55,59,64],C:[48,52,55,60,64],D:[50,57,62,66,69],Am:[45,52,57,60,64]};
var gA='G Em C D G Em C G'.split(' '),gB='C G Am Em C G D D'.split(' ');
var gm=mel('71 . . 74 . . 71 .|67 . . . 69 . 71 .|72 . . 76 . . 74 .|69 . . . . . . .|71 . . 74 . . 79 .|76 . . . 74 . 71 .|72 . 71 . 69 . 66 .|67 . . . . . . .'),
 gn=mel('76 . . . 79 . 76 .|74 . . . 71 . . .|72 . . . 76 . 72 .|71 . . . 67 . . .|76 . . . 79 . 76 .|74 . . . 71 . 67 .|69 . . 71 . . 72 .|74 . . . . . . .');
var PC={F:[41,57,60,64],Dm:[38,57,60,65],Gm:[43,58,62,65],C:[36,58,60,64],Am:[45,55,60,64],Bb:[46,57,62,65],F6:[41,57,60,65]};
var pA='F Dm Gm C Am Dm C F6'.split(' '),pB='Bb C Am Dm Gm C F C'.split(' ');
var pm=mel('69 . . . 72 .|74 . 72 . 69 .|70 . . . 74 .|76 . . . 72 .|72 . . . 76 .|77 . . . 74 .|70 . 69 . 67 .|65 . . . . .'),
 pn=mel('74 . . . 77 .|76 . . . 74 .|72 . . . 76 .|74 . . . 69 .|70 . 72 . 74 .|72 . . . 70 .|69 . . . . .|67 . . . . .');
// each plays one bar at time t and answers how long the bar lasts. Every other time round, the melody rests
var BAR={
 marimba:function(n,t){var E=.26,s=(n>>3)%4,B=s==2,i=n%8,k=MC[(B?mB:mA)[i]],m=(B?mn:mm)[i],sing=(n>>5)%2==0,q;hit('m',k[0],t,.17);hit('m',k[0],t+3*E,.1);for(q=2;q<8;q+=3){hit('m',k[1],t+q*E,.09);hit('m',k[2],t+q*E,.09)}for(q=0;q<8;q++)if(m[q]&&sing)hit('m',m[q],t+q*E,q%2?.15:.19);return E*8},
 guitar:function(n,t){var E=.37,s=(n>>3)%4,B=s==2,i=n%8,k=GC[(B?gB:gA)[i]],m=(B?gn:gm)[i],sing=(n>>5)%2==0,pat=[0,2,3,2,1,3,4,2],q;for(q=0;q<8;q++){if(m[q]&&sing)hit('g',m[q],t+q*E,.56);if(i==7&&s!=1&&q>4)continue;hit('g',k[pat[q]],t+q*E,q?.21:.38)}return E*8},
 piano:function(n,t){var E=.36,s=(n>>3)%4,B=s==2,i=n%8,k=PC[(B?pB:pA)[i]],m=(B?pn:pm)[i],sing=(n>>5)%2==0,q,j;hit('p',k[0],t,.2);for(q=2;q<6;q+=2)for(j=1;j<4;j++)if(q==2||j>1)hit('p',k[j],t+q*E+j*.012,.075);for(q=0;q<6;q++)if(m[q]&&(sing||q==0&&i%2==0))hit('p',m[q]+(sing?0:12),t+q*E,sing?.24:.1);return E*6}};

function setup(){var c=ctx,R=c.sampleRate,n=R*1.6|0,b=c.createBuffer(2,n,R),k,i;for(k=0;k<2;k++){var d=b.getChannelData(k),l=0;for(i=0;i<n;i++){l+=.35*(Math.random()*2-1-l);d[i]=l*Math.pow(1-i/n,3)}}
 out=c.createGain();out.gain.value=0;out.connect(c.destination);wet=c.createConvolver();wet.buffer=b;var w=c.createGain();w.gain.value=.5;wet.connect(w);w.connect(out)}
var out;
function newBus(){var c=ctx,old=bus;if(old){old.gain.cancelScheduledValues(c.currentTime);old.gain.setTargetAtTime(0,c.currentTime,.12);setTimeout(function(){old.disconnect()},900)}bus=c.createGain();bus.connect(out);bus.connect(wet)}
function tick(){var c=ctx,A=fill(get()),on=A.music&&!document.hidden,v=on?VOLS[A.mvol][1]*.24:0,t=c.currentTime;
 if(v!==level){level=v;out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(v,t,v?.5:.15)}
 if(!on||c.state!='running'){if(!on)now='';return}
 if(now!=A.tune){now=A.tune;newBus();step=0;at=t+.15}
 if(at<t)at=t+.1;
 while(at<t+.7)at+=BAR[now](step++,at)}

function html(A,kind,d){fill(A,d);var wide={Off:2,Marimba:3.7,Guitar:2.9,Piano:2.7},bt=function(g,v,on,t){return'<button type="button" style="padding-left:2px;padding-right:2px;flex:'+(wide[t]||1)+' 1 0" data-tune="'+g+'.'+v+'" aria-pressed="'+!!on+'">'+t+'</button>'},
  a=bt('m','off',!A.music,'Off')+KINDS.map(function(k){return bt('m',k[0],A.music&&A.tune==k[0],k[1])}).join(''),b=VOLS.map(function(k,i){return bt('v',i,A.mvol==i,k[0])}).join(''),
  one=function(n,h,c){ // the longest name gets the most room
  return kind=='seg'?'<h2 style="margin:22px 0 12px">'+n+'</h2><div class="seg" role="group" aria-label="'+n+'" style="grid-template-columns:'+c+'">'+h+'</div>':'<div class="sg"><b>'+n+'</b><div role="group" aria-label="'+n+'">'+h+'</div>'},
  note=A.music?ABOUT[A.tune]+' It plays in the background.':'No music while you play.';
 return'<div data-tunes="'+kind+'">'+one('Music',a,'2fr 3.7fr 2.9fr 2.7fr')+(kind=='seg'?'<p class="note" style="text-align:left">'+note+'</p>':'<small>'+note+'</small></div>')+(A.music?one('Music volume',b,'1fr 1fr 1fr')+(kind=='seg'?'':'</div>'):'')+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tune]');if(!b||!get)return;var A=fill(get()),p=b.dataset.tune.split('.'),box=b.closest('[data-tunes]');
 if(p[0]=='v')A.mvol=+p[1];else{A.music=p[1]!='off';if(A.music)A.tune=p[1]}
 save();tick();if(box){var h=document.createElement('div');h.innerHTML=html(A,box.dataset.tunes);var nu=h.firstChild;box.parentNode.replaceChild(nu,box);nu.querySelector('[data-tune="'+b.dataset.tune+'"]').focus({preventScroll:true})}});
document.addEventListener('visibilitychange',function(){if(ctx)tick()});
window.Tunes={html:html,
 start:function(c,g,s,d){get=g;save=s;own=d;if(!c||ctx)return;ctx=c;setup();tick();timer=setInterval(tick,200)},
 flip:function(){var A=fill(get());A.music=!A.music;save();if(ctx)tick()},
 word:function(A,d){return fill(A,d).music?'on':'off'},
 _bar:function(c,to,name,n,t){ctx=c;bus=to;return BAR[name](n,t)}}; // for checking the tunes off line
})();
