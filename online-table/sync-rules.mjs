// Copies each game's rules out of its index.html, so the referee and the game can never disagree.
import{readFileSync,writeFileSync}from'node:fs';
const here=p=>new URL(p,import.meta.url),read=p=>readFileSync(here(p),'utf8');
const LIST=[['flip','flip-away-test','// ---- computer players','DEF,rnd,legal,newGame,play,again'],['backgammon','backgammon-away-test','//BRAIN','DEF,die,rnd,newMatch,newGame,openRoll,rollDice,steps,step,takeBack,endTurn,canReopen,reopen,mayDouble,offer,answer']];
for(const[name,dir,end,out]of LIST){const t=read(`../${dir}/index.html`),a=t.indexOf('//ENGINE'),b=t.indexOf(end,a);if(a<0||b<a)throw Error(name+': rules not found');
  const s=`// Copied from ${dir}/index.html by sync-rules.mjs. Do not edit here.\n${t.slice(a,b)}export{${out}};\n`;
  if(process.argv[2]=='check'){if(read(`src/${name}.js`)!=s)throw Error(name+' is out of step. Run: npm run rules')}else writeFileSync(here(`src/${name}.js`),s);console.log(name,'rules match')}
// The online block in each game is copied from client.js, so every game connects the same way.
const block=read('client.js').trimEnd();for(const[name,dir]of LIST){const f=here(`../${dir}/index.html`),h=readFileSync(f,'utf8'),a=h.indexOf('//ONLINE  '),e='//ONLINEEND',b=h.indexOf(e,a);if(a<0||b<a)throw Error(name+': online block not found');
  if(process.argv[2]=='check'){if(h.slice(a,b+e.length)!=block)throw Error(name+': online block is out of step. Run: npm run rules')}else writeFileSync(f,h.slice(0,a)+block+h.slice(b+e.length));console.log(name,'online block matches')}
// Pickle Away keeps its rules in a file of their own, shared as they are.
{const s='// Copied from pickle-away-test/rules.js by sync-rules.mjs. Do not edit here.\n'+read('../pickle-away-test/rules.js');if(process.argv[2]=='check'){if(read('src/club-rules.js')!=s)throw Error('pickle rules are out of step. Run: npm run rules')}else writeFileSync(here('src/club-rules.js'),s);console.log('pickle rules match')}
