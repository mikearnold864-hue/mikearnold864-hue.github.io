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
export const monday=d=>plus(d,-dow(d));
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
export const isGuest=id=>id[0]=='g',GUESTS=3;
export const guestName=(c,s,id)=>{const g=s.g&&Object.hasOwn(s.g,id)?s.g[id]:null,h=g&&c.members.find(m=>m.id==g.by)?.n;return!g?'A guest':g.n?g.n+(g.walk||!h?' (guest)':` (guest of ${h})`):h&&!g.walk?h+'’s guest':'A guest'};
// Round robins: 5 minutes to settle in, then timed games with 3 minutes between them, never past 2 hours.
export const SETTLE=5,SWITCH=3,LIMIT=120,roundsIn=(mins,game)=>Math.max(0,Math.floor((mins-SETTLE)/(game+SWITCH)));
// The first round that can still be made again: everything up to the last score, and a round whose clock was started, stays.
export const kept=r=>Math.max(0,r.ck?r.ck.r+1:0,...Object.keys(r.sc).map(k=>parseInt(k)+1));

export function create(o){const m={id:uid(),...who(o.n,o.p),r:'leader',s:'in',txt:true},n=line(o.group,60);if(!n)no('Give your group a name');
  const c={v:1,rev:1,filled:'',g:{n,about:'',tz:line(o.tz,60)||'America/New_York',approve:false,hide:true,post:'all'},members:[m],places:[],series:[],ses:[],msgs:[],chat:[]};
  if(line(o.place,60))c.places.push({id:uid(),n:line(o.place,60),addr:line(o.addr,160)});return c}
export function join(c,o){const w=who(o.n,o.p);let m=c.members.find(x=>x.p==w.p);if(m&&m.s=='in')no('That number is already in this group. Ask your leader to send you a sign-in link.');
  if(!m){if(c.members.length>=300)no('This group is full');m={id:uid(),r:'member',p:w.p};c.members.push(m)}
  m.n=w.n;m.txt=!!o.txt;m.s=c.g.approve?'wait':'in';c.rev++;return m}

const fit=s=>{const all=[...s.in,...s.w];s.in=all.slice(0,s.c);s.w=all.slice(s.c)};
const key=s=>s.d+'|'+s.a+'|'+s.p;
export const falls=(r,d)=>d>=r.from&&(!r.to||d<=r.to)&&r.days.includes(dow(d))&&!r.skip.includes(d)&&(r.every!=2||Math.round((Date.parse(monday(d))-Date.parse(monday(r.from)))/6048e5)%2==0);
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
  return{...times(o),days,every:o.every==2?2:1,from:o.from,to:o.to||null,skip:list(o.skip,120).filter(isDate).sort()}}
const learn=(c,p)=>{if(!c.places.some(x=>x.n==p)){if(c.places.length>=40)no('Remove a place in Settings first');c.places.push({id:uid(),n:p,addr:''})}};
const tell=(c,id,now,t,to)=>{to=[...new Set(to)].filter(x=>x!=id&&!isGuest(x));if(to.length)c.msgs.unshift({id:uid(),by:id,at:now,k:'note',t,to,yes:[],no:[]});return to.length};
// Takes someone off, along with the guests they brought, and gives back who moved up from the wait list. Walk-ins an admin added stay.
const drop=(s,id,all)=>{const was=new Set(s.in),off=new Set([id]);for(const k in s.g||{})if(k===id||s.g[k].by==id&&(all||!s.g[k].walk)){off.add(k);delete s.g[k]}s.in=s.in.filter(x=>!off.has(x));s.w=s.w.filter(x=>!off.has(x));fit(s);return s.in.filter(x=>!was.has(x))};
const named=(c,s,id)=>isGuest(id)?guestName(c,s,id):M(c,id).n;
const leave=(c,id)=>{for(const s of c.ses)drop(s,id,true);c.members=c.members.filter(m=>m.id!=id);c.chat=c.chat.filter(x=>x.by!=id);c.msgs=c.msgs.filter(x=>x.by!=id);for(const m of c.msgs)for(const k of['to','yes','no'])m[k]=m[k].filter(x=>x!=id)};

const STAFF=new Set('series,seriesEdit,seriesDel,one,change,copy,edit,cancel,del,kick,put,invite,approve,rm,group,place,placeDel,robin,robinDel,clock'.split(','));
export const UNDO=new Set('in,out,series,seriesEdit,seriesDel,one,change,copy,edit,cancel,del,kick,put,yes,guest,unguest,robin,robinDel,score'.split(','));
// Does one thing for one person. Changes c and returns the words to show them; throws No if it isn't allowed.
export function act(c,id,o,now,today){const me=c.members.find(m=>m.id==id&&m.s=='in');if(!me)no('You’re not in this group');if(!o||!Object.hasOwn(DO,o.t))no('Update the page and try again');
  if(STAFF.has(o.t)&&me.r=='member')no('Only the leader and admins can do that');const r=DO[o.t](c,me,o,now,today);if(o.t!='say'&&o.t!='unsay')c.rev++;return r}
const S=(c,o)=>c.ses.find(s=>s.id===o.id)||no('That play time is gone'),M=(c,x)=>c.members.find(m=>m.id===x)||no('That person has left the group');
const coming=(s,today)=>s.d<today&&no('That play time is over');
const below=(me,m)=>{if(m.r=='leader'||m.r=='admin'&&me.r!='leader')no('Only the leader can do that')};
const at=s=>full(s.d)+', '+clock(s.a);
const signup=(s,id)=>{if(!s.in.includes(id)&&!s.w.includes(id))(s.in.length<s.c?s.in:s.w).push(id);return s.in.includes(id)};
const DO={
 in(c,me,o,now,today){const s=S(c,o);coming(s,today);if(s.x)no('That one is canceled');return signup(s,me.id)?`You’re in for ${at(s)}`:'You’re on the wait list'},
 out(c,me,o){const s=S(c,o),g=Object.values(s.g||{}).filter(g=>g.by==me.id&&!g.walk).length,n=drop(s,me.id),w=g?`You and your ${many(g,'guest')} are off`:'You’re off the list';return n.length?`${w}. ${n.map(x=>named(c,s,x)).join(', ')} moved up from the wait list.`:w},
 // A member brings guests by signing up first. The leader and admins can also add a walk-in to any play time.
 guest(c,me,o,now,today){const s=S(c,o),staff=me.r!='member',walk=staff&&!!o.walk,max=staff?8:c.g.guests??GUESTS,G=Object.values(s.g||{});coming(s,today);if(s.x)no('That one is canceled');
   if(!walk&&!s.in.includes(me.id)&&!s.w.includes(me.id))no('Sign yourself up first, then add your guest');if(!walk&&!max)no('This group isn’t taking guests right now');if(!walk&&G.filter(g=>g.by==me.id&&!g.walk).length>=max)no(`You can bring up to ${many(max,'guest')}`);if(G.length>=40)no('That’s a lot of guests for one play time');
   const id='g'+uid(),n=line(o.n,40);s.g={...s.g,[id]:{n,by:me.id,...(walk?{walk:true}:{})}};const r=signup(s,id);return`${n||'Your guest'} is ${r?'in':'on the wait list'}`},
 unguest(c,me,o){const s=S(c,o),g=s.g&&Object.hasOwn(s.g,o.who)?s.g[o.who]:no('Already off');if(g.by!=me.id&&me.r=='member')no('You can only take off your own guests');const n=drop(s,o.who);return(g.n||'Your guest')+' is off'+(n.length?`. ${n.map(x=>named(c,s,x)).join(', ')} moved up from the wait list.`:'')},
 // The page works out the games; this checks them. s.rr: p the players, r rounds of courts of four places in p, sc the scores, ck the running clock,
 // has who was signed up then and on which of them were there to play.
 robin(c,me,o,now,today){const s=S(c,o);coming(s,today);if(s.x)no('That one is canceled');const was=s.rr,keep=was?kept(was):0,p=list(o.p,80),mins=keep?was.mins:o.mins,game=keep?was.game:o.game;if(was&&o.keep!==keep)no('Someone just changed this round robin. Look again, then try once more.');
   if(!whole(mins,30,LIMIT))no('A round robin can be up to 2 hours');if(!whole(game,8,25))no('Choose how long each game is');if(!whole(o.courts,1,15))no('Choose how many courts you have');if(keep&&was.p.some((x,i)=>x!==p[i]))no('Look again, then try once more');
   const fresh=Array.isArray(o.r)?o.r:[],max=roundsIn(mins,game);if(!fresh.length||keep+fresh.length>max)no('That’s too many games for the time');
   for(const r of fresh){const f=Array.isArray(r)?r.flat():[];if(!f.length||r.length>o.courts||r.some(g=>!Array.isArray(g)||g.length!=4)||new Set(f).size!=f.length||f.some(i=>!whole(i,0,p.length-1)||!s.in.includes(p[i])))no('The list of players just changed. Try again.')}
   s.rr={p,r:[...(keep?was.r.slice(0,keep):[]),...fresh.map(r=>r.map(g=>[...g]))],sc:keep?was.sc:{},courts:o.courts,mins,game,by:me.id,ck:keep?was.ck:null,has:[...s.in],on:list(o.on,80).filter(x=>s.in.includes(x))};
   const k=o.tell?tell(c,me.id,now,`The round robin for ${at(s)} at ${s.p} is ${was?'updated':'ready'}. Open it on the schedule to see your games.`,s.in):0;return(was?'Round robin updated':'Round robin made')+(k?`, and ${many(k,'player')} told`:'')},
 robinDel(c,me,o){const s=S(c,o);if(!s.rr)no('Already gone');delete s.rr;return'Round robin deleted'},
 clock(c,me,o,now){const r=S(c,o).rr||no('That round robin is gone');if(o.r===null)r.ck=null;else{if(!whole(o.r,0,r.r.length-1))no('Pick a round');r.ck={r:o.r,end:now+r.game*6e4}}return o.r===null?'Clock stopped':`Round ${o.r+1} has started`},
 score(c,me,o){const s=S(c,o),r=s.rr||no('That round robin is gone');if(me.r=='member'&&!r.p.includes(me.id))no('Only the players and admins can put in scores');if(!whole(o.r,0,r.r.length-1)||!whole(o.c,0,r.r[o.r].length-1))no('That game isn’t there any more');const k=o.r+'-'+o.c;
   if(JSON.stringify(o.g)!=JSON.stringify(r.r[o.r][o.c]))no('That game was just changed. Look again.');if(o.a===null){delete r.sc[k];return'Score cleared'}if(!whole(o.a,0,99)||!whole(o.b,0,99))no('Put in both scores');if(o.a==o.b)no('It can’t end in a tie. Play one more point.');r.sc[k]=[o.a,o.b];return'Score saved'},
 one(c,me,o,now,today){const t=times(o);if(!isDate(o.from)||o.from<today||o.from>plus(today,730))no('Pick a date from today on');const s={...slot({...t,id:null},o.from)};if(c.ses.some(x=>key(x)==key(s)))no('That time is already on the calendar');if(c.ses.length>=1500)no('The calendar is full');learn(c,t.p);c.ses.push(s);return`Added ${at(s)}`},
 series(c,me,o,now,today){if(c.series.length>=40)no('That’s the most repeating times one group can have');const r={id:uid(),...repeat(o)};if(r.to&&r.to<today)no('The last date has already passed');learn(c,r.p);c.series.push(r);const n=fill(c,today);return`Repeating time added, with ${many(n,'play time')} on the calendar so far`},
 seriesEdit(c,me,o,now,today){const r=c.series.find(x=>x.id===o.id)||no('That repeating time is gone'),n=repeat(o);learn(c,n.p);Object.assign(r,n);const hit=[],gone=new Set();
   for(const s of c.ses)if(s.s==r.id&&s.d>=today&&!s.own){if(!falls(r,s.d)){gone.add(s.id);hit.push(...s.in,...s.w)}else{if(s.a!=r.a||s.b!=r.b||s.p!=r.p)hit.push(...s.in,...s.w);Object.assign(s,{a:r.a,b:r.b,p:r.p,c:r.c});fit(s)}}
   c.ses=c.ses.filter(s=>!gone.has(s.id));r.thru=null;const own=new Set(c.ses.filter(s=>s.s==r.id).map(s=>s.d)),skip=r.skip;r.skip=[...skip,...own];fill(c,today);r.skip=skip;
   const k=o.tell?tell(c,me.id,now,`Schedule change: our ${r.days.map(d=>DAYS[d]).join(', ')} time is now ${clock(r.a)} to ${clock(r.b)} at ${r.p}. Please check your sign-ups.`,hit):0;return'Repeating time changed'+(k?`, and ${many(k,'player')} told`:'')},
 seriesDel(c,me,o,now,today){const r=c.series.find(x=>x.id===o.id)||no('That repeating time is gone'),go=c.ses.filter(s=>s.s==r.id&&s.d>=today),hit=go.flatMap(s=>[...s.in,...s.w]);c.series=c.series.filter(x=>x!=r);c.ses=c.ses.filter(s=>!go.includes(s));
   if(o.tell)tell(c,me.id,now,`Our ${r.days.map(d=>DAYS[d]).join(', ')} ${clock(r.a)} time at ${r.p} has stopped.`,hit);return`Stopped, and ${many(go.length,'play time')} taken off`},
 change(c,me,o,now,today){const ids=new Set(list(o.ids,1500)),on=c.ses.filter(s=>ids.has(s.id)&&s.d>=today).sort((a,b)=>a.d<b.d?-1:1),hit=on.flatMap(s=>[...s.in,...s.w]);if(!on.length)no('Nothing to change');let w;
   if(o.do=='time'){const t=times({...o,p:'x',c:4});on.forEach(s=>{s.a=t.a;s.b=t.b});w='now start at '+clock(t.a)}
   else if(o.do=='place'){const p=line(o.p,60)||no('Fill in the new place');learn(c,p);on.forEach(s=>s.p=p);w='moved to '+p}
   else if(o.do=='spots'){if(!whole(o.c,2,60))no('Choose how many can play');on.forEach(s=>{s.c=o.c;fit(s)});w='now have room for '+o.c}
   else if(o.do=='cancel'){on.forEach(s=>s.x=true);w='are canceled'}else if(o.do=='open'){on.forEach(s=>s.x=false);w='are back on'}
   else if(o.do=='del'){on.forEach(s=>forget(c,s));const g=new Set(on);c.ses=c.ses.filter(s=>!g.has(s));w='were taken off the calendar'}else no('Pick what should happen');
   on.forEach(s=>s.own=true);const k=o.tell?tell(c,me.id,now,`Schedule change: ${many(on.length,'play time')}, ${nice(on[0].d)} to ${nice(on[on.length-1].d)}, ${w}. Please check the schedule.`,hit):0;return`Changed ${many(on.length,'play time')}`+(k?`, and ${many(k,'player')} told`:'')},
 copy(c,me,o,now,today){if(!isDate(o.from)||!whole(o.n,1,26))no('Pick a week');const m=monday(o.from),have=new Set(c.ses.map(key));let n=0;for(const s of c.ses.filter(s=>s.d>=m&&s.d<plus(m,7)&&!s.x))for(let i=1;i<=o.n;i++){const t={...slot({...s,id:null},plus(s.d,7*i))};if(t.d<today||have.has(key(t))||c.ses.length>=1500)continue;have.add(key(t));c.ses.push(t);n++}if(!n)no('Those weeks already have these times');return`Added ${many(n,'play time')}`},
 edit(c,me,o,now,today){const s=S(c,o),t=times(o);if(!isDate(o.d)||o.d<today)no('Pick a date from today on');const moved=s.d!=o.d||s.a!=t.a||s.p!=t.p,old=at(s);if(o.d!=s.d)forget(c,s);learn(c,t.p);Object.assign(s,t,{d:o.d,own:true});fit(s);const k=moved&&o.tell?tell(c,me.id,now,`${old} is now ${at(s)} at ${s.p}.`,[...s.in,...s.w]):0;return'Saved'+(k?`, and ${many(k,'player')} told`:'')},
 cancel(c,me,o,now){const s=S(c,o);s.x=!s.x;s.own=true;const k=o.tell?tell(c,me.id,now,`${at(s)} at ${s.p} is ${s.x?'canceled':'back on'}.`,[...s.in,...s.w]):0;return(s.x?'Canceled':'Back on')+(k?`, and ${many(k,'player')} told`:'')},
 del(c,me,o){const s=S(c,o);forget(c,s);c.ses=c.ses.filter(x=>x!=s);return'Deleted'},
 kick(c,me,o){const s=S(c,o);drop(s,o.who);return'Taken off'},
 put(c,me,o,now,today){const s=S(c,o),m=M(c,o.who);coming(s,today);if(m.s!='in')no('They haven’t joined yet');return signup(s,m.id)?`${m.n} is in`:`${m.n} is on the wait list`},
 invite(c,me,o){let n=0;for(const x of(Array.isArray(o.list)?o.list:[]).slice(0,100)){const p=digits(x?.p);if(p.length!=10)continue;const m=c.members.find(y=>y.p==p);if(m){if(m.s=='invited'&&line(x.n,40))m.n=line(x.n,40);continue}if(c.members.length>=300)no('This group is full');c.members.push({id:uid(),n:line(x.n,40)||'New player',p,r:'member',s:'invited',txt:false});n++}return n?`${many(n,'person')} added to your invited list`:'They’re already on your list'},
 approve(c,me,o){const m=M(c,o.who);if(m.s!='wait')no('Already handled');m.s='in';return m.n+' is in'},
 rm(c,me,o){const m=M(c,o.who);if(m==me)no('Use Leave this group in Settings');below(me,m);leave(c,m.id);return m.n+' removed'},
 admin(c,me,o){if(me.r!='leader')no('Only the leader can pick admins');const m=M(c,o.who);if(m==me||m.s!='in')no('They need to join first');m.r=m.r=='admin'?'member':'admin';return`${m.n} is ${m.r=='admin'?'now an admin':'a regular member again'}`},
 lead(c,me,o){if(me.r!='leader')no('Only the leader can do that');const m=M(c,o.who);if(m==me||m.s!='in')no('They need to join first');m.r='leader';me.r='admin';return m.n+' is the leader now'},
 leave(c,me){if(me.r=='leader')no('Make someone else the leader first, or delete the group');leave(c,me.id);return'You left the group'},
 me(c,me,o){const w=who(o.n,o.p);if(c.members.some(m=>m!=me&&m.p==w.p))no('Someone in the group already has that number');me.n=w.n;me.p=w.p;me.txt=!!o.txt;return'Saved'},
 group(c,me,o){const g=c.g;if('n'in o){const n=line(o.n,60);if(!n)no('Give your group a name');g.n=n}if('about'in o)g.about=text(o.about,600);for(const k of['approve','hide'])if(k in o)g[k]=!!o[k];if('guests'in o)g.guests=whole(o.guests,0,6)?o.guests:GUESTS;if('post'in o)g.post=o.post=='admins'?'admins':'all';return'Saved'},
 place(c,me,o){const n=line(o.n,60),addr=line(o.addr,160);if(!n)no('Give the place a name');if(c.places.some(p=>p.n==n&&p.id!==o.id))no('You already have a place with that name');let p=o.id&&c.places.find(p=>p.id===o.id);if(p){for(const s of[...c.ses,...c.series])if(s.p==p.n)s.p=n;p.n=n;p.addr=addr}else{if(c.places.length>=40)no('That’s the most places one group can have');p={id:uid(),n,addr};c.places.push(p)}if(o.main)c.places=[p,...c.places.filter(x=>x!=p)];return'Saved'},
 placeDel(c,me,o,now,today){const p=c.places.find(p=>p.id===o.id)||no('Already gone');if(c.series.some(r=>r.p==p.n)||c.ses.some(s=>s.p==p.n&&s.d>=today))no('There are play times at that place. Move them first with Change many.');c.places=c.places.filter(x=>x!=p);return'Removed'},
 ask(c,me,o,now,today){const s=o.sid?c.ses.find(x=>x.id===o.sid)||no('That play time is gone'):null;if(s){coming(s,today);if(s.x)no('That one is canceled')}const where=line(o.where,120),when=line(o.when,80);if(!s&&(!where||!when))no('Add where and when');
   const to=list(o.to,300).filter(x=>x!=me.id&&c.members.some(m=>m.id==x&&m.s=='in'));if(!to.length)no('Choose who to ask');if(c.msgs.filter(m=>m.by==me.id&&m.k=='need'&&now-m.at<36e5).length>=10)no('That’s a lot of requests this hour. Try again later.');
   c.msgs.unshift({id:uid(),by:me.id,at:now,k:'need',sid:s?s.id:null,where,when,need:whole(o.need,1,20)?o.need:1,t:text(o.text,300),to,yes:[],no:[]});return'Sent to '+many(to.length,'person')},
 yes(c,me,o,now,today){const m=c.msgs.find(m=>m.id===o.id&&m.to.includes(me.id))||no('That request is gone');if(m.yes.includes(me.id))return'You’re in';let t=`You’re in. ${c.members.find(x=>x.id==m.by)?.n||'They'} can see it.`;if(m.sid){const s=S(c,{id:m.sid});coming(s,today);if(s.x)no('That one is canceled');t=signup(s,me.id)?'You’re in, and on the sign-up list':'It just filled up, so you’re on the wait list'}m.no=m.no.filter(x=>x!=me.id);m.yes.push(me.id);return t},
 no(c,me,o){const m=c.msgs.find(m=>m.id===o.id&&m.to.includes(me.id))||no('That request is gone');if(!m.no.includes(me.id)){m.no.push(me.id);m.yes=m.yes.filter(x=>x!=me.id)}return'OK, they’ll know'},
 say(c,me,o,now){if(c.g.post=='admins'&&me.r=='member')no('Only the leader and admins can post right now');const t=text(o.text,600);if(!t)no('Type a message first');const mine=c.chat.filter(x=>x.by==me.id);if(mine.length&&now-mine[mine.length-1].at<600)no('One at a time');c.chat.push({id:uid(),by:me.id,at:now,t});c.chat=c.chat.slice(-300);return''},
 unsay(c,me,o){const x=c.chat.find(x=>x.id===o.id)||no('Already gone');if(x.by!=me.id&&me.r=='member')no('You can only delete your own');c.chat=c.chat.filter(y=>y!=x);return'Message deleted'}
};
const forget=(c,s)=>{const r=s.s&&c.series.find(r=>r.id==s.s);if(r&&!r.skip.includes(s.d)){r.skip.push(s.d);r.skip.sort()}};
// What one person is allowed to see.
export function view(c,id){const me=c.members.find(m=>m.id==id);if(!me)return null;if(me.s!='in')return{me:id,wait:true,g:{n:c.g.n},members:[{id,n:me.n,r:'member',s:me.s}]};const staff=me.r!='member';
  return{me:id,g:c.g,places:c.places,series:c.series,ses:c.ses,chat:c.chat,members:c.members.filter(m=>staff||m.s=='in').map(m=>({id:m.id,n:m.n,r:m.r,s:m.s,...(staff||!c.g.hide||m.id==id?{p:m.p}:{}),...(staff||m.id==id?{txt:m.txt}:{})})),msgs:c.msgs.filter(m=>m.by==id||m.to.includes(id)).map(m=>m.by==id||staff?m:{...m,no:m.no.filter(x=>x==id)})}}
