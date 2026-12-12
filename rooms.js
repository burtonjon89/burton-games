/* Game Room online rooms, shared by the games. Join friends with a 4-letter code.
   Runs on Supabase Realtime (broadcast + presence on public channels; nothing is stored).
   The Supabase library (vendor/supabase.js) only loads when someone opens a room.

   GRRooms.myId                         this tab's player id
   GRRooms.host(game,{n,e})          -> Promise<room> with a fresh unused 4-letter code
   GRRooms.join(game,code,{n,e})     -> Promise<room>; rejects 'notfound' if nobody is hosting that code
   room.code  room.role ('host'|'guest')  room.id
   room.send(msg)        broadcast a plain object; set msg.to = a player id to reach just them
   room.on(fn)           fn(msg) for every message from others (msg.from = sender id)
   room.onPeople(fn)     fn([{id,n,e,host,at}]) on every join/leave (host first, then join order)
   room.people()         the same list, now
   room.onStatus(fn)     fn('live'|'down') as the connection comes and goes (rejoins by itself)
   room.close()          leave the room
   Errors: 'nolib' (offline first time), 'timeout', 'notfound'. */
(function(){
  const URL_='https://nhbbhvvkkbcsrwrhqikz.supabase.co',KEY='sb_publishable_Aqlgyrs3nVWxZ5LBy8LKrQ_mnTi7BRa';
  const me=document.currentScript,base=me&&me.src?me.src.replace(/rooms\.js(\?.*)?$/,''):'../';
  const myId=(()=>{try{let v=sessionStorage.getItem('gr-room-id');if(!v){v=Math.random().toString(36).slice(2,10);sessionStorage.setItem('gr-room-id',v)}return v}catch(e){return Math.random().toString(36).slice(2,10)}})();
  const ABC='ABCDEFGHJKMNPQRSTUVWXYZ',wait=ms=>new Promise(r=>setTimeout(r,ms));
  let sb=null;
  function lib(){return window.supabase?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src=base+'vendor/supabase.js';s.onload=r;s.onerror=()=>j('nolib');document.head.appendChild(s)})}
  async function client(){await lib();return sb=sb||supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false}})}
  async function open(game,code,role,who){
    const c=await client(),ch=c.channel(`${game}-${code}`,{config:{broadcast:{self:false,ack:false},presence:{key:myId}}});
    const fns={msg:[],people:[],status:[]},at=Date.now();let live=false,closed=false;
    const list=()=>{const st=ch.presenceState(),out=[];for(const k in st){const m=st[k][0];if(m)out.push({id:k,n:m.n,e:m.e,host:!!m.host,at:m.at||0})}
      return out.sort((a,b)=>b.host-a.host||a.at-b.at)};
    const room={code,role,id:myId,
      send(m){if(!live||closed)return false;m.from=myId;try{ch.send({type:'broadcast',event:'m',payload:m})}catch(e){return false}return true},
      on(f){fns.msg.push(f)},onPeople(f){fns.people.push(f)},onStatus(f){fns.status.push(f)},people:list,
      async close(){if(closed)return;closed=true;try{await ch.untrack()}catch(e){}try{c.removeChannel(ch)}catch(e){}}};
    ch.on('broadcast',{event:'m'},({payload:m})=>{if(closed||!m||(m.to&&m.to!==myId))return;fns.msg.forEach(f=>{try{f(m)}catch(e){console.error(e)}})});
    ch.on('presence',{event:'sync'},()=>{if(closed)return;const l=list();fns.people.forEach(f=>{try{f(l)}catch(e){console.error(e)}})});
    await new Promise((res,rej)=>{const t=setTimeout(()=>{closed=true;try{c.removeChannel(ch)}catch(e){}rej('timeout')},12000);let first=true;
      ch.subscribe(async st=>{if(closed)return;
        if(st==='SUBSCRIBED'){live=true;try{await ch.track({n:who.n,e:who.e,host:role==='host',at})}catch(e){}
          if(first){first=false;clearTimeout(t);res()}else fns.status.forEach(f=>f('live'))}
        else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED'){const was=live;live=false;if(was)fns.status.forEach(f=>f('down'))}})});
    return room}
  async function host(game,who){
    for(let k=0;k<4;k++){const code=Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join(''),r=await open(game,code,'host',who);
      await wait(500);if(!r.people().some(p=>p.host&&p.id!==myId)){client().then(c=>c.rpc('ping')).then(()=>{},()=>{});return r}/* the ping keeps the free service awake */
      await r.close()}
    throw 'busy'}
  async function join(game,code,who){code=String(code||'').toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4)throw 'notfound';
    const r=await open(game,code,'guest',who);for(let k=0;k<8;k++){if(r.people().some(p=>p.host))return r;await wait(250)}
    await r.close();throw 'notfound'}
  window.GRRooms={myId,host,join};
})();
