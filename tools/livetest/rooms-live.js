// Live check of online rooms: three browser tabs play Colour Splash on the real site through real Supabase.
const {chromium}=require('playwright');const step=require('./drive.js');
const URL='https://burtonjon89.github.io/burton-games/colour-splash/?fast=1';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:820}});const errs=[];
const mk=async(name,e)=>{const p=await ctx.newPage();p.on('pageerror',x=>errs.push(name+': '+x.message));p.on('console',m=>{if(m.type()==='error')errs.push(name+' c: '+m.text())});
  await p.addInitScript(([n,e])=>{if(!sessionStorage.getItem('init')){sessionStorage.setItem('init',1);localStorage.setItem('colour-splash',JSON.stringify({who:'online',name:n,e,seven:true,zero:true}))}},[name,e]);
  await p.goto(URL,{waitUntil:'networkidle'});await p.waitForTimeout(800);return p};
const H=await mk('Host','😎');await H.evaluate(()=>document.querySelector('#hostB').click());
let code='';for(let i=0;i<40&&!code;i++){await H.waitForTimeout(500);code=await H.evaluate(()=>{const c=document.querySelector('.code');return c?c.textContent:''})}
console.log('room code',code||'(none)',await H.evaluate(()=>document.querySelector('#panel').innerText.slice(0,200)));if(!code)process.exit(1);
const G=[];for(const [n,e] of [['Guest1','🦄'],['Guest2','🐱']]){const p=await mk(n,e);await p.fill('#codeI',code);await p.evaluate(()=>document.querySelector('#joinB').click());G.push(p)}
await H.waitForTimeout(5000);console.log('lobby:',await H.evaluate(()=>document.querySelector('#panel').innerText.replace(/\n+/g,' | ')));
await H.evaluate(()=>document.querySelector('#startB').click());await H.waitForTimeout(4000);
const all=[H,...G];let rounds=0,dropped=false,steps=0;const t0=Date.now();
while(Date.now()-t0<240000&&rounds<2){for(const p of all){if(p.isClosed())continue;const s=await step(p);steps++;if(p===H&&s.did==='again')rounds++}
  if(rounds===1&&!dropped){dropped=true;await G[1].close();console.log('Guest2 left')}await H.waitForTimeout(150)}
const hs=await H.evaluate(()=>({players:__cs.S.players.map(p=>p.n+':'+p.kind+':'+p.hand.length),tally:__cs.S.tally,phase:__cs.S.phase}));
const gs=await G[0].evaluate(()=>({seat:__cs.V,players:__cs.S&&__cs.S.players.map(p=>p.n+':'+p.hand.length),tally:__cs.S&&__cs.S.tally,phase:__cs.S&&__cs.S.phase}));
console.log('rounds',rounds,'steps',steps,'host',JSON.stringify(hs),'guest',JSON.stringify(gs));console.log(errs.join('\n')||'no errors');await b.close();process.exit(rounds>=1?0:1)})();
