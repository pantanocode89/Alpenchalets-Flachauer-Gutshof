/* Adventure Minigolf: Status-Hinweis.
 * Bis 30.04.2027 (Wiener Zeit) "Coming soon", ab 01.05.2027 automatisch "Jetzt geöffnet".
 * Elemente mit data-minigolf-status bekommen die passenden data-de/data-en-Texte;
 * die Sprachumschaltung von page.js übernimmt sie danach wie alle anderen Texte. */
(()=>{
  const OPENING="2027-05-01";
  const texts={
    soon:{de:"Coming soon · Eröffnung Mai 2027",en:"Coming soon · Opening May 2027"},
    open:{de:"Jetzt geöffnet",en:"Now open"}
  };
  const viennaToday=()=>{
    try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Vienna",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
    catch(e){return new Date().toISOString().slice(0,10);}
  };
  const apply=()=>{
    const state=viennaToday()>=OPENING?"open":"soon";
    document.documentElement.dataset.minigolf=state;
    const lang=document.documentElement.lang==="en"?"en":"de";
    document.querySelectorAll("[data-minigolf-status]").forEach(el=>{
      el.dataset.de=texts[state].de;
      el.dataset.en=texts[state].en;
      el.textContent=texts[state][lang];
      el.classList.toggle("is-open",state==="open");
    });
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",apply);else apply();
})();
