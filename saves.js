/* Move saves: copy every game's progress out of this browser/app as a code or file,
   and load it into another one (e.g. the web version -> the installed app).
   Game Room adds a 💾 chip; everything lives in localStorage on this site. */
(function(){
  const NAMES={'tidy-house':'Tidy House','car-park-jam':'Car Park Jam','cpj':'Car Park Jam','cooking-anita':'Cooking Anita','ca-':'Cooking Anita','daily-word':'Daily Word',
    'cosmic-jellies':'Cosmic Jellies','wriggle':'Wriggle','mossling':'Mossling','gummy-drop':'Gummy Drop','burrow-dash':'Burrow Dash','beat-hop':'Beat Hop',
    'little-lookout':'Little Lookout','woodshop-words':'Woodshop Words','picture-pieces':'Picture Pieces','robo-rush':'Robo Rush','colour-splash':'Colour Splash',
    'snap-pals':'Snap Pals','locked-study':'The Locked Study','gr-stats':'My Stats'};
  // Things that belong to this one install, not to the games.
  const skip=k=>/^(upd-|gr-notice|sb-|supabase)/.test(k);
  const gameOf=k=>{let best='';for(const p in NAMES)if(k.startsWith(p)&&p.length>best.length)best=p;return best?NAMES[best]:null};
  function snapshot(){const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&!skip(k))d[k]=localStorage.getItem(k)}return d}
  function gamesIn(d){const s=new Set();for(const k in d){const n=gameOf(k);if(n&&n!=='My Stats')s.add(n)}return [...s].sort()}

  const b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
  const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function pipe(bytes,T){const r=new Blob([bytes]).stream().pipeThrough(new T('gzip'));return new Uint8Array(await new Response(r).arrayBuffer())}
  async function encode(d){const raw=new TextEncoder().encode(JSON.stringify({app:'game-room',v:1,at:Date.now(),data:d}));
    if(window.CompressionStream){try{return 'GAMEROOM1:'+b64(await pipe(raw,CompressionStream))}catch(e){}}
    return 'GAMEROOM0:'+b64(raw)}
  async function decode(txt){const m=String(txt).replace(/\s+/g,'').match(/GAMEROOM([01]):([A-Za-z0-9+/=]+)/);
    if(!m)throw new Error('code');let bytes=unb64(m[2]);
    if(m[1]==='1'){if(!window.DecompressionStream)throw new Error('old');bytes=await pipe(bytes,DecompressionStream)}
    const o=JSON.parse(new TextDecoder().decode(bytes));if(!o||o.app!=='game-room'||!o.data)throw new Error('code');return o}

  const css=`.sv{display:none;position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);max-width:560px;margin:0 auto;max-height:86%;overflow:auto;z-index:25;background:#4a33a8;border-radius:20px;padding:14px 16px;color:#fff;box-shadow:0 10px 40px #0008;font:600 15px Nunito,sans-serif}
.sv.on{display:block}.sv h2{margin:0 0 4px;font:800 20px 'Baloo 2',sans-serif}.sv .x{float:right;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;min-width:40px;min-height:40px}
.sv h3{margin:14px 0 4px;font:800 16px Nunito,sans-serif}.sv p{margin:4px 0}.sv .row{display:flex;gap:8px;flex-wrap:wrap}
.sv .b{min-height:48px;border-radius:14px;border:0;background:#ffd166;color:#22203a;font:800 16px Nunito,sans-serif;padding:0 16px;box-shadow:0 3px 0 #d9a22b;cursor:pointer}
.sv .b.g{background:#ffffff2a;color:#fff;box-shadow:none}.sv .b.r{background:#ff7a6b;color:#fff;box-shadow:0 3px 0 #c24d40}
.sv textarea{width:100%;box-sizing:border-box;height:70px;border-radius:12px;border:0;padding:8px;font:13px monospace;margin-top:6px}
.sv .have{background:#ffffff1f;border-radius:12px;padding:8px 10px;margin-top:6px;font-size:14px}.sv .msg{margin-top:8px;font-weight:800;color:#ffe08a}.sv .msg:empty{display:none}
html[data-theme=dark] .sv{background:#2a2150}`;

  function open(){
    let el=document.getElementById('sv');
    if(!el){const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
      el=document.createElement('div');el.id='sv';el.className='sv';el.setAttribute('role','dialog');el.setAttribute('aria-label','Move saves');
      el.innerHTML=`<button class="x" id="svX" aria-label="Close">✕</button><h2>💾 Move saves</h2>
<p>Moves your game progress from one place to another, like from the web version to the Game Room app.</p>
<div class="have" id="svHave"></div>
<h3>1. Where your progress is now</h3>
<div class="row"><button class="b" id="svCopy">📋 Copy my saves</button><button class="b g" id="svFile">⬇️ Save as file</button></div>
<h3>2. Where you want it</h3>
<p>Open Game Room there, tap 💾 Move saves, then hold in the box and tap <b>Paste</b>.</p>
<textarea id="svIn" placeholder="Paste here" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
<div class="row"><button class="b" id="svLoad">📥 Load saves</button><button class="b g" id="svPick">📂 Open a file</button><input type="file" id="svF" accept=".txt,text/plain" hidden></div>
<div id="svOk" hidden><p class="msg" id="svQ"></p><div class="row"><button class="b r" id="svYes">Yes, replace</button><button class="b g" id="svNo">Cancel</button></div></div>
<p class="msg" id="svMsg"></p>`;
      document.body.appendChild(el);
      const $=id=>document.getElementById(id),say=t=>{$('svMsg').textContent=t};let pending=null;
      $('svX').onclick=()=>el.classList.remove('on');
      $('svCopy').onclick=async()=>{const c=await encode(snapshot());
        try{await navigator.clipboard.writeText(c);say('Copied! Now open Game Room where you want your saves and paste it in.')}
        catch(e){$('svIn').value=c;$('svIn').select();say('Copy the text in the box (hold on it, Select all, Copy).')}};
      $('svFile').onclick=async()=>{const c=await encode(snapshot()),a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([c],{type:'text/plain'}));a.download='game-room-saves-'+new Date().toISOString().slice(0,10)+'.txt';
        document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);say('Saved to your Downloads folder.')};
      async function check(txt){$('svOk').hidden=true;pending=null;
        try{const o=await decode(txt),g=gamesIn(o.data);pending=o;
          $('svQ').textContent=`Found saves for ${g.length?g.join(', '):'Game Room'}. This replaces those games here. Carry on?`;$('svOk').hidden=false;say('')}
        catch(e){say(e.message==='old'?'This browser is too old to read that code. Try the file instead.':'That doesn’t look like a Game Room saves code. Copy it again and paste the whole thing.')}}
      $('svLoad').onclick=async()=>{let t=$('svIn').value;
        if(!t.trim()){try{t=await navigator.clipboard.readText();$('svIn').value=t}catch(e){}}
        if(!t.trim()){say('Paste your saves code in the box first.');return}check(t)};
      $('svPick').onclick=()=>$('svF').click();
      $('svF').onchange=async()=>{const f=$('svF').files[0];if(f)check(await f.text());$('svF').value=''};
      $('svNo').onclick=()=>{$('svOk').hidden=true;pending=null};
      $('svYes').onclick=()=>{if(!pending)return;let bad=0;
        for(const k in pending.data){if(skip(k))continue;try{localStorage.setItem(k,pending.data[k])}catch(e){bad++}}
        $('svOk').hidden=true;say(bad?'Some saves didn’t fit on this device.':'Done! Your saves are here now.');pending=null;setTimeout(()=>location.reload(),1200)};
    }
    const g=gamesIn(snapshot());
    document.getElementById('svHave').textContent=g.length?'Saved here: '+g.join(', '):'No game saves here yet.';
    document.getElementById('svMsg').textContent='';document.getElementById('svOk').hidden=true;
    el.classList.add('on');
  }
  window.GRSaves={open,encode,decode,snapshot};
})();
