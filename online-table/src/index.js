// TrixOn online table. © 2026 TrixOn Games. All rights reserved.
import{DurableObject}from'cloudflare:workers';
import*as flip from'./flip.js';
import*as gammon from'./backgammon.js';
import{Club,club}from'./club.js'; // Pickle Away groups
import{Shots,shots}from'./shots.js'; // pictures attached to feedback
export{Club,Shots};

// ---- each game: which house rules are allowed, how to start, and what a player may do. act() changes the game and returns
// what happened, so the other device can show it, or false if it isn't allowed. s is the seat asking, 0 or 1.
const num=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
const GAMES={
 flip:{DEF:flip.DEF,rules:{match:[1,3,5],size:[6,8,10],win:['most','few'],head:[0,1,2,3,4],headTo:[0,1],first:['turns','loser']},
  start:(R,old)=>flip.newGame(R,[{},{}],old?1-old.first:flip.rnd(2)),
  act:(g,s,a)=>a.t=='move'&&!g.over&&g.turn==s&&num(a.k,0,g.b.length-1)&&flip.play(g,a.k)&&{t:'move',k:a.k},
  next:g=>flip.again(g),ended:g=>g.over,won:g=>g.over&&g.done?g.win:-1,show:({hist,seats,told,...g})=>g},
 backgammon:{DEF:{...gammon.DEF,even:true},rules:{match:['one','b3','b5'],pts:[0,3,5,7],cube:[false,true],gammon:[true,false],craw:[true,false],first:['roll','loser'],run:[true,false],even:[true,false]},
  start:R=>gammon.newMatch(R,[0,-2]),
  act(g,s,a){const mine=g.turn==s,f=g.phase;
    if(a.t=='open'){if(f!='open')return false;let v;do v=[gammon.die(),gammon.die()];while(v[0]==v[1]);gammon.openRoll(g,(i=>()=>v[i++])(0));g.open=null;return{t:'open',v}}
    if(a.t=='roll'){if(f!='roll'||!mine)return false;g.justTook=false;gammon.rollDice(g,g.R.even);return{t:'roll',v:g.rolled}}
    if(a.t=='step'){if(f!='move'||!mine||!gammon.steps(g).some(m=>m.f===a.f&&m.d===a.d))return false;gammon.step(g,a.f,a.d);return{t:'step',f:a.f,d:a.d}}
    if(a.t=='undo'){if(f=='move'&&mine&&g.undo.length)gammon.takeBack(g);else if(gammon.canReopen(g)&&g.last.p==s)gammon.reopen(g);else return false;return{t:'undo'}}
    if(a.t=='pass'){if(f!='move'||!mine||gammon.steps(g).length)return false;gammon.endTurn(g);return{t:'pass'}}
    if(a.t=='double'){if(!gammon.mayDouble(g,s))return false;gammon.offer(g);return{t:'double'}}
    if(a.t=='take'||a.t=='drop'){if(f!='offer'||mine)return false;gammon.answer(g,a.t=='take');return{t:a.t}}
    return false},
  next:g=>gammon.newGame(g),ended:g=>g.phase=='done'||g.phase=='over',won:g=>g.phase=='over'?g.win:-1,
  // which rolls are left in the even dice is a secret: neither player's device is ever told
  show:({left,ids,...g})=>g}};
const SAYS=8,DAY=864e5,ABC='BCDFGHJKMNPQRTVWXYZ2346789';
const ok=o=>!!o&&(/^https:\/\/(www\.)?trixongames\.com$/.test(o)||o=='https://mikearnold864-hue.github.io'||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o));
const newCode=()=>{let s='';while(s.length<5){const x=crypto.getRandomValues(new Uint8Array(1))[0];if(x<ABC.length*9)s+=ABC[x%ABC.length]}return s};

export default{async fetch(q,env){
  const u=new URL(q.url);if(u.pathname.startsWith('/club'))return club(q,env,ok);if(/^\/feedback-picture(\/|$)/.test(u.pathname))return shots(q,env,ok);
  const m=u.pathname.match(/^\/(new|room\/([A-Z0-9]{5}))$/);
  if(!m)return new Response(u.pathname=='/'?'The TrixOn online table is running.':'Not found',{status:u.pathname=='/'?200:404});
  if(q.headers.get('Upgrade')!='websocket')return new Response('This address is for the games.',{status:426});
  if(!ok(q.headers.get('Origin')))return new Response('Not allowed',{status:403});
  const code=m[2]||newCode(),to=new Request(`https://room/${m[2]?'join':'new'}/${code}`,q);
  return env.ROOM.get(env.ROOM.idFromName(code)).fetch(to)}};

export class Room extends DurableObject{
  constructor(ctx,env){super(ctx,env);ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
    ctx.blockConcurrencyWhile(async()=>{this.r=await ctx.storage.get('room')||null})}
  async fetch(q){const[,how,code]=new URL(q.url).pathname.split('/');
    if(this.ctx.getWebSockets().length>=6)return new Response('Busy',{status:429});
    const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({how,code,seat:-1});
    return new Response(null,{status:101,webSocket:a})}
  send(ws,o){try{ws.send(JSON.stringify(o))}catch(e){}}
  no(ws,why){this.send(ws,{t:'no',why});ws.close(4001,why)}
  live(not){return this.ctx.getWebSockets().filter(w=>w!=not&&w.readyState==1&&w.deserializeAttachment().seat>=0)}
  view(seat,not){const r=this.r,on=[false,false];for(const w of this.live(not))on[w.deserializeAttachment().seat]=true;
    return{t:'state',code:r.code,you:seat,game:r.game,paint:r.paint,n:r.n,no:r.no,g:GAMES[r.game].show(r.g),players:r.players.map(p=>p&&{name:p.name,av:p.av}),on,ready:r.ready,tally:r.tally,left:r.left}}
  all(x={},not){for(const w of this.live(not))this.send(w,{...this.view(w.deserializeAttachment().seat,not),...x})}
  async keep(){const t=Date.now()+(this.r.players[1]?7:1)*DAY;await this.ctx.storage.put('room',this.r);
    if(!this.alarmAt||Math.abs(t-this.alarmAt)>DAY/8){this.alarmAt=t;await this.ctx.storage.setAlarm(t)}}
  async alarm(){for(const w of this.ctx.getWebSockets())w.close(4001,'gone');this.r=null;await this.ctx.storage.deleteAll()}
  person(m){return{tok:crypto.randomUUID(),name:String(m.name??'').replace(/[^\p{L}\p{M}\p{N} .'’-]/gu,'').trim().slice(0,12)||'Player',av:Number.isInteger(m.av)&&m.av>0&&m.av<30?m.av:0}}
  // someone with the code but no ticket: a player coming back from another browser, the Home Screen icon or a new phone.
  // They get the seat with their name on it, or the only seat nobody is sitting in. -1: both players are here. -2: both are away, so ask for the name.
  here(seat,not){const now=Date.now();return this.live(not).some(w=>{const a=w.deserializeAttachment();return a.seat==seat&&now-Math.max(a.at||0,+this.ctx.getWebSocketAutoResponseTimestamp(w)||0)<7e4})}
  back(p,ws){const low=x=>x.name.toLowerCase(),same=[0,1].filter(i=>low(this.r.players[i])==low(p)),free=[0,1].filter(i=>!this.here(i,ws));
    if(same.length==1)return same[0];const f=same.length?free:free.length>1?[]:free;return f.length?f[0]:free.length>1?-2:-1}
  sit(ws,seat){for(const w of this.live(ws))if(w.deserializeAttachment().seat==seat){w.serializeAttachment({seat:-1});w.close(4000,'elsewhere')}
    ws.serializeAttachment({...ws.deserializeAttachment(),seat,at:Date.now()});this.send(ws,{t:'seat',code:this.r.code,tok:this.r.players[seat].tok,you:seat})}

  async webSocketMessage(ws,raw){
    if(typeof raw!='string'||raw.length>1000)return ws.close(1009,'too big');
    let m;try{m=JSON.parse(raw)}catch(e){return ws.close(1003,'unreadable')}if(!m||typeof m!='object')return ws.close(1003,'unreadable');
    const at=ws.deserializeAttachment(),r=this.r;
    if(at.seat<0){
      if(at.how=='new'&&m.t=='open'){const G=Object.hasOwn(GAMES,m.game)&&GAMES[m.game];if(r||!G)return this.no(ws,r?'again':'game');
        const R={...G.DEF};for(const k in G.rules)if(G.rules[k].includes(m.R?.[k]))R[k]=m.R[k];
        this.r={code:at.code,game:m.game,paint:m.paint?1:0,n:0,no:1,g:G.start(R),players:[this.person(m),null],ready:[false,false],tally:[0,0],left:-1};
        await this.keep();this.sit(ws,0);return this.all()}
      if(at.how=='join'&&m.t=='join'){if(!r)return this.no(ws,'gone');
        let s=m.tok?r.players.findIndex(p=>p&&p.tok===m.tok):-1;
        if(s<0){if(m.tok&&!m.name)return this.no(ws,'gone');if(r.left>=0)return this.no(ws,'gone');if(m.game!=r.game)return this.no(ws,'game');const p=this.person(m);
          if(!r.players[1]){r.players[1]=p;s=1}else{s=this.back(p,ws);if(s<0)return this.no(ws,s==-1?'full':'who');Object.assign(r.players[s],{name:p.name,av:p.av||r.players[s].av})}await this.keep()}
        this.sit(ws,s);return this.all()}
      return this.no(ws,'order')}
    if(!r)return this.no(ws,'gone');const s=at.seat,G=GAMES[r.game];
    if(m.t=='leave'){if(!r.players[1]){for(const w of this.ctx.getWebSockets())w.close(4001,'gone');this.r=null;await this.ctx.storage.deleteAll();return}
      if(r.left<0){r.left=s;await this.keep()}ws.serializeAttachment({...at,seat:-1});this.all();return ws.close(1000,'left')}
    if(!r.players[1]||r.left>=0)return this.send(ws,this.view(s));
    if(m.t=='move'){ // n is the number this move would be, so a move sent twice only counts once
      const op=m.n===r.n+1&&m.a&&typeof m.a=='object'&&G.act(r.g,s,m.a);if(!op)return this.send(ws,{...this.view(s),bad:m.n>r.n});
      r.n++;const w=G.won(r.g);if(w>=0)r.tally[w]++;r.ready=[false,false];await this.keep();return this.all({op:{...op,s}})}
    if(m.t=='ready'){if(!G.ended(r.g)||m.no!==r.no||r.ready[s])return;r.ready[s]=true;
      if(r.ready[0]&&r.ready[1]){r.ready=[false,false];r.no++;r.n++;if(G.won(r.g)>=0)r.g=G.start(r.g.R,r.g);else G.next(r.g)}
      await this.keep();return this.all()}
    if(m.t=='paint'){r.paint^=1;await this.keep();return this.all({swap:s})}
    if(m.t=='say'&&Number.isInteger(m.i)&&m.i>=0&&m.i<SAYS){const now=Date.now();if(now-(at.said||0)<1200)return;ws.serializeAttachment({...at,said:now});for(const w of this.live(ws))this.send(w,{t:'say',i:m.i})}}
  webSocketClose(ws,code){const s=ws.deserializeAttachment()?.seat;try{ws.close(code>=1000&&code<5000&&![1004,1005,1006,1015].includes(code)?code:1000)}catch(e){}if(this.r&&s>=0)this.all({},ws)}
  webSocketError(ws){this.webSocketClose(ws,1000)}
}
