/* Urlaubsanfrage booking hub.
 * Two season cards: winter -> Sunweb, summer -> "Sofort buchen" (HUGO overlay) or the enquiry form.
 * URL options: ?season=summer|winter (highlights a card)  &tab=direct|inquiry  &chalet=4-zimmer|5-zimmer
 * The HUGO address lives here once; it can be overridden in the CMS (Globale Inhalte -> Buchung). */
(()=>{
const init=()=>{
  const hub=document.getElementById('bookingHub');
  if(!hub)return;
  const inquiry=document.getElementById('summerInquiry');
  const form=document.getElementById('contactForm');
  const tabButtons=[...hub.querySelectorAll('[data-summer-tab]')];
  const sunweb=window.acCmsGlobal?.booking?.sunweb;
  if(/^https:\/\//.test(sunweb||''))hub.querySelector('[data-booking-link="sunweb"]')?.setAttribute('href',sunweb);
  // The HUGO overlay itself lives in hugo.js (shared with the home and summer pages).
  const overlayOpen=()=>window.acHugo?.isOpen();
  const openDirect=()=>window.acHugo?.open({onClose:()=>{setTab(null,{push:true});hub.scrollIntoView({block:'center'});}});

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

  // Enquiries from this page are summer enquiries; winter is booked via Sunweb only.
  if(form?.elements.season)form.elements.season.selectedIndex=0;

  function fromUrl(){
    const params=new URLSearchParams(location.search);
    const wantedTab=params.get('tab');
    if(overlayOpen()&&wantedTab!=='direct')window.acHugo.close({silent:true});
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
