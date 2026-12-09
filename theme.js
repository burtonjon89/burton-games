/* Game Room light/dark setting, shared by every game.
   'auto' follows the phone's own dark mode; 'light' and 'dark' force it.
   Loaded early in <head> so pages never flash the wrong colours. */
(function(){
  const KEY='gr-theme',mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
  const get=()=>{try{return localStorage.getItem(KEY)||'auto'}catch(e){return 'auto'}};
  const isDark=()=>{const t=get();return t==='dark'||(t==='auto'&&!!(mq&&mq.matches))};
  const apply=()=>{const d=isDark(),h=document.documentElement;h.dataset.theme=d?'dark':'light';h.style.colorScheme=d?'dark':'light';
    const m=document.querySelector('meta[name="theme-color"]');if(m){if(!m.dataset.light)m.dataset.light=m.content;m.content=d?(m.dataset.dark||'#15161f'):m.dataset.light}
    window.dispatchEvent(new CustomEvent('themechange',{detail:{dark:d}}))};
  const set=t=>{try{localStorage.setItem(KEY,t)}catch(e){}apply()};
  const ORDER=['auto','light','dark'],LABEL={auto:'🌓 Auto',light:'☀️ Light',dark:'🌙 Dark'};
  window.GRTheme={get,set,isDark,label:t=>LABEL[t||get()],cycle:()=>{const t=ORDER[(ORDER.indexOf(get())+1)%3];set(t);return t}};
  apply();
  if(mq&&mq.addEventListener)mq.addEventListener('change',apply);
  /* another game changed the setting (same phone, other tab) */
  window.addEventListener('storage',e=>{if(e.key===KEY)apply()});
  document.addEventListener('DOMContentLoaded',apply);
})();
