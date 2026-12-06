(function (root) {
'use strict';
const FM = root.FM, { el, toast, dialog, confirmBox } = FM;
const loc = () => (FM.locale ? FM.locale() : 'fa-IR');
/* ذخیره‌ی فایل‌ها */
let dbp = null;
const open = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('fieldmap-media', 1); r.onupgradeneeded = () => r.result.createObjectStore('m', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
const rq = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const put = async (m) => rq((await open()).transaction('m', 'readwrite').objectStore('m').put(m));
const del = async (id) => rq((await open()).transaction('m', 'readwrite').objectStore('m').delete(id));
const get = async (id) => { const m = await rq((await open()).transaction('m').objectStore('m').get(id)); if (m && !m.blob && m.buf) m.blob = new Blob([m.buf], { type: m.type }); return m; };
const stripBlob = (m) => { const r = Object.assign({}, m); if (r.buf) delete r.blob; return r; };
/* شناسه‌های رسانه‌ی یک نقطه */
const idsOf = (p) => { const a = []; [p.mediaId].concat(String(p.mediaIds || '').split(',')).forEach((x) => { if (x && a.indexOf(x) < 0) a.push(x); }); return a; };
const setIds = (p, ids) => { if (ids.length) { p.mediaIds = ids.join(','); p.mediaId = ids[0]; } else { delete p.mediaIds; delete p.mediaId; delete p.mediaType; } };
const coordsOf = (t) => ({ lat: t.f.geometry.coordinates[1], lng: t.f.geometry.coordinates[0] });
function attach(t, id, kind, quiet) {
  const p = t.f.properties = t.f.properties || {}, ids = idsOf(p); ids.push(id); setIds(p, ids); if (!p.mediaType) p.mediaType = kind;
  if (!quiet) { FM.project.renderLayer(t.layer); FM.project.saveSoon(); }
}
/* موقعیت */
function pos() {
  return new Promise((res) => {
    const g = FM.gps && FM.gps.last && FM.gps.last(), la = g && (g.lat != null ? g.lat : g.latitude), ln = g && (g.lng != null ? g.lng : (g.lon != null ? g.lon : g.longitude));
    const fb = () => { const c = FM.map.getCenter(); res({ lat: c.lat, lng: c.lng, src: 'map' }); };
    if (isFinite(la) && isFinite(ln)) return res({ lat: +la, lng: +ln, src: 'gps' });
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, src: 'gps' }), fb, { enableHighAccuracy: true, timeout: 8000, maximumAge: 5000 }); else fb();
  });
}
const toB64 = (blob) => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1]); f.onerror = () => rej(f.error); f.readAsDataURL(blob); });
async function share(m) {
  const ext = /mp4/.test(m.type) ? 'mp4' : /webm/.test(m.type) ? 'webm' : /png/.test(m.type) ? 'png' : 'jpg';
  const name = (m.kind === 'photo' ? 'IMG_' : 'VID_') + new Date(m.time).toISOString().replace(/[:.]/g, '-') + '.' + ext, Lb = root.Lib;
  try {
    if (!Lb || !Lb.Filesystem || !Lb.Share) throw new Error('web');
    const r = await Lb.Filesystem.writeFile({ path: 'exports/' + name, data: await toB64(m.blob), directory: Lb.Directory.Cache, recursive: true });
    await Lb.Share.share({ title: name, url: r.uri, dialogTitle: 'ذخیره یا ارسال' });
  } catch (e) {
    if (e && /cancel/i.test(String(e.message))) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(m.blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
}
/* دکمه‌های پاپ‌آپ نقطه (از project.js صدا زده می‌شود) */
function thumb(f, layer) {
  const p = f.properties || {}, ids = idsOf(p), g = f.geometry, box = el('div', { class: 'pop-btns media-box' });
  if (ids.length) {
    const b = el('button', { type: 'button', text: '🖼 نمایش عکس / فیلم (' + ids.length + ')' });
    b.addEventListener('click', (ev) => { ev.stopPropagation(); FM.map.closePopup(); setTimeout(() => viewer(f, layer, 0), 150); });
    box.appendChild(b);
  }
  if (g && g.type === 'Point') {
    const a = el('button', { type: 'button', text: '📷 افزودن عکس / فیلم' });
    a.addEventListener('click', (ev) => { ev.stopPropagation(); FM.map.closePopup(); setTimeout(() => openCamera({ f, layer }), 150); });
    const gl = el('button', { type: 'button', text: '📁 از گالری' });
    gl.addEventListener('click', (ev) => { ev.stopPropagation(); FM.map.closePopup(); pickFiles({ f, layer }); });
    box.appendChild(a); box.appendChild(gl);
  }
  return box;
}
/* افزودن چند فایل از گالری به یک نقطه */
function pickFiles(t) {
  const i = el('input', { type: 'file', accept: 'image/*,video/*', multiple: '' });
  i.addEventListener('change', async () => {
    const fl = Array.from(i.files || []), c = coordsOf(t); let n = 0;
    for (const file of fl) {
      try {
        const kind = /^video/.test(file.type) ? 'video' : 'photo', id = FM.uid();
        await put({ id, kind, type: file.type || (kind === 'photo' ? 'image/jpeg' : 'video/mp4'), buf: await file.arrayBuffer(), time: Date.now(), lat: c.lat, lng: c.lng, caption: '' });
        attach(t, id, kind, true); n++;
      } catch (e) { toast('ذخیره‌ی فایل روی گوشی ممکن نشد: ' + e.message, 6000); }
    }
    if (n) { FM.project.renderLayer(t.layer); FM.project.saveSoon(); toast('عکس / فیلم به نقطه افزوده شد.'); }
  });
  i.click();
}
/* نمایشگر چندتایی */
async function viewer(f, layer, i0) {
  let i = i0 || 0;
  for (;;) {
    const p = f.properties || {}, ids = idsOf(p); if (!ids.length) return;
    if (i >= ids.length) i = ids.length - 1; if (i < 0) i = 0;
    let m; try { m = await get(ids[i]); } catch (e) { toast('خواندن فایل ممکن نشد: ' + e.message, 6000); return; }
    if (!m || !m.blob) {
      if (await confirmBox('فایل پیدا نشد', 'این مورد از نقطه حذف شود؟')) { ids.splice(i, 1); setIds(p, ids); FM.project.renderLayer(layer); FM.project.saveSoon(); continue; }
      return;
    }
    const u = URL.createObjectURL(m.blob), st = 'width:100%;max-height:48vh;object-fit:contain;border-radius:12px;background:#000';
    const n = m.kind === 'photo' ? el('img', { src: u, style: st }) : el('video', { src: u, controls: '', playsinline: '', style: st });
    n.addEventListener('error', () => toast('این فایل قابل نمایش نیست (ممکن است ذخیره‌ی خراب باشد).', 6000));
    const ta = el('textarea', { class: 'field', rows: 2, placeholder: 'توضیحات…' }); ta.value = m.caption || '';
    const info = el('div', { class: 'hint', dir: 'ltr', text: new Date(m.time).toLocaleString(loc()) });
    const btns = [];
    if (ids.length > 1) btns.push({ label: 'قبلی', value: 'prev' }, { label: 'بعدی', value: 'next' });
    btns.push({ label: 'حذف', value: 'del' }, { label: 'ارسال / ذخیره', value: 'share' }, { label: 'بستن', primary: true, value: null });
    const v = await dialog({ title: (m.kind === 'photo' ? 'عکس' : 'فیلم') + ' ' + (i + 1) + ' / ' + ids.length, body: el('div', {}, [n, info, ta]), focus: false, buttons: btns });
    URL.revokeObjectURL(u);
    if (ta.value.trim() !== (m.caption || '')) { m.caption = ta.value.trim(); try { await put(stripBlob(m)); } catch (e) { /* ignore */ } }
    if (v === 'next') i = (i + 1) % ids.length;
    else if (v === 'prev') i = (i - 1 + ids.length) % ids.length;
    else if (v === 'share') { await share(m); return; }
    else if (v === 'del') {
      if (await confirmBox('حذف', 'این مورد حذف شود؟')) { ids.splice(i, 1); setIds(p, ids); try { await del(m.id); } catch (e) { /* ignore */ } FM.project.renderLayer(layer); FM.project.saveSoon(); }
    } else return;
  }
}
/* پس از ثبت: مرور + توضیحات + ذخیره. target = { f, layer } یعنی افزودن به نقطه‌ی موجود */
async function review(blob, kind, p, target) {
  const u = URL.createObjectURL(blob), st = 'width:100%;max-height:40vh;object-fit:contain;border-radius:12px;background:#000';
  const prev = kind === 'photo' ? el('img', { src: u, style: st }) : el('video', { src: u, controls: '', playsinline: '', style: st });
  const nm = target ? null : el('input', { type: 'text', class: 'field', placeholder: 'نام (اختیاری)' });
  const ds = el('textarea', { class: 'field', rows: 3, placeholder: 'توضیحات…' });
  const info = el('div', { class: 'hint', dir: 'ltr', text: p.lat.toFixed(6) + ', ' + p.lng.toFixed(6) + (p.src === 'map' ? '  (GPS در دسترس نبود؛ مرکز نقشه)' : '') });
  const body = el('div', {}, [prev, info].concat(nm ? [nm] : [], [ds]));
  const r = await dialog({ title: kind === 'photo' ? 'ثبت عکس' : 'ثبت فیلم', body, focus: false, buttons: [{ label: 'دور انداختن', value: false }, { label: 'ذخیره و عکس بعدی', value: 'next' }, { label: 'ذخیره', primary: true, value: true }] });
  URL.revokeObjectURL(u); if (!r) return;
  const id = FM.uid(), time = Date.now();
  try { await put({ id, kind, type: blob.type, buf: await blob.arrayBuffer(), time, lat: p.lat, lng: p.lng, caption: ds.value.trim() }); } catch (e) { toast('ذخیره‌ی فایل روی گوشی ممکن نشد: ' + e.message, 6000); return; }
  let t = target;
  if (target) attach(target, id, kind);
  else {
    const props = { name: nm.value.trim() || FM.project.nextName(kind === 'photo' ? 'IMG' : 'VID'), mediaId: id, mediaIds: id, mediaType: kind, symbol: 'pin', 'marker-color': kind === 'photo' ? '#1f77b4' : '#d62728', time: new Date(time).toLocaleString(loc()) };
    if (ds.value.trim()) props.description = ds.value.trim();
    const feat = { type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } };
    const lay = FM.project.addFeature(feat); t = { f: feat, layer: lay };
    FM.map.setView([p.lat, p.lng], Math.max(FM.map.getZoom(), 18));
  }
  toast('ثبت شد و روی نقشه علامت خورد.');
  if (r === 'next') setTimeout(() => openCamera(t), 300);
}
/* راه جایگزین: دوربین سیستم */
function fileCapture(kind, target) {
  const i = el('input', { type: 'file', accept: kind === 'photo' ? 'image/*' : 'video/*', capture: 'environment' });
  i.addEventListener('change', async () => { const f = i.files && i.files[0]; if (!f) return; const p = target ? coordsOf(target) : await pos(); review(f, kind, p, target); });
  i.click();
}
/* دوربین داخل برنامه */
async function openCamera(target) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !root.MediaRecorder) {
    const r = await dialog({ title: 'دوربین', body: '<p>دوربین داخلی در این گوشی در دسترس نیست. با دوربین سیستم ثبت شود؟</p>', buttons: [{ label: 'عکس', value: 'photo' }, { label: 'فیلم', value: 'video' }, { label: 'بستن', value: null }] });
    if (r) fileCapture(r, target); return;
  }
  const getPos = () => (target ? Promise.resolve(Object.assign(coordsOf(target), { src: 'point' })) : pos());
  let stream = null, facing = 'environment', rec = null, chunks = [], t0 = 0, tick = null;
  const ov = el('div', { class: 'overlay' }), box = el('div', { class: 'modal' });
  const vid = el('video', { autoplay: '', playsinline: '', style: 'width:100%;max-height:55vh;background:#000;border-radius:14px' }); vid.muted = true;
  const info = el('div', { class: 'hint', text: 'در حال باز کردن دوربین…' });
  const bShot = el('button', { type: 'button', class: 'primary', text: '📷 عکس' }), bRec = el('button', { type: 'button', text: '⏺ شروع فیلم' }), bFlip = el('button', { type: 'button', text: '🔄' }), bX = el('button', { type: 'button', text: 'بستن' });
  const row = el('div', { class: 'row modal-btns' }, [bX, bFlip, bRec, bShot]);
  box.appendChild(el('h2', { text: 'دوربین میدانی' })); box.appendChild(vid); box.appendChild(info);
  if (target) { const nmT = (target.f.properties && target.f.properties.name) || ''; box.appendChild(el('div', { class: 'hint', text: '📍 به نقطه‌ی «' + nmT + '» اضافه می‌شود' })); }
  box.appendChild(row); ov.appendChild(box); document.body.appendChild(ov);
  const stop = () => { clearInterval(tick); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; };
  const close = () => { stop(); ov.remove(); };
  async function start() {
    stop();
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: true }); }
    catch (e1) { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } }); info.textContent = 'میکروفن در دسترس نیست؛ فیلم بدون صدا ضبط می‌شود.'; } catch (e2) { close(); toast('اجازه‌ی دوربین داده نشد یا دوربین در دسترس نیست: ' + e2.message, 6000); return false; } }
    vid.srcObject = stream; try { await vid.play(); } catch (e) { /* ignore */ }
    if (!info.textContent.startsWith('میکروفن')) info.textContent = 'آماده'; return true;
  }
  bX.addEventListener('click', () => { if (rec && rec.state === 'recording') { rec.onstop = null; rec.stop(); } close(); });
  bFlip.addEventListener('click', async () => { if (rec) return; facing = facing === 'environment' ? 'user' : 'environment'; await start(); });
  bShot.addEventListener('click', async () => {
    if (rec || !stream || !vid.videoWidth) return;
    const cv = document.createElement('canvas'); cv.width = vid.videoWidth; cv.height = vid.videoHeight; cv.getContext('2d').drawImage(vid, 0, 0);
    const p = await getPos(); cv.toBlob((b) => { close(); if (b) review(b, 'photo', p, target); }, 'image/jpeg', 0.9);
  });
  bRec.addEventListener('click', async () => {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    if (!stream) return;
    const mt = ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((t) => root.MediaRecorder.isTypeSupported(t)) || '';
    const p = await getPos(); chunks = [];
    try { rec = new root.MediaRecorder(stream, mt ? { mimeType: mt } : undefined); } catch (e) { toast('ضبط فیلم در این گوشی پشتیبانی نمی‌شود: ' + e.message, 6000); return; }
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    rec.onstop = () => { const b = new Blob(chunks, { type: rec.mimeType || mt || 'video/webm' }); close(); review(b, 'video', p, target); };
    rec.start(1000); t0 = Date.now(); bRec.textContent = '⏹ پایان فیلم'; bShot.disabled = true; bFlip.disabled = true;
    tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); info.textContent = '🔴 در حال ضبط ' + FM.nf(Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'); }, 500);
  });
  await start();
}
function mount() {
  const sh = document.getElementById('sheet-draw'); if (!sh || document.getElementById('d-camera')) return;
  const b = el('button', { type: 'button', id: 'd-camera', class: 'link', text: '📷 دوربین: عکس / فیلم در موقعیت فعلی' });
  b.addEventListener('click', () => openCamera());
  sh.appendChild(el('div', { class: 'sec' }, [el('h3', { text: 'عکس و فیلم میدانی' }), b, el('p', { class: 'hint', text: 'عکس یا فیلم با موقعیت لحظه‌ی ثبت، روی نقشه نقطه می‌شود و توضیحات شما همراهش ذخیره می‌شود.' })]));
}
mount(); window.addEventListener('load', mount);
FM.media = { open: openCamera, thumb, viewer, get, idsOf };
})(window);
