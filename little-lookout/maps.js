/* Little Lookout maps. Each map is built the same way every time from its seed,
   so saved finds (by item number) always line up. Maps are split into areas
   (bands from top to bottom) that open one after another. */
(function(){
const {SP,TAU}=ART;
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(R,a)=>a[R()*a.length|0];

/* Things to find. r = how big the tap target is, hy = where its middle is (up/down). */
const TYPES={
 rballoon:{n:'Red balloon',sp:'balloon',o:{c:'#e94b4b'},r:15,hy:-12},
 pretzel:{n:'Pretzel',sp:'pretzel',r:13,rot:1},
 icecream:{n:'Ice cream',sp:'iceCream',o:{c:'#f6a5c0'},r:14,hy:1},
 duckling:{n:'Duckling',sp:'duck',o:{c:'#ffd84a',w:1},s:.7,r:12,hy:-3},
 ball:{n:'Soccer ball',sp:'ball',r:12,rot:1},
 teddy:{n:'Teddy',sp:'teddy',r:15,hy:-1},
 frog:{n:'Frog',sp:'frog',r:13},
 mushroom:{n:'Red mushroom',sp:'mushroom',r:13,hy:-4},
 kite:{n:'Orange kite',sp:'kite',o:{c:'#ff8a3d'},s:1.3,r:16,hy:2},
 icecream2:{n:'Ice cream',sp:'iceCream',o:{c:'#9be7c4'},r:14,hy:1},
 sunnies:{n:'Sunnies',sp:'sunglasses',o:{c:'#ff5d8f'},r:14,rot:1},
 bike:{n:'Yellow bike',sp:'bike',o:{c:'#ffd23f'},r:17},
 beachball:{n:'Beach ball',sp:'beachball',r:13,rot:1},
 bucket:{n:'Red bucket',sp:'bucket',o:{c:'#e94b4b'},r:13,hy:-1},
 thongs:{n:'Thongs',sp:'flipflops',o:{c:'#2ec4b6'},r:13,rot:1},
 shell:{n:'Shell',sp:'shell',r:12,rot:1},
 crab:{n:'Crab',sp:'crab',r:15,hy:-2},
 starfish:{n:'Starfish',sp:'starfish',r:13,rot:1},
 bballoon:{n:'Blue balloon',sp:'balloon',o:{c:'#3a86ff'},r:15,hy:-12},
 lolly:{n:'Lollipop',sp:'lollipop',o:{c:'#ff5d8f'},r:13,hy:-3},
 ticket:{n:'Ticket',sp:'ticket',r:14,rot:1},
 pteddy:{n:'Pink teddy',sp:'teddy',o:{c:'#ff9ec4',bow:'#9b6dd6'},r:15,hy:-1},
 rduck:{n:'Rubber duck',sp:'rduck',o:{w:1},s:.85,r:13,hy:-3},
 popcorn:{n:'Popcorn',sp:'popcorn',r:14,hy:-3},
 hotdog:{n:'Hot dog',sp:'hotdog',r:15,rot:1},
 floss:{n:'Fairy floss',sp:'floss',r:14,hy:-3},
 present:{n:'Purple present',sp:'present',o:{c:'#9b6dd6',c2:'#ffd23f'},r:14,hy:-1},
 cupcake:{n:'Cupcake',sp:'cupcake',o:{c:'#ff9ec4'},r:13,hy:-2},
 phat:{n:'Party hat',sp:'partyhat',o:{c:'#4cc9f0'},r:14,hy:-5},
 pballoon:{n:'Pink balloon',sp:'balloon',o:{c:'#ff5d8f'},r:15,hy:-12},
 cake:{n:'Birthday cake',sp:'cake',r:26,hy:-10},
 penguin:{n:'Penguin',sp:'penguin',r:14,hy:-1},
 apple:{n:'Apple',sp:'apple',r:12,hy:1},
 carrot:{n:'Carrot',sp:'carrot',r:15,rot:1},
 pumpkin:{n:'Pumpkin',sp:'pumpkin',r:15},
 mitten:{n:'Red mitten',sp:'mitten',r:13,rot:1},
 candycane:{n:'Candy cane',sp:'candycane',r:14,rot:1},
 beanie:{n:'Blue beanie',sp:'beanie',r:14},
 star:{n:'Golden star',sp:'star',r:13,s:.9,bonus:1},
};
/* how much room each decoration takes, for spacing */
const DR={elephant:40,giraffe:30,zebra:24,lion:24,penguin:10,enclosure:0,crate:22,hay:22,tractor:34,snowman:18,house:70,xtree:44,rink:0,sled:20,apple:8,carrot:12,leafy:40,pine:34,palm:44,bush:18,flowerbed:44,rock:13,rockBig:48,bench:26,lamp:9,bin:11,blanket:36,basket:13,slide:36,swings:48,seesaw:36,fountain:50,sign:12,person:11,dog:14,cat:10,
 umbrella:36,towel:28,sandcastle:26,surfboard:14,boat:24,stall:52,cart:32,carousel:90,ferris:150,table:28,chair:10,longTable:110,bouncy:90,dance:100,trough:100,house:80,mushroom:10,flower:6,reeds:10,lilypad:16,seaweed:8,gull:10,bucket:11,spade:8,plainball:12,bball:11,bunch:18,present:12,cupcake:10,partyhat:10,teddy:12,kite:12,banner:40,arch:150,duck:12,bike:16,crab:12,starfish:10,shell:9};
const FLAT=new Set(['blanket','towel','flowerbed','lilypad','flower','dance','table','longTable']);
const ANIM=new Set(['swings','fountain','carousel','ferris','reeds','palm','seaweed','bouncy','dance','star']);

const SKIN=['#f6d2b5','#eab991','#d39a6c','#a8704a','#7a4d33','#f2c9a5'],HAIR=['#2b1d16','#4a2f20','#7a4a2a','#c98a3b','#ebc867','#9a9a9a','#b5462d','#1f1f2e'],
 SHIRT=['#e8574a','#4a90e2','#f5b841','#5cb85c','#9b6dd6','#ff8fab','#2ec4b6','#f78c3b','#ffffff','#3d5a80','#7ad7f0'],PANTS=['#3d5a8a','#55606e','#8a5a3c','#2f2f3a','#6aa0d8','#c2a27a'],
 DOG=[['#c98d52','#8a5a3c'],['#f1e4cf','#c98d52'],['#4a3a32','#2b1d16'],['#e8c06a','#b5862f'],['#ffffff','#4a3a32']];

function segs(pts){const s=[];let tot=0;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],l=Math.hypot(x1-x0,y1-y0);s.push({x0,y0,ux:(x1-x0)/l,uy:(y1-y0)/l,l,at:tot});tot+=l}return {s,tot}}
function pathMover(pts,v,ph,lat,loop){const {s,tot}=segs(pts);return T=>{let d=(T*v+ph*tot*2)%(loop?tot:2*tot),back=false;if(d<0)d+=loop?tot:2*tot;if(!loop&&d>tot){d=2*tot-d;back=true}
  let g=s[0];for(const q of s){if(d>=q.at)g=q}const k=Math.min(d-g.at,g.l);let x=g.x0+g.ux*k-g.uy*lat,y=g.y0+g.uy*k+g.ux*lat;const dx=back?-g.ux:g.ux,dy=back?-g.uy:g.uy;return {x,y,dx,dy}}}
function distPoly(pts,x,y){let best=1e9,ang=0;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],vx=x1-x0,vy=y1-y0,l2=vx*vx+vy*vy;let t=((x-x0)*vx+(y-y0)*vy)/l2;t=Math.max(0,Math.min(1,t));
  const d=Math.hypot(x-(x0+vx*t),y-(y0+vy*t));if(d<best){best=d;ang=Math.atan2(vy,vx)}}return {d:best,ang}}
const inEll=(e,x,y,m=0)=>((x-e.x)/(e.rx+m))**2+((y-e.y)/(e.ry+m))**2<1;
const inRect=(r,x,y,m=0)=>x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m;

function make(def){
  const R=rng(def.seed),sc=Object.assign({decor:[],anim:[],movers:[],items:[],sky:[],strings:[],roads:[],AH:800},def);
  const all=()=>sc.decor.concat(sc.anim);
  const A={R,pick:a=>pick(R,a),
    D(k,x,y,o={}){const d=Object.assign({k,x,y,s:1,a:0,p:R()*6},o);if(o.o){Object.assign(d,o.o);delete d.o}d.r=o.cr!=null?o.cr:(o.r!=null&&k!=='blanket'?o.r:(DR[k]||16))*d.s;d.flat=o.flat??FLAT.has(k);
      (ANIM.has(k)?sc.anim:sc.decor).push(d);return d},
    person(o){return Object.assign({skin:pick(R,SKIN),hair:pick(R,HAIR),hs:R()*4|0,shirt:pick(R,SHIRT),pants:pick(R,PANTS),hat:R()<.12?pick(R,SHIRT):null,ph:R()*7},o)},
    dogo(){const d=pick(R,DOG);return {c:d[0],e:d[1],sp:R()<.3?d[1]:null,walk:1,ph:R()*7}},
    free(x,y,r,flatOK){for(const d of all()){if(flatOK&&d.flat)continue;const q=d.r+r;if((d.x-x)**2+(d.y-y)**2<q*q)return false}return true},
    itemFree(x,y,g){for(const i of sc.items){if((i.x-x)**2+(i.y-y)**2<g*g)return false}return true},
    spot(area,o={}){const m=o.m??30,y0=(o.y0??area*sc.AH)+m,y1=(o.y1??(area+1)*sc.AH)-m,x0=(o.x0??0)+m,x1=(o.x1??sc.W)-m;
      for(let t=0;t<300;t++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0);if(o.ok&&!o.ok(x,y))continue;if(o.free!==false&&!A.free(x,y,o.r||14,o.flatOK))continue;if(o.item&&!A.itemFree(x,y,o.gap||80))continue;return [x,y]}return null},
    scat(n,area,fn,o={}){for(let i=0;i<n;i++){const p=A.spot(area,o);if(p)fn(p[0],p[1],i)}},
    I(type,x,y,area,o={}){const t=TYPES[type];const it=Object.assign({type,x,y,area,s:t.s||1,a:t.rot?(R()-.5)*1.4:0},o);sc.items.push(it);return it},
    items(type,n,area,o={}){A.scat(n,area,(x,y)=>A.I(type,x,y,area),Object.assign({item:1,flatOK:1,r:12},o))},
    stars(area,n=2,o={}){A.scat(n,area,(x,y)=>A.I('star',x,y,area,{ph:R()*6}),Object.assign({item:1,flatOK:1,r:10},o))},
    walker(path,o={}){const p=A.person(Object.assign({walk:1},o.p||{}));const m={k:'person',o:p,at:pathMover(path,o.v||(16+R()*14),R(),o.lat??(R()-.5)*40,o.loop)};sc.movers.push(m);
      if(o.dog){const dg=A.dogo(),side=R()<.5?-22:22;sc.movers.push({k:'dog',o:dg,at:T=>{const q=m.at(T-.4);return {x:q.x+side*-q.dy+q.dx*-14,y:q.y+side*q.dx*.6+q.dy*-14,dx:q.dx,dy:q.dy}}})}
      return m},
    road(p,w,c='#f0ddb6',d){sc.roads.push({p,w,c,d})},
    nearRoad(x,y){let b={d:1e9,ang:0};for(const r of sc.roads){const q=distPoly(r.p,x,y);q.d-=r.w/2;if(q.d<b.d)b=q}return b},
    edge(area,k,n,lo,hi,o={}){A.scat(n,area,(x,y)=>{const q=A.nearRoad(x,y);A.D(k,x,y,Object.assign({a:k==='bench'?q.ang:0},typeof o==='function'?o():o))},{ok:(x,y)=>{const q=A.nearRoad(x,y);return q.d>lo&&q.d<hi&&(!sc.land||sc.land(x,y,4))},r:16})},
    trees(area,n,cols,o={}){A.scat(n,area,(x,y)=>{const k=o.kinds?pick(R,o.kinds):'tree',c=pick(R,cols);A.D(k,x,y,{r:(k==='pine'?.7:1)*((o.min||38)+R()*((o.max||58)-(o.min||38))),c:k==='pine'?pick(R,['#3f9b6b','#2f8a5b','#4ea64a']):c})},{ok:(x,y)=>(!sc.land||sc.land(x,y,40))&&A.nearRoad(x,y).d>40&&(!o.ok||o.ok(x,y)),r:o.max||58})},
    on(area,n,k,cols,o={}){A.scat(n,area,(x,y)=>A.D(k,x,y,Object.assign({c:cols?pick(R,cols):undefined},typeof o.o==='function'?o.o():o.o||{})),{ok:(x,y)=>(!sc.land||sc.land(x,y,8))&&(o.road||A.nearRoad(x,y).d>12)&&(!o.ok||o.ok(x,y)),r:o.r||14,flatOK:o.flatOK})},
    birds(n){for(let i=0;i<n;i++){const y0=R()*sc.H,v=30+R()*25,dir=R()<.5?1:-1,ph=R()*100,w=sc.W+200;sc.sky.push({k:'bird',o:{c:'#ffffff',ph:R()*6},at:T=>{let d=((T*v+ph*30)%w);return {x:dir>0?d-100:sc.W+100-d,y:y0+Math.sin(T*.3+ph)*40,dx:dir,dy:0}}})}},
    butterflies(area,n,cols){for(let i=0;i<n;i++){const cx=100+R()*(sc.W-200),cy=area*sc.AH+100+R()*(sc.AH-200),r=40+R()*60,v=.4+R()*.4,ph=R()*6,c=pick(R,cols);
      sc.sky.push({k:'butterfly',o:{c,ph},at:T=>({x:cx+Math.cos(T*v+ph)*r+Math.sin(T*1.7)*10,y:cy+Math.sin(T*v*1.3+ph)*r*.6,dx:1,dy:0})})}},
  };
  def.build(sc,A);
  sc.decor.sort((a,b)=>(a.flat?-1e5:0)+a.y-((b.flat?-1e5:0)+b.y));sc.anim.sort((a,b)=>a.y-b.y);
  sc.items.forEach((it,i)=>{it.id=i;const t=TYPES[it.type];it.r=t.r*(it.s||1);it.hy=(t.hy||0)*(it.s||1)});
  sc.list=[];for(const it of sc.items){const t=TYPES[it.type];if(!t.bonus&&!sc.list.includes(it.type))sc.list.push(it.type)}
  sc.areaTotals=sc.areas.map((_,a)=>sc.items.filter(i=>i.area===a&&!TYPES[i.type].bonus).length);
  return sc}

/* ===================== Sunny Park ===================== */
const PARK={id:'park',name:'Sunny Park',emoji:'🌳',seed:11,W:1600,H:2400,areas:['Playground','Duck Pond','Picnic Lawn'],bg:'#a8d878',
 build(sc,A){const {R,D}=A;
  const main=[[820,-60],[760,260],[900,560],[700,900],[820,1250],[600,1650],[780,2050],[700,2460]];
  A.road(main,92);A.road([[-60,640],[400,690],[820,610],[1250,700],[1660,660]],64);A.road([[-60,1960],[350,1900],[690,1980]],56);A.road([[780,2050],[1150,2160],[1660,2100]],56);
  const pond={x:1150,y:1190,rx:300,ry:190},play={x:90,y:100,w:470,h:420},plaza={x:340,y:1180,rx:120,ry:100};
  sc.land=(x,y,m)=>!inEll(pond,x,y,m)&&!inRect(play,x,y,m)&&!inEll(plaza,x,y,m-10)&&A.nearRoad(x,y).d>m*.6;
  const tufts=[];for(let i=0;i<700;i++)tufts.push([R()*sc.W,R()*sc.H]);
  sc.ground=(X)=>{X.fillStyle=sc.bg;X.fillRect(0,0,sc.W,sc.H);for(const [x,y] of tufts){X.save();X.translate(x,y);SP.grassTuft({c:'#8cc663'});X.restore()}
    ART.B();ART.RR(play.x,play.y,play.w,play.h,26);ART.FS('#e6c08f',2.6);ART.B();ART.RR(play.x+300,play.y+260,150,130,20);ART.FS('#f6e3a8',2.4);
    ART.B();ART.E(plaza.x,plaza.y,plaza.rx,plaza.ry);ART.FS('#eadcc0',2.6);
    ART.roads(sc.roads);ART.B();ART.BL(pond.x,pond.y,pond.rx,6,.05,1,pond.ry);ART.FS('#7cc8e8',3);ART.B();ART.BL(pond.x+10,pond.y+6,pond.rx*.8,6,.05,1,pond.ry*.78);X.fillStyle='#8fd3ef';X.fill()};
  /* --- area 0: playground --- */
  D('fence',play.x+10,play.y+4,{w:450});D('fence',play.x+10,play.y+play.h+4,{w:180});D('fence',play.x+280,play.y+play.h+4,{w:180});
  D('slide',220,210);D('swings',440,210,{p:1});D('seesaw',230,400,{c:'#06d6a0'});
  D('bucket',410,420,{c:'#3a86ff'});D('spade',440,410,{c:'#ffd23f',a:.6});D('bucket',470,450,{c:'#ffd23f'});
  for(const [x,y,wave] of [[160,300,1],[330,300,0],[520,330,1],[300,470,0],[200,160,0]])D('person',x,y,{o:A.person({wave})});
  D('cart',1010,480,{c:'#7ad7f0',c2:'#ff8fab'});D('bunch',1060,470,{cs:['#3a86ff','#ffd23f','#5cb85c']});D('person',980,520,{o:A.person({})});
  A.edge(0,'bench',4,8,30);A.edge(0,'lamp',5,6,20);A.edge(0,'bin',3,6,20);
  A.trees(0,13,['#5cb85c','#6cc04a','#3f9b6b','#9b6dd6','#ffd23f','#4cc9f0'],{kinds:['tree','tree','leafy','pine']});
  A.on(0,16,'bush',['#4ea64a','#5cb85c','#3f9b6b']);A.on(0,3,'flowerbed',null,{r:44});A.on(0,6,'rock');A.on(0,30,'flower',['#ff7aa8','#ffffff','#ffd23f','#b388ff']);
  A.on(0,2,'cat',['#f2a65a','#4a3a32','#9a9a9a']);A.on(0,1,'bunch',null,{o:{cs:['#ffd23f','#3a86ff']}});A.on(0,2,'bball',['#f78c3b']);
  A.I('rballoon',530,300,0);A.I('teddy',395,395,0);A.I('ball',300,250,0);
  A.items('rballoon',1,0);A.items('pretzel',2,0);A.items('ball',2,0);A.items('teddy',1,0);A.items('icecream',1,0);A.stars(0);
  /* --- area 1: duck pond --- */
  for(let i=0;i<12;i++){const a=R()*TAU,k=.3+R()*.55;D('lilypad',pond.x+Math.cos(a)*pond.rx*k,pond.y+Math.sin(a)*pond.ry*k,{r:12+R()*8,f:R()<.3,a:R()*6,cr:4})}
  for(let i=0;i<16;i++){const a=R()*TAU;D(R()<.6?'reeds':'rock',pond.x+Math.cos(a)*(pond.rx+8),pond.y+Math.sin(a)*(pond.ry+8),{cr:4})}
  D('fountain',plaza.x,plaza.y,{r:46});for(const a of [0,1.6,3.2,4.7]){const x=plaza.x+Math.cos(a)*100,y=plaza.y+Math.sin(a)*82;D('bench',x,y,{a:a+Math.PI/2})}
  A.edge(1,'bench',4,8,30);A.edge(1,'lamp',5,6,20);A.edge(1,'bin',2,6,20);
  A.trees(1,14,['#5cb85c','#6cc04a','#3f9b6b','#ff8fab','#f78c3b'],{kinds:['tree','tree','leafy','pine']});A.on(1,16,'bush',['#4ea64a','#5cb85c','#3f9b6b'],{o:()=>({b:R()<.4?'#e94b4b':null})});
  A.on(1,30,'flower',['#ff7aa8','#ffffff','#ffd23f']);A.on(1,4,'person',null,{o:()=>({o:A.person({})})});A.on(1,3,'gull');
  for(let i=0;i<6;i++){const rx=80+R()*150,ry=40+R()*90,v=(.12+R()*.1)*(R()<.5?1:-1),ph=R()*6,cx=pond.x+(R()-.5)*60,cy=pond.y+(R()-.5)*30;
    const at=T=>{const a=T*v+ph;return {x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry,dx:-Math.sin(a)*Math.sign(v),dy:0}};
    sc.movers.push({k:'duck',o:{c:i===2?'#c98d52':'#ffffff',w:1},at});
    if(i<3){A.I('duckling',0,0,1,{mv:T=>{const a=T*v+ph-.45*Math.sign(v);return {x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry,dx:-Math.sin(a)*Math.sign(v)}}})}}
  const pads=sc.decor.filter(d=>d.k==='lilypad');A.I('frog',pads[0].x,pads[0].y-4,1);A.I('frog',pads[5].x,pads[5].y-4,1);
  A.items('frog',1,1,{ok:(x,y)=>inEll(pond,x,y,60)&&!inEll(pond,x,y,10)});A.items('rballoon',1,1,{ok:(x,y)=>!inEll(pond,x,y,10)});
  A.items('pretzel',1,1,{ok:(x,y)=>!inEll(pond,x,y,10)});A.items('icecream',2,1,{ok:(x,y)=>!inEll(pond,x,y,10)});A.stars(1,2,{ok:(x,y)=>!inEll(pond,x,y,10)});
  /* --- area 2: picnic lawn --- */
  A.scat(8,2,(x,y)=>{const c=A.pick(['#e94b4b','#4a90e2','#5cb85c','#ffd23f','#9b6dd6']);D('blanket',x,y,{c,a:(R()-.5)*.6,cr:40});D('person',x-14,y+6,{o:A.person({sit:1}),cr:0});
    if(R()<.7)D('person',x+16,y+8,{o:A.person({sit:1}),cr:0});D('basket',x+6,y-16,{cr:0})},{ok:(x,y)=>sc.land(x,y,50),r:50});
  A.trees(2,14,['#5cb85c','#6cc04a','#3f9b6b','#ffd23f','#ff8fab'],{kinds:['tree','tree','leafy']});A.on(2,16,'bush',['#4ea64a','#5cb85c']);A.on(2,5,'flowerbed',null,{r:44});
  A.on(2,30,'flower',['#ff7aa8','#ffffff','#ffd23f','#b388ff']);A.on(2,7,'mushroom',null,{o:{c:'#b5835a',dots:0}});A.edge(2,'bench',3,8,30);A.edge(2,'lamp',4,6,20);
  const kites=[];A.scat(4,2,(x,y)=>{const p=A.person({wave:0});D('person',x,y,{o:p});kites.push([x,y])},{ok:(x,y)=>sc.land(x,y,30),r:60});
  kites.forEach(([x,y],i)=>{const ph=R()*6,at=T=>({x:x+30+Math.sin(T*.7+ph)*26,y:y-150+Math.cos(T*.9+ph)*14,dx:1});sc.strings.push({from:[x+9.5,y-17],at});
    if(i<2)A.I('kite',0,0,2,{mv:at,ph});else sc.sky.push({k:'kite',o:{c:i===2?'#3a86ff':'#5cb85c',ph},at,s:1.3})});
  A.items('mushroom',4,2);A.items('rballoon',2,2);A.items('pretzel',1,2);A.items('icecream',1,2);A.items('teddy',1,2);A.stars(2);
  A.butterflies(2,6,['#ff8fab','#ffd23f','#b388ff']);A.butterflies(0,3,['#ffffff','#ffd23f']);
  /* people walking */
  for(let i=0;i<18;i++)A.walker(main,{dog:i%5===0});
  for(let i=0;i<4;i++)A.walker([[-60,640],[400,690],[820,610],[1250,700],[1660,660]],{dog:i===1});
  for(let i=0;i<3;i++)A.walker([[-60,1960],[350,1900],[690,1980],[780,2050],[1150,2160],[1660,2100]]);
  A.birds(4)}};

/* ===================== Beach Day ===================== */
const BEACH={id:'beach',name:'Beach Day',emoji:'🏖️',seed:23,W:1600,H:2400,areas:['Boardwalk','Sandy Beach','Rock Pools'],bg:'#f3dca2',
 build(sc,A){const {R,D}=A;
  const seaX=y=>1180+Math.sin(y/260)*50,BW=440;
  const pools=[];for(let i=0;i<7;i++)pools.push({x:120+R()*900,y:1660+R()*640,rx:60+R()*60,ry:36+R()*30});
  sc.land=(x,y,m)=>x<seaX(y)-m-30&&y>BW+m&&!pools.some(p=>inEll(p,x,y,m*.5));
  const shops=[];for(let i=0;i<7;i++)shops.push({x:20+i*226,w:200,c:pick(R,['#e76f51','#2a9d8f','#e9c46a','#f4a261','#8ecae6','#cdb4db','#90be6d'])});
  sc.ground=(X)=>{X.fillStyle=sc.bg;X.fillRect(0,0,sc.W,sc.H);X.fillStyle='#e8c98a';for(let i=0;i<500;i++){X.fillRect((i*197)%sc.W,BW+((i*389)%(sc.H-BW)),3,3)}
    X.fillStyle='#d9ab72';X.fillRect(0,0,sc.W,BW);X.strokeStyle='#b98a55';X.lineWidth=1.5;X.beginPath();for(let y=130;y<BW;y+=22){X.moveTo(0,y);X.lineTo(sc.W,y)}X.stroke();
    X.fillStyle='#a5a5b5';X.fillRect(0,0,sc.W,120);
    for(const s of shops){ART.B();ART.RR(s.x,-20,s.w,128,6);ART.FS(s.c,2.6);ART.B();ART.RR(s.x+16,96,s.w-32,26,6);ART.FS('#ffffff',2)}
    ART.B();ART.L(0,BW,sc.W,BW);ART.S(6);ART.B();ART.L(0,BW,sc.W,BW);ART.S(3,'#f1e4cf');for(const sx of [300,1050]){ART.B();ART.RR(sx,BW-10,90,44,4);ART.FS('#c98d52',2.4);ART.B();for(let k=1;k<4;k++)ART.L(sx,BW-10+k*11,sx+90,BW-10+k*11);ART.S(1.4)}
    ART.B();X.moveTo(seaX(BW-40)-20,BW-40);for(let y=BW-40;y<=sc.H+10;y+=20)X.lineTo(seaX(y)-20,y);X.lineTo(sc.W,sc.H+10);X.lineTo(sc.W,BW-40);X.closePath();ART.F('#9adff0');
    ART.B();X.moveTo(seaX(BW-40)+30,BW-40);for(let y=BW-40;y<=sc.H+10;y+=20)X.lineTo(seaX(y)+30,y);X.lineTo(sc.W,sc.H+10);X.lineTo(sc.W,BW-40);X.closePath();ART.F('#5fc0e0');
    for(const p of pools){ART.B();ART.BL(p.x,p.y,p.rx+12,5,.1,p.x,p.ry+10);ART.FS('#a59fb1',2.4);ART.B();ART.BL(p.x,p.y,p.rx,5,.08,p.y,p.ry);ART.FS('#7cc8e8',2)}};
  sc.fx=(X,T)=>{ART.B();for(let y=BW-30;y<=sc.H;y+=14){const x=seaX(y)-14+Math.sin(T*1.3+y/40)*7;y===BW-30?X.moveTo(x,y):X.lineTo(x,y)}ART.S(5,'#ffffff');
    ART.B();for(let k=0;k<26;k++){const y=BW+40+k*80+(T*10%80),x=seaX(y)+120+(k%3)*110;X.moveTo(x,y);X.quadraticCurveTo(x+14,y-8,x+28,y)}ART.S(2,'rgba(255,255,255,.7)')};
  /* --- area 0: boardwalk --- */
  for(const s of shops){if(R()<.8)D('stall',s.x+s.w/2,190,{w:120,h:44,c:pick(R,['#e94b4b','#4a90e2','#2ec4b6','#ff8fab']),cr:20})}
  for(let x=80;x<sc.W;x+=260)D('palm',x+R()*40,BW+30,{r:40+R()*12});
  A.scat(9,0,(x,y)=>D('bench',x,y,{a:0}),{y0:250,y1:BW-20,r:30});A.scat(6,0,(x,y)=>D('bin',x,y),{y0:240,y1:BW-10});
  A.scat(6,0,(x,y)=>D('bike',x,y,{c:A.pick(['#e94b4b','#3a86ff','#5cb85c','#9b6dd6'])}),{y0:250,y1:BW-20,r:20});
  A.scat(8,0,(x,y)=>D('person',x,y,{o:A.person({})}),{y0:240,y1:BW-10});A.scat(3,0,(x,y)=>D('gull',x,y,{f:R()<.5?1:-1}),{y0:240,y1:BW});
  A.scat(3,0,(x,y)=>D('cart',x,y,{c:'#ffd23f',c2:A.pick(['#4a90e2','#5cb85c'])}),{y0:260,y1:BW-30,r:36});
  A.items('icecream2',3,0,{y0:200,y1:BW+60});A.items('sunnies',3,0,{y0:200,y1:BW+60});A.items('bike',2,0,{y0:250,y1:BW-10});A.items('shell',1,0,{y0:BW+20});A.stars(0,2,{y0:200});
  for(let i=0;i<14;i++)A.walker([[-60,300],[1660,320]],{lat:(R()-.5)*120,dog:i%6===0});
  /* --- area 1: sandy beach --- */
  A.scat(14,1,(x,y)=>{D('towel',x,y,{c:A.pick(['#4a90e2','#e94b4b','#2ec4b6','#ff8fab','#ffd23f','#9b6dd6']),a:(R()-.5)*.5,cr:30});if(R()<.7)D('person',x,y+12,{o:A.person({lie:1}),cr:0})},{ok:(x,y)=>sc.land(x,y,40),r:40});
  A.scat(9,1,(x,y)=>D('umbrella',x,y,{c:A.pick(['#e94b4b','#4a90e2','#ffd23f','#2ec4b6','#ff8fab'])}),{ok:(x,y)=>sc.land(x,y,30),r:36,flatOK:1});
  A.on(1,5,'sandcastle');A.on(1,6,'bucket',['#3a86ff','#ffd23f','#5cb85c']);A.on(1,5,'spade',['#ffd23f','#e94b4b','#3a86ff']);A.on(1,4,'plainball',['#5cb85c','#ff8fab','#ffd23f']);
  A.on(1,5,'surfboard',['#4cc9f0','#ff8fab','#ffd23f'],{o:()=>({a:(R()-.5)*1.2})});A.on(1,10,'person',null,{o:()=>({o:A.person({})})});A.on(1,5,'gull',null,{o:()=>({f:R()<.5?1:-1})});
  for(let i=0;i<10;i++){const y=820+R()*1500,x0=seaX(y)+60+R()*220,ph=R()*6;sc.movers.push({k:'swimmer',o:A.person({ph}),at:T=>({x:x0+Math.sin(T*.25+ph)*40,y:y+Math.cos(T*.2+ph)*20,dx:1,dy:0})})}
  for(let i=0;i<3;i++){const y=900+i*560,ph=R()*6,c=A.pick(['#ef476f','#ffd23f','#ffffff']);sc.movers.push({k:'boat',o:{c},at:T=>({x:seaX(y)+300+Math.sin(T*.1+ph)*60,y:y+Math.sin(T*.4+ph)*8,dx:1,dy:0})})}
  A.items('beachball',3,1,{ok:(x,y)=>sc.land(x,y,10)});A.items('bucket',3,1,{ok:(x,y)=>sc.land(x,y,10)});A.items('thongs',2,1,{ok:(x,y)=>sc.land(x,y,10)});A.items('shell',2,1,{ok:(x,y)=>x<seaX(y)+10});
  A.items('sunnies',1,1,{ok:(x,y)=>sc.land(x,y,10)});A.items('crab',1,1,{ok:(x,y)=>sc.land(x,y,10)});A.stars(1,2,{ok:(x,y)=>sc.land(x,y,10)});
  for(let i=0;i<10;i++)A.walker([[seaX(600)-70,500],...Array.from({length:10},(_,k)=>[seaX(700+k*180)-70,700+k*180])],{lat:(R()-.5)*60,dog:i%4===0});
  /* --- area 2: rock pools --- */
  for(const p of pools){for(let k=0;k<4;k++){const a=R()*TAU;D('rockBig',p.x+Math.cos(a)*(p.rx+20),p.y+Math.sin(a)*(p.ry+18),{r:22+R()*18,cr:6})}
    for(let k=0;k<3;k++){const a=R()*TAU,d=R()*.6;D('seaweed',p.x+Math.cos(a)*p.rx*d,p.y+Math.sin(a)*p.ry*d,{cr:2})}}
  A.on(2,8,'rockBig',null,{o:()=>({r:30+R()*30}),r:50});A.on(2,16,'rock',null,{o:()=>({r:8+R()*10})});A.on(2,6,'gull',null,{o:()=>({f:R()<.5?1:-1})});A.on(2,6,'person',null,{o:()=>({o:A.person({})})});
  A.on(2,4,'starfish',null,{o:{c:'#b388ff'}});A.on(2,5,'shell',null,{o:{c:'#e8e0d0'}});
  const near=(x,y)=>pools.some(p=>inEll(p,x,y,40));
  A.items('starfish',3,2,{ok:near,free:false});A.items('starfish',1,2,{ok:(x,y)=>x<seaX(y)});A.items('shell',2,2,{ok:(x,y)=>x<seaX(y)});A.items('bucket',1,2,{ok:(x,y)=>sc.land(x,y,10)});
  A.scat(3,2,(x,y)=>{const ph=R()*6;A.I('crab',x,y,2,{mv:T=>({x:x+Math.sin(T*.7+ph)*16,y})})},{item:1,ok:(x,y)=>x<seaX(y)-20,r:16});
  A.scat(4,2,(x,y)=>{const ph=R()*6;sc.movers.push({k:'crab',o:{c:'#9a7a6a'},at:T=>({x:x+Math.sin(T*.7+ph)*16,y,dx:1,dy:0})})},{ok:(x,y)=>x<seaX(y)-20});
  A.stars(2,2,{ok:(x,y)=>x<seaX(y)});A.birds(6)}};

/* ===================== Fun Fair ===================== */
const FAIR={id:'fair',name:'Fun Fair',emoji:'🎡',seed:37,W:1600,H:2400,areas:['Front Gate','Rides','Food Court'],bg:'#a5d67c',
 build(sc,A){const {R,D}=A;
  const prom=[[800,-60],[820,400],[760,800],[830,1250],[780,1650],[800,2460]];A.road(prom,170,'#ecd8b8');A.road([[-60,700],[1660,720]],80,'#ecd8b8');A.road([[-60,1700],[1660,1680]],80,'#ecd8b8');
  const car={x:1180,y:1080,rx:150,ry:150},fw={x:390,y:1080},trough={x:1180,y:1420,w:240,h:84},food={x:60,y:1780,w:1480,h:560};
  sc.land=(x,y,m)=>A.nearRoad(x,y).d>m*.6&&!inEll(car,x,y,m)&&!(Math.abs(x-fw.x)<190+m&&y>fw.y-170-m&&y<fw.y+170+m)&&!inRect({x:trough.x-trough.w/2,y:trough.y-trough.h/2,w:trough.w,h:trough.h},x,y,m);
  const tufts=[];for(let i=0;i<500;i++)tufts.push([R()*sc.W,R()*sc.H]);
  sc.ground=(X)=>{X.fillStyle=sc.bg;X.fillRect(0,0,sc.W,sc.H);for(const [x,y] of tufts){X.save();X.translate(x,y);SP.grassTuft({c:'#8cc663'});X.restore()}
    ART.roads(sc.roads);ART.B();ART.E(car.x,car.y,car.rx+20,car.ry+20);ART.FS('#e8d2ad',2.6);ART.B();ART.E(fw.x,fw.y+40,200,170);ART.FS('#e8d2ad',2.6);
    ART.B();ART.RR(food.x,food.y,food.w,food.h,30);ART.FS('#efe2cf',2.6);X.strokeStyle='#e0cfb6';X.lineWidth=2;X.beginPath();for(let x=food.x+40;x<food.x+food.w;x+=40){X.moveTo(x,food.y+4);X.lineTo(x,food.y+food.h-4)}for(let y=food.y+40;y<food.y+food.h;y+=40){X.moveTo(food.x+4,y);X.lineTo(food.x+food.w-4,y)}X.stroke()};
  /* --- area 0: gate --- */
  D('arch',810,190,{w:300,label:'FUN FAIR',cr:20});D('fence',0,190,{w:640});D('fence',980,190,{w:620});
  for(const [x,c,l] of [[300,'#e94b4b','TICKETS'],[1300,'#4a90e2','TICKETS']])D('stall',x,330,{c,label:l,w:110,h:60});
  D('stall',300,560,{c:'#ff8fab',label:'LOLLIES',w:110,h:60});D('stall',1320,560,{c:'#2ec4b6',label:'TOYS',w:110,h:60});
  for(let i=0;i<4;i++)D('bunch',560+i*40,420+(i%2)*20,{cs:[A.pick(['#ffd23f','#5cb85c','#ff8fab','#9b6dd6']),A.pick(['#ffd23f','#e94b4b','#ff8fab']),A.pick(['#5cb85c','#9b6dd6','#4cc9f0'])]});
  for(let i=0;i<8;i++)D('person',260+i*10,390+i*26,{o:A.person({back:1})});for(let i=0;i<7;i++)D('person',1270+i*8,390+i*26,{o:A.person({back:1})});
  A.trees(0,10,['#5cb85c','#6cc04a','#3f9b6b','#9b6dd6'],{kinds:['tree','pine','leafy']});A.on(0,12,'bush',['#4ea64a','#5cb85c']);A.on(0,4,'flowerbed',null,{r:44});A.on(0,24,'flower',['#ff7aa8','#ffffff','#ffd23f']);
  A.edge(0,'bin',4,6,20);A.edge(0,'lamp',6,6,20);A.edge(0,'bench',3,8,30);
  A.items('bballoon',2,0);A.items('lolly',2,0);A.items('ticket',3,0);A.items('popcorn',1,0);A.items('floss',1,0);A.stars(0);
  /* --- area 1: rides --- */
  D('ferris',fw.x,fw.y-30,{r:140,cr:0});D('carousel',car.x,car.y,{r:120,cr:0});D('trough',trough.x,trough.y,{w:trough.w,h:trough.h,cr:0});
  D('stall',1180,1560,{c:'#9b6dd6',label:'PRIZES',w:150,h:56,cr:0});for(let i=0;i<6;i++)D('teddy',1110+i*28,1612,{c:A.pick(['#b77a45','#c98d52','#e8c06a']),cr:0});
  const ducks=[];for(let i=0;i<9;i++){const ph=i/9,c=['#ff8fab','#7ad7f0','#9be7c4'][i%3];const at=T=>{const k=((T*.03+ph)%1)*2*(trough.w-60+trough.h-20);let x,y,w=trough.w-60,h=trough.h-44;
      let d=k%(2*(w+h));if(d<w){x=-w/2+d;y=-h/2}else if(d<w+h){x=w/2;y=-h/2+(d-w)}else if(d<2*w+h){x=w/2-(d-w-h);y=h/2}else{x=-w/2;y=h/2-(d-2*w-h)}return {x:trough.x+x,y:trough.y+y+4,dx:d<w||d>=2*w+h?1:-1,dy:0}};
    if(i%3===0)A.I('rduck',0,0,1,{mv:at});else sc.movers.push({k:'rduck',o:{c,w:1},at,s:.85})}
  A.trees(1,9,['#5cb85c','#6cc04a','#3f9b6b','#ff8fab'],{kinds:['tree','pine']});A.on(1,10,'bush',['#4ea64a','#5cb85c']);A.on(1,6,'person',null,{o:()=>({o:A.person({})})});
  A.edge(1,'bin',4,6,20);A.edge(1,'lamp',5,6,20);A.edge(1,'bench',4,8,30);A.on(1,3,'bunch',null,{o:()=>({cs:['#ffd23f','#5cb85c','#ff8fab']})});
  A.items('pteddy',3,1,{ok:(x,y)=>!inEll(car,x,y,10)});A.items('bballoon',2,1);A.items('lolly',1,1);A.items('ticket',1,1);A.stars(1);
  /* --- area 2: food court --- */
  const names=['POPCORN','HOT DOGS','FAIRY FLOSS','DRINKS','CHIPS','PIZZA','GELATO'];names.forEach((l,i)=>D('stall',150+i*215,1830,{c:['#e94b4b','#f78c3b','#ff8fab','#4a90e2','#ffd23f','#5cb85c','#9b6dd6'][i],label:l,w:170,h:60}));
  for(let i=0;i<10;i++){const x=180+(i%5)*300,y=2010+(i/5|0)*190;D('table',x,y,{r:30});for(let k=0;k<4;k++){const a=k*TAU/4+.4;D('chair',x+Math.cos(a)*46,y+Math.sin(a)*46,{c:A.pick(['#ffd23f','#e94b4b','#4a90e2']),cr:0});
    if(R()<.6)D('person',x+Math.cos(a)*46,y+Math.sin(a)*46,{o:A.person({sit:1}),cr:0})}}
  A.on(2,6,'bin',null,{road:1});A.on(2,6,'person',null,{o:()=>({o:A.person({})}),road:1});A.on(2,5,'gull',null,{road:1});
  A.items('popcorn',3,2);A.items('hotdog',3,2);A.items('floss',2,2);A.items('lolly',2,2);A.items('bballoon',1,2);A.stars(2);
  for(let i=0;i<22;i++)A.walker(prom,{lat:(R()-.5)*120});for(let i=0;i<5;i++)A.walker([[-60,700],[1660,720]],{lat:(R()-.5)*50});for(let i=0;i<7;i++)A.walker([[-60,1700],[1660,1680]],{lat:(R()-.5)*50});
  for(let x=60;x<1600;x+=300)D('bunting',x,1760,{dx:260,dy:0,sag:20});for(let x=60;x<1600;x+=300)D('bunting',x,260,{dx:260,dy:10,sag:16});A.birds(3)}};

/* ===================== Anita's Party ===================== */
const PARTY={id:'party',name:"Anita’s Party",emoji:'🎂',seed:1012,W:1600,H:1600,areas:['Garden','Cake Table'],bg:'#b2de84',party:1,
 build(sc,A){const {R,D}=A;
  const patio={x:80,y:900,w:1440,h:640},dfl={x:1200,y:1350,w:260,h:200},bc={x:1150,y:380};
  A.road([[800,-60],[760,400],[820,900]],70,'#f0ddb6');
  sc.land=(x,y,m)=>A.nearRoad(x,y).d>m*.6&&!inRect({x:bc.x-120,y:bc.y-100,w:240,h:200},x,y,m);
  const tufts=[];for(let i=0;i<400;i++)tufts.push([R()*sc.W,R()*sc.H]);
  sc.ground=(X)=>{X.fillStyle=sc.bg;X.fillRect(0,0,sc.W,sc.H);for(const [x,y] of tufts){X.save();X.translate(x,y);SP.grassTuft({c:'#95cc6a'});X.restore()}ART.roads(sc.roads);
    ART.B();ART.RR(patio.x,patio.y,patio.w,patio.h,24);ART.FS('#f1e1cd',2.6);X.strokeStyle='#e3cfb6';X.lineWidth=2;X.beginPath();for(let x=patio.x+48;x<patio.x+patio.w;x+=48){X.moveTo(x,patio.y+4);X.lineTo(x,patio.y+patio.h-4)}for(let y=patio.y+48;y<patio.y+patio.h;y+=48){X.moveTo(patio.x+4,y);X.lineTo(patio.x+patio.w-4,y)}X.stroke()};
  /* --- area 0: garden --- */
  D('bouncy',bc.x,bc.y,{w:220,h:170,c:'#4a90e2',cr:0});for(let i=0;i<4;i++){const x=bc.x-60+i*40,y=bc.y-10+(i%2)*40,ph=i*1.3;sc.movers.push({k:'person',o:A.person({wave:1}),at:T=>({x,y:y-Math.abs(Math.sin(T*3+ph))*14,dx:1,dy:0})})}
  for(let i=0;i<5;i++){D('bunch',260+i*60,120+(i%2)*14,{cs:['#ffd23f','#7ad7f0','#b388ff'].slice(0,2+(i%2))})}
  A.scat(5,0,(x,y)=>{D('table',x,y,{r:28,c:'#ffffff'});for(let k=0;k<4;k++){const a=k*TAU/4;D('chair',x+Math.cos(a)*44,y+Math.sin(a)*44,{c:A.pick(['#ff8fab','#7ad7f0','#ffd23f']),cr:0})}},{ok:(x,y)=>sc.land(x,y,60),r:70});
  A.scat(4,0,(x,y)=>{D('blanket',x,y,{c:A.pick(['#ff8fab','#b388ff','#7ad7f0']),a:(R()-.5)*.5,cr:40});D('person',x,y+8,{o:A.person({sit:1}),cr:0})},{ok:(x,y)=>sc.land(x,y,50),r:50});
  A.trees(0,10,['#5cb85c','#6cc04a','#ff8fab','#b388ff'],{kinds:['tree','leafy']});A.on(0,12,'bush',['#4ea64a','#5cb85c'],{o:()=>({b:R()<.5?'#ff8fab':null})});A.on(0,30,'flower',['#ff7aa8','#ffffff','#ffd23f','#b388ff']);
  A.on(0,8,'present',null,{o:()=>({c:A.pick(['#e94b4b','#4a90e2','#5cb85c','#ffd23f']),c2:A.pick(['#ffffff','#ff8fab'])})});A.on(0,4,'partyhat',null,{o:()=>({c:A.pick(['#ffd23f','#5cb85c','#ff8fab'])})});
  A.on(0,8,'person',null,{o:()=>({o:A.person({wave:R()<.3?1:0})})});A.on(0,2,'dog',null,{o:()=>({o:A.dogo()})});
  for(let i=0;i<4;i++){const y=150+i*170;D('bunting',40,y,{dx:500,dy:20,sag:24,cs:['#ff5d8f','#ffd23f','#7ad7f0','#b388ff']})}
  A.items('present',3,0);A.items('pballoon',3,0);A.items('phat',2,0);A.items('lolly',2,0);A.items('teddy',1,0);A.stars(0);
  /* --- area 1: cake table --- */
  sc.sky.push({k:'banner',o:{w:520,label:'Happy Birthday Anita!'},at:()=>({x:800,y:860,dx:1,dy:0})});
  D('longTable',800,1060,{w:520,h:80,cr:0});A.I('cake',800,1060,1);
  for(const [x,y] of [[620,1046],[680,1080],[930,1046],[980,1080]])D('cupcake',x,y,{c:'#7ad7f0',w:'#ffd23f',ch:0,cr:0});
  for(let i=0;i<8;i++){const x=580+i*63;D('chair',x,1124,{c:'#ff8fab',cr:0});D('chair',x,998,{c:'#7ad7f0',a:Math.PI,cr:0})}
  D('dance',dfl.x,dfl.y,{w:dfl.w,h:dfl.h,cr:0});D('longTable',320,1350,{w:300,h:70,c:'#fff3d6',cr:0});
  for(let i=0;i<7;i++)D('present',210+i*36,1345+(i%2)*8,{c:A.pick(['#e94b4b','#4a90e2','#5cb85c','#ffd23f','#ff8fab']),c2:'#ffffff',cr:0});
  for(let i=0;i<8;i++){const ph=i/8*TAU,r=50+(i%3)*24;sc.movers.push({k:'person',o:A.person({wave:1,walk:1}),at:T=>({x:dfl.x+Math.cos(T*.5+ph)*r,y:dfl.y+Math.sin(T*.5+ph)*r*.6,dx:1,dy:0})})}
  A.on(1,8,'person',null,{o:()=>({o:A.person({})}),road:1});A.on(1,6,'bunch',null,{o:()=>({cs:['#ffd23f','#7ad7f0','#b388ff']}),road:1});A.on(1,4,'cupcake',null,{o:{c:'#ffffff',w:'#b388ff',ch:0},road:1});
  A.on(1,6,'bush',['#4ea64a','#5cb85c'],{ok:(x,y)=>!inRect(patio,x,y,20)});A.trees(1,4,['#5cb85c','#ff8fab'],{ok:(x,y)=>!inRect(patio,x,y,40)});
  for(let x=100;x<1500;x+=280)D('bunting',x,940,{dx:260,dy:0,sag:22,cs:['#ff5d8f','#ffd23f','#7ad7f0','#b388ff']});
  A.items('cupcake',4,1,{ok:(x,y)=>Math.abs(y-1060)>60});A.items('phat',2,1);A.items('present',2,1,{ok:(x,y)=>Math.abs(y-1060)>60});A.items('pballoon',1,1);A.stars(1,2);
  for(let i=0;i<8;i++)A.walker([[800,-60],[760,400],[820,900]],{});A.butterflies(0,5,['#ff8fab','#ffd23f','#b388ff'])}};


/* ===================== Zoo Day ===================== */
const ZOO={id:'zoo',name:'Zoo Day',emoji:'🦒',seed:53,W:1600,H:2400,areas:['Penguin Pool','Big Animals','Zoo Café'],bg:'#b5dc8a',
 build(sc,A){const {R,D}=A;
  const main=[[800,-60],[700,380],[860,800],[700,1250],[860,1650],[760,2460]];A.road(main,110,'#efdcb4');A.road([[-60,1200],[700,1250],[1660,1180]],70,'#efdcb4');
  const pool={x:1180,y:420,rx:260,ry:170},pens=[{x:300,y:980,w:420,h:300,c:'#d9c48a'},{x:1250,y:1000,w:420,h:320,c:'#e3cf96'},{x:300,y:1480,w:420,h:260,c:'#cfe0a0'}],cafe={x:200,y:1840,w:1200,h:480};
  const inPen=(x,y,m)=>pens.some(p=>inRect({x:p.x-p.w/2,y:p.y-p.h/2,w:p.w,h:p.h},x,y,m));
  sc.land=(x,y,m)=>!inEll(pool,x,y,m)&&!inPen(x,y,m)&&A.nearRoad(x,y).d>m*.6;
  const tufts=[];for(let i=0;i<600;i++)tufts.push([R()*sc.W,R()*sc.H]);
  sc.ground=(X)=>{X.fillStyle=sc.bg;X.fillRect(0,0,sc.W,sc.H);for(const [x,y] of tufts){X.save();X.translate(x,y);SP.grassTuft({c:'#94c86a'});X.restore()}ART.roads(sc.roads);
    ART.B();ART.BL(pool.x,pool.y,pool.rx+20,6,.05,2,pool.ry+20);ART.FS('#e8e8ee',3);ART.B();ART.BL(pool.x,pool.y,pool.rx,6,.05,2,pool.ry);ART.FS('#7cc8e8',3);
    ART.B();ART.BL(pool.x+60,pool.y-30,70,5,.1,1,44);ART.FS('#ffffff',2.4);
    ART.B();ART.RR(cafe.x,cafe.y,cafe.w,cafe.h,30);ART.FS('#f1e1cd',2.6)};
  /* --- area 0: penguin pool --- */
  D('arch',800,150,{w:300,label:'ZOO',cr:20});D('fence',0,150,{w:640});D('fence',960,150,{w:640});
  for(let i=0;i<10;i++){const a=R()*TAU;D('rockBig',pool.x+Math.cos(a)*(pool.rx+30),pool.y+Math.sin(a)*(pool.ry+26),{r:20+R()*14,cr:6})}
  for(let i=0;i<8;i++){const ph=R()*6,rx=60+R()*150,ry=30+R()*90,v=(.15+R()*.1)*(R()<.5?1:-1);sc.movers.push({k:'penguin',o:{ph},at:T=>{const a=T*v+ph;return {x:pool.x+Math.cos(a)*rx,y:pool.y+Math.sin(a)*ry,dx:-Math.sin(a)*Math.sign(v),dy:0}}})}
  for(let i=0;i<6;i++)D('penguin',pool.x+40+R()*60,pool.y-40+R()*30,{f:R()<.5?1:-1,cr:0});
  D('stall',300,330,{c:'#4a90e2',label:'TICKETS',w:110,h:60});D('cart',460,560,{c:'#7ad7f0',c2:'#ff8fab'});
  A.edge(0,'bench',4,8,30);A.edge(0,'lamp',5,6,20);A.edge(0,'bin',3,6,20);A.edge(0,'sign',3,6,20);
  A.trees(0,12,['#5cb85c','#6cc04a','#3f9b6b'],{kinds:['tree','palm','leafy'],ok:(x,y)=>y>200});A.on(0,14,'bush',['#4ea64a','#5cb85c']);A.on(0,24,'flower',['#ff7aa8','#ffffff','#ffd23f'],{ok:(x,y)=>y>200});
  A.on(0,8,'person',null,{o:()=>({o:A.person({wave:R()<.3?1:0})}),ok:(x,y)=>y>200});
  A.items('bballoon',2,0,{ok:(x,y)=>y>220});A.items('icecream',2,0,{ok:(x,y)=>y>220});A.items('sunnies',1,0,{ok:(x,y)=>y>220});
  A.scat(2,0,(x,y)=>{A.I('penguin',x,y,0)},{item:1,ok:(x,y)=>inEll(pool,x,y,-30),free:false,r:12});A.stars(0,2,{ok:(x,y)=>y>220});
  /* --- area 1: big animals --- */
  pens.forEach(p=>D('enclosure',p.x,p.y,{w:p.w,h:p.h,c:p.c,cr:0,flat:true}));
  const roam=(k,p,n,o={})=>{for(let i=0;i<n;i++){const ph=R()*6,v=.1+R()*.1,rx=p.w*.3,ry=p.h*.25;sc.movers.push({k,o:Object.assign({ph},o),at:T=>({x:p.x+Math.sin(T*v+ph)*rx,y:p.y+Math.cos(T*v*.7+ph)*ry,dx:Math.cos(T*v+ph),dy:0})})}};
  roam('elephant',pens[0],2);roam('giraffe',pens[1],2);roam('zebra',pens[1],3);roam('lion',pens[2],2);
  for(const p of pens){D('trough',p.x+p.w/2-60,p.y+p.h/2-30,{w:70,h:30,cr:0});for(let k=0;k<3;k++)D('tree',p.x-p.w/2+40+k*60,p.y-p.h/2+40,{r:26,c:'#6cc04a',cr:0})}
  A.trees(1,8,['#5cb85c','#3f9b6b'],{kinds:['tree','palm']});A.on(1,10,'bush',['#4ea64a','#5cb85c']);A.edge(1,'bench',4,8,30);A.edge(1,'lamp',4,6,20);
  A.on(1,8,'person',null,{o:()=>({o:A.person({wave:R()<.4?1:0})})});
  A.items('bballoon',2,1);A.items('pretzel',2,1);A.items('popcorn',3,1);A.items('teddy',1,1);A.stars(1);
  /* --- area 2: zoo café --- */
  for(const [i,l] of [[0,'GELATO'],[1,'SNACKS'],[2,'DRINKS'],[3,'TOYS']].entries())D('stall',320+i*320,1900,{c:['#ff8fab','#f78c3b','#4a90e2','#9b6dd6'][i],label:l[1],w:170,h:60});
  for(let i=0;i<8;i++){const x=320+(i%4)*320,y=2060+(i/4|0)*170;D('table',x,y,{r:30});for(let k=0;k<4;k++){const a=k*TAU/4+.4;D('chair',x+Math.cos(a)*46,y+Math.sin(a)*46,{c:A.pick(['#ffd23f','#5cb85c','#4a90e2']),cr:0});if(R()<.6)D('person',x+Math.cos(a)*46,y+Math.sin(a)*46,{o:A.person({sit:1}),cr:0})}}
  A.on(2,6,'gull',null,{road:1});A.on(2,4,'bin',null,{road:1});A.trees(2,6,['#5cb85c','#ff8fab'],{ok:(x,y)=>!inRect(cafe,x,y,30)});
  A.items('icecream2',3,2);A.items('hotdog',2,2);A.items('popcorn',2,2);A.items('bballoon',1,2);A.items('teddy',1,2);A.stars(2);
  for(let i=0;i<18;i++)A.walker(main,{lat:(R()-.5)*70,dog:false});for(let i=0;i<5;i++)A.walker([[-60,1200],[700,1250],[1660,1180]],{lat:(R()-.5)*40});A.birds(4)}};

/* ===================== Farm Market ===================== */
const MARKET={id:'market',name:'Farm Market',emoji:'🍎',seed:71,W:1600,H:2400,areas:['Market Stalls','Orchard','Hay Barn'],bg:'#b9dd84',
 build(sc,A){const {R,D}=A;
  const lane=[[800,-60],[860,420],[740,900],[860,1400],[740,1900],[820,2460]];A.road(lane,130,'#e6cfa2');A.road([[-60,560],[1660,600]],70,'#e6cfa2');
  const sq={x:120,y:90,w:1360,h:600},barn={x:1180,y:1950},pond={x:380,y:2000,rx:200,ry:120};
  sc.land=(x,y,m)=>A.nearRoad(x,y).d>m*.6&&!inEll(pond,x,y,m)&&!(Math.abs(x-barn.x)<150+m&&Math.abs(y-barn.y)<120+m);
  const tufts=[];for(let i=0;i<600;i++)tufts.push([R()*sc.W,R()*sc.H]);
  const rows=[];for(let i=0;i<5;i++)rows.push(1700+i*60);
  sc.ground=(X)=>{X.fillStyle=sc.bg;X.fillRect(0,0,sc.W,sc.H);for(const [x,y] of tufts){X.save();X.translate(x,y);SP.grassTuft({c:'#9cc96a'});X.restore()}
    ART.B();ART.RR(sq.x,sq.y,sq.w,sq.h,30);ART.FS('#efe2c8',2.6);ART.roads(sc.roads);ART.B();ART.BL(pond.x,pond.y,pond.rx,6,.05,1,pond.ry);ART.FS('#7cc8e8',3);
    for(const y of rows){ART.B();ART.RR(1000,y-14,520,28,12);ART.FS('#9a6a42',2)}};
  /* --- area 0: market stalls --- */
  const lbl=['APPLES','BERRIES','VEGGIES','BREAD','HONEY','FLOWERS','JAMS','EGGS'];
  lbl.forEach((l,i)=>{const x=260+(i%4)*360,y=200+(i/4|0)*240;D('stall',x,y,{c:['#e94b4b','#9b6dd6','#5cb85c','#f78c3b','#ffd23f','#ff8fab','#e94b4b','#4a90e2'][i],label:l,w:170,h:60});
    for(let k=0;k<3;k++)D('crate',x-50+k*50,y+70,{c:['#e94b4b','#9b6dd6','#f78c3b','#c98d52','#ffd23f','#ff8fab','#b5462d','#ffffff'][i],cr:0})});
  for(let i=0;i<12;i++)D('person',220+R()*1200,300+R()*360,{o:A.person({back:R()<.5})});
  for(let x=140;x<1500;x+=280)D('bunting',x,120,{dx:260,dy:0,sag:20});
  A.trees(0,6,['#5cb85c','#6cc04a'],{ok:(x,y)=>!inRect(sq,x,y,40)});A.on(0,6,'bush',['#4ea64a','#5cb85c'],{ok:(x,y)=>!inRect(sq,x,y,10)});A.on(0,4,'dog',null,{o:()=>({o:A.dogo()})});
  A.items('apple',3,0);A.items('carrot',2,0);A.items('pumpkin',1,0);A.items('bucket',1,0);A.stars(0);
  /* --- area 1: orchard --- */
  for(let r=0;r<4;r++)for(let c=0;c<6;c++){const x=160+c*240+(r%2)*100,y=900+r*170;if(A.nearRoad(x,y).d<60)continue;D('tree',x,y,{r:48,c:A.pick(['#5cb85c','#6cc04a','#4ea64a']),cr:40,b:1});
    for(let k=0;k<5;k++)D('apple',x+Math.cos(k*1.3)*26,y+Math.sin(k*1.3)*22-4,{c:A.pick(['#e94b4b','#ff5d5d','#ffd23f']),s:.6,cr:0})}
  A.on(1,6,'basket',null,{r:14});A.on(1,8,'person',null,{o:()=>({o:A.person({})})});A.on(1,5,'crate',['#e94b4b','#ffd23f']);A.on(1,20,'flower',['#ffffff','#ffd23f']);
  A.items('apple',4,1);A.items('pumpkin',1,1);A.items('bucket',1,1);A.items('carrot',1,1);A.stars(1);
  /* --- area 2: hay barn --- */
  D('house',barn.x,barn.y,{w:260,h:200,c:'#c0392b',r2:'#8e2a20',cr:0});D('tractor',barn.x-240,barn.y+120,{c:'#2e9a4a'});
  for(let i=0;i<9;i++)D('hay',820+R()*240,1980+R()*360,{cr:20});
  for(const y of rows)for(let x=1020;x<1520;x+=46)D('carrot',x,y-6,{a:-1.2,s:.8,cr:0});
  for(let i=0;i<5;i++){const ph=R()*6,rx=60+R()*80,ry=30+R()*40,v=(.15+R()*.1)*(R()<.5?1:-1);sc.movers.push({k:'duck',o:{c:'#ffffff',w:1},at:T=>{const a=T*v+ph;return {x:pond.x+Math.cos(a)*rx,y:pond.y+Math.sin(a)*ry,dx:-Math.sin(a)*Math.sign(v),dy:0}}})}
  for(let i=0;i<8;i++)D('reeds',pond.x+Math.cos(i)*(pond.rx+6),pond.y+Math.sin(i)*(pond.ry+6),{cr:4});
  A.on(2,6,'person',null,{o:()=>({o:A.person({})})});A.on(2,4,'dog',null,{o:()=>({o:A.dogo()})});A.trees(2,6,['#5cb85c','#6cc04a']);A.on(2,10,'bush',['#4ea64a']);
  A.items('carrot',3,2);A.items('pumpkin',2,2);A.items('apple',1,2);A.items('duckling',1,2,{ok:(x,y)=>sc.land(x,y,10)});A.stars(2);
  for(let i=0;i<20;i++)A.walker(lane,{lat:(R()-.5)*80,dog:i%5===0});for(let i=0;i<5;i++)A.walker([[-60,560],[1660,600]],{lat:(R()-.5)*40});A.butterflies(1,6,['#ffd23f','#ffffff','#ff8fab']);A.birds(4)}};

/* ===================== Snowy Village ===================== */
const SNOW={id:'snow',name:'Snowy Village',emoji:'⛄',seed:97,W:1600,H:2400,areas:['Village Square','Ice Rink','Sledding Hill'],bg:'#f2f6fb',
 build(sc,A){const {R,D}=A;
  const street=[[800,-60],[760,400],[860,800],[760,1250],[840,1650],[780,2460]];A.road(street,120,'#d7dee8');A.road([[-60,520],[1660,560]],70,'#d7dee8');
  const rink={x:1140,y:1200,w:520,h:280},hill={x:800,y:2050,rx:640,ry:300};
  sc.land=(x,y,m)=>A.nearRoad(x,y).d>m*.6&&!inRect({x:rink.x-rink.w/2,y:rink.y-rink.h/2,w:rink.w,h:rink.h},x,y,m);
  const flakes=[];for(let i=0;i<500;i++)flakes.push([R()*sc.W,R()*sc.H,1+R()*2.4]);
  sc.ground=(X)=>{X.fillStyle=sc.bg;X.fillRect(0,0,sc.W,sc.H);ART.B();ART.E(hill.x,hill.y,hill.rx,hill.ry);ART.FS('#e6eef8',2.6);ART.B();ART.E(hill.x,hill.y-20,hill.rx*.6,hill.ry*.55);ART.F('#ffffff');
    X.fillStyle='#dfe7f2';for(const [x,y,r] of flakes){X.beginPath();X.arc(x,y,r,0,TAU);X.fill()}ART.roads(sc.roads)};
  sc.fx=(X,T)=>{X.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<120;i++){const x=(i*137+Math.sin(T*.6+i)*30)%sc.W,y=((i*263)+T*40)%sc.H;X.beginPath();X.arc(x,y,2.2,0,TAU);X.fill()}};
  /* --- area 0: village square --- */
  const hs=[[220,200],[520,180],[1100,190],[1400,210],[250,700],[1350,720]];
  hs.forEach(([x,y],i)=>D('house',x,y,{w:170,h:120,c:A.pick(['#f2e3c9','#ffd6a5','#cfe3f5','#e8d7b8']),r2:A.pick(['#b5462d','#3d5a80','#2f8a5b']),snow:1,lit:1,wreath:i%2,cr:20}));
  D('xtree',800,560,{r:70,cr:30});for(let i=0;i<6;i++)D('present',740+i*24,610,{c:A.pick(['#e94b4b','#4a90e2','#5cb85c','#ffd23f']),c2:'#ffffff',cr:0});
  D('stall',540,440,{c:'#e94b4b',label:'COCOA',w:130,h:56});D('stall',1060,440,{c:'#2f8a5b',label:'GIFTS',w:130,h:56});
  A.edge(0,'lamp',8,6,20);A.edge(0,'bench',3,8,30);A.trees(0,10,['#2f8a5b'],{kinds:['pine']});A.on(0,6,'snowman',['#e94b4b','#4a90e2','#5cb85c']);
  A.on(0,10,'person',null,{o:()=>({o:A.person({hat:A.pick(['#e94b4b','#4a90e2','#ffd23f'])})})});A.on(0,2,'dog',null,{o:()=>({o:A.dogo()})});
  for(let x=60;x<1600;x+=300)D('bunting',x,380,{dx:260,dy:10,sag:18,cs:['#e94b4b','#2f8a5b','#ffd23f','#ffffff']});
  A.items('mitten',2,0);A.items('candycane',2,0);A.items('present',1,0);A.items('beanie',2,0);A.stars(0);
  /* --- area 1: ice rink --- */
  D('rink',rink.x,rink.y,{w:rink.w,h:rink.h,cr:0,flat:true});
  for(let i=0;i<9;i++){const ph=R()*6,v=(.2+R()*.15)*(R()<.5?1:-1),rx=rink.w*.38*(.5+R()*.5),ry=rink.h*.34*(.5+R()*.5);sc.movers.push({k:'person',o:A.person({walk:1,hat:A.pick(['#e94b4b','#4a90e2','#ffd23f',null])}),at:T=>{const a=T*v+ph;return {x:rink.x+Math.cos(a)*rx,y:rink.y+Math.sin(a)*ry,dx:-Math.sin(a)*Math.sign(v),dy:Math.cos(a)*Math.sign(v)}}})}
  for(const [x,y] of [[300,1000],[420,1150],[280,1350],[520,1400]])D('house',x,y,{w:150,h:110,c:A.pick(['#f2e3c9','#cfe3f5']),r2:'#b5462d',snow:1,lit:1,cr:20});
  A.edge(1,'lamp',6,6,20);A.edge(1,'bench',4,8,30);A.trees(1,12,['#2f8a5b'],{kinds:['pine']});A.on(1,5,'snowman',['#ff8fab','#4a90e2']);A.on(1,8,'person',null,{o:()=>({o:A.person({hat:'#e94b4b'})})});
  A.items('mitten',2,1);A.items('candycane',1,1);A.items('beanie',1,1);A.scat(2,1,(x,y)=>A.I('beanie',x,y,1),{item:1,free:false,ok:(x,y)=>inRect({x:rink.x-rink.w/2+30,y:rink.y-rink.h/2+30,w:rink.w-60,h:rink.h-60},x,y)});A.stars(1);
  /* --- area 2: sledding hill --- */
  for(let i=0;i<7;i++){const ph=i/7,x0=300+i*150;sc.movers.push({k:'sled',o:{c:A.pick(['#e94b4b','#4a90e2','#ffd23f','#5cb85c'])},at:T=>{const k=(T*.06+ph)%1;return {x:x0+k*80,y:1820+k*440,dx:1,dy:1}}});
    sc.movers.push({k:'person',o:A.person({sit:1}),at:T=>{const k=(T*.06+ph)%1;return {x:x0+k*80,y:1814+k*440,dx:1,dy:0}}})}
  A.trees(2,14,['#2f8a5b'],{kinds:['pine'],ok:(x,y)=>!inEll(hill,x,y,-80)});A.on(2,6,'snowman',['#e94b4b','#ffd23f']);A.on(2,6,'sled',['#e94b4b','#4a90e2'],{o:()=>({a:(R()-.5)})});
  A.on(2,6,'person',null,{o:()=>({o:A.person({wave:1,hat:'#4a90e2'})})});
  A.items('mitten',2,2);A.items('candycane',2,2);A.items('present',2,2);A.items('beanie',1,2);A.stars(2);
  for(let i=0;i<16;i++)A.walker(street,{lat:(R()-.5)*70,dog:i%5===0,p:{hat:A.pick(['#e94b4b','#4a90e2','#ffd23f','#5cb85c'])}});A.birds(2)}};

const DEFS=[PARK,BEACH,FAIR,ZOO,MARKET,SNOW,PARTY];
const built={};
window.MAPS={TYPES,list:DEFS.map(d=>({id:d.id,name:d.name,emoji:d.emoji,party:d.party,areas:d.areas})),get(id){if(!built[id])built[id]=make(DEFS.find(d=>d.id===id));return built[id]}};
})();
