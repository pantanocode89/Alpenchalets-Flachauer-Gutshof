/* Urlaubsanfrage booking hub.
 * Season cards: winter -> Sunweb, summer -> choice between HUGO online booking and the enquiry form.
 * URL options: ?season=summer|winter  &tab=direct|inquiry  &chalet=4-zimmer|5-zimmer
 * The HUGO address lives here once; it can be overridden in the CMS (Globale Inhalte -> Buchung). */
(()=>{
const init=()=>{
  const DEFAULT_HUGO='https://booking.s15.hotellogin.cloud/customer/alpenchalets/booking.php?';
  const hub=document.getElementById('bookingHub');
  if(!hub)return;
  const inquiry=document.getElementById('summerInquiry');
  const form=document.getElementById('contactForm');
  const steps={winter:hub.querySelector('[data-booking-step="winter"]'),summer:hub.querySelector('[data-booking-step="summer"]')};
  const seasonButtons=[...hub.querySelectorAll('[data-hub-season]')];
  const tabButtons=[...hub.querySelectorAll('[data-summer-tab]')];
  const hugoUrl=()=>{const url=window.acCmsGlobal?.booking?.hugo;return /^https:\/\//.test(url||'')?url:DEFAULT_HUGO;};
  const sunweb=window.acCmsGlobal?.booking?.sunweb;
  if(/^https:\/\//.test(sunweb||''))hub.querySelector('[data-booking-link="sunweb"]')?.setAttribute('href',sunweb);
  const lang=()=>document.documentElement.lang==='en'?'en':'de';
  const text={
    de:{title:'Alpenchalets · Sommerbuchung',close:'Zurück zur Urlaubsanfrage',newWindow:'In neuem Fenster öffnen ↗'},
    en:{title:'Alpenchalets · Summer booking',close:'Back to holiday enquiry',newWindow:'Open in new window ↗'}
  };

  // Online booking overlay (same look as before); HUGO loads only when it is opened.
  const overlay=document.createElement('div');
  overlay.className='summer-booking-overlay';overlay.hidden=true;
  overlay.innerHTML='<section class="summer-booking-panel" role="dialog" aria-modal="true" aria-labelledby="summerBookingTitle"><div class="summer-booking-toolbar"><strong id="summerBookingTitle"></strong><div class="summer-booking-toolbar-actions"><a class="btn" target="_blank" rel="noopener" data-hugo-window></a><button class="btn primary" type="button" data-hugo-close></button></div></div><iframe title="Sommerbuchung bei Alpenchalets"></iframe></section>';
  document.body.append(overlay);
  const frame=overlay.querySelector('iframe'),closeButton=overlay.querySelector('[data-hugo-close]'),windowLink=overlay.querySelector('[data-hugo-window]');
  const labelOverlay=()=>{const t=text[lang()];overlay.querySelector('#summerBookingTitle').textContent=t.title;closeButton.textContent=t.close;windowLink.textContent=t.newWindow;windowLink.href=hugoUrl();};
  let returnFocus=null;
  const openDirect=()=>{labelOverlay();returnFocus=document.activeElement;if(!frame.src)frame.src=hugoUrl();overlay.hidden=false;document.body.style.overflow='hidden';closeButton.focus({preventScroll:true});};
  const closeDirect=()=>{overlay.hidden=true;document.body.style.overflow='';setTab(null,{push:true});(returnFocus||hub).focus?.({preventScroll:true});hub.scrollIntoView({block:'center'});};
  closeButton.addEventListener('click',closeDirect);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)closeDirect();});

  let season=null,tab=null;
  function syncUrl(push){
    const url=new URL(location.href);
    season?url.searchParams.set('season',season):url.searchParams.delete('season');
    tab?url.searchParams.set('tab',tab):url.searchParams.delete('tab');
    const next=url.pathname+url.search+url.hash;
    if(next!==location.pathname+location.search+location.hash)history[push?'pushState':'replaceState'](null,'',next);
  }
  function render(){
    seasonButtons.forEach(b=>{const on=b.dataset.hubSeason===season;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
    tabButtons.forEach(b=>{const on=b.dataset.summerTab===tab;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
    steps.winter.hidden=season!=='winter';
    steps.summer.hidden=season!=='summer';
    inquiry.hidden=!(season==='summer'&&tab==='inquiry');
  }
  function setSeason(value,{push=false,sync=true}={}){season=value==='winter'?'winter':value==='summer'?'summer':null;if(season!=='summer')tab=null;render();if(sync)syncUrl(push);}
  function setTab(value,{push=false,scroll=false}={}){
    tab=['direct','inquiry'].includes(value)?value:null;if(tab)season='summer';
    render();syncUrl(push);
    if(tab==='direct')openDirect();
    if(tab==='inquiry'&&scroll)inquiry.scrollIntoView({behavior:'smooth',block:'start'});
  }
  seasonButtons.forEach(b=>b.addEventListener('click',()=>setSeason(b.dataset.hubSeason,{push:true})));
  tabButtons.forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.summerTab,{push:true,scroll:true})));
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setTimeout(labelOverlay,0)));

  // Enquiries from this page are summer enquiries; winter is booked via Sunweb only.
  if(form?.elements.season)form.elements.season.selectedIndex=0;

  function fromUrl(){
    const params=new URLSearchParams(location.search);
    const wanted=params.get('season');
    const wantedTab=params.get('tab');
    const contactResult=params.get('contact');
    if(!overlay.hidden&&wantedTab!=='direct'){overlay.hidden=true;document.body.style.overflow='';}
    if(['direct','inquiry'].includes(wantedTab)){season='summer';tab=wantedTab;render();if(tab==='direct')openDirect();return;}
    if(contactResult){season='summer';tab='inquiry';render();return;}
    tab=null;
    // Without a parameter the current site season is preselected; the address stays clean.
    setSeason(['summer','winter'].includes(wanted)?wanted:(document.documentElement.dataset.season==='summer'?'summer':'winter'),{sync:false});
  }
  window.addEventListener('popstate',fromUrl);
  fromUrl();
  if(tab==='inquiry'&&new URLSearchParams(location.search).get('tab')==='inquiry')requestAnimationFrame(()=>inquiry.scrollIntoView({block:'start'}));
};
// Start after the CMS content and page.js are ready, so CMS links and translations are applied.
Promise.resolve(window.acCmsProtectedReady).catch(()=>{}).then(init);
})();
