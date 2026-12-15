{
  const yr=document.getElementById("yr");if(yr)yr.textContent=new Date().getFullYear();
  /* failed images: once every fallback has failed, hide the broken icon and alt text and keep the sized box */
  const dead=i=>{if(i.complete&&i.naturalWidth===0)i.dataset.dead="1";};
  document.addEventListener("error",e=>{const i=e.target;if(i.tagName!=="IMG")return;const s=i.src;setTimeout(()=>{if(i.src===s)i.dataset.dead="1";},0);},true);
  document.addEventListener("load",e=>{if(e.target.tagName==="IMG")delete e.target.dataset.dead;},true);
  addEventListener("load",()=>document.querySelectorAll("img").forEach(dead));
  const pl=document.getElementById("pl"),pf=document.getElementById("pf"),cl=document.getElementById("cl");
  if(pl){                                                                          // pages with no videos have no player
  const rest=()=>[...document.body.children].filter(n=>n!==pl&&n.tagName!=="SCRIPT");
  let last=null;
  const close=()=>{pl.classList.remove("on","v");pf.src="";rest().forEach(n=>n.inert=false);if(last)last.focus();};
  document.addEventListener("click",e=>{
    const a=e.target.closest("[data-yt]");if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
    last=a.getAttribute("tabindex")==="-1"?document.querySelector('[data-yt="'+a.dataset.yt+'"]:not([tabindex="-1"])')||a:a;
    const img=a.querySelector("img[alt]:not([alt=''])");
    pf.title=(a.getAttribute("aria-label")||(img&&img.alt)||a.textContent.trim()||"Video")+" (YouTube player)";
    pf.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(a.dataset.yt)+"?autoplay=1&rel=0";
    pl.classList.add("on");if(a.dataset.v)pl.classList.add("v");rest().forEach(n=>n.inert=true);cl.focus();
  });
  cl.addEventListener("click",close);
  /* focus trap: the iframe is cross-origin, so Tab out of it cannot be intercepted; two sentinels loop focus between Close and the player */
  const sent=(where,to)=>{const s=document.createElement("span");s.tabIndex=0;s.addEventListener("focus",()=>to().focus());pl[where](s);};
  sent("prepend",()=>pf);sent("append",()=>cl);
  pl.addEventListener("click",e=>{if(e.target===pl)close();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&pl.classList.contains("on"))close();});
  }
}
