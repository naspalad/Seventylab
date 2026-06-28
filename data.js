/* XAUUSD Academy — Siapkan Materi (admin content management) */

let aState = null;
let aActiveWeekId = null;
let aActiveLessonId = null;
let aEditingWeek = false;

function initAdmin(){
  aState = getState();
  if(aState.curriculum.length){
    aActiveWeekId = aState.curriculum[0].id;
    const firstLesson = aState.curriculum[0].lessons[0];
    if(firstLesson) aActiveLessonId = firstLesson.id;
  }

  mountShell({
    active:"admin",
    roleLabel:"Admin",
    topbarLeftHTML:`
      <div class="greet"><h1 style="font-size:20px;">Siapkan Materi</h1><p>Kelola seluruh isi pembelajaran XAUUSD.</p></div>
      <div class="topbar-actions">
        <button class="btn btn-ghost" id="topAddWeekBtn">${ICONS.plus} Tambah Minggu</button>
        <button class="btn btn-dark" id="topAddLessonBtn">${ICONS.plus} Tambah Materi</button>
      </div>
    `
  });
  document.getElementById("topAddWeekBtn").addEventListener("click", addWeek);
  document.getElementById("topAddLessonBtn").addEventListener("click", ()=>addLesson());

  renderAll();
}

function renderAll(){
  renderWeekListCol();
  renderWeekDetailCol();
  renderEditorCol();
}

/* ---------- COLUMN 1: week list ---------- */
function renderWeekListCol(){
  const stats = computeStats(aState);
  const html = aState.curriculum.map((w,i)=>{
    const ws = stats.weekStats.find(s=>s.id===w.id);
    return `
      <div class="week-card-sm${w.id===aActiveWeekId?" active":""}" data-week="${w.id}">
        <div class="top">
          <div><b>Minggu ${i+1}</b><span class="sub">${w.title}</span></div>
          <span class="dots-btn">${ICONS.grip}</span>
        </div>
        <span class="sub" style="display:block;margin-top:4px;">${w.lessons.length} materi</span>
        <div class="meta">
          <div class="bar-track" style="flex:1;margin-right:10px;"><div class="bar-fill" style="width:${ws.pct}%"></div></div>
          <span>${ws.pct}%</span>
        </div>
      </div>`;
  }).join("");

  document.getElementById("weekListCol").innerHTML = `
    <div class="eyebrow" style="margin-bottom:10px;">Daftar Minggu</div>
    <p style="font-size:12px;color:var(--muted);margin:-4px 0 14px;">Kelola dan atur minggu pembelajaran.</p>
    ${html || `<p style="font-size:12.5px;color:var(--muted);">Belum ada minggu. Tambahkan minggu baru.</p>`}
    <button class="btn btn-ghost btn-block" id="addWeekBtn" style="margin-top:6px;">${ICONS.plus} Tambah Minggu Baru</button>
  `;
  document.getElementById("addWeekBtn").addEventListener("click", addWeek);
  document.querySelectorAll("#weekListCol .week-card-sm").forEach(card=>{
    card.addEventListener("click", ()=>{
      aActiveWeekId = card.dataset.week;
      aEditingWeek = false;
      const w = aState.curriculum.find(x=>x.id===aActiveWeekId);
      aActiveLessonId = w.lessons[0] ? w.lessons[0].id : null;
      renderAll();
    });
  });
}

function addWeek(){
  const w = { id:"w"+Date.now(), title:"Minggu Baru", desc:"Deskripsi minggu ini.", lessons:[] };
  aState.curriculum.push(w);
  saveState(aState);
  aActiveWeekId = w.id; aActiveLessonId = null; aEditingWeek = true;
  renderAll();
  showToast("Minggu baru ditambahkan", ICONS.checkCircle);
}

/* ---------- COLUMN 2: week detail + lesson rows ---------- */
function renderWeekDetailCol(){
  const col = document.getElementById("weekDetailCol");
  const week = aState.curriculum.find(w=>w.id===aActiveWeekId);
  if(!week){
    col.innerHTML = `<p style="font-size:13px;color:var(--muted);">Pilih atau buat minggu untuk mulai mengelola materi.</p>`;
    return;
  }
  const idx = aState.curriculum.indexOf(week);
  const ws = computeStats(aState).weekStats.find(s=>s.id===week.id);

  const headerHTML = aEditingWeek ? `
    <div class="field"><label>Judul Minggu</label><input type="text" id="weekTitleInput" value="${escapeAttr(week.title)}" /></div>
    <div class="field"><label>Deskripsi</label><textarea id="weekDescInput">${escapeHtml(week.desc)}</textarea></div>
    <div style="display:flex;gap:10px;"><button class="btn btn-dark" id="saveWeekBtn">${ICONS.check} Simpan</button><button class="btn btn-ghost" id="cancelWeekBtn">Batal</button></div>
  ` : `
    <span class="eyebrow">MINGGU ${idx+1}</span>
    <h3 style="font-size:18px;margin:6px 0 8px;">${week.title}</h3>
    <p style="font-size:13px;color:var(--muted);margin:0 0 14px;">${week.desc || "Belum ada deskripsi."}</p>
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
      <span style="font-size:12.5px;color:var(--muted);white-space:nowrap;">${week.lessons.length} materi</span>
      <div class="bar-track" style="flex:1;"><div class="bar-fill" style="width:${ws.pct}%"></div></div>
      <span style="font-size:12.5px;font-weight:700;">${ws.pct}%</span>
    </div>
    <div style="display:flex;gap:10px;margin-bottom:20px;">
      <button class="btn btn-ghost btn-sm" id="editWeekBtn">${ICONS.edit} Edit Minggu</button>
      <button class="btn btn-ghost btn-sm" id="dupWeekBtn">${ICONS.copy} Duplikat</button>
      <button class="btn btn-danger btn-sm" id="delWeekBtn">${ICONS.trash} Hapus</button>
    </div>
  `;

  const rowsHTML = week.lessons.map((l,i)=>`
    <div class="mat-row${l.id===aActiveLessonId?" active":""}" data-lesson="${l.id}">
      <span class="drag">${ICONS.grip}</span>
      <span class="num">${i+1}</span>
      <div class="info"><b>${l.title}</b><span>${l.duration}</span></div>
      <span class="pub-badge ${l.published?"live":"draft"}">${l.published?"Live":"Draft"}</span>
      <div class="mat-actions">
        <span class="icon-mini" data-act="edit" title="Edit">${ICONS.edit}</span>
        <span class="icon-mini" data-act="pdf" title="Buka PDF">${ICONS.file}</span>
        <span class="icon-mini" data-act="video" title="Buka Video">${ICONS.video}</span>
        <span class="icon-mini del" data-act="del" title="Hapus">${ICONS.trash}</span>
      </div>
    </div>`).join("");

  col.innerHTML = `
    ${headerHTML}
    <div class="panel-head" style="margin-top:4px;">
      <h3 style="font-size:14.5px;">Daftar Materi</h3>
      <button class="btn btn-ghost btn-sm" id="addLessonBtn">${ICONS.plus} Tambah Materi</button>
    </div>
    <p style="font-size:12px;color:var(--muted);margin:-6px 0 10px;">Atur urutan materi untuk minggu ini.</p>
    <div id="lessonRows">${rowsHTML || `<p style="font-size:12.5px;color:var(--muted);">Belum ada materi di minggu ini.</p>`}</div>
  `;

  if(aEditingWeek){
    document.getElementById("saveWeekBtn").addEventListener("click", ()=>{
      week.title = document.getElementById("weekTitleInput").value || week.title;
      week.desc = document.getElementById("weekDescInput").value;
      aEditingWeek = false;
      saveState(aState);
      renderAll();
      showToast("Minggu disimpan", ICONS.checkCircle);
    });
    document.getElementById("cancelWeekBtn").addEventListener("click", ()=>{ aEditingWeek=false; renderWeekDetailCol(); });
  } else {
    document.getElementById("editWeekBtn").addEventListener("click", ()=>{ aEditingWeek = true; renderWeekDetailCol(); });
    document.getElementById("dupWeekBtn").addEventListener("click", ()=>duplicateWeek(week));
    document.getElementById("delWeekBtn").addEventListener("click", ()=>deleteWeek(week));
  }

  document.getElementById("addLessonBtn").addEventListener("click", ()=>addLesson());
  document.querySelectorAll("#lessonRows .mat-row").forEach(row=>{
    row.addEventListener("click", (e)=>{
      const act = e.target.closest(".icon-mini")?.dataset.act;
      const lessonId = row.dataset.lesson;
      const rowLesson = week.lessons.find(l=>l.id===lessonId);
      if(act === "del"){ deleteLesson(lessonId); return; }
      if(act === "pdf"){
        if(rowLesson.content.type==="pdf" && rowLesson.content.pdfUrl){ window.open(rowLesson.content.pdfUrl, "_blank"); }
        else { showToast("Belum ada PDF untuk materi ini", ICONS.lock); }
        return;
      }
      if(act === "video"){
        if(rowLesson.content.type==="video" && rowLesson.content.videoFileId){
          videoBlobStore.get(rowLesson.content.videoFileId).then(blob=>{
            if(blob) window.open(URL.createObjectURL(blob), "_blank");
            else showToast("Video tidak ditemukan di browser ini", ICONS.lock);
          });
          return;
        }
        const id = extractYouTubeId(rowLesson.content.videoUrl);
        if(rowLesson.content.type==="video" && id){ window.open(youtubeWatchUrl(id), "_blank"); }
        else { showToast("Belum ada video untuk materi ini", ICONS.lock); }
        return;
      }
      aActiveLessonId = lessonId;
      renderWeekDetailCol();
      renderEditorCol();
    });
  });
}

function duplicateWeek(week){
  const copy = JSON.parse(JSON.stringify(week));
  copy.id = "w"+Date.now();
  copy.title = week.title + " (Copy)";
  copy.lessons = copy.lessons.map((l,i)=> ({...l, id:"m"+Date.now()+"_"+i}));
  const idx = aState.curriculum.indexOf(week);
  aState.curriculum.splice(idx+1, 0, copy);
  saveState(aState);
  aActiveWeekId = copy.id;
  aActiveLessonId = copy.lessons[0] ? copy.lessons[0].id : null;
  renderAll();
  showToast("Minggu berhasil diduplikat", ICONS.checkCircle);
}

function deleteWeek(week){
  if(!confirm(`Hapus minggu "${week.title}" beserta seluruh materinya?`)) return;
  aState.curriculum = aState.curriculum.filter(w=>w.id!==week.id);
  saveState(aState);
  aActiveWeekId = aState.curriculum[0] ? aState.curriculum[0].id : null;
  aActiveLessonId = aActiveWeekId ? (aState.curriculum[0].lessons[0]?.id || null) : null;
  renderAll();
  showToast("Minggu dihapus", ICONS.trash);
}

function addLesson(){
  const week = aState.curriculum.find(w=>w.id===aActiveWeekId);
  if(!week){ showToast("Pilih minggu terlebih dahulu", ICONS.lock); return; }
  const l = { id:"m"+Date.now(), title:"Materi Baru", sub:week.title, level:"Beginner", duration:"15 Menit",
    done:false, published:false, desc:"",
    content:{type:"video", videoUrl:"", videoFileId:"", videoFileName:"", pdfUrl:"", imageUrl:"", linkUrl:"", fileName:""}, bodyHtml:"" };
  week.lessons.push(l);
  saveState(aState);
  aActiveLessonId = l.id;
  renderAll();
  showToast("Materi baru ditambahkan", ICONS.checkCircle);
}

function deleteLesson(lessonId){
  const week = aState.curriculum.find(w=>w.id===aActiveWeekId);
  const lesson = week.lessons.find(l=>l.id===lessonId);
  if(!confirm(`Hapus materi "${lesson.title}"?`)) return;
  week.lessons = week.lessons.filter(l=>l.id!==lessonId);
  if(aActiveLessonId === lessonId) aActiveLessonId = week.lessons[0] ? week.lessons[0].id : null;
  saveState(aState);
  renderAll();
  showToast("Materi dihapus", ICONS.trash);
}

/* ---------- COLUMN 3: editor ---------- */
function renderEditorCol(){
  const col = document.getElementById("editorCol");
  const week = aState.curriculum.find(w=>w.id===aActiveWeekId);
  const lesson = week ? week.lessons.find(l=>l.id===aActiveLessonId) : null;

  if(!lesson){
    col.innerHTML = `<p style="font-size:13px;color:var(--muted);">Pilih atau tambahkan materi di sebelah kiri untuk mulai mengedit.</p>`;
    return;
  }

  const tabs = [
    {key:"video", label:"Video", icon:"video"},
    {key:"pdf", label:"PDF", icon:"file"},
    {key:"image", label:"Gambar", icon:"image"},
    {key:"link", label:"Link", icon:"link"},
  ];
  const ctype = lesson.content.type || "video";

  col.innerHTML = `
    <div class="panel-head">
      <h3 style="font-size:14.5px;">Edit Materi</h3>
      <button class="btn btn-ghost btn-sm" id="previewBtn">${ICONS.eye} Preview Materi</button>
    </div>
    <p style="font-size:11.5px;color:var(--muted-2);margin:-8px 0 16px;display:flex;align-items:center;gap:8px;">
      ID Materi: ${lesson.id.toUpperCase()}
      <span class="pub-badge ${lesson.published?"live":"draft"}">${lesson.published?"Live — terlihat siswa":"Draft — belum terlihat siswa"}</span>
    </p>

    <div class="field"><label>Judul Materi</label><input type="text" id="fTitle" value="${escapeAttr(lesson.title)}" /></div>
    <div class="field-row">
      <div class="field"><label>Kategori</label>
        <select id="fLevel">
          ${["Beginner","Intermediate","Advanced"].map(o=>`<option value="${o}" ${lesson.level===o?"selected":""}>${o}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label>Durasi</label><input type="text" id="fDuration" value="${escapeAttr(lesson.duration)}" /></div>
    </div>
    <div class="field">
      <label>Deskripsi Singkat</label>
      <textarea id="fDesc" maxlength="200">${escapeHtml(lesson.desc)}</textarea>
      <div class="charcount" id="fDescCount">${lesson.desc.length}/200</div>
    </div>

    <div class="field">
      <label>Konten Materi</label>
      <div class="seg-tabs" id="contentTabs">
        ${tabs.map(t=>`<button data-type="${t.key}" class="${ctype===t.key?"active":""}">${ICONS[t.icon]}${t.label}</button>`).join("")}
      </div>
      <div id="contentFields"></div>
    </div>

    <div class="field">
      <label>Isi Materi</label>
      <div class="editor-toolbar">
        <button data-cmd="bold" title="Bold">${ICONS.bold}</button>
        <button data-cmd="italic" title="Italic">${ICONS.italic}</button>
        <button data-cmd="underline" title="Underline">${ICONS.underline}</button>
        <button data-cmd="insertUnorderedList" title="Bullet list">${ICONS.listUl}</button>
        <button data-cmd="insertOrderedList" title="Numbered list">${ICONS.listOl}</button>
        <button data-cmd="justifyLeft" title="Align left">${ICONS.alignL}</button>
        <button data-cmd="justifyRight" title="Align right">${ICONS.alignR}</button>
        <button data-cmd="formatBlock" data-val="blockquote" title="Quote">${ICONS.quoteIc}</button>
        <button data-cmd="formatBlock" data-val="pre" title="Code">${ICONS.code}</button>
        <button data-cmd="insertImage" title="Sisipkan gambar">${ICONS.image}</button>
      </div>
      <div class="editor-body" id="editorBody" contenteditable="true">${lesson.bodyHtml || "<p>Tulis isi materi di sini...</p>"}</div>
    </div>

    <div class="admin-footbar">
      <button class="btn btn-ghost" id="saveDraftBtn">Simpan Draft</button>
      <button class="btn btn-ghost" id="previewBtn2">${ICONS.eye} Preview Materi</button>
      <button class="btn btn-dark" id="publishBtn">${ICONS.send} ${lesson.published?"Publikasikan Ulang":"Publikasikan"}</button>
    </div>
  `;

  renderContentFields(lesson);
  wireEditorEvents(lesson);
}

function renderContentFields(lesson){
  const mount = document.getElementById("contentFields");
  const c = lesson.content;
  if(c.type === "video"){
    const id = extractYouTubeId(c.videoUrl);
    mount.innerHTML = `
      <button class="btn btn-ghost btn-block file-trigger" style="margin-top:12px;" id="fUploadVideoWrap">
        ${ICONS.upload} Upload File Video dari Komputer
        <input type="file" id="fUploadVideo" accept="video/*" />
      </button>
      <p style="font-size:11px;color:var(--muted-2);margin:8px 0 0;">Cocok untuk video panjang (10-20 menit) — tersimpan langsung di browser ini, tidak perlu YouTube. Maks 300MB.</p>
      <div id="videoPreviewWrap">${videoUploadPreviewHTML(c)}</div>
      <p style="font-size:11px;color:var(--muted-2);margin:16px 0 6px;text-align:center;">— atau pakai link YouTube —</p>
      <div class="field"><label>Video (YouTube)</label><input type="url" id="fVideoUrl" placeholder="https://www.youtube.com/watch?v=..." value="${escapeAttr(c.videoUrl||"")}" /></div>
      <div class="yt-prev" id="ytPrevWrap">${ytPreviewHTML(id)}</div>
    `;
    document.getElementById("fUploadVideo").addEventListener("change", async e=>{
      const file = e.target.files[0];
      if(!file) return;
      if(file.size > 300*1024*1024){ showToast("Video terlalu besar (maks 300MB)", ICONS.lock); return; }
      const videoId = `video_${lesson.id}`;
      showToast("Mengupload video, tunggu sebentar...", ICONS.upload);
      await videoBlobStore.set(videoId, file);
      c.videoFileId = videoId;
      c.videoFileName = file.name;
      saveState(aState);
      document.getElementById("videoPreviewWrap").innerHTML = videoUploadPreviewHTML(c);
      showToast("Video berhasil diupload", ICONS.checkCircle);
    });
    document.getElementById("fVideoUrl").addEventListener("input", e=>{
      c.videoUrl = e.target.value; saveState(aState);
      document.getElementById("ytPrevWrap").innerHTML = ytPreviewHTML(extractYouTubeId(c.videoUrl));
    });
  } else if(c.type === "pdf"){
    mount.innerHTML = `
      <div class="field" style="margin-top:12px;"><label>URL PDF (link Google Drive/Dropbox/lainnya)</label><input type="url" id="fPdfUrl" placeholder="https://..." value="${escapeAttr(c.pdfUrl||"")}" /></div>
      <p style="font-size:11px;color:var(--muted-2);margin:-6px 0 10px;">Tips: link Google Drive otomatis diubah jadi format pratinjau yang bisa ditampilkan langsung.</p>
      <button class="btn btn-ghost btn-block file-trigger" id="fUploadPdfWrap">
        ${ICONS.upload} Upload File PDF dari Komputer
        <input type="file" id="fUploadPdf" accept="application/pdf" />
      </button>
      <div id="pdfPreviewWrap">${pdfUploadPreviewHTML(c)}</div>
    `;
    document.getElementById("fPdfUrl").addEventListener("input", e=>{
      c.pdfUrl = e.target.value; c.fileName = "";
      saveState(aState);
      document.getElementById("pdfPreviewWrap").innerHTML = pdfUploadPreviewHTML(c);
    });
    document.getElementById("fUploadPdf").addEventListener("change", async e=>{
      const file = e.target.files[0];
      if(!file) return;
      if(file.size > 8*1024*1024){ showToast("File terlalu besar (maks 8MB) — coba pakai link saja", ICONS.lock); return; }
      c.pdfUrl = await fileToDataUrl(file);
      c.fileName = file.name;
      saveState(aState);
      document.getElementById("fPdfUrl").value = "";
      document.getElementById("pdfPreviewWrap").innerHTML = pdfUploadPreviewHTML(c);
      showToast("PDF berhasil diupload", ICONS.checkCircle);
    });
  } else if(c.type === "image"){
    mount.innerHTML = `
      <button class="btn btn-ghost btn-block file-trigger" style="margin-top:12px;" id="fUploadImgWrap">
        ${ICONS.upload} Upload Gambar dari Komputer
        <input type="file" id="fUploadImg" accept="image/*" />
      </button>
      <div class="field" style="margin-top:10px;"><label>atau URL Gambar</label><input type="url" id="fImgUrl" placeholder="https://..." value="${escapeAttr(c.imageUrl||"")}" /></div>
      <div id="imgPreviewWrap">${imgPreviewHTML(c)}</div>
    `;
    document.getElementById("fImgUrl").addEventListener("input", e=>{
      c.imageUrl = e.target.value; saveState(aState);
      document.getElementById("imgPreviewWrap").innerHTML = imgPreviewHTML(c);
    });
    document.getElementById("fUploadImg").addEventListener("change", async e=>{
      const file = e.target.files[0];
      if(!file) return;
      if(file.size > 5*1024*1024){ showToast("Gambar terlalu besar (maks 5MB)", ICONS.lock); return; }
      c.imageUrl = await fileToDataUrl(file);
      saveState(aState);
      document.getElementById("fImgUrl").value = "";
      document.getElementById("imgPreviewWrap").innerHTML = imgPreviewHTML(c);
      showToast("Gambar berhasil diupload", ICONS.checkCircle);
    });
  } else {
    mount.innerHTML = `<div class="field" style="margin-top:12px;"><label>URL Tautan</label><input type="url" id="fLinkUrl" placeholder="https://" value="${escapeAttr(c.linkUrl||"")}" /></div>`;
    document.getElementById("fLinkUrl").addEventListener("input", e=>{ c.linkUrl = e.target.value; saveState(aState); });
  }
}

function ytPreviewHTML(id){
  if(id){
    return `<img src="${youtubeThumbUrl(id)}" alt="thumbnail" style="width:100%;border-radius:10px;display:block;" />`;
  }
  return `<span class="thumb">${ICONS.play}</span><span>Tempel link YouTube yang valid untuk melihat thumbnail.</span>`;
}
function videoUploadPreviewHTML(c){
  if(!c.videoFileId) return `<p style="font-size:11.5px;color:var(--muted);margin-top:8px;">Belum ada video diupload.</p>`;
  return `
    <div class="upload-preview">
      <span class="row-icon" style="flex-shrink:0;">${ICONS.play}</span>
      <div style="flex:1;min-width:0;"><span class="name">${escapeHtml(c.videoFileName || "Video tersimpan")}</span></div>
    </div>`;
}
function pdfUploadPreviewHTML(c){
  if(!c.pdfUrl) return `<p style="font-size:11.5px;color:var(--muted);margin-top:8px;">Belum ada file PDF.</p>`;
  return `
    <div class="upload-preview">
      <span class="row-icon" style="flex-shrink:0;">${ICONS.file}</span>
      <div style="flex:1;min-width:0;"><span class="name">${escapeHtml(c.fileName || "Tertaut dari URL")}</span></div>
      <a class="btn btn-ghost btn-sm" href="${c.pdfUrl}" target="_blank" rel="noopener">${ICONS.eye} Lihat</a>
    </div>`;
}
function imgPreviewHTML(c){
  if(!c.imageUrl) return `<p style="font-size:11.5px;color:var(--muted);margin-top:8px;">Belum ada gambar.</p>`;
  return `<div class="upload-preview"><img src="${c.imageUrl}" alt="preview" /><span class="name">Pratinjau gambar</span></div>`;
}

function wireEditorEvents(lesson){
  const fTitle = document.getElementById("fTitle");
  fTitle.addEventListener("input", e=>{
    lesson.title = e.target.value;
    saveState(aState);
    const rowLabel = document.querySelector(`.mat-row[data-lesson="${lesson.id}"] .info b`);
    if(rowLabel) rowLabel.textContent = lesson.title || "Materi Baru";
  });

  document.getElementById("fLevel").addEventListener("change", e=>{ lesson.level = e.target.value; saveState(aState); });
  document.getElementById("fDuration").addEventListener("input", e=>{
    lesson.duration = e.target.value; saveState(aState);
    const rowSub = document.querySelector(`.mat-row[data-lesson="${lesson.id}"] .info span`);
    if(rowSub) rowSub.textContent = lesson.duration;
  });
  document.getElementById("fDesc").addEventListener("input", e=>{
    lesson.desc = e.target.value.slice(0,200); saveState(aState);
    document.getElementById("fDescCount").textContent = `${lesson.desc.length}/200`;
  });

  document.querySelectorAll("#contentTabs button").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      lesson.content.type = btn.dataset.type;
      saveState(aState);
      document.querySelectorAll("#contentTabs button").forEach(b=>b.classList.toggle("active", b===btn));
      renderContentFields(lesson);
    });
  });

  const editorBody = document.getElementById("editorBody");
  editorBody.addEventListener("focus", ()=>{
    if(editorBody.innerHTML.trim() === "<p>Tulis isi materi di sini...</p>"){
      editorBody.innerHTML = "";
    }
  });
  editorBody.addEventListener("input", ()=>{ lesson.bodyHtml = editorBody.innerHTML; saveState(aState); });
  document.querySelectorAll(".editor-toolbar button").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      editorBody.focus();
      document.execCommand(btn.dataset.cmd, false, btn.dataset.val || null);
      lesson.bodyHtml = editorBody.innerHTML; saveState(aState);
    });
  });

  document.getElementById("saveDraftBtn").addEventListener("click", ()=>{ saveState(aState); showToast("Draft disimpan", ICONS.checkCircle); });
  [document.getElementById("previewBtn"), document.getElementById("previewBtn2")].forEach(b=>{
    b.addEventListener("click", ()=> openPreviewModal(lesson));
  });
  document.getElementById("publishBtn").addEventListener("click", ()=>{
    lesson.published = true; saveState(aState);
    showToast("Materi berhasil dipublikasikan — sekarang terlihat di Materi Pembelajaran", ICONS.checkCircle);
    renderWeekDetailCol();
    renderEditorCol();
  });
}

/* ---------- Preview modal (shows exactly what students see) ---------- */
function openPreviewModal(lesson){
  let modal = document.getElementById("previewModal");
  if(!modal){
    modal = document.createElement("div");
    modal.id = "previewModal";
    modal.className = "modal-backdrop";
    document.body.appendChild(modal);
    modal.addEventListener("click", e=>{ if(e.target === modal) closePreviewModal(); });
  }
  const lvl = {Beginner:["var(--green-100)","var(--green-700)"], Intermediate:["var(--gold-100)","var(--gold-700)"], Advanced:["var(--amber-100)","var(--amber-600)"]}[lesson.level] || ["var(--gold-100)","var(--gold-700)"];
  modal.innerHTML = `
    <div class="modal-card">
      <button class="modal-close" id="previewCloseBtn">${ICONS.x}</button>
      <span class="tag" style="background:${lvl[0]};color:${lvl[1]};margin-bottom:10px;">${lesson.level}</span>
      <span class="pub-badge ${lesson.published?"live":"draft"}" style="margin-left:8px;">${lesson.published?"Live":"Draft"}</span>
      <h2 style="font-size:19px;margin:10px 0 4px;">${escapeHtml(lesson.title.toUpperCase())}</h2>
      <p class="viewer-desc">${escapeHtml(lesson.desc || "Belum ada deskripsi.")}</p>
      ${lessonContentHTML(lesson)}
      ${lessonBodyHTML(lesson)}
      <p style="font-size:11.5px;color:var(--muted-2);margin-top:14px;">Ini adalah pratinjau persis seperti yang akan dilihat siswa di Materi Pembelajaran.</p>
    </div>
  `;
  modal.classList.add("open");
  document.getElementById("previewCloseBtn").addEventListener("click", closePreviewModal);
  enhancePdfViewer(lesson);
  enhanceVideoPlayer(lesson);
}
function closePreviewModal(){
  const modal = document.getElementById("previewModal");
  if(modal) modal.classList.remove("open");
}

/* escapeHtml/escapeAttr now live in data.js (shared with the content renderer) */

document.addEventListener("DOMContentLoaded", initAdmin);
