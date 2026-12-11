/* Beat Hop: physics and levels. No drawing here, so the same code runs the game
   in the browser and the level checker in Node (tools/check-levels.js).
   World units are blocks. x runs right, y runs up, the ground is at y=0.
   The runner moves right at SPEED blocks a second; one button does everything. */
(function(root){
const SPEED=10, DT=1/240, COYOTE=.07, TAPBUF=.1;
/* Forms: hop (tap/hold to jump), glide (hold to rise), roll (tap to flip gravity),
   zip (hold = up at 45°, let go = down), puff (each tap is a little puff upwards). */
const FORMS={
  hop:  {size:.9, g:90, jump:20, maxFall:26},
  glide:{size:.9, acc:55, maxV:9},
  roll: {size:.9, g:70, maxFall:20},
  zip:  {size:.5},
  puff: {size:.9, g:42, puff:12, maxFall:14},
};

/* ---------- level building ---------- */
/* Levels are written in beats, so obstacles land on the music. bpb = blocks per beat. */
function makeLevel(def){
  const bpb=SPEED*60/def.bpm, O=[];
  const X=b=>+(b*bpb).toFixed(3);
  const api={
    bpb, X,
    spike:(b,y=0,n=1,dx=0)=>{for(let i=0;i<n;i++)O.push({t:'s',x:X(b)+dx+i,y,dn:false})},
    spikeDn:(b,y,n=1,dx=0)=>{for(let i=0;i<n;i++)O.push({t:'s',x:X(b)+dx+i,y:y-1,dn:true})},
    block:(b,y,w,h,dx=0)=>O.push({t:'b',x:X(b)+dx,y,w,h}),
    blockX:(x,y,w,h)=>O.push({t:'b',x,y,w,h}),
    spikeX:(x,y=0,n=1)=>{for(let i=0;i<n;i++)O.push({t:'s',x:x+i,y,dn:false})},
    saw:(b,y,r=1,dx=0)=>O.push({t:'w',x:X(b)+dx,y,r}),
    pad:(b,k='y',y=0,dn=false,dx=0)=>O.push({t:'p',x:X(b)+dx,y,k,dn}),
    orb:(b,y,k='y',dx=0)=>O.push({t:'o',x:X(b)+dx,y,k}),
    form:(b,form,lo=0,hi=Infinity,dx=0)=>O.push({t:'f',x:X(b)+dx,form,lo,hi}),
    grav:(b,up,y=1,dx=0)=>O.push({t:'g',x:X(b)+dx,up,y}),
  };
  def.build(api);
  O.sort((a,b)=>a.x-b.x);
  let maxW=1;for(const o of O)if(o.t==='b')maxW=Math.max(maxW,o.w);
  const length=X(def.beats);
  return {id:def.id,name:def.name,stars:def.stars,bpm:def.bpm,beats:def.beats,bpb,length,objs:O,maxW,
    start:def.start||'hop',music:def.music,look:def.look,reward:def.reward,party:!!def.party};
}

/* ---------- the runner ---------- */
function newState(L){
  return {x:-1,y:0,vy:0,u:1,form:L.start,lo:0,hi:Infinity,ground:true,held:false,buf:false,
    padCool:0,orbCool:0,coy:0,tap:0,dead:false,won:false,rot:0,t:0,jumps:0,ev:null};
}
const clone=s=>Object.assign({},s,{ev:null});

function first(L,x){let a=0,b=L.objs.length;while(a<b){const m=(a+b)>>1;if(L.objs[m].x<x)a=m+1;else b=m}return a}
const overlap=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;
function circleBox(cx,cy,r,x,y,w,h){const dx=cx-Math.max(x,Math.min(cx,x+w)),dy=cy-Math.max(y,Math.min(cy,y+h));return dx*dx+dy*dy<r*r}

/* Moves the runner on by one tick. hold = is the button down. Sets s.ev for sounds/effects. */
function step(L,s,hold){
  if(s.dead||s.won)return s;
  const F=FORMS[s.form], sz=F.size, u=s.u;
  const pressed=hold&&!s.held;
  if(pressed)s.buf=true;
  if(!hold)s.buf=false;
  s.padCool=Math.max(0,s.padCool-DT);s.orbCool=Math.max(0,s.orbCool-DT);
  /* forgiveness: a hop still works just after running off an edge (coy), and a quick
     tap just before landing is remembered (tap), so near-misses count */
  s.coy=s.ground?COYOTE:Math.max(0,s.coy-DT);
  s.tap=pressed?TAPBUF:Math.max(0,s.tap-DT);
  s.held=hold;
  let ev=null;
  switch(s.form){
    case 'hop':
      if((s.ground||s.coy>0)&&(hold||s.tap>0)){s.vy=u*F.jump;s.ground=false;s.coy=0;s.tap=0;s.buf=false;s.jumps++;ev='jump'}
      s.vy-=u*F.g*DT; if(s.vy*u<-F.maxFall)s.vy=-u*F.maxFall; break;
    case 'glide':
      s.vy+=(hold?u:-u)*F.acc*DT; s.vy=Math.max(-F.maxV,Math.min(F.maxV,s.vy)); break;
    case 'roll':
      if(s.ground&&s.buf){s.u=-u;s.vy=u*6;s.buf=false;s.ground=false;s.jumps++;ev='flip'}
      s.vy-=s.u*F.g*DT; if(s.vy*s.u<-F.maxFall)s.vy=-s.u*F.maxFall; break;
    case 'zip':
      s.vy=(hold?u:-u)*SPEED; break;
    case 'puff':
      if(s.buf){s.vy=u*F.puff;s.buf=false;s.jumps++;ev='puff'}
      s.vy-=u*F.g*DT; if(s.vy*u<-F.maxFall)s.vy=-u*F.maxFall; break;
  }
  const px=s.x, py=s.y;
  s.x+=SPEED*DT; s.y+=s.vy*DT; s.t+=DT;
  const uu=s.u; let ground=false;
  /* floor and ceiling of the current stretch are always safe to slide along */
  if(s.y<s.lo){s.y=s.lo;if(s.vy<0)s.vy=0;if(uu===1)ground=true}
  if(s.y+sz>s.hi){s.y=s.hi-sz;if(s.vy>0)s.vy=0;if(uu===-1)ground=true}
  const TOL=.3, O=L.objs;
  for(let i=first(L,s.x-L.maxW-1);i<O.length;i++){
    const o=O[i]; if(o.x>s.x+sz+1)break;
    if(o.t==='b'){
      if(!overlap(s.x,s.y,sz,sz,o.x,o.y,o.w,o.h))continue;
      const top=o.y+o.h, bot=o.y;
      if(py>=top-TOL){ // came down onto its top
        if(uu===1||s.form!=='hop'){s.y=top;if(s.vy<0)s.vy=0;if(uu===1)ground=true}
        else {s.dead=true;ev='die'}
      } else if(py+sz<=bot+TOL){ // came up into its underside
        if(uu===-1||s.form!=='hop'){s.y=bot-sz;if(s.vy>0)s.vy=0;if(uu===-1)ground=true}
        else {s.dead=true;ev='die'}
      } else {s.dead=true;ev='die'} // ran into its side
    } else if(o.t==='s'){
      const hx=o.x+.3, hy=o.dn?o.y+.45:o.y, hw=.4, hh=.55, ins=.12;
      if(overlap(s.x+ins,s.y+ins,sz-2*ins,sz-2*ins,hx,hy,hw,hh)){s.dead=true;ev='die'}
    } else if(o.t==='w'){
      if(circleBox(o.x,o.y,o.r*.82,s.x+.1,s.y+.1,sz-.2,sz-.2)){s.dead=true;ev='die'}
    } else if(o.t==='p'){
      const hy=o.dn?o.y-.35:o.y;
      if(s.padCool===0&&overlap(s.x,s.y,sz,sz,o.x+.1,hy,.8,.35)){s.padCool=.12;ev='pad';bounce(s,o.k,1.35)}
    } else if(o.t==='o'){
      if(s.buf&&s.orbCool===0&&circleBox(o.x+.5,o.y+.5,.95,s.x,s.y,sz,sz)){s.orbCool=.15;s.buf=false;ev='orb';bounce(s,o.k,1);s.ground=false;ground=false}
    } else if(o.t==='f'){
      if(px+sz/2<o.x+.5&&s.x+sz/2>=o.x+.5&&(s.form!==o.form||s.lo!==o.lo||s.hi!==o.hi)){
        const was=s.form;s.form=o.form;s.lo=o.lo;s.hi=o.hi;ev='portal';
        if(was!==o.form){const nz=FORMS[o.form].size;s.y+=(sz-nz)/2;if(o.form==='glide'||o.form==='zip')s.vy*=.4;}
      }
    } else if(o.t==='g'){
      if(px+sz/2<o.x+.5&&s.x+sz/2>=o.x+.5&&s.u!==(o.up?-1:1)){s.u=o.up?-1:1;s.vy*=.5;ground=false;ev='portal'}
    }
  }
  if(s.dead){s.ev=ev;return s}
  s.ground=ground;
  if(s.y<s.lo-3||s.y>(isFinite(s.hi)?s.hi+3:60))s.dead=true,ev='die';
  if(s.form==='hop'){if(ground)s.rot=Math.round(s.rot/90)*90;else s.rot+=uu*-430*DT}
  else if(s.form==='roll')s.rot+=-uu*500*DT;
  else s.rot=0;
  if(s.x>=L.length){s.won=true;ev='win'}
  s.ev=ev;return s;
}
/* pads and orbs: y = big jump, p = small jump, b = flip gravity */
function bounce(s,k,mult){
  const F=FORMS.hop;
  if(k==='b'){s.u=-s.u;s.vy=-s.u*(mult>1?14:9)}
  else s.vy=s.u*F.jump*(k==='y'?mult:.72*(mult>1?1.15:1));
  s.ground=false;
}

/* ---------- levels ---------- */
/* look: sky colours, hill colours, ground, block, spike colours, and the background shape kind */
const LEVELS=[
{id:'sunny',name:'Sunny Steps',stars:1,bpm:120,beats:72,reward:{col:2},
 look:{sky:['#ffd9a0','#ffb38a'],hill:['#f59e7a','#e97f6a'],ground:'#7a4a3a',top:'#ffe7c2',block:'#c76b4f',edge:'#ffe7c2',spike:'#4a2a2a',bg:'sun'},
 music:{root:57,scale:'major',prog:[0,4,5,3],seed:11,drum:'four',lead:'bounce'},
 build(k){
  k.spike(6); k.spike(10); k.spike(14); k.spike(16);
  k.spike(20,0,2); k.spike(24,0,2);
  k.block(28,0,3,1); k.block(30,0,3,1); k.spike(30,0,1,-2);
  k.block(33,0,2,1); k.block(34,0,2,2); k.block(35,0,2,3);
  k.spike(36,0,3,1);
  k.spike(40,0,1); k.pad(43,'y',0,false,1.5); k.block(44,0,9,2,-1); k.spike(45,2,1,0.5);
  k.orb(49.6,2.5); k.spike(49,0,2,1.5);
  k.spike(53,0,2); k.spike(55,0,2); k.spike(57,0,1);
  k.block(60,0,2,1); k.block(61,0,2,2); k.spike(62,0,2,-1.5);
  k.spike(66); k.spike(67); k.spike(68,0,2);
 }},
{id:'kite',name:'Kite Hills',stars:2,bpm:128,beats:84,reward:{col:3,face:1},
 look:{sky:['#c9f2e0','#8fd6c3'],hill:['#5fb89a','#3f9a80'],ground:'#2f5d50',top:'#e6fff3',block:'#3d7f6c',edge:'#e6fff3',spike:'#22332e',bg:'cloud'},
 music:{root:55,scale:'mixo',prog:[0,6,3,0],seed:23,drum:'bouncy',lead:'run'},
 build(k){
  k.spike(5); k.spike(8,0,2); k.spike(11,0,2);
  k.form(14,'glide',0,9);
  for(let i=0;i<5;i++){const b=17+i*3, up=i%2;
    if(up){k.block(b,5,2,4)}else{k.block(b,0,2,4)}}
  k.saw(33,4.5,1.2); k.saw(36,2,1.1); k.saw(36,7,1.1);
  k.form(40,'hop');
  k.spike(43,0,3); k.orb(42.7,2.6);
  k.spike(46,0,3); k.orb(45.7,2.6);
  k.block(50,0,3,1); k.block(51,0,6,2); k.spike(52,2,1,1);k.spike(53,2,1,2);
  k.pad(56,'y',0,false,.5); k.spike(56,0,3,2.5);
  k.form(60,'glide',0,9);
  k.block(63,0,3,3); k.block(63,6,3,3);
  k.block(66,2,3,1); k.spike(66,3,3);
  k.saw(70,6,1.3); k.block(69,0,4,3);
  k.block(73,4,2,5); k.block(76,0,2,4);
  k.form(80,'hop');
 }},
{id:'flip',name:'Flip Falls',stars:3,bpm:132,beats:88,reward:{col:4,face:2},
 look:{sky:['#d9d4ff','#a99cf0'],hill:['#8a7ad8','#6c5cc4'],ground:'#2c2550',top:'#f2eeff',block:'#5c4fb0',edge:'#f2eeff',spike:'#1d1838',bg:'drop'},
 music:{root:50,scale:'dorian',prog:[0,3,6,4],seed:37,drum:'break',lead:'flow'},
 build(k){
  k.spike(5); k.spike(8,0,2);
  k.form(11,'roll',0,7);
  k.spike(14,0,3); k.spikeDn(17,7,3); k.spike(20,0,3); k.spikeDn(23,7,3);
  k.spike(25,0,2); k.spikeDn(26,7,1,2); k.spike(27,0,3,1);
  k.block(30,0,4,2); k.block(30,5,4,2);
  k.spikeDn(33,5,2,1); k.spike(33,2,0);
  k.pad(36,'b'); k.spike(37,0,4); k.spikeDn(39,7,3);
  k.form(42,'hop',0,8);
  k.grav(45,true); k.spikeDn(47,8,2); k.spikeDn(50,8,1); k.block(52,7,3,1); k.spikeDn(52,7,1,4);
  k.grav(55,false); k.spike(57,0,2);
  k.orb(59.6,2.4,'b'); k.spike(59,0,5); k.spikeDn(62,8,2,1); k.orb(63.2,5.6,'b'); k.spike(64,0,4);
  k.spike(67,0,2);
  k.form(70,'roll',0,6);
  k.spike(72,0,2); k.spikeDn(73,6,2,1); k.spike(75,0,2); k.spikeDn(76,6,2,1); k.spike(78,0,3);
  k.form(82,'hop');
  k.spike(84,0,2);
 }},
{id:'reef',name:'Zip Reef',stars:3,bpm:140,beats:92,reward:{col:5,face:3},
 look:{sky:['#bdefff','#5cc3e6'],hill:['#2fa3c9','#1b7fa6'],ground:'#123e52',top:'#e3fbff',block:'#1e6a8a',edge:'#e3fbff',spike:'#0b2633',bg:'bubble'},
 music:{root:52,scale:'minor',prog:[0,5,2,6],seed:51,drum:'four',lead:'arp'},
 build(k){
  k.spike(4); k.spike(7,0,2);
  k.form(10,'zip',0,9);
  k.block(13,0,2,5); k.block(16,4,2,5); k.block(19,0,2,5); k.block(22,4,2,5);
  k.block(25,0,4,3); k.block(25,6,4,3);
  k.spike(30,0,2); k.saw(31,6,1.3); k.block(33,0,2,4); k.block(33,7,2,2);
  k.form(37,'puff',0,10);
  k.block(40,0,2,3); k.block(40,7,2,3);
  k.saw(44,5,1.2); k.block(47,0,2,4); k.block(47,7.5,2,2.5);
  k.block(50,2,4,1); k.spike(50,0,6); k.saw(52.5,8,1);
  k.block(56,0,2,2); k.block(56,5.5,2,4.5);
  k.form(60,'zip',0,9);
  k.block(62,0,3,4); k.block(62,6,3,3);
  k.block(65,2,3,5); k.spike(65,0,3);
  k.block(68,0,2,4); k.block(68,6.5,2,2.5); k.block(70.5,3,2,2);
  k.block(73,5,2,4); k.block(75.5,0,2,4);
  k.form(79,'hop');
  k.spike(81,0,2); k.spike(84,0,2); k.pad(86,'y'); k.spike(86,0,4,2);
 }},
{id:'storm',name:'Storm Tower',stars:4,bpm:150,beats:120,reward:{col:6,face:4},
 look:{sky:['#4d4a63','#2b2940'],hill:['#3b3850','#24223a'],ground:'#14131f',top:'#ffcf5a',block:'#2e2c44',edge:'#ffcf5a',spike:'#ffcf5a',bg:'bolt'},
 music:{root:45,scale:'minor',prog:[0,5,3,4],seed:77,drum:'drive',lead:'run'},
 build(k){
  k.spike(4,0,2); k.spike(6,0,3); k.block(9,0,3,1); k.block(10,0,2,2); k.spike(11,0,3,1);
  k.orb(14.6,2.6); k.spike(14,0,4);
  k.form(17,'glide',0,8);
  k.block(19,0,2,3); k.block(19,6,2,2); k.block(22,3,2,5); k.block(24.5,0,2,4); k.saw(27,6,1.2); k.saw(28.5,2,1.2);
  k.form(31,'roll',0,6);
  k.spike(33,0,2); k.spikeDn(34,6,2,1); k.spike(36,0,2); k.pad(37.5,'b',0); k.spikeDn(38,6,3,1);k.spike(39,0,3);
  k.form(42,'zip',0,8);
  k.block(44,0,2,4); k.block(46,4,2,4); k.block(48,0,2,4); k.block(50,3,2,5); k.block(51,0,1,2);
  k.form(54,'puff',0,10);
  k.block(56,0,2,4); k.block(56,8,2,2); k.saw(59,5,1.2); k.block(61,0,2,2); k.block(61,6,2,4);
  k.block(64,0,2,5); k.block(64,9,2,1);
  k.form(67,'hop');
  k.spike(69,0,3); k.pad(72,'y'); k.block(73,0,2,3); k.spike(74,0,2,-1.5);
  k.form(76,'hop',0,8); k.grav(77,true,1);
  k.spikeDn(79,8,2); k.spikeDn(81,8,2);
  k.grav(83,false,6); k.form(84,'hop');
  k.spike(85,0,3); k.orb(84.7,2.6);
  k.form(88,'glide',0,8);
  k.block(90,0,2,4); k.block(92,5,2,3); k.block(94,0,2,4); k.block(96,5,2,3); k.saw(98.5,4,1);
  k.form(101,'zip',0,8);
  k.block(103,3,2,5); k.block(105,0,2,5); k.block(107,3,2,5); k.block(109,0,2,5);
  k.form(112,'hop');
  k.spike(114,0,2); k.spike(116,0,3);
 }},
{id:'candy',name:'Candy Clouds',stars:2,bpm:126,beats:80,reward:{col:8},
 look:{sky:['#fff0f8','#ffd1ea'],hill:['#ffb3d9','#ff8cc6'],ground:'#6b3a5e',top:'#fff7fb',block:'#ff9fcf',edge:'#fff7fb',spike:'#6b3a5e',bg:'candy'},
 music:{root:62,scale:'major',prog:[0,5,3,4],seed:61,drum:'bouncy',lead:'bounce'},
 build(k){
  k.spike(5); k.spike(8,0,2); k.spike(11,0,2);
  k.block(14,0,4,1); k.block(15,0,2,2); k.spike(16,0,2,1);
  k.orb(19.6,2.6,'y'); k.spike(19,0,3);
  k.form(23,'glide',0,9);
  for(let i=0;i<5;i++){const b=26+i*3;if(i%2){k.block(b,5,2,4)}else{k.block(b,0,2,4)}}
  k.saw(42,4.5,1.2); k.saw(45,2,1.1); k.saw(45,7,1.1);
  k.form(49,'hop');
  k.spike(52,0,3); k.orb(51.7,2.6); k.spike(55,0,3); k.orb(54.7,2.6);
  k.form(59,'puff',0,10);
  k.block(62,0,2,3); k.block(62,7,2,3); k.saw(65,5,1); k.block(67,0,2,4); k.block(67,8,2,2); k.block(70,6,2,4); k.block(70,0,2,2);
  k.form(74,'hop'); k.spike(76,0,2);
 }},
{id:'lantern',name:'Lantern Night',stars:3,bpm:134,beats:86,reward:{col:9},
 look:{sky:['#1f1a3d','#3b2a5c'],hill:['#2e2450','#231c40'],ground:'#120e24',top:'#ffb347',block:'#3d2f66',edge:'#ffb347',spike:'#ffb347',bg:'lantern'},
 music:{root:53,scale:'dorian',prog:[0,4,6,3],seed:83,drum:'break',lead:'flow'},
 build(k){
  k.spike(5); k.spike(8,0,2);
  k.form(11,'roll',0,7);
  k.spike(14,0,3); k.spikeDn(17,7,3); k.spike(20,0,3); k.spikeDn(23,7,3);
  k.spike(25,0,2); k.spikeDn(26,7,1,2); k.spike(27,0,3,1);
  k.block(30,0,4,2); k.block(30,5,4,2);
  k.form(35,'hop');
  k.spike(38,0,2); k.spike(40,0,3); k.block(43,0,3,1); k.block(44,0,2,2); k.spike(45,0,3,1);
  k.orb(48.6,2.6); k.spike(48,0,4);
  k.form(54,'zip',0,8);
  k.block(56,0,2,4); k.block(58,4,2,4); k.block(60,0,2,4); k.block(62,3,2,5); k.block(63,0,1,2);
  k.form(66,'roll',0,6);
  k.spike(68,0,2); k.spikeDn(69,6,2,1); k.spike(71,0,2); k.spikeDn(72,6,2,1); k.spike(74,0,3);
  k.form(78,'hop');
  k.spike(80,0,2);
 }},
{id:'burrow',name:'Deep Burrow',stars:3,bpm:138,beats:90,reward:{col:10},
 look:{sky:['#5a4636','#3a2c22'],hill:['#6e5642','#4f3d2e'],ground:'#241a12',top:'#9fe3a0',block:'#6b4f3a',edge:'#9fe3a0',spike:'#e8d6b0',bg:'cave'},
 music:{root:48,scale:'minor',prog:[0,6,5,4],seed:97,drum:'four',lead:'arp'},
 build(k){
  k.spike(4); k.spike(7,0,2);
  k.form(10,'zip',0,9);
  k.block(13,0,2,5); k.block(16,4,2,5); k.block(19,0,2,5); k.block(22,4,2,5);
  k.block(25,0,4,3); k.block(25,6,4,3);
  k.spike(30,0,2); k.saw(31,6,1.3); k.block(33,0,2,4); k.block(33,7,2,2);
  k.form(37,'puff',0,10);
  k.block(40,0,2,3); k.block(40,7,2,3);
  k.saw(44,5,1.2); k.block(47,0,2,4); k.block(47,7.5,2,2.5);
  k.block(50,2,4,1); k.spike(50,0,6); k.saw(52.5,8,1);
  k.block(56,0,2,2); k.block(56,5.5,2,4.5);
  k.form(60,'hop',0,8);
  k.grav(63,true); k.spikeDn(65,8,2); k.spikeDn(68,8,1); k.block(70,7,3,1); k.spikeDn(70,7,1,4);
  k.grav(73,false); k.spike(75,0,2);
  k.orb(77.6,2.4,'b'); k.spike(77,0,5); k.spikeDn(80,8,2,1); k.orb(81.2,5.6,'b'); k.spike(82,0,4);
  k.spike(86,0,2);
 }},
{id:'rocket',name:'Rocket Run',stars:4,bpm:152,beats:102,reward:{col:11},
 look:{sky:['#0b1030','#26215c'],hill:['#2a2f6b','#1b1f4d'],ground:'#070a1f',top:'#7cf0ff',block:'#2b3270',edge:'#7cf0ff',spike:'#ff7eb6',bg:'space'},
 music:{root:50,scale:'minor',prog:[0,3,5,4],seed:113,drum:'drive',lead:'run'},
 build(k){
  k.spike(4,0,2); k.spike(6,0,3); k.block(9,0,3,1); k.block(10,0,2,2); k.spike(11,0,3,1);
  k.orb(14.6,2.6); k.spike(14,0,4);
  k.form(17,'glide',0,8);
  k.block(19,0,2,3); k.block(19,6,2,2); k.block(22,3,2,5); k.block(24.5,0,2,4); k.saw(27,6,1.2); k.saw(28.5,2,1.2);
  k.form(31,'puff',0,10);
  k.block(34,0,2,3); k.block(34,7,2,3); k.saw(37,5,1); k.block(39,0,2,4); k.block(39,8,2,2); k.block(42,6,2,4); k.block(42,0,2,2);
  k.form(46,'hop');
  k.spike(50,0,3); k.pad(53,'y'); k.block(54,0,2,3); k.spike(55,0,2,-1.5);
  k.form(58,'glide',0,9);
  k.block(61,0,3,3); k.block(61,6,3,3); k.block(64,2,3,1); k.spike(64,3,3);
  k.saw(68,6,1.3); k.block(67,0,4,3); k.block(71,4,2,5); k.block(74,0,2,4);
  k.form(78,'hop');
  k.form(81,'roll',0,6);
  k.spike(83,0,2); k.spikeDn(84,6,2,1); k.spike(86,0,2); k.spikeDn(87,6,2,1); k.spike(89,0,3);
  k.form(93,'hop');
  k.spike(95,0,2); k.spike(98,0,3);
 }},
{id:'jingle',name:'Jingle Slopes',stars:2,bpm:124,beats:80,xmas:true,reward:{col:12},
 look:{sky:['#dff1ff','#b9dcf5'],hill:['#ffffff','#e3eef8'],ground:'#1f5a3a',top:'#ffffff',block:'#e63946',edge:'#ffffff',spike:'#1f5a3a',bg:'snow'},
 music:{root:64,scale:'major',prog:[0,3,4,0],seed:1225,drum:'bouncy',lead:'party'},
 build(k){
  k.spike(6); k.spike(10); k.spike(14); k.spike(16);
  k.spike(20,0,2); k.spike(24,0,2);
  k.block(28,0,3,1); k.block(30,0,3,1); k.spike(30,0,1,-2);
  k.orb(35.6,2.6,'y'); k.spike(35,0,3);
  k.form(39,'glide',0,9);
  for(let i=0;i<5;i++){const b=42+i*3;if(i%2){k.block(b,5,2,4)}else{k.block(b,0,2,4)}}
  k.saw(58,4.5,1.2); k.saw(61,2,1.1); k.saw(61,7,1.1);
  k.form(65,'hop');
  k.spike(68,0,3); k.orb(67.7,2.6); k.spike(71,0,2); k.spike(75,0,2);
 }},
{id:'party',name:'Anita’s Party',stars:2,bpm:124,beats:80,party:true,reward:{col:7,face:5},
 look:{sky:['#ffe0ef','#ffc2dc'],hill:['#ff9cc4','#f27aab'],ground:'#7a3358',top:'#fff4d6',block:'#f6a6c8',edge:'#fff4d6',spike:'#7a3358',bg:'balloon',candles:true},
 music:{root:60,scale:'major',prog:[0,3,4,0],seed:10,drum:'bouncy',lead:'party'},
 build(k){
  k.spike(6); k.spike(9); k.spike(12,0,2);
  k.block(15,0,4,1); k.block(16,0,2,2); k.spike(17,0,2,1);
  k.orb(20.6,2.6,'y'); k.spike(20,0,3);
  k.pad(24,'y'); k.block(25,0,2,4); k.block(26,0,5,2,0); k.spike(26,2,1,2);
  k.form(30,'puff',0,10);
  k.block(33,0,2,3); k.block(33,7,2,3); k.saw(36,5,1); k.block(38,0,2,4); k.block(38,8,2,2);
  k.block(41,6,2,4); k.block(41,0,2,2);
  k.form(45,'hop');
  k.spike(47,0,2); k.spike(50,0,2); k.orb(52.6,2.6,'p'); k.spike(52,0,2);
  k.form(55,'glide',0,9);
  k.block(57,0,2,4); k.block(60,5,2,4); k.block(63,0,2,5); k.saw(66,6.5,1.2);
  k.form(69,'hop');
  k.spike(71,0,2); k.spike(74,0,3);
 }},
];
const levels=LEVELS.map(makeLevel);

const api={SPEED,DT,FORMS,levels,newState,step,clone,makeLevel};
if(typeof module!=='undefined')module.exports=api;else root.BeatHop=api;
})(this);
