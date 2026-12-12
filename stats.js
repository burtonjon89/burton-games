/* Game Room stats, shared by every game. Everything stays on this phone (localStorage 'gr-stats').
   Loading this file is enough to count visits and time played (only while the game is on screen).
   Games call GRStats.round({score, won, label, unit}) when a round or level ends.
   The Stats screen (stats/) reads it with GRStats.read(). */
(function(){
  const KEY='gr-stats',GAMES=['tidy-house','car-jam','cooking-anita','daily-word','cosmic-jellies','wriggle','mossling','gummy-drop','burrow-dash','beat-hop','little-lookout','woodshop-words','picture-pieces','robo-rush','colour-splash','snap-pals','locked-study'];
  const segs=location.pathname.replace(/index\.html$/,'').split('/').filter(Boolean);
  const here=GAMES.includes(segs[segs.length-1])?segs[segs.length-1]:null;
  const pad=n=>String(n).padStart(2,'0');
  const dayKey=d=>{d=d||new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  const blank=()=>({v:1,g:{},d:{}});
  function read(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===1&&s.g&&s.d)return s}catch(e){}return blank()}
  function write(s){
    const ks=Object.keys(s.d).sort();if(ks.length>400)ks.slice(0,ks.length-400).forEach(k=>delete s.d[k]);
    try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  const game=(s,id)=>s.g[id]||(s.g[id]={t:0,vis:0,n:0,w:0,first:Date.now(),last:0,rec:[]});
  const day=s=>s.d[dayKey()]||(s.d[dayKey()]={t:0,n:0});
  function change(id,fn){if(!id)return;const s=read();fn(game(s,id),day(s),s);write(s)}

  /* time on screen: counted in small slices so a sleeping phone never adds hours */
  let since=null,acc=0;
  const tick=()=>{if(since===null)return;const now=Date.now();acc+=Math.min(30,Math.max(0,(now-since)/1000));since=now};
  const flush=()=>{tick();const secs=Math.floor(acc);if(secs<1)return;acc-=secs;
    change(here,(g,d)=>{g.t+=secs;d.t+=secs;g.last=Date.now();const gt=d.gt||(d.gt={});gt[here]=(gt[here]||0)+secs})};
  const vis=()=>{if(document.hidden){flush();since=null}else if(since===null)since=Date.now()};
  if(here){
    change(here,(g)=>{g.vis++;g.last=Date.now()});
    vis();document.addEventListener('visibilitychange',vis);
    addEventListener('pagehide',flush);
    setInterval(()=>{if(!document.hidden){tick();if(acc>=15)flush()}},5000);
  }

  function round(o){o=o||{};const id=o.game||here;if(!id)return;
    change(id,(g,d)=>{g.n++;if(o.won)g.w++;g.last=Date.now();d.n++;
      const r={at:Date.now()};if(typeof o.score==='number'&&isFinite(o.score))r.s=Math.round(o.score*10)/10;if(o.won)r.w=1;if(o.label)r.l=String(o.label).slice(0,40);if(o.unit)r.u=o.unit;
      g.rec.push(r);if(g.rec.length>40)g.rec.splice(0,g.rec.length-40)})}

  /* days in a row with any play, ending today (or yesterday, so the streak isn't lost before you've played today) */
  function streaks(s){s=s||read();const has=k=>s.d[k]&&(s.d[k].t>=30||s.d[k].n>0);
    const d=new Date();let cur=0;if(!has(dayKey(d)))d.setDate(d.getDate()-1);
    while(has(dayKey(d))){cur++;d.setDate(d.getDate()-1)}
    let best=0,run=0,prev=null;for(const k of Object.keys(s.d).sort()){if(!has(k)){continue}
      const t=new Date(k+'T12:00:00');run=prev&&Math.round((t-prev)/864e5)===1?run+1:1;prev=t;best=Math.max(best,run)}
    return {cur,best:Math.max(best,cur)}}

  window.GRStats={round,read,streaks,dayKey,games:GAMES,here,flush,reset:()=>{try{localStorage.removeItem(KEY)}catch(e){}}};
})();
