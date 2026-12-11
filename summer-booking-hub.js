(()=>{
  const hub=document.querySelector('[data-summer-booking-hub]');
  const winterFallback=document.querySelector('[data-winter-booking-fallback]');
  if(!hub||!winterFallback)return;

  const bookingUrl='https://booking.s15.hotellogin.cloud/customer/alpenchalets/booking.php?';
  const tabs=[...hub.querySelectorAll('[data-summer-tab]')];
  const panels=[...hub.querySelectorAll('[data-summer-panel]')];
  const bookingFrame=hub.querySelector('[data-hugo-booking]');
  const isSummer=()=>new URLSearchParams(location.search).get('season')==='summer';
  const tabFromUrl=()=>new URLSearchParams(location.search).get('tab')==='direct'?'direct':'inquiry';

  function urlFor(tab){
    const url=new URL(location.href);
    url.searchParams.set('season','summer');
    url.searchParams.set('tab',tab);
    return url.pathname+url.search+url.hash;
  }

  function setTab(tab,{replace=false}={}){
    const active=tab==='direct'?'direct':'inquiry';
    tabs.forEach(button=>{
      const selected=button.dataset.summerTab===active;
      button.classList.toggle('is-active',selected);
      button.setAttribute('aria-selected',String(selected));
      button.tabIndex=selected?0:-1;
    });
    panels.forEach(panel=>panel.hidden=panel.dataset.summerPanel!==active);
    if(active==='direct'&&bookingFrame&&!bookingFrame.getAttribute('src'))bookingFrame.src=bookingUrl;
    if(location.pathname.endsWith('urlaubsanfrage.html')&&tabFromUrl()!==active){
      history[replace?'replaceState':'pushState']({tab:active},'',urlFor(active));
    }
  }

  function render(){
    const summer=isSummer();
    hub.hidden=!summer;
    winterFallback.hidden=summer;
    if(summer)setTab(tabFromUrl(),{replace:true});
  }

  tabs.forEach(button=>button.addEventListener('click',()=>setTab(button.dataset.summerTab)));
  window.addEventListener('popstate',render);
  render();
})();
