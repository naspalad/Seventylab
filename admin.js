/* XAUUSD Academy — Beranda (dashboard) */

function flattenLessons(state){
  const flat = [];
  let day = 0;
  state.curriculum.forEach(w=>{
    w.lessons.forEach(l=>{
      day++;
      flat.push({ ...l, weekTitle:w.title, weekId:w.id, day });
    });
  });
  return flat;
}

/* Tanggal hari ini, selalu disinkronkan ke zona waktu Bandung/Jakarta
   (WIB) apa pun zona waktu perangkat — format: "Senin, 12/6/2026" */
function todayLabelBandung(){
  const dayNames = { Sun:"Minggu", Mon:"Senin", Tue:"Selasa", Wed:"Rabu", Thu:"Kamis", Fri:"Jumat", Sat:"Sabtu" };
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta", year: "numeric", month: "numeric", day: "numeric", weekday: "short"
  }).formatToParts(new Date());
  const map = {};
  parts.forEach(p => map[p.type] = p.value);
  return `${dayNames[map.weekday]}, ${map.day}/${map.month}/${map.year}`;
}

function renderHero(state){
  const stats = computeStats(state);
  const week = currentWeek(state);
  const nxt = nextLesson(state);
  const pct = stats.overallPct;
  const segCount = 6;
  const filled = Math.round(pct/100*segCount);
  const todayMinutes = (state.weeklyMinutes && state.weeklyMinutes[state.weeklyMinutes.length-1]) || 0;

  document.getElementById("heroMount").innerHTML = `
    <div class="hero fade-up">
      <div class="hero-left">
        <span class="hero-day">${todayLabelBandung()}</span>
        <p class="hero-sub">Perjalanan Belajarmu</p>

        <div class="hero-top">
          <div class="segbar">${Array.from({length:segCount}).map((_,i)=>`<span class="seg"><i style="width:${i<filled?100:0}%"></i></span>`).join("")}</div>
          <span class="hero-pct">${pct}%</span>
        </div>

        <div class="hero-grid">
          <div class="hero-col">
            <span class="hero-col-ic">${ICONS.book}</span>
            <div><div class="k">Minggu Saat Ini</div><div class="v">${week.title}</div></div>
          </div>
          ${nxt? `<div class="hero-col linkable" id="nextLessonCard">
            <div><div class="k">Materi Selanjutnya</div><div class="v">${nxt.lesson.title}</div></div>
            <button class="hero-col-go" id="nextLessonBtn">${ICONS.arrowRight}</button>
          </div>` : `<div class="hero-col"><div><div class="k">Status</div><div class="v">Semua materi selesai 🎉</div></div></div>`}
        </div>

        <div class="hero-actions">
          <button class="hero-cta" id="continueBtn">Lanjutkan Belajar ${ICONS.arrowRight}</button>
          <span class="hero-time">${ICONS.clock}${todayMinutes} Menit Belajar Hari Ini</span>
        </div>
      </div>
      <div class="hero-right">${weeklyActivityChart(state.weeklyMinutes || [0,0,0,0,0,0,0])}</div>
    </div>
  `;

  document.getElementById("continueBtn").addEventListener("click", ()=>{
    if(nxt){ jumpToLesson(nxt.lesson.id); } else { showToast("Semua materi sudah selesai!", ICONS.checkCircle); }
  });
  const nextBtn = document.getElementById("nextLessonBtn");
  if(nextBtn) nextBtn.addEventListener("click", ()=> jumpToLesson(nxt.lesson.id));
}

/* Catmull-Rom -> cubic bezier, for a smooth line through arbitrary points */
function smoothPath(points){
  let d = `M ${points[0][0]},${points[0][1]}`;
  for(let i=0;i<points.length-1;i++){
    const p0 = points[i===0?i:i-1];
    const p1 = points[i];
    const p2 = points[i+1];
    const p3 = points[i+2===points.length?i+1:i+2];
    const c1x = p1[0] + (p2[0]-p0[0])/6, c1y = p1[1] + (p2[1]-p0[1])/6;
    const c2x = p2[0] - (p3[0]-p1[0])/6, c2y = p2[1] - (p3[1]-p1[1])/6;
    d += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function weeklyActivityChart(values){
  const W = 320, H = 150, padX = 20, baseline = H - 26;
  const max = Math.max(...values, 1);
  const stepX = (W - padX*2) / (values.length-1);
  const points = values.map((v,i)=>[ padX + i*stepX, 16 + (1 - v/max) * (baseline-16) ]);
  const line = smoothPath(points);
  const area = `${line} L ${points[points.length-1][0]},${baseline} L ${points[0][0]},${baseline} Z`;
  const peakIdx = values.lastIndexOf(max);
  const peak = points[peakIdx];
  const days = ["SEN","SEL","RAB","KAM","JUM","SAB","MIN"];
  const todayIdx = values.length-1;

  const labels = days.slice(0,values.length).map((d,i)=>{
    const x = padX + i*stepX;
    const isToday = i===todayIdx;
    return isToday
      ? `<rect x="${x-15}" y="${H-15}" width="30" height="14" rx="7" fill="rgba(244,242,236,0.14)"/>
         <text x="${x}" y="${H-5}" font-size="8.5" font-weight="800" letter-spacing="0.4" text-anchor="middle" fill="#F4F2EC">${d}</text>`
      : `<text x="${x}" y="${H-5}" font-size="8.5" font-weight="700" letter-spacing="0.4" text-anchor="middle" fill="rgba(244,242,236,0.4)">${d}</text>`;
  }).join("");

  return `
  <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="heroAreaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F4F2EC" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#F4F2EC" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${area}" fill="url(#heroAreaGrad)"/>
    <path d="${line}" fill="none" stroke="rgba(244,242,236,0.85)" stroke-width="2" stroke-linecap="round"/>
    <line x1="${peak[0]}" y1="${peak[1]}" x2="${peak[0]}" y2="${baseline}" stroke="rgba(244,242,236,0.45)" stroke-width="1" stroke-dasharray="2,3"/>
    <circle cx="${peak[0]}" cy="${peak[1]}" r="4" fill="#F4F2EC" stroke="#0B0B0C" stroke-width="2"/>
    ${labels}
  </svg>`;
}

function jumpToLesson(lessonId){
  localStorage.setItem("xauusd_jump_lesson", lessonId);
  location.href = "materi.html";
}

function renderStats(state){
  const stats = computeStats(state);
  const items = [
    { icon:"book", num:stats.total, lbl:"Semua Materi", title:"Total Materi" },
    { icon:"checkCircle", num:stats.done, lbl:"Materi", title:"Materi Selesai" },
    { icon:"flame", num:`${state.streak} Hari`, lbl:"Pertahankan!", title:"Streak Belajar" },
    { icon:"award", num:7, lbl:"Badge", title:"Achievement" },
  ];
  document.getElementById("statsMount").innerHTML = `
    <div class="stat-grid">
      ${items.map(it=>`
        <div class="stat-card fade-up">
          <span class="stat-icon">${ICONS[it.icon]}</span>
          <div class="num">${it.num}</div>
          <div class="lbl"><b style="color:var(--ink-950);display:block;font-size:12px;margin-bottom:1px;">${it.title}</b>${it.lbl}</div>
        </div>
      `).join("")}
    </div>
  `;
}

function renderRecentTable(state){
  const flat = flattenLessons(state);
  let curIdx = flat.findIndex(l=> !l.done && !isLocked(state, l.id));
  if(curIdx === -1) curIdx = flat.length - 1;
  const start = Math.max(0, curIdx - 2);
  const slice = flat.slice(start, start + 5);

  const rows = slice.map((l, i)=>{
    const locked = isLocked(state, l.id);
    let status = "locked", label = "Terkunci";
    if(l.done){ status="done"; label="Selesai"; }
    else if(!locked){ status="progress"; label="Sedang Berlangsung"; }
    const icon = status === "locked" ? ICONS.lock : ICONS.play;
    const tagIcon = status==="done"?ICONS.check:(status==="progress"?ICONS.clock:ICONS.lock);
    const clickable = status !== "locked";
    return `
      <tr class="${clickable?"clickable":""}" data-lesson="${l.id}" style="${clickable?"cursor:pointer":""}">
        <td>${l.day}</td>
        <td>
          <div style="display:flex;align-items:center;gap:12px;">
            <span class="row-icon">${icon}</span>
            <div><span class="mat-title">${l.title}</span><div class="mat-sub">${l.weekTitle}</div></div>
          </div>
        </td>
        <td><span class="tag ${status}">${tagIcon}${label}</span></td>
      </tr>`;
  }).join("");

  document.getElementById("recentMount").innerHTML = `
    <div class="panel fade-up">
      <div class="panel-head"><h3>Materi Terakhir</h3><a href="materi.html">Lihat semua</a></div>
      <table class="materials">
        <thead><tr><th style="width:60px;">Hari</th><th>Materi</th><th style="width:170px;">Status</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
  document.querySelectorAll("#recentMount tr.clickable").forEach(tr=>{
    tr.addEventListener("click", ()=> jumpToLesson(tr.dataset.lesson));
  });
}

function renderRoadmap(state){
  const stats = computeStats(state);
  const cur = currentWeek(state);
  const items = stats.weekStats.map(w=>{
    const isDone = w.pct === 100;
    const isCurrent = w.id === cur.id && !isDone;
    const cls = isDone ? "done" : (isCurrent ? "current" : "");
    const dotIcon = isDone ? ICONS.check : (isCurrent ? ICONS.play : "");
    return `
      <div class="rm-item ${cls}">
        <div class="rm-line"></div>
        <span class="rm-dot">${dotIcon}</span>
        <div class="rm-text">
          <span class="week">Minggu ${w.title === cur.title ? "" : ""}${stats.weekStats.indexOf(w)+1}</span>
          <b>${w.title}</b>
          <div class="frac">${w.done}/${w.total} Materi</div>
        </div>
      </div>`;
  }).join("");

  document.getElementById("roadmapMount").innerHTML = `
    <div class="panel fade-up">
      <div class="panel-head"><h3>Peta Belajar</h3><a href="materi.html">Lihat semua</a></div>
      <div class="roadmap">${items}</div>
    </div>
  `;
}

function renderRail(state){
  const stats = computeStats(state);
  const cur = currentWeek(state);
  const curWeekStat = stats.weekStats.find(w=>w.id===cur.id);
  const nxt = nextLesson(state);
  const quote = QUOTES[0];
  const r = 38, c = 2*Math.PI*r;
  const dash = c * (stats.overallPct/100);

  document.getElementById("railMount").innerHTML = `
    <div class="rail-card fade-up">
      <div class="eyebrow" style="margin-bottom:10px;">Progres Keseluruhan</div>
      <div class="donut-wrap">
        <svg class="donut" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--line-soft)" stroke-width="10"/>
          <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--ink-950)" stroke-width="10"
            stroke-dasharray="${dash} ${c}" stroke-linecap="round" transform="rotate(-90 50 50)"/>
          <text x="50" y="55" text-anchor="middle" font-size="20" font-weight="800" fill="var(--ink-950)">${stats.overallPct}%</text>
        </svg>
        <div class="donut-label"><b>Total Progres</b><span>${stats.done} dari ${stats.total} Materi</span><br><span style="color:var(--gold-700);font-weight:700;">Kamu hebat! Terus semangat.</span></div>
      </div>
    </div>

    <div class="rail-card fade-up" style="margin-top:16px;">
      <div class="row" style="display:flex;justify-content:space-between;align-items:baseline;">
        <span class="eyebrow">Minggu Saat Ini</span><b style="font-size:13px;">${curWeekStat.pct}%</b>
      </div>
      <b style="font-size:15px;display:block;margin:6px 0 10px;">${cur.title}</b>
      <div class="bar-track"><div class="bar-fill" style="width:${curWeekStat.pct}%"></div></div>
      <p style="font-size:12px;color:var(--muted);margin:8px 0 0;">${curWeekStat.done} dari ${curWeekStat.total} Materi Selesai</p>
      ${nxt? `
      <div class="next-lesson">
        <div><span class="lbl">Materi Berikutnya</span><b style="display:block;margin-top:4px;">${nxt.lesson.title}</b></div>
        <button class="play-btn" id="railPlayBtn">${ICONS.play}</button>
      </div>` : ""}
    </div>

    <div class="rail-card fade-up" style="margin-top:16px;">
      <div class="panel-head" style="margin-bottom:6px;"><h3 style="font-size:15px;">Achievement Terbaru</h3><a href="#" data-soon="1">Lihat semua</a></div>
      ${achievementRow("trophy","Market Structure Master","Selesaikan semua materi di Minggu 2")}
      ${achievementRow("flame", `${state.streak} Hari Berturut-turut`,"Belajar 7 hari berturut-turut")}
      ${achievementRow("award","Lesson Explorer","Selesaikan 10 materi")}
    </div>

    <div class="quote-card fade-up" style="margin-top:16px;">
      <span class="mark">&ldquo;</span>
      <p>${quote.text}</p>
      <div class="by">— ${quote.by}</div>
    </div>
  `;

  const railPlay = document.getElementById("railPlayBtn");
  if(railPlay && nxt) railPlay.addEventListener("click", ()=>jumpToLesson(nxt.lesson.id));
}
function achievementRow(icon, title, sub){
  return `<div class="ach-row"><span class="ach-ic">${ICONS[icon]}</span><div><b>${title}</b><span>${sub}</span></div></div>`;
}

function renderQuickActions(){
  const items = [
    { icon:"book", title:"Kelola Minggu", sub:"Buat, edit, dan atur minggu pembelajaran.", href:"admin.html" },
    { icon:"file", title:"Kelola Materi", sub:"Tambah, edit, dan susun materi per hari.", href:"admin.html" },
    { icon:"help", title:"Kelola Kuis", sub:"Buat dan kelola kuis untuk setiap minggu.", soon:true },
    { icon:"upload", title:"Upload Materi", sub:"Upload video, PDF, dan file pendukung.", soon:true },
  ];
  document.getElementById("quickMount").innerHTML = `
    <div class="panel-head" style="margin-top:8px;"><h3>Siapkan Materi</h3></div>
    <p style="font-size:13px;color:var(--muted);margin:-8px 0 4px;">Kelola dan persiapkan materi pembelajaran untuk siswa Anda.</p>
    <div class="quick-grid">
      ${items.map(it=>`
        <div class="quick-card" data-href="${it.href||"#"}" ${it.soon?'data-soon="1"':""}>
          <span class="qi">${ICONS[it.icon]}</span>
          <b>${it.title}</b>
          <p>${it.sub}</p>
          <span class="go">Buka ${ICONS.arrowRight}</span>
        </div>
      `).join("")}
    </div>
  `;
  document.querySelectorAll(".quick-card").forEach(card=>{
    card.addEventListener("click", ()=>{
      if(card.dataset.soon){ showToast("Halaman ini segera hadir di versi berikutnya", ICONS.clock); return; }
      location.href = card.dataset.href;
    });
  });
}

function initDashboard(){
  const state = studentView(getState());
  mountShell({
    active:"dashboard",
    roleLabel:"Pelajar",
    topbarLeftHTML:`<div class="greet"><h1>Halo, ${USER.name}! 👋</h1><p>Teruskan perjalananmu untuk menjadi trader yang konsisten dan menguntungkan.</p></div>`
  });
  renderHero(state);
  renderStats(state);
  renderRecentTable(state);
  renderRoadmap(state);
  renderRail(state);
  renderQuickActions();
}

document.addEventListener("DOMContentLoaded", initDashboard);
