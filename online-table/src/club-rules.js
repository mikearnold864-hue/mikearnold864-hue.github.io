// Copied from pickle-away-test/rules.js by sync-rules.mjs. Do not edit here.
// Pickle Away: what a group is, and what each person may do in it. © 2026 TrixOn Media. All rights reserved.
// The page uses this file for the practice demo. online-table/src/club-rules.js is a copy of it for the live groups:
// after a change here, run `npm run rules` in online-table.
export const AHEAD=84,DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export class No extends Error{}
const no=m=>{throw new No(m)};
export const uid=()=>crypto.randomUUID().replace(/-/g,'').slice(0,10);
export const plus=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
export const dow=d=>(new Date(d+'T00:00:00Z').getUTCDay()+6)%7;
// Days are saved as 0 for Monday to 6 for Sunday, but every week on screen runs Sunday to Saturday: WEEK is that order.
export const monday=d=>plus(d,-dow(d)),sunday=d=>plus(d,-(dow(d)+1)%7),WEEK=[6,0,1,2,3,4,5],inWeek=l=>WEEK.filter(d=>l.includes(d));
export const isDate=d=>typeof d=='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&!isNaN(Date.parse(d+'T00:00:00Z'))&&plus(d,0)==d;
export const todayIn=tz=>{try{return new Date().toLocaleDateString('en-CA',{timeZone:tz})}catch(e){return new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'})}};
export const clock=m=>{const h=Math.floor(m/60)%24;return(h%12||12)+(m%60?':'+String(m%60).padStart(2,'0'):'')+(h<12?' am':' pm')};
export const nice=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
export const full=d=>DAYS[dow(d)].slice(0,3)+', '+nice(d);
export const many=(n,w)=>n+' '+(n==1?w:w=='person'?'people':w+'s');
export const digits=p=>{const d=String(p??'').replace(/\D/g,'');return d.length==11&&d[0]=='1'?d.slice(1):d};
const line=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g,' ').trim().slice(0,n);
const text=(s,n)=>String(s??'').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g,' ').trim().slice(0,n);
const whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const list=(v,n)=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x=='string'))].slice(0,n):[];
const who=(n,p)=>{n=line(n,40);p=digits(p);if(!n)no('Enter a name');if(p.length!=10)no('Enter a 10-digit cell number');return{n,p}};

// Guests have a place in s.in and s.w like anyone else, under an id that starts with g. s.g holds their name and who brought them.
// The chat keeps this many photos for each group; older ones are erased.
export const PHOTOS=100;
export const isGuest=id=>id[0]=='g',GUESTS=3;
export const guestName=(c,s,id)=>{const g=s.g&&Object.hasOwn(s.g,id)?s.g[id]:null,h=g&&c.members.find(m=>m.id==g.by)?.n;return!g?'A guest':g.n?g.n+(g.walk||!h?' (guest)':` (guest of ${h})`):h&&!g.walk?h+'’s guest':'A guest'};
// Round robins: 5 minutes to settle in, then timed games with 3 minutes between them, never past 2 hours.
export const SETTLE=5,SWITCH=3,LIMIT=120,roundsIn=(mins,game)=>Math.max(0,Math.floor((mins-SETTLE)/(game+SWITCH)));
// The first round that can still be made again: everything up to the last score, and a round whose clock was started, stays.
export const kept=r=>Math.max(0,r.ck?r.ck.r+1:0,...Object.keys(r.sc).map(k=>parseInt(k)+1));

// How often, and when last, each player in r.p has sat out. Someone who came late (r.j: their first round) starts level with the others.
export const sitOuts=r=>{const n=r.p.length,sat=Array(n).fill(0),last=Array(n).fill(-9),from=x=>r.j?.[x]||0,F=r.r.map(q=>new Set(q.flat())),first=r.p.map((_,x)=>x).filter(x=>!from(x));
  for(let x=0;x<n;x++){const j=from(x);if(j&&first.length)sat[x]=first.reduce((t,y)=>t+F.slice(0,j).filter(f=>!f.has(y)).length,0)/first.length;for(let i=j;i<F.length;i++)if(!F[i].has(x)){sat[x]++;last[x]=i}}return{sat,last}};
// Up and down the river: how high each player stands. Lower is better, and court 1 is the top. Winners go up a court and losers go down; a court with no score stays put.
export const levels=r=>{const L=r.p.map((_,x)=>r.j?.[x]?99:x/4);r.r.forEach((q,i)=>q.forEach((g,c)=>{const z=r.sc[i+'-'+c];g.forEach((x,k)=>{L[x]=!z?c+.25:k<2==z[0]>z[1]?(c?c-.5:0):c+1})}));return L};
// The next round on the river, from the scores so far. Partners split up whenever they can.
export const river=(r,on)=>{const C=Math.min(r.courts,Math.floor(on.length/4));if(C<1)return null;const L=levels(r),{sat,last}=sitOuts(r),luck=r.p.map(()=>Math.random()),T={};
  r.r.forEach((q,i)=>q.forEach(([a,b,c,d])=>{for(const[x,y,w]of[[a,b,8],[c,d,8],[a,c,1],[a,d,1],[b,c,1],[b,d,1]]){const k=Math.min(x,y)+'-'+Math.max(x,y);T[k]=(T[k]||0)+w+(w==8&&i==r.r.length-1?50:0)}}));const t=(x,y,w)=>(T[Math.min(x,y)+'-'+Math.max(x,y)]||0)*w;
  const off=new Set([...on].sort((x,y)=>sat[x]-sat[y]||last[x]-last[y]||luck[x]-luck[y]).slice(0,on.length-4*C)),l=on.filter(x=>!off.has(x)).sort((x,y)=>L[x]-L[y]||luck[x]-luck[y]);
  return Array.from({length:C},(_,c)=>{const[a,b,d,e]=l.slice(4*c,4*c+4);return[[a,b,d,e],[a,d,b,e],[a,e,b,d]].map(g=>[t(g[0],g[1],1)+t(g[2],g[3],1),Math.random(),g]).sort((x,y)=>x[0]-y[0]||x[1]-y[1])[0][2]})};
export const fullRound=(r,i)=>r.r[i].every((_,c)=>r.sc[i+'-'+c]),totalRounds=r=>r.how=='river'?roundsIn(r.mins,r.game):r.r.length;
// The round to look at now: the newest on the river, otherwise the first unfinished one from the last round that was started.
export const roundNow=r=>{const end=r.r.length-1;if(r.how=='river')return end;let i=Math.max(0,kept(r)-1);while(i<end&&fullRound(r,i))i++;return i};
const grow=s=>{const r=s.rr;if(r.r.length>=totalRounds(r))return false;const q=river(r,r.on.filter(x=>s.in.includes(x)).map(x=>r.p.indexOf(x)));if(q)r.r.push(q);return!!q};
// One player's own game in a round, in words. Empty if they aren't in it.
export const seat=(c,s,i,id)=>{const r=s.rr,x=r.p.indexOf(id),n=y=>{const k=r.p[y];return isGuest(k)?s.g?.[k]?.n||guestName(c,s,k):c.members.find(m=>m.id==k)?.n||'Former member'};if(x<0||!r.on.includes(id))return'';const k=r.r[i].findIndex(g=>g.includes(x));if(k<0)return`Round ${i+1}: you sit out this one`;const g=r.r[i][k],me=g.indexOf(x),[a,b,d]=me<2?[g[1-me],g[2],g[3]]:[g[5-me],g[0],g[1]];return`Round ${i+1}: Court ${k+1} with ${n(a)}, against ${n(b)} and ${n(d)}`};

// Fees: the app only keeps track. Money goes from the player straight to the leader's own payment app. Amounts are in cents.
// c.fees: n what for, amt each, x how many shares a person owes when they also pay for guests, to who owes, paid and said (they say they paid) by person.
export const money=c=>'$'+(c%100?(c/100).toFixed(2):c/100),owes=(f,id)=>f.amt*(f.x?.[id]||1);
export const payLinks=(pay,cents,note)=>{const a=(cents/100).toFixed(2),p=pay||{};return[p.venmo&&['Venmo',`https://venmo.com/${p.venmo}?txn=pay&amount=${a}&note=${encodeURIComponent(note)}`],p.cash&&['Cash App',`https://cash.app/$${p.cash}/${a}`],p.paypal&&['PayPal',`https://paypal.me/${p.paypal}/${a}USD`]].filter(Boolean)};
const handle=(v,re,w)=>{v=line(v,80).replace(/^https?:\/\/(www\.)?(venmo\.com\/(u\/)?|cash\.app\/|paypal\.me\/|paypal\.com\/paypalme\/)/i,'').replace(/^[@$]/,'').replace(/[/?].*$/,'');if(v&&!re.test(v))no(`That ${w} name doesn’t look right`);return v};

export function create(o){const m={id:uid(),...who(o.n,o.p),r:'leader',s:'in',txt:true},n=line(o.group,60);if(!n)no('Give your group a name');
  const c={v:1,rev:1,filled:'',g:{n,about:'',tz:line(o.tz,60)||'America/New_York',approve:false,hide:true,post:'all'},members:[m],places:[],series:[],ses:[],msgs:[],chat:[]};
  if(line(o.place,60))c.places.push({id:uid(),n:line(o.place,60),addr:line(o.addr,160)});return c}
export function join(c,o){const w=who(o.n,o.p);let m=c.members.find(x=>x.p==w.p);if(m&&m.s=='in')no('That number is already in this group. Ask your leader to send you a sign-in link.');
  if(!m){if(c.members.length>=300)no('This group is full');m={id:uid(),r:'member',p:w.p};c.members.push(m)}
  m.n=w.n;m.txt=!!o.txt;m.s=c.g.approve?'wait':'in';c.rev++;return m}

const fit=s=>{const all=[...s.in,...s.w];s.in=all.slice(0,s.c);s.w=all.slice(s.c)};
const key=s=>s.d+'|'+s.a+'|'+s.p;
// US holidays a repeating time can skip, on the day itself. MAJOR is what's picked to begin with.
export const HOLIDAYS=[['ny','New Year’s Day'],['mlk','MLK Day'],['pres','Presidents’ Day'],['easter','Easter'],['mem','Memorial Day'],['june','Juneteenth'],['jul4','July 4th'],['labor','Labor Day'],['colu','Columbus Day'],['vets','Veterans Day'],['thx','Thanksgiving'],['fri','Day after Thanksgiving'],['eve','Christmas Eve'],['xmas','Christmas'],['nye','New Year’s Eve']],MAJOR=['ny','easter','mem','jul4','labor','thx','xmas'];
const easter=y=>{const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return`${y}-${String(Math.floor(n/31)).padStart(2,'0')}-${String(n%31+1).padStart(2,'0')}`};
export const holiday=d=>{const md=d.slice(5),m=+d.slice(5,7),n=+d.slice(8),w=dow(d),k=Math.ceil(n/7),f={'01-01':'ny','06-19':'june','07-04':'jul4','11-11':'vets','12-24':'eve','12-25':'xmas','12-31':'nye'}[md];if(f)return f;
  if(w==0){if(m==1&&k==3)return'mlk';if(m==2&&k==3)return'pres';if(m==5&&n>24)return'mem';if(m==9&&k==1)return'labor';if(m==10&&k==2)return'colu'}if(m==11&&w==3&&k==4)return'thx';if(m==11&&w==4&&n>22&&n<30)return'fri';return w==6&&d==easter(+d.slice(0,4))?'easter':''};
// Every other week counts Sunday to Saturday weeks from the first one played. Times made before that (no sun mark) keep counting from Monday, so their dates don't move.
const week1=r=>{let d=r.from;while(!r.days.includes(dow(d)))d=plus(d,1);return sunday(d)},odd=(r,d)=>Math.round((Date.parse(r.sun?sunday(d):monday(d))-Date.parse(r.sun?week1(r):monday(r.from)))/6048e5)%2!=0;
export const falls=(r,d)=>!(r.hol?.length&&r.hol.includes(holiday(d)))&&d>=r.from&&(!r.to||d<=r.to)&&r.days.includes(dow(d))&&!r.skip.includes(d)&&(r.every!=2||!odd(r,d));
const slot=(r,d)=>({id:uid(),d,a:r.a,b:r.b,p:r.p,c:r.c,in:[],w:[],x:false,s:r.id});
// Repeating times keep the calendar filled 12 weeks ahead. thru is the last day already filled in.
export function fill(c,today){const end=plus(today,AHEAD),have=new Set(c.ses.map(key));let n=0;
  for(const r of c.series){let d=r.thru&&r.thru>=today?plus(r.thru,1):today;if(d<r.from)d=r.from;for(;d<=end;d=plus(d,1))if(falls(r,d)){const s=slot(r,d);if(!have.has(key(s))&&c.ses.length<1500){have.add(key(s));c.ses.push(s);n++}}if(!r.thru||r.thru<end)r.thru=end}
  if(c.filled!=today){const old=plus(today,-60);c.ses=c.ses.filter(s=>s.d>=old);c.series=c.series.filter(r=>!r.to||r.to>=today);c.msgs=c.msgs.slice(0,200);c.filled=today}return n}
export const stale=(c,today)=>c.filled!=today;
export function preview(c,r,today){const have=new Set(c.ses.map(key)),o=[];let dup=0;if(!isDate(r.from))return{o,dup};if(!r.every)return{o:have.has(key({...r,d:r.from}))?(dup=1,[]):[r.from],dup};
  for(let d=r.from<today?today:r.from,e=plus(today,AHEAD);d<=e;d=plus(d,1))if(falls(r,d))have.has(key({...r,d}))?dup++:o.push(d);return{o,dup}}

function times(o){if(!whole(o.a,0,1439)||!whole(o.b,1,1440))no('Pick a start and end time');if(o.b<=o.a)no('The end time is before the start time');const p=line(o.p,60);if(!p)no('Fill in the place');if(!whole(o.c,2,60))no('Choose how many can play');return{a:o.a,b:o.b,p,c:o.c}}
function repeat(o){const days=[...new Set((Array.isArray(o.days)?o.days:[]).filter(d=>whole(d,0,6)))].sort();if(!days.length)no('Pick at least one day of the week');if(!isDate(o.from))no('Pick a first date');if(o.to&&(!isDate(o.to)||o.to<o.from))no('The last date is before the first date');
  return{...times(o),days,every:o.every==2?2:1,from:o.from,to:o.to||null,skip:list(o.skip,120).filter(isDate).sort(),hol:list(o.hol,20).filter(k=>HOLIDAYS.some(h=>h[0]==k))}}
const learn=(c,p)=>{if(!c.places.some(x=>x.n==p)){if(c.places.length>=40)no('Remove a place in Settings first');c.places.push({id:uid(),n:p,addr:''})}};
const KIND=['in','out','both'],same=(a,b)=>a.trim().toLowerCase()==b.trim().toLowerCase(),spot=o=>({n:line(o.n,60),addr:line(o.addr,160),...('io'in o?{io:KIND.includes(o.io)?o.io:'',courts:whole(o.courts,1,99)?o.courts:0,note:text(o.note,300)}:{}),...('lights'in o?{lights:['y','n'].includes(o.lights)?o.lights:''}:{})});
const tell=(c,id,now,t,to,rr)=>{to=[...new Set(to)].filter(x=>x!=id&&!isGuest(x));if(to.length)c.msgs.unshift({id:uid(),by:id,at:now,k:'note',t,to,yes:[],no:[],...(rr?{rr}:{})});return to.length};
// Takes someone off, along with the guests they brought, and gives back who moved up from the wait list. Walk-ins an admin added stay.
const drop=(s,id,all)=>{const was=new Set(s.in),off=new Set([id]);for(const k in s.g||{})if(k===id||s.g[k].by==id&&(all||!s.g[k].walk)){off.add(k);delete s.g[k]}s.in=s.in.filter(x=>!off.has(x));s.w=s.w.filter(x=>!off.has(x));fit(s);return s.in.filter(x=>!was.has(x))};
const named=(c,s,id)=>isGuest(id)?guestName(c,s,id):M(c,id).n;
const leave=(c,id)=>{for(const f of c.fees||[])if(!Object.hasOwn(f.paid,id)){f.to=f.to.filter(x=>x!=id);delete f.said[id]}for(const s of c.ses){drop(s,id,true);if(s.no)cant(s,id,false)}c.members=c.members.filter(m=>m.id!=id);c.chat=c.chat.filter(x=>x.by!=id);if(c.reqs)c.reqs=c.reqs.filter(x=>x.by!=id);c.msgs=c.msgs.filter(x=>x.by!=id);for(const m of c.msgs)for(const k of['to','yes','no'])m[k]=m[k].filter(x=>x!=id)};

const STAFF=new Set('series,seriesEdit,seriesDel,one,change,copy,edit,cancel,del,kick,put,invite,approve,rm,group,place,placeDel,courtNo,robin,robinDel,robinTell,next,clock,fee,feePaid,feeTell,feeDel'.split(','));
export const UNDO=new Set('in,out,cant,uncant,series,seriesEdit,seriesDel,one,change,copy,edit,cancel,del,kick,put,yes,guest,unguest,robin,robinDel,next,score,fee,feePaid,feeSaid,feeDel'.split(','));
// Does one thing for one person. Changes c and returns the words to show them; throws No if it isn't allowed.
export function act(c,id,o,now,today){const me=c.members.find(m=>m.id==id&&m.s=='in');if(!me)no('You’re not in this group');if(!o||!Object.hasOwn(DO,o.t))no('Update the page and try again');
  if(STAFF.has(o.t)&&me.r=='member')no('Only the leader and admins can do that');const r=DO[o.t](c,me,o,now,today);if(o.t!='say'&&o.t!='unsay')c.rev++;return r}
const S=(c,o)=>c.ses.find(s=>s.id===o.id)||no('That play time is gone'),M=(c,x)=>c.members.find(m=>m.id===x)||no('That person has left the group');
const F=(c,o)=>(c.fees||[]).find(f=>f.id===o.id)||no('That request is gone');
const coming=(s,today)=>s.d<today&&no('That play time is over');
const below=(me,m)=>{if(m.r=='leader'||m.r=='admin'&&me.r!='leader')no('Only the leader can do that')};
const at=s=>full(s.d)+', '+clock(s.a);
// s.no: members who said they can't make it. Signing up takes them off it, and a new day or start time empties it, because they answered about the old one.
const asks=(c,s,id,k)=>{for(const m of c.msgs)if(m.sid==s.id)m[k]=m[k].filter(x=>x!=id)};
const cant=(s,id,on)=>{s.no=(s.no||[]).filter(x=>x!=id);if(on)s.no.push(id)};
const signup=(s,id)=>{cant(s,id,false);if(!s.in.includes(id)&&!s.w.includes(id))(s.in.length<s.c?s.in:s.w).push(id);return s.in.includes(id)};
const DO={
 in(c,me,o,now,today){const s=S(c,o);coming(s,today);if(s.x)no('That one is canceled');asks(c,s,me.id,'no');return signup(s,me.id)?`You’re in for ${at(s)}`:'You’re on the wait list'},
 out(c,me,o){const s=S(c,o),g=Object.values(s.g||{}).filter(g=>g.by==me.id&&!g.walk).length,n=drop(s,me.id),w=g?`You and your ${many(g,'guest')} are off`:'You’re off the list';return n.length?`${w}. ${n.map(x=>named(c,s,x)).join(', ')} moved up from the wait list.`:w},
 // Someone signed up or waiting comes off, with their guests, and the next person moves up. Anyone who asked them to play sees it too.
 cant(c,me,o,now,today){const s=S(c,o);coming(s,today);if(s.x)no('That one is canceled');const on=s.in.includes(me.id)||s.w.includes(me.id),t=on?DO.out(c,me,o):'';cant(s,me.id,true);asks(c,s,me.id,'yes');return'You’re on the can’t make it list'+(on&&t!='You’re off the list'?'. '+t:'')},
 uncant(c,me,o){const s=S(c,o);cant(s,me.id,false);asks(c,s,me.id,'no');return'Your answer is cleared'},
 // A member brings guests by signing up first. The leader and admins can also add a walk-in to any play time.
 guest(c,me,o,now,today){const s=S(c,o),staff=me.r!='member',walk=staff&&!!o.walk,max=staff?8:c.g.guests??GUESTS,G=Object.values(s.g||{});coming(s,today);if(s.x)no('That one is canceled');
   if(!walk&&!s.in.includes(me.id)&&!s.w.includes(me.id))no('Sign yourself up first, then add your guest');if(!walk&&!max)no('This group isn’t taking guests right now');if(!walk&&G.filter(g=>g.by==me.id&&!g.walk).length>=max)no(`You can bring up to ${many(max,'guest')}`);if(G.length>=40)no('That’s a lot of guests for one play time');
   const id='g'+uid(),n=line(o.n,40);s.g={...s.g,[id]:{n,by:me.id,...(walk?{walk:true}:{})}};const r=signup(s,id);return`${n||'Your guest'} is ${r?'in':'on the wait list'}`},
 unguest(c,me,o){const s=S(c,o),g=s.g&&Object.hasOwn(s.g,o.who)?s.g[o.who]:no('Already off');if(g.by!=me.id&&me.r=='member')no('You can only take off your own guests');const n=drop(s,o.who);return(g.n||'Your guest')+' is off'+(n.length?`. ${n.map(x=>named(c,s,x)).join(', ')} moved up from the wait list.`:'')},
 // The page works out the games; this checks them. s.rr: p the players, r rounds of courts of four places in p, sc the scores, ck the running clock,
 // has who was signed up then and on which of them were there to play.
 robin(c,me,o,now,today){const s=S(c,o);coming(s,today);if(s.x)no('That one is canceled');const was=s.rr,keep=was?kept(was):0,p=list(o.p,80),mins=keep?was.mins:o.mins,game=keep?was.game:o.game;if(was&&o.keep!==keep)no('Someone just changed this round robin. Look again, then try once more.');
   if(!whole(mins,30,LIMIT))no('A round robin can be up to 2 hours');if(!whole(game,8,25))no('Choose how long each game is');if(!whole(o.courts,1,15))no('Choose how many courts you have');if(keep&&was.p.some((x,i)=>x!==p[i]))no('Look again, then try once more');
   const how=(keep?was.how:o.how)=='river'?'river':'mix',on=list(o.on,80).filter(x=>s.in.includes(x)&&p.includes(x)),max=roundsIn(mins,game);if(how=='river'&&on.length<(keep?4:8))no(keep?'You need at least 4 players':'Up and down the river needs at least 8 players');if(how=='river'&&!keep&&o.courts<2)no('Up and down the river needs at least 2 courts');if(keep>=max)no('Every round has been played');
   const fresh=how=='river'?[]:Array.isArray(o.r)?o.r:[];if(how!='river'&&!fresh.length||keep+fresh.length>max)no('That’s too many games for the time');
   for(const r of fresh){const f=Array.isArray(r)?r.flat():[];if(!f.length||r.length>o.courts||r.some(g=>!Array.isArray(g)||g.length!=4)||new Set(f).size!=f.length||f.some(i=>!whole(i,0,p.length-1)||!s.in.includes(p[i])))no('The list of players just changed. Try again.')}
   s.rr={p,r:[...(keep?was.r.slice(0,keep):[]),...fresh.map(r=>r.map(g=>[...g]))],sc:keep?was.sc:{},courts:o.courts,mins,game,by:me.id,ck:keep?was.ck:null,has:[...s.in],on,how,buzz:!!o.buzz,j:{...(keep?was.j:{}),...Object.fromEntries(keep?p.slice(was.p.length).map((_,i)=>[was.p.length+i,keep]):[])}};
   if(how=='river'){if(keep&&was.skip===keep-1)s.rr.skip=was.skip;if(!keep||fullRound(s.rr,keep-1)||s.rr.skip===keep-1)grow(s)}
   const k=o.tell?tell(c,me.id,now,`The round robin for ${at(s)} at ${s.p} is ${was?'updated':'ready'}. Open it on the schedule to see your games.`,on,s.id):0;return(was?'Round robin updated':'Round robin made')+(k?`, and ${many(k,'player')} told`:'')},
 robinDel(c,me,o){const s=S(c,o);if(!s.rr)no('Already gone');delete s.rr;return'Round robin deleted'},
 robinTell(c,me,o,now,today){const s=S(c,o),r=s.rr||no('That round robin is gone');coming(s,today);if(r.told&&now-r.told<6e4)no('You just sent it. Give it a minute.');r.told=now;const k=tell(c,me.id,now,`The round robin for ${at(s)} at ${s.p} is ready. Open it on the schedule to see your games.`,r.on.filter(x=>s.in.includes(x)),s.id);if(!k)no('There’s nobody else to send it to');return`Sent to ${many(k,'player')}`},
 next(c,me,o){const s=S(c,o),r=s.rr||no('That round robin is gone');if(r.how!='river'||o.r!==r.r.length-1)no('The next round is already there');r.skip=o.r;if(!grow(s))no('That was the last round');return`Round ${r.r.length} is ready`},
 clock(c,me,o,now){const r=S(c,o).rr||no('That round robin is gone');if(o.r===null)r.ck=null;else{if(!whole(o.r,0,r.r.length-1))no('Pick a round');r.ck={r:o.r,end:now+r.game*6e4}}return o.r===null?'Clock stopped':`Round ${o.r+1} has started`},
 score(c,me,o){const s=S(c,o),r=s.rr||no('That round robin is gone');if(me.r=='member'&&!r.p.includes(me.id))no('Only the players and admins can put in scores');if(!whole(o.r,0,r.r.length-1)||!whole(o.c,0,r.r[o.r].length-1))no('That game isn’t there any more');const k=o.r+'-'+o.c;
   if(JSON.stringify(o.g)!=JSON.stringify(r.r[o.r][o.c]))no('That game was just changed. Look again.');// On the river, the last score of a round makes the next one. Fixing a score makes it again, unless it has started.
   const then=w=>{if(r.how!='river')return w;const end=r.r.length-1,done=()=>fullRound(r,o.r)||r.skip===o.r;if(o.r==end-1&&kept(r)<=end)r.r.pop();else if(o.r!=end)return w;return done()&&grow(s)?`${w}. Round ${r.r.length} is ready.`:w};
   if(o.a===null){delete r.sc[k];return then('Score cleared')}if(!whole(o.a,0,99)||!whole(o.b,0,99))no('Put in both scores');if(o.a==o.b)no('It can’t end in a tie. Play one more point.');if(r.sc[k]?.[0]===o.a&&r.sc[k][1]===o.b)return'Score saved';r.sc[k]=[o.a,o.b];return then('Score saved')},
 one(c,me,o,now,today){const t=times(o);if(!isDate(o.from)||o.from<today||o.from>plus(today,730))no('Pick a date from today on');const s={...slot({...t,id:null},o.from)};if(c.ses.some(x=>key(x)==key(s)))no('That time is already on the calendar');if(c.ses.length>=1500)no('The calendar is full');learn(c,t.p);c.ses.push(s);return`Added ${at(s)}`},
 series(c,me,o,now,today){if(c.series.length>=40)no('That’s the most repeating times one group can have');const r={id:uid(),...repeat(o),sun:true};if(r.to&&r.to<today)no('The last date has already passed');learn(c,r.p);c.series.push(r);const n=fill(c,today);return`Repeating time added, with ${many(n,'play time')} on the calendar so far`},
 seriesEdit(c,me,o,now,today){const r=c.series.find(x=>x.id===o.id)||no('That repeating time is gone'),n=repeat(o);n.sun=r.every!=2||!!r.sun;learn(c,n.p);Object.assign(r,n);const hit=[],gone=new Set();
   for(const s of c.ses)if(s.s==r.id&&s.d>=today&&!s.own){if(!falls(r,s.d)){gone.add(s.id);hit.push(...s.in,...s.w)}else{if(s.a!=r.a||s.b!=r.b||s.p!=r.p)hit.push(...s.in,...s.w);if(s.a!=r.a)s.no=[];Object.assign(s,{a:r.a,b:r.b,p:r.p,c:r.c});fit(s)}}
   c.ses=c.ses.filter(s=>!gone.has(s.id));r.thru=null;const own=new Set(c.ses.filter(s=>s.s==r.id).map(s=>s.d)),skip=r.skip;r.skip=[...skip,...own];fill(c,today);r.skip=skip;
   const k=o.tell?tell(c,me.id,now,`Schedule change: our ${inWeek(r.days).map(d=>DAYS[d]).join(', ')} time is now ${clock(r.a)} to ${clock(r.b)} at ${r.p}. Please check your sign-ups.`,hit):0;return'Repeating time changed'+(k?`, and ${many(k,'player')} told`:'')},
 seriesDel(c,me,o,now,today){const r=c.series.find(x=>x.id===o.id)||no('That repeating time is gone'),go=c.ses.filter(s=>s.s==r.id&&s.d>=today),hit=go.flatMap(s=>[...s.in,...s.w]);c.series=c.series.filter(x=>x!=r);c.ses=c.ses.filter(s=>!go.includes(s));
   if(o.tell)tell(c,me.id,now,`Our ${inWeek(r.days).map(d=>DAYS[d]).join(', ')} ${clock(r.a)} time at ${r.p} has stopped.`,hit);return`Stopped, and ${many(go.length,'play time')} taken off`},
 change(c,me,o,now,today){const ids=new Set(list(o.ids,1500)),on=c.ses.filter(s=>ids.has(s.id)&&s.d>=today).sort((a,b)=>a.d<b.d?-1:1),hit=on.flatMap(s=>[...s.in,...s.w]);if(!on.length)no('Nothing to change');let w;
   if(o.do=='time'){const t=times({...o,p:'x',c:4});on.forEach(s=>{if(s.a!=t.a)s.no=[];s.a=t.a;s.b=t.b});w='now start at '+clock(t.a)}
   else if(o.do=='place'){const p=line(o.p,60)||no('Fill in the new place');learn(c,p);on.forEach(s=>s.p=p);w='moved to '+p}
   else if(o.do=='spots'){if(!whole(o.c,2,60))no('Choose how many can play');on.forEach(s=>{s.c=o.c;fit(s)});w='now have room for '+o.c}
   else if(o.do=='cancel'){on.forEach(s=>s.x=true);w='are canceled'}else if(o.do=='open'){on.forEach(s=>s.x=false);w='are back on'}
   else if(o.do=='del'){on.forEach(s=>forget(c,s));const g=new Set(on);c.ses=c.ses.filter(s=>!g.has(s));w='were taken off the calendar'}else no('Pick what should happen');
   on.forEach(s=>s.own=true);const k=o.tell?tell(c,me.id,now,`Schedule change: ${many(on.length,'play time')}, ${nice(on[0].d)} to ${nice(on[on.length-1].d)}, ${w}. Please check the schedule.`,hit):0;return`Changed ${many(on.length,'play time')}`+(k?`, and ${many(k,'player')} told`:'')},
 copy(c,me,o,now,today){if(!isDate(o.from)||!whole(o.n,1,26))no('Pick a week');const m=sunday(o.from),have=new Set(c.ses.map(key));let n=0;for(const s of c.ses.filter(s=>s.d>=m&&s.d<plus(m,7)&&!s.x))for(let i=1;i<=o.n;i++){const t={...slot({...s,id:null},plus(s.d,7*i))};if(t.d<today||have.has(key(t))||c.ses.length>=1500)continue;have.add(key(t));c.ses.push(t);n++}if(!n)no('Those weeks already have these times');return`Added ${many(n,'play time')}`},
 edit(c,me,o,now,today){const s=S(c,o),t=times(o);if(!isDate(o.d)||o.d<today)no('Pick a date from today on');const moved=s.d!=o.d||s.a!=t.a||s.p!=t.p,old=at(s);if(o.d!=s.d)forget(c,s);if(o.d!=s.d||t.a!=s.a)s.no=[];learn(c,t.p);Object.assign(s,t,{d:o.d,own:true});fit(s);const k=moved&&o.tell?tell(c,me.id,now,`${old} is now ${at(s)} at ${s.p}.`,[...s.in,...s.w]):0;return'Saved'+(k?`, and ${many(k,'player')} told`:'')},
 cancel(c,me,o,now){const s=S(c,o);s.x=!s.x;s.own=true;const k=o.tell?tell(c,me.id,now,`${at(s)} at ${s.p} is ${s.x?'canceled':'back on'}.`,[...s.in,...s.w]):0;return(s.x?'Canceled':'Back on')+(k?`, and ${many(k,'player')} told`:'')},
 del(c,me,o){const s=S(c,o);forget(c,s);c.ses=c.ses.filter(x=>x!=s);return'Deleted'},
 kick(c,me,o){const s=S(c,o);drop(s,o.who);return'Taken off'},
 put(c,me,o,now,today){const s=S(c,o),m=M(c,o.who);coming(s,today);if(m.s!='in')no('They haven’t joined yet');return signup(s,m.id)?`${m.n} is in`:`${m.n} is on the wait list`},
 invite(c,me,o){let n=0;for(const x of(Array.isArray(o.list)?o.list:[]).slice(0,100)){const p=digits(x?.p);if(p.length!=10)continue;const m=c.members.find(y=>y.p==p);if(m){if(m.s=='invited'&&line(x.n,40))m.n=line(x.n,40);continue}if(c.members.length>=300)no('This group is full');c.members.push({id:uid(),n:line(x.n,40)||'New player',p,r:'member',s:'invited',txt:false});n++}return n?`${many(n,'person')} added to your invited list`:'They’re already on your list'},
 approve(c,me,o){const m=M(c,o.who);if(m.s!='wait')no('Already handled');m.s='in';return m.n+' is in'},
 rm(c,me,o){const m=M(c,o.who);if(m==me)no('Use Leave this group in Settings');below(me,m);leave(c,m.id);return m.n+' removed'},
 admin(c,me,o){if(me.r!='leader')no('Only the leader can pick admins');const m=M(c,o.who);if(m==me||m.s!='in')no('They need to join first');m.r=m.r=='admin'?'member':'admin';return`${m.n} is ${m.r=='admin'?'now an admin':'a regular member again'}`},
 lead(c,me,o){if(me.r!='leader')no('Only the leader can do that');const m=M(c,o.who);if(m==me||m.s!='in')no('They need to join first');m.r='leader';me.r='admin';return m.n+' is the leader now'},
 pay(c,me,o){if(me.r!='leader')no('Only the leader can change where money goes');c.g.pay={venmo:handle(o.venmo,/^[\w-]{3,40}$/,'Venmo'),cash:handle(o.cash,/^[A-Za-z][\w-]{0,29}$/,'Cash App'),paypal:handle(o.paypal,/^[A-Za-z0-9.]{1,40}$/,'PayPal.me'),zelle:line(o.zelle,80),other:line(o.other,160)};return'Saved'},
 fee(c,me,o,now,today){c.fees??=[];const n=line(o.n,60);if(!n)no('Say what it’s for');if(!whole(o.amt,1,200000))no('Put in an amount up to $2,000');if(o.due&&(!isDate(o.due)||o.due<today))no('Pick a due date from today on');if(c.fees.length>=100)no('Delete an old request first');
   const to=list(o.to,300).filter(x=>c.members.some(m=>m.id==x&&m.s=='in'));if(!to.length)no('Choose who should pay');const x={};for(const k of to){const q=o.x&&Object.hasOwn(o.x,k)?o.x[k]:1;if(!whole(q,1,10))no('Update the page and try again');if(q>1)x[k]=q}
   c.fees.unshift({id:uid(),n,amt:o.amt,due:o.due||'',note:line(o.note,200),by:me.id,at:now,to,x,paid:{},said:{},told:now});const L=c.members.find(m=>m.r=='leader').id;if(to.includes(L))c.fees[0].paid[L]={at:now,by:L};return`Sent to ${many(to.length,'person')}`},
 feePaid(c,me,o,now){const f=F(c,o);if(!f.to.includes(o.who))no('They aren’t on this request');if(o.on){f.paid[o.who]={at:now,by:me.id};delete f.said[o.who]}else{delete f.paid[o.who];delete f.said[o.who]}return o.on?'Marked paid':'Marked not paid'},
 feeSaid(c,me,o,now){const f=F(c,o);if(!f.to.includes(me.id))no('That request isn’t for you');if(f.paid[me.id])no('You’re already marked paid');if(o.on)f.said[me.id]=now;else delete f.said[me.id];return o.on?'Thanks! An admin will check it and mark you paid.':'OK, not paid yet'},
 feeTell(c,me,o,now){const f=F(c,o),l=f.to.filter(x=>!f.paid[x]&&!f.said[x]);if(!l.length)no('Nobody left to remind');if(now-f.told<36e5)no('You can send a reminder once an hour');f.told=now;return`Reminder sent to ${many(l.length,'person')}`},
 feeDel(c,me,o){const f=F(c,o);c.fees=c.fees.filter(x=>x!=f);return'Request deleted'},
 leave(c,me){if(me.r=='leader')no('Make someone else the leader first, or delete the group');leave(c,me.id);return'You left the group'},
 me(c,me,o){const w=who(o.n,o.p);if(c.members.some(m=>m!=me&&m.p==w.p))no('Someone in the group already has that number');me.n=w.n;me.p=w.p;me.txt=!!o.txt;return'Saved'},
 group(c,me,o){const g=c.g;if('n'in o){const n=line(o.n,60);if(!n)no('Give your group a name');g.n=n}if('about'in o)g.about=text(o.about,600);for(const k of['approve','hide'])if(k in o)g[k]=!!o[k];if('guests'in o)g.guests=whole(o.guests,0,6)?o.guests:GUESTS;if('post'in o)g.post=o.post=='admins'?'admins':'all';return'Saved'},
 // p.io is indoor, outdoor or both, p.courts how many courts (0: not known), p.lights y or n ('': not known), p.note anything else. o.req: the member's request this answers.
 place(c,me,o,now){const q=o.req?(c.reqs||[]).find(r=>r.id===o.req)||no('Someone already answered that request'):null,x=spot(o);if(!x.n)no('Give the place a name');let p=o.id?c.places.find(p=>p.id===o.id):q?c.places.find(p=>same(p.n,x.n)):null;if(c.places.some(y=>y!=p&&y.n==x.n))no('You already have a place with that name');
   if(p){for(const s of[...c.ses,...c.series])if(s.p==p.n)s.p=x.n;Object.assign(p,x)}else{if(c.places.length>=40)no('That’s the most places one group can have');p={id:uid(),...x};c.places.push(p)}if(o.main)c.places=[p,...c.places.filter(y=>y!=p)];
   if(!q)return'Saved';c.reqs=c.reqs.filter(r=>r!=q);return'Added to Locations'+(tell(c,me.id,now,`${p.n} is now on the Locations page. Thanks for asking for it!`,[q.by])?`, and ${M(c,q.by).n} told`:'')},
 placeDel(c,me,o,now,today){const p=c.places.find(p=>p.id===o.id)||no('Already gone');if(c.series.some(r=>r.p==p.n)||c.ses.some(s=>s.p==p.n&&s.d>=today))no('There are play times at that place. Move them first with Change many.');c.places=c.places.filter(x=>x!=p);return'Removed'},
 // Any member can ask for a court to be added. c.reqs holds the ones nobody has answered yet; only the leader, the admins and whoever asked see them.
 courtAsk(c,me,o,now){c.reqs??=[];const x=spot({io:'',...o});if(!x.n)no('Fill in the name of the place');if(!x.addr)no('Fill in the address, or at least the street or town');if(c.places.some(p=>same(p.n,x.n)))no('That place is already on the Locations page');if(c.reqs.some(r=>same(r.n,x.n)))no('Someone already asked for that place');
   if(c.reqs.filter(r=>r.by==me.id).length>=5)no('You have 5 requests waiting. Let your leader answer those first.');if(c.reqs.length>=60)no('There are a lot of requests waiting. Try again later.');c.reqs.unshift({id:uid(),by:me.id,at:now,...x});return'Sent to your leader and admins'},
 courtUn(c,me,o){const q=(c.reqs||[]).find(r=>r.id===o.id&&r.by==me.id)||no('That request was already answered');c.reqs=c.reqs.filter(r=>r!=q);return'Request taken back'},
 courtNo(c,me,o,now){const q=(c.reqs||[]).find(r=>r.id===o.id)||no('Someone already answered that request'),w=line(o.why,200);c.reqs=c.reqs.filter(r=>r!=q);return'Request declined'+(tell(c,me.id,now,`We’re not adding ${q.n} to our locations right now.${w?' '+w:''}`,[q.by])?`, and ${M(c,q.by).n} told`:'')},
 ask(c,me,o,now,today){const s=o.sid?c.ses.find(x=>x.id===o.sid)||no('That play time is gone'):null;if(s){coming(s,today);if(s.x)no('That one is canceled')}const where=line(o.where,120),when=line(o.when,80);if(!s&&(!where||!when))no('Add where and when');
   const to=list(o.to,300).filter(x=>x!=me.id&&c.members.some(m=>m.id==x&&m.s=='in'));if(!to.length)no('Choose who to ask');if(c.msgs.filter(m=>m.by==me.id&&m.k=='need'&&now-m.at<36e5).length>=10)no('That’s a lot of requests this hour. Try again later.');
   c.msgs.unshift({id:uid(),by:me.id,at:now,k:'need',sid:s?s.id:null,where,when,need:whole(o.need,1,20)?o.need:1,t:text(o.text,300),to,yes:[],no:[]});return'Sent to '+many(to.length,'person')},
 yes(c,me,o,now,today){const m=c.msgs.find(m=>m.id===o.id&&m.to.includes(me.id))||no('That request is gone');if(m.yes.includes(me.id))return'You’re in';let t=`You’re in. ${c.members.find(x=>x.id==m.by)?.n||'They'} can see it.`;if(m.sid){const s=S(c,{id:m.sid});coming(s,today);if(s.x)no('That one is canceled');t=signup(s,me.id)?'You’re in, and on the sign-up list':'It just filled up, so you’re on the wait list'}m.no=m.no.filter(x=>x!=me.id);m.yes.push(me.id);return t},
 no(c,me,o,now,today){const m=c.msgs.find(m=>m.id===o.id&&m.to.includes(me.id))||no('That request is gone');if(!m.no.includes(me.id)){m.no.push(me.id);m.yes=m.yes.filter(x=>x!=me.id)}const s=m.sid&&c.ses.find(s=>s.id==m.sid);if(s&&!s.x&&s.d>=today&&!s.in.includes(me.id)&&!s.w.includes(me.id))cant(s,me.id,true);return'OK, they’ll know'},
 say(c,me,o,now){if(c.g.post=='admins'&&me.r=='member')no('Only the leader and admins can post right now');const t=text(o.text,600),pic=o.pic&&typeof o.pic.id=='string'&&whole(o.pic.w,1,4000)&&whole(o.pic.h,1,4000)?{id:o.pic.id,w:o.pic.w,h:o.pic.h}:null;if(!t&&!pic)no('Type a message first');const mine=c.chat.filter(x=>x.by==me.id);if(pic&&mine.filter(x=>x.pic&&now-x.at<36e5).length>=20)no('That’s a lot of photos this hour. Try again later.');if(mine.length&&now-mine[mine.length-1].at<600)no('One at a time');c.chat.push({id:uid(),by:me.id,at:now,t,...(pic?{pic}:{})});c.chat=c.chat.slice(-300);const P=c.chat.filter(x=>x.pic);P.slice(0,Math.max(0,P.length-PHOTOS)).forEach(x=>{delete x.pic;x.old=true});return''},
 unsay(c,me,o){const x=c.chat.find(x=>x.id===o.id)||no('Already gone');if(x.by!=me.id&&me.r=='member')no('You can only delete your own');c.chat=c.chat.filter(y=>y!=x);return'Message deleted'}
};
const forget=(c,s)=>{const r=s.s&&c.series.find(r=>r.id==s.s);if(r&&!r.skip.includes(s.d)){r.skip.push(s.d);r.skip.sort()}};
// What one person is allowed to see.
export function view(c,id){const me=c.members.find(m=>m.id==id);if(!me)return null;if(me.s!='in')return{me:id,wait:true,g:{n:c.g.n},members:[{id,n:me.n,r:'member',s:me.s}]};const staff=me.r!='member';
  return{me:id,g:c.g,places:c.places,reqs:(c.reqs||[]).filter(r=>staff||r.by==id),series:c.series,ses:c.ses,chat:c.chat,fees:(c.fees||[]).filter(f=>staff||f.to.includes(id)).map(f=>{if(staff)return f;const own=o=>o&&Object.hasOwn(o,id)?{[id]:o[id]}:{};return{...f,to:[id],x:own(f.x),paid:own(f.paid),said:own(f.said)}}),members:c.members.filter(m=>staff||m.s=='in').map(m=>({id:m.id,n:m.n,r:m.r,s:m.s,...(staff||!c.g.hide||m.id==id?{p:m.p}:{}),...(staff||m.id==id?{txt:m.txt}:{})})),msgs:c.msgs.filter(m=>m.by==id||m.to.includes(id)).map(m=>m.by==id||staff?m:{...m,no:m.no.filter(x=>x==id)})}}
