(()=>{
  document.querySelectorAll('a[href^="urlaubsanfrage.html?season=summer"]').forEach(link=>{
    const url=new URL(link.href,location.href);
    url.searchParams.set('season','summer');
    url.searchParams.set('tab','direct');
    link.href=url.pathname+url.search+url.hash;
  });
})();
