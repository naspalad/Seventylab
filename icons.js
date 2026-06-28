/* XAUUSD Academy — Materi Pembelajaran (student learning content) */

let mState = null;
let mActiveWeek = null;
let mActiveLesson = null;

const LEVEL_STYLE = {
  Beginner:{bg:"var(--green-100)", fg:"var(--green-700)"},
  Intermediate:{bg:"var(--gold-100)", fg:"var(--gold-700)"},
  Advanced:{bg:"var(--amber-100)", fg:"var(--amber-600)"},
};

function initMateri(){
  mState = studentView(getState());
  mountShell({ active:"materi", roleLabel:"Pelajar", topbarLeftHTML:"" });

  const jump = localStorage.getItem("xauusd_jump_lesson");
  if(jump){
    localStorage.removeItem("xauusd_jump_lesson");
    const found = findLesson(mState, jump);
    if(found){ showDetail(found.week.id, found.lesson.id); return; }
  }
  showOverview();
}

function showOverview(){
  document.getElementById("detailMount").style.display = "none";
  document.getElementById("overviewMount").style.display = "block";
  renderOverview();
}

function showDetail(weekId, lessonId){
  mActiveWeek = weekId;
  const week = mState.curriculum.find(w=>w.id===weekId);
  mActiveLesson = lessonId || (week.lessons.find(l=>!isLocked(mState,l.id))||week.lessons[0]).id;
  document.getElementById("overviewMount").style.display = "none";
  document.getElementById("detailMount").style.display = "block";
  renderDetail();
}

function renderOverview(){
  const stats = computeStats(mState);
  const cards = mState.curriculum.map((w,i)=>{
    const ws = stats.weekStats.find(s=>s.id===w.id);
    const isDone = ws.pct===100;
    return `
    <div class="card fade-up" style="padding:18px;cursor:pointer;" data-week="${w.id}">
      <div class="week-thumb" style="height:96px;margin-bottom:14px;">
        <span class="wk">MINGGU ${i+1}</span>
        <span class="ti">${w.title.toUpperCase()}</span>
      </div>
      <h3 style="font-size:15.5px;margin:0 0 6px;">${w.title}</h3>
      <p style="font-size:12.5px;color:var(--muted);margin:0 0 14px;min-height:34px;">${w.desc}</p>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
        <div class="bar-track" style="flex:1;"><div class="bar-fill" style="width:${ws.pct}%"></div></div>
        <span style="font-size:12px;font-weight:700;color:var(--muted);">${ws.pct}%</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;color:var(--muted);">${ws.done} dari ${ws.total} materi</span>
        <span class="tag ${isDone?"done":"progress"}">${isDone?ICONS.check:ICONS.clock}${isDone?"Selesai":"Berjalan"}</span>
      </div>
    </div>`;
  }).join("");

  document.getElementById("overviewMount").innerHTML = `
    <div style="margin-bottom:22px;">
      <h1 style="font-size:21px;margin:0 0 4px;font-weight:800;">Materi Pembelajaran</h1>
      <p style="font-size:13.5px;color:var(--muted);margin:0;">Pilih minggu untuk melanjutkan perjalanan belajarmu.</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;">${cards}</div>
  `;
  document.querySelectorAll("#overviewMount [data-week]").forEach(card=>{
    card.addEventListener("click", ()=> showDetail(card.dataset.week));
  });
}

function renderDetail(){
  const week = mState.curriculum.find(w=>w.id===mActiveWeek);
  const idx = mState.curriculum.indexOf(week);
  const ws = computeStats(mState).weekStats.find(s=>s.id===week.id);

  document.getElementById("detailMount").innerHTML = `
    <a class="backlink" id="backToOverview">${ICONS.chevLeft} Kembali ke Materi Pembelajaran</a>
    <div class="week-banner fade-up">
      <div class="week-thumb">
        <span class="wk">MINGGU ${idx+1}</span>
        <span class="ti">${week.title.toUpperCase()}</span>
      </div>
      <div class="week-info">
        <h2>Minggu ${idx+1} - ${week.title}</h2>
        <p>${week.desc}</p>
        <div class="barline">
          <span style="font-size:12.5px;color:var(--muted);white-space:nowrap;">${ws.done} dari ${ws.total} materi selesai</span>
          <div class="bar-track"><div class="bar-fill" style="width:${ws.pct}%"></div></div>
          <span class="pct">${ws.pct}%</span>
        </div>
      </div>
      <div class="week-state">
        <span class="tag ${ws.pct===100?"done":"progress"}">${ws.pct===100?ICONS.check:ICONS.clock}${ws.pct===100?"Selesai":"Berjalan"}</span>
      </div>
    </div>

    <div class="materi-grid">
      <div class="panel" style="padding:14px;">
        <div class="eyebrow" style="padding:4px 10px 12px;">Daftar Materi</div>
        <div class="lesson-list" id="lessonList"></div>
      </div>
      <div class="panel" id="viewerMount"></div>
    </div>
  `;

  document.getElementById("backToOverview").addEventListener("click", showOverview);
  renderLessonList();
  const startLesson = week.lessons.find(l=>l.id===mActiveLesson) || week.lessons[0];
  renderViewer(startLesson);
}

function renderLessonList(){
  const week = mState.curriculum.find(w=>w.id===mActiveWeek);
  document.getElementById("lessonList").innerHTML = week.lessons.map((l,i)=>{
    const locked = isLocked(mState, l.id);
    const isActive = l.id === mActiveLesson;
    const cls = `lesson-item${isActive?" active":""}${l.done?" done":""}${locked?" locked":""}`;
    const statusIcon = locked ? ICONS.lock : (l.done ? ICONS.checkCircle : "");
    return `
      <div class="${cls}" data-lesson="${l.id}">
        <span class="lesson-num">${l.done?ICONS.check:(i+1)}</span>
        <div class="lesson-text"><b>${l.title}</b><span>${l.sub}</span></div>
        <span class="lesson-status">${statusIcon}</span>
      </div>`;
  }).join("");

  document.querySelectorAll("#lessonList .lesson-item").forEach(item=>{
    if(item.classList.contains("locked")){
      item.addEventListener("click", ()=> showToast("Selesaikan materi sebelumnya untuk membuka ini", ICONS.lock));
      return;
    }
    item.addEventListener("click", ()=>{
      mActiveLesson = item.dataset.lesson;
      renderLessonList();
      const week = mState.curriculum.find(w=>w.id===mActiveWeek);
      renderViewer(week.lessons.find(l=>l.id===mActiveLesson));
    });
  });
}

function renderViewer(lesson){
  const lvl = LEVEL_STYLE[lesson.level] || LEVEL_STYLE.Beginner;
  const isPdf = lesson.content.type === "pdf";
  const canDownload = isPdf && lesson.content.pdfUrl;

  document.getElementById("viewerMount").innerHTML = `
    <div class="viewer-head">
      <div>
        <span class="tag" style="background:${lvl.bg};color:${lvl.fg};">${lesson.level}</span>
        <h2>${lesson.title.toUpperCase()}</h2>
      </div>
      <div class="viewer-actions">
        ${isPdf ? `<a class="btn btn-ghost" id="dlBtn" href="${canDownload?lesson.content.pdfUrl:"#"}" ${canDownload?`download="${escapeAttr(lesson.content.fileName || lesson.title+".pdf")}" target="_blank" rel="noopener"`:""}>${ICONS.download} PDF</a>` : ""}
        <button class="btn ${lesson.done?"btn-ghost":"btn-dark"}" id="markDoneBtn">${ICONS.check} ${lesson.done?"Sudah Selesai":"Tandai Selesai"}</button>
      </div>
    </div>
    <p class="viewer-desc">${lesson.desc}</p>

    ${lessonContentHTML(lesson)}
    ${lessonBodyHTML(lesson)}
  `;

  document.getElementById("markDoneBtn").addEventListener("click", ()=> toggleDone(lesson.id));
  enhancePdfViewer(lesson);
  enhanceVideoPlayer(lesson);

  const dlBtn = document.getElementById("dlBtn");
  if(dlBtn && !canDownload){
    dlBtn.addEventListener("click", e=>{ e.preventDefault(); showToast("Admin belum menambahkan file PDF untuk materi ini", ICONS.lock); });
  }
}

function toggleDone(lessonId){
  const found = findLesson(mState, lessonId);
  if(!found) return;
  found.lesson.done = !found.lesson.done;

  if(found.lesson.done) showToast("Materi ditandai selesai. Lanjutkan ke materi berikutnya!", ICONS.checkCircle);
  saveState(mState);
  renderLessonList();
  renderViewer(found.lesson);
}

document.addEventListener("DOMContentLoaded", initMateri);
