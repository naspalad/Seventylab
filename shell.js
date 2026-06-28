/* XAUUSD Academy — PWA bootstrap */

if("serviceWorker" in navigator){
  window.addEventListener("load", ()=>{
    navigator.serviceWorker.register("sw.js").catch(()=>{});
  });
}

let __deferredInstall = null;
window.addEventListener("beforeinstallprompt", (e)=>{
  e.preventDefault();
  __deferredInstall = e;
  showInstallBanner();
});

function showInstallBanner(){
  if(document.getElementById("installBanner")) return;
  const bar = document.createElement("div");
  bar.id = "installBanner";
  bar.style.cssText = `
    position:fixed;left:16px;right:16px;bottom:calc(var(--bottombar-h,0px) + 16px);
    background:var(--ink-950);color:#fff;border-radius:16px;padding:14px 16px;
    display:flex;align-items:center;gap:12px;z-index:90;box-shadow:var(--shadow-pop);
  `;
  bar.innerHTML = `
    <span style="flex-shrink:0;">${ICONS.download}</span>
    <span style="font-size:13px;font-weight:600;flex:1;">Tambahkan XAUUSD Academy ke layar utama untuk akses tampilan penuh.</span>
    <button id="installNowBtn" style="background:#fff;color:#0B0B0C;border:none;border-radius:10px;padding:8px 12px;font-weight:800;font-size:12.5px;cursor:pointer;">Pasang</button>
    <button id="installDismissBtn" style="background:none;border:none;color:rgba(255,255,255,.6);cursor:pointer;">${ICONS.x}</button>
  `;
  document.body.appendChild(bar);
  document.getElementById("installNowBtn").addEventListener("click", async ()=>{
    if(__deferredInstall){ __deferredInstall.prompt(); await __deferredInstall.userChoice; }
    bar.remove();
  });
  document.getElementById("installDismissBtn").addEventListener("click", ()=> bar.remove());
}
