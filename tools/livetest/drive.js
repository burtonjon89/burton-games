// one step of "play whatever is on screen" for a page; returns state
module.exports=async function step(p){
  return p.evaluate(()=>{const S=__cs.S,q=s=>document.querySelector(s),ov=!q('#ov').hidden;
    const st={ph:S&&S.phase,turn:S&&S.turn,V:__cs.V,tot:S?S.players.reduce((a,x)=>a+x.hand.length,0)+S.deck.length+S.pile.length:0,n:S?S.players.map(x=>x.hand.length):[]};
    const click=s=>{const e=q(s);if(e){e.click();return true}return false};
    if(ov){if(click('#ov:not([hidden]) #readyB'))return {...st,did:'ready'};
      const picks=[...document.querySelectorAll('#ov:not([hidden]) .pick')];if(picks.length){picks[Math.random()*picks.length|0].click();return {...st,did:'pick'}}
      if(click('#ov:not([hidden]) #again'))return {...st,did:'again'};return {...st,did:'ov'}}
    if(q('#lastB')&&Math.random()<.8){click('#lastB')}
    if(click('#row .card.ok'))return {...st,did:'card'};
    for(const id of ['#takeB','#passB','#drawB'])if(click(id))return {...st,did:id};
    return {...st,did:''}})}
