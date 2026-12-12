/* Test stand-in for the Supabase Realtime client used by rooms.js, for checking online games offline.
   Tabs of the same browser talk over BroadcastChannel. Load it before rooms.js opens a room, e.g. in Playwright:
     await page.addInitScript({path:'tools/rooms-fake.js'})
   Supports what rooms.js uses: createClient().channel(name,opts) with on/subscribe/track/untrack/send/presenceState,
   removeChannel and rpc. ?fakeDrop=1 is not supported; close a page to test someone leaving. */
(function(){
  function channel(name,opts){
    const key=opts&&opts.config&&opts.config.presence&&opts.config.presence.key||Math.random().toString(36).slice(2);
    const bc=new BroadcastChannel('fake-rt:'+name),subs={broadcast:[],presence:[]},pres={};let meta=null,open=true;
    const syncP=()=>subs.presence.forEach(f=>f({}));
    bc.onmessage=({data:d})=>{if(!open)return;
      if(d.t==='b')subs.broadcast.forEach(f=>f({payload:d.p}));
      else if(d.t==='join'){const isNew=!pres[d.k];pres[d.k]=[d.m];syncP();if(isNew&&meta)bc.postMessage({t:'join',k:key,m:meta})}
      else if(d.t==='leave'){delete pres[d.k];syncP()}};
    const leave=()=>{if(meta){bc.postMessage({t:'leave',k:key});meta=null}};
    addEventListener('pagehide',leave);
    const ch={
      on(type,filter,cb){(subs[type]||(subs[type]=[])).push(cb);return ch},
      subscribe(cb){setTimeout(()=>cb&&cb('SUBSCRIBED'),30);return ch},
      async track(m){meta=m;pres[key]=[m];bc.postMessage({t:'join',k:key,m});syncP();return 'ok'},
      async untrack(){leave();delete pres[key];syncP();return 'ok'},
      send({payload}){if(open)bc.postMessage({t:'b',p:payload});return Promise.resolve('ok')},
      presenceState(){return JSON.parse(JSON.stringify(pres))},
      _close(){leave();open=false;bc.close()}};
    return ch}
  window.supabase={createClient(){return {channel,removeChannel(ch){ch._close()},rpc(){return Promise.resolve({data:null})}}}};
})();
