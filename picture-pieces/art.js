/* Picture Pieces artwork: every picture is painted in code (original art, no photos).
   PP_ART.draw(id, ctx, size) paints picture `id` into a size × size square. */
(function(){
  let X,R;
  const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
  const rnd=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
  const lg=(x0,y0,x1,y1,stops)=>{const g=X.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g};
  const rg=(x,y,r0,r1,stops)=>{const g=X.createRadialGradient(x,y,r0,x,y,r1);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g};
  const rect=(x,y,w,h,f)=>{X.fillStyle=f;X.fillRect(x,y,w,h)};
  const circ=(x,y,r,f)=>{X.fillStyle=f;X.beginPath();X.arc(x,y,r,0,7);X.fill()};
  const ell=(x,y,rx,ry,f,a=0)=>{X.fillStyle=f;X.beginPath();X.ellipse(x,y,rx,ry,a,0,7);X.fill()};
  const poly=(pts,f)=>{X.fillStyle=f;X.beginPath();pts.forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));X.closePath();X.fill()};
  const rrect=(x,y,w,h,r,f)=>{X.fillStyle=f;X.beginPath();X.roundRect?X.roundRect(x,y,w,h,r):X.rect(x,y,w,h);X.fill()};
  const sky=(c)=>rect(0,0,1000,1000,lg(0,0,0,1000,c));
  // a wavy ridge from left to right, filled down to the bottom
  function ridge(y,amp,f,step=40,jag=0){const pts=[[0,1000],[0,y]];let ph=R()*9;for(let x=0;x<=1000;x+=step){pts.push([x,y+Math.sin(x/140+ph)*amp+Math.sin(x/53+ph*2)*amp*.4+rnd(-jag,jag)])}pts.push([1000,1000]);poly(pts,f);return pts}
  function cloud(x,y,s,f='#ffffffee'){[[0,0,1],[-.8,.2,.7],[.8,.2,.75],[-.35,-.35,.7],[.4,-.3,.65]].forEach(([dx,dy,r])=>circ(x+dx*s,y+dy*s,r*s*.6,f))}
  function pine(x,y,h,f,trunk='#5b3a24'){rect(x-h*.04,y-h*.15,h*.08,h*.15,trunk);for(let i=0;i<3;i++){const t=y-h*.12-i*h*.26,w=h*(.32-i*.07);poly([[x-w,t],[x+w,t],[x,t-h*.42]],f)}}
  function tree(x,y,r,f,trunk='#6b4426'){rect(x-r*.12,y-r*.2,r*.24,r*1.1,trunk);circ(x,y-r*.4,r,f);circ(x-r*.6,y-r*.1,r*.7,f);circ(x+r*.6,y-r*.1,r*.7,f);circ(x-r*.25,y-r*.8,r*.5,'#ffffff22')}
  function house(x,y,w,h,wall,roof,door='#7a4b2a'){rect(x,y-h,w,h,wall);poly([[x-w*.1,y-h],[x+w*1.1,y-h],[x+w/2,y-h-w*.55]],roof);rect(x+w*.4,y-h*.45,w*.2,h*.45,door);
    rect(x+w*.12,y-h*.8,w*.2,h*.22,'#bfe3ff');rect(x+w*.68,y-h*.8,w*.2,h*.22,'#bfe3ff');rect(x+w*.12,y-h*.8,w*.2,h*.03,'#fff');}
  function stars(n,maxY,col='#fff'){for(let i=0;i<n;i++)circ(rnd(0,1000),rnd(0,maxY),rnd(.6,2.4),col)}
  function flower(x,y,r,petal,mid='#ffd23f'){for(let i=0;i<5;i++){const a=i/5*6.283;circ(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.75,petal)}circ(x,y,r*.6,mid)}
  function butterfly(x,y,s,c1,c2){X.save();X.translate(x,y);X.rotate(rnd(-.5,.5));ell(-s*.55,-s*.35,s*.55,s*.45,c1,-.4);ell(s*.55,-s*.35,s*.55,s*.45,c1,.4);ell(-s*.4,s*.35,s*.35,s*.3,c2,.4);ell(s*.4,s*.35,s*.35,s*.3,c2,-.4);ell(0,0,s*.1,s*.55,'#2b2b2b');X.restore()}
  function fish(x,y,s,c,stripe,dir=1){X.save();X.translate(x,y);X.scale(dir,1);ell(0,0,s,s*.55,c);poly([[-s*.8,0],[-s*1.5,-s*.55],[-s*1.5,s*.55]],c);
    if(stripe){X.save();X.beginPath();X.ellipse(0,0,s,s*.55,0,0,7);X.clip();rect(-s*.25,-s,s*.22,s*2,stripe);rect(s*.3,-s,s*.15,s*2,stripe);X.restore()}
    circ(s*.55,-s*.1,s*.13,'#fff');circ(s*.58,-s*.1,s*.07,'#111');X.restore()}
  function balloon(x,y,r,c,str='#ffffff99'){X.strokeStyle=str;X.lineWidth=2;X.beginPath();X.moveTo(x,y+r*1.15);X.quadraticCurveTo(x+rnd(-20,20),y+r*2,x+rnd(-10,10),y+r*3);X.stroke();ell(x,y,r*.86,r*1.05,c);poly([[x,y+r],[x-r*.15,y+r*1.18],[x+r*.15,y+r*1.18]],c);ell(x-r*.3,y-r*.4,r*.18,r*.3,'#ffffff66',-.4)}

  const P={};
  P.alpine=()=>{sky(['#7f86e0','#c6a3e6','#ffc6a8']);cloud(780,140,60,'#ffffffaa');cloud(200,110,45,'#ffffff99');
    // jagged peaks with snow
    for(const [base,amp,c1,c2] of [[470,230,'#a59ad6','#e8b5c4'],[520,170,'#8e86c8','#d9a3b8']]){const pts=[[0,1000],[0,base]];for(let x=0;x<=1000;x+=rnd(25,60)){pts.push([x,base-R()*amp*(.4+.6*Math.abs(Math.sin(x/160)))])}pts.push([1000,base],[1000,1000]);
      poly(pts,lg(0,base-amp,0,base,[c2,c1]));X.save();X.beginPath();pts.forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));X.clip();
      for(let i=1;i<pts.length-2;i++){const [x,y]=pts[i];if(y<base-amp*.45)poly([[x,y],[x-28,y+50],[x-6,y+40],[x+8,y+58],[x+26,y+44]],'#ffffffd0')}X.restore()}
    const f1=ridge(560,30,'#2f3f8a',20);for(let i=0;i<220;i++){const x=rnd(0,1000),y=rnd(565,720);pine(x,y+30,rnd(26,44),pick(['#1f5130','#245c38','#173d2a','#2c6b3f']))}
    ridge(700,40,lg(0,680,0,1000,['#7cc24f','#b8d94a','#e8c93a']),25);
    ridge(820,30,lg(0,800,0,1000,['#a7d64a','#f1cf3a']),25);
    for(let i=0;i<40;i++){const x=rnd(0,1000),y=rnd(690,760);pine(x,y,rnd(30,55),pick(['#2c6b3f','#3d8048','#1f5130']))}
    X.strokeStyle='#cdbb9c';X.lineWidth=16;X.beginPath();X.moveTo(-10,990);X.bezierCurveTo(300,880,350,830,520,790);X.bezierCurveTo(640,760,600,740,700,720);X.stroke();
    [[300,790,80,46,'#fff4e4','#a0522d'],[400,805,60,40,'#ffffff','#7a3b22'],[620,775,70,44,'#f2e3c9','#5b5e7a'],[720,760,56,36,'#ffffff','#a0522d'],[180,770,50,34,'#f9e7cf','#7a3b22'],[830,770,60,38,'#fff','#4c5a8a']].forEach(a=>house(...a));
    rect(520,700,48,90,'#f6f3ef');poly([[510,700],[578,700],[544,610]],'#6b6f8f');poly([[534,700],[554,700],[544,560]],'#555a78');circ(544,720,8,'#3d4a6b');
    for(let i=0;i<70;i++)tree(rnd(0,1000),rnd(800,1000),rnd(10,20),pick(['#f2b134','#e8892c','#d9c43a','#8fbf3d']));
    for(let i=0;i<260;i++)circ(rnd(0,1000),rnd(850,1000),rnd(2,4),pick(['#fff7a8','#ffffff','#ffd2e0','#ffe066']))};

  P.seaside=()=>{sky(['#5ec8f2','#bfe9ff']);circ(820,150,70,'#ffe066');circ(820,150,95,'#ffe06633');cloud(250,140,55);cloud(560,90,40);cloud(950,260,35);
    rect(0,430,1000,240,lg(0,430,0,670,['#1679b8','#2fb3cf','#6fe0d6']));
    for(let i=0;i<140;i++){X.strokeStyle='#ffffff'+pick(['55','88','bb']);X.lineWidth=2;const x=rnd(0,1000),y=rnd(440,660);X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+12,y-5,x+24,y);X.stroke()}
    for(const [x,y,s,c] of [[200,470,1,'#e94f37'],[640,500,.8,'#ffffff'],[860,450,.6,'#ffb627']]){poly([[x-50*s,y],[x+60*s,y],[x+45*s,y+22*s],[x-38*s,y+22*s]],'#7b4b2a');poly([[x+5*s,y-5*s],[x+5*s,y-120*s],[x+70*s,y-10*s]],c);poly([[x-5*s,y-5*s],[x-5*s,y-95*s],[x-55*s,y-10*s]],'#fff')}
    ridge(650,18,lg(0,640,0,1000,['#f7e0a3','#eccb83']),30);
    for(let i=0;i<500;i++)circ(rnd(0,1000),rnd(660,1000),rnd(1,2.5),pick(['#d9b26a','#fff3cf','#caa060']));
    X.strokeStyle='#ffffffcc';X.lineWidth=6;X.beginPath();for(let x=0;x<=1000;x+=10)X.lineTo(x,656+Math.sin(x/30)*6);X.stroke();
    for(const [x,y,c1,c2] of [[180,770,'#ff5d8f','#fff'],[520,820,'#3fa7f5','#ffe066'],[820,760,'#7bd389','#fff']]){X.save();X.translate(x,y);rect(-3,-140,6,180,'#ccc');for(let k=0;k<8;k++){X.beginPath();X.moveTo(0,-140);X.arc(0,-140,110,Math.PI+k*Math.PI/8,Math.PI+(k+1)*Math.PI/8);X.closePath();X.fillStyle=k%2?c1:c2;X.fill()}X.restore();
      rrect(x-70,y+30,120,60,8,pick(['#ff9f1c','#a06cd5','#2ec4b6','#ffbf69']));for(let s=0;s<3;s++)rect(x-70,y+40+s*18,120,6,'#ffffff88')}
    // sandcastle
    rect(330,860,140,70,'#e4bd73');for(let i=0;i<4;i++)rect(330+i*40,840,20,24,'#e4bd73');rect(380,800,40,60,'#d9ae62');for(let i=0;i<2;i++)rect(380+i*24,788,16,16,'#d9ae62');rect(390,890,20,40,'#b98b47');poly([[400,800],[400,760],[430,770]],'#e94f37');
    circ(700,930,38,'#fff');X.save();X.beginPath();X.arc(700,930,38,0,7);X.clip();rect(662,892,26,80,'#e94f37');rect(712,892,26,80,'#3fa7f5');X.restore();
    for(let i=0;i<6;i++){const x=rnd(100,900),y=rnd(200,380);X.strokeStyle='#33415c';X.lineWidth=3;X.beginPath();X.moveTo(x-16,y);X.quadraticCurveTo(x-8,y-10,x,y);X.quadraticCurveTo(x+8,y-10,x+16,y);X.stroke()}
    for(let i=0;i<8;i++){const x=rnd(50,950),y=rnd(880,990);poly([[x,y],[x+18,y-6],[x+30,y+8],[x+8,y+14]],pick(['#ff9eb5','#ffd6a5','#f5f5f5']))}};

  P.balloons=()=>{sky(['#ffb48a','#ffd9a0','#bde3ff']);circ(170,700,120,'#fff3c4aa');cloud(700,220,50,'#ffffffcc');cloud(300,300,40,'#ffffffaa');
    // patchwork fields
    const cols=['#8bc34a','#cddc39','#ffca28','#7cb342','#aed581','#e6a23c','#9ccc65','#c0ca33'];for(let r=0;r<6;r++)for(let c=0;c<8;c++){const y0=720+r*r*6+r*30,y1=720+(r+1)*(r+1)*6+(r+1)*30,sk=(c-4)*30;
      poly([[c*125+sk*(y0-700)/300,y0],[(c+1)*125+sk*(y0-700)/300,y0],[(c+1)*125+sk*(y1-700)/300,y1],[c*125+sk*(y1-700)/300,y1]],pick(cols))}
    for(let i=0;i<60;i++)tree(rnd(0,1000),rnd(740,990),rnd(8,16),pick(['#2e7d32','#388e3c','#1b5e20']));
    const B=[[200,260,90],[470,170,120],[760,330,100],[620,560,70],[330,520,60],[880,140,55],[100,480,45],[520,400,40],[930,520,40]];
    const pal=[['#e63946','#ffd166'],['#118ab2','#ffffff'],['#06d6a0','#f78c6b'],['#8338ec','#ffbe0b'],['#ff006e','#3a86ff'],['#fb5607','#ffffff'],['#2a9d8f','#e9c46a'],['#ef476f','#06d6a0'],['#264653','#f4a261']];
    B.forEach(([x,y,r],i)=>{const [a,b]=pal[i%pal.length];X.save();X.beginPath();X.ellipse(x,y,r*.9,r,0,0,7);X.clip();for(let k=-4;k<4;k++){ell(x+k*r*.22+r*.11,y,r*.12,r,k%2?a:b)}rect(x-r,y-r*.25,r*2,r*.12,'#ffffff55');X.restore();
      poly([[x-r*.55,y+r*.8],[x+r*.55,y+r*.8],[x+r*.2,y+r*1.25],[x-r*.2,y+r*1.25]],a);X.strokeStyle='#5d4037';X.lineWidth=2;X.beginPath();X.moveTo(x-r*.2,y+r*1.25);X.lineTo(x-r*.15,y+r*1.45);X.moveTo(x+r*.2,y+r*1.25);X.lineTo(x+r*.15,y+r*1.45);X.stroke();rrect(x-r*.17,y+r*1.42,r*.34,r*.22,3,'#8d6e63')})};

  P.reef=()=>{rect(0,0,1000,1000,lg(0,0,0,1000,['#4fc3f7','#0277bd','#01579b']));
    X.save();X.globalAlpha=.18;for(let i=0;i<7;i++){const x=rnd(0,1000);poly([[x,0],[x+60,0],[x+260,1000],[x+120,1000]],'#ffffff')}X.restore();
    ridge(820,25,lg(0,800,0,1000,['#f3d9a4','#d9b77b']),30);
    for(let i=0;i<14;i++){const x=rnd(0,1000),h=rnd(120,260);X.strokeStyle=pick(['#2e7d32','#43a047','#66bb6a']);X.lineWidth=rnd(8,14);X.lineCap='round';X.beginPath();X.moveTo(x,900);for(let y=900;y>900-h;y-=20)X.lineTo(x+Math.sin(y/30+i)*14,y);X.stroke()}
    const branch=(x,y,len,a,w,c,d)=>{if(d>5||len<8)return;const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;X.strokeStyle=c;X.lineWidth=w;X.lineCap='round';X.beginPath();X.moveTo(x,y);X.lineTo(x2,y2);X.stroke();
      branch(x2,y2,len*.75,a-rnd(.2,.6),w*.75,c,d+1);branch(x2,y2,len*.75,a+rnd(.2,.6),w*.75,c,d+1)};
    for(let i=0;i<9;i++)branch(rnd(30,970),rnd(860,960),rnd(50,80),-Math.PI/2,rnd(10,16),pick(['#ff7043','#ec407a','#ffca28','#ab47bc','#ff8a65']),0);
    for(let i=0;i<8;i++){const x=rnd(0,1000),y=rnd(870,980),r=rnd(25,45);ell(x,y,r,r*.6,pick(['#f06292','#ba68c8','#4db6ac','#ffb74d']));for(let k=0;k<10;k++){const a=Math.PI+k/9*Math.PI;circ(x+Math.cos(a)*r,y+Math.sin(a)*r*.7,6,'#ffffffaa')}}
    // turtle
    X.save();X.translate(650,320);X.rotate(-.2);ell(0,0,110,75,'#6d8b3a');for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)ell(i*45,j*28,20,14,'#8fae52');ell(135,-10,38,28,'#a1c46a');circ(150,-18,6,'#111');ell(-60,70,40,16,'#a1c46a',.6);ell(70,75,45,16,'#a1c46a',-.6);ell(70,-75,48,16,'#a1c46a',.6);ell(-55,-70,36,14,'#a1c46a',-.6);X.restore();
    for(let i=0;i<26;i++){const s=rnd(16,38);fish(rnd(40,960),rnd(100,780),s,pick(['#ff9800','#ffeb3b','#e91e63','#00e5ff','#7c4dff','#ff5722','#76ff03']),pick([null,'#ffffff','#222222']),R()<.5?1:-1)}
    for(let i=0;i<70;i++){const r=rnd(3,12);X.strokeStyle='#ffffff88';X.lineWidth=2;X.beginPath();X.arc(rnd(0,1000),rnd(0,850),r,0,7);X.stroke()}};

  P.space=()=>{rect(0,0,1000,1000,'#0b0a2a');for(const [x,y,r,c] of [[250,300,420,'#7b2ff755'],[760,640,460,'#f107a355'],[600,200,300,'#00b4d855'],[200,800,320,'#ff9f1c33']])rect(0,0,1000,1000,rg(x,y,0,r,[c,'#00000000']));
    stars(500,1000);for(let i=0;i<25;i++){const x=rnd(0,1000),y=rnd(0,1000),s=rnd(4,9);X.strokeStyle='#fff';X.lineWidth=1.5;X.beginPath();X.moveTo(x-s,y);X.lineTo(x+s,y);X.moveTo(x,y-s);X.lineTo(x,y+s);X.stroke()}
    circ(780,240,140,lg(640,100,920,380,['#ffcf70','#ff7b54','#a2386c']));X.save();X.beginPath();X.arc(780,240,140,0,7);X.clip();for(let i=0;i<7;i++)rect(600,130+i*38,400,14,'#ffffff22');X.restore();
    X.strokeStyle='#ffe3b3cc';X.lineWidth=14;X.beginPath();X.ellipse(780,240,230,50,-.3,0,7);X.stroke();X.strokeStyle='#c98bb9aa';X.lineWidth=6;X.beginPath();X.ellipse(780,240,260,60,-.3,0,7);X.stroke();
    circ(180,780,110,lg(80,680,280,880,['#9be7ff','#2e86de','#1b3f8b']));for(let i=0;i<5;i++)ell(150+rnd(-60,60),780+rnd(-60,60),rnd(20,40),rnd(10,20),'#5fd068aa',rnd(0,3));
    circ(240,180,60,'#d6d6e0');for(let i=0;i<9;i++)circ(240+rnd(-40,40),180+rnd(-40,40),rnd(5,12),'#b0b0c2');
    circ(890,860,40,'#ff6b6b');circ(90,420,26,'#ffd93d');
    // rocket
    X.save();X.translate(520,560);X.rotate(.55);ell(0,170,40,90,rg(0,140,5,90,['#fff7ae','#ffb703','#fb850000']));rrect(-50,-120,100,240,50,'#f1f1f1');poly([[-50,-60],[0,-200],[50,-60]],'#e63946');
    circ(0,-30,28,'#457b9d');circ(0,-30,18,'#a8dadc');poly([[-50,60],[-95,140],[-50,120]],'#e63946');poly([[50,60],[95,140],[50,120]],'#e63946');rect(-8,40,16,90,'#e63946');X.restore()};

  P.candy=()=>{sky(['#ffc8dd','#ffafcc','#cdb4db']);
    const rb=['#ff595e','#ff924c','#ffca3a','#8ac926','#1982c4','#6a4c93'];rb.forEach((c,i)=>{X.strokeStyle=c;X.lineWidth=26;X.beginPath();X.arc(500,700,430-i*26,Math.PI,0);X.stroke()});
    cloud(180,240,70);cloud(820,200,60);cloud(500,120,45);
    ridge(700,22,'#a0e7a0',25);ridge(780,18,'#7fd67f',25);
    for(let i=0;i<9;i++){const x=60+i*110+rnd(-20,20),y=rnd(690,740);rect(x-5,y,10,110,'#fff');circ(x,y-10,40,pick(['#ff6b9d','#c77dff','#ffd166','#06d6a0','#4cc9f0']));X.strokeStyle='#ffffffaa';X.lineWidth=6;X.beginPath();X.arc(x,y-10,24,0,4.5);X.stroke()}
    for(const [x,w,h,c] of [[60,180,170,'#c68b59'],[300,160,200,'#e8a87c'],[520,200,160,'#c68b59'],[760,180,190,'#d4a373']]){const y=960;rect(x,y-h,w,h,c);poly([[x-20,y-h],[x+w+20,y-h],[x+w/2,y-h-110]],'#fff0f6');
      for(let k=0;k<6;k++)circ(x-10+k*(w+20)/5,y-h,12,'#fff0f6');rrect(x+w*.38,y-h*.5,w*.24,h*.5,10,'#ff6b9d');rrect(x+w*.1,y-h*.8,w*.22,w*.22,8,'#bde0fe');rrect(x+w*.68,y-h*.8,w*.22,w*.22,8,'#bde0fe');
      for(let k=0;k<8;k++)circ(x+rnd(10,w-10),y-h+rnd(10,h-20),5,pick(['#ff595e','#ffca3a','#8ac926','#1982c4']))}
    for(let x=10;x<1000;x+=50){X.save();X.translate(x,1000);rect(-6,-80,12,80,'#fff');for(let k=0;k<4;k++)poly([[-6,-80+k*20],[6,-88+k*20],[6,-78+k*20],[-6,-70+k*20]],'#e63946');X.restore()}
    for(let i=0;i<30;i++)circ(rnd(0,1000),rnd(0,600),rnd(3,7),pick(['#ffffff','#fff3b0','#caffbf']))};

  P.autumn=()=>{sky(['#ffd6a5','#fdffb6']);circ(800,170,80,'#ffb347');
    for(let k=0;k<3;k++){const base=520+k*90;for(let i=0;i<18;i++){const x=rnd(-40,1040);tree(x,base,rnd(40,70)-k*5,pick(k===0?['#f4a261','#e9c46a','#e76f51']:['#d62828','#f77f00','#fcbf49','#e85d04','#9d0208']))}}
    ridge(760,20,lg(0,740,0,1000,['#bc6c25','#8a4b16']),30);
    X.strokeStyle='#4ea8de';X.lineWidth=60;X.lineCap='round';X.beginPath();X.moveTo(1050,760);X.bezierCurveTo(700,800,800,900,400,1050);X.stroke();X.strokeStyle='#90e0ef';X.lineWidth=8;X.beginPath();X.moveTo(1000,770);X.bezierCurveTo(700,810,780,900,420,1040);X.stroke();
    for(let i=0;i<300;i++){X.save();X.translate(rnd(0,1000),rnd(760,1000));X.rotate(rnd(0,6));ell(0,0,9,5,pick(['#d62828','#f77f00','#fcbf49','#e85d04','#a44a3f']));X.restore()}
    for(const [x,y,s] of [[120,900,1],[200,930,.7],[700,930,.8],[880,880,1.1]]){rect(x-8*s,y-40*s,16*s,40*s,'#f1e3c8');ell(x,y-40*s,40*s,26*s,'#d62828');X.save();X.beginPath();X.ellipse(x,y-40*s,40*s,26*s,0,Math.PI,0);X.clip();for(let k=0;k<6;k++)circ(x+rnd(-30,30)*s,y-48*s+rnd(-12,6)*s,5*s,'#fff');X.restore()}
    // fox
    X.save();X.translate(420,820);ell(0,0,90,50,'#e8742a');ell(-120,-10,80,26,'#e8742a',-.5);ell(-175,-40,22,14,'#fff',-.5);ell(80,-60,48,40,'#e8742a');poly([[55,-90],[70,-140],[90,-95]],'#e8742a');poly([[95,-95],[115,-140],[125,-85]],'#e8742a');
    ell(118,-48,30,18,'#fff');circ(140,-50,7,'#222');circ(95,-68,6,'#222');ell(20,20,30,16,'#fff');for(const x of [-50,-15,30,60])rect(x,30,14,45,'#5a2d0c');X.restore();
    for(let i=0;i<40;i++){X.save();X.translate(rnd(0,1000),rnd(0,700));X.rotate(rnd(0,6));ell(0,0,8,4,pick(['#f77f00','#d62828','#fcbf49']));X.restore()}};

  P.city=()=>{rect(0,0,1000,1000,lg(0,0,0,700,['#0b1026','#1b1f4b','#3a2d6b']));stars(220,500);
    const burst=(x,y,r,c)=>{for(let i=0;i<36;i++){const a=i/36*6.283,l=r*rnd(.7,1);X.strokeStyle=c;X.lineWidth=3;X.beginPath();X.moveTo(x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.2);X.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);X.stroke();circ(x+Math.cos(a)*l,y+Math.sin(a)*l,3.5,'#fff')}circ(x,y,r*.15,c)};
    burst(220,200,140,'#ff4d6d');burst(560,140,110,'#ffd60a');burst(820,250,150,'#4cc9f0');burst(400,330,80,'#b5179e');burst(700,420,70,'#80ffdb');burst(90,420,60,'#f8961e');
    // bridge arch
    X.strokeStyle='#8d99ae';X.lineWidth=14;X.beginPath();X.moveTo(-40,640);X.quadraticCurveTo(250,420,560,640);X.stroke();X.lineWidth=4;for(let x=0;x<540;x+=30){const t=(x+40)/600,y=640-(1-Math.pow(2*t-1,2))*220*1.0+0;X.beginPath();X.moveTo(x,y);X.lineTo(x,640);X.stroke()}rect(-40,630,620,16,'#5c677d');
    let x=480;while(x<1000){const w=rnd(40,90),h=rnd(120,330);rect(x,650-h,w,h,pick(['#22223b','#2b2d42','#1d1e33','#3d405b']));for(let yy=650-h+12;yy<640;yy+=18)for(let xx=x+8;xx<x+w-8;xx+=14)if(R()<.55)rect(xx,yy,7,9,pick(['#ffd166','#ffe8a3','#f6bd60']));x+=w+rnd(2,10)}
    rect(0,650,1000,350,lg(0,650,0,1000,['#1b2a5a','#0b1026']));
    for(let i=0;i<260;i++){const xx=rnd(0,1000),yy=rnd(655,1000);rect(xx,yy,rnd(10,40),2,pick(['#ffd16677','#ff4d6d66','#4cc9f066','#ffffff44']))}
    for(let i=0;i<6;i++){const bx=rnd(50,900),by=rnd(760,950);poly([[bx,by],[bx+90,by],[bx+75,by+20],[bx+12,by+20]],'#e9ecef');rect(bx+25,by-18,40,18,'#adb5bd');for(let k=0;k<3;k++)circ(bx+32+k*12,by-9,3,'#ffd166')}};

  P.garden=()=>{sky(['#a0d8ff','#e0f4ff']);cloud(200,140,50);cloud(700,100,60);cloud(950,220,40);
    ridge(430,20,'#9ad27a',30);for(let i=0;i<10;i++)tree(rnd(0,1000),rnd(440,480),rnd(30,50),pick(['#4caf50','#66bb6a','#388e3c']));
    for(let x=-10;x<1010;x+=40){rect(x,450,26,130,'#fffaf0');poly([[x,450],[x+13,428],[x+26,450]],'#fffaf0')}rect(0,480,1000,12,'#f1e9da');rect(0,540,1000,12,'#f1e9da');
    rect(0,560,1000,440,lg(0,560,0,1000,['#58a84a','#2f7d32']));
    for(let i=0;i<1100;i++){const x=rnd(-10,1010),y=560+Math.pow(R(),.8)*440,s=4+(y-560)/440*16;X.strokeStyle='#2e7d32';X.lineWidth=2;X.beginPath();X.moveTo(x,y+s*2);X.lineTo(x,y);X.stroke();
      flower(x,y,s*.55,pick(['#ff4d6d','#ff9e00','#ffd60a','#c77dff','#ff70a6','#ffffff','#4cc9f0','#ff5400']),pick(['#ffd23f','#7b2cbf','#fff']))}
    for(let i=0;i<9;i++)butterfly(rnd(60,940),rnd(160,560),rnd(18,30),pick(['#ff9f1c','#7209b7','#4cc9f0','#f72585','#ffd60a']),pick(['#ffbf69','#b5179e','#4361ee']))};

  P.outback=()=>{sky(['#2b1055','#d53a9d','#ff8a3d','#ffd36b']);circ(500,600,110,'#fff1a8');stars(60,250);
    ridge(560,10,'#5a1e3d',40);
    poly([[160,640],[230,520],[420,500],[620,505],[780,520],[860,640]],lg(0,500,0,640,['#e3622a','#a33b1c']));for(let i=0;i<8;i++){X.strokeStyle='#7a2a1255';X.lineWidth=4;X.beginPath();const x=260+i*70;X.moveTo(x,520);X.quadraticCurveTo(x+15,580,x+5,640);X.stroke()}
    rect(0,640,1000,360,lg(0,640,0,1000,['#c1441d','#8c2f14','#5e1f0e']));
    for(let i=0;i<160;i++){const x=rnd(0,1000),y=rnd(660,1000),s=rnd(6,18)*(y-600)/300;for(let k=0;k<6;k++){X.strokeStyle=pick(['#c9b458','#a3a04a','#d8c26a']);X.lineWidth=2;X.beginPath();X.moveTo(x,y);X.lineTo(x+rnd(-s,s),y-s*rnd(.8,1.6));X.stroke()}}
    const gum=(x,y,h)=>{X.strokeStyle='#2a1020';X.lineWidth=h*.06;X.lineCap='round';X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+10,y-h*.5,x-10,y-h*.75);X.moveTo(x+4,y-h*.45);X.quadraticCurveTo(x+h*.2,y-h*.6,x+h*.3,y-h*.75);X.stroke();
      for(const [dx,dy,r] of [[-10,-.8,.22],[.3,-.8,.2],[.1,-.95,.18],[-.15,-.65,.15]])ell(x+(Math.abs(dx)>1?dx:dx*h),y+dy*h,r*h,r*h*.55,'#2a1020')};
    gum(90,980,330);gum(900,990,300);gum(760,760,120);
    const roo=(x,y,s)=>{X.save();X.translate(x,y);X.scale(s,s);const c='#2a1020';ell(0,0,24,36,c,.45);ell(-6,26,26,16,c);ell(24,-34,12,8,c,.2);poly([[18,-40],[16,-58],[24,-41]],c);poly([[24,-41],[26,-58],[30,-40]],c);
      X.strokeStyle=c;X.lineCap='round';X.lineWidth=7;X.beginPath();X.moveTo(-20,30);X.quadraticCurveTo(-60,40,-92,58);X.stroke();X.lineWidth=4;X.beginPath();X.moveTo(16,-10);X.lineTo(26,6);X.stroke();ell(6,42,22,5,c);X.restore()};
    roo(400,800,1.2);roo(540,780,.9);roo(650,820,.7)};

  P.party=()=>{rect(0,0,1000,1000,lg(0,0,0,1000,['#ffe5ec','#ffc2d1']));for(let y=0;y<700;y+=50)for(let x=(y/50%2)*25;x<1000;x+=50)circ(x,y,5,'#ffffffaa');
    const flags=(y,amp)=>{const cols=['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93','#ff924c'];X.strokeStyle='#7a5c61';X.lineWidth=3;X.beginPath();X.moveTo(0,y);X.quadraticCurveTo(500,y+amp,1000,y);X.stroke();
      for(let i=0;i<14;i++){const t=(i+.5)/14,x=t*1000,yy=y+2*t*(1-t)*amp;poly([[x-28,yy-2],[x+28,yy-2],[x,yy+52]],cols[i%cols.length])}};
    flags(40,120);
    X.fillStyle='#d6336c';X.font='800 78px "Baloo 2", Nunito, sans-serif';X.textAlign='center';X.fillText('HAPPY BIRTHDAY',500,280);X.fillStyle='#7048e8';X.font='800 120px "Baloo 2", Nunito, sans-serif';X.fillText('ANITA',500,380);
    for(const [x,y,c] of [[90,300,'#ff595e'],[180,420,'#ffca3a'],[860,300,'#1982c4'],[930,440,'#8ac926'],[780,170,'#6a4c93'],[230,170,'#ff924c']])balloon(x,y,55,c,'#7a5c6199');
    rect(0,820,1000,180,'#c9a27e');for(let x=0;x<1000;x+=80)rect(x,820,3,180,'#b08968');
    rrect(180,780,640,40,20,'#fff');ell(500,800,320,24,'#f1f3f5');
    rrect(330,640,340,160,18,'#f78fb3');rrect(330,640,340,40,18,'#fff0f6');for(let k=0;k<9;k++)ell(345+k*39,680,18,24,'#fff0f6');
    rrect(380,540,240,110,16,'#b197fc');rrect(380,540,240,30,14,'#fff');for(let k=0;k<7;k++)ell(392+k*36,570,15,18,'#fff');
    for(let k=0;k<5;k++){const x=420+k*40;rect(x-6,480,12,60,pick(['#4dabf7','#ffd43b','#69db7c','#ff8787']));ell(x,468,8,14,'#ffa94d');ell(x,472,4,7,'#ffe066')}
    for(let k=0;k<12;k++)circ(350+k*27,720,6,pick(['#ffd43b','#69db7c','#4dabf7','#fff']));
    for(const [x,w,h,c,rb] of [[120,120,110,'#4dabf7','#ffd43b'],[760,140,90,'#69db7c','#ff6b6b'],[880,90,120,'#ffa94d','#7048e8']]){rect(x,920-h,w,h,c);rect(x+w/2-8,920-h,16,h,rb);rect(x,920-h*.6,w,14,rb);ell(x+w/2-18,920-h-8,18,10,rb,-.4);ell(x+w/2+18,920-h-8,18,10,rb,.4)}
    for(let i=0;i<160;i++){X.save();X.translate(rnd(0,1000),rnd(0,1000));X.rotate(rnd(0,6));rect(-5,-2,10,4,pick(['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93']));X.restore()}};

  P.mosaic=()=>{const pts=[];for(let i=0;i<150;i++)pts.push([rnd(0,1000),rnd(0,1000)]);
    const pal=['#e63946','#f4a261','#e9c46a','#2a9d8f','#264653','#8338ec','#3a86ff','#ff006e','#ffbe0b','#06d6a0','#118ab2','#ef476f','#ffd166','#73d2de'];
    rect(0,0,1000,1000,'#1d1d1d');
    for(const [px,py] of pts){let cell=[[0,0],[1000,0],[1000,1000],[0,1000]];
      for(const [qx,qy] of pts){if(qx===px&&qy===py)continue;const mx=(px+qx)/2,my=(py+qy)/2,nx=qx-px,ny=qy-py,inside=p=>(p[0]-mx)*nx+(p[1]-my)*ny<=0,out=[];
        for(let i=0;i<cell.length;i++){const a=cell[i],b=cell[(i+1)%cell.length],ia=inside(a),ib=inside(b);if(ia)out.push(a);
          if(ia!==ib){const da=(a[0]-mx)*nx+(a[1]-my)*ny,db=(b[0]-mx)*nx+(b[1]-my)*ny,t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}cell=out;if(!cell.length)break}
      const d=Math.hypot(px-500,py-500),c=pal[Math.floor((d/60+R()*1.5))%pal.length];
      X.fillStyle=c;X.strokeStyle='#1d1d1d';X.lineWidth=7;X.lineJoin='round';X.beginPath();cell.forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));X.closePath();X.fill();X.stroke();
      X.save();X.clip();circ(px-15,py-15,40,'#ffffff22');X.restore()}};


  /* ---- more pictures ---- */
  P.rainforest=()=>{rect(0,0,1000,1000,lg(0,0,0,1000,['#bfe8c8','#4fae6a','#1d5a35']));
    for(let i=0;i<14;i++){const x=rnd(0,1000);X.fillStyle='#ffffff18';X.beginPath();X.moveTo(x,0);X.lineTo(x+60,0);X.lineTo(x+220,1000);X.lineTo(x+120,1000);X.fill()}
    for(let l=0;l<3;l++)for(let i=0;i<14;i++){const x=rnd(-50,1050),y=rnd(200+l*180,420+l*200);tree(x,y,rnd(60,110),pick([['#2f7d4a','#3d9152','#256b3c'],['#3f9a55','#55b06a','#2d7a44'],['#1f5a35','#2a6e43','#174a2c']][l]),'#5a3a22')}
    // vines and big leaves
    for(let i=0;i<18;i++){const x=rnd(0,1000);X.strokeStyle='#2c6b2f';X.lineWidth=5;X.beginPath();X.moveTo(x,0);X.bezierCurveTo(x+40,200,x-40,350,x+rnd(-30,30),rnd(350,600));X.stroke();for(let k=0;k<6;k++)ell(x+rnd(-20,20),rnd(40,520),14,7,'#4caf50',rnd(0,3))}
    for(let i=0;i<26;i++){const x=rnd(0,1000),y=rnd(760,1000),a=rnd(-2.6,-.5),s=rnd(70,140);X.save();X.translate(x,y);X.rotate(a);ell(s/2,0,s/2,s*.22,pick(['#2e8b47','#3fa35a','#1f6b38']));X.strokeStyle='#ffffff40';X.lineWidth=3;X.beginPath();X.moveTo(0,0);X.lineTo(s,0);X.stroke();X.restore()}
    // waterfall and pool
    rect(640,260,90,520,lg(640,0,730,0,['#cfefff','#ffffff','#9fd8f2']));for(let i=0;i<30;i++)rect(rnd(645,720),rnd(260,760),4,rnd(20,60),'#ffffffaa');
    ell(690,800,200,50,'#5cc0e0');for(let i=0;i<20;i++)ell(rnd(520,860),rnd(780,830),rnd(10,24),4,'#ffffff88');
    // parrots
    for(const [x,y,c,w] of [[200,300,'#e63946','#1d6fd6'],[420,220,'#1d9bf0','#ffd23f'],[860,340,'#2ec4b6','#ff7a3a']]){ell(x,y,26,40,c);circ(x,y-38,20,c);poly([[x+14,y-42],[x+32,y-34],[x+14,y-28]],'#ffd23f');circ(x+6,y-42,5,'#fff');circ(x+7,y-42,2.5,'#111');ell(x-10,y+5,14,30,w,.3);poly([[x-8,y+30],[x+8,y+30],[x+2,y+90]],c)}
    // frog, butterflies and flowers
    ell(330,890,40,28,'#7ed321');circ(312,862,13,'#7ed321');circ(348,862,13,'#7ed321');circ(312,860,7,'#fff');circ(348,860,7,'#fff');circ(312,860,3.5,'#111');circ(348,860,3.5,'#111');
    for(let i=0;i<10;i++)butterfly(rnd(80,950),rnd(420,760),rnd(12,22),pick(['#3a86ff','#ff006e','#ffbe0b','#8338ec']),pick(['#ffffff','#fb5607']));
    for(let i=0;i<40;i++)flower(rnd(0,1000),rnd(850,1000),rnd(5,10),pick(['#ff4d6d','#ffd23f','#ff9f1c','#c77dff']))};

  P.farmyard=()=>{sky(['#7cc8ff','#d8f1ff']);circ(150,140,60,'#ffe066');cloud(420,120,50);cloud(800,170,60);
    ridge(430,40,'#8fcf5a',30);ridge(500,30,'#76bb47',30);
    for(let i=0;i<9;i++){const y=520+i*22;X.strokeStyle=pick(['#6aa83a','#8cc94b']);X.lineWidth=10;X.beginPath();X.moveTo(0,y);for(let x=0;x<=1000;x+=50)X.lineTo(x,y+Math.sin(x/90+i)*6);X.stroke()}
    rect(0,600,1000,400,lg(0,600,0,1000,['#7ec850','#5fae3c']));
    // red barn
    rect(560,330,300,280,'#c0392b');poly([[540,340],[880,340],[710,200]],'#8e2a20');rect(660,450,100,160,'#7a1f16');X.strokeStyle='#fff';X.lineWidth=8;X.beginPath();X.moveTo(660,450);X.lineTo(760,610);X.moveTo(760,450);X.lineTo(660,610);X.stroke();X.strokeRect(660,450,100,160);
    rect(680,270,60,50,'#fff');rect(688,278,44,34,'#3a2a20');
    // silo and windmill
    rect(890,300,80,310,'#b8c4cc');ell(930,300,40,30,'#8e9aa3');for(let i=0;i<6;i++)rect(890,330+i*48,80,4,'#9aa6ae');
    rect(120,300,20,300,'#9b8b7a');X.save();X.translate(130,300);X.rotate(.4);for(let k=0;k<4;k++){X.rotate(Math.PI/2);rect(-8,0,16,120,'#e8e0d0')}X.restore();circ(130,300,12,'#5b4b3a');
    // fence
    for(let x=0;x<1000;x+=60){rect(x,640,12,80,'#f4ecd8')}rect(0,660,1000,10,'#f4ecd8');rect(0,695,1000,10,'#f4ecd8');
    // animals
    const cow=(x,y,s)=>{ell(x,y,60*s,36*s,'#fff');circ(x-20*s,y-6*s,14*s,'#222');circ(x+22*s,y+8*s,12*s,'#222');ell(x+62*s,y-18*s,22*s,18*s,'#fff');ell(x+72*s,y-12*s,12*s,9*s,'#f4a6b8');for(const d of [-40,-15,15,40])rect(x+d*s,y+28*s,9*s,30*s,'#fff');circ(x+58*s,y-26*s,3*s,'#111')};
    const sheep=(x,y,s)=>{for(let k=0;k<7;k++)circ(x+rnd(-30,30)*s,y+rnd(-14,10)*s,18*s,'#f8f6f0');ell(x+40*s,y-6*s,13*s,16*s,'#333');for(const d of [-20,10])rect(x+d*s,y+14*s,7*s,22*s,'#333')};
    const pig=(x,y,s)=>{ell(x,y,44*s,28*s,'#f7a8b8');circ(x+40*s,y-8*s,20*s,'#f7a8b8');ell(x+56*s,y-6*s,9*s,7*s,'#e7889c');circ(x+44*s,y-16*s,3*s,'#111');for(const d of [-26,-8,10,26])rect(x+d*s,y+20*s,8*s,16*s,'#f7a8b8')};
    const hen=(x,y,s)=>{ell(x,y,18*s,14*s,pick(['#fff','#c97b3a']));circ(x+14*s,y-12*s,9*s,'#fff');poly([[x+22*s,y-12*s],[x+30*s,y-9*s],[x+22*s,y-6*s]],'#ffb627');ell(x+14*s,y-22*s,5*s,4*s,'#e63946')};
    cow(250,780,1.1);cow(520,860,.9);sheep(120,900,1);sheep(820,800,1);sheep(900,920,.8);pig(400,950,1);for(let i=0;i<8;i++)hen(rnd(500,980),rnd(700,760),rnd(.8,1.1));
    // duck pond and tractor
    ell(800,960,140,40,'#5cb8e8');for(let i=0;i<3;i++){const x=720+i*70;ell(x,950,16,10,'#ffe066');circ(x+12,940,8,'#ffe066');poly([[x+18,940],[x+28,943],[x+18,946]],'#ff9f1c')}
    rect(330,600,110,50,'#2e9a4a');rect(400,560,40,50,'#2e9a4a');rect(405,566,30,26,'#bfe3ff');circ(345,660,26,'#333');circ(345,660,11,'#ccc');circ(425,664,18,'#333');circ(425,664,7,'#ccc');rect(352,580,10,30,'#555');
    for(let i=0;i<120;i++)circ(rnd(0,1000),rnd(720,1000),rnd(2,4),pick(['#fff','#ffe066','#ff9ec4']))};

  P.tramcity=()=>{sky(['#ffd6a5','#ffadad','#bdb2ff']);circ(780,180,70,'#fff4c2');
    for(let i=0;i<16;i++){const w=rnd(50,90),h=rnd(160,380),x=i*65-20;rect(x,560-h,w,h,pick(['#9a8fd6','#8ba3d9','#b39ddb','#7e8fc7']));for(let wy=560-h+14;wy<550;wy+=26)for(let wx=x+8;wx<x+w-10;wx+=18)rect(wx,wy,9,14,R()<.5?'#fff3b0':'#6a6aa8')}
    // shopfronts
    const cols=['#e76f51','#2a9d8f','#e9c46a','#f4a261','#8ab17d','#e5989b'];
    for(let i=0;i<6;i++){const x=i*170-10;rect(x,420,170,240,pick(['#f6efe4','#f2e2cf','#e8d9c5']));for(let s=0;s<7;s++)rect(x+s*24,420,12,36,s%2?'#fff':cols[i]);poly([[x,456],[x+170,456],[x+160,476],[x+10,476]],cols[i]);
      rect(x+20,500,60,90,'#bfe3ff');rect(x+100,500,40,140,'#7a4b2a');for(let k=0;k<4;k++)circ(x+30+k*14,560,6,pick(['#ff595e','#ffca3a','#8ac926','#1982c4']))}
    // street, tracks and wires
    rect(0,660,1000,340,'#6d6875');rect(0,660,1000,30,'#b5aeb8');for(const y of [800,850])rect(0,y,1000,8,'#c9c9d6');for(let x=0;x<1000;x+=40)rect(x,790,14,70,'#5a5462');
    X.strokeStyle='#333';X.lineWidth=3;X.beginPath();X.moveTo(0,600);X.lineTo(1000,600);X.stroke();
    // the tram
    rrect(160,640,560,180,24,'#2a9d8f');rect(160,700,560,14,'#ffd166');rrect(190,660,500,50,10,'#d7f2ff');for(let k=0;k<6;k++)rect(260+k*80,660,8,50,'#2a9d8f');rrect(200,730,60,80,6,'#1f7a70');rrect(620,730,60,80,6,'#1f7a70');
    for(let k=0;k<6;k++){circ(220+k*80,684,10,pick(['#f1c27d','#c68642','#8d5524','#ffdbac']));rect(212+k*80,694,16,16,pick(cols))}
    X.strokeStyle='#333';X.lineWidth=5;X.beginPath();X.moveTo(440,640);X.lineTo(470,600);X.lineTo(500,600);X.stroke();
    circ(240,830,22,'#333');circ(640,830,22,'#333');rrect(360,740,160,30,6,'#fff');X.fillStyle='#2a9d8f';X.font='bold 24px sans-serif';X.textAlign='center';X.fillText('CITY LOOP',440,764);
    // people, pigeons and lamps
    for(let i=0;i<12;i++){const x=rnd(0,1000),y=rnd(880,980);circ(x,y-50,12,pick(['#f1c27d','#c68642','#8d5524','#ffdbac']));rrect(x-12,y-38,24,40,8,pick(cols));rect(x-9,y,7,24,'#333');rect(x+2,y,7,24,'#333')}
    for(const x of [80,900]){rect(x,560,10,120,'#333');circ(x+5,556,16,'#fff3b0')}
    for(let i=0;i<9;i++){const x=rnd(0,1000),y=rnd(940,995);ell(x,y,12,8,'#8d99ae');circ(x+9,y-6,5,'#8d99ae')}};

  P.snowcabin=()=>{sky(['#1b2a52','#4a5f9a','#a9b8e8']);stars(120,400);circ(800,150,50,'#f6f1d5');
    // green aurora ribbons
    for(let k=0;k<3;k++){X.strokeStyle=['#7affc855','#5ce1e655','#c77dff44'][k];X.lineWidth=40;X.beginPath();for(let x=0;x<=1000;x+=20)X.lineTo(x,180+k*50+Math.sin(x/120+k)*40);X.stroke()}
    ridge(500,60,'#c9d6f2',30);ridge(580,40,'#e4ecfb',30);
    for(let i=0;i<40;i++){const x=rnd(0,1000),y=rnd(560,660),h=rnd(60,120);pine(x,y,h,pick(['#1f4a3a','#24574a','#173a2e']));poly([[x-h*.22,y-h*.14],[x+h*.22,y-h*.14],[x,y-h*.3]],'#fff')}
    rect(0,680,1000,320,lg(0,680,0,1000,['#f4f8ff','#dce7fa']));
    // the cabin
    rect(330,520,340,220,'#8a4f2a');for(let i=0;i<9;i++)rect(330,530+i*24,340,6,'#6e3c1e');poly([[300,530],[700,530],[500,380]],'#fff');poly([[318,540],[682,540],[500,400]],'#5a2e18');poly([[300,530],[700,530],[690,545],[310,545]],'#fff');
    rect(590,400,40,90,'#7a6a5a');for(let i=0;i<5;i++)circ(610+i*10,380-i*30,14+i*4,'#ffffff66');
    for(const x of [360,570]){rect(x,580,70,70,'#ffcf6b');rect(x+33,580,4,70,'#5a2e18');rect(x,613,70,4,'#5a2e18')}rect(460,610,80,130,'#4a2410');circ(525,675,5,'#ffd166');
    // wreath and lights
    circ(500,575,20,'#2d6a4f');circ(500,575,10,'#4a2410');for(let i=0;i<12;i++){const x=320+i*32;circ(x,546+Math.sin(i)*4,7,pick(['#ff595e','#ffca3a','#8ac926','#1982c4']))}
    // snowman, sled and footprints
    circ(800,860,60,'#fff');circ(800,780,44,'#fff');circ(800,715,32,'#fff');poly([[800,715],[840,722],[800,728]],'#ff9f1c');circ(790,705,4,'#222');circ(812,705,4,'#222');rect(770,678,60,10,'#222');rect(780,640,40,40,'#222');rect(760,740,80,12,'#e63946');
    rect(150,880,160,16,'#c0392b');rect(150,850,160,10,'#a0522d');for(const x of [170,280])rect(x,860,8,20,'#a0522d');
    for(let i=0;i<14;i++)ell(500+i*10-i*i*2,760+i*16,7,10,'#c9d6ee');
    for(let i=0;i<350;i++)circ(rnd(0,1000),rnd(0,1000),rnd(1.5,4),'#ffffffcc')};

  P.koalas=()=>{rect(0,0,1000,1000,lg(0,0,0,1000,['#0d1b3e','#1f3a6e','#3b5998']));stars(220,700);circ(220,180,80,'#fdf6d8');circ(250,160,80,'#0d1b3e');
    // southern cross-ish sparkles
    for(const [x,y] of [[700,160],[760,230],[690,300],[630,220],[720,260]]){circ(x,y,5,'#fff');circ(x,y,12,'#ffffff33')}
    // gum tree
    X.strokeStyle='#d9cdbd';X.lineCap='round';const br=(x,y,a,l,w)=>{if(l<30)return;const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;X.lineWidth=w;X.beginPath();X.moveTo(x,y);X.lineTo(x2,y2);X.stroke();br(x2,y2,a-rnd(.3,.6),l*.72,w*.7);br(x2,y2,a+rnd(.3,.6),l*.72,w*.7)};
    br(500,1000,-Math.PI/2,300,60);
    for(let i=0;i<260;i++){const a=rnd(0,6.28),d=rnd(80,420);ell(500+Math.cos(a)*d,380+Math.sin(a)*d*.6,rnd(8,14),rnd(3,5),pick(['#3e6b4a','#4f7f5a','#2f5a3d','#5d8f68']),rnd(0,3))}
    // koalas
    const koala=(x,y,s,baby)=>{ell(x,y,40*s,52*s,'#9aa3ad');circ(x,y-50*s,32*s,'#a7b0ba');circ(x-30*s,y-70*s,16*s,'#a7b0ba');circ(x+30*s,y-70*s,16*s,'#a7b0ba');circ(x-30*s,y-70*s,9*s,'#e9e2ea');circ(x+30*s,y-70*s,9*s,'#e9e2ea');
      ell(x,y-44*s,9*s,12*s,'#2b2b2b');circ(x-12*s,y-58*s,4*s,'#111');circ(x+12*s,y-58*s,4*s,'#111');ell(x,y+4*s,22*s,30*s,'#d6dbe0');if(baby)koala(x+34*s,y-10*s,s*.45,false)};
    koala(380,560,1,false);koala(640,480,1.1,true);koala(520,330,.8,false);
    // possum, owl and fireflies
    ell(820,720,26,18,'#6d6875');circ(842,706,12,'#6d6875');circ(846,702,3,'#fff');X.strokeStyle='#6d6875';X.lineWidth=6;X.beginPath();X.moveTo(796,724);X.quadraticCurveTo(770,760,790,780);X.stroke();
    ell(180,620,26,34,'#8b6b4a');circ(170,606,9,'#fff');circ(190,606,9,'#fff');circ(170,606,4,'#111');circ(190,606,4,'#111');poly([[180,614],[176,624],[184,624]],'#ffb627');
    ridge(900,30,'#1d2e4a',30);for(let i=0;i<40;i++)circ(rnd(0,1000),rnd(500,980),rnd(2,4),'#fff59d');
    for(let i=0;i<30;i++){const x=rnd(0,1000),y=rnd(900,1000);rect(x,y-rnd(20,50),3,60,'#2d4a3a')}};

  P.lighthouse=()=>{sky(['#ff9a8b','#ffc3a0','#a1c4fd']);circ(640,520,90,'#fff1b8');cloud(200,160,60,'#ffffffcc');cloud(780,120,45,'#ffffffbb');
    rect(0,520,1000,480,lg(0,520,0,1000,['#4facfe','#2b6cb0','#1a365d']));
    for(let i=0;i<200;i++){X.strokeStyle='#ffffff'+pick(['44','77','aa']);X.lineWidth=2;const x=rnd(0,1000),y=rnd(530,1000);X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+14,y-6,x+28,y);X.stroke()}
    for(let i=0;i<20;i++)rect(560+rnd(-60,60),540+i*14,rnd(40,140),4,'#fff1b866');
    // rocky point and lighthouse
    poly([[0,1000],[0,620],[120,600],[260,640],[380,700],[440,800],[420,1000]],'#5b4b3a');for(let i=0;i<30;i++)ell(rnd(0,420),rnd(640,1000),rnd(20,50),rnd(12,26),pick(['#6d5c48','#4a3c2e','#7a6a55']));
    poly([[140,620],[230,620],[215,260],[155,260]],'#fff');for(const y of [300,400,500,580])poly([[140+(620-y)*.0,y],[230,y],[228,y+40],[142,y+40]].map(([x,yy])=>[x+(620-yy)*.05*(x<185?1:-1),yy]),'#e63946');
    rect(150,220,70,40,'#333');rect(158,226,54,30,'#fff3b0');poly([[140,220],[230,220],[185,180]],'#e63946');circ(185,175,6,'#333');rect(140,258,90,8,'#333');
    X.fillStyle='#fff3b055';X.beginPath();X.moveTo(212,240);X.lineTo(700,170);X.lineTo(700,320);X.closePath();X.fill();
    rect(170,560,30,60,'#2b6cb0');
    // boats, gulls, a whale tail and a buoy
    for(const [x,y,s,c] of [[560,700,1,'#e9c46a'],[820,620,.6,'#ffffff'],[420,600,.5,'#e76f51']]){poly([[x-60*s,y],[x+70*s,y],[x+50*s,y+26*s],[x-44*s,y+26*s]],'#7b4b2a');poly([[x,y-6*s],[x,y-130*s],[x+70*s,y-10*s]],c);poly([[x-8*s,y-6*s],[x-8*s,y-100*s],[x-60*s,y-10*s]],'#fff')}
    X.fillStyle='#2b4c7e';X.beginPath();X.moveTo(880,880);X.quadraticCurveTo(860,820,820,800);X.quadraticCurveTo(880,820,900,850);X.quadraticCurveTo(920,820,980,800);X.quadraticCurveTo(940,820,920,880);X.fill();
    circ(700,880,18,'#e63946');rect(694,840,12,30,'#e63946');circ(700,836,6,'#ffd166');
    for(let i=0;i<9;i++){const x=rnd(250,950),y=rnd(80,420);X.strokeStyle='#fff';X.lineWidth=4;X.beginPath();X.moveTo(x-18,y);X.quadraticCurveTo(x-9,y-12,x,y);X.quadraticCurveTo(x+9,y-12,x+18,y);X.stroke()}
    for(let i=0;i<40;i++)circ(rnd(0,400),rnd(860,1000),rnd(3,7),pick(['#ff9eb5','#ffd6a5','#f5f5f5','#cdb4db']))};

  const LIST=[['alpine','Alpine Village'],['seaside','Seaside Fun'],['balloons','Balloon Festival'],['reef','Coral Reef'],['garden','Flower Garden'],['space','Space Trip'],
    ['candy','Candy Town'],['autumn','Autumn Woods'],['city','Fireworks Night'],['outback','Outback Sunset'],['mosaic','Glass Mosaic'],
    ['rainforest','Rainforest Falls'],['farmyard','Busy Farmyard'],['tramcity','Tram City'],['snowcabin','Snowy Cabin'],['koalas','Night Koalas'],['lighthouse','Lighthouse Bay'],['party','Anita’s Party']];
  function draw(id,ctx,size){X=ctx;R=rng([...id].reduce((a,c)=>a*31+c.charCodeAt(0),7));ctx.save();ctx.scale(size/1000,size/1000);P[id]();ctx.restore()}
  window.PP_ART={list:LIST.map(([id,n])=>({id,n})),draw};
})();
