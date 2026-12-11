/* Checks every Beat Hop level can be finished: tries button presses (a change allowed
   every EVERY ticks, 240 ticks a second), keeping every different way of being alive
   at each moment, and reports whether any of them reaches the end.
   Run: node beat-hop/tools/check-levels.js [EVERY] [levelId] */
const H=require('../engine.js');
const EVERY=+(process.argv[2]||4), only=process.argv[3], CAP=3000;
const key=t=>[Math.round(t.y*40),Math.round(t.vy*3),t.u,t.form,t.buf,t.held,t.ground,t.lo,t.hi,t.padCool>0,t.orbCool>0,t.coy>0,Math.round(t.tap*40)].join();
let allOk=true;
for(const L of H.levels){
  if(only&&L.id!==only)continue;
  let layer=[{s:H.newState(L),n:0,p:null}],won=null,best=0,widest=0;
  while(layer.length&&!won){
    const next=new Map();
    for(const node of layer){
      for(const hold of [false,true]){
        const t=H.clone(node.s);
        for(let i=0;i<EVERY;i++){H.step(L,t,hold);if(t.dead||t.won)break}
        if(t.x>best)best=t.x;
        if(t.won){won={hold,p:node};break}
        if(t.dead)continue;
        const k=key(t);if(!next.has(k))next.set(k,{s:t,hold,p:node});
      }
      if(won)break;
    }
    layer=[...next.values()];
    if(layer.length>CAP){layer.sort((a,b)=>a.s.y-b.s.y||a.s.vy-b.s.vy);const keep=[];for(let i=0;i<CAP;i++)keep.push(layer[Math.floor(i*layer.length/CAP)]);layer=keep}widest=Math.max(widest,layer.length);
  }
  let presses=0;for(let n=won,prev=false;n&&n.p;n=n.p){if(n.hold&&!(n.p&&n.p.hold))presses++}
  if(!won)allOk=false;
  console.log(`${L.id.padEnd(6)} ${won?'OK  ':'FAIL'} ${Math.round(L.length/10)}s, furthest x ${best.toFixed(1)} (beat ${(best/L.bpb).toFixed(1)} of ${L.beats}), presses ${presses}, widest ${widest}`);
}
process.exit(allOk?0:1);
