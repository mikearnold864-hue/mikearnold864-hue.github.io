// Tries the Pickle Away group service from end to end, and tries to break its rules. Run `npm run dev`, then `node check-club.mjs`.
import WebSocket from'ws';
const U='http://localhost:8787/club',O='http://localhost:8080';let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};
const post=async(c,o,origin=O)=>{const r=await fetch(U+(c?'/'+c:''),{method:'POST',headers:{Origin:origin,'Content-Type':'text/plain'},body:JSON.stringify(o)});let j={};try{j=await r.json()}catch(e){}return{s:r.status,...j}};
const day=n=>new Date(Date.now()+n*864e5).toLocaleDateString('en-CA',{timeZone:'America/New_York'});
ok('other websites are refused',(await post('',{t:'new'},'https://evil.example')).s==403);
ok('a group needs a name and number',(await post('',{t:'new',n:'A',p:'1',group:'G'})).s==409);
const g=await post('',{t:'new',n:'Mike',p:'(864) 555-0110',group:'Test Group',tz:'America/New_York',place:'Park',addr:'1 Main St'}),L=op=>post(g.code,{t:'do',tok:g.tok,op});ok('group made',g.s==200&&g.view.key.length==8);
ok('nobody can remake a group',(await post(g.code,{t:'new',n:'X',p:'8645550199',group:'Mine'})).s==404);
ok('wrong invite key refused',(await post(g.code,{t:'join',key:'BBBBBBBB',n:'Eve',p:'8645550166'})).s==403);
ok('made-up ticket refused',(await post(g.code,{t:'get',tok:'nope'})).s==401);
const j=async(n,p)=>{const r=await post(g.code,{t:'join',key:g.view.key,n,p,txt:true});return{...r,do:op=>post(g.code,{t:'do',tok:r.tok,op})}};
const a=await j('Ann','8645550111'),b=await j('Bob','8645550112'),c=await j('Cal','8645550113');ok('three joined',a.s==200&&c.s==200);
ok('same number can’t join twice',(await j('Fake Ann','864-555-0111')).s==409);
ok('members never see numbers or the invite key',!b.view.key&&b.view.members.every(m=>m.id==b.view.me||!m.p));
let r=await L({t:'series',days:[0,1,2,3,4,5,6],a:540,b:660,p:'Park',c:2,every:1,from:day(0),to:null,skip:[day(3)]});ok('daily time fills 12 weeks, less a skipped day: '+r.view.ses.length,r.view.ses.length==84);
const S=r.view.ses.find(s=>s.d==day(1)).id;
for(const op of[{t:'series',days:[1],a:1,b:2,p:'x',c:4,from:day(1)},{t:'del',id:S},{t:'change',ids:[S],do:'del'},{t:'rm',who:a.view.me},{t:'group',n:'Hacked'},{t:'admin',who:b.view.me},{t:'lead',who:b.view.me},{t:'place',n:'z'},{t:'approve',who:a.view.me},{t:'kick',id:S,who:a.view.me},{t:'constructor'},{t:'__proto__'}])ok('member can’t '+op.t,(await b.do(op)).s==409);
ok('member can’t delete the group or change the link',(await post(g.code,{t:'wipe',tok:b.tok,name:'Test Group'})).s==403&&(await post(g.code,{t:'newkey',tok:b.tok})).s==403);
ok('member can’t get someone else’s sign-in link',(await post(g.code,{t:'link',tok:b.tok,who:g.view.me})).s==403);
const live=[];const w=new WebSocket(`ws://localhost:8787/club/${g.code}`,{origin:O});await new Promise(k=>w.on('open',k));w.send(JSON.stringify({tok:c.tok}));w.on('message',m=>live.push(JSON.parse(m)));
await Promise.all([a.do({t:'in',id:S}),b.do({t:'in',id:S}),c.do({t:'in',id:S})]);r=await L({t:'group',about:'hi'});let s=r.view.ses.find(s=>s.id==S);ok('three at once: two in, one waiting',s.in.length==2&&s.w.length==1);
const who=[a,b,c].find(x=>x.view.me==s.in[0]);r=await who.do({t:'out',id:S});s=r.view.ses.find(s=>s.id==S);ok('wait list moves up',s.in.length==2&&!s.w.length&&/moved up/.test(r.msg));
r=await post(g.code,{t:'undo',tok:who.tok});s=r.view.ses.find(s=>s.id==S);ok('undo',s.in.length==2&&s.w.length==1);
await a.do({t:'out',id:S});await b.do({t:'say',text:'<b>hi</b>'});ok('undo refused after someone else changes things',(await (await b.do({t:'in',id:S}),post(g.code,{t:'undo',tok:a.tok}))).s==409);
await new Promise(k=>setTimeout(k,300));ok('others hear changes live',live.length>4&&live.at(-1).view.chat[0].t=='<b>hi</b>');
const sr=(await L({t:'group',about:''})).view.series[0];r=await L({t:'edit',id:S,d:day(1),a:600,b:700,p:'Gym',c:4,tell:true});ok('edit one date tells its players',/told/.test(r.msg)&&r.view.places.length==2);
r=await L({t:'del',id:r.view.ses.find(s=>s.d==day(5)).id});r=await L({t:'seriesEdit',id:sr.id,days:sr.days,every:1,from:sr.from,to:null,skip:r.view.series[0].skip,a:570,b:690,p:'Park',c:6,tell:true});
ok('series edit moves the rest, keeps the edited date, and a deleted date stays gone',r.view.ses.find(s=>s.id==S).a==600&&!r.view.ses.some(s=>s.d==day(5)||s.d==day(3))&&r.view.ses.filter(s=>s.a==570).length==82&&r.view.ses.length==83);
r=await L({t:'seriesEdit',id:sr.id,days:[0],every:2,from:sr.from,to:null,skip:[],a:570,b:690,p:'Park',c:6});ok('every other Monday: '+(r.view.ses.length-1),r.view.ses.length-1>=6&&r.view.ses.length-1<=7);
r=await L({t:'place',id:r.view.places[0].id,n:'Big Park',addr:'2 Main'});ok('renaming a place renames it everywhere',r.view.series[0].p=='Big Park'&&!r.view.ses.some(s=>s.p=='Park'));
r=await a.do({t:'ask',sid:S,need:1,to:[b.view.me,'nobody'],text:'come'});ok('ask reaches only real members',r.view.msgs[0].to.length==1);r=await b.do({t:'no',id:r.view.msgs[0].id});r=await b.do({t:'yes',id:r.view.msgs[0].id});ok('yes signs them up',r.view.ses.find(s=>s.id==S).in.includes(b.view.me));ok('Cal can’t see it',!(await post(g.code,{t:'get',tok:c.tok})).view.msgs.some(m=>m.k=='need'));
// Guests and round robins, on a play time of their own.
{const day1=day(1),P='Robin Park';r=await L({t:'one',days:[],a:540,b:660,p:P,c:5,every:0,from:day1});const id=r.view.ses.find(s=>s.p==P).id,at=v=>v.view.ses.find(s=>s.id==id),me=a.view.me;
ok('guest needs the member first',(await a.do({t:'guest',id,n:'Pat'})).s==409);await L({t:'in',id});await a.do({t:'in',id});r=await a.do({t:'guest',id,n:'Pat'});ok('a guest counts as a player',at(r).in.length==3&&at(r).in[2][0]=='g');
await a.do({t:'guest',id,n:'Lee'});await b.do({t:'in',id});r=await a.do({t:'guest',id,n:'Kim'});ok('a guest waits when it’s full',at(r).in.length==5&&at(r).w.length==1);ok('three guests at most',(await a.do({t:'guest',id,n:'Four'})).s==409);
const pat=at(r).in[2];ok('only the host or an admin takes a guest off',(await b.do({t:'unguest',id,who:pat})).s==409&&(await b.do({t:'unguest',id,who:'__proto__'})).s==409);
const G=()=>at(r).in,mk=(x={})=>({t:'robin',id,keep:0,p:G(),on:G(),r:[[[0,1,2,3]],[[1,4,2,0]]],courts:1,mins:120,game:12,...x});
ok('members can’t make a round robin',(await b.do(mk())).s==409);ok('no more than 2 hours',(await L(mk({mins:135}))).s==409&&(await L(mk({r:Array(9).fill([[0,1,2,3]])}))).s==409);
ok('bad games refused',(await L(mk({r:[[[0,0,1,2]]]}))).s==409&&(await L(mk({r:[[[0,1,2,9]]]}))).s==409&&(await L(mk({p:['x','y','z','q']}))).s==409&&(await L(mk({r:[[[0,1,2,3]],'x']}))).s==409);
r=await L(mk({tell:true}));ok('round robin made, members told',at(r).rr.r.length==2&&/2 players told/.test(r.msg));const g0=[0,1,2,3];
ok('no ties, and someone not in it can’t score',(await b.do({t:'score',id,r:0,c:0,g:g0,a:7,b:7})).s==409&&(await c.do({t:'score',id,r:0,c:0,g:g0,a:9,b:7})).s==409);r=await b.do({t:'score',id,r:0,c:0,g:g0,a:9,b:7});ok('a player puts in a score',at(r).rr.sc['0-0'][0]==9);
ok('a played round can’t be made again',(await L(mk())).s==409);r=await L({t:'clock',id,r:1});ok('clock starts for everyone',at(r).rr.ck.end>Date.now()+7e5);await L({t:'clock',id,r:null});
r=await L(mk({keep:1,r:[[[3,1,4,0]]]}));ok('later rounds can, and the score stays',at(r).rr.r.length==2&&at(r).rr.sc['0-0'][1]==7&&at(r).rr.r[1][0][0]==3);
r=await L({t:'guest',id,n:'Walk In',walk:true});ok('admin adds a walk-in',at(r).w.length==2);r=await a.do({t:'out',id});ok('guests leave with their host, and the walk-in moves up',at(r).in.length==3&&!at(r).w.length&&!at(r).in.includes(me)&&/2 guests|3 guests/.test(r.msg)&&/Walk In/.test(r.msg));
// Up and down the river, with eight players on two courts.
r=await L({t:'edit',id,d:day1,a:540,b:660,p:P,c:12});for(const n of['E','F','G','H','I'])r=await L({t:'guest',id,n,walk:true});const p8=at(r).in.slice(0,8),R=x=>({t:'robin',id,keep:0,how:'river',p:p8,on:p8,courts:2,mins:120,game:12,buzz:true,...x});
await L({t:'robinDel',id});ok('river needs 8 players and 2 courts',(await L(R({on:p8.slice(0,7)}))).s==409&&(await L(R({courts:1}))).s==409);r=await L(R());ok('river starts with one round',at(r).rr.r.length==1&&at(r).rr.r[0].length==2);
const q0=at(r).rr.r[0];r=await L({t:'score',id,r:0,c:0,g:q0[0],a:11,b:3});ok('no next round until every score is in',at(r).rr.r.length==1);r=await L({t:'score',id,r:0,c:1,g:q0[1],a:4,b:9});const up=x=>at(r).rr.r[1][0].flat().includes(x);ok('then winners go up and losers go down',at(r).rr.r.length==2&&up(q0[0][0])&&up(q0[0][1])&&up(q0[1][2])&&up(q0[1][3])&&/Round 2 is ready/.test(r.msg));
r=await L({t:'score',id,r:0,c:1,g:q0[1],a:9,b:4});ok('fixing a score makes the next round again',at(r).rr.r.length==2&&up(q0[1][0])&&!up(q0[1][2]));r=await L({t:'next',id,r:1});ok('an admin can go on without scores',at(r).rr.r.length==3);ok('but not twice',(await L({t:'next',id,r:1})).s==409&&(await b.do({t:'next',id,r:2})).s==409);
r=await L({t:'robinTell',id});ok('send to players',/Sent to/.test(r.msg)&&(await L({t:'robinTell',id})).s==409&&(await b.do({t:'robinTell',id})).s==409);ok('only admins see who has alerts on',Array.isArray(r.view.buzz)&&!(await post(g.code,{t:'get',tok:b.tok})).view.buzz);
await L({t:'group',guests:0});await a.do({t:'in',id});ok('guests can be turned off',(await a.do({t:'guest',id,n:'No'})).s==409);r=await L({t:'robinDel',id});ok('round robin deleted',!at(r).rr);await L({t:'del',id})}
// Holidays.
{const y=+day(0).slice(0,4)+1;let R=await L({t:'series',days:[0,1,2,3,4,5,6],a:300,b:330,p:'Holiday Park',c:4,every:1,from:day(0),to:null,skip:[],hol:['pres','mlk','easter','mem','jul4','labor','thx','xmas','ny','bogus']});const q=R.view.series.find(s=>s.p=='Holiday Park'),{holiday}=await import('./src/club-rules.js');ok('made-up holidays ignored',!q.hol.includes('bogus'));ok('nothing lands on a skipped holiday',R.view.ses.filter(s=>s.s==q.id).every(s=>!q.hol.includes(holiday(s.d))));
ok('holiday dates are right',['2027-01-18','2027-02-15','2027-03-28','2027-05-31','2027-07-04','2027-09-06','2027-10-11','2027-11-25','2027-11-26','2028-04-16','2028-11-23','2028-11-24','2030-05-27'].map(holiday).join()=='mlk,pres,easter,mem,jul4,labor,colu,thx,fri,easter,thx,fri,mem'&&!holiday('2027-11-24')&&!holiday('2027-05-24'));await L({t:'seriesDel',id:q.id})}
// Fees.
{const al=[a.view.me,b.view.me],fe=v=>v.view.fees[0];ok('only the leader says where money goes',(await b.do({t:'pay',venmo:'thief'})).s==409);ok('bad payment name refused',(await L({t:'pay',venmo:'a b"<x>'})).s==409);r=await L({t:'pay',venmo:'https://venmo.com/u/Mike-A?x=1',cash:'$MikeA',paypal:'',zelle:'a@b.co'});ok('payment links are trimmed to names',r.view.g.pay.venmo=='Mike-A'&&r.view.g.pay.cash=='MikeA');
ok('members can’t ask for money',(await b.do({t:'fee',n:'x',amt:100,to:al})).s==409);ok('amount is checked',(await L({t:'fee',n:'x',amt:-5,to:al})).s==409&&(await L({t:'fee',n:'x',amt:1.5,to:al})).s==409);r=await L({t:'fee',n:'Balls',amt:750,to:[...al,'zz'],x:{[al[0]]:3}});ok('fee sent to real members',fe(r).to.length==2);const id=fe(r).id;
r=await b.do({t:'feeSaid',id,on:true});ok('a member sees only their own',fe(r).to.length==1&&!fe(r).x[al[0]]&&fe(r).said[al[1]]);ok('and can’t mark it paid',(await b.do({t:'feePaid',id,who:al[1],on:true})).s==409);ok('someone not asked sees nothing',!(await post(g.code,{t:'get',tok:c.tok})).view.fees.length&&(await c.do({t:'feeSaid',id,on:true})).s==409);
r=await L({t:'feePaid',id,who:al[1],on:true});ok('admin marks it paid',fe(r).paid[al[1]]&&!fe(r).said[al[1]]);ok('reminders once an hour',(await L({t:'feeTell',id})).s==409);r=await L({t:'feeDel',id});ok('fee deleted',!r.view.fees.length)}
await L({t:'group',post:'admins'});ok('chat can be leader only',(await b.do({t:'say',text:'x'})).s==409);
await L({t:'admin',who:b.view.me});ok('admin can’t remove the leader or make admins',(await b.do({t:'rm',who:g.view.me})).s==409&&(await b.do({t:'admin',who:a.view.me})).s==409);
let k=await post(g.code,{t:'link',tok:b.tok,who:a.view.me});ok('admin makes a sign-in link',k.k?.length==12);let z=await post(g.code,{t:'signin',k:k.k});ok('it signs that person in',z.view.me==a.view.me);ok('only once',(await post(g.code,{t:'signin',k:k.k})).s==403);
k=await post(g.code,{t:'link',tok:g.tok});const nm=await post(g.code,{t:'notme',k:k.k});ok('“not me” uses up a private link and gives only the invite',nm.key==g.view.key&&!nm.tok&&(await post(g.code,{t:'signin',k:k.k})).s==403);
k=await post(g.code,{t:'link',tok:g.tok});await post(g.code,{t:'link',tok:g.tok,quick:true});z=await post(g.code,{t:'signin',k:k.k});ok('iPhone setup leaves the saved link alone',z.s==200);ok('device count',(await post(g.code,{t:'get',tok:g.tok})).devices==2);
await post(g.code,{t:'signout',tok:g.tok});ok('sign out everywhere else',(await post(g.code,{t:'get',tok:z.tok})).s==401&&(await post(g.code,{t:'get',tok:g.tok})).devices==1);
const pk=await post(g.code,{t:'pushkey',tok:g.tok}),K={p256dh:pk.pub,auth:'BTBZMqHH6r4Tts7J_aSIgg'};ok('one alert key for every group',pk.pub.length==87&&(await post(g.code,{t:'pushkey',tok:b.tok})).pub==pk.pub);
ok('alerts only go to real alert services',(await post(g.code,{t:'push',tok:b.tok,sub:{endpoint:'https://evil.example/x',keys:K},on:{ask:true}})).s==409&&(await post(g.code,{t:'push',tok:b.tok,sub:{endpoint:'https://fcm.googleapis.com.evil.example/x',keys:K}})).s==409);
r=await post(g.code,{t:'push',tok:b.tok,sub:{endpoint:'https://fcm.googleapis.com/fcm/send/x',keys:K},on:{ask:true,news:1}});ok('alerts turn on',r.alerts.on.ask&&r.alerts.on.news&&!r.alerts.on.chat);ok('and off',(await post(g.code,{t:'push',tok:b.tok,sub:null})).alerts===null);
await L({t:'group',approve:true});const d=await j('Dee','8645550114');ok('approval: sees nothing yet',d.view.wait&&!d.view.ses&&(await d.do({t:'say',text:'x'})).s==403);await L({t:'approve',who:d.view.me});ok('then gets in',(await post(g.code,{t:'get',tok:d.tok})).view.ses.length>0);
const old=g.view.key;r=await post(g.code,{t:'newkey',tok:g.tok});ok('new invite link stops the old',(await post(g.code,{t:'peek',key:old})).s==403&&(await post(g.code,{t:'peek',key:r.view.key})).n=='Test Group');
r=await L({t:'rm',who:c.view.me});ok('removed person is signed out',(await post(g.code,{t:'get',tok:c.tok})).s==401&&!r.view.members.some(m=>m.id==c.view.me));r=await a.do({t:'leave'});ok('leaving works',r.s==200&&!r.view);
ok('delete needs the exact name',(await post(g.code,{t:'wipe',tok:g.tok,name:'test'})).s==409);ok('delete',(await post(g.code,{t:'wipe',tok:g.tok,name:'Test Group'})).gone);ok('and it’s gone',(await post(g.code,{t:'get',tok:g.tok})).s==404);
w.close();console.log(bad?bad+' FAILED':'all good');process.exit(bad?1:0);
