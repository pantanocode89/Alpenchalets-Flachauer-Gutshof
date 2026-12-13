/* Summer online booking (HUGO) shown as a full-screen overlay on any page.
 * Any link or button with data-hugo-open opens it directly. Links keep the HUGO address as href,
 * so they still work (new tab) if this script does not load.
 * The HUGO address can be overridden in the CMS (Globale Inhalte -> Buchung). */
(()=>{
  if(window.acHugo)return;
  const DEFAULT_HUGO='https://booking.s15.hotellogin.cloud/customer/alpenchalets/booking.php?';
  const hugoUrl=()=>{const url=window.acCmsGlobal?.booking?.hugo;return /^https:\/\//.test(url||'')?url:DEFAULT_HUGO;};
  const lang=()=>document.documentElement.lang==='en'?'en':'de';
  const text={
    de:{title:'Alpenchalets · Sommerbuchung',close:'Zurück zur Website',newWindow:'In neuem Fenster öffnen ↗'},
    en:{title:'Alpenchalets · Summer booking',close:'Back to website',newWindow:'Open in new window ↗'}
  };
  let overlay=null,frame,closeButton,windowLink,returnFocus=null,onClose=null;
  const build=()=>{
    if(overlay)return;
    overlay=document.createElement('div');
    overlay.className='summer-booking-overlay';overlay.hidden=true;
    overlay.innerHTML='<section class="summer-booking-panel" role="dialog" aria-modal="true" aria-labelledby="summerBookingTitle"><div class="summer-booking-toolbar"><strong id="summerBookingTitle"></strong><div class="summer-booking-toolbar-actions"><a class="btn" target="_blank" rel="noopener" data-hugo-window></a><button class="btn primary" type="button" data-hugo-close></button></div></div><iframe title="Sommerbuchung bei Alpenchalets"></iframe></section>';
    document.body.append(overlay);
    frame=overlay.querySelector('iframe');closeButton=overlay.querySelector('[data-hugo-close]');windowLink=overlay.querySelector('[data-hugo-window]');
    closeButton.addEventListener('click',()=>close());
  };
  const label=()=>{if(!overlay)return;const t=text[lang()];overlay.querySelector('#summerBookingTitle').textContent=t.title;closeButton.textContent=t.close;windowLink.textContent=t.newWindow;windowLink.href=hugoUrl();};
  function open(options={}){
    build();label();onClose=options.onClose||null;
    returnFocus=document.activeElement;
    if(!frame.src)frame.src=hugoUrl();
    overlay.hidden=false;document.body.style.overflow='hidden';
    closeButton.focus({preventScroll:true});
  }
  function close({silent=false}={}){
    if(!overlay||overlay.hidden)return;
    overlay.hidden=true;document.body.style.overflow='';
    returnFocus?.focus?.({preventScroll:true});
    const done=onClose;onClose=null;
    if(!silent)done?.();
  }
  document.addEventListener('click',e=>{
    const trigger=e.target.closest?.('[data-hugo-open]');
    if(!trigger||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.button>0)return;
    e.preventDefault();open();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay&&!overlay.hidden)close();});
  document.addEventListener('click',e=>{if(e.target.closest?.('[data-lang]'))setTimeout(label,0);});
  window.acHugo={open,close,isOpen:()=>!!overlay&&!overlay.hidden,url:hugoUrl};
})();
