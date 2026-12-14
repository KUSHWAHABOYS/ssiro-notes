'use strict';
/* SSIRO Notes — files (PDF/Word/photos/audio…), secret locker, ID cards, voice notes, scan-to-PDF, share.
   Loaded after app.js; uses its globals. */

/* ---------- extra icons ---------- */
Object.assign(P, {
  attach: 'M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 0 1 5 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5a2.5 2.5 0 0 0 5 0V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z',
  mic: 'M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z',
  stop: 'M6 6h12v12H6z',
  scan: 'M9.4 10.5l4.77-8.26C13.47 2.09 12.75 2 12 2c-2.4 0-4.6.85-6.32 2.25l3.66 6.35.06-.1zM21.54 9c-.92-2.92-3.15-5.26-6-6.34L11.88 9h9.66zm.26 1h-7.49l.29.5 4.76 8.25C21 16.97 22 14.61 22 12c0-.69-.07-1.35-.2-2zM8.54 12l-3.9-6.75C3.01 7.03 2 9.39 2 12c0 .69.07 1.35.2 2h7.49l-1.15-2zm-6.08 3c.92 2.92 3.15 5.26 6 6.34L12.12 15H2.46zm11.27 0l-3.9 6.76c.7.15 1.42.24 2.17.24 2.4 0 4.6-.85 6.32-2.25l-3.66-6.35-.93 1.6z',
  camera: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z',
  share: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z',
  more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  pdf: 'M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z',
  doc: 'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
  audio: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z',
  video: 'M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z',
  file: 'M6 2c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6H6zm7 7V3.5L18.5 9H13z',
  badge: 'M20 7h-5V4c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v3H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM9 12c.83 0 1.5.67 1.5 1.5S9.83 15 9 15s-1.5-.67-1.5-1.5S8.17 12 9 12zm3 6H6v-.75c0-1 2-1.5 3-1.5s3 .5 3 1.5V18zm1-9h-2V4h2v5zm5 7.5h-4V15h4v1.5zm0-3h-4V12h4v1.5z',
  vault: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z',
  unlock: 'M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6h1.9c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm0 12H6V10h12v10z',
  zoomIn: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zm2.5-4h-2v2H9v-2H7V9h2V7h1v2h2v1z',
  zoomOut: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zM7 9h5v1H7z',
});

/* ---------- encrypted file store ---------- */
const MAX_FILE = 100 * 1024 * 1024;
const fmtSize = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
const extOf = name => (String(name).split('.').pop() || '').toLowerCase();
function kindOf(f) {
  const t = f.type || '', e = extOf(f.name);
  if (t === 'application/pdf' || e === 'pdf') return 'pdf';
  if (e === 'docx' || t.includes('wordprocessingml')) return 'docx';
  if (e === 'doc') return 'doc';
  if (t.startsWith('image/')) return 'image';
  if (t.startsWith('audio/') || ['mp3', 'm4a', 'wav', 'ogg', 'aac', 'opus', 'webm'].includes(e) && !t.startsWith('video/')) return 'audio';
  if (t.startsWith('video/') || ['mp4', 'mov', 'mkv'].includes(e)) return 'video';
  if (t.startsWith('text/') || ['txt', 'csv', 'md', 'json', 'log', 'xml', 'html', 'srt'].includes(e)) return 'text';
  return 'other';
}
const kindIcon = k => ({ pdf: 'pdf', docx: 'doc', doc: 'doc', image: 'image', audio: 'audio', video: 'video', text: 'doc' }[k] || 'file');
async function sha256hex(bytes) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join(''); }
async function storeBytes(bytes) {
  const id = (await sha256hex(bytes)).slice(0, 32);
  if (!(await DB.get('files', id))) {
    const iv = rand(12);
    await DB.put('files', { id, iv: b64(iv), ct: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, S.key, bytes) });
  }
  return id;
}
async function putFile(file) {
  if (file.size > MAX_FILE) throw new Error(`${file.name} बहुत बड़ी है (100 MB तक)`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  return { id: await storeBytes(bytes), name: file.name || 'फ़ाइल', type: file.type || '', size: bytes.length, at: Date.now() };
}
async function getFileBytes(id) {
  const r = await DB.get('files', id);
  if (!r) return null;
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(r.iv) }, S.key, r.ct));
}
/* ids of every file a note points to (plain notes: files; locked notes keep only the ids outside the seal) */
const fileIdsOf = n => n.locked ? (n.fileIds || []) : (n.files || []).map(f => f.id);
async function gcFiles() {
  const keep = new Set();
  for (const n of S.notes.values()) if (!n.deleted) fileIdsOf(n).forEach(id => keep.add(id));
  const all = await DB.tx('files', 'readonly', s => s.getAllKeys());
  for (const id of all || []) if (!keep.has(id)) await DB.del('files', id);
}

/* ---------- secret locker (own PIN, independent of app lock) ---------- */
const LOCKER_IDLE = 3 * 60000;
const L = { key: null, raw: null, at: 0 };
const lockerSet = () => !!S.settings.locker?.pw;
const lockerOpen = () => L.key && Date.now() - L.at < LOCKER_IDLE;
function closeLocker() { L.key = L.raw = null; L.at = 0; }
async function setupLocker() {
  const p = await askNewPassword({ title: 'लॉकर PIN बनाएँ', msg: 'लॉकर की चीज़ें इसी PIN से खुलेंगी। कम से कम 6 अंक/अक्षर।', min: 6 });
  if (!p) return false;
  const raw = rand(32), rc = newRC();
  S.settings.locker = { pw: await wrapWith(p, raw, ITER), rc: await wrapWith(normRC(rc), raw, RC_ITER), hAt: Date.now() };
  await saveSettings();
  L.raw = raw; L.key = await importDek(raw); L.at = Date.now();
  await showRecovery(rc, 'लॉकर का रिकवरी कोड', 'PIN भूल जाएँ तो इसी कोड से लॉकर खुलेगा।');
  S.settings.drive.dirty = true; driveSoon();
  return true;
}
async function openLocker(why = 'लॉकर खोलें') {
  if (lockerOpen()) { L.at = Date.now(); return true; }
  if (!lockerSet()) return setupLocker();
  for (;;) {
    const s = await dialog({ title: why, msg: 'लॉकर PIN डालें (या रिकवरी कोड)', input: 'password' });
    if (s == null) return false;
    const wait = guardWait('locker'); if (wait) { toast(`बहुत बार गलत — ${wait} सेकंड रुकें`); continue; }
    const lk = S.settings.locker;
    let raw = null;
    try { raw = await unwrapWith(s, lk.pw); } catch {}
    if (!raw && normRC(s).length === 20) { try { raw = await unwrapWith(normRC(s), lk.rc); } catch {} }
    if (raw) { guardOk('locker'); L.raw = raw; L.key = await importDek(raw); L.at = Date.now(); return true; }
    guardFail('locker'); toast('PIN गलत है');
  }
}
async function changeLockerPin() {
  if (!(await openLocker('मौजूदा लॉकर PIN'))) return;
  const p = await askNewPassword({ title: 'नया लॉकर PIN', msg: 'कम से कम 6 अंक/अक्षर।', min: 6 });
  if (!p) return;
  S.settings.locker = { ...S.settings.locker, pw: await wrapWith(p, L.raw, ITER), hAt: Date.now() };
  await saveSettings(); S.settings.drive.dirty = true; driveSoon();
  toast('लॉकर PIN बदल गया');
}
const SHELL = ['id', 'title', 'color', 'pinned', 'archived', 'trashedAt', 'labels', 'created', 'updated', 'type', 'deleted', 'cat'];
async function sealNote(n) {
  const shell = {}, content = {};
  for (const [k, v] of Object.entries(n)) (SHELL.includes(k) ? shell : content)[k] = v;
  delete content.locked; delete content.sealed; delete content.fileIds;
  // kind + expiry stay outside the seal so the card can show its type and the expiry warning while locked
  const idMeta = n.type === 'id' ? { idKind: n.idc?.kind, idExp: n.idc?.f?.expiry || '' } : {};
  return { ...shell, ...idMeta, locked: true, fileIds: (n.files || []).map(f => f.id), sealed: await seal(L.key, content) };
}
async function unsealNote(n) {
  const content = await unseal(L.key, n.sealed);
  const out = { ...n, ...content, locked: true };
  delete out.sealed; delete out.fileIds; delete out.idKind; delete out.idExp;
  return out;
}
setInterval(() => { if (L.key && !lockerOpen() && !(E && E.n.locked)) closeLocker(); }, 15000);

/* ---------- ID cards ---------- */
const IDK = {
  aadhaar: { name: 'आधार कार्ड', fields: [['name', 'नाम'], ['number', 'आधार नंबर', 'num'], ['dob', 'जन्म तिथि', 'date'], ['address', 'पता']] },
  pan: { name: 'PAN कार्ड', fields: [['name', 'नाम'], ['number', 'PAN नंबर'], ['father', 'पिता का नाम'], ['dob', 'जन्म तिथि', 'date']] },
  passport: { name: 'पासपोर्ट', fields: [['name', 'नाम'], ['number', 'पासपोर्ट नंबर'], ['issue', 'जारी तिथि', 'date'], ['expiry', 'समाप्ति तिथि', 'date'], ['place', 'जारी स्थान']] },
  dl: { name: 'ड्राइविंग लाइसेंस', fields: [['name', 'नाम'], ['number', 'लाइसेंस नंबर'], ['expiry', 'समाप्ति तिथि', 'date']] },
  voter: { name: 'वोटर ID', fields: [['name', 'नाम'], ['number', 'EPIC नंबर']] },
  bank: { name: 'बैंक खाता', fields: [['name', 'खाताधारक'], ['bank', 'बैंक'], ['number', 'खाता नंबर', 'num'], ['ifsc', 'IFSC'], ['branch', 'शाखा']] },
  card: { name: 'ATM / क्रेडिट कार्ड', fields: [['name', 'कार्ड पर नाम'], ['bank', 'बैंक'], ['number', 'कार्ड नंबर', 'num'], ['expiry', 'समाप्ति (MM/YY)']] },
  rc: { name: 'वाहन RC', fields: [['number', 'वाहन नंबर'], ['name', 'मालिक'], ['expiry', 'बीमा/फिटनेस समाप्ति', 'date']] },
  insurance: { name: 'बीमा पॉलिसी', fields: [['company', 'कंपनी'], ['number', 'पॉलिसी नंबर'], ['name', 'बीमित व्यक्ति'], ['expiry', 'समाप्ति तिथि', 'date']] },
  other: { name: 'अन्य ID', fields: [['label', 'किसका कार्ड'], ['name', 'नाम'], ['number', 'नंबर'], ['expiry', 'समाप्ति तिथि', 'date']] },
};
function parseExpiry(v) {
  if (!v) return null;
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = /^(\d{1,2})\s*\/\s*(\d{2,4})$/.exec(v);
  if (m) { const y = +m[2] < 100 ? 2000 + +m[2] : +m[2]; return new Date(y, +m[1], 0); }
  return null;
}
function expiryState(n) {
  const d = parseExpiry(n.idc?.f?.expiry || n.idExp);
  if (!d) return null;
  const days = Math.floor((d - Date.now()) / 864e5);
  if (days < 0) return { cls: 'bad', text: 'समाप्त हो चुका' };
  if (days <= 60) return { cls: 'warn', text: `${days} दिन में समाप्त` };
  return null;
}
const maskNum = v => { const s = String(v || '').replace(/\s+/g, ''); return s.length > 4 ? '•••• ' + s.slice(-4) : s; };
function idCardHTML(n) {
  const kind = n.idc?.kind || n.idKind;
  const k = IDK[kind] || IDK.other;
  const f = n.idc?.f || {};
  const ex = expiryState(n);
  return `<article class="card idcard" data-id="${esc(n.id)}" tabindex="0">
    <div class="idc-top">${ico('badge')}<span>${esc(kind === 'other' && f.label ? f.label : k.name)}</span>${n.locked ? ico('lock') : ''}</div>
    <div class="c-in">
      <b class="${n.locked && !n.title ? '' : 'nt'}">${esc(n.locked ? (n.title || 'लॉकर में') : (f.name || n.title || ''))}</b>
      ${n.locked ? '' : `<div class="idc-num nt">${esc(maskNum(f.number))}</div>`}
      ${ex ? `<span class="idc-ex ${ex.cls}">${ex.text}</span>` : ''}
    </div>
  </article>`;
}
async function newIdCard() {
  const btns = Object.entries(IDK).map(([k, v]) => `<button type="button" class="kind-btn" data-kind="${k}">${esc(v.name)}</button>`).join('');
  let pick = null;
  const p = dialog({ title: 'कौन-सा कार्ड?', html: `<div class="kinds">${btns}</div>`, okText: 'बंद करें', cancelText: null });
  $('#dlgExtra').querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { pick = b.dataset.kind; $('#dlgOk').click(); });
  await p;
  if (!pick) return;
  const n = blankNote('id');
  n.idc = { kind: pick, f: {} };
  n.items = [];
  if (lockerSet() && !(await openLocker())) return;
  if (lockerSet()) n.locked = true;
  openEditor(n, true);
}
function renderIdForm() {
  const box = $('#edId');
  const isId = E.n.type === 'id';
  box.classList.toggle('hidden', !isId);
  if (!isId) return;
  const k = IDK[E.n.idc.kind] || IDK.other;
  const f = E.n.idc.f || (E.n.idc.f = {});
  box.innerHTML = `<div class="idf-kind">${ico('badge')}<b>${esc(k.name)}</b></div>` + k.fields.map(([key, label, type]) => `
    <label class="idf"><span>${esc(label)}</span><div class="idf-row">
      <input data-f="${key}" type="${type === 'date' ? 'date' : SECRET_FIELDS.includes(key) ? 'password' : 'text'}" ${type === 'num' ? 'inputmode="numeric"' : ''} value="${esc(f[key] || '')}" autocomplete="off" spellcheck="false">
      ${SECRET_FIELDS.includes(key) ? `<button type="button" class="ib sm" data-eyef="${key}" aria-label="दिखाएँ" title="दिखाएँ">${ico('eye')}</button>` : ''}
      ${type !== 'date' ? `<button type="button" class="ib sm" data-copyf="${key}" aria-label="कॉपी" title="कॉपी">${ico('copy')}</button>` : ''}
    </div></label>`).join('') +
    `<p class="idf-hint">आगे-पीछे की फ़ोटो नीचे ${'<span class="inl">' + ico('image') + '</span>'} से जोड़ें</p>`;
}
$('#edId').addEventListener('input', e => {
  const k = e.target.dataset.f; if (!k || !E) return;
  E.n.idc.f[k] = e.target.value;
  if (!E.n.title && k === 'name') { /* card shows name; keep title free */ }
  touch();
});
$('#edId').addEventListener('click', async e => {
  const b = e.target.closest('[data-copyf]'); if (!b || !E) return;
  try { await navigator.clipboard.writeText(E.n.idc.f[b.dataset.copyf] || ''); toast('कॉपी हो गया'); } catch {}
});

/* ---------- attachments in the editor ---------- */
function renderFiles() {
  const files = E.n.files || [];
  $('#edFiles').innerHTML = files.map((f, i) => `<div class="fchip" data-fi="${i}">${ico(kindIcon(kindOf(f)))}<span class="fn nt">${esc(f.name)}</span><small>${fmtSize(f.size)}</small><button class="ib sm" data-rmf="${i}" aria-label="हटाएँ" title="हटाएँ">${ico('close')}</button></div>`).join('');
}
$('#edFiles').addEventListener('click', e => {
  const rm = e.target.closest('[data-rmf]');
  if (rm) { E.n.files.splice(+rm.dataset.rmf, 1); touch(); renderFiles(); return; }
  const c = e.target.closest('[data-fi]');
  if (c) openViewer(E.n.files[+c.dataset.fi]);
});
async function attachFiles(list) {
  for (const file of list) {
    try { E.n.files = E.n.files || []; E.n.files.push(await putFile(file)); }
    catch (err) { toast(err.message || 'फ़ाइल नहीं जुड़ी'); }
  }
  touch(); renderFiles();
}
$('#fileInput').onchange = async e => { const l = [...e.target.files]; e.target.value = ''; if (E && l.length) await attachFiles(l); };

/* ---------- voice note ---------- */
const REC = { mr: null, chunks: [], t0: 0, timer: 0 };
async function toggleRecord() {
  if (REC.mr) { REC.mr.stop(); return; }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast('इस डिवाइस पर रिकॉर्डिंग नहीं हो सकती');
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast('माइक की अनुमति नहीं मिली'); }
  const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(m => MediaRecorder.isTypeSupported?.(m)) || '';
  REC.mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  REC.chunks = []; REC.t0 = Date.now();
  REC.mr.ondataavailable = ev => ev.data.size && REC.chunks.push(ev.data);
  REC.mr.onstop = async () => {
    stream.getTracks().forEach(t => t.stop());
    clearInterval(REC.timer);
    $('#recBar').classList.add('hidden');
    const type = REC.mr.mimeType || 'audio/webm';
    const blob = new Blob(REC.chunks, { type });
    REC.mr = null;
    if (!E || blob.size < 500) return;
    const ext = type.includes('mp4') ? 'm4a' : 'webm';
    const name = `${t('आवाज़')} ${new Date().toLocaleString(I18N.locale(), { dateStyle: 'short', timeStyle: 'short' }).replace(/[/:]/g, '-')}.${ext}`;
    await attachFiles([new File([blob], name, { type })]);
  };
  REC.mr.start();
  $('#recBar').classList.remove('hidden');
  const upd = () => { const s = Math.floor((Date.now() - REC.t0) / 1000); $('#recTime').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  upd(); REC.timer = setInterval(upd, 500);
}
$('#recStop').onclick = () => REC.mr && REC.mr.stop();

/* ---------- scan pages with the camera → PDF ---------- */
function jpegFromImage(file, max = 2000) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(async b => b ? res({ bytes: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height }) : rej(), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(); };
    img.src = url;
  });
}
/* minimal PDF writer: one JPEG per page */
function buildPdf(pages) {
  const parts = [], offsets = [];
  let len = 0;
  const push = x => { const b = typeof x === 'string' ? te.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, body) => { offsets[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const N = pages.length, kids = [];
  for (let i = 0; i < N; i++) kids.push(`${3 + i * 3} 0 R`);
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push(`<< /Type /Pages /Count ${N} /Kids [${kids.join(' ')}] >>`));
  pages.forEach((p, i) => {
    const W = 595, H = Math.round(595 * p.h / p.w);
    const pn = 3 + i * 3, im = pn + 1, cn = pn + 2;
    const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    obj(pn, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${cn} 0 R >>`));
    obj(im, () => { push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`); push(p.bytes); push('\nendstream'); });
    obj(cn, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  });
  const total = 3 + N * 3, xref = len;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++) push(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out = new Uint8Array(len); let o = 0;
  for (const b of parts) { out.set(b, o); o += b.length; }
  return out;
}
const SCAN = { pages: [] };
function pickScan() { $('#scanInput').click(); }
$('#scanInput').onchange = async e => {
  const files = [...e.target.files]; e.target.value = '';
  for (const f of files) { try { SCAN.pages.push(await jpegFromImage(f)); } catch { toast('फ़ोटो नहीं पढ़ी जा सकी'); } }
  if (!SCAN.pages.length) return;
  const more = await dialog({ title: `${SCAN.pages.length} पेज स्कैन हुए`, msg: 'और पेज जोड़ें या PDF बना दें।', okText: 'PDF बनाएँ', cancelText: 'और पेज', });
  if (more === null) return pickScan();
  const pdf = buildPdf(SCAN.pages); SCAN.pages = [];
  const name = `${t('स्कैन')} ${new Date().toLocaleDateString(I18N.locale()).replace(/\//g, '-')}.pdf`;
  await attachFiles([new File([pdf], name, { type: 'application/pdf' })]);
  toast('PDF बन गई');
};

/* ---------- share ---------- */
async function shareNote() {
  const n = E.n;
  const text = n.type === 'id' ? Object.entries(n.idc.f || {}).filter(([, v]) => v).map(([k, v]) => `${t((IDK[n.idc.kind]?.fields.find(x => x[0] === k) || [k, k])[1])}: ${v}`).join('\n')
    : [n.title, n.type === 'list' ? n.items.map(i => (i.done ? '✓ ' : '• ') + i.t).join('\n') : n.body].filter(Boolean).join('\n\n');
  if (navigator.share) { try { await navigator.share({ title: n.title || t('नोट'), text }); } catch {} }
  else { try { await navigator.clipboard.writeText(text); toast('कॉपी हो गया'); } catch {} }
}

/* ---------- editor "more" menu ---------- */
function openMore() {
  const n = E.n;
  const items = [
    ['scan', 'scan', 'कैमरा से स्कैन (PDF)'],
    ['label', 'label', 'लेबल'],
    ['share', 'share', 'शेयर करें'],
    ['copy', 'copy', 'टेक्स्ट कॉपी करें'],
    ...(n.type !== 'id' ? [['list', n.type === 'list' ? 'rows' : 'check', n.type === 'list' ? 'साधारण नोट बनाएँ' : 'चेकलिस्ट बनाएँ']] : []),
  ];
  const m = $('#moreMenu');
  m.innerHTML = items.map(([a, i, t]) => `<button data-m="${a}">${ico(i)}<span>${t}</span></button>`).join('');
  m.classList.remove('hidden');
  setTimeout(() => addEventListener('pointerdown', closeMoreOnOutside, { once: true, capture: true }), 0);
}
function closeMoreOnOutside(e) { if (!e.target.closest('#moreMenu')) $('#moreMenu').classList.add('hidden'); else addEventListener('pointerdown', closeMoreOnOutside, { once: true, capture: true }); }
$('#moreMenu').onclick = e => {
  const b = e.target.closest('[data-m]'); if (!b) return;
  $('#moreMenu').classList.add('hidden');
  ({ scan: pickScan, label: () => $('#edLabel').click(), share: shareNote, copy: () => $('#edCopy').click(), list: () => $('#edCheck').click() })[b.dataset.m]?.();
};
async function toggleNoteLock() {
  if (!E) return;
  if (E.n.locked) {
    const ok = await dialog({ title: 'लॉकर से निकालें?', msg: 'यह नोट फिर से सामान्य नोट्स में दिखेगा।', okText: 'निकालें' });
    if (!ok) return;
    E.n.locked = false;
  } else {
    if (!(await openLocker())) return;
    E.n.locked = true;
    toast('लॉकर में रख दिया');
  }
  E.dirty = true; saveSoon.flush?.(); renderEdBar();
}

/* ---------- file viewer ---------- */
const V = { url: '', meta: null, pdf: null, scale: 1, worker: null };
async function fileBytesOrDrive(meta) {
  let bytes = await getFileBytes(meta.id);
  if (!bytes && driveOn()) {
    toast('Drive से ला रहे हैं…');
    try { bytes = await driveFetchFile(meta.id); } catch (e) { toast(e.message === 'AUTH' ? 'Google खाते से दोबारा जुड़ें' : 'फ़ाइल नहीं मिली'); }
  }
  return bytes;
}
async function openViewer(meta) {
  const bytes = await fileBytesOrDrive(meta);
  if (!bytes) { if (!driveOn()) toast('फ़ाइल इस डिवाइस पर नहीं है'); return; }
  V.meta = meta; V.bytes = bytes; V.scale = 1;
  const k = kindOf(meta);
  const blob = new Blob([bytes], { type: meta.type || (k === 'pdf' ? 'application/pdf' : 'application/octet-stream') });
  V.url = URL.createObjectURL(blob);
  $('#vTitle').textContent = meta.name; $('#vTitle').classList.add('nt');
  $('#vZoom').classList.toggle('hidden', k !== 'pdf');
  const body = $('#vBody');
  body.innerHTML = '<p class="v-msg">खुल रहा है…</p>';
  $('#viewer').classList.remove('hidden');
  history.pushState({ vw: 1 }, '');
  try {
    if (k === 'pdf') await showPdf(bytes);
    else if (k === 'docx') await showDocx(bytes);
    else if (k === 'image') body.innerHTML = `<img class="v-img" src="${V.url}" alt="">`;
    else if (k === 'audio') body.innerHTML = `<div class="v-center">${ico('audio')}<audio controls autoplay src="${V.url}"></audio></div>`;
    else if (k === 'video') body.innerHTML = `<video class="v-video" controls src="${V.url}"></video>`;
    else if (k === 'text' && bytes.length < 3e6) body.innerHTML = `<pre class="v-text">${esc(td.decode(bytes))}</pre>`;
    else body.innerHTML = `<div class="v-center">${ico(kindIcon(k))}<p>${k === 'doc' ? 'पुरानी .doc फ़ाइल यहाँ नहीं खुलती — Word में .docx में सेव करें, या' : 'यह फ़ाइल यहाँ नहीं खुल सकती —'} डाउनलोड करके खोलें</p><button class="btn primary" id="vDl2">डाउनलोड</button></div>`;
    $('#vDl2')?.addEventListener('click', downloadCurrent);
  } catch (e) {
    console.warn(e);
    body.innerHTML = `<div class="v-center">${ico('file')}<p>यह फ़ाइल खुल नहीं पाई</p><button class="btn primary" id="vDl2">डाउनलोड</button></div>`;
    $('#vDl2').onclick = downloadCurrent;
  }
}
function closeViewer(fromPop) {
  if ($('#viewer').classList.contains('hidden')) return;
  $('#viewer').classList.add('hidden');
  $('#vBody').innerHTML = '';
  V.pdf?.destroy?.(); V.pdf = null;
  if (V.url) URL.revokeObjectURL(V.url);
  V.url = ''; V.bytes = null;
  if (!fromPop && history.state?.vw) history.back();
}
addEventListener('popstate', () => { if (!$('#viewer').classList.contains('hidden') && !history.state?.vw) closeViewer(true); }, true);
let pdfLib = null;
async function showPdf(bytes) {
  if (!pdfLib) {
    pdfLib = await import('./vendor/pdf.min.mjs');
    pdfLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.mjs';
  }
  V.pdf = await pdfLib.getDocument({ data: bytes.slice(), isEvalSupported: false }).promise;
  await renderPdfPages();
}
async function renderPdfPages() {
  const body = $('#vBody');
  body.innerHTML = '';
  const width = Math.min(body.clientWidth - 16, 1100) * V.scale;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const doc = V.pdf;
  const io = new IntersectionObserver(entries => entries.forEach(async en => {
    if (!en.isIntersecting || en.target.dataset.done) return;
    en.target.dataset.done = '1';
    const page = await doc.getPage(+en.target.dataset.p);
    const vp0 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: (width / vp0.width) * dpr });
    const c = en.target.querySelector('canvas');
    c.width = vp.width; c.height = vp.height;
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  }), { root: body, rootMargin: '600px 0px' });
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const vp0 = page.getViewport({ scale: 1 });
    const h = Math.round(width * vp0.height / vp0.width);
    const wrap = document.createElement('div');
    wrap.className = 'v-page'; wrap.dataset.p = i; wrap.style.width = width + 'px'; wrap.style.height = h + 'px';
    wrap.innerHTML = '<canvas></canvas>';
    body.appendChild(wrap);
    io.observe(wrap);
  }
}
async function showDocx(bytes) {
  const html = await new Promise((res, rej) => {
    const w = new Worker('vendor/docx-worker.js');
    w.onmessage = e => { w.terminate(); e.data.error ? rej(new Error(e.data.error)) : res(e.data.html); };
    w.onerror = e => { w.terminate(); rej(e); };
    w.postMessage(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), []);
  });
  const dark = document.documentElement.dataset.theme === 'dark';
  const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:"Noto Sans Devanagari","Segoe UI",Roboto,sans-serif;line-height:1.6;padding:16px 20px;margin:0;color:${dark ? '#e8eaed' : '#202124'};background:${dark ? '#202124' : '#fff'};word-wrap:break-word}img{max-width:100%;height:auto}table{border-collapse:collapse;max-width:100%}td,th{border:1px solid #999;padding:4px 6px}a{color:#ea8600}</style></head><body>${html}</body></html>`;
  const f = document.createElement('iframe');
  f.className = 'v-frame';
  f.setAttribute('sandbox', '');
  f.srcdoc = doc;
  $('#vBody').innerHTML = '';
  $('#vBody').appendChild(f);
}
function downloadCurrent() {
  if (!V.url) return;
  const a = document.createElement('a'); a.href = V.url; a.download = V.meta.name;
  document.body.appendChild(a); a.click(); a.remove();
}
async function shareCurrent() {
  if (!V.bytes) return;
  const file = new File([V.bytes], V.meta.name, { type: V.meta.type || 'application/octet-stream' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: V.meta.name }); } catch {} }
  else downloadCurrent();
}
seti($('#vBack'), 'back', 'बंद करें'); seti($('#vShare'), 'share', 'शेयर'); seti($('#vDl'), 'download', 'डाउनलोड');
seti($('#vIn'), 'zoomIn', 'बड़ा करें'); seti($('#vOut'), 'zoomOut', 'छोटा करें');
$('#vBack').onclick = () => closeViewer();
$('#vDl').onclick = downloadCurrent;
$('#vShare').onclick = shareCurrent;
$('#vIn').onclick = () => { if (V.pdf) { V.scale = Math.min(4, V.scale * 1.35); renderPdfPages(); } };
$('#vOut').onclick = () => { if (V.pdf) { V.scale = Math.max(0.5, V.scale / 1.35); renderPdfPages(); } };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#viewer').classList.contains('hidden')) { e.stopPropagation(); closeViewer(); } }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#moreMenu').classList.contains('hidden')) { e.stopPropagation(); $('#moreMenu').classList.add('hidden'); } }, true);

/* ---------- all files view ---------- */
function filesViewHTML() {
  const q = S.q.toLowerCase().trim();
  const rows = [];
  for (const n of live()) {
    if (n.trashedAt || n.locked) continue;
    for (const f of n.files || []) if (!q || f.name.toLowerCase().includes(q)) rows.push({ f, n });
  }
  rows.sort((a, b) => (b.f.at || b.n.updated || 0) - (a.f.at || a.n.updated || 0));
  if (!rows.length) return `<div class="empty">${ico('attach')}<p>${q ? 'कुछ नहीं मिला' : 'नोट में PDF, Word, फ़ोटो या कोई भी फ़ाइल जोड़ें — सब यहाँ दिखेंगी'}</p></div>`;
  return `<div class="contacts">${rows.map(({ f, n }) => `<div class="contact frow" data-fnote="${esc(n.id)}" data-fid="${esc(f.id)}">
    <div class="av fav ${kindOf(f)}">${ico(kindIcon(kindOf(f)))}</div>
    <div class="ct-main nt"><b>${esc(f.name)}</b><span>${fmtSize(f.size)}${n.title ? ' · ' + esc(n.title) : ''}</span></div>
  </div>`).join('')}</div>`;
}
$('#main').addEventListener('click', e => {
  const r = e.target.closest('.frow'); if (!r) return;
  e.stopPropagation();
  const n = S.notes.get(r.dataset.fnote);
  const f = (n?.files || []).find(x => x.id === r.dataset.fid);
  if (f) openViewer(f);
}, true);

/* ---------- Drive: files ---------- */
async function driveFetchFile(id) {
  await getToken(true);
  const dk = await importDek(unb64(ds().dk));
  const [f] = await dList(`name = 'file-${id}'`);
  if (!f) throw new Error('missing');
  const bytes = await decBytes(dk, await dGet(f.id));
  await storeBytes(bytes);
  return bytes;
}

/* ---------- links: preview + summary + "why I saved it" ----------
   Only the link address is sent (to microlink.io, YouTube via noembed.com as fallback) to read the page's
   title, picture and short description. Notes themselves never leave the device. */
const URL_RX = /\bhttps?:\/\/[^\s<>"']+/i;
const normUrl = u => { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, ''); try { return new URL(u).href; } catch { return ''; } };
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const firstUrl = n => n.type === 'link' ? n.link?.url : ((n.body || '').match(URL_RX) || [])[0];
async function timedFetch(url, ms = 9000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, referrerPolicy: 'no-referrer', credentials: 'omit' }); return r.ok ? r.json() : null; } catch { return null; } finally { clearTimeout(t); }
}
async function fetchPreview(url) {
  const out = { url, site: hostOf(url), fetchedAt: Date.now() };
  const j = await timedFetch('https://api.microlink.io/?url=' + encodeURIComponent(url));
  if (j && j.status === 'success' && j.data) {
    const d = j.data;
    Object.assign(out, { title: d.title || '', desc: d.description || '', image: d.image?.url || '', logo: d.logo?.url || '', site: d.publisher || out.site, author: d.author || '' });
    return out;
  }
  const o = await timedFetch('https://noembed.com/embed?url=' + encodeURIComponent(url));
  if (o && !o.error) Object.assign(out, { title: o.title || '', desc: o.author_name ? (t('द्वारा') + ' ' + o.author_name) : '', image: o.thumbnail_url || '', site: o.provider_name || out.site });
  else out.failed = true;
  return out;
}
const previewBusy = new Set();
/* fill in a missing / failed preview for a note in the background */
async function ensurePreview(n, force) {
  const url = firstUrl(n);
  if (!url || n.locked || !navigator.onLine || previewBusy.has(n.id)) return;
  const p = n.type === 'link' ? n.link : n.linkPrev;
  if (!force && p && p.url === url && p.fetchedAt && !p.failed) return;
  if (!force && p && p.failed && Date.now() - (p.fetchedAt || 0) < 6 * 3600e3) return;
  previewBusy.add(n.id);
  try {
    const prev = await fetchPreview(url);
    const cur = S.notes.get(n.id); if (!cur) return;
    if (cur.type === 'link') cur.link = { ...cur.link, ...prev }; else cur.linkPrev = prev;
    if (!cur.title && cur.type === 'link' && prev.title) { /* keep title empty: card shows page title */ }
    await saveNote(cur, false);
    if (E && E.n.id === cur.id) { if (cur.type === 'link') E.n.link = cur.link; else E.n.linkPrev = cur.linkPrev; renderLinkBox(); }
    else render();
  } finally { previewBusy.delete(n.id); }
}
function linkCardHTML(n) {
  const p = (n.type === 'link' ? n.link : n.linkPrev) || {};
  const url = p.url || firstUrl(n) || '';
  const why = n.type === 'link' ? (n.body || '') : '';
  return `<article class="card linkcard" data-id="${esc(n.id)}" data-c="${esc(n.color || '')}" tabindex="0">
    ${n.pinned ? `<span class="pin">${ico('pin')}</span>` : ''}
    ${p.image ? `<div class="lk-img"><img src="${esc(p.image)}" alt="" loading="lazy" referrerpolicy="no-referrer"></div>` : ''}
    <div class="c-in">
      <div class="lk-site">${p.logo ? `<img src="${esc(p.logo)}" alt="" referrerpolicy="no-referrer">` : ico('link')}<span class="nt">${esc(p.site || hostOf(url))}</span></div>
      <h4 class="nt">${esc(n.title || p.title || url)}</h4>
      ${p.desc ? `<div class="lk-desc nt">${esc(p.desc)}</div>` : ''}
      ${n.type !== 'link' && n.body ? `<div class="c-body nt" style="-webkit-line-clamp:3">${esc(n.body)}</div>` : ''}
      ${why ? `<div class="lk-why"><b>क्यों:</b> <span class="nt">${esc(why)}</span></div>` : ''}
      ${n.labels?.length ? `<div class="chips nt">${n.labels.map(l => `<span class="chip">${esc(l)}</span>`).join('')}</div>` : ''}
    </div>
  </article>`;
}
function renderLinkBox() {
  const box = $('#edLink');
  const isLink = E.n.type === 'link';
  const url = firstUrl(E.n);
  if (!url || E.n.locked) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  const p = (isLink ? E.n.link : E.n.linkPrev) || {};
  box.classList.remove('hidden');
  box.innerHTML = `
    ${p.image ? `<img class="lkb-img" src="${esc(p.image)}" alt="" referrerpolicy="no-referrer">` : ''}
    <div class="lkb-in">
      <div class="lk-site">${p.logo ? `<img src="${esc(p.logo)}" alt="" referrerpolicy="no-referrer">` : ico('link')}<span class="nt">${esc(p.site || hostOf(url))}</span></div>
      <b class="nt">${esc(p.title || (p.failed ? url : (navigator.onLine ? 'प्रीव्यू आ रहा है…' : url)))}</b>
      ${p.desc ? `<p class="nt">${esc(p.desc)}</p>` : ''}
      <a class="lkb-url nt" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>
      <div class="lkb-act">
        <a class="btn primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">खोलें</a>
        <button class="ib" data-lk="copy" title="लिंक कॉपी करें" aria-label="लिंक कॉपी करें">${ico('copy')}</button>
        <button class="ib" data-lk="share" title="शेयर करें" aria-label="शेयर करें">${ico('share')}</button>
        <button class="ib" data-lk="refresh" title="प्रीव्यू दोबारा लाएँ" aria-label="प्रीव्यू दोबारा लाएँ">${ico('sync')}</button>
        ${isLink ? `<button class="ib" data-lk="edit" title="लिंक बदलें" aria-label="लिंक बदलें">${ico('link')}</button>` : ''}
      </div>
    </div>`;
  if (!p.fetchedAt || p.url !== url) { const n = S.notes.get(E.n.id); if (n) ensurePreview(n); }
}
$('#edLink').addEventListener('click', async e => {
  const b = e.target.closest('[data-lk]'); if (!b || !E) return;
  const url = firstUrl(E.n);
  if (b.dataset.lk === 'copy') { try { await navigator.clipboard.writeText(url); toast('कॉपी हो गया'); } catch {} }
  else if (b.dataset.lk === 'share') { if (navigator.share) { try { await navigator.share({ url, title: E.n.link?.title || '' }); } catch {} } }
  else if (b.dataset.lk === 'refresh') { saveSoon.flush?.(); const n = S.notes.get(E.n.id); if (n) { toast('प्रीव्यू आ रहा है…'); ensurePreview(n, true); } }
  else if (b.dataset.lk === 'edit') {
    const v = await dialog({ title: 'लिंक', input: 'url', okText: 'ठीक है' });
    const u = normUrl(v); if (!u) return;
    E.n.link = { url: u }; touch(); saveSoon.flush?.(); renderLinkBox();
  }
});
async function newLink(prefill = '', why = '') {
  let url = prefill;
  if (!url) {
    try { const c = await navigator.clipboard.readText(); if (URL_RX.test(c)) url = c.match(URL_RX)[0]; } catch {}
    const p = dialog({ title: 'लिंक सेव करें', msg: 'लिंक चिपकाएँ (paste करें)', input: 'url', okText: 'सेव करें' });
    if (url) setTimeout(() => { $('#dlgInput').value = url; }, 60);
    url = await p;
  }
  if (url == null || !String(url).trim()) return;
  url = normUrl(url);
  if (!url) { toast('सही लिंक डालें'); return; }
  const n = blankNote('link');
  n.link = { url }; n.body = why || '';
  await saveNote(n);
  render();
  openEditor(S.notes.get(n.id));
  setTimeout(() => $('#edText').focus(), 80);
  ensurePreview(S.notes.get(n.id));
}
/* links shared into the app from other apps (installed app → Share → SSIRO Notes) */
async function handleShareTarget() {
  const q = new URLSearchParams(location.search);
  if (!q.has('share') && !q.has('url') && !q.has('text')) return;
  history.replaceState(null, '', location.pathname);
  const text = [q.get('title'), q.get('text'), q.get('url')].filter(Boolean).join('\n');
  const url = (q.get('url') || (text.match(URL_RX) || [])[0] || '').trim();
  if (url) {
    const rest = text.replace(url, '').trim();
    await newLink(url, rest && rest !== q.get('title') ? rest : '');
  } else if (text) {
    const n = blankNote('text'); n.body = text; await saveNote(n); render(); openEditor(S.notes.get(n.id));
  } else newLink();
}
/* fetch previews for notes that have links but no preview yet (a few at a time) */
function previewSweep() {
  if (!S.key || !navigator.onLine) return;
  let k = 0;
  for (const n of S.notes.values()) {
    if (n.deleted || n.trashedAt || n.locked || !firstUrl(n)) continue;
    const p = n.type === 'link' ? n.link : n.linkPrev;
    if (!p || !p.fetchedAt || p.url !== firstUrl(n)) { ensurePreview(n); if (++k >= 3) break; }
  }
}
setInterval(previewSweep, 30000);
// broken preview pictures just disappear (inline onerror is blocked by the page's security policy)
document.addEventListener('error', e => {
  const el = e.target;
  if (el.tagName !== 'IMG') return;
  if (el.parentElement?.classList.contains('lk-img')) el.parentElement.remove();
  else if (el.closest('.lk-site, .ed-link')) el.remove();
}, true);
/* logos and odd-shaped pictures are shown whole instead of being cut off */
function fitPreview(el) {
  if (!el.naturalWidth) return;
  const r = el.naturalWidth / el.naturalHeight;
  const odd = r < 1.5 || r > 2.4 || el.naturalWidth < 480;
  (el.closest('.lk-img') || el).classList.toggle('fit', odd);
}
document.addEventListener('load', e => { const el = e.target; if (el.tagName === 'IMG' && el.matches('.lk-img img, .lkb-img')) fitPreview(el); }, true);
addEventListener('online', previewSweep);

/* copied secrets are wiped from the clipboard after 45 s (only if still the same value) */
async function copySecret(v) {
  await navigator.clipboard.writeText(v);
  setTimeout(async () => { try { if ((await navigator.clipboard.readText()) === v) await navigator.clipboard.writeText(''); } catch {} }, 45000);
}
/* ---------- hidden secrets: bank / card / Aadhaar / PAN numbers, passwords, PINs, API keys & tokens ----------
   Shown as •••••••• everywhere. 👁 shows a value for a few seconds, 📋 copies it without showing it. */
const SECRET_RULES = [
  // value written after a label: "password: …", "PIN - 1234", "API key = …"
  [/(?:password|passwd|pwd|pass\s*word|passcode|pass|पासवर्ड|mpin|upi\s*pin|\bpin\b|पिन|\botp\b|cvv|secret|api[\s_-]*key|apikey|access[\s_-]*key|token|bearer|private[\s_-]*key|key)(?![ऀ-ॿ])\s*(?:[:=：]|-|–|है)\s*([^\s].*)/gi, 1],
  // well-known API key / token shapes
  [/(?<![A-Za-z0-9])(sk-(?:proj-)?[A-Za-z0-9_\-]{16,}|sk-ant-[A-Za-z0-9_\-]{16,}|AIza[0-9A-Za-z_\-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|xox[abprs]-[A-Za-z0-9\-]{10,}|AKIA[0-9A-Z]{16}|ya29\.[0-9A-Za-z_\-]{20,}|eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,})/g, 1],
  // card number (16 digits)
  [/(?<!\d)(\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4})(?!\d)/g, 1],
  // Aadhaar written in groups
  [/(?<!\d)([2-9]\d{3}[\s-]\d{4}[\s-]\d{4})(?!\d)/g, 1],
  // account / Aadhaar / card number after its label
  [/(?:a\/c|account|acct|acc\s*no|खाता|अकाउंट|aadhaa?r|आधार|card|कार्ड)[^\d\n]{0,24}(\d[\d\s-]{6,22}\d)/gi, 1],
  // PAN
  [/(?<![A-Za-z0-9])([A-Z]{5}\d{4}[A-Z])(?![A-Za-z0-9])/g, 1],
  // any other long random-looking key (letters + digits, 28+ chars)
  [/(?<![A-Za-z0-9_\-\/.])((?=[A-Za-z0-9_\-]*\d)(?=[A-Za-z0-9_\-]*[A-Za-z])[A-Za-z0-9_\-]{28,})(?![A-Za-z0-9_\-])/g, 1],
];
function findSecrets(text) {
  text = String(text || '');
  if (!text) return [];
  const urls = []; let m;
  const urx = /\bhttps?:\/\/[^\s<>"']+/gi;
  while ((m = urx.exec(text))) urls.push([m.index, m.index + m[0].length]);
  const inUrl = (a, b) => urls.some(([s, e]) => a >= s && b <= e);
  const out = [];
  for (const [rx, g] of SECRET_RULES) {
    rx.lastIndex = 0;
    while ((m = rx.exec(text))) {
      const v = (m[g] || '').replace(/\s+$/, '');
      if (!v || v.length < 3) continue;
      const start = m.index + m[0].lastIndexOf(v);
      const end = start + v.length;
      if (inUrl(start, end)) continue;
      out.push([start, end]);
    }
  }
  out.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const r of out) { const last = merged[merged.length - 1]; if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]); else merged.push([...r]); }
  return merged;
}
const DOTS = '••••••••';
const hasSecrets = s => findSecrets(s).length > 0;
/* card text: secrets replaced by dots (values never put into the page) */
function maskHTML(text) {
  text = String(text || '');
  const rs = findSecrets(text);
  if (!rs.length) return esc(text);
  let out = '', i = 0;
  for (const [s, e] of rs) { out += esc(text.slice(i, s)) + `<span class="sec-dots">${DOTS}</span>`; i = e; }
  return out + esc(text.slice(i));
}
/* editor "safe view": masked text with 👁 / 📋 per secret; ✏️ switches to normal editing */
const SV = { vals: [], timers: [] };
function renderSafeView() {
  const box = $('#edView');
  const text = E.n.body || '';
  const rs = findSecrets(text);
  SV.vals = rs.map(([s, e]) => text.slice(s, e));
  SV.timers.forEach(clearTimeout); SV.timers = [];
  let html = '', i = 0;
  rs.forEach(([s, e], k) => {
    html += esc(text.slice(i, s)) + `<span class="sec" data-si="${k}"><span class="sec-v">${DOTS}</span><button type="button" class="sec-b" data-eye="${k}" title="दिखाएँ" aria-label="दिखाएँ">${ico('eye')}</button><button type="button" class="sec-b" data-cp="${k}" title="कॉपी" aria-label="कॉपी">${ico('copy')}</button></span>`;
    i = e;
  });
  html += esc(text.slice(i));
  box.innerHTML = `<div class="sv-head">${ico('key')}<span>गोपनीय जानकारी छुपी है</span><button type="button" class="btn sv-edit" id="svEdit">बदलें</button></div><div class="sv-body nt">${html}</div>`;
}
function setSafeView(on) {
  if (!E) return;
  E.safe = !!on;
  $('#edView').classList.toggle('hidden', !on);
  $('#edText').classList.toggle('hidden', on || E.n.type === 'list' || E.n.type === 'id');
  if (on) renderSafeView(); else { $('#edView').innerHTML = ''; autoGrow($('#edText')); }
}
function maybeSafeView() {
  if (!E) return;
  const on = E.n.type !== 'list' && E.n.type !== 'id' && hasSecrets(E.n.body);
  setSafeView(on && !E.isNew);
}
function remask(k) {
  const el = $(`#edView [data-si="${k}"] .sec-v`);
  if (el) { el.textContent = DOTS; el.parentElement.classList.remove('shown'); }
}
$('#edView').addEventListener('click', async e => {
  if (e.target.closest('#svEdit')) { setSafeView(false); $('#edText').focus(); return; }
  const eye = e.target.closest('[data-eye]');
  const cp = e.target.closest('[data-cp]');
  if (eye) {
    const k = +eye.dataset.eye, el = $(`#edView [data-si="${k}"] .sec-v`);
    if (el.parentElement.classList.contains('shown')) return remask(k);
    el.textContent = SV.vals[k]; el.parentElement.classList.add('shown');
    clearTimeout(SV.timers[k]); SV.timers[k] = setTimeout(() => remask(k), 10000);
  } else if (cp) {
    try { await copySecret(SV.vals[+cp.dataset.cp]); toast('कॉपी हो गया'); } catch { toast('कॉपी नहीं हो सका'); }
  }
});
/* hide everything again whenever the app goes to the background */
document.addEventListener('visibilitychange', () => { if (document.hidden && E?.safe) SV.vals.forEach((_, k) => remask(k)); });

/* ID cards: number-like fields are hidden too */
const SECRET_FIELDS = ['number', 'ifsc'];
$('#edId').addEventListener('click', e => {
  const b = e.target.closest('[data-eyef]'); if (!b) return;
  const inp = $(`#edId [data-f="${b.dataset.eyef}"]`);
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  if (show) setTimeout(() => { if (inp.isConnected) inp.type = 'password'; }, 10000);
});

/* a note that is clearly confidential: offer once to move it into the locker */
async function suggestLocker(id) {
  const n = S.notes.get(id);
  if (!n || n.locked || n.lockAsked || n.type === 'link' || catOf(n) !== 'secret') return;
  n.lockAsked = true; await saveNote(n, false);
  toast('यह नोट गोपनीय लगता है', 'लॉकर में रखें', async () => {
    if (!(await openLocker())) return;
    const cur = S.notes.get(id); if (!cur || cur.locked) return;
    await saveNote(await sealNote(cur)); render(); toast('लॉकर में रख दिया');
  });
}

/* ---------- wire up editor buttons ---------- */
seti($('#edAttach'), 'attach', 'फ़ाइल जोड़ें (PDF, Word, फ़ोटो…)');
seti($('#edMic'), 'mic', 'आवाज़ रिकॉर्ड करें');
seti($('#edMore'), 'more', 'और');
seti($('#recStop'), 'stop', 'रिकॉर्डिंग रोकें');
seti($('#newId'), 'badge', 'पहचान पत्र जोड़ें');
seti($('#newLink'), 'link', 'लिंक सेव करें');
$('#edAttach').onclick = () => $('#fileInput').click();
$('#edMic').onclick = toggleRecord;
$('#edMore').onclick = openMore;
$('#edLock').onclick = toggleNoteLock;
$('#newId').onclick = newIdCard;
$('#newLink').onclick = () => newLink();

boot().then(() => { handleShareTarget(); setTimeout(previewSweep, 4000); }).catch(e => { document.body.innerHTML = '<p style="padding:20px">ऐप शुरू नहीं हो सका: ' + esc(e.message) + '</p>'; });
