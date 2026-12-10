/* Game Room "How to play" button, shared by the games.
   GRHelp.add({title, body, into, before, cls}) puts a "?" button in the game's top bar
   (inside `into`, ahead of `before` when given) that opens a scrollable how-to-play card.
   Follows the Game Room light/dark setting. */
(function(){
  const css=`.grh-ov{position:fixed;inset:0;z-index:9999;background:#0008;display:none;place-items:center;padding:16px}
.grh-ov.on{display:grid}
.grh-card{background:#fff;color:#2b2433;border-radius:20px;max-width:420px;width:100%;max-height:min(88dvh,640px);overflow:auto;padding:18px 18px 14px;box-shadow:0 20px 50px #0006;font:16px/1.45 Nunito,system-ui,sans-serif;text-align:left}
.grh-card h2{margin:0 0 8px;font:800 26px/1.1 'Baloo 2',Nunito,system-ui,sans-serif}
.grh-card h3{margin:14px 0 4px;font:800 17px/1.2 Nunito,system-ui,sans-serif}
.grh-card p{margin:0 0 8px}.grh-card ul{margin:0 0 8px;padding-left:20px}.grh-card li{margin:3px 0}
.grh-card .grh-ok{display:block;width:100%;min-height:48px;margin-top:12px;border:0;border-radius:14px;background:#ef6f5e;color:#fff;font:800 17px Nunito,system-ui,sans-serif;cursor:pointer}
.grh-btn{min-width:44px;height:44px;border-radius:12px;border:0;background:#fff3;color:#fff;font:800 20px Nunito,system-ui,sans-serif;cursor:pointer;display:grid;place-items:center}
html[data-theme=dark] .grh-card{background:#23202c;color:#efe9f5}`;
  let ov,card,last,styled=false;
  function style(){if(styled)return;styled=true;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
  function ensure(){style();if(ov)return;
    ov=document.createElement('div');ov.className='grh-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
    card=document.createElement('div');card.className='grh-card';ov.appendChild(card);document.body.appendChild(ov);
    ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.grh-ok'))close()});
    addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('on')){e.stopPropagation();close()}},true)}
  function open(o){ensure();card.innerHTML=`<h2>${o.title||'How to play'}</h2>${o.body}<button class="grh-ok">Got it!</button>`;ov.classList.add('on');card.scrollTop=0;
    if(o.onOpen)o.onOpen();setTimeout(()=>card.querySelector('.grh-ok').focus(),30)}
  function close(){ov.classList.remove('on');if(last&&last.onClose)last.onClose()}
  function add(o){const go=()=>{style();const host=document.querySelector(o.into||'.top');if(!host)return;
      const b=document.createElement('button');b.className=o.cls||'grh-btn';b.textContent=o.label||'?';b.setAttribute('aria-label','How to play');b.title='How to play';
      b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();last=o;open(o)});
      const ref=o.before&&host.querySelector(o.before);ref?host.insertBefore(b,ref):host.appendChild(b)};
    document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()}
  window.GRHelp={add,open:o=>{last=o;open(o)},close};
})();
