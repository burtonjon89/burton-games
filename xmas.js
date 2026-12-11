/* Christmas in the Game Room, shared by the Game Room and its games.
   GRXmas.isOn() is true from 1 December to 6 January (Sydney time): games show their
   Christmas levels then. Add ?xmas=1 to a URL to preview on another day (?xmas=0 turns it off).
   Hide and seek: from 1 to 25 December, Jingle the elf hides in one game each day.
   The game and the hiding spot are picked from the date, so they're the same all day.
   Finds are kept on this device under 'gr-elf'. Add ?elf=<game folder> to preview. */
(function(){
  const GAMES=['tidy-house','car-jam','cooking-anita','daily-word','cosmic-jellies','wriggle','mossling','gummy-drop','burrow-dash','beat-hop','little-lookout','woodshop-words','picture-pieces'];
  const NAMES={'tidy-house':'Tidy House','car-jam':'Car Park Jam','cooking-anita':'Cooking Anita','daily-word':'Daily Word','cosmic-jellies':'Cosmic Jellies','wriggle':'Wriggle','mossling':'Mossling','gummy-drop':'Gummy Drop','burrow-dash':'Burrow Dash','beat-hop':'Beat Hop','little-lookout':'Little Lookout','woodshop-words':'Woodshop Words','picture-pieces':'Picture Pieces'};
  const sydney=()=>{try{const p=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',day:'numeric',month:'numeric',year:'numeric'}).formatToParts(new Date()),g=t=>+p.find(x=>x.type===t).value;return {d:g('day'),m:g('month'),y:g('year')}}
    catch(e){const n=new Date();return {d:n.getDate(),m:n.getMonth()+1,y:n.getFullYear()}}};
  const flag=(name)=>{const q=new RegExp('[?&]'+name+'=([^&]+)').exec(location.search);if(q){try{sessionStorage.setItem('gr-'+name,q[1])}catch(e){}return q[1]}try{return sessionStorage.getItem('gr-'+name)}catch(e){return null}};
  const isOn=()=>{const f=flag('xmas');if(f==='1')return true;if(f==='0')return false;const t=sydney();return t.m===12||(t.m===1&&t.d<=6)};
  const elfOn=()=>{const f=flag('xmas');if(f==='0')return false;const t=sydney();return f==='1'||flag('elf')||(t.m===12&&t.d<=25)};
  const dayKey=()=>{const t=sydney();return `${t.y}-${String(t.m).padStart(2,'0')}-${String(t.d).padStart(2,'0')}`};
  const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
  /* today's game: every game gets a turn before any repeats (shuffled per year) */
  const todays=()=>{const pv=flag('elf');if(pv&&GAMES.includes(pv))return pv;const t=sydney(),order=GAMES.slice();let h=hash('jingle'+t.y);
    for(let i=order.length-1;i>0;i--){h=Math.imul(h^h>>>13,1103515245)+12345>>>0;const j=h%(i+1);[order[i],order[j]]=[order[j],order[i]]}return order[(t.d-1)%order.length]};
  const load=()=>{try{return JSON.parse(localStorage.getItem('gr-elf')||'{}')}catch(e){return {}}};
  const save=v=>{try{localStorage.setItem('gr-elf',JSON.stringify(v))}catch(e){}};
  const foundToday=()=>!!(load().days||{})[dayKey()];
  const foundCount=()=>{const y=String(sydney().y);return Object.keys(load().days||{}).filter(k=>k.startsWith(y)).length};
  /* Jingle, drawn in code: green hat with a bell, rosy cheeks, red scarf */
  const svg=(wave)=>`<svg viewBox="0 0 60 80" width="100%" height="100%" aria-hidden="true">
    <path d="M14 30 Q30 -6 52 8 Q40 12 44 30 Z" fill="#2f9e5b" stroke="#2a1d18" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="53" cy="8" r="5" fill="#ffd23f" stroke="#2a1d18" stroke-width="2"/>
    <ellipse cx="30" cy="40" rx="17" ry="15" fill="#f6d2b5" stroke="#2a1d18" stroke-width="2.4"/>
    <path d="M12 30h36" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M12 30h36" stroke="#2a1d18" stroke-width="1" opacity=".2"/>
    <path d="M13 40l-7-6 9 0z M47 40l7-6-9 0z" fill="#f6d2b5" stroke="#2a1d18" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="24" cy="40" rx="2.6" ry="3.4" fill="#2a1d18"/><ellipse cx="36" cy="40" rx="2.6" ry="3.4" fill="#2a1d18"/>
    <circle cx="25" cy="39" r="1" fill="#fff"/><circle cx="37" cy="39" r="1" fill="#fff"/>
    <circle cx="20" cy="46" r="3" fill="#ff8fa3" opacity=".7"/><circle cx="40" cy="46" r="3" fill="#ff8fa3" opacity=".7"/>
    <path d="M25 47q5 4 10 0" stroke="#2a1d18" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="14" y="53" width="32" height="8" rx="4" fill="#e63946" stroke="#2a1d18" stroke-width="2"/>
    <path d="M18 61 h24 v14 h-24z" fill="#2f9e5b" stroke="#2a1d18" stroke-width="2.4" stroke-linejoin="round"/>
    ${wave?'<path d="M44 62 q10 -6 12 -16" stroke="#2a1d18" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M44 62 q10 -6 12 -16" stroke="#2f9e5b" stroke-width="4" fill="none" stroke-linecap="round"/>':''}
  </svg>`;
  /* hiding spots: peeking in from an edge or a corner of the screen */
  const SPOTS=[{e:'left',at:.3},{e:'left',at:.62},{e:'right',at:.25},{e:'right',at:.55},{e:'right',at:.78},{e:'bottom',at:.18},{e:'bottom',at:.82},{e:'top',at:.12},{e:'top',at:.88},{e:'left',at:.85}];
  function hide(folder){
    if(!elfOn()||todays()!==folder||foundToday())return;
    const spot=SPOTS[hash(dayKey()+folder)%SPOTS.length],size=Math.round(Math.min(48,Math.max(34,Math.min(innerWidth,innerHeight)*.075)));
    const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Jingle the elf is hiding here! Tap to find them');
    const rot={left:90,right:-90,top:180,bottom:0}[spot.e],peek=-Math.round(size*.42);
    b.style.cssText=`position:fixed;z-index:9998;width:${size}px;height:${Math.round(size*1.33)}px;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .5s;`+
      ({left:`left:${peek}px;top:${spot.at*100}%;`,right:`right:${peek}px;top:${spot.at*100}%;`,top:`top:${peek}px;left:${spot.at*100}%;`,bottom:`bottom:${peek}px;left:${spot.at*100}%;`}[spot.e])+`transform:rotate(${rot}deg)`;
    b.innerHTML=svg(false);
    const stop=e=>{e.stopPropagation()};['pointerdown','pointerup','touchstart','mousedown'].forEach(t=>b.addEventListener(t,stop));
    b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();const v=load();v.days=v.days||{};v.days[dayKey()]=folder;save(v);
      b.innerHTML=svg(true);b.style.transform=`rotate(${rot}deg) scale(1.6)`;
      try{const a=new (window.AudioContext||window.webkitAudioContext)();[784,988,1175,1568].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.26)})}catch(_){}
      if(window.GRBirthday&&GRBirthday.confetti)GRBirthday.confetti(1200,80);
      toast(`🧝 You found Jingle! ${foundCount()} day${foundCount()===1?'':'s'} found this Christmas. See you tomorrow!`);
      setTimeout(()=>{b.style.opacity='0';b.style.transition='opacity .6s';setTimeout(()=>b.remove(),700)},1600)});
    document.body.appendChild(b)}
  function toast(t){const d=document.createElement('div');d.textContent=t;d.setAttribute('role','status');
    d.style.cssText="position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:9999;max-width:88vw;background:#2f9e5b;color:#fff;font:800 16px/1.3 Nunito,system-ui,sans-serif;padding:12px 18px;border-radius:16px;border:3px solid #2a1d18;box-shadow:0 4px 0 #2a1d18;text-align:center";
    document.body.appendChild(d);setTimeout(()=>{d.style.transition='opacity .5s';d.style.opacity='0';setTimeout(()=>d.remove(),600)},3600)}
  window.GRXmas={isOn,elfOn,todays,foundToday,foundCount,dayKey,names:NAMES,svg,hide};
  /* games load this with data-game="<folder>" so Jingle can hide there */
  const me=document.currentScript&&document.currentScript.dataset.game;
  if(me){const go=()=>setTimeout(()=>hide(me),2500);document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go()}
})();
