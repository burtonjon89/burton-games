/* Little Lookout: everything is drawn in code in a chunky hand-drawn style
   (thick dark outlines, flat colours). Each sprite draws centred on 0,0.
   ART.use(ctx) picks the canvas; ART.SP[name](o,t) draws one thing. */
(function(){
const TAU=Math.PI*2,INK='#3b3346';
let X=null;
const B=()=>X.beginPath();
const F=c=>{X.fillStyle=c;X.fill()};
const S=(w=2.2,c=INK)=>{X.lineWidth=w;X.strokeStyle=c;X.stroke()};
const FS=(c,w)=>{F(c);S(w)};
const C=(x,y,r)=>{X.moveTo(x+r,y);X.arc(x,y,r,0,TAU)};
const E=(x,y,rx,ry,a=0)=>{X.moveTo(x+rx*Math.cos(a),y+rx*Math.sin(a));X.ellipse(x,y,rx,ry,a,0,TAU)};
const L=(x1,y1,x2,y2)=>{X.moveTo(x1,y1);X.lineTo(x2,y2)};
function RR(x,y,w,h,r){r=Math.min(r,w/2,h/2);X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function BL(x,y,r,n,amp,p,ry){ry=ry||r;for(let i=0;i<=44;i++){const a=i/44*TAU,k=1+amp*Math.sin(a*n+p),px=x+Math.cos(a)*r*k,py=y+Math.sin(a)*ry*k;i?X.lineTo(px,py):X.moveTo(px,py)}X.closePath()}
function PL(a){X.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)X.lineTo(a[i],a[i+1]);X.closePath()}
function STAR(r1,r2,n=5){for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=i%2?r2:r1;i?X.lineTo(Math.cos(a)*r,Math.sin(a)*r):X.moveTo(Math.cos(a)*r,Math.sin(a)*r)}X.closePath()}
const SH=(x,y,rx,ry)=>{B();E(x,y,rx,ry);F('rgba(50,35,70,.15)')};
const cache=new Map();
function shade(h,k){const key=h+k;let v=cache.get(key);if(v)return v;const n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;
  const f=x=>Math.round(k<0?x*(1+k):x+(255-x)*k);v=`rgb(${f(r)},${f(g)},${f(b)})`;cache.set(key,v);return v}
function smooth(p){X.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++){X.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2)}const l=p[p.length-1];X.lineTo(l[0],l[1])}
function roads(list){X.lineCap=X.lineJoin='round';for(const r of list){B();smooth(r.p);S(r.w+6)}for(const r of list){B();smooth(r.p);S(r.w,r.c)}
  for(const r of list){if(!r.d)continue;X.setLineDash([14,22]);B();smooth(r.p);S(3,r.d);X.setLineDash([])}}

const SP={
/* ---------- plants and park things ---------- */
tree(o){const r=o.r||52,c=o.c||'#5cb85c';SH(8,10,r*.95,r*.8);B();BL(0,0,r,9,.06,o.p||0);FS(c,2.6);
  B();BL(-r*.22,-r*.25,r*.42,5,.1,o.p||0);F(shade(c,.18));
  B();for(let i=0;i<5;i++){const a=(o.p||0)*3+i*1.37,d=r*(.25+((i*37)%10)/16);const x=Math.cos(a)*d,y=Math.sin(a)*d;X.moveTo(x-5,y);X.quadraticCurveTo(x-2.5,y+4,x,y);X.quadraticCurveTo(x+2.5,y+4,x+5,y)}S(2,shade(c,-.3))},
leafy(o){const r=o.r||46,c=o.c||'#9b6dd6',L2=r*1.15,W=r*.95;SH(10,r*.9,r*.55,r*.3);
  B();X.moveTo(0,r*.7);X.lineTo(0,r*1.05);S(5,INK);B();X.moveTo(0,r*.7);X.lineTo(0,r*1.05);S(2.6,'#8a5a3c');
  B();X.moveTo(0,-L2);X.quadraticCurveTo(W,-L2*.15,0,r*.75);X.quadraticCurveTo(-W,-L2*.15,0,-L2);X.closePath();FS(c,2.6);
  B();X.moveTo(0,-L2*.62);X.lineTo(0,r*.75);for(let i=0;i<3;i++){const y=-L2*.3+i*r*.32;X.moveTo(0,y+r*.16);X.lineTo(-r*.24,y-r*.02);X.moveTo(0,y+r*.16);X.lineTo(r*.24,y-r*.02)}S(2.2,INK)},
pine(o){const r=o.r||34,c=o.c||'#3f9b6b';SH(6,8,r,r*.8);for(let k=0;k<3;k++){const rr=r*(1-k*.3);B();BL(0,-k*3,rr,8,.09,(o.p||0)+k,rr);FS(shade(c,k*.12),2.2)}},
palm(o,t){const r=o.r||48,c=o.c||'#4caf50';SH(10,12,r*.8,r*.6);const sw=Math.sin((t||0)*.8+(o.p||0))*.04;
  for(let i=0;i<7;i++){const a=i/7*TAU+(o.p||0)+sw;X.save();X.rotate(a);B();X.moveTo(0,0);X.quadraticCurveTo(r*.5,-r*.28,r,0);X.quadraticCurveTo(r*.5,r*.28,0,0);FS(i%2?c:shade(c,.15),2.2);B();L(4,0,r*.9,0);S(1.4,shade(c,-.35));X.restore()}
  B();C(0,0,r*.16);FS('#9b6b3f',2.2)},
bush(o){const r=o.r||20,c=o.c||'#4ea64a';SH(4,6,r,r*.7);B();BL(0,0,r,5,.14,o.p||0);FS(c,2.2);B();BL(-r*.25,-r*.3,r*.35,4,.1,1);F(shade(c,.16));
  if(o.b){B();for(let i=0;i<4;i++)C(Math.cos(i*1.9+(o.p||0))*r*.5,Math.sin(i*1.9+(o.p||0))*r*.5,2.6);FS(o.b,1.2)}},
flower(o){const c=o.c||'#ff7aa8';B();for(let i=0;i<5;i++){const a=i/5*TAU;C(Math.cos(a)*4.2,Math.sin(a)*4.2,3.4)}FS(c,1.4);B();C(0,0,2.4);FS('#ffd23f',1.2)},
flowerbed(o){const w=o.w||50,h=o.h||28;B();E(0,0,w,h);FS('#a87b55',2.4);B();E(0,0,w-6,h-6);F('#8f6343');
  const cs=o.cs||['#ff7aa8','#ffd23f','#ffffff','#b388ff'];for(let i=0;i<9;i++){const a=i*2.4+(o.p||0),d=(i%3+1)/3.4;X.save();X.translate(Math.cos(a)*w*d*.85,Math.sin(a)*h*d*.85);X.scale(.85,.85);SP.flower({c:cs[i%cs.length]});X.restore()}},
reeds(o,t){const sw=Math.sin((t||0)*1.3+(o.p||0))*2;B();for(let i=-2;i<=2;i++){X.moveTo(i*4,4);X.quadraticCurveTo(i*5,-10,i*6+sw,-24-Math.abs(i)*-2)}S(4.4);B();for(let i=-2;i<=2;i++){X.moveTo(i*4,4);X.quadraticCurveTo(i*5,-10,i*6+sw,-24-Math.abs(i)*-2)}S(2.2,'#5b9a3c');
  B();E(-6+sw,-20,2.6,6);E(6+sw,-22,2.6,6);FS('#8a5a3c',1.4)},
rock(o){const r=o.r||14,c=o.c||'#b9b4c2';SH(3,4,r,r*.6);B();BL(0,0,r,4,.16,o.p||0,r*.78);FS(c,2.2);B();BL(-r*.25,-r*.25,r*.4,3,.1,1,r*.25);F(shade(c,.25))},
lilypad(o){const r=o.r||16;B();X.moveTo(0,0);X.arc(0,0,r,.35,TAU-.1);X.closePath();FS(o.c||'#5fb04a',2);B();for(let i=0;i<5;i++){const a=.9+i*1.1;L(0,0,Math.cos(a)*r*.75,Math.sin(a)*r*.75)}S(1.2,'#3f8a32');
  if(o.f){B();C(r*.2,-r*.2,4.5);FS('#ff9ec4',1.4)}},
grassTuft(o){B();X.moveTo(-6,0);X.lineTo(-3,-6);X.lineTo(0,0);X.lineTo(3,-7);X.lineTo(6,0);S(1.8,o.c||'#7fb85a')},
mushroom(o){const c=o.c||'#e94b4b';SH(0,8,10,3);B();RR(-4,-3,8,12,3);FS('#fff3dd',2);B();X.moveTo(-12,-2);X.quadraticCurveTo(-12,-15,0,-15);X.quadraticCurveTo(12,-15,12,-2);X.closePath();FS(c,2.2);
  if(o.dots!==0){B();C(-5,-8,2.2);C(3,-11,1.8);C(6,-5,2);F('#ffffff')}},
/* ---------- park furniture ---------- */
bench(o){SH(3,5,32,11);B();RR(-31,-11,62,9,3);RR(-31,1,62,9,3);FS(o.c||'#c98d52',2.2);B();L(-20,-11,-20,10);L(20,-11,20,10);S(1.2,shade(o.c||'#c98d52',-.3))},
lamp(o){SH(2,2,7,3);B();L(0,0,0,-40);S(5);B();L(0,0,0,-40);S(2.6,'#5b6b84');B();C(0,-45,8);FS('#fff6b8',2.2);B();C(-2,-47,2.4);F('#ffffff')},
bin(o){SH(2,3,11,4);B();RR(-9,-20,18,22,4);FS(o.c||'#7a8fa6',2.2);B();E(0,-20,10,4);FS(shade(o.c||'#7a8fa6',-.15),2)},
blanket(o){const w=o.w||70,h=o.h||56,c=o.c||'#e94b4b';B();RR(-w/2,-h/2,w,h,5);FS('#ffffff',2.4);X.save();B();RR(-w/2,-h/2,w,h,5);X.clip();X.globalAlpha=.55;X.fillStyle=c;
  for(let x=-w/2;x<w/2;x+=14)X.fillRect(x,-h/2,7,h);for(let y=-h/2;y<h/2;y+=14)X.fillRect(-w/2,y,w,7);X.restore();B();RR(-w/2,-h/2,w,h,5);S(2.4)},
basket(o){SH(2,4,14,5);B();E(0,0,13,9);FS('#c98d52',2.2);B();for(let i=-2;i<=2;i++)L(i*5,-7,i*5,7);S(1,'#8a5a3c');B();X.moveTo(-10,-3);X.quadraticCurveTo(0,-20,10,-3);S(2.6)},
slide(o){SH(6,8,40,26);B();RR(-36,-26,26,26,4);FS('#e9c46a',2.4);B();RR(-12,-20,56,14,7);FS(o.c||'#ef476f',2.4);B();L(-6,-13,40,-13);S(1.5,'#ffffff')},
swings(o,t){const s1=Math.sin((t||0)*2.2+(o.p||0))*5,s2=Math.sin((t||0)*2.2+(o.p||0)+2)*5;SH(0,6,48,10);
  B();L(-44,-36,44,-36);S(7);B();L(-44,-36,44,-36);S(4,o.c||'#3a86ff');B();L(-44,-36,-50,4);L(44,-36,50,4);S(5);B();L(-44,-36,-50,4);L(44,-36,50,4);S(2.6,o.c||'#3a86ff');
  for(const [x,s] of [[-18,s1],[18,s2]]){B();L(x-6,-36,x-6+s,-6);L(x+6,-36,x+6+s,-6);S(1.4);B();RR(x-9+s,-8,18,6,2);FS('#ffd23f',1.8)}},
seesaw(o){SH(0,4,40,7);B();C(0,0,6);FS('#888',2);B();RR(-40,-5,80,10,5);FS(o.c||'#06d6a0',2.2);B();L(-30,-9,-30,9);L(30,-9,30,9);S(3)},
fountain(o,t){const r=o.r||50;SH(4,6,r,r*.8);B();C(0,0,r);FS('#c9c3d6',2.6);B();C(0,0,r-8);FS('#7cc8e8',2);
  B();for(let i=0;i<2;i++){const k=((t||0)*.6+i*.5)%1;C(0,0,10+k*(r-20))}S(1.6,'rgba(255,255,255,.7)');B();C(0,0,9);FS('#c9c3d6',2);B();C(0,-2,4+Math.sin((t||0)*6)*1.2);F('#e8f8ff')},
sign(o){SH(2,2,10,3);B();L(0,0,0,-30);S(5);B();L(0,0,0,-30);S(2.6,'#8a5a3c');B();RR(-18,-44,36,16,3);FS(o.c||'#f5deb3',2.2);B();L(-12,-38,12,-38);L(-12,-33,6,-33);S(1.4)},
fence(o){const w=o.w||100;B();L(0,-8,w,-8);L(0,-2,w,-2);S(4.5);B();L(0,-8,w,-8);L(0,-2,w,-2);S(2.4,o.c||'#e8d7b8');for(let x=0;x<=w;x+=20){B();RR(x-3,-14,6,16,2);FS(o.c||'#e8d7b8',1.6)}},
/* ---------- people and animals ---------- */
person(o,t){const w=o.walk?Math.sin((t||0)*7+(o.ph||0)):0,bk=o.back;SH(0,1,10,4);
  if(o.lie){X.save();X.rotate(-Math.PI/2);}
  if(!o.sit){B();L(-3.5,-10,-3.5+w*2.5,0);L(3.5,-10,3.5-w*2.5,0);S(6.4);B();L(-3.5,-10,-3.5+w*2.5,0);L(3.5,-10,3.5-w*2.5,0);S(3.4,o.pants||'#3d5a8a')}
  else{B();RR(-9,-13,18,9,4);FS(o.pants||'#3d5a8a',2)}
  if(o.hs===1){B();RR(-8.6,-39,17.2,17,7);FS(o.hair,2)}
  B();RR(-8,-26,16,17,6);FS(o.shirt||'#4a90e2',2.2);
  const up=o.wave?Math.abs(Math.sin((t||0)*5))*6+6:0;
  B();C(-9.5,-16+w*1.5,2.8);C(9.5,-16-w*1.5-up,2.8);FS(o.skin,1.6);
  B();C(0,-33,7.6);FS(o.skin,2.2);
  if(bk){B();C(0,-33.4,7.4);FS(o.hair,2)}
  else{
    if(o.hs!==3){B();X.moveTo(-7.8,-33);X.arc(0,-33.4,7.8,Math.PI,0);X.quadraticCurveTo(2,-36.5,-1,-34.5);X.quadraticCurveTo(-4,-37,-7.8,-33);X.closePath();FS(o.hair,2)}
    if(o.hs===2){B();C(0,-42.5,4);FS(o.hair,2)}
    B();C(-2.7,-32.4,1.1);C(2.7,-32.4,1.1);F(INK)}
  if(o.hat){B();E(0,-36,10.5,4);FS(o.hat,2);B();X.moveTo(-6,-36);X.quadraticCurveTo(-6,-44,0,-44);X.quadraticCurveTo(6,-44,6,-36);FS(o.hat,2)}
  if(o.lie)X.restore()},
swimmer(o,t){const b=Math.sin((t||0)*2+(o.ph||0))*1.5;B();E(0,4,16,6);S(2,'rgba(255,255,255,.75)');B();C(-11,2+b,2.8);C(11,2-b,2.8);FS(o.skin,1.4);B();C(0,-2+b,7.4);FS(o.skin,2.2);B();X.moveTo(-7.6,-2+b);X.arc(0,-2.4+b,7.6,Math.PI,0);X.closePath();FS(o.hair||'#2b1d16',2);B();C(-2.6,-1+b,1);C(2.6,-1+b,1);F(INK)},
dog(o,t){const w=o.walk?Math.sin((t||0)*10+(o.ph||0)):0,c=o.c||'#c98d52';X.save();if(o.f<0)X.scale(-1,1);SH(0,2,14,4);
  B();for(const [x,k] of [[-9,1],[-4,-1],[6,1],[10,-1]]){L(x,-4,x+w*2*k,2)}S(5);B();for(const [x,k] of [[-9,1],[-4,-1],[6,1],[10,-1]]){L(x,-4,x+w*2*k,2)}S(2.6,c);
  const wag=Math.sin((t||0)*12)*4;B();X.moveTo(-12,-9);X.quadraticCurveTo(-18,-12,-19,-17+wag*.5);S(4.6);B();X.moveTo(-12,-9);X.quadraticCurveTo(-18,-12,-19,-17+wag*.5);S(2.4,c);
  B();E(0,-8,14,7);FS(c,2.2);if(o.sp){B();E(-4,-9,4,3);F(o.sp)}
  B();C(13,-14,7);FS(c,2.2);B();E(10,-14,3,5.5,.3);FS(o.e||shade(c,-.3),1.6);B();C(20,-13,1.8);C(15,-16,1.1);F(INK);X.restore()},
cat(o,t){const c=o.c||'#f2a65a';X.save();if(o.f<0)X.scale(-1,1);SH(0,1,10,3.5);const tw=Math.sin((t||0)*2+(o.ph||0))*3;
  B();X.moveTo(6,-2);X.quadraticCurveTo(16,-2,14+tw,-14);S(4.6);B();X.moveTo(6,-2);X.quadraticCurveTo(16,-2,14+tw,-14);S(2.4,c);
  B();E(0,-6,8,8);FS(c,2.2);B();PL([-6,-18,-6,-26,-1,-21]);PL([6,-18,6,-26,1,-21]);FS(c,1.8);B();C(0,-17,7);FS(c,2.2);
  B();C(-2.5,-17,1.1);C(2.5,-17,1.1);F(INK);if(o.st){B();L(-3,-10,3,-10);S(1.6,shade(c,-.3))}X.restore()},
duck(o,t){const c=o.c||'#ffffff';X.save();if(o.f<0)X.scale(-1,1);if(o.w){B();E(0,6,17,5);S(1.8,'rgba(255,255,255,.7)')}else SH(0,6,12,3);
  B();X.moveTo(-13,-6);X.quadraticCurveTo(-16,2,-6,6);X.quadraticCurveTo(8,9,11,0);X.quadraticCurveTo(6,-8,-13,-6);X.closePath();FS(c,2.2);
  B();X.moveTo(-6,-3);X.quadraticCurveTo(0,2,5,-2);S(1.6,shade(c,-.25));B();C(8,-9,6.4);FS(c,2.2);B();E(15,-8,4.6,2.4);FS(o.b||'#ff9f1c',1.8);B();C(9.5,-10.5,1.2);F(INK);X.restore()},
frog(o){const c=o.c||'#6cc04a';B();E(-9,6,5,3);E(9,6,5,3);FS(c,1.8);B();E(0,0,11,9);FS(c,2.2);B();C(-5,-8,4.2);C(5,-8,4.2);FS('#ffffff',2);B();C(-5,-8,1.8);C(5,-8,1.8);F(INK);B();X.moveTo(-5,2);X.quadraticCurveTo(0,6,5,2);S(1.6);B();C(-7,3,1.8);C(7,3,1.8);F('rgba(255,120,140,.5)')},
bird(o,t){const f=Math.sin((t||0)*9+(o.ph||0))*6;B();X.moveTo(-12,f*.4);X.quadraticCurveTo(-6,-6+f,0,0);X.quadraticCurveTo(6,-6+f,12,f*.4);S(4.4);B();X.moveTo(-12,f*.4);X.quadraticCurveTo(-6,-6+f,0,0);X.quadraticCurveTo(6,-6+f,12,f*.4);S(2.2,o.c||'#ffffff')},
gull(o){X.save();if(o.f<0)X.scale(-1,1);SH(0,3,10,3);B();L(-2,-2,-3,3);L(2,-2,3,3);S(1.6,'#ff9f1c');B();E(0,-7,10,6);FS('#ffffff',2);B();E(-2,-7,7,3.6);FS('#b9c2cf',1.6);B();C(8,-13,4.6);FS('#ffffff',2);B();PL([12,-13,17,-12,12,-11]);FS('#ffc233',1.2);B();C(9,-14,1);F(INK);X.restore()},
butterfly(o,t){const k=.35+.65*Math.abs(Math.sin((t||0)*10+(o.ph||0))),c=o.c||'#ff8fab';X.save();X.scale(k,1);B();E(-6,-4,6,5);E(6,-4,6,5);E(-4,4,4,3.6);E(4,4,4,3.6);FS(c,1.6);X.restore();B();L(0,-6,0,7);S(2.2)},
crab(o,t){const c=o.c||'#e5533d';B();for(let i=0;i<3;i++){L(-7,-1+i*3,-15,3+i*3);L(7,-1+i*3,15,3+i*3)}S(2.4);B();L(-5,-5,-6,-11);L(5,-5,6,-11);S(1.8);
  B();C(-12,-8,4.6);C(12,-8,4.6);FS(c,2);B();E(0,0,11,7.5);FS(c,2.2);B();C(-6,-12,2.2);C(6,-12,2.2);FS('#ffffff',1.4);B();C(-6,-12,1);C(6,-12,1);F(INK)},
/* ---------- little things (most of the find list) ---------- */
balloon(o,t){const c=o.c||'#e94b4b',b=Math.sin((t||0)*1.6+(o.ph||0))*1.5;B();X.moveTo(0,-4+b);X.quadraticCurveTo(4,4,0,16);S(1.6);B();E(0,-17+b,10,12);FS(c,2.2);B();PL([-3,-4+b,3,-4+b,0,-7+b]);FS(c,1.4);B();E(-4,-21+b,2.4,4,.3);F('rgba(255,255,255,.7)')},
bunch(o,t){const cs=o.cs||['#4a90e2','#ffd23f','#5cb85c'];B();for(let i=0;i<cs.length;i++){X.moveTo(0,16);X.lineTo((i-(cs.length-1)/2)*12,-6-(i%2)*6)}S(1.4);
  cs.forEach((c,i)=>{X.save();X.translate((i-(cs.length-1)/2)*12,-(i%2)*6);X.scale(.95,.95);B();E(0,-17,10,12);FS(c,2.2);B();E(-4,-21,2.4,4,.3);F('rgba(255,255,255,.7)');X.restore()})},
pretzel(o){const p=()=>{X.moveTo(-9,9);X.bezierCurveTo(-20,-2,-8,-16,0,-5);X.bezierCurveTo(8,-16,20,-2,9,9);X.moveTo(-9,9);X.lineTo(5,-2);X.moveTo(9,9);X.lineTo(-5,-2)};
  X.lineCap='round';B();p();S(9.4);B();p();S(5.6,'#b8743a');B();C(-10,-4,.9);C(7,-7,.9);C(11,2,.9);C(-4,4,.9);F('#ffffff')},
iceCream(o){const c=o.c||'#f6a5c0';B();PL([-8,-2,8,-2,0,17]);FS('#e3b26b',2.2);B();L(-4,2,3,10);L(4,2,-3,10);S(1.2,'#b9853f');B();BL(0,-7,9.4,6,.08,1,8.6);FS(c,2.2);B();E(-3,-10,2.4,1.6);F('rgba(255,255,255,.75)');B();C(1,-16,2.6);FS('#e94b4b',1.4)},
ball(o){B();C(0,0,11);FS('#ffffff',2.2);B();STAR(4.6,4.6,5);F(INK);B();for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5;L(Math.cos(a)*5,Math.sin(a)*5,Math.cos(a)*10,Math.sin(a)*10)}S(1.4)},
bball(o){B();C(0,0,11);FS(o.c||'#f78c3b',2.2);B();L(-11,0,11,0);L(0,-11,0,11);X.moveTo(-7,-8);X.quadraticCurveTo(-2,0,-7,8);X.moveTo(7,-8);X.quadraticCurveTo(2,0,7,8);S(1.4)},
teddy(o){const c=o.c||'#b77a45';SH(0,13,10,3);B();C(-7,-16,4.2);C(7,-16,4.2);FS(c,2);B();E(0,5,9.5,9.5);FS(c,2.2);B();C(-9,3,3.6);C(9,3,3.6);C(-6,13,3.8);C(6,13,3.8);FS(c,1.8);
  B();C(0,-10,8.4);FS(c,2.2);B();E(0,-7.5,4,3);FS(shade(c,.4),1.4);B();C(-3,-12,1.2);C(3,-12,1.2);C(0,-8.5,1.3);F(INK);if(o.bow){B();PL([0,-2,-5,-5,-5,1]);PL([0,-2,5,-5,5,1]);FS(o.bow,1.2)}},
kite(o,t){const c=o.c||'#ff8a3d',sw=Math.sin((t||0)*2+(o.ph||0));B();X.moveTo(0,18);X.bezierCurveTo(8*sw,26,-8*sw,34,4*sw,44);S(1.4);
  for(let i=1;i<=3;i++){const y=18+i*8,x=(i%2?6:-6)*sw*.6;B();PL([x-4,y-3,x+4,y+3,x+4,y-3,x-4,y+3]);FS(i%2?'#ffd23f':'#4a90e2',1.2)}
  B();PL([0,-18,13,-2,0,18,-13,-2]);FS(c,2.2);B();PL([0,-18,13,-2,0,-2]);F(shade(c,.25));B();L(0,-18,0,18);L(-13,-2,13,-2);S(1.4)},
crabItem(o,t){SP.crab(o,t)},
starfish(o){B();STAR(14,6.4,5);X.lineJoin='round';FS(o.c||'#f39a3d',2.2);B();for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5;C(Math.cos(a)*7,Math.sin(a)*7,1);}C(0,0,1.2);F(shade(o.c||'#f39a3d',.45))},
shell(o){const c=o.c||'#f7c9b4';B();X.moveTo(-3,9);X.lineTo(-12,-2);X.quadraticCurveTo(0,-17,12,-2);X.lineTo(3,9);X.closePath();FS(c,2.2);B();for(let i=-2;i<=2;i++)L(0,8,i*5,-9+Math.abs(i)*2.4);S(1.2,shade(c,-.3));B();RR(-4,7,8,4,2);FS(c,1.6)},
beachball(o){const cs=['#e94b4b','#ffffff','#4a90e2','#ffffff','#ffd23f','#ffffff'];for(let i=0;i<6;i++){B();X.moveTo(0,0);X.arc(0,0,12,i*TAU/6,(i+1)*TAU/6);X.closePath();F(cs[i])}B();C(0,0,12);S(2.2);B();C(0,0,3);FS('#ffffff',1.4)},
plainball(o){B();C(0,0,12);FS(o.c||'#5cb85c',2.2);B();E(-4,-4,3,2,.6);F('rgba(255,255,255,.7)')},
bucket(o){const c=o.c||'#e94b4b';B();X.moveTo(-8,-12);X.quadraticCurveTo(0,-24,8,-12);S(1.8);B();PL([-10,-8,10,-8,7,11,-7,11]);FS(c,2.2);B();E(0,-8,10,3.2);FS(shade(c,-.25),2);B();L(-8,2,8,2);S(1.2,shade(c,.4))},
spade(o){B();L(0,-14,0,4);S(5.4);B();L(0,-14,0,4);S(2.8,o.c||'#ffd23f');B();X.moveTo(-6,3);X.lineTo(6,3);X.quadraticCurveTo(6,13,0,16);X.quadraticCurveTo(-6,13,-6,3);FS(o.c||'#ffd23f',2)},
sunglasses(o){const c=o.c||'#ff5d8f';B();L(-3,-1,3,-1);S(2.6);B();L(-13,-3,-16,-6);L(13,-3,16,-6);S(2.6);B();RR(-14,-6,11,10,4);RR(3,-6,11,10,4);FS(c,2.2);B();RR(-12,-4,7,6,3);RR(5,-4,7,6,3);F('#2e2b3a');B();L(-11,-3,-8,-3);L(6,-3,9,-3);S(1.2,'rgba(255,255,255,.8)')},
flipflops(o){const c=o.c||'#2ec4b6';for(const x of [-6,6]){B();E(x,1,5.4,11);FS(c,2);B();X.moveTo(x-4.5,-1);X.lineTo(x,-7);X.lineTo(x+4.5,-1);S(3.6);B();X.moveTo(x-4.5,-1);X.lineTo(x,-7);X.lineTo(x+4.5,-1);S(2,'#ffffff')}},
bike(o){const c=o.c||'#ffd23f';SH(0,13,18,3);B();C(-11,6,7);C(11,6,7);S(2.6);B();C(-11,6,1.6);C(11,6,1.6);F(INK);B();X.moveTo(-11,6);X.lineTo(-2,6);X.lineTo(8,-5);X.lineTo(-5,-5);X.closePath();X.moveTo(-5,-5);X.lineTo(-7,-9);X.moveTo(8,-5);X.lineTo(11,6);X.moveTo(8,-5);X.lineTo(7,-11);S(5);B();X.moveTo(-11,6);X.lineTo(-2,6);X.lineTo(8,-5);X.lineTo(-5,-5);X.closePath();X.moveTo(-5,-5);X.lineTo(-7,-9);X.moveTo(8,-5);X.lineTo(11,6);X.moveTo(8,-5);X.lineTo(7,-11);S(2.6,c);
  B();RR(-11,-12,8,3.4,1.6);FS(INK,1);B();L(4,-12,10,-11);S(2.6)},
surfboard(o){const c=o.c||'#4cc9f0';SH(3,4,9,30);B();E(0,0,9,30);FS(c,2.2);B();L(0,-28,0,28);S(3,'#ffffff');B();PL([-3,20,3,20,0,28]);F(INK)},
umbrella(o){const r=o.r||36,c=o.c||'#e94b4b';SH(12,14,r,r*.85);for(let i=0;i<8;i++){B();X.moveTo(0,0);X.arc(0,0,r,i*TAU/8,(i+1)*TAU/8);X.closePath();F(i%2?'#ffffff':c)}B();for(let i=0;i<8;i++){const a=i*TAU/8;L(0,0,Math.cos(a)*r,Math.sin(a)*r)}S(1.2,shade(c,-.3));B();C(0,0,r);S(2.4);B();C(0,0,4);FS(c,1.6)},
towel(o){const c=o.c||'#4a90e2',w=o.w||34,h=o.h||62;B();RR(-w/2,-h/2,w,h,4);FS(c,2.2);X.save();B();RR(-w/2,-h/2,w,h,4);X.clip();X.fillStyle='rgba(255,255,255,.8)';for(let y=-h/2+8;y<h/2;y+=16)X.fillRect(-w/2,y,w,5);X.restore()},
sandcastle(o){const c='#e8c48a';SH(3,12,26,6);B();RR(-24,-4,48,16,3);FS(c,2.2);for(const x of [-18,0,18]){B();X.moveTo(x-7,-4);X.lineTo(x-7,-16);X.lineTo(x-4,-16);X.lineTo(x-4,-19);X.lineTo(x-1,-19);X.lineTo(x-1,-16);X.lineTo(x+1,-16);X.lineTo(x+1,-19);X.lineTo(x+4,-19);X.lineTo(x+4,-16);X.lineTo(x+7,-16);X.lineTo(x+7,-4);X.closePath();FS(c,2)}
  B();L(0,-19,0,-30);S(1.6);B();PL([0,-30,9,-27,0,-24]);FS(o.c||'#e94b4b',1.4);B();RR(-4,2,8,10,4);F('#b98d56')},
boat(o){const c=o.c||'#ef476f';B();E(0,0,13,30);S(2,'rgba(255,255,255,.6)');B();X.moveTo(0,-26);X.quadraticCurveTo(13,-8,10,20);X.lineTo(-10,20);X.quadraticCurveTo(-13,-8,0,-26);X.closePath();FS(c,2.4);
  B();X.moveTo(0,-20);X.quadraticCurveTo(8,-6,6,16);X.lineTo(-6,16);X.quadraticCurveTo(-8,-6,0,-20);X.closePath();FS('#f5deb3',1.8);B();RR(-7,-4,14,4,1.5);RR(-7,6,14,4,1.5);FS('#c98d52',1.4)},
rockBig(o){const r=o.r||50,c=o.c||'#9e98ab';SH(8,10,r,r*.6);B();BL(0,0,r,5,.14,o.p||0,r*.72);FS(c,2.6);B();BL(-r*.15,-r*.2,r*.6,4,.1,(o.p||0)+1,r*.38);F(shade(c,.2));B();BL(r*.3,-r*.1,r*.2,3,.1,2,r*.14);F(shade(c,.35))},
seaweed(o,t){const sw=Math.sin((t||0)*1.5+(o.p||0))*3;B();for(let i=-1;i<=1;i++){X.moveTo(i*5,4);X.bezierCurveTo(i*5-6,-4,i*5+6+sw,-10,i*5+sw,-20)}S(4.4);B();for(let i=-1;i<=1;i++){X.moveTo(i*5,4);X.bezierCurveTo(i*5-6,-4,i*5+6+sw,-10,i*5+sw,-20)}S(2.4,'#3f9b6b')},
/* ---------- fair and party ---------- */
stall(o){const w=o.w||96,h=o.h||64,c=o.c||'#e94b4b';SH(6,8,w*.55,h*.55);B();RR(-w/2,-h/2,w,h,4);F('#ffffff');X.save();B();RR(-w/2,-h/2,w,h,4);X.clip();X.fillStyle=c;for(let x=-w/2;x<w/2;x+=24)X.fillRect(x,-h/2,12,h);X.restore();
  B();RR(-w/2,-h/2,w,h,4);S(2.6);B();X.moveTo(-w/2,h/2);for(let x=-w/2;x<w/2;x+=12){X.arc(x+6,h/2,6,Math.PI,0,true)}F(c);B();X.moveTo(-w/2,h/2);for(let x=-w/2;x<w/2;x+=12){X.arc(x+6,h/2,6,Math.PI,0,true)}S(2.2);
  if(o.label){X.font="800 15px 'Baloo 2',Nunito,sans-serif";X.textAlign='center';X.textBaseline='middle';B();RR(-w*.34,-11,w*.68,22,8);FS('#ffffff',2);X.fillStyle=INK;X.fillText(o.label,0,1)}},
cart(o){SH(4,10,32,10);B();C(-18,10,6);C(18,10,6);FS('#5b6b84',2);B();RR(-28,-14,56,24,5);FS(o.c||'#7ad7f0',2.4);B();L(-26,-2,26,-2);S(2,'#ffffff');SP.umbrella({r:24,c:o.c2||'#ff8fab'})},
carousel(o,t){const r=o.r||84,c=o.c||'#ff5d8f',a=(t||0)*.35;SH(8,10,r,r*.85);B();C(0,0,r+8);FS('#ffe8a3',2.6);X.save();X.rotate(a);
  for(let i=0;i<12;i++){B();X.moveTo(0,0);X.arc(0,0,r,i*TAU/12,(i+1)*TAU/12);X.closePath();F(i%2?'#ffffff':c)}B();for(let i=0;i<12;i++){const k=i*TAU/12;L(0,0,Math.cos(k)*r,Math.sin(k)*r)}S(1.4,shade(c,-.3));
  for(let i=0;i<12;i++){const k=(i+.5)*TAU/12;B();C(Math.cos(k)*(r+3),Math.sin(k)*(r+3),4);FS('#ffd23f',1.6)}X.restore();B();C(0,0,r);S(2.6);B();C(0,0,10);FS('#ffd23f',2);B();L(0,0,0,-26);S(2);B();PL([0,-26,12,-22,0,-18]);FS('#4a90e2',1.4)},
ferris(o,t){const r=o.r||130,a=(t||0)*.12,cs=['#e94b4b','#4a90e2','#ffd23f','#5cb85c','#9b6dd6','#ff8fab','#2ec4b6','#f78c3b'];SH(0,r+18,r*.7,14);
  B();L(0,0,-r*.55,r+16);L(0,0,r*.55,r+16);S(8);B();L(0,0,-r*.55,r+16);L(0,0,r*.55,r+16);S(5,'#8d99ae');
  B();C(0,0,r);S(6);B();C(0,0,r);S(3.4,'#ef476f');B();C(0,0,r*.84);S(1.6);
  B();for(let i=0;i<8;i++){const k=a+i*TAU/8;L(0,0,Math.cos(k)*r,Math.sin(k)*r)}S(1.8);
  for(let i=0;i<8;i++){const k=a+i*TAU/8,x=Math.cos(k)*r,y=Math.sin(k)*r;B();L(x,y,x,y+8);S(1.6);B();RR(x-12,y+6,24,18,6);FS(cs[i],2.2);B();RR(x-8,y+9,16,7,3);F('#e8f8ff')}
  B();C(0,0,10);FS('#ffd23f',2.2)},
arch(o){const w=o.w||300,c=o.c||'#ef476f';SH(0,6,w*.55,10);for(const x of [-w/2,w/2]){B();RR(x-14,-90,28,92,6);FS(c,2.6);B();C(x,-96,12);FS('#ffd23f',2.2)}
  B();X.moveTo(-w/2,-80);X.quadraticCurveTo(0,-150,w/2,-80);X.lineTo(w/2,-56);X.quadraticCurveTo(0,-126,-w/2,-56);X.closePath();FS('#ffffff',2.6);
  X.font="800 22px 'Baloo 2',Nunito,sans-serif";X.textAlign='center';X.textBaseline='middle';X.fillStyle=c;X.fillText(o.label||'FUN FAIR',0,-90)},
bunting(o,t){const dx=o.dx||200,dy=o.dy||0,n=Math.max(3,Math.round(Math.hypot(dx,dy)/22)),sag=o.sag??18,cs=o.cs||['#e94b4b','#ffd23f','#4a90e2','#5cb85c','#ff8fab'];
  const pt=k=>[dx*k,dy*k+Math.sin(k*Math.PI)*sag];B();for(let i=0;i<=20;i++){const p=pt(i/20);i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1])}S(1.6);
  for(let i=1;i<n;i++){const p=pt(i/n);B();PL([p[0]-7,p[1],p[0]+7,p[1],p[0],p[1]+14]);FS(cs[i%cs.length],1.4)}},
table(o){const r=o.r||26;SH(4,6,r,r*.8);B();C(0,0,r);FS(o.c||'#ffffff',2.4);B();C(0,0,r-5);S(1.2,'#e0d6ea');if(o.pl!==0){B();C(-r*.4,-r*.3,6);C(r*.4,r*.2,6);FS('#f4f4f4',1.6)}},
chair(o){B();RR(-8,-8,16,16,4);FS(o.c||'#ffd23f',2);B();RR(-8,-12,16,5,2);FS(shade(o.c||'#ffd23f',-.2),1.6)},
longTable(o){const w=o.w||220,h=o.h||56;SH(6,8,w*.52,h*.6);B();RR(-w/2,-h/2,w,h,6);FS(o.c||'#ffffff',2.6);B();X.moveTo(-w/2,h/2-8);for(let x=-w/2;x<w/2;x+=20)X.quadraticCurveTo(x+10,h/2+4,x+20,h/2-8);S(2,'#ff8fab')},
bouncy(o,t){const w=o.w||160,h=o.h||130,c=o.c||'#4a90e2',b=Math.sin((t||0)*4)*1.5;SH(8,10,w*.55,h*.5);B();RR(-w/2,-h/2,w,h,14);FS(c,2.6);B();RR(-w/2+16,-h/2+16,w-32,h-32,10+b);FS('#ffd23f',2.2);
  for(const [x,y] of [[-w/2,-h/2],[w/2,-h/2],[-w/2,h/2],[w/2,h/2]]){B();C(x,y,16);FS('#e94b4b',2.2);B();C(x,y,7);F('#ffffff')}},
dance(o,t){const w=o.w||180,h=o.h||140;B();RR(-w/2,-h/2,w,h,6);FS('#ffffff',2.6);const cs=['#ff8fab','#ffd23f','#7ad7f0','#b388ff'],k=Math.floor((t||0)*2);X.save();B();RR(-w/2,-h/2,w,h,6);X.clip();
  for(let i=0;i<w/30;i++)for(let j=0;j<h/30;j++){X.fillStyle=cs[(i+j+k)%4];X.globalAlpha=.75;X.fillRect(-w/2+i*30+2,-h/2+j*30+2,26,26)}X.restore();X.globalAlpha=1},
trough(o){const w=o.w||200,h=o.h||70;SH(6,8,w*.52,h*.6);B();RR(-w/2,-h/2,w,h,h/2);FS('#ffd23f',2.6);B();RR(-w/2+10,-h/2+10,w-20,h-20,(h-20)/2);FS('#7cc8e8',2)},
popcorn(o){B();for(const [x,y] of [[-6,-12],[0,-15],[6,-12],[-3,-17],[4,-18],[-8,-8],[8,-8]])C(x,y,4.2);FS('#fff6d8',1.6);B();PL([-10,-9,10,-9,7,12,-7,12]);F('#ffffff');X.save();B();PL([-10,-9,10,-9,7,12,-7,12]);X.clip();X.fillStyle=o.c||'#e94b4b';for(let x=-10;x<10;x+=6)X.fillRect(x,-9,3,22);X.restore();B();PL([-10,-9,10,-9,7,12,-7,12]);S(2.2)},
hotdog(o){B();E(0,0,15,7.4);FS('#e3a857',2.2);B();RR(-16,-3.6,32,7.2,3.6);FS('#c4553a',2);B();X.moveTo(-11,0);for(let i=0;i<6;i++)X.lineTo(-11+i*4.4+2.2,i%2?-2:2);S(1.8,'#ffd23f')},
floss(o){B();L(0,-2,0,14);S(4.4);B();L(0,-2,0,14);S(2.2,'#f5deb3');B();BL(0,-10,11,7,.12,.5,10);FS(o.c||'#ff9ec4',2.2);B();BL(-3,-13,4,4,.1,1);F('rgba(255,255,255,.6)')},
lollipop(o){const c=o.c||'#ff5d8f';B();L(0,0,0,15);S(4.4);B();L(0,0,0,15);S(2.2,'#ffffff');B();C(0,-7,9);FS('#ffffff',2.2);B();for(let i=0;i<30;i++){const a=i*.5,r=i*.28;i?X.lineTo(Math.cos(a)*r,-7+Math.sin(a)*r):X.moveTo(0,-7)}S(3,c)},
ticket(o){const c=o.c||'#ffb703';B();X.moveTo(-14,-8);X.lineTo(14,-8);X.lineTo(14,-3);X.arc(14,0,3,-Math.PI/2,Math.PI/2,true);X.lineTo(14,8);X.lineTo(-14,8);X.lineTo(-14,3);X.arc(-14,0,3,Math.PI/2,-Math.PI/2,true);X.closePath();FS(c,2.2);
  X.setLineDash([2,2.5]);B();L(6,-7,6,7);S(1.2);X.setLineDash([]);B();STAR(4,1.8);X.save();X.translate(-3,0);X.restore();B();X.save();X.translate(-4,0);STAR(4.4,2);F('#ffffff');X.restore()},
rduck(o,t){SP.duck(Object.assign({c:'#ffd23f',b:'#ff7b00'},o),t)},
present(o){const c=o.c||'#9b6dd6',r=o.c2||'#ffd23f';SH(0,11,12,3);B();RR(-11,-7,22,18,2);FS(c,2.2);B();RR(-12,-10,24,6,2);FS(shade(c,.15),2);B();RR(-2.4,-10,4.8,21,1);F(r);B();E(-5,-13,5,3,-.4);E(5,-13,5,3,.4);FS(r,1.8);B();C(0,-12,2);FS(r,1.4)},
cupcake(o){const c=o.c||'#ff9ec4';B();PL([-9,0,9,0,6.5,12,-6.5,12]);FS(o.w||'#7ad7f0',2.2);B();L(-4,1,-3,11);L(0,1,0,11);L(4,1,3,11);S(1.2,'rgba(0,0,0,.25)');B();BL(0,-3,10,6,.1,0,6);FS(c,2.2);B();X.moveTo(-6,-6);X.quadraticCurveTo(0,-14,6,-6);S(1.6,shade(c,-.15));
  if(o.ch!==0){B();C(0,-11,3);FS('#e94b4b',1.6);B();X.moveTo(0,-14);X.quadraticCurveTo(2,-18,4,-18);S(1.2)}
  B();C(-4,-3,.8);C(4,-5,.8);C(1,-1,.8);F('#ffffff')},
partyhat(o){const c=o.c||'#4cc9f0';B();PL([0,-20,11,8,-11,8]);FS(c,2.2);X.save();B();PL([0,-20,11,8,-11,8]);X.clip();X.fillStyle=o.c2||'#ffd23f';for(let y=-14;y<10;y+=9){X.beginPath();X.moveTo(-14,y);X.lineTo(14,y-5);X.lineTo(14,y-1);X.lineTo(-14,y+4);X.fill()}X.restore();B();PL([0,-20,11,8,-11,8]);S(2.2);
  B();E(0,8,12,3);FS(shade(c,-.15),1.8);B();C(0,-21,4);FS(o.c3||'#ff5d8f',1.8)},
cake(o,t){SH(0,14,34,6);B();E(0,12,32,7);FS('#e8e3f0',2.2);B();RR(-26,-8,52,20,5);FS('#ff9ec4',2.4);B();X.moveTo(-26,-2);for(let x=-26;x<26;x+=8)X.quadraticCurveTo(x+4,6,x+8,-2);X.lineTo(26,-8);X.lineTo(-26,-8);X.closePath();F('#ffffff');
  B();RR(-17,-24,34,17,5);FS('#ffffff',2.4);B();for(const x of [-12,-4,4,12]){C(x,-15,1.6)}F('#ff5d8f');
  for(const x of [-9,0,9]){B();RR(x-1.8,-35,3.6,11,1.2);FS('#7ad7f0',1.4);const f=Math.sin((t||0)*14+x)*.8;B();X.moveTo(x,-36);X.quadraticCurveTo(x+4+f,-41,x,-45);X.quadraticCurveTo(x-4+f,-41,x,-36);FS('#ffb703',1.2)}},
star(o,t){const k=1+Math.sin((t||0)*4+(o.ph||0))*.08;X.save();X.scale(k,k);B();STAR(12,5.6);X.lineJoin='round';FS('#ffd23f',2.2);B();X.save();X.scale(.5,.5);STAR(12,5.6);X.restore();F('#fff3a8');X.restore();
  const s=Math.max(0,Math.sin((t||0)*2.3+(o.ph||0)));if(s>.6){B();const r=(s-.6)*16;L(10-r,-12,10+r,-12);L(10,-12-r,10,-12+r);S(1.6,'#ffffff')}},
banner(o){const w=o.w||420,c=o.c||'#ff5d8f';B();X.moveTo(-w/2,-22);X.quadraticCurveTo(0,-6,w/2,-22);X.lineTo(w/2,22);X.quadraticCurveTo(0,38,-w/2,22);X.closePath();FS(c,2.6);
  for(const s of [-1,1]){B();PL([s*w/2,-14,s*(w/2+26),-2,s*(w/2+16),8,s*(w/2+26),22,s*w/2,22]);FS(shade(c,-.2),2.2)}
  X.font="800 28px 'Baloo 2',Nunito,sans-serif";X.textAlign='center';X.textBaseline='middle';X.lineWidth=5;X.strokeStyle=INK;X.strokeText(o.label||'',0,8);X.fillStyle='#ffffff';X.fillText(o.label||'',0,8)},
house(o){const w=o.w||140,h=o.h||100,c=o.c||'#e76f51';SH(8,10,w*.55,h*.55);B();RR(-w/2,-h/2,w,h,4);FS(c,2.6);B();L(-w/2,0,w/2,0);S(2,shade(c,-.3));
  B();for(let y=-h/2+12;y<h/2;y+=12){L(-w/2+2,y,w/2-2,y)}S(1,shade(c,-.18));if(o.ch){B();RR(w*.18,-h*.4,16,20,2);FS('#b5838d',2)}},
};
/* ---------- zoo, market and snowy village things ---------- */
Object.assign(SP,{
apple(o){const c=o.c||'#e94b4b';SH(0,9,10,3);B();X.moveTo(0,-6);X.bezierCurveTo(10,-14,16,2,8,9);X.quadraticCurveTo(0,13,-8,9);X.bezierCurveTo(-16,2,-10,-14,0,-6);FS(c,2.2);B();E(-4,-2,3,4,-.4);F('rgba(255,255,255,.45)');
  B();L(0,-6,2,-13);S(2.4,'#6b4426');B();E(6,-12,5,2.6,-.5);FS('#5cb85c',1.6)},
carrot(o){SH(0,8,12,3);B();X.moveTo(-14,-4);X.quadraticCurveTo(0,-8,15,0);X.quadraticCurveTo(0,8,-14,4);X.closePath();FS(o.c||'#ff8a3d',2.2);B();L(-6,-3,-4,1);L(2,-4,4,0);S(1.4,'#c9602a');
  B();X.moveTo(-14,0);X.lineTo(-22,-7);X.moveTo(-14,0);X.lineTo(-23,0);X.moveTo(-14,0);X.lineTo(-22,7);S(4.4);B();X.moveTo(-14,0);X.lineTo(-22,-7);X.moveTo(-14,0);X.lineTo(-23,0);X.moveTo(-14,0);X.lineTo(-22,7);S(2.4,'#5cb85c')},
pumpkin(o){const c=o.c||'#f78c3b';SH(0,10,16,4);B();E(-7,0,8,11);E(7,0,8,11);E(0,0,9,12);FS(c,2.2);B();L(0,-10,0,10);S(1.4,shade(c,-.25));B();RR(-2,-16,4,7,2);FS('#6b4426',1.6)},
mitten(o){const c=o.c||'#e94b4b';SH(0,12,10,3);B();RR(-8,-12,16,22,7);FS(c,2.2);B();E(-9,-2,4.5,6,-.5);FS(c,2);B();RR(-9,6,18,7,3);FS('#ffffff',2);B();for(let i=-1;i<=1;i++)C(i*4,-3,1.4);F('#ffffff')},
candycane(o){SH(0,13,8,3);X.lineCap='round';B();X.moveTo(3,13);X.lineTo(3,-6);X.arc(-3,-6,6,0,Math.PI,true);S(7.4);B();X.moveTo(3,13);X.lineTo(3,-6);X.arc(-3,-6,6,0,Math.PI,true);S(4.6,'#ffffff');
  X.setLineDash([3,4]);B();X.moveTo(3,13);X.lineTo(3,-6);X.arc(-3,-6,6,0,Math.PI,true);S(4.6,o.c||'#e94b4b');X.setLineDash([])},
beanie(o){const c=o.c||'#4a90e2';SH(0,8,13,3);B();X.moveTo(-13,6);X.quadraticCurveTo(-13,-12,0,-12);X.quadraticCurveTo(13,-12,13,6);X.closePath();FS(c,2.2);B();RR(-14,2,28,7,3);FS(shade(c,.3),2);B();C(0,-14,4.5);FS('#ffffff',1.8)},
penguin(o,t){const wd=o.walk?Math.sin((t||0)*8+(o.ph||0))*.12:0;X.save();if(o.f<0)X.scale(-1,1);X.rotate(wd);SH(0,13,9,3);B();E(-5,12,4,2);E(5,12,4,2);FS('#ffb627',1.4);
  B();E(0,0,10,14);FS('#2f3542',2.2);B();E(1,3,6.5,10);F('#ffffff');B();E(-9,2,3,8,.3);FS('#2f3542',1.6);B();C(2,-7,1.6);C(6,-7,1.6);F(INK);B();PL([4,-4,12,-3,4,-1]);FS('#ffb627',1.2);X.restore()},
elephant(o,t){const c=o.c||'#a9a9b8',sw=Math.sin((t||0)*1.5+(o.ph||0))*4;X.save();if(o.f<0)X.scale(-1,1);SH(0,20,36,7);
  B();for(const x of [-20,-8,10,22])RR(x-5,4,10,18,4);FS(shade(c,-.1),2.2);B();E(0,-2,30,20);FS(c,2.4);B();X.moveTo(-30,-6);X.quadraticCurveTo(-38,0,-34,8);S(2.4);
  B();C(30,-12,14);FS(c,2.4);B();E(24,-10,8,12,.2);FS(shade(c,-.15),2);B();X.moveTo(40,-8);X.quadraticCurveTo(48,4+sw,42,16+sw);S(8.4);B();X.moveTo(40,-8);X.quadraticCurveTo(48,4+sw,42,16+sw);S(5.6,c);B();C(34,-16,2);F(INK);X.restore()},
giraffe(o,t){const c=o.c||'#f2c14e',sw=Math.sin((t||0)*1.2+(o.ph||0))*.06;X.save();if(o.f<0)X.scale(-1,1);SH(0,22,22,5);B();for(const x of [-14,-6,8,16])RR(x-3,2,6,22,3);FS(c,2);
  B();E(0,-2,22,12);FS(c,2.4);X.save();X.translate(14,-8);X.rotate(-.25+sw);B();RR(-5,-46,10,48,4);FS(c,2.2);B();E(4,-50,12,7);FS(c,2.2);B();L(-2,-56,-3,-62);L(4,-56,4,-62);S(2.4);B();C(7,-52,1.6);F(INK);
  B();for(const [x,y] of [[0,-30],[0,-16],[0,-40]])C(x,y,2.6);F('#b5762a');X.restore();B();for(const [x,y] of [[-10,-4],[0,0],[10,-6],[-2,-8],[-16,2]])C(x,y,3.4);F('#b5762a');X.restore()},
lion(o,t){X.save();if(o.f<0)X.scale(-1,1);SH(0,12,22,5);B();for(const x of [-12,-4,8,14])RR(x-3,0,6,12,3);FS('#e0a24a',2);B();E(0,-2,20,10);FS('#e8b25a',2.2);
  B();BL(18,-10,14,10,.12,(o.ph||0));FS('#a8602a',2.2);B();C(18,-10,9);FS('#e8b25a',2);B();C(15,-12,1.5);C(21,-12,1.5);F(INK);B();E(18,-6,2.6,1.8);F(INK);
  const tw=Math.sin((t||0)*2)*4;B();X.moveTo(-20,-4);X.quadraticCurveTo(-30,-6,-30,-14+tw);S(2.6);B();C(-30,-14+tw,3);F('#a8602a');X.restore()},
zebra(o,t){X.save();if(o.f<0)X.scale(-1,1);SH(0,16,22,5);B();for(const x of [-14,-6,8,14])RR(x-3,2,6,16,3);FS('#ffffff',2);B();E(0,-2,20,11);FS('#ffffff',2.4);
  B();for(let x=-14;x<=12;x+=6){X.moveTo(x,-12);X.quadraticCurveTo(x+3,-2,x,8)}S(2.4);B();X.save();X.translate(18,-10);X.rotate(-.5);RR(-5,-18,10,22,5);X.restore();FS('#ffffff',2.2);B();C(24,-22,1.4);F(INK);X.restore()},
enclosure(o){const w=o.w||300,h=o.h||200;B();RR(-w/2,-h/2,w,h,22);FS(o.c||'#d9c48a',2.6);X.setLineDash([2,10]);B();RR(-w/2-6,-h/2-6,w+12,h+12,26);S(4.4,'#8a5a3c');X.setLineDash([])},
crate(o){const c=o.c||'#e94b4b';SH(4,8,22,8);B();RR(-20,-14,40,28,3);FS('#c98d52',2.2);B();L(-20,0,20,0);S(1.4,'#8a5a3c');B();for(let i=0;i<6;i++)C(-13+(i%3)*13,-8+((i/3)|0)*9,5.4);FS(c,1.6)},
hay(o){SH(4,8,22,7);B();RR(-20,-12,40,24,6);FS('#e8c06a',2.2);B();for(let x=-14;x<=14;x+=7){L(x,-10,x+2,10)}S(1.2,'#c99a3a');B();L(-20,-4,20,-4);L(-20,4,20,4);S(1.6,'#b5862f')},
tractor(o){const c=o.c||'#e94b4b';X.save();if(o.f<0)X.scale(-1,1);SH(0,16,34,6);B();RR(-28,-12,40,20,4);FS(c,2.2);B();RR(-8,-30,22,22,3);FS(c,2.2);B();RR(-4,-26,14,12,2);FS('#bfe3ff',1.6);B();L(-22,-12,-22,-24);S(4);
  B();C(-18,10,12);FS('#3b3346',2);B();C(-18,10,5);F('#cccccc');B();C(16,13,8);FS('#3b3346',2);B();C(16,13,3);F('#cccccc');X.restore()},
snowman(o){SH(4,18,18,5);B();C(0,8,15);FS('#ffffff',2.4);B();C(0,-12,10);FS('#ffffff',2.4);B();PL([0,-12,12,-10,0,-8]);FS('#ff8a3d',1.2);B();C(-4,-15,1.6);C(3,-15,1.6);F(INK);
  B();RR(-9,-26,18,5,2);RR(-6,-36,12,11,2);FS('#3b3346',1.6);B();RR(-11,-4,22,4,2);FS(o.c||'#e94b4b',1.4);B();C(0,4,1.6);C(0,10,1.6);F(INK)},
house(o){const w=o.w||110,h=o.h||80,c=o.c||'#e8d7b8',r=o.r2||'#b5462d';SH(8,h*.5,w*.55,10);B();RR(-w/2,-h/2,w,h,4);FS(c,2.6);
  B();PL([-w/2-8,-h/2+4,0,-h/2-h*.55,w/2+8,-h/2+4]);FS(r,2.6);if(o.snow){B();PL([-w/2-8,-h/2+4,0,-h/2-h*.55,w/2+8,-h/2+4,w/2-4,-h/2+10,0,-h/2-h*.38,-w/2+4,-h/2+10]);FS('#ffffff',2)}
  B();RR(-12,h/2-34,24,34,3);FS('#7a4b2a',2);for(const x of [-w/2+12,w/2-34]){B();RR(x,-h/2+16,22,20,3);FS(o.lit?'#ffd86b':'#bfe3ff',2)}
  if(o.wreath){B();C(0,h/2-42,7);S(4,'#2f8a5b')}},
xtree(o){const r=o.r||40;SH(6,r*.6,r*.6,8);for(let k=0;k<3;k++){const rr=r*(1-k*.28);B();PL([-rr,r*.3-k*r*.42,0,-rr*.9-k*r*.42,rr,r*.3-k*r*.42]);FS(shade('#2f8a5b',k*.1),2.2)}
  B();for(let i=0;i<10;i++)C(Math.sin(i*2.3)*r*.5,-r*.5+((i*37)%10)/10*r*.9,3.2);F('#ffd23f');B();X.save();X.translate(0,-r*1.32);STAR(7,3);X.restore();FS('#ffd23f',1.6)},
rink(o){const w=o.w||400,h=o.h||220;B();RR(-w/2,-h/2,w,h,h/2);FS('#dff3ff',3);B();RR(-w/2+12,-h/2+12,w-24,h-24,h/2-12);S(2,'rgba(120,180,220,.5)');
  B();for(let i=0;i<12;i++){const x=-w/2+30+((i*97)%(w-60)),y=-h/2+20+((i*53)%(h-40));X.moveTo(x,y);X.quadraticCurveTo(x+20,y-6,x+40,y+4)}S(1.6,'rgba(255,255,255,.9)')},
skater(o,t){SP.person(Object.assign({},o,{walk:1}),t)},
sled(o){const c=o.c||'#e94b4b';X.save();X.rotate(o.a||0);SH(0,8,20,4);B();RR(-18,-8,36,14,4);FS(c,2.2);B();X.moveTo(-20,8);X.lineTo(18,8);X.quadraticCurveTo(24,8,24,2);S(2.6,'#8a5a3c');X.restore()},
});
window.ART={use:c=>{X=c},SP,INK,shade,roads,smooth,B,F,S,FS,C,E,L,RR,BL,PL,STAR,SH,TAU};
})();
