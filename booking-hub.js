/* Urlaubsanfrage booking hub.
 * Two season cards: winter -> Sunweb, summer -> "Sofort buchen" (HUGO overlay) or the enquiry form.
 * URL options: ?season=summer|winter (highlights a card)  &tab=direct|inquiry  &chalet=4-zimmer|5-zimmer
 * The HUGO address lives here once; it can be overridden in the CMS (Globale Inhalte -> Buchung). */
(()=>{
const init=()=>{
  const DEFAULT_HUGO='https://booking.s15.hotellogin.cloud/customer/alpenchalets/booking.php?';
  const hub=document.getElementById('bookingHub');
  if(!hub)return;
  const inquiry=document.getElementById('summerInquiry');
  const form=document.getElementById('contactForm');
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

  // Two season cards side by side: winter -> Sunweb, summer -> "Sofort buchen" (HUGO) or the enquiry form below.
  const cards=[...hub.querySelectorAll('.season-card')];
  let tab=null;
  function syncUrl(push){
    const url=new URL(location.href);
    url.searchParams.delete('season');
    tab?url.searchParams.set('tab',tab):url.searchParams.delete('tab');
    const next=url.pathname+url.search+url.hash;
    if(next!==location.pathname+location.search+location.hash)history[push?'pushState':'replaceState'](null,'',next);
  }
  function render(){inquiry.hidden=tab!=='inquiry';}
  function setTab(value,{push=false,scroll=false}={}){
    tab=['direct','inquiry'].includes(value)?value:null;
    render();syncUrl(push);
    if(tab==='direct')openDirect();
    if(tab==='inquiry'&&scroll)inquiry.scrollIntoView({behavior:'smooth',block:'start'});
  }
  tabButtons.forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.summerTab,{push:true,scroll:true})));
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setTimeout(labelOverlay,0)));

  // Enquiries from this page are summer enquiries; winter is booked via Sunweb only.
  if(form?.elements.season)form.elements.season.selectedIndex=0;

  function fromUrl(){
    const params=new URLSearchParams(location.search);
    const wantedTab=params.get('tab');
    if(!overlay.hidden&&wantedTab!=='direct'){overlay.hidden=true;document.body.style.overflow='';}
    tab=['direct','inquiry'].includes(wantedTab)?wantedTab:(params.get('contact')?'inquiry':null);
    render();
    if(tab==='direct')openDirect();
    // Coming from "Sommer buchen" / "Winter buchen": gently highlight that season's card.
    const wanted=params.get('season');
    cards.forEach(c=>c.classList.toggle('is-highlighted',c.dataset.hubSeason===wanted));
  }
  window.addEventListener('popstate',fromUrl);
  fromUrl();
  const wantedSeason=new URLSearchParams(location.search).get('season');
  if(tab==='inquiry')requestAnimationFrame(()=>inquiry.scrollIntoView({block:'start'}));
  else if(wantedSeason)requestAnimationFrame(()=>hub.scrollIntoView({block:'center'}));
};
// Start after the CMS content and page.js are ready, so CMS links and translations are applied.
Promise.resolve(window.acCmsProtectedReady).catch(()=>{}).then(init);
})();
