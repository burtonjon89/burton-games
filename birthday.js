/* Anita's birthday party, shared by the Game Room and its games.
   GRBirthday.isToday() is true from her birthday, 10 December, to the end of
   PARTY_END (Sydney time), so the party theme switches itself off afterwards.
   In 2026 the party runs on through the weekend, to Sunday 13 Dec. Add ?bday=1 to a URL to preview it
   on another day (?bday=0 turns it off). The birthday levels themselves stay. */
(function(){
  const NAME='Anita',PARTY_END={2026:13};/* last party day of December, per year (default: just the 10th) */
  const isToday=()=>{
    const q=/[?&]bday=([01])/.exec(location.search);
    if(q){try{sessionStorage.setItem('gr-bday',q[1])}catch(e){}return q[1]==='1'}
    try{const s=sessionStorage.getItem('gr-bday');if(s)return s==='1'}catch(e){}
    try{
      const p=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',day:'numeric',month:'numeric',year:'numeric'}).formatToParts(new Date());
      const v=t=>+p.find(x=>x.type===t).value,d=v('day'),m=v('month'),y=v('year');
      return m===12&&d>=10&&d<=(PARTY_END[y]||10);
    }catch(e){const n=new Date(),d=n.getDate();return n.getMonth()===11&&d>=10&&d<=(PARTY_END[n.getFullYear()]||10)}
  };
  /* A burst of confetti over the whole page. ms = how long new pieces keep falling. */
  const confetti=(ms=2500,count=140)=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)count=Math.round(count/3);
    const c=document.createElement('canvas'),x=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);
    c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    const fit=()=>{c.width=innerWidth*dpr;c.height=innerHeight*dpr};fit();addEventListener('resize',fit);
    document.body.appendChild(c);
    const COL=['#ff5d8f','#ffd166','#06d6a0','#4cc9f0','#b388ff','#ff9f1c','#ffffff'],P=[],t0=performance.now();
    const add=()=>P.push({x:Math.random()*c.width,y:-20*dpr,vx:(Math.random()-.5)*2*dpr,vy:(2+Math.random()*3)*dpr,
      r:Math.random()*6.3,vr:(Math.random()-.5)*.3,w:(6+Math.random()*6)*dpr,h:(4+Math.random()*4)*dpr,c:COL[Math.random()*COL.length|0],s:Math.random()<.25});
    for(let i=0;i<count/2;i++){add();P[P.length-1].y=Math.random()*c.height*.4}
    const step=now=>{
      x.clearRect(0,0,c.width,c.height);
      if(now-t0<ms&&P.length<count*2)for(let i=0;i<3;i++)add();
      for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx+Math.sin((now+i*90)/400)*.6*dpr;p.y+=p.vy;p.r+=p.vr;
        if(p.y>c.height+30*dpr){P.splice(i,1);continue}
        x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;
        if(p.s){x.beginPath();x.arc(0,0,p.h/2,0,7);x.fill()}else x.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r)));x.restore()}
      if(P.length)requestAnimationFrame(step);else{c.remove();removeEventListener('resize',fit)}};
    requestAnimationFrame(step);
  };
  window.GRBirthday={name:NAME,isToday,confetti};
})();
