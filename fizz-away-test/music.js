/* Fizz Away: "Two Straws, One Soda", an original sock hop tune. (c) 2026 TrixOn Games. All rights reserved. The page plays it from this score, so there is no recording to download. */
(root=>{
const BPM=138,BARS=32,BEAT=60/BPM,hz=m=>440*2**((m-69)/12);
// chords: bass note, then the piano notes
const C=[36,60,64,67,70],C6=[36,60,64,67],F=[41,60,65,69],F7=[41,60,63,65,69],G=[43,59,62,65,67],Am=[45,60,64,69];
// a 12 bar shuffle for the sax, 8 bars of doo-wop, then the shuffle again for guitar and sax together
const HOP=[C6,C6,C6,C,F,F7,C6,C6,G,F7,C6,G],DOO=[C6,Am,F,G,C6,Am,F,G],CH=[...HOP,...DOO,...HOP];
const WALK={0:[0,4,7,9],1:[12,10,7,4]};
// melody: beat, length, note
const T=[[[0,.5,67],[.5,.5,69],[1,1.2,72],[2.5,.5,69],[3,.8,72]],[[.5,.5,75],[1,.5,76],[1.5,1.5,72]],[[0,.5,67],[.5,.5,69],[1,1.2,72],[2.5,.5,69],[3,.8,74]],[[.5,.5,72],[1,.5,70],[1.5,1.7,67]],
[[0,.5,72],[.5,.5,74],[1,1.2,77],[2.5,.5,74],[3,.8,77]],[[.5,.5,75],[1,.5,74],[1.5,1.5,72]],[[0,.5,67],[.5,.5,69],[1,1.2,72],[2.5,.5,75],[3,.8,76]],[[.5,.5,74],[1,.5,72],[1.5,1.7,69]],
[[0,1,74],[1.5,.5,77],[2,1.2,79],[3.5,.5,77]],[[0,1,77],[1.5,.5,74],[2,1.4,72]],[[0,.5,72],[.5,.5,75],[1,.5,76],[1.5,.5,79],[2,1.5,76]],[[.5,.5,71],[1,.5,74],[2,.5,77],[2.5,1,79]]];
const D=[[[0,1.8,76],[2,.9,79],[3,.9,76]],[[0,1.9,72],[2,.9,76],[3,.9,72]],[[0,1.8,77],[2,.9,81],[3,.9,77]],[[0,1.9,74],[2.5,.5,71],[3,.9,74]],[[0,1.8,76],[2,.9,79],[3,.9,84]],[[0,1.9,81],[2,1.8,76]],[[0,.9,77],[1,.9,76],[2,.9,74],[3,.9,72]],[[0,.9,71],[1,.9,74],[2,1.8,79]]];
const MEL=[...T,...D,...T];
function render(R,done,slow){const N=Math.round(BARS*4*BEAT*R),o=new Float32Array(N),PI2=2*Math.PI;let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647*2-1;
 // the swing: every "and" lands late, the way a shuffle does
 const sw=b=>{const f=b%1;return Math.floor(b)+(Math.abs(f-.5)<.01?.66:f)},at=(bar,b)=>Math.round((bar*4+sw(b))*BEAT*R),add=(i,v)=>{o[i%N]+=v};
 const sax=(s,m,d,v)=>{const f=hz(m),L=Math.round((d+.05)*R),H=Math.min(9,Math.floor(R*.42/f));let ph=0,n=0;for(let i=0;i<L;i++){const t=i/R,e=Math.min(1,t/.028)*Math.min(1,(L-i)/R/.07)*(.82+.18*Math.exp(-t*5)),vb=Math.min(1,Math.max(0,t-.2)*4);ph+=PI2*f*(1+.007*vb*Math.sin(t*33)-.03*Math.exp(-t*42))/R;let x=0;const br=1.15+.55*Math.min(1,t*3);for(let h=1;h<=H;h++)x+=Math.sin(ph*h+h*.7)*h**-br*(h==2?1.25:h==3?1.1:1);n+=.3*(rnd()-n);add(s+i,(x*.62+n*.10*Math.exp(-t*9))*v*e)}};
 const piano=(s,m,d,v)=>{const f=hz(m),L=Math.round(d*R),r=1.4+f/500;for(let i=0;i<L;i++){const t=i/R,w=PI2*f*t,e=Math.min(1,i/40)*Math.min(1,(L-i)/500);add(s+i,v*e*(Math.sin(w)*Math.exp(-t*r)+.45*Math.sin(2.001*w)*Math.exp(-t*r*1.7)+.2*Math.sin(3.004*w)*Math.exp(-t*r*2.6)+.08*Math.sin(4.01*w)*Math.exp(-t*r*4)))}};
 const twang=(s,m,d,v)=>{const T0=R/hz(m),p=Math.round(T0),b=new Float32Array(p),r=(p-.5)/T0;let z=0,mean=0;for(let i=0;i<p;i++){z+=.7*(rnd()-z);b[i]=z;mean+=z/p}for(let i=0;i<p;i++)b[i]-=mean;const L=Math.round(d*R),M=Math.ceil(L*r)+3,y=new Float32Array(M);for(let i=0;i<M;i++){const a=i%p,x=b[a];b[a]=(x+b[(i+1)%p])*.5*.996;y[i]=x}const sl=Math.round(.115*R);for(let i=0;i<L;i++){const q=i*r,a=q|0,x=(y[a]+(y[a+1]-y[a])*(q-a))*v*Math.min(1,i/50)*Math.min(1,(L-i)/900);add(s+i,x);add(s+i+sl,x*.28)}};
 const bass=(s,m,d,v)=>{const f=hz(m),L=Math.round(d*R);for(let i=0;i<L;i++){const t=i/R,w=PI2*f*t;add(s+i,v*Math.min(1,i/90)*Math.min(1,(L-i)/700)*Math.exp(-t*2.4)*(Math.sin(w)+.7*Math.sin(2*w)*Math.exp(-t*2)+.35*Math.sin(3*w)*Math.exp(-t*5)))}};
 // the singers behind: oohs
 const ooh=(s,m,d,v)=>{const f=hz(m),L=Math.round(d*R);for(const k of[-1,1]){let ph=k;for(let i=0;i<L;i++){const t=i/R,e=Math.min(1,t/.12)*Math.min(1,(L-i)/R/.16);ph+=PI2*f*(1+k*.0022+.004*Math.sin(t*30+k*1.3))/R;add(s+i,v*e*(Math.sin(ph)+.34*Math.sin(2*ph)+.07*Math.sin(3*ph)))}}};
 const bell=(s,m,v)=>{const f=hz(m),L=Math.round(1.1*R);for(let i=0;i<L;i++){const t=i/R,w=PI2*f*t;add(s+i,v*Math.min(1,i/30)*Math.min(1,(L-i)/900)*(Math.sin(w)*Math.exp(-t*3.2)+.22*Math.sin(w*4)*Math.exp(-t*11)))}};
 const snap=(s,v)=>{const L=Math.round(.09*R);let a=0,b=0;for(let i=0;i<L;i++){const x=rnd(),t=i/R;a+=.55*(x-a);b+=.22*(a-b);add(s+i,(a-b)*v*Math.min(1,i/12)*Math.exp(-t*62)+Math.sin(PI2*1850*t)*v*.22*Math.exp(-t*95))}};
 const brush=(s,v,d,k=28)=>{const L=Math.round(d*R);let l=0;for(let i=0;i<L;i++){const x=rnd();l+=.35*(x-l);add(s+i,(x-l)*v*Math.min(1,i/70)*Math.exp(-i/R*k))}};
 const kick=(s,v)=>{const L=Math.round(.16*R);let ph=0;for(let i=0;i<L;i++){const t=i/R;ph+=PI2*(48+60*Math.exp(-t*38))/R;add(s+i,Math.sin(ph)*v*Math.exp(-t*20)*Math.min(1,(L-i)/300))}};
 function bar(n){const c=CH[n],doo=n>=12&&n<20,third=n>=20;
  if(doo){for(const[b,s]of[[0,0],[1.5,0],[2,7],[3,c===G?4:c===Am?3:4]])bass(at(n,b),c[0]+s,BEAT*(b==0?1.3:.85),.15);
   // piano triplets, straight out of the malt shop
   for(let q=0;q<12;q++)for(const m of c.slice(1))piano(Math.round((n*4+q/3)*BEAT*R),m,.26,q%3?.030:.044);
   c.slice(1,4).forEach(m=>ooh(at(n,0),m,BEAT*3.75,.030));for(const[b,d,m]of MEL[n]){bell(at(n,b),m,.085);sax(at(n,b),m-12,d*BEAT*.95,.040)}}
  else{WALK[n%2].forEach((s,i)=>bass(at(n,i),c[0]+(c[0]>42&&s>9?s-12:s),BEAT*.92,.15));
   for(const b of[.5,1.5,2.5,3.5])c.slice(1).forEach(m=>piano(at(n,b),m+(m<62?12:0),.16,.060));
   for(const[b,d,m]of MEL[n])if(third){twang(at(n,b),m,Math.max(.5,d*BEAT+.25),.42)}else sax(at(n,b),m,d*BEAT*.92,.125);
   if(third)c.slice(1,4).forEach(m=>{ooh(at(n,1),m,BEAT*.42,.034);ooh(at(n,2.5),m,BEAT*1.1,.034)})}
  kick(at(n,0),.10);kick(at(n,2),.09);for(const b of[1,3]){snap(at(n,b),.30);brush(at(n,b),.055,.13)}for(const b of doo?[0,1,2,3]:[0,.5,1,1.5,2,2.5,3,3.5])brush(at(n,b),.018,.05,50)}
 let n=0;const finish=()=>{
  // a little room, like a gym with streamers up
  const w=new Float32Array(N);for(const[d,g]of[[.031,.16],[.047,.13],[.073,.10],[.109,.07]]){const k=Math.round(d*R);for(let i=0;i<N;i++)w[(i+k)%N]+=o[i]*g}let l=w[N-1],l2=l;for(let i=0;i<N;i++){l+=.35*(w[i]-l);o[i]+=l}
  l=o[N-1];l2=l;for(let i=0;i<N;i++){l+=.66*(o[i]-l);l2+=.66*(l-l2);o[i]=l2}let p=0;for(const x of o)p=Math.max(p,Math.abs(x));const g=.85/p;for(let i=0;i<N;i++)o[i]*=g;done(o)};
 if(!slow){for(;n<BARS;n++)bar(n);finish()}else{const step=()=>{bar(n++);n<BARS?setTimeout(step,14):finish()};step()}}
root.Tune={render,R:24000,CH,MEL};
})(typeof window==='undefined'?globalThis:window);
