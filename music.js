/* Game Room music: an original background tune for each game, played live with Web Audio.
   No recordings or samples: every note is made here from a seeded tune generator, like Beat Hop.

   In a game:  <script src="../music.js" data-style="kitchen"></script>
   The tune starts on the first tap or key press (browsers don't allow sound before that).
     GRMusic.mute(true|false)   follow the game's own sound button
     GRMusic.music(true|false)  a music-only switch, for games that have one
     GRMusic.mood('play'|'calm'|'hype')   optional: calm = soft, no drums; hype = a bit faster and busier
     GRMusic.tempo(1.1)         optional speed multiplier
     GRMusic.watch(()=>mood)    optional: checks the game's state twice a second
   The Game Room's 🎵 Game music setting can turn music off, or off from 9 PM to 7 AM (the default).
   Preview: add ?music=<style> to a game's address to hear another style, ?xmas=1 for the Christmas version. */
(function(){
'use strict';
const me=document.currentScript;
const qs=new URLSearchParams(location.search);

/* ---------- small helpers ---------- */
const mtof=m=>440*Math.pow(2,(m-69)/12);
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],mixo:[0,2,4,5,7,9,10],lydian:[0,2,4,6,7,9,11]};
const at=(s,i)=>s?s[i%s.length]:'.';

/* ---------- the styles: one per game ---------- */
const STYLES={
 /* Cooking Anita: a cosy kitchen bossa with marimba tune and electric piano */
 kitchen:{bpm:100,swing:.14,root:65,scale:'major',sev:1,prog:[0,5,1,4],progB:[3,2,1,4],seed:11,kit:'soft',
  drums:{k:'x......x..x.....',r:'....x.......x..-',sh:'X-x-X-x-X-x-X-xx'},
  bass:{inst:'upright',pat:'x.....x.x..5..7.',vol:.30},
  comp:{inst:'ep',pat:'..x...x..x....x.',len:2,vol:.06},
  lead:{inst:'marimba',mask:'x.x.x..x..x.x...',vol:.16,oct:0},
  fx:{delay:.75,fb:.25,wet:.18,rev:.18},norm:0.49},
 /* Tidy House: bouncy funk with clav, slap bass and claps */
 tidy:{bpm:108,swing:.06,root:62,scale:'mixo',sev:1,prog:[0,3,0,4],progB:[5,6,3,4],seed:23,kit:'punch',
  drums:{k:'x..x..x...x..x..',c:'....x.......x...',h:'x-x-x-x-x-x-x-o-'},
  bass:{inst:'slap',pat:'x..x.x-.x.8.-x.x',vol:.26},
  comp:{inst:'clav',pat:'.x.x..x..x.x..x.',len:1,vol:.07},
  lead:{inst:'pluck',mask:'x.xx..x.x.x..x..',vol:.11,oct:0},
  fx:{delay:.75,fb:.2,wet:.12,rev:.12},norm:0.50},
 /* Car Park Jam: laid-back shuffle boogie with walking bass and horn stabs */
 traffic:{bpm:98,swing:.2,root:60,scale:'mixo',sev:1,prog:[0,3,0,4],progB:[3,3,0,4],seed:37,kit:'brush',
  drums:{k:'x.....x...x.....',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'},
  bass:{inst:'upright',pat:'x...3...5...7...',vol:.30},
  comp:{inst:'brass',pat:'....x.......x.x.',len:1,vol:.06},
  lead:{inst:'ep',mask:'x..x..x.x...x...',vol:.12,oct:0},
  fx:{delay:.5,fb:.2,wet:.12,rev:.2},norm:0.54},
 /* Wriggle: a speedy chiptune, like an old phone game */
 lcd:{bpm:132,swing:0,root:69,scale:'minor',sev:0,prog:[0,5,2,6],progB:[3,4,0,4],seed:41,kit:'chip',
  drums:{k:'x.......x.x.....',n:'....x.......x...',h:'..x...x...x...x.'},
  bass:{inst:'chipbass',pat:'x.8.x.8.x.8.x.8.',vol:.20},
  lead:{inst:'chip',mask:'x.x.xx.x..x.x.x.',vol:.05,oct:0},
  arp:{inst:'chip',pat:'................',vol:.025,oct:12},
  fx:{delay:0,rev:0},norm:0.92},
 /* Mossling: a gentle pocket-pet chiptune; a hushed lullaby when calm */
 pet:{bpm:96,swing:0,root:72,scale:'major',sev:0,prog:[0,3,4,0],progB:[5,3,1,4],seed:53,kit:'chip',
  drums:{n:'....-.......-...',h:'..-...-...-...-.'},
  bass:{inst:'chipbass',pat:'x...5...x...5...',vol:.16},
  lead:{inst:'chip',mask:'x...x.x.x...x...',vol:.035,oct:0},
  arp:{inst:'chip',pat:'0.2.4.2.0.2.4.2.',vol:.014,oct:0,only:'calm'},
  fx:{delay:0,rev:0},norm:0.86},
 /* Burrow Dash: chase-funk chiptune with a hopping bass */
 burrow:{bpm:138,swing:0,root:65,scale:'mixo',sev:0,prog:[0,0,6,3],progB:[3,3,0,4],seed:67,kit:'chip',
  drums:{k:'x.....x...x.....',n:'....x.......x..-',h:'x.x.x.x.x.x.x.x.'},
  bass:{inst:'chipbass',pat:'x.x8.x8.x.x8.x8.',vol:.20},
  lead:{inst:'chip25',mask:'x.xx.x.x..x.xx..',vol:.045,oct:0},
  fx:{delay:0,rev:0},norm:1.04},
 /* Cosmic Jellies: spacey synthwave with a sparkly arpeggio */
 space:{bpm:112,swing:0,root:62,scale:'minor',sev:0,prog:[0,3,5,4],progB:[5,6,0,4],seed:79,kit:'punch',
  drums:{k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...x.'},
  bass:{inst:'synth',pat:'x.x.x.x.x.x.x.x.',vol:.20},
  pad:{inst:'pad',vol:.045},
  arp:{inst:'saw',pat:'0124210401242104',vol:.03,oct:12},
  lead:{inst:'saw',mask:'x.......x...x...',vol:.06,oct:0,long:1},
  fx:{delay:.75,fb:.4,wet:.3,rev:.3},norm:0.73},
 /* Gummy Drop: sweet candy funk with bells */
 candy:{bpm:116,swing:.05,root:60,scale:'major',sev:1,prog:[0,5,3,4],progB:[1,4,2,5],seed:89,kit:'punch',
  drums:{k:'x..x....x.x.....',c:'....x.......x...',h:'x-x-x-x-x-x-x-x-'},
  bass:{inst:'synth',pat:'x..x..x.-.x.x..8',vol:.22},
  comp:{inst:'clav',pat:'..x..x....x..x..',len:1,vol:.06},
  lead:{inst:'bell',mask:'x.x.x..x.x..x...',vol:.10,oct:12},
  fx:{delay:.75,fb:.25,wet:.14,rev:.15},norm:0.73},
 /* Daily Word: quiet lo-fi electric piano for thinking */
 lofi:{bpm:76,swing:.22,root:63,scale:'major',sev:1,prog:[3,2,1,4],progB:[0,5,1,4],seed:97,kit:'soft',
  drums:{k:'x.......x.x.....',r:'....x.......x...',h:'..-...-...-...--'},
  bass:{inst:'sub',pat:'x......x..x.....',vol:.30},
  comp:{inst:'ep',pat:'x.........x.....',len:7,vol:.06},
  lead:{inst:'ep',mask:'x.....x...x.....',vol:.07,oct:0,sparse:.35},
  fx:{delay:.75,fb:.3,wet:.2,rev:.25},norm:0.37},
 /* Picture Pieces: calm music-box and kalimba */
 gallery:{bpm:72,swing:.1,root:65,scale:'lydian',sev:1,prog:[0,3,5,4],progB:[1,4,0,3],seed:101,kit:'soft',
  drums:{sh:'..-...-...-...-.'},
  bass:{inst:'sub',pat:'x.......5.......',vol:.26},
  pad:{inst:'softpad',vol:.05},
  arp:{inst:'kalimba',pat:'0.2.1.3.4.3.1.2.',vol:.07,oct:12},
  lead:{inst:'bell',mask:'x.......x...x...',vol:.06,oct:12,sparse:.3},
  fx:{delay:.75,fb:.35,wet:.25,rev:.3},norm:0.49},
 /* Woodshop Words: a folksy porch tune with plucked guitar and whistle */
 woodshop:{bpm:92,swing:.12,root:67,scale:'major',sev:0,prog:[0,3,0,4],progB:[5,3,0,4],seed:113,kit:'soft',
  drums:{k:'x.......x.......',w:'....x.......x..x',sh:'x-x-x-x-x-x-x-x-'},
  bass:{inst:'upright',pat:'x.....5.x.....5.',vol:.28},
  comp:{inst:'guitar',pat:'x..x..x.x.x..x..',len:2,vol:.05},
  lead:{inst:'whistle',mask:'x..x..x.x.......',vol:.07,oct:0},
  fx:{delay:.5,fb:.2,wet:.1,rev:.2},norm:0.55},
 /* Little Lookout: a playful tiptoe tune with plucks and glockenspiel */
 lookout:{bpm:104,swing:.08,root:65,scale:'major',sev:0,prog:[0,4,5,3],progB:[3,4,2,5],seed:127,kit:'soft',
  drums:{k:'x.......x.......',c:'....-.......-...',sh:'x-x-x-x-x-x-x-x-'},
  bass:{inst:'pluckbass',pat:'x...5.x.x...5.x.',vol:.24},
  comp:{inst:'pizz',pat:'..x...x...x...x.',len:1,vol:.08},
  lead:{inst:'bell',mask:'x.x.x...x.xx....',vol:.10,oct:12},
  fx:{delay:.75,fb:.2,wet:.12,rev:.18},norm:0.77},
 /* Robo Rush: a bouncy electro tune with a bleepy lead and a pulsing synth bass */
 robo:{bpm:122,swing:0,root:62,scale:'dorian',sev:0,prog:[0,3,4,0],progB:[5,3,1,4],seed:131,kit:'punch',
  drums:{k:'x...x...x...x...',s:'....x.......x.xx',h:'x.x.x.x.x.x.x.x.'},
  bass:{inst:'chipbass',pat:'x.x8x.x8x.x8x.x8',vol:.22},
  comp:{inst:'clav',pat:'x...x.x.....x...',len:1,vol:.06},
  lead:{inst:'chip25',mask:'x.x.x.xxx...x.x.',vol:.04,oct:0},
  fx:{delay:.75,fb:.2,wet:.1,rev:.15},norm:0.52},
 /* Colour Splash: a relaxed card-table lounge tune with walking bass, electric piano and kalimba */
 cards:{bpm:96,swing:.16,root:63,scale:'major',sev:1,prog:[0,5,1,4],progB:[2,5,1,4],seed:137,kit:'soft',
  drums:{k:'x.......x.......',r:'....x.......x...',sh:'x-x-x-x-x-x-x-x-'},
  bass:{inst:'upright',pat:'x...x...x...x.5.',vol:.28},
  comp:{inst:'ep',pat:'..x....x..x.....',len:2,vol:.06},
  lead:{inst:'kalimba',mask:'x.x...x.x..x....',vol:.13,oct:0},
  fx:{delay:.75,fb:.22,wet:.14,rev:.2},norm:0.55},
 /* Snap Pals: a bouncy, giggly tune with pizzicato bass, marimba and whistle */
 snap:{bpm:112,swing:.1,root:65,scale:'major',sev:0,prog:[0,3,4,0],progB:[5,3,1,4],seed:149,kit:'punch',
  drums:{k:'x.....x...x.....',c:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},
  bass:{inst:'pizz',pat:'x...x.x.x...x.x.',vol:.24},
  comp:{inst:'marimba',pat:'..x...x...x..x..',len:1,vol:.07},
  lead:{inst:'whistle',mask:'x.x.x...x.x.x...',vol:.08,oct:12},
  fx:{delay:.75,fb:.2,wet:.12,rev:.15},norm:0.65},
};

/* ---------- the tune writer: 4-bar phrases that walk round the chord notes ---------- */
function phrase(st,seed,prog){
  const r=rng(seed),mask=st.lead.mask,out=new Array(64).fill(null);let deg=prog[0]+7;
  const pick=(c,i,last)=>{const tones=[c,c+2,c+4,c+7,c+9].map(d=>((d%7)+7)%7).flatMap(d=>[d,d+7,d+14]).filter(d=>d>=3&&d<=13);
    if(last)return tones.reduce((b,t)=>Math.abs(t-deg)<Math.abs(b-deg)&&((t-c)%7+7)%7===0?t:b,c+7);
    let best=tones[0];const aim=deg+(r()-.5)*4;for(const t of tones)if(Math.abs(t-aim)<Math.abs(best-aim))best=t;
    return(r()<.22&&i%4)?best+(r()<.5?1:-1):best};
  // bars 0 and 2 share a rhythm and shape (so the tune is catchy); bar 3 lands home
  const motif=[];
  for(let bar=0;bar<4;bar++){const c=prog[bar];
    for(let i=0;i<16;i++){const k=bar*16+i;
      if(bar===2&&motif[i]!==undefined){out[k]=motif[i]==null?null:motif[i]+(c-prog[0]);continue}
      if(at(mask,i)!=='x'||(i>0&&r()<(st.lead.sparse||.15))){if(bar===0)motif[i]=null;continue}
      const lastNote=bar===3&&i>=8&&at(mask,i+1)!=='x'&&at(mask,i+2)!=='x';
      deg=pick(c,i,lastNote);out[k]=deg;if(bar===0)motif[i]=deg}}
  return out}

/* ---------- the player ---------- */
function Player(ctx,dest,name,opt){
  const st=STYLES[name]||STYLES.kitchen,E=this,sc=SCALES[st.scale];
  E.st=st;E.mood=opt.mood||'play';E.tmul=1;E.xmas=!!opt.xmas;
  const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  // output: dry bus + echo + small room
  const out=E.out=ctx.createGain();out.gain.value=.5*(st.norm||1);out.connect(dest);
  const bus=ctx.createGain();bus.connect(out);
  const fx=ctx.createGain();fx.gain.value=1;
  if(st.fx.delay){const dl=ctx.createDelay(2),fb=ctx.createGain(),lp=ctx.createBiquadFilter();dl.delayTime.value=st.fx.delay*60/st.bpm;fb.gain.value=st.fx.fb;lp.type='lowpass';lp.frequency.value=2200;
    const w=ctx.createGain();w.gain.value=st.fx.wet;fx.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(w);w.connect(out)}
  if(st.fx.rev){const len=ctx.sampleRate*1.8|0,ir=ctx.createBuffer(2,len,ctx.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
    const cv=ctx.createConvolver();cv.buffer=ir;const w=ctx.createGain();w.gain.value=st.fx.rev;fx.connect(cv);cv.connect(w);w.connect(out)}
  const chans={};
  const ch=(id,wet)=>{if(chans[id])return chans[id];const g=ctx.createGain();g.connect(bus);if(wet){const s=ctx.createGain();s.gain.value=wet;g.connect(s);s.connect(fx)}return chans[id]=g};
  let pulse=null;
  const wave=(o,type)=>{if(type==='pulse'){if(!pulse){const n=32,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++){re[k]=Math.sin(2*Math.PI*k*.25)/(k*Math.PI);im[k]=(1-Math.cos(2*Math.PI*k*.25))/(k*Math.PI)}pulse=ctx.createPeriodicWave(re,im)}o.setPeriodicWave(pulse)}else o.type=type};
  // one oscillator note with an attack, a hold and a gentle fall
  const osc=(dst,t,f,type,vol,a,hold,rel,cut,q,sweep,det)=>{const o=ctx.createOscillator(),g=ctx.createGain();wave(o,type);o.frequency.value=Math.min(f,ctx.sampleRate*.45);if(f>ctx.sampleRate*.45)vol=0;if(det)o.detune.value=det;
    let n=o;if(cut){const fl=ctx.createBiquadFilter();fl.type=q&&q.bp?'bandpass':'lowpass';fl.Q.value=q?q.q||q:1;
      if(sweep){fl.frequency.setValueAtTime(cut*sweep,t);fl.frequency.exponentialRampToValueAtTime(cut,t+Math.min(.25,hold+a))}else fl.frequency.value=cut;o.connect(fl);n=fl}
    n.connect(g);g.connect(dst);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setTargetAtTime(0,t+a+hold,rel/4);o.start(t);o.stop(t+a+hold+rel+.05);return o};
  const hiss=(dst,t,type,f,vol,dur,q)=>{const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;
    s.connect(fl);fl.connect(g);g.connect(dst);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);s.start(t,Math.random()*.5);s.stop(t+dur+.02)};
  // instruments: (t, midi, seconds, volume)
  const I={
   marimba:(d,t,m,s,v)=>{osc(d,t,mtof(m),'sine',v,.004,.02,.5);osc(d,t,mtof(m)*4,'sine',v*.25,.002,0,.06)},
   ep:(d,t,m,s,v)=>{osc(d,t,mtof(m),'sine',v,.006,s*.6,Math.max(.4,s));osc(d,t,mtof(m)*2,'sine',v*.25,.004,.02,.5,0,0,0,4);osc(d,t,mtof(m)*7,'sine',v*.05,.002,0,.08)},
   pluck:(d,t,m,s,v)=>{osc(d,t,mtof(m),'square',v*.6,.003,.02,.35,1400,1,3);osc(d,t,mtof(m),'triangle',v*.6,.003,.03,.4)},
   clav:(d,t,m,s,v)=>osc(d,t,mtof(m),'square',v*1.6,.002,.04,.14,1600,{bp:1,q:3},1.6),
   brass:(d,t,m,s,v)=>{osc(d,t,mtof(m),'sawtooth',v,.03,s*.5,.18,1100,1,.5,-6);osc(d,t,mtof(m),'sawtooth',v*.7,.03,s*.5,.18,1100,1,.5,6)},
   bell:(d,t,m,s,v)=>{osc(d,t,mtof(m),'sine',v,.002,.02,1.1);osc(d,t,mtof(m)*2.76,'sine',v*.3,.002,0,.3);osc(d,t,mtof(m)*5.4,'sine',v*.12,.001,0,.12)},
   kalimba:(d,t,m,s,v)=>{osc(d,t,mtof(m),'sine',v,.002,.01,.7);osc(d,t,mtof(m)*5.9,'sine',v*.18,.001,0,.05)},
   chip:(d,t,m,s,v)=>osc(d,t,mtof(m),'square',v,.002,Math.max(.03,s*.8),.03),
   chip25:(d,t,m,s,v)=>osc(d,t,mtof(m),'pulse',v*1.4,.002,Math.max(.03,s*.8),.03),
   chipbass:(d,t,m,s,v)=>osc(d,t,mtof(m),'triangle',v,.002,Math.max(.04,s*.75),.03),
   saw:(d,t,m,s,v)=>{const o=osc(d,t,mtof(m),'sawtooth',v,.02,s*.7,.3,2200,1,0,-7);osc(d,t,mtof(m),'sawtooth',v,.02,s*.7,.3,2200,1,0,7);
     if(s>.4){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5.5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(12,t+s);l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+s+.3)}},
   pad:(d,t,m,s,v)=>{osc(d,t,mtof(m),'sawtooth',v,s*.3,s*.5,s*.4,900,.7,0,-9);osc(d,t,mtof(m),'sawtooth',v,s*.3,s*.5,s*.4,900,.7,0,9)},
   softpad:(d,t,m,s,v)=>{osc(d,t,mtof(m),'triangle',v,s*.35,s*.45,s*.5,0,0,0,-5);osc(d,t,mtof(m),'sine',v,s*.35,s*.45,s*.5,0,0,0,5)},
   guitar:(d,t,m,s,v)=>{osc(d,t,mtof(m),'sawtooth',v,.002,.02,.6,1800,1,2.5);osc(d,t,mtof(m)*2,'triangle',v*.4,.002,0,.3)},
   whistle:(d,t,m,s,v)=>{const o=osc(d,t,mtof(m),'sine',v,.05,s*.7,.12);if(s>.25){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5;lg.gain.value=14;l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+s+.2)}},
   pizz:(d,t,m,s,v)=>osc(d,t,mtof(m),'triangle',v,.002,.01,.18,2500,1,1.5),
   upright:(d,t,m,s,v)=>{osc(d,t,mtof(m),'sine',v,.004,Math.min(s,.25),.25);osc(d,t,mtof(m),'triangle',v*.5,.004,.03,.15,800)},
   slap:(d,t,m,s,v)=>{osc(d,t,mtof(m),'square',v*.55,.002,Math.min(s,.15),.12,700,2,3);osc(d,t,mtof(m),'sine',v*.6,.002,Math.min(s,.2),.15)},
   synth:(d,t,m,s,v)=>osc(d,t,mtof(m),'sawtooth',v*.7,.003,Math.min(s,.2),.1,500,4,2.4),
   sub:(d,t,m,s,v)=>osc(d,t,mtof(m),'sine',v,.02,s*.8,.3),
   pluckbass:(d,t,m,s,v)=>{osc(d,t,mtof(m),'triangle',v,.003,.03,.3,900,1,1.5);osc(d,t,mtof(m),'sine',v*.6,.003,.05,.3)},
  };
  // drum kits
  const kit=st.kit,dch=ch('drums',.05);
  const D={
   k:(t,v)=>{if(kit==='chip'){const o=osc(dch,t,160,'square',.12*v,.001,.03,.02);o.frequency.exponentialRampToValueAtTime(50,t+.06);return}
     const o=ctx.createOscillator(),g=ctx.createGain(),soft=kit!=='punch';o.frequency.setValueAtTime(soft?110:150,t);o.frequency.exponentialRampToValueAtTime(soft?45:42,t+.12);
     o.connect(g);g.connect(dch);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((soft?.45:.6)*v,t+.003);g.gain.setTargetAtTime(0,t+.02,soft?.06:.07);o.start(t);o.stop(t+.4)},
   s:(t,v)=>{if(kit==='brush'){hiss(dch,t,'bandpass',3000,.08*v,.2,.6);return}hiss(dch,t,'bandpass',1900,.22*v,.13);osc(dch,t,190,'triangle',.08*v,.001,.02,.06)},
   c:(t,v)=>{for(let i=0;i<3;i++)hiss(dch,t+i*.011,'bandpass',1300,.16*v,i<2?.02:.12,1.5)},
   h:(t,v)=>kit==='chip'?hiss(dch,t,'highpass',9000,.05*v,.02):hiss(dch,t,'highpass',7500,(kit==='brush'?.05:.07)*v,.035),
   o:(t,v)=>hiss(dch,t,'highpass',7000,.06*v,.22),
   r:(t,v)=>{osc(dch,t,1700,'sine',.06*v,.001,.005,.04);hiss(dch,t,'bandpass',3500,.05*v,.03,2)},
   sh:(t,v)=>hiss(dch,t,'bandpass',6500,.045*v,.05,1.2),
   w:(t,v)=>{osc(dch,t,1100,'sine',.12*v,.001,.005,.06);osc(dch,t,1650,'sine',.04*v,.001,0,.03)},
   n:(t,v)=>hiss(dch,t,kit==='chip'?'lowpass':'bandpass',kit==='chip'?5000:1800,.14*v,.08),
  };
  const deg2m=(d,oct)=>st.root+(oct||0)+sc[((d%7)+7)%7]+12*Math.floor(d/7);
  const chord=c=>{const ds=[c,c+2,c+4];if(st.sev)ds.push(c+6);
    return ds.map(d=>{let m=deg2m(d);while(m>st.root+9)m-=12;while(m<st.root-4)m+=12;return m})};
  const phrA=phrase(st.lead?st:{lead:{mask:'x'}},st.seed,st.prog),phrB=phrase(st.lead?st:{lead:{mask:'x'}},st.seed*7+3,st.progB||st.prog);
  const vel=c=>c==='X'||c==='o'?1.25:c==='-'?.45:1;
  E.step=0;
  E.six=()=>60/(st.bpm*E.tmul*(E.mood==='hype'?1.1:1))/4;
  E.play=(i,t)=>{
    const bar=i>>4,p=i&15,intro=bar<4,lb=intro?bar:4+((bar-4)%16),sec=intro?'in':['A','A2','B','A2'][(lb-4)>>2],
      prog=sec==='B'&&st.progB?st.progB:st.prog,c=prog[bar%4],calm=E.mood==='calm',hype=E.mood==='hype',six=E.six(),
      fill=!calm&&bar%8===7&&p>=12,stepDur=n=>n*six;
    // drums
    const dr=st.drums;
    for(const k in dr){const ch2=at(dr[k],p);
      if(calm&&k!=='sh'&&k!=='h')continue;
      if(k==='h'&&hype&&ch2==='.'&&p%2===1){D.h(t,.5);continue}
      if(intro&&bar<1&&(k==='s'||k==='c'||k==='n'))continue;
      if(fill&&(k==='s'||k==='n'||k==='c')){if(p%2===0||p===15)D[k](t,.5+(p-12)*.12);continue}
      if(ch2==='.')continue;
      if(k==='h'&&ch2==='o'&&kit!=='chip'){D.o(t,1);continue}
      D[k](t,calm?vel(ch2)*.5:vel(ch2))}
    // bass
    if(st.bass){const b=st.bass,ch2=at(b.pat,p);if(ch2!=='.'){
      let len=1;while(len<4&&at(b.pat,p+len)==='.')len++;
      const off={x:0,'-':0,'5':4,'8':7,'3':2,'7':-1}[ch2]||0,nextC=prog[(bar+1)%4];
      const d=ch2==='7'?nextC-1:c+off;
      I[b.inst](ch('bass'),t,deg2m(d,-24),stepDur(ch2==='-'?.5:len),b.vol*(ch2==='-'?.5:1)*(calm?.6:1))}}
    // chords
    if(st.comp){const k=st.comp,ch2=at(k.pat,p);if(ch2!=='.'&&!(calm&&k.inst==='clav')){
      const cv=chord(c);cv.forEach((m,j)=>I[k.inst](ch('comp',.25),t+j*(k.inst==='guitar'?.012:0),m,stepDur(k.len),k.vol*(calm?.7:1)))}}
    if(st.pad&&p===0)chord(c).forEach(m=>I[st.pad.inst](ch('pad',.4),t,m,stepDur(16),st.pad.vol));
    // arpeggio
    if(st.arp&&(!st.arp.only||st.arp.only===E.mood)&&!(intro&&bar<2)){const a=at(st.arp.pat,p);
      if(a!=='.'){const tones=[c,c+2,c+4,c+7,c+9];I[st.arp.inst](ch('arp',.4),t,deg2m(tones[+a],st.arp.oct),stepDur(1.5),st.arp.vol*(calm?.7:1))}
      else if(st.arp.pat==='................'&&hype&&p%2===0){const tones=[c,c+2,c+4,c+7];I[st.arp.inst](ch('arp',.4),t,deg2m(tones[(p>>1)%4],st.arp.oct),stepDur(1),st.arp.vol)}}
    // tune
    if(st.lead&&!intro&&!calm){const ph=sec==='B'?phrB:phrA,d=ph[(bar%4)*16+p];
      if(d!=null){let len=1;while(len<(st.lead.long?8:4)&&ph[(bar%4)*16+p+len]==null&&p+len<16)len++;
        let inst=st.lead.inst,vol=st.lead.vol;
        if(E.xmas&&sec==='B'&&inst!=='bell'){inst='bell';vol=Math.max(.06,vol*1.2)}
        if(E.xmas&&inst==='bell'&&kit==='chip'){inst='chip';vol=st.lead.vol}
        I[inst](ch('lead',.3),t,deg2m(d,st.lead.oct),stepDur(len),vol);
        if(sec==='A2'&&st.kit!=='chip')I[inst](ch('lead',.3),t,deg2m(d-2,st.lead.oct),stepDur(len),vol*.35)}}
    // Christmas: sleigh bells and a bell on each new section
    if(E.xmas&&!calm){if(p%2===0&&!(intro&&bar<1)){const v=p%4===0?1:.6;for(let j=0;j<3;j++)hiss(ch('xmas',.2),t+j*.018,'bandpass',8000+j*900,.13*v,.08,3)}
      if(p===0&&lb%4===0)I.bell(ch('xmas',.2),t,deg2m(c,24),stepDur(8),.07)}
    // the very start: a soft chord so the tune doesn't begin with a bare beat
    if(i===0)chord(c).forEach(m=>I[st.pad?st.pad.inst:'softpad'](ch('pad',.4),t,m,stepDur(16),.03));
  };
  E.sched=(until)=>{if(E.next==null)E.next=ctx.currentTime+.08;
    if(E.next<ctx.currentTime-.2)E.next=ctx.currentTime+.05;// woke up after a pause: skip ahead, don't burst
    while(E.next<until){const six=E.six(),sw=(E.step&1)?st.swing*six:0;E.play(E.step,E.next+sw);E.next+=six;E.step++}};
}

/* ---------- live playback ---------- */
const styleName=qs.get('music')||(me&&me.dataset.style)||'kitchen';
let ctx=null,master=null,player=null,timer=null,muted=false,musicOn=true,mood='play',tmul=1,started=false;
const xmasOn=()=>{try{return !!(window.GRXmas&&GRXmas.isOn())}catch(e){return false}};
/* Game Room setting 'gr-music': 'on', 'night' (the default: no music 9 PM to 7 AM) or 'off' */
const pref=()=>{try{return localStorage.getItem('gr-music')||'night'}catch(e){return 'night'}};
const quiet=()=>{const p=pref();if(p==='off')return true;if(p!=='night'||qs.get('music'))return false;const h=new Date().getHours();return h>=21||h<7};
const want=()=>!muted&&musicOn&&!document.hidden&&qs.get('music')!=='off'&&!quiet();
function level(){if(!master)return;const t=ctx.currentTime,v=want()?(mood==='calm'?.7:1):0;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(v,t,v?.6:.08)}
function update(){
  if(!ctx)return;level();
  if(want()){if(ctx.state!=='running')ctx.resume().catch(()=>{});if(!timer)timer=setInterval(()=>player&&player.sched(ctx.currentTime+.25),40)}
  else{clearInterval(timer);timer=null;setTimeout(()=>{if(!want()&&ctx.state==='running')ctx.suspend().catch(()=>{})},400)}}
function begin(){
  if(!want())return;
  if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ctx=new A()}catch(e){return}
    master=ctx.createGain();master.gain.value=0;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;master.connect(comp);comp.connect(ctx.destination)}
  if(!player){player=new Player(ctx,master,styleName,{xmas:xmasOn(),mood});player.tmul=tmul;started=true}
  update()}
// a game's sound button can switch music on inside its own tap
const wake=()=>{if(ctx)update();else if(navigator.userActivation&&navigator.userActivation.isActive)begin()};
['pointerup','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,begin,{capture:true,passive:true}));
document.addEventListener('visibilitychange',update);
setInterval(()=>{if(ctx&&want()!==!!timer)update()},30000);// fade out at 9 PM, back at 7 AM

window.GRMusic={
  style:styleName,STYLES,
  mute(v){muted=!!v;wake()},
  music(v){musicOn=!!v;wake()},
  mood(m){if(mood===m)return;mood=m;if(player)player.mood=m;level()},
  tempo(x){tmul=x||1;if(player)player.tmul=tmul},
  /* Optional: fn() is checked twice a second and returns a mood, or {mood,tempo}. */
  watch(fn){setInterval(()=>{let r;try{r=fn()}catch(e){return}if(!r)return;if(typeof r==='string')r={mood:r};if(r.mood)this.mood(r.mood);if(r.tempo)this.tempo(r.tempo)},500)},
  get currentMood(){return mood},
  isPlaying(){return !!(ctx&&ctx.state==='running'&&timer)},
  /* For checking: renders a style into a sound buffer without playing it. */
  render(name,secs,o){o=o||{};const sr=o.rate||22050,oc=new OfflineAudioContext(2,Math.ceil(sr*secs),sr),p=new Player(oc,oc.destination,name,o);p.next=0;p.step=(o.fromBar||0)*16;p.sched(secs);return oc.startRendering()},
};
})();
