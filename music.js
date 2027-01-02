/* © 2026 TrixOn Games. All rights reserved. The original music and code in this file may not be copied, changed or redistributed without written permission. */
// Quiet background music for the card games, three original tunes played on recorded notes of a real marimba, guitar and piano (see /music/CREDITS.txt). No drums.
// Simple, low guitar chords with no melody on top.
// A game loads this file, puts Tunes.html(A,'seg' or 'sg',its own tune) in Settings, and calls Tunes.start(context,()=>A,save,its own tune) after a touch.
// Player choices live in the game's own save: A.music (on or off), A.tune and A.mvol. Older phones run this file as it is, so no ?. or ?? here.
(function(){
var KINDS=[['marimba','Marimba'],['guitar','Guitar'],['piano','Piano']],VOLS=[['Low',.45],['Medium',1],['High',2]],
 ABOUT={marimba:'Soft and bouncy.',guitar:'Easy front porch guitar.',piano:'Gentle piano chords.'};
var ctx,get,save,own='marimba',bus,wet,timer,at=0,step=0,now='',level=-1,bufs={},asked={};
var rnd=function(a){return(Math.random()*2-1)*a};
// marimba took the place of the first tune, chords, so anyone who had chords gets marimba
// first time: music starts on, unless this player already turned the game's sound off
function fill(A,d){if(typeof A.music!='boolean')A.music=A.sound!==false;if(!ABOUT[A.tune]){if(A.tune=='chords')d='marimba';d=d||own;A.tune=ABOUT[d]?d:'marimba'}if(!VOLS[A.mvol])A.mvol=1;return A}

// ---- instruments: a few recorded notes each, fetched when first needed. A note in between borrows its nearest neighbor. Each pair is the note in the file's name and its true pitch
var NOTES={marimba:[[41,41],[48,47.96],[55,54.97],[59,59.03],[65,65]],guitar:[[40,40.02],[45,45.05],[50,50.09],[55,55.02],[59,59.16],[64,64],[69,69.05]],piano:[[43,42.92],[48,47.97],[53,52.96],[57,56.97],[60,59.99],[64,63.98],[67,66.98]]};
function ready(kind){var L=NOTES[kind],n=0;L.forEach(function(x){var id=kind+'-'+x[0];if(bufs[id])return n++;if(asked[id]>Date.now())return;asked[id]=Date.now()+15000;
  var q=new XMLHttpRequest();q.open('GET',(window.TUNES_DIR||'/music/')+id+'.mp3');q.responseType='arraybuffer';q.onload=function(){if(q.status<300)ctx.decodeAudioData(q.response,function(b){var d=b.getChannelData(0),i=0;while(i<d.length&&Math.abs(d[i])<.015)i++;bufs[id]={b:b,from:Math.max(0,i/b.sampleRate-.003)}},function(){})};q.send()});return n==L.length}
function hit(kind,m,t,v,stop){var c=ctx,L=NOTES[kind],x=L[0],s=c.createBufferSource(),g=c.createGain(),b;L.forEach(function(y){if(Math.abs(y[1]-m)<Math.abs(x[1]-m))x=y});b=bufs[kind+'-'+x[0]];t=Math.max(c.currentTime,t+rnd(.008));v*=1+rnd(.12);
 s.buffer=b.b;s.playbackRate.value=Math.pow(2,(m-x[1])/12);g.gain.setValueAtTime(v,t);if(stop)g.gain.setTargetAtTime(0,t+stop,.18);s.connect(g);g.connect(bus);s.start(t,b.from);if(stop)s.stop(t+stop+1.2)}

// ---- the music: simple guitar chords, one a bar, lowest note first. No melody, and nothing higher than the open top string (E, 64)
var SETS={
 // only the notes of the open strings, E A D G B E
 open:{C:{G:[43,50,55,59,62],Em:[40,47,52,55,59,64],A:[45,52,55,62,64],D:[50,57,62,64]},song:'G Em A D G Em D G G Em A D G Em D G Em G A D Em G A D G Em A D G Em D G'.split(' ')},
 // the plain chords E, A, D, G and B
 plain:{C:{E:[40,47,52,56,59,64],A:[45,52,57,61,64],D:[50,54,57,62],G:[43,50,55,59,62],B:[47,54,59,63]},song:'A D A E A D E A A D A E A D E A G D A E D A B E A D A E A D E A'.split(' ')}};
function chord(n){var S=SETS[window.TUNES_SET]||SETS.plain;return S.C[S.song[n%S.song.length]]}
function strum(k,t,v,up){var s=k.slice(1),i;if(up)s=s.reverse().slice(0,3);for(i=0;i<s.length;i++)hit('guitar',s[i],t+i*.022,v*(up?.7:1),.9)}
// each plays one bar at time t and answers how long the bar lasts
var BAR={
 marimba:function(n,t){var E=.28,k=chord(n),top=k.length-1,p=[0,0,top-1,0,1,0,top,top-1],q;hit('marimba',k[0],t,.24);for(q=2;q<8;q++)if(p[q]&&!(q==7&&n%2))hit('marimba',k[p[q]],t+q*E,q%2?.1:.14);return E*8},
 guitar:function(n,t){var E=.32,k=chord(n),top=k.length-1,q;hit('guitar',k[0],t,.34,E*4);if(n%4==3){for(q=1;q<7;q++)hit('guitar',k[[0,1,2,top,2,1,2][q]],t+q*E,.17,1.4)}else{strum(k,t+2*E,.13);strum(k,t+3*E,.09,1);hit('guitar',k[1],t+4*E,.24,E*3);strum(k,t+6*E,.13);if(n%2)strum(k,t+7*E,.08,1)}return E*8},
 piano:function(n,t){var E=.34,k=chord(n),top=k.length-1,i;hit('piano',k[0],t,.3,E*6);hit('piano',k[1],t+4*E,.17,E*3);[2,6].forEach(function(q){for(i=Math.max(1,top-2);i<=top;i++)hit('piano',k[i],t+q*E+i*.008,.12,E*1.6)});if(n%4==3)hit('piano',k[top-1],t+7*E,.1,E);return E*8}};

function setup(){var c=ctx,R=c.sampleRate,n=R*1.6|0,b=c.createBuffer(2,n,R),k,i;for(k=0;k<2;k++){var d=b.getChannelData(k),l=0;for(i=0;i<n;i++){l+=.35*(Math.random()*2-1-l);d[i]=l*Math.pow(1-i/n,3)}}
 out=c.createGain();out.gain.value=0;var soft=c.createBiquadFilter();soft.type='lowpass';soft.frequency.value=3600;soft.Q.value=.5;out.connect(soft);soft.connect(c.destination);wet=c.createConvolver();wet.buffer=b;var w=c.createGain();w.gain.value=.35;wet.connect(w);w.connect(out)}
var out;
function newBus(){var c=ctx,old=bus;if(old){old.gain.cancelScheduledValues(c.currentTime);old.gain.setTargetAtTime(0,c.currentTime,.12);setTimeout(function(){old.disconnect()},900)}bus=c.createGain();bus.connect(out);bus.connect(wet)}
function tick(){var c=ctx,A=fill(get()),on=A.music&&!document.hidden,v=on?VOLS[A.mvol][1]*.14:0,t=c.currentTime;
 if(v!==level){level=v;out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(v,t,v?.5:.15)}
 if(!on||c.state!='running'){if(!on)now='';return}
 if(!ready(A.tune))return;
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
 _bar:function(c,to,name,n,t){ctx=c;bus=to;return ready(name)&&BAR[name](n,t)}}; // for checking the tunes off line
})();
