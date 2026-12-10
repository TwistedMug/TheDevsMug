{
  const yr=document.getElementById("yr");if(yr)yr.textContent=new Date().getFullYear();
  const pl=document.getElementById("pl"),pf=document.getElementById("pf"),cl=document.getElementById("cl");
  let last=null;
  const close=()=>{pl.classList.remove("on","v");pf.src="";if(last)last.focus();};
  document.addEventListener("click",e=>{
    const a=e.target.closest("[data-yt]");if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();
    last=a;pf.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(a.dataset.yt)+"?autoplay=1&rel=0";
    pl.classList.add("on");if(a.dataset.v)pl.classList.add("v");cl.focus();
  });
  cl.addEventListener("click",close);
  pl.addEventListener("click",e=>{if(e.target===pl)close();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&pl.classList.contains("on"))close();});
}
