//ONLINE  Two people, each on their own device. This block is the same in every TrixOn game: the source is online-table/client.js.
// ON (just above) is the game's side of it. A.net remembers the game being played, so it survives closing the app.
const TABLE=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'ws://localhost:8787':ONLINE_TABLE;
const SAY=['Hello!','Nice move!','Ouch!','Well played!','Thinking...','One minute, please','Good game!','Ha!'];
const NW={ws:null,up:false,on:[true,true],ready:[false,false],q:[],asked:false,fresh:false,tries:0,timer:0,err:'',join:'',busy:false,gone:'',hold:false};
const net=()=>A.mode=='n'&&!!A.net,foe=()=>A.net?.opp?.name||'your friend',foeIn=()=>!!A.net?.opp,myTurnAsk=()=>NW.asked;
const tx=o=>{if(NW.ws?.readyState==1)NW.ws.send(JSON.stringify(o))};
function dial(path,hello){hang();const ws=NW.ws=new WebSocket(TABLE+path);NW.fresh=true;const slow=setTimeout(()=>{if(ws.readyState==0)ws.close()},9000);
  ws.onopen=()=>{clearTimeout(slow);if(ws==NW.ws)tx(hello)};
  ws.onmessage=e=>{if(ws!=NW.ws)return;NW.heard=Date.now();if(e.data!='pong')hear(JSON.parse(e.data))};
  ws.onclose=e=>{clearTimeout(slow);if(ws!=NW.ws)return;NW.ws=null;NW.up=false;NW.asked=false;clearTimeout(NW.timer);
    if(e.code==4000){NW.hold=true;return meta()}
    if(e.code==4001){if(A.net&&!NW.busy)NW.gone='This game has ended.';NW.busy=false;return meta()}
    if(!A.net||NW.busy){NW.busy=false;NW.err||='Can’t reach the online table. Check your internet and try again.';return meta()}
    NW.timer=setTimeout(redial,Math.min(15000,1000*2**NW.tries++));meta()}}
const hang=()=>{clearTimeout(NW.timer);const w=NW.ws;NW.ws=null;NW.up=false;try{w?.close(1000)}catch(e){}};
function redial(){if(TABLE&&A.net&&!NW.gone&&!NW.ws&&!document.hidden){NW.hold=false;dial('/room/'+A.net.code,{t:'join',game:ON.game,tok:A.net.tok})}}
// phones close the line when the game is put away, so check it on the way back in
function pulse(){if(document.hidden||!TABLE||!A.net||NW.hold)return;if(!NW.ws)return redial();if(NW.ws.readyState!=1)return;const at=Date.now(),ws=NW.ws;ws.send('ping');setTimeout(()=>{if(ws==NW.ws&&(NW.heard||0)<at){NW.tries=0;NW.ws=null;NW.up=false;try{ws.close()}catch(e){}redial();meta()}},5000)}
setInterval(pulse,25000);document.addEventListener('visibilitychange',()=>{NW.tries=0;if(NW.hold&&!document.hidden){NW.hold=false}pulse()});addEventListener('online',()=>{NW.tries=0;clearTimeout(NW.timer);pulse()});
function hear(m){const w=A.net;
  if(m.t=='no'){NW.err={gone:'No game has that code. Check the letters with your friend.',full:'Both players are already in that game. If one of them is you, type the same name you used before.',game:'That code is for a different TrixOn game.',who:'Both players are away right now. Type the same name you used before, then try again.'}[m.why]||'That didn’t work. Please try again.';if((m.why=='who'||m.why=='full')&&NW.last)NW.join=NW.last;return}
  if(m.t=='seat'){NW.busy=false;NW.err='';NW.up=true;NW.tries=0;if(!w||w.tok!=m.tok){A.net={code:m.code,tok:m.tok,me:m.you,n:-1,no:0,pend:[]};NW.q=[];NW.gone='';NW.join=''}return}
  if(m.t=='say'){const t=SAY[m.i];if(t&&w){toast(`<b>${esc(foe())}:</b> ${t}`,'say');Sound.play('tap')}return}
  if(m.t!='state'||!w)return;const was2=w.paint;NW.on=m.on;NW.ready=m.ready;w.tally=m.tally;w.paint=m.paint;const o=m.players[1-w.me],was=foeIn();if(o)w.opp=o;
  if(m.left>=0&&m.left!=w.me&&!NW.gone)NW.gone=`${foe()} left the game. It doesn’t count for or against anyone.`;
  if(was2!=null&&m.swap>=0&&was2!=m.paint){save();toast(m.swap==w.me?'Colors switched.':`${esc(foe())} switched the colors.`,'say');ON.recolor()}
  if(!o){NW.fresh=false;save();return meta()}
  w.pend=w.pend.filter(p=>p.n>m.n);
  if(NW.fresh||!was){NW.fresh=false;NW.asked=false;if(w.n<0){adopt(m);A.mode!='n'&&ON.use();if(!/^(play)$/.test(A.screen)||!was)show('play')}
    else if(m.no!=w.no||m.n!=w.n&&!(w.pend.length&&w.pend[0].n==m.n+1))adopt(m);else{for(const p of w.pend)tx({t:'move',...p});if(net()&&ON.idle())go()}}
  else if(m.bad)adopt(m);
  else if(m.n>w.n||m.no!=w.no)NW.q.push(m);
  save();pump();meta()}
// take the table's word for everything
function adopt(m){const w=A.net;Object.assign(w,{n:m.n,no:m.no,pend:[]});NW.asked=false;NW.q=[];ON.adopt(w.me?ON.swap(m.g):m.g);save();if(net()&&A.screen=='play')go()}
// show what the other player did, one thing at a time, in order
function pump(){if(!net()||A.screen!='play')return;const w=A.net;while(NW.q.length&&ON.idle()){const m=NW.q.shift();if(m.no==w.no&&m.n<=w.n)continue;if(m.no==w.no&&m.n==w.n+1&&m.op){w.n=m.n;NW.asked=false;ON.apply(m.op,m.op.s==w.me);save()}else adopt(m)}}
// tell the table what we just did here
const told2=a=>{if(!net())return;const p={n:++A.net.n,a};A.net.pend.push(p);tx({t:'move',...p});save()};
// ask the table to do something only it may do, such as roll the dice
function ask(a){if(NW.asked||NW.gone)return;if(!NW.up)return toast('Reconnecting. Try again in a moment.');NW.asked=true;tx({t:'move',n:A.net.n+1,a})}
function leaveNet(){tx({t:'leave'});setTimeout(hang,300);dropNet()}
function dropNet(){A.net=null;A.slots.n=null;NW.gone='';NW.q=[];NW.on=[true,true];document.querySelector('.over.nt')?.remove();ON.clear();save();show('net')}
// ---- the little line that says how the connection is, and what your friend says
let toastT;function toast(h,k=''){$('ntoast').innerHTML=`<span class="${k}">${h}</span>`;clearTimeout(toastT);toastT=setTimeout(()=>{$('ntoast').innerHTML='';meta()},k?4200:3000)}
function meta(){if(A.screen=='net')drawNet();const P=net()&&A.screen=='play',e=$('nstat');
  const away=P&&!NW.gone&&!NW.hold&&NW.up&&!NW.on[1-A.net.me],t=!P||NW.gone?'':NW.hold?'This game is open in another window. Come back to this one to play here.':!NW.up?'Reconnecting...':away?`${esc(foe())} is away. The game will wait.<button data-n="share">Send the invite again</button>`:'';if(e._t!=t){e._t=t;e.innerHTML=t}
  if(P&&ON.idle())ON.redraw();
  if(P&&NW.gone&&!document.querySelector('.over.nt'))popup(`<h2>Game over</h2><p>${esc(NW.gone)}</p><button class="big go" data-n="drop">OK</button>`)}
const popup=h=>{document.querySelector('.over.nt')?.remove();const o=document.createElement('div');o.className='over nt';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML=`<div>${h}</div>`;document.body.append(o);o.querySelector('button').focus({preventScroll:true})};
// the button under a result: both players have to be ready
const nextBtn=match=>{const me=NW.ready[A.net.me],o=NW.ready[1-A.net.me],t=A.net.tally||[0,0],a=t[A.net.me],b=t[1-A.net.me];return`${match&&a+b>1?`<p>Tonight: you ${a}, ${esc(foe())} ${b}.</p>`.replace('Tonight','So far'):''}<button class="big go" data-n="ready" ${me?'disabled':''}>${me?`Waiting for ${esc(foe())}`:o?`${esc(foe())} is ready. ${match?'Play again':'Next game'}`:match?'Play again':'Next game'}</button>`};
// ---- the 2 players page
// back to the game that is waiting, from the main menu
const netOn=()=>!!TABLE&&!!A.net&&foeIn()&&!NW.gone,netBack=()=>{ON.use();show('play');pump()};
const link=()=>`${location.origin}${location.pathname}#join=${A.net.code}`;
function drawNet(){const w=A.net,b=$('netb');if(document.activeElement?.closest?.('#netb')&&/INPUT/.test(document.activeElement.tagName)&&!NW.busy&&!NW.err&&b.innerHTML)return;let h='';const err=NW.err?`<p class="nerr" role="alert">${NW.err}</p>`:'',nameF=`<label class="note" for="nn">Your name</label><input class="fld" id="nn" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Your name" value="${esc(A.name)}">`;
  if(NW.busy)h='<p class="nwait">Setting up the table...</p>';
  else if(w&&foeIn()&&!NW.join)h=NW.gone?`<div class="next"><h2>Game over</h2><p>${esc(NW.gone)}</p><button class="big go" data-n="drop">OK</button></div>`:`<div class="next"><h2>You and ${esc(foe())}</h2><p>${NW.up?NW.on[1-w.me]?`${esc(foe())} is here.`:`${esc(foe())} is away. The game will wait.`:'Connecting...'}</p><button class="big go" data-n="play">Continue the game</button><button class="big" data-n="share">Send the invite again</button><button class="big" data-n="leave">Leave this game</button></div>`;
  else if(w&&!NW.join)h=`<div class="next"><h2>Invite your friend</h2><p>Send the invite, or read them this code:</p><div class="ncode" aria-label="${w.code.split('').join(' ')}">${w.code}</div><button class="big go" data-n="share">Send the invite</button><p class="nwait">${NW.up?'Waiting for your friend. The game starts by itself when they join.':'Connecting...'}</p><button class="big" data-n="leave">Cancel this game</button></div>`;
  else if(NW.join)h=`<div class="next"><h2>You’re invited to play!</h2><p>Game code <b>${esc(NW.join)}</b></p><p>Already playing this game? Type the same name to get your seat back.</p><p>You can switch colors any time from Pause.</p>${w?`<p>Joining ends your game with ${esc(foe())}.</p>`:''}${nameF}${err}<button class="big go" data-n="joinlink">Join the game</button><button class="big" data-n="nojoin">Not now</button></div>`;
  else h=`<div class="next"><h2>Each on your own device</h2><p>Play from anywhere. Both of you need the internet.</p>${nameF}${ON.picker()}<p class="note" style="margin:0">${ON.rules()}</p>${err}<button class="big go" data-n="new">Invite a friend</button><button class="big" data-n="rules">Change house rules</button><h2 style="margin-top:12px">Have a code?</h2><input class="fld" id="nc" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="5 letters or numbers" aria-label="Game code"><button class="big" data-n="join">Join a game</button></div>`;
  if(!NW.join)h+=`<div class="next"><h2>Sharing one device</h2><p>Sit together and take turns. No internet needed.</p><button class="big" data-n="here">Play on this device</button></div>`;b.innerHTML=h}
function begin(path,hello){if(A.net){const o=NW.ws;tx({t:'leave'});A.net=null;A.slots.n=null}ON.clear();NW.err='';NW.gone='';NW.hold=false;NW.busy=true;NW.q=[];save();document.activeElement?.blur?.();drawNet();setTimeout(()=>dial(path,hello),60)}
document.addEventListener('input',e=>{if(e.target.id=='nn'){A.name=e.target.value.trim();save()}if(e.target.id=='nc')e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'')});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-n]');if(!b||b.disabled||b.closest('.seg'))return;const v=b.dataset.n;if(v.length<2)return;Sound.play('tap');
  const named=()=>{if(A.name)return true;NW.err='Type your name first, so your friend knows it’s you.';document.activeElement?.blur?.();drawNet();NW.err='';$('nn').focus();return false},who={name:A.name,av:A.me||0};
  if(v=='here')return ON.here();if(v=='rules'){ret='net';return show('rules')}
  if(v=='new'&&named())return begin('/new',{t:'open',game:ON.game,R:ON.R(),paint:ON.paint(),...who});
  if(v=='join'){const c=$('nc').value.trim();if(!/^[A-Z0-9]{5}$/.test(c)){NW.err='A game code has 5 letters or numbers.';drawNet();NW.err='';return}if(!named())return;NW.last=c;return begin('/room/'+c,{t:'join',game:ON.game,...who})}
  if(v=='joinlink'&&named()){const c=NW.last=NW.join;NW.join='';return begin('/room/'+c,{t:'join',game:ON.game,...who})}
  if(v=='nojoin'){NW.join='';return show('title')}
  if(v=='play'){ON.use();show('play');return pump()}
  if(v=='share'){const text=foeIn()?`Come back to our game of ${ON.title}! Tap the link and type the same name, or open the game and type the code ${A.net.code}.`:`Play ${ON.title} with me! Tap the link, or open the game and type the code ${A.net.code}.`;try{if(navigator.share)await navigator.share({title:ON.title,text,url:link()});else{await navigator.clipboard.writeText(text+' '+link());toast('Copied. Paste it in a message.')}}catch(x){if(x.name!='AbortError')toast('Read your friend the code instead: '+A.net.code)}return}
  if(v=='paint'){if(!NW.up)return toast('Reconnecting. Try again in a moment.');b.closest('.over')?.remove();return tx({t:'paint'})}
  if(v=='leave')return A.net&&!foeIn()?leaveNet():popup(`<h2>Leave this game?</h2><p>The game with ${esc(foe())} ends. It doesn’t count for or against anyone.</p><p>Want to finish later? Choose Main menu instead. It will wait for a week.</p><button class="big go" data-n="shut">Keep playing</button><button class="big" data-n="leave2">Leave the game</button>`);
  if(v=='leave2')return leaveNet();if(v=='drop'){hang();return dropNet()}if(v=='shut')return b.closest('.over').remove();
  if(v=='ready'){if(!NW.up)return toast('Reconnecting. Try again in a moment.');tx({t:'ready',no:A.net.no});NW.ready[A.net.me]=true;return ON.redraw()}
  if(v=='say')return popup(`<h2>Say something</h2><div class="two">${SAY.map((t,i)=>`<button class="big" data-n="say${i}">${t}</button>`).join('')}</div><button class="big go" data-n="shut">Close</button>`);
  if(/^say\d$/.test(v)){tx({t:'say',i:+v[3]});b.closest('.over').remove();toast(`<b>You:</b> ${SAY[+v[3]]}`,'say')}});
// opening an invite link, and picking up where we left off
function startNet(){if(!TABLE)return;const m=location.hash.match(/^#join=([A-Za-z0-9]{5})$/);if(m){history.replaceState(null,'',location.pathname+location.search);const c=m[1].toUpperCase();if(A.net?.code!=c){NW.join=c;show('net')}else if(foeIn()){ON.use();show('play')}else show('net')}
  if(A.net){A.net.pend??=[];redial()}}
addEventListener('hashchange',()=>{if(/^#join=/.test(location.hash))startNet()});
//ONLINEEND
