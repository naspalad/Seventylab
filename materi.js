/* XAUUSD Academy — app shell (sidebar / topbar / bottom nav / drawer / theme / toast) */

function applyTheme(state){
  document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "dark" : "light");
}

function showToast(msg, icon){
  let el = document.querySelector(".toast");
  if(!el){
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.innerHTML = (icon||ICONS.checkCircle) + `<span>${msg}</span>`;
  requestAnimationFrame(()=>el.classList.add("show"));
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(()=>el.classList.remove("show"), 2400);
}

const NAV_ITEMS = [
  { key:"dashboard", label:"Beranda", href:"index.html", icon:"home" },
  { key:"materi", label:"Materi Pembelajaran", href:"materi.html", icon:"book" },
  { key:"admin", label:"Siapkan Materi", href:"admin.html", icon:"edit" },
  { key:"achievement", label:"Achievement", href:"#", icon:"trophy", soon:true },
  { key:"notif", label:"Notifikasi", href:"#", icon:"bell", badge:3, soon:true },
  { key:"settings", label:"Pengaturan", href:"#", icon:"settings", soon:true },
  { key:"help", label:"Bantuan", href:"#", icon:"help", soon:true },
];

function sidebarInnerHTML(active, roleLabel){
  const state = getState();
  const stats = computeStats(state);
  const initials = USER.name.slice(0,1).toUpperCase();
  const navHTML = NAV_ITEMS.map(it=>{
    const isActive = it.key === active;
    return `<a class="nav-item${isActive?" active":""}" href="${it.href}" ${it.soon?`data-soon="1"`:""} data-key="${it.key}">
      ${ICONS[it.icon]}<span>${it.label}</span>
      ${it.badge?`<span class="nav-badge">${it.badge}</span>`:""}
    </a>`;
  }).join("");

  return `
    <div class="brand">
      <span class="brand-mark">${ICONS.logo}</span>
      <span class="brand-text"><b>Seventylab</b></span>
    </div>
    <nav class="nav">${navHTML}</nav>
    <div class="sidebar-foot">
      <div class="mini-progress-card">
        <div class="row"><span class="label">Progres Belajar</span><span class="value">Hari ${state.day} / ${USER.totalDays}</span></div>
        <div class="row" style="margin-bottom:6px;"><div class="bar-track" style="flex:1;"><div class="bar-fill" style="width:${Math.round(state.day/USER.totalDays*100)}%"></div></div><span class="value" style="margin-left:10px;">${Math.round(state.day/USER.totalDays*100)}%</span></div>
        <div class="level-chip" style="margin-top:10px;">${ICONS.award}<span>${USER.level}</span></div>
      </div>
      <div class="user-card" id="userCardBtn">
        <span class="avatar">${initials}</span>
        <span class="who"><b>${USER.name}</b><span>${roleLabel}</span></span>
        <span style="margin-left:auto;color:var(--muted-2);">${ICONS.chevDown}</span>
      </div>
    </div>
  `;
}

function topbarRightHTML(){
  const state = getState();
  return `
    <div class="search">
      ${ICONS.search}
      <input type="text" placeholder="Cari materi, topik, atau minggu..." />
    </div>
    <div class="topbar-icons">
      <button class="icon-btn" id="themeBtn" title="Ganti tema">
        <span class="icon-sun">${ICONS.sun}</span><span class="icon-moon">${ICONS.moon}</span>
      </button>
      <button class="icon-btn" id="notifBtn" title="Notifikasi">${ICONS.bell}<span class="icon-dot">3</span></button>
      <button class="icon-btn" id="avatarBtn" style="overflow:hidden;background:linear-gradient(135deg,var(--gold-500),var(--ink-800));color:#fff;font-weight:800;font-size:13px;">${USER.name.slice(0,1)}</button>
    </div>
  `;
}

function bottomnavHTML(active){
  const items = [
    { key:"materi", label:"Materi", href:"materi.html", icon:"book" },
    { key:"admin", label:"Siapkan", href:"admin.html", icon:"edit" },
    { key:"dashboard", label:"Beranda", href:"index.html", icon:"home", center:true },
    { key:"achievement", label:"Achievement", href:"#", icon:"trophy", soon:true },
    { key:"profil", label:"Profil", href:"#", icon:"settings", soon:true },
  ];
  return `<ul>${items.map(it=>{
    const isActive = it.key===active;
    if(it.center){
      return `<li><a class="bn-link center${isActive?" active":""}" href="${it.href}"><span class="bn-ic">${ICONS[it.icon]}</span>${it.label}</a></li>`;
    }
    return `<li><a class="bn-link${isActive?" active":""}" href="${it.href}" ${it.soon?`data-soon="1"`:""}>${ICONS[it.icon]}${it.label}</a></li>`;
  }).join("")}</ul>`;
}

function mountShell(opts){
  const { active, topbarLeftHTML, roleLabel="Pelajar" } = opts;
  const state = getState();
  applyTheme(state);

  const sbMount = document.getElementById("sidebarMount");
  if(sbMount) sbMount.innerHTML = sidebarInnerHTML(active, roleLabel);

  const drawerMount = document.getElementById("drawerMount");
  if(drawerMount) drawerMount.innerHTML = sidebarInnerHTML(active, roleLabel);

  const topbarMount = document.getElementById("topbarMount");
  if(topbarMount){
    topbarMount.innerHTML = `
      <button class="hamburger" id="hamburgerBtn">${ICONS.menu}</button>
      ${topbarLeftHTML||""}
      ${topbarRightHTML()}
    `;
  }

  const bottomMount = document.getElementById("bottomnavMount");
  if(bottomMount) bottomMount.innerHTML = bottomnavHTML(active);

  wireShellEvents();
}

function wireShellEvents(){
  const hamburger = document.getElementById("hamburgerBtn");
  const drawer = document.getElementById("drawerEl");
  const backdrop = document.getElementById("drawerBackdrop");
  if(hamburger && drawer && backdrop){
    hamburger.addEventListener("click", ()=>{ drawer.classList.add("open"); backdrop.classList.add("open"); });
    backdrop.addEventListener("click", ()=>{ drawer.classList.remove("open"); backdrop.classList.remove("open"); });
  }

  document.querySelectorAll('[data-soon="1"]').forEach(el=>{
    el.addEventListener("click", e=>{
      e.preventDefault();
      showToast("Halaman ini segera hadir di versi berikutnya", ICONS.clock);
    });
  });

  const themeBtn = document.getElementById("themeBtn");
  if(themeBtn){
    themeBtn.addEventListener("click", ()=>{
      const state = getState();
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState(state);
      applyTheme(state);
    });
  }

  const notifBtn = document.getElementById("notifBtn");
  if(notifBtn){
    notifBtn.addEventListener("click", ()=> showToast("3 notifikasi baru menunggu", ICONS.bell));
  }

  const avatarBtn = document.getElementById("avatarBtn");
  const userCardBtn = document.getElementById("userCardBtn");
  [avatarBtn, userCardBtn].forEach(btn=>{
    if(btn) btn.addEventListener("click", ()=> showToast(`Masuk sebagai ${USER.name}`, ICONS.checkCircle));
  });
}

document.addEventListener("DOMContentLoaded", ()=>{
  applyTheme(getState());
});
