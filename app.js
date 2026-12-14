'use strict';
/* SSIRO Notes — private, encrypted, offline-first notes (PWA)
   Storage: IndexedDB, every note sealed with AES-256-GCM; key = PBKDF2-SHA256(master password).
   Key lives only in memory while unlocked. */

const APP_VER = '1.2.0';
const ITER = 310000;
const TRASH_DAYS = 30;
const $ = (s, r = document) => r.querySelector(s);
const te = new TextEncoder(), td = new TextDecoder();

/* ---------- icons ---------- */
const P = {
  menu:'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
  search:'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  close:'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  add:'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  lock:'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z',
  archive:'M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z',
  unarchive:'M20.55 5.22l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.15.55L3.46 5.22C3.17 5.57 3 6.01 3 6.5V19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.49-.17-.93-.45-1.28zM12 9.5l5.5 5.5H14v2h-4v-2H6.5L12 9.5zM5.12 5l.82-1h12l.93 1H5.12z',
  del:'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  delForever:'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zm2.46-7.12l1.41-1.41L12 12.59l2.12-2.12 1.41 1.41L13.41 14l2.12 2.12-1.41 1.41L12 15.41l-2.12 2.12-1.41-1.41L10.59 14l-2.13-2.12zM15.5 4l-1-1h-5l-1 1H5v2h14V4z',
  restore:'M19 4h-3.5l-1-1h-5l-1 1H5v2h14zM6 7v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6zm8 7v4h-4v-4H8l4-4 4 4h-2z',
  pin:'M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z',
  palette:'M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
  image:'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
  check:'M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
  box:'M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z',
  label:'M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z',
  bulb:'M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z',
  cloudUp:'M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z',
  cloudOk:'M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM10 17l-3.5-3.5 1.41-1.41L10 14.17 15.18 9l1.41 1.41L10 17z',
  cloudOff:'M19.35 10.04A7.49 7.49 0 0 0 12 4c-1.48 0-2.85.43-4.01 1.17l1.46 1.46a5.497 5.497 0 0 1 8.05 4.87v.5H19c1.66 0 3 1.34 3 3 0 1.13-.64 2.11-1.56 2.62l1.45 1.45C23.16 18.16 24 16.68 24 15c0-2.64-2.05-4.78-4.65-4.96zM3 5.27l2.75 2.74C2.56 8.15 0 10.77 0 14c0 3.31 2.69 6 6 6h11.73l2 2L21 20.73 4.27 4 3 5.27zM7.73 10l8 8H6c-2.21 0-4-1.79-4-4s1.79-4 4-4h1.73z',
  sync:'M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z',
  gear:'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  grid:'M3 3v8h8V3H3zm6 6H5V5h4v4zm-6 4v8h8v-8H3zm6 6H5v-4h4v4zm4-16v8h8V3h-8zm6 6h-4V5h4v4zm-6 4v8h8v-8h-8zm6 6h-4v-4h4v4z',
  rows:'M20 13H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1zm0-10H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1z',
  back:'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  copy:'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
  download:'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  upload:'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
  folder:'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
  eye:'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z',
  shield:'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z',
  moon:'M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z',
  info:'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
};
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
function seti(el, n, label) { el.innerHTML = ico(n); if (label) { el.title = label; el.setAttribute('aria-label', label); } }

/* ---------- utils ---------- */
const b64 = buf => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const uid = () => Date.now().toString(36) + '-' + b64(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/=]/g, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const debounce = (fn, ms) => { let t; const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; d.flush = () => { clearTimeout(t); return fn(); }; d.cancel = () => clearTimeout(t); return d; };
const fmt = ts => ts ? new Intl.DateTimeFormat('hi-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(ts) : '—';
const ago = ts => { if (!ts) return 'कभी नहीं'; const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return 'अभी'; if (m < 60) return m + ' मिनट पहले'; const h = Math.round(m / 60); if (h < 24) return h + ' घंटे पहले'; return Math.round(h / 24) + ' दिन पहले'; };
const today = () => new Date().toISOString().slice(0, 10);

/* ---------- IndexedDB ---------- */
const DB = {
  db: null,
  open() { return new Promise((res, rej) => { const r = indexedDB.open('ssiro-notes', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('notes', { keyPath: 'id' }); d.createObjectStore('meta', { keyPath: 'k' }); }; r.onsuccess = () => { DB.db = r.result; res(); }; r.onerror = () => rej(r.error); }); },
  tx(store, mode, fn) { return new Promise((res, rej) => { const t = DB.db.transaction(store, mode); const s = t.objectStore(store); let out; const r = fn(s); if (r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('abort')); }); },
  get: (st, k) => DB.tx(st, 'readonly', s => s.get(k)),
  all: st => DB.tx(st, 'readonly', s => s.getAll()),
  put: (st, v) => DB.tx(st, 'readwrite', s => s.put(v)),
  del: (st, k) => DB.tx(st, 'readwrite', s => s.delete(k)),
  putMany: (st, arr) => DB.tx(st, 'readwrite', s => { arr.forEach(v => s.put(v)); }),
};

/* ---------- crypto ----------
   Notes are sealed with a random data key (DEK).
   No password  -> DEK is stored on the device, app opens directly.
   Password on  -> DEK is wrapped twice: by the password and by a recovery code.
   Either one opens the app; password can be changed/removed any time. */
const RC_ITER = 100000;
const rand = n => crypto.getRandomValues(new Uint8Array(n));
async function deriveKey(pw, salt, iter = ITER) {
  const base = await crypto.subtle.importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const importDek = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function seal(key, obj) { const iv = rand(12); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; }
async function unseal(key, box) { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)); return JSON.parse(td.decode(pt)); }
async function wrapWith(secret, raw, iter) { const salt = rand(16), iv = rand(12); const k = await deriveKey(secret, salt, iter); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, raw); return { salt: b64(salt), iter, iv: b64(iv), ct: b64(ct) }; }
async function unwrapWith(secret, w) { const k = await deriveKey(secret, unb64(w.salt), w.iter); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(w.iv) }, k, unb64(w.ct))); }
const normRC = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function newRC() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return [...rand(20)].map(x => A[x % 32]).join('').match(/.{4}/g).join('-'); }
async function trySecret(secret, v) {
  if (!secret) return null;
  if (v.pw) { try { return await unwrapWith(secret, v.pw); } catch {} }
  if (v.rc && normRC(secret).length === 20) { try { return await unwrapWith(normRC(secret), v.rc); } catch {} }
  return null;
}

/* ---------- state ---------- */
const S = {
  key: null, dekRaw: null, vault: null, notes: new Map(),
  view: 'notes', label: null, q: '',
  settings: { lockMin: 5, lastBackup: 0, gh: { repo: '', token: '', path: 'ssiro-notes-backup.json', last: 0 } },
  dir: null, syncing: false, syncState: 'none', idleAt: Date.now(), hiddenAt: 0,
};
const locked = () => S.vault?.mode === 'locked';
const pref = { get layout() { return localStorage.getItem('ssn-layout') || 'grid'; }, set layout(v) { localStorage.setItem('ssn-layout', v); }, get theme() { return localStorage.getItem('ssn-theme') || 'auto'; }, set theme(v) { localStorage.setItem('ssn-theme', v); applyTheme(); }, get mini() { return localStorage.getItem('ssn-mini') === '1'; }, set mini(v) { localStorage.setItem('ssn-mini', v ? '1' : '0'); } };

function applyTheme() {
  const t = pref.theme, dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = dark ? '#202124' : '#ffffff';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

const COLORS = ['', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'darkblue', 'purple', 'pink', 'brown', 'gray'];

/* ---------- vault ---------- */
async function setKey(raw) { S.dekRaw = raw; S.key = await importDek(raw); }
async function saveVault(v) { v = { ...v, k: 'vault', v: 2 }; await DB.put('meta', v); S.vault = v; }
const vaultPublic = v => ({ mode: v.mode, dek: v.dek, pw: v.pw, rc: v.rc, hint: v.hint || '', vaultAt: v.vaultAt || 0 });
async function createOpenVault() { const raw = rand(32); await saveVault({ mode: 'open', dek: b64(raw), hint: '', vaultAt: Date.now() }); await setKey(raw); }
async function setPassword(pw, hint, freshRc) {
  const rc = freshRc || !S.vault.rc ? newRC() : null;
  await saveVault({ mode: 'locked', pw: await wrapWith(pw, S.dekRaw, ITER), rc: rc ? await wrapWith(normRC(rc), S.dekRaw, RC_ITER) : S.vault.rc, hint: hint ?? S.vault.hint ?? '', vaultAt: Date.now() });
  scheduleBackup(true); return rc;
}
async function removePassword() { await saveVault({ mode: 'open', dek: b64(S.dekRaw), hint: '', vaultAt: Date.now() }); scheduleBackup(true); }
async function newRecoveryCode() { const rc = newRC(); await saveVault({ ...S.vault, rc: await wrapWith(normRC(rc), S.dekRaw, RC_ITER), vaultAt: Date.now() }); scheduleBackup(true); return rc; }
async function resealAll() { await DB.putMany('notes', await Promise.all([...S.notes.values()].map(async n => ({ id: n.id, ...(await seal(S.key, n)) })))); await saveSettings(); }
/* use a backup's key + lock settings on this device (keeps all devices on one key/password) */
async function adoptFrom(obj, raw) {
  const same = S.dekRaw && b64(raw) === b64(S.dekRaw);
  if (!same) { await setKey(raw); await resealAll(); }
  if (!same || (obj.vault.vaultAt || 0) > (S.vault.vaultAt || 0)) await saveVault(vaultPublic(obj.vault));
  updateLockUI();
}

/* ---------- persistence ---------- */
async function saveNote(n, touch = true) {
  if (touch) n.updated = Date.now();
  S.notes.set(n.id, n);
  await DB.put('notes', { id: n.id, ...(await seal(S.key, n)) });
  scheduleBackup();
}
async function saveSettings() { if (S.key) await DB.put('meta', { k: 'settings', ...(await seal(S.key, S.settings)) }); }
async function mergeNotes(list) {
  const puts = [];
  for (const n of list || []) {
    if (!n || !n.id) continue;
    const cur = S.notes.get(n.id);
    if (!cur || (n.updated || 0) > (cur.updated || 0)) { S.notes.set(n.id, n); puts.push({ id: n.id, ...(await seal(S.key, n)) }); }
  }
  if (puts.length) await DB.putMany('notes', puts);
  return puts.length;
}
async function loadAll() {
  S.notes.clear();
  for (const row of await DB.all('notes')) { try { const n = await unseal(S.key, row); S.notes.set(n.id, n); } catch (e) { console.warn('bad note', row.id); } }
  const st = await DB.get('meta', 'settings');
  if (st) { try { const s = await unseal(S.key, st); S.settings = { ...S.settings, ...s, gh: { ...S.settings.gh, ...(s.gh || {}) } }; } catch {} }
  const lim = Date.now() - TRASH_DAYS * 864e5, purge = [];
  for (const n of S.notes.values()) if (n.trashedAt && n.trashedAt < lim && !n.deleted) purge.push(n);
  for (const n of purge) await saveNote({ id: n.id, deleted: true });
}

/* ---------- backup ---------- */
async function buildBackup() {
  const notes = [...S.notes.values()];
  return { app: 'ssiro-notes', v: 2, at: Date.now(), count: notes.filter(n => !n.deleted).length, vault: vaultPublic(S.vault), ...(await seal(S.key, { notes })) };
}
async function openBackup(obj, secret) {
  if (!obj || obj.app !== 'ssiro-notes' || !obj.ct || !obj.vault) throw new Error('यह SSIRO Notes का बैकअप नहीं है');
  const cands = [];
  if (S.dekRaw) cands.push(S.dekRaw);
  if (obj.vault.dek) cands.push(unb64(obj.vault.dek));
  if (secret) { const r = await trySecret(secret, obj.vault); if (r) cands.push(r); }
  for (const raw of cands) { try { const k = await importDek(raw); return { notes: (await unseal(k, obj)).notes, raw }; } catch {} }
  throw new Error(secret ? 'पासवर्ड या रिकवरी कोड गलत है' : 'NEEDPW');
}
async function openBackupAsk(obj) {
  try { return await openBackup(obj); } catch (e) {
    if (e.message !== 'NEEDPW') throw e;
    for (;;) {
      const s = await dialog({ title: 'यह बैकअप पासवर्ड से लॉक है', msg: 'उसका पासवर्ड या रिकवरी कोड डालें।' + (obj.vault.hint ? ' संकेत: ' + obj.vault.hint : ''), input: 'password' });
      if (s == null) throw new Error('रद्द किया');
      try { return await openBackup(obj, s); } catch (e2) { toast(e2.message); }
    }
  }
}
function downloadFile(name, text, type = 'application/json') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
async function downloadBackup() {
  downloadFile(`ssiro-notes-backup-${today()}.json`, JSON.stringify(await buildBackup()));
  S.settings.lastBackup = Date.now(); await saveSettings(); toast('बैकअप फ़ाइल डाउनलोड हो गई'); render();
}
async function importBackupFile(file) {
  const obj = JSON.parse(await file.text());
  const { notes, raw } = await openBackupAsk(obj);
  if (![...S.notes.values()].some(n => !n.deleted)) await adoptFrom(obj, raw); // fresh device: take over that backup's key/lock
  const n = await mergeNotes(notes); scheduleBackup(); render();
  toast(n ? `${n} नोट्स वापस आ गए` : 'सब कुछ पहले से मौजूद है');
}

/* local folder auto-backup (PC Chrome/Edge) */
const fsSupported = 'showDirectoryPicker' in window;
async function pickFolder() {
  try { const h = await showDirectoryPicker({ id: 'ssiro-notes', mode: 'readwrite' }); S.dir = h; await DB.put('meta', { k: 'dir', h }); await writeFolderBackup(true); render(); }
  catch (e) { if (e.name !== 'AbortError') toast('फ़ोल्डर नहीं चुना जा सका'); }
}
async function ensureFolderPerm(ask) {
  if (!S.dir) return false;
  let p = await S.dir.queryPermission({ mode: 'readwrite' });
  if (p !== 'granted' && ask) { try { p = await S.dir.requestPermission({ mode: 'readwrite' }); } catch {} }
  return p === 'granted';
}
async function writeFolderBackup(ask) {
  if (!S.dir || !S.key || !(await ensureFolderPerm(ask))) return;
  try {
    const data = JSON.stringify(await buildBackup());
    for (const name of ['ssiro-notes-backup.json', `ssiro-notes-${today()}.json`]) {
      const fh = await S.dir.getFileHandle(name, { create: true }); const w = await fh.createWritable(); await w.write(data); await w.close();
    }
    S.settings.lastBackup = Date.now(); await saveSettings();
  } catch (e) { console.warn(e); }
}

/* GitHub sync */
const ghOn = () => !!(S.settings.gh.repo && S.settings.gh.token);
async function ghReq(gh, method, body, raw) {
  const path = gh.path.split('/').map(encodeURIComponent).join('/');
  return fetch(`https://api.github.com/repos/${gh.repo}/contents/${path}`, {
    method, cache: 'no-store',
    headers: { Authorization: 'Bearer ' + gh.token, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
}
async function ghPull(gh) {
  const r = await ghReq(gh, 'GET');
  if (r.status === 404) { const rr = await fetch(`https://api.github.com/repos/${gh.repo}`, { headers: { Authorization: 'Bearer ' + gh.token } }); if (!rr.ok) throw new Error('Repo नहीं मिली या token को उसकी अनुमति नहीं है'); return { sha: null, obj: null }; }
  if (r.status === 401 || r.status === 403) throw new Error('GitHub token गलत है या उसकी अनुमति नहीं है');
  if (!r.ok) throw new Error('GitHub त्रुटि ' + r.status);
  const j = await r.json(); let txt;
  if (j.encoding === 'base64' && j.content) txt = atob(j.content.replace(/\s/g, ''));
  else { const r2 = await ghReq(gh, 'GET', null, true); if (!r2.ok) throw new Error('GitHub त्रुटि ' + r2.status); txt = await r2.text(); }
  return { sha: j.sha, obj: JSON.parse(txt) };
}
async function syncNow(opts = {}) {
  if (!ghOn() || !S.key || S.syncing) return;
  if (!navigator.onLine) { setSync('off'); return; }
  S.syncing = true; setSync('busy');
  const gh = S.settings.gh; let got = 0;
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const { sha, obj } = await ghPull(gh);
      if (obj) {
        const { notes, raw } = opts.interactive ? await openBackupAsk(obj) : await openBackup(obj);
        if (b64(raw) !== b64(S.dekRaw) || (obj.vault.vaultAt || 0) > (S.vault.vaultAt || 0)) await adoptFrom(obj, raw);
        got += await mergeNotes(notes);
      }
      const newest = Math.max(S.vault.vaultAt || 0, 0, ...[...S.notes.values()].map(n => n.updated || 0));
      if (sha && !opts.force && newest <= (gh.last || 0)) break;
      const b = await buildBackup();
      const put = await ghReq(gh, 'PUT', { message: `backup ${new Date().toISOString()} (${b.count} notes)`, content: btoa(JSON.stringify(b)), ...(sha ? { sha } : {}) });
      if (put.status === 409 || put.status === 422) continue;
      if (!put.ok) throw new Error('GitHub पर सेव नहीं हुआ (' + put.status + ')');
      break;
    }
    gh.last = Date.now(); S.settings.lastBackup = Date.now(); await saveSettings();
    setSync('ok'); if (opts.toast) toast(got ? `GitHub से ${got} नोट्स आए, सब सुरक्षित` : 'GitHub पर सुरक्षित हो गया');
  } catch (e) {
    setSync('err');
    if (e.message === 'NEEDPW') { if (opts.toast !== false) toast('GitHub बैकअप पर पासवर्ड है — "अभी Sync" दबाकर डालें'); }
    else if (e.message !== 'रद्द किया' && opts.toast !== false) toast(e.message);
    if (opts.throw) throw e;
  } finally { S.syncing = false; if (S.key) render(); }
}
const folderSoon = debounce(() => writeFolderBackup(false), 3000);
const ghSoon = debounce(() => syncNow({ toast: false }), 15000);
function scheduleBackup() { if (S.dir) folderSoon(); if (ghOn()) { setSync('pending'); ghSoon(); } }
function setSync(st) {
  S.syncState = st; const b = $('#syncBtn'); if (!b) return;
  b.classList.toggle('spin', st === 'busy'); b.classList.toggle('syncerr', st === 'err');
  const map = { none: ['cloudUp', 'बैकअप सेट करें'], ok: ['cloudOk', 'GitHub पर सुरक्षित'], busy: ['sync', 'Sync हो रहा है…'], pending: ['cloudUp', 'जल्द Sync होगा'], err: ['cloudOff', 'Sync नहीं हुआ — दबाएँ'], off: ['cloudOff', 'ऑफ़लाइन — बाद में Sync होगा'] };
  const [i, l] = map[st] || map.none; seti(b, i, l);
}
addEventListener('online', () => { if (S.key && ghOn()) syncNow({ toast: false }); });
/* keep phone and PC in step: fetch other device's changes when the app comes to front and every 90s while open */
function pullSoon() { if (S.key && ghOn() && !E && Date.now() - (S.settings.gh.last || 0) > 20000) syncNow({ toast: false }); }
setInterval(() => { if (!document.hidden) pullSoon(); }, 90000);
addEventListener('focus', pullSoon);

/* ---------- lock / unlock ---------- */
async function boot() {
  applyTheme();
  document.querySelectorAll('[data-eye]').forEach(b => { seti(b, 'eye'); b.onclick = () => { const i = $('#' + b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; }; });
  await DB.open();
  S.vault = await DB.get('meta', 'vault');
  const d = await DB.get('meta', 'dir'); if (d) S.dir = d.h;
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    let had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('नया वर्शन तैयार है', 'रीफ़्रेश', () => location.reload()); had = true; });
  }
  if (!S.vault || S.vault.v !== 2) { await createOpenVault(); await afterUnlock(); toast('तैयार! बैकअप ज़रूर सेट करें', 'सेट करें', () => go('settings')); }
  else if (!locked()) { await setKey(unb64(S.vault.dek)); await afterUnlock(); }
  else showLock();
}
function showLock(mode) {
  $('#app').classList.add('hidden'); $('#editorWrap').classList.add('hidden'); $('#lock').classList.remove('hidden');
  const rec = mode === 'recover';
  $('#unlockForm').classList.toggle('hidden', rec); $('#recoverForm').classList.toggle('hidden', !rec);
  $('#lockSub').textContent = rec ? 'रिकवरी कोड से खोलें' : 'लॉक है — पासवर्ड डालें';
  if (rec) { $('#rcIn').value = $('#rcNewPw').value = ''; $('#rcErr').textContent = ''; setTimeout(() => $('#rcIn').focus(), 50); }
  else { $('#pwHint').textContent = S.vault.hint ? 'संकेत: ' + S.vault.hint : ''; $('#unlockPw').value = ''; $('#unlockErr').textContent = ''; setTimeout(() => $('#unlockPw').focus(), 50); }
}
const busy = on => { $('#lockBusy').classList.toggle('hidden', !on); document.querySelectorAll('.lock button').forEach(b => b.disabled = on); };
function updateLockUI() { $('#lockBtn').classList.toggle('hidden', !locked()); }
async function afterUnlock() {
  navigator.storage?.persist?.().catch(() => {});
  await loadAll();
  $('#lock').classList.add('hidden'); $('#app').classList.remove('hidden');
  S.view = 'notes'; S.label = null; S.q = ''; $('#q').value = '';
  setSync(ghOn() ? 'pending' : 'none'); updateLockUI();
  render();
  if (S.dir) ensureFolderPerm(false).then(ok => ok && writeFolderBackup(false));
  if (ghOn()) syncNow({ toast: false });
  S.idleAt = Date.now();
  if (new URLSearchParams(location.search).has('new')) { history.replaceState(null, '', location.pathname); openEditor(blankNote('text'), true); }
}
function shake(f) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
$('#unlockForm').onsubmit = async e => {
  e.preventDefault(); busy(true);
  const raw = await trySecret($('#unlockPw').value, S.vault);
  if (raw) { await setKey(raw); $('#unlockPw').value = ''; await afterUnlock(); }
  else { $('#unlockErr').textContent = 'पासवर्ड गलत है'; shake($('#unlockForm')); }
  busy(false);
};
$('#forgotBtn').onclick = () => showLock('recover');
$('#rcBack').onclick = () => showLock();
$('#recoverForm').onsubmit = async e => {
  e.preventDefault(); busy(true);
  let raw = null; try { raw = S.vault.rc && await unwrapWith(normRC($('#rcIn').value), S.vault.rc); } catch {}
  if (!raw) { $('#rcErr').textContent = 'रिकवरी कोड गलत है'; shake($('#recoverForm')); return busy(false); }
  await setKey(raw); const np = $('#rcNewPw').value;
  if (np) await setPassword(np, ''); else await removePassword();
  await afterUnlock(); busy(false);
  toast(np ? 'नया पासवर्ड लग गया (रिकवरी कोड वही रहेगा)' : 'पासवर्ड हटा दिया गया');
};
$('#backupInput').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { await importBackupFile(f); } catch (err) { if (err.message !== 'रद्द किया') toast(err.message); }
};

async function lock() {
  if (!S.key || !locked()) return;
  if (E) closeEditor();
  if (S.dir) await writeFolderBackup(false);
  ghSoon.cancel(); folderSoon.cancel();
  if (ghOn() && S.syncState === 'pending') await Promise.race([syncNow({ toast: false }), new Promise(r => setTimeout(r, 8000))]);
  S.key = null; S.dekRaw = null; S.notes.clear(); $('#main').innerHTML = ''; document.body.classList.remove('drawer-open');
  showLock();
}
['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, () => { S.idleAt = Date.now(); }, { passive: true, capture: true }));
setInterval(() => { const m = S.settings.lockMin; if (S.key && locked() && m > 0 && Date.now() - S.idleAt > m * 60000) lock(); }, 10000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { S.hiddenAt = Date.now(); if (E) saveSoon.flush(); if (S.dir) folderSoon.flush?.(); }
  else if (S.key) { const m = S.settings.lockMin; if (locked() && m > 0 && Date.now() - S.hiddenAt > m * 60000) lock(); else { S.idleAt = Date.now(); pullSoon(); } }
});

/* password management (from settings) */
async function verifyCurrent(why) {
  const s = await dialog({ title: why, msg: 'मौजूदा पासवर्ड या रिकवरी कोड डालें।', input: 'password' });
  if (s == null) return false;
  if (await trySecret(s, S.vault)) return true;
  toast('पासवर्ड/रिकवरी कोड गलत है'); return false;
}
async function askNewPassword() {
  const p1 = await dialog({ title: 'नया पासवर्ड', msg: 'कम से कम 4 अक्षर या अंक।', input: 'password' }); if (p1 == null) return null;
  if (p1.length < 4) { toast('कम से कम 4 अक्षर'); return null; }
  const p2 = await dialog({ title: 'पासवर्ड दोबारा डालें', input: 'password' }); if (p2 == null) return null;
  if (p2 !== p1) { toast('दोनों पासवर्ड एक जैसे नहीं हैं'); return null; }
  return p1;
}
async function showRecovery(rc) {
  const txt = `SSIRO Notes रिकवरी कोड\n${rc}\n\nपासवर्ड भूल जाएँ तो लॉक स्क्रीन पर "पासवर्ड भूल गए?" दबाकर यह कोड डालें।`;
  await dialog({
    title: 'आपका रिकवरी कोड', html: `<div class="rc">${esc(rc)}</div>`,
    msg: 'पासवर्ड भूल जाएँ तो इस कोड से ऐप खुल जाएगा और नया पासवर्ड रख सकेंगे। इसकी फ़ोटो/स्क्रीनशॉट लें या फ़ाइल सेव करके कहीं सुरक्षित रखें।',
    okText: 'सेव कर लिया', cancelText: null,
    actions: [{ text: 'कॉपी', fn: async () => { try { await navigator.clipboard.writeText(rc); toast('कॉपी हो गया'); } catch { toast('कॉपी नहीं हुआ'); } } },
              { text: 'फ़ाइल', fn: () => downloadFile('ssiro-notes-recovery-code.txt', txt, 'text/plain;charset=utf-8') }],
  });
}
async function enablePassword() {
  const p = await askNewPassword(); if (!p) return;
  const hint = await dialog({ title: 'पासवर्ड संकेत (वैकल्पिक)', msg: 'याद दिलाने वाला कोई शब्द — पासवर्ड खुद न लिखें। खाली भी छोड़ सकते हैं।', input: 'text', okText: 'आगे' });
  const rc = await setPassword(p, (hint || '').trim(), true);
  updateLockUI(); render(); await showRecovery(rc); toast('पासवर्ड लग गया');
}
async function changePassword() {
  if (!(await verifyCurrent('पासवर्ड बदलें'))) return;
  const p = await askNewPassword(); if (!p) return;
  await setPassword(p, null); render(); toast('पासवर्ड बदल गया (रिकवरी कोड वही है)');
}
async function disablePassword() {
  if (!(await verifyCurrent('पासवर्ड हटाएँ'))) return;
  await removePassword(); updateLockUI(); render(); toast('पासवर्ड हटा दिया — ऐप अब सीधे खुलेगा');
}
async function regenRecovery() {
  if (!(await verifyCurrent('नया रिकवरी कोड'))) return;
  const rc = await newRecoveryCode(); render(); await showRecovery(rc);
}

/* ---------- views ---------- */
function visible() {
  const q = S.q.toLowerCase().trim();
  let list = [...S.notes.values()].filter(n => !n.deleted);
  if (S.view === 'trash') list = list.filter(n => n.trashedAt);
  else if (S.view === 'archive') list = list.filter(n => n.archived && !n.trashedAt);
  else if (S.view === 'label') list = list.filter(n => !n.trashedAt && (n.labels || []).includes(S.label));
  else list = list.filter(n => !n.archived && !n.trashedAt);
  if (q) list = [...S.notes.values()].filter(n => !n.deleted && !n.trashedAt && [n.title, n.body, ...(n.items || []).map(i => i.t), ...(n.labels || [])].join('\n').toLowerCase().includes(q));
  return list.sort((a, b) => (b.updated || 0) - (a.updated || 0));
}
const allLabels = () => [...new Set([...S.notes.values()].filter(n => !n.deleted && !n.trashedAt).flatMap(n => n.labels || []))].sort((a, b) => a.localeCompare(b, 'hi'));

function renderDrawer() {
  const L = allLabels(); const v = S.view;
  const item = (id, icon, text, active, cnt) => `<button class="dr-item${active ? ' active' : ''}" data-go="${esc(id)}" title="${esc(text)}">${ico(icon)}<span>${esc(text)}</span>${cnt != null ? `<em class="cnt">${cnt}</em>` : ''}</button>`;
  const live = [...S.notes.values()].filter(n => !n.deleted);
  $('#drawerList').innerHTML =
    item('notes', 'bulb', 'नोट्स', v === 'notes', live.filter(n => !n.archived && !n.trashedAt).length) +
    (L.length ? '<div class="dr-h">लेबल</div>' + L.map(l => item('label:' + l, 'label', l, v === 'label' && S.label === l)).join('') : '') +
    '<div class="dr-sep"></div>' +
    item('archive', 'archive', 'आर्काइव', v === 'archive') +
    item('trash', 'del', 'ट्रैश', v === 'trash') +
    '<div class="dr-sep"></div>' +
    item('settings', 'shield', 'बैकअप और सुरक्षा', v === 'settings');
}
$('#drawerList').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };
function go(where) {
  if (where.startsWith('label:')) { S.view = 'label'; S.label = where.slice(6); } else { S.view = where; S.label = null; }
  S.q = ''; $('#q').value = ''; $('#qClear').classList.add('hidden');
  document.body.classList.remove('drawer-open'); if (history.state?.dr) history.back(); render(); scrollTo(0, 0);
}

function cardHTML(n) {
  const imgs = (n.images || []);
  const items = n.type === 'list' ? (n.items || []) : [];
  const open = items.filter(i => !i.done), done = items.filter(i => i.done);
  const shown = [...open.slice(0, 8)];
  const li = i => `<div class="c-li${i.done ? ' done' : ''}">${ico(i.done ? 'check' : 'box')}<span>${esc(i.t)}</span></div>`;
  return `<article class="card" data-id="${esc(n.id)}" data-c="${esc(n.color || '')}" tabindex="0">
    ${imgs.length ? `<div class="c-img${imgs.length === 1 ? ' one' : ''}">${imgs.slice(0, 6).map(s => `<img src="${s}" alt="" loading="lazy">`).join('')}</div>` : ''}
    ${n.pinned && S.view !== 'trash' ? `<span class="pin">${ico('pin')}</span>` : ''}
    ${(n.title || n.body || items.length || n.labels?.length) ? `<div class="c-in">
      ${n.title ? `<h4>${esc(n.title)}</h4>` : ''}
      ${n.type !== 'list' && n.body ? `<div class="c-body">${esc(n.body)}</div>` : ''}
      ${shown.map(li).join('')}
      ${open.length > 8 ? `<div class="c-more">+ ${open.length - 8} और</div>` : ''}
      ${done.length ? `<div class="c-more">${done.length} पूरे हुए</div>` : ''}
      ${n.labels?.length ? `<div class="chips">${n.labels.map(l => `<span class="chip">${esc(l)}</span>`).join('')}</div>` : ''}
    </div>` : ''}
  </article>`;
}
function render() {
  if (!S.key) return;
  renderDrawer();
  seti($('#layoutBtn'), pref.layout === 'grid' ? 'rows' : 'grid', pref.layout === 'grid' ? 'लिस्ट व्यू' : 'ग्रिड व्यू');
  $('#fabs').classList.toggle('hidden', S.view === 'trash' || S.view === 'settings');
  if (S.view === 'settings' && !S.q) return renderSettings();
  const list = visible(), cls = 'grid' + (pref.layout === 'list' ? ' list' : '');
  let html = '';
  if (S.view === 'notes' && !S.q) {
    const stale = !ghOn() && !S.dir && S.notes.size > 0 && Date.now() - (S.settings.lastBackup || 0) > 7 * 864e5;
    if (stale) html += `<div class="banner">${ico('info')}<p>${S.settings.lastBackup ? 'आखिरी बैकअप ' + ago(S.settings.lastBackup) : 'अभी तक कोई बैकअप नहीं'}। फ़ोन खोने/खराब होने पर नोट्स बचाने के लिए बैकअप सेट करें।</p><button class="btn primary" data-go="settings">सेट करें</button></div>`;
  }
  if (S.view === 'trash') html += `<p class="sec-h" style="text-transform:none;letter-spacing:0">ट्रैश के नोट्स ${TRASH_DAYS} दिन बाद अपने-आप हट जाते हैं।</p>`;
  if (S.view === 'label') html += `<p class="sec-h">${esc(S.label)}</p>`;
  if (S.q) html += `<p class="sec-h">खोज परिणाम: ${list.length}</p>`;
  if (!list.length) {
    const msg = { notes: ['bulb', 'आपके नोट्स यहाँ दिखेंगे'], archive: ['archive', 'आर्काइव किए नोट्स यहाँ दिखेंगे'], trash: ['del', 'ट्रैश खाली है'], label: ['label', 'इस लेबल में कोई नोट नहीं'] }[S.view] || ['search', ''];
    html += `<div class="empty">${ico(S.q ? 'search' : msg[0])}<p>${S.q ? 'कुछ नहीं मिला' : msg[1]}</p></div>`;
    if (S.view === 'notes' && !S.q && !S.notes.size) html += `<p style="text-align:center"><button class="btn" data-go="settings">पुराना बैकअप वापस लाएँ</button></p>`;
  } else if (!S.q && (S.view === 'notes' || S.view === 'label') && list.some(n => n.pinned)) {
    const pin = list.filter(n => n.pinned), rest = list.filter(n => !n.pinned);
    html += `<p class="sec-h">पिन किए गए</p><div class="${cls}">${pin.map(cardHTML).join('')}</div>`;
    if (rest.length) html += `<p class="sec-h">अन्य</p><div class="${cls}">${rest.map(cardHTML).join('')}</div>`;
  } else html += `<div class="${cls}">${list.map(cardHTML).join('')}</div>`;
  $('#main').innerHTML = html;
}
$('#main').addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go);
  const c = e.target.closest('.card'); if (c) openEditor(S.notes.get(c.dataset.id));
});
$('#main').addEventListener('keydown', e => { if (e.key === 'Enter') { const c = e.target.closest('.card'); if (c) openEditor(S.notes.get(c.dataset.id)); } });

/* ---------- settings ---------- */
function renderSettings() {
  const live = [...S.notes.values()].filter(n => !n.deleted), gh = S.settings.gh;
  const bytes = JSON.stringify([...S.notes.values()]).length;
  $('#main').innerHTML = `<div class="set">
  <h2>बैकअप और सुरक्षा</h2>
  <div class="panel"><div class="stats">
    <div class="stat"><b>${live.length}</b><small>कुल नोट्स</small></div>
    <div class="stat"><b>${(bytes / 1048576).toFixed(2)} MB</b><small>डेटा</small></div>
    <div class="stat"><b>${ago(S.settings.lastBackup)}</b><small>आखिरी बैकअप</small></div>
    <div class="stat"><b class="${ghOn() ? 'ok' : 'bad'}">${ghOn() ? 'चालू' : 'बंद'}</b><small>GitHub Sync</small></div>
  </div><p id="persistInfo" style="margin:10px 0 0"></p></div>

  <div class="panel">
    <h3>${ico('cloudOk')}GitHub ऑटो-बैकअप (सबसे ज़रूरी)</h3>
    <p>हर बदलाव के कुछ सेकंड बाद नोट्स <b>एन्क्रिप्ट होकर</b> आपकी अपनी private GitHub repo में चले जाते हैं —  फ़ोन खो जाए/बदल जाए तो नए फ़ोन या PC पर यह ऐप खोलकर यहीं वही repo और token डालें — सारे नोट्स वापस आ जाएँगे। हर बैकअप का इतिहास (version) भी GitHub पर रहता है। यही सेटिंग फ़ोन और PC दोनों पर करें तो दोनों आपस में Sync रहेंगे।</p>
    ${ghOn() ? `<p>Repo: <b>${esc(gh.repo)}</b> · आखिरी Sync: <b>${ago(gh.last)}</b></p>
      <div class="acts"><button class="btn primary" data-act="ghSync">${S.syncing ? 'Sync हो रहा है…' : 'अभी Sync करें'}</button><button class="btn danger" data-act="ghOff">GitHub हटाएँ</button></div>`
    : `<ol class="steps">
        <li>github.com पर लॉगिन करें → <b>New repository</b> → नाम जैसे <code>my-notes-backup</code> → <b>Private</b> चुनें → Create.</li>
        <li>Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> → Generate new token.</li>
        <li>Expiration: <b>No expiration</b> (या सबसे लंबा) · Repository access: <b>Only select repositories</b> → वही repo · Permissions → Repository → <b>Contents: Read and write</b> → Generate.</li>
        <li>नीचे repo का नाम और token डालें।</li></ol>
      <div class="field"><input id="ghRepo" placeholder="username/repo (जैसे KUSHWAHABOYS/my-notes-backup)" autocomplete="off"><input id="ghToken" type="password" placeholder="github_pat_…" autocomplete="off"></div>
      <div class="acts"><button class="btn primary" data-act="ghOn">जोड़ें और Sync करें</button></div>`}
  </div>

  <div class="panel">
    <h3>${ico('download')}बैकअप फ़ाइल</h3>
    <p>पूरी एन्क्रिप्टेड बैकअप फ़ाइल डाउनलोड करें और Google Drive/पेन-ड्राइव/ईमेल में रख दें। किसी भी डिवाइस पर वापस आ जाएगी (पासवर्ड लगा हो तो वही पासवर्ड या रिकवरी कोड लगेगा)।</p>
    <div class="acts"><button class="btn primary" data-act="dl">बैकअप डाउनलोड</button><button class="btn" data-act="imp">बैकअप से Restore/जोड़ें</button></div>
  </div>

  ${fsSupported ? `<div class="panel">
    <h3>${ico('folder')}PC पर ऑटो-बैकअप फ़ोल्डर</h3>
    <p>एक फ़ोल्डर चुनें (जैसे Google Drive/OneDrive वाला फ़ोल्डर) — हर बदलाव पर बैकअप अपने-आप वहाँ सेव होगा, साथ में रोज़ की अलग कॉपी।</p>
    <div class="acts"><button class="btn${S.dir ? '' : ' primary'}" data-act="folder">${S.dir ? 'फ़ोल्डर बदलें (' + esc(S.dir.name) + ')' : 'फ़ोल्डर चुनें'}</button>${S.dir ? '<button class="btn danger" data-act="folderOff">बंद करें</button>' : ''}</div>
  </div>` : ''}

  <div class="panel">
    <h3>${ico('lock')}पासवर्ड (ऐच्छिक)</h3>
    ${locked() ? `<p><b class="ok">पासवर्ड लगा है।</b> भूल जाएँ तो लॉक स्क्रीन पर "पासवर्ड भूल गए?" → रिकवरी कोड डालें। पासवर्ड कभी भी बदल या हटा सकते हैं।</p>
    <div class="row2"><label>ऑटो-लॉक</label><select id="lockMin">${[[1, '1 मिनट'], [5, '5 मिनट'], [15, '15 मिनट'], [30, '30 मिनट'], [60, '1 घंटा'], [0, 'कभी नहीं']].map(([v, t]) => `<option value="${v}"${S.settings.lockMin === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="acts" style="margin-top:12px"><button class="btn" data-act="pwChange">पासवर्ड बदलें</button><button class="btn" data-act="rcNew">नया रिकवरी कोड</button><button class="btn danger" data-act="pwOff">पासवर्ड हटाएँ</button><button class="btn" data-act="lockNow">अभी लॉक करें</button></div>`
    : `<p>अभी पासवर्ड नहीं है — ऐप सीधे खुलता है, पर जिसके हाथ में फ़ोन होगा वो नोट्स देख सकता है। जब चाहें पासवर्ड लगाएँ; साथ में एक <b>रिकवरी कोड</b> मिलेगा, ताकि पासवर्ड भूलने पर भी नोट्स खुल सकें।</p>
    <div class="acts"><button class="btn primary" data-act="pwOn">पासवर्ड लगाएँ</button></div>`}
  </div>

  <div class="panel">
    <h3>${ico('moon')}दिखावट</h3>
    <div class="row2"><label>थीम</label><select id="theme">${[['auto', 'सिस्टम के अनुसार'], ['light', 'लाइट'], ['dark', 'डार्क']].map(([v, t]) => `<option value="${v}"${pref.theme === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
  </div>

  <div class="panel">
    <h3>${ico('info')}सादा टेक्स्ट निर्यात</h3>
    <p>सारे नोट्स बिना एन्क्रिप्शन के .txt फ़ाइल में (किसी और ऐप में ले जाने के लिए)। सावधान: यह फ़ाइल कोई भी पढ़ सकता है।</p>
    <div class="acts"><button class="btn" data-act="txt">टेक्स्ट फ़ाइल डाउनलोड</button></div>
  </div>
  <p class="hint" style="text-align:center">SSIRO Notes v${APP_VER} · डेटा सिर्फ़ इसी डिवाइस पर (और आपकी अपनी GitHub repo में)</p>
  </div>`;
  navigator.storage?.persisted?.().then(p => { const el = $('#persistInfo'); if (el) el.innerHTML = p ? '<span class="ok">✔ स्थायी स्टोरेज चालू — ब्राउज़र जगह कम होने पर भी डेटा नहीं हटाएगा।</span>' : 'ऐप को होम-स्क्रीन पर Install करें ताकि स्टोरेज स्थायी रहे।'; });
  if ($('#lockMin')) $('#lockMin').onchange = async e => { S.settings.lockMin = +e.target.value; await saveSettings(); toast('सेव हो गया'); };
  $('#theme').onchange = e => { pref.theme = e.target.value; };
}
$('#main').addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'dl') downloadBackup();
  else if (a === 'imp') $('#backupInput').click();
  else if (a === 'folder') pickFolder();
  else if (a === 'folderOff') { S.dir = null; await DB.del('meta', 'dir'); render(); }
  else if (a === 'lockNow') lock();
  else if (a === 'ghSync') { await syncNow({ interactive: true, toast: true, force: true }); render(); }
  else if (a === 'ghOff') { if (confirm('GitHub Sync बंद करें? (GitHub पर रखा बैकअप वैसा ही रहेगा)')) { S.settings.gh = { repo: '', token: '', path: 'ssiro-notes-backup.json', last: 0 }; await saveSettings(); setSync('none'); render(); } }
  else if (a === 'ghOn') {
    const repo = $('#ghRepo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$|\/$/g, ''), token = $('#ghToken').value.trim();
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return toast('repo का नाम username/repo जैसा लिखें');
    if (!token) return toast('token डालें');
    b.disabled = true; b.textContent = 'जाँच हो रही है…';
    const old = S.settings.gh; S.settings.gh = { repo, token, path: 'ssiro-notes-backup.json', last: 0 };
    try { await syncNow({ interactive: true, toast: true, force: true, throw: true }); await saveSettings(); updateLockUI(); }
    catch { S.settings.gh = old; await saveSettings(); setSync(ghOn() ? 'err' : 'none'); }
    render();
  }
  else if (a === 'pwOn') enablePassword();
  else if (a === 'pwChange') changePassword();
  else if (a === 'pwOff') disablePassword();
  else if (a === 'rcNew') regenRecovery();
  else if (a === 'txt') {
    if (!confirm('यह फ़ाइल एन्क्रिप्टेड नहीं होगी। आगे बढ़ें?')) return;
    const txt = visibleAllForExport().map(n => `### ${n.title || '(बिना शीर्षक)'}\n${n.labels?.length ? '[' + n.labels.join(', ') + ']\n' : ''}${n.type === 'list' ? (n.items || []).map(i => (i.done ? '[x] ' : '[ ] ') + i.t).join('\n') : (n.body || '')}\n— ${fmt(n.updated)}${n.archived ? ' · आर्काइव' : ''}\n`).join('\n\n');
    downloadFile(`ssiro-notes-${today()}.txt`, txt, 'text/plain;charset=utf-8');
  }
});
const visibleAllForExport = () => [...S.notes.values()].filter(n => !n.deleted && !n.trashedAt).sort((a, b) => (b.updated || 0) - (a.updated || 0));

/* ---------- editor ---------- */
let E = null;
const saveSoon = debounce(() => saveEditor(), 600);
function blankNote(type) { return { id: uid(), title: '', body: '', type: type || 'text', items: type === 'list' ? [{ t: '', done: false }] : [], color: '', labels: S.view === 'label' ? [S.label] : [], pinned: false, archived: false, trashedAt: 0, images: [], created: Date.now(), updated: 0 }; }
const isEmpty = n => !n.title.trim() && !n.body.trim() && !(n.items || []).some(i => i.t.trim()) && !(n.images || []).length;

function openEditor(note, isNew) {
  if (!note) return;
  E = { n: structuredClone(note), isNew: !!isNew, dirty: false };
  const n = E.n;
  $('#editor').dataset.c = n.color || '';
  $('#edTitle').value = n.title || '';
  $('#edText').value = n.body || '';
  renderEdMode(); renderImages(); renderLabels(); renderColors(); renderEdBar();
  $('#edColors').classList.add('hidden');
  $('#edTime').textContent = n.updated ? 'बदला गया: ' + fmt(n.updated) : '';
  $('#editorWrap').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  history.pushState({ ed: 1 }, '');
  autoGrow($('#edText')); $('#edList').querySelectorAll('textarea').forEach(autoGrow);
  if (isNew) (n.type === 'list' ? $('#edList textarea') : $('#edText'))?.focus();
  $('#edBody').scrollTop = 0;
}
function closeEditor(fromPop) {
  if (!E) return;
  saveSoon.cancel(); saveEditor();
  E = null; $('#editorWrap').classList.add('hidden'); document.body.style.overflow = '';
  if (!fromPop && history.state?.ed) history.back();
  render();
}
addEventListener('popstate', () => { if (E) closeEditor(true); else if (document.body.classList.contains('drawer-open')) document.body.classList.remove('drawer-open'); });

function saveEditor() {
  if (!E || !E.dirty || !S.key) return;
  const n = E.n;
  if (E.isNew && isEmpty(n)) return;
  if (n.type === 'list') n.items = n.items.filter((it, i, a) => it.t.trim() || i === a.length - 1 || false);
  E.isNew = false; E.dirty = false;
  saveNote(structuredClone(n));
  $('#edTime').textContent = 'बदला गया: ' + fmt(Date.now());
}
const touch = () => { if (!E) return; E.dirty = true; saveSoon(); };
function autoGrow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }

$('#edTitle').oninput = e => { E.n.title = e.target.value; touch(); };
$('#edText').oninput = e => { E.n.body = e.target.value; autoGrow(e.target); touch(); };

function renderEdMode() {
  const list = E.n.type === 'list';
  $('#edText').classList.toggle('hidden', list); $('#edList').classList.toggle('hidden', !list);
  if (list) renderList();
}
function renderList(focusIdx) {
  const items = E.n.items; const wrap = $('#edList');
  const open = items.map((it, i) => [it, i]).filter(([it]) => !it.done), done = items.map((it, i) => [it, i]).filter(([it]) => it.done);
  const row = ([it, i]) => `<div class="row${it.done ? ' done' : ''}" data-i="${i}"><button class="ib sm" data-tog="${i}" aria-label="${it.done ? 'अधूरा करें' : 'पूरा करें'}">${ico(it.done ? 'check' : 'box')}</button><textarea rows="1" data-t="${i}" placeholder="सूची आइटम">${esc(it.t)}</textarea><button class="ib sm x" data-rm="${i}" aria-label="हटाएँ">${ico('close')}</button></div>`;
  wrap.innerHTML = open.map(row).join('') + `<button class="add" data-addi="1">${ico('add')}<span>सूची आइटम</span></button>` + (done.length ? `<div class="dh">${done.length} पूरे हुए</div>` + done.map(row).join('') : '');
  wrap.querySelectorAll('textarea').forEach(autoGrow);
  if (focusIdx != null) { const t = wrap.querySelector(`[data-t="${focusIdx}"]`); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
}
$('#edList').addEventListener('input', e => { const i = e.target.dataset.t; if (i == null) return; E.n.items[+i].t = e.target.value.replace(/\n/g, ' '); autoGrow(e.target); touch(); });
$('#edList').addEventListener('keydown', e => {
  const i = e.target.dataset.t; if (i == null) return; const idx = +i;
  if (e.key === 'Enter') { e.preventDefault(); const t = e.target; const before = t.value.slice(0, t.selectionStart), after = t.value.slice(t.selectionEnd); E.n.items[idx].t = before; E.n.items.splice(idx + 1, 0, { t: after, done: E.n.items[idx].done }); touch(); renderList(idx + 1); const nt = $(`#edList [data-t="${idx + 1}"]`); nt?.setSelectionRange(0, 0); }
  else if (e.key === 'Backspace' && !e.target.value && E.n.items.length > 1) { e.preventDefault(); E.n.items.splice(idx, 1); touch(); const prev = [...$('#edList').querySelectorAll('[data-t]')].map(x => +x.dataset.t).filter(x => x < idx).pop(); renderList(prev ?? 0); }
});
$('#edList').addEventListener('click', e => {
  const tog = e.target.closest('[data-tog]'), rm = e.target.closest('[data-rm]'), add = e.target.closest('[data-addi]');
  if (tog) { const it = E.n.items[+tog.dataset.tog]; it.done = !it.done; touch(); renderList(); }
  else if (rm) { E.n.items.splice(+rm.dataset.rm, 1); if (!E.n.items.length) E.n.items.push({ t: '', done: false }); touch(); renderList(); }
  else if (add) { E.n.items.push({ t: '', done: false }); touch(); renderList(E.n.items.length - 1); }
});
$('#edCheck').onclick = () => {
  const n = E.n;
  if (n.type === 'list') { n.body = n.items.map(i => i.t).filter(Boolean).join('\n'); n.type = 'text'; $('#edText').value = n.body; }
  else { const lines = n.body.split('\n').map(s => s.trim()).filter(Boolean); n.items = lines.length ? lines.map(t => ({ t, done: false })) : [{ t: '', done: false }]; n.type = 'list'; n.body = ''; }
  touch(); renderEdMode(); renderEdBar(); autoGrow($('#edText'));
};

function renderImages() {
  $('#edImages').innerHTML = (E.n.images || []).map((s, i) => `<div class="im"><img src="${s}" alt=""><button class="ib sm" data-rmimg="${i}" aria-label="फ़ोटो हटाएँ">${ico('del')}</button></div>`).join('');
}
$('#edImages').onclick = e => { const b = e.target.closest('[data-rmimg]'); if (b) { E.n.images.splice(+b.dataset.rmimg, 1); touch(); renderImages(); } };
$('#edImage').onclick = () => $('#imgInput').click();
$('#imgInput').onchange = async e => {
  const files = [...e.target.files]; e.target.value = '';
  for (const f of files) { try { E.n.images = E.n.images || []; E.n.images.push(await compressImage(f)); } catch { toast('फ़ोटो नहीं जुड़ सकी'); } }
  touch(); renderImages();
};
function compressImage(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const M = 1600, s = Math.min(1, M / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.82)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(); }; img.src = url;
  });
}

function renderLabels(focus) {
  const L = E.n.labels || [];
  $('#edLabels').innerHTML = L.map((l, i) => `<span class="chip">${esc(l)}<button data-rml="${i}" aria-label="लेबल हटाएँ">${ico('close')}</button></span>`).join('') +
    `<input id="labelIn" list="labelList" placeholder="+ लेबल" maxlength="40" class="${E.showLabel || L.length ? '' : 'hidden'}"><datalist id="labelList">${allLabels().filter(l => !L.includes(l)).map(l => `<option value="${esc(l)}">`).join('')}</datalist>`;
  const inp = $('#labelIn');
  inp.onkeydown = e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addLabel(inp.value); } };
  inp.onchange = () => { if (allLabels().includes(inp.value.trim())) addLabel(inp.value); };
  inp.onblur = () => { if (inp.value.trim()) addLabel(inp.value, true); };
  if (focus) inp.focus();
}
function addLabel(v, nofocus) { v = v.trim(); if (!v) return; E.n.labels = E.n.labels || []; if (!E.n.labels.includes(v)) E.n.labels.push(v); touch(); renderLabels(!nofocus); }
$('#edLabels').onclick = e => { const b = e.target.closest('[data-rml]'); if (b) { E.n.labels.splice(+b.dataset.rml, 1); touch(); renderLabels(); } };
$('#edLabel').onclick = () => { E.showLabel = true; renderLabels(true); };

function renderColors() {
  $('#edColors').innerHTML = COLORS.map(c => `<button class="sw${(E.n.color || '') === c ? ' sel' : ''}" data-c="${c}" data-col="${c}" aria-label="रंग ${c || 'डिफ़ॉल्ट'}"></button>`).join('');
}
$('#edColor').onclick = () => $('#edColors').classList.toggle('hidden');
$('#edColors').onclick = e => { const b = e.target.closest('[data-col]'); if (!b) return; E.n.color = b.dataset.col; $('#editor').dataset.c = E.n.color; touch(); renderColors(); };

function renderEdBar() {
  const n = E.n, tr = !!n.trashedAt;
  seti($('#edBack'), 'back', 'बंद करें');
  seti($('#edPin'), 'pin', n.pinned ? 'अनपिन करें' : 'पिन करें'); $('#edPin').classList.toggle('on', !!n.pinned);
  seti($('#edArchive'), n.archived ? 'unarchive' : 'archive', n.archived ? 'आर्काइव से निकालें' : 'आर्काइव करें');
  seti($('#edColor'), 'palette', 'रंग'); seti($('#edImage'), 'image', 'फ़ोटो जोड़ें');
  seti($('#edCheck'), n.type === 'list' ? 'rows' : 'check', n.type === 'list' ? 'साधारण नोट बनाएँ' : 'चेकलिस्ट बनाएँ');
  seti($('#edLabel'), 'label', 'लेबल'); seti($('#edCopy'), 'copy', 'टेक्स्ट कॉपी करें');
  seti($('#edRestore'), 'restore', 'वापस लाएँ'); seti($('#edDelete'), tr ? 'delForever' : 'del', tr ? 'हमेशा के लिए हटाएँ' : 'ट्रैश में डालें');
  ['edPin', 'edArchive', 'edColor', 'edImage', 'edCheck', 'edLabel'].forEach(id => $('#' + id).classList.toggle('hidden', tr));
  $('#edRestore').classList.toggle('hidden', !tr);
  ['edTitle', 'edText'].forEach(id => { $('#' + id).readOnly = tr; });
}
$('#edBack').onclick = () => closeEditor();
$('#editorWrap').onclick = e => { if (e.target === $('#editorWrap')) closeEditor(); };
$('#edPin').onclick = () => { E.n.pinned = !E.n.pinned; if (E.n.pinned) E.n.archived = false; touch(); renderEdBar(); };
$('#edArchive').onclick = () => { const n = E.n; n.archived = !n.archived; if (n.archived) n.pinned = false; E.dirty = true; const id = n.id, was = n.archived; closeEditor(); toast(was ? 'आर्काइव किया' : 'आर्काइव से निकाला', 'वापस', () => { const x = S.notes.get(id); if (x) { x.archived = !was; saveNote(x).then(render); } }); };
$('#edDelete').onclick = async () => {
  const n = E.n, id = n.id;
  if (n.trashedAt) { if (!confirm('यह नोट हमेशा के लिए हट जाएगा। पक्का?')) return; saveSoon.cancel(); E = null; $('#editorWrap').classList.add('hidden'); document.body.style.overflow = ''; if (history.state?.ed) history.back(); await saveNote({ id, deleted: true }); render(); return toast('हमेशा के लिए हटा दिया'); }
  if (E.isNew && isEmpty(n)) return closeEditor();
  n.trashedAt = Date.now(); n.pinned = false; E.dirty = true; E.isNew = false; closeEditor();
  toast('ट्रैश में डाला', 'वापस', () => { const x = S.notes.get(id); if (x) { x.trashedAt = 0; saveNote(x).then(render); } });
};
$('#edRestore').onclick = () => { E.n.trashedAt = 0; E.dirty = true; closeEditor(); toast('नोट वापस आ गया'); };
$('#edCopy').onclick = async () => {
  const n = E.n; const t = [n.title, n.type === 'list' ? n.items.map(i => (i.done ? '✓ ' : '• ') + i.t).join('\n') : n.body].filter(Boolean).join('\n\n');
  try { await navigator.clipboard.writeText(t); toast('कॉपी हो गया'); } catch { toast('कॉपी नहीं हो सका'); }
};

/* ---------- top bar ---------- */
seti($('#menuBtn'), 'menu', 'मेन्यू'); seti($('#lockBtn'), 'lock', 'लॉक करें'); seti($('#qClear'), 'close', 'खोज साफ़ करें');
$('.search .si').innerHTML = ico('search');
seti($('#newNote'), 'add', 'नया नोट'); seti($('#newList'), 'check', 'नई चेकलिस्ट');
$('#menuBtn').onclick = () => {
  if (matchMedia('(max-width:860px)').matches) { document.body.classList.add('drawer-open'); history.pushState({ dr: 1 }, ''); }
  else { pref.mini = !pref.mini; document.body.classList.toggle('mini', pref.mini); }
};
document.body.classList.toggle('mini', pref.mini);
$('#scrim').onclick = () => { document.body.classList.remove('drawer-open'); if (history.state?.dr) history.back(); };
$('#lockBtn').onclick = () => lock();
$('#layoutBtn').onclick = () => { pref.layout = pref.layout === 'grid' ? 'list' : 'grid'; render(); };
$('#syncBtn').onclick = () => { if (ghOn() && S.syncState !== 'err') syncNow({ interactive: true, toast: true, force: true }); else go('settings'); };
$('#q').oninput = debounce(e => { S.q = e.target.value; $('#qClear').classList.toggle('hidden', !S.q); render(); }, 150);
$('#qClear').onclick = () => { S.q = ''; $('#q').value = ''; $('#qClear').classList.add('hidden'); render(); };
$('#newNote').onclick = () => openEditor(blankNote('text'), true);
$('#newList').onclick = () => openEditor(blankNote('list'), true);
addEventListener('keydown', e => {
  if (!S.key) return;
  if (e.key === 'Escape') { if (!$('#dlgWrap').classList.contains('hidden')) return; if (E) closeEditor(); }
  else if (!E && e.target === document.body && (e.key === 'c' || e.key === 'n')) { e.preventDefault(); openEditor(blankNote('text'), true); }
  else if (!E && e.key === '/' && e.target === document.body) { e.preventDefault(); $('#q').focus(); }
});

/* ---------- dialog / toast ---------- */
function dialog({ title, msg = '', html = '', input = null, okText = 'ठीक है', cancelText = 'रद्द करें', actions = [] }) {
  return new Promise(res => {
    $('#dlgTitle').textContent = title; $('#dlgMsg').textContent = msg; $('#dlgExtra').innerHTML = html;
    const inp = $('#dlgInput'); inp.value = ''; inp.classList.toggle('hidden', !input); if (input) inp.type = input;
    $('#dlgOk').textContent = okText; $('#dlgCancel').textContent = cancelText || ''; $('#dlgCancel').classList.toggle('hidden', !cancelText);
    const acts = $('#dlgActs'); acts.innerHTML = '';
    actions.forEach(a => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = a.text; b.onclick = a.fn; acts.appendChild(b); });
    $('#dlgWrap').classList.remove('hidden'); if (input) setTimeout(() => inp.focus(), 50);
    const done = v => { $('#dlgWrap').classList.add('hidden'); $('#dlg').onsubmit = null; $('#dlgCancel').onclick = null; res(v); };
    $('#dlg').onsubmit = e => { e.preventDefault(); done(input ? inp.value : true); };
    $('#dlgCancel').onclick = () => done(null);
  });
}
let toastT;
function toast(msg, act, fn) {
  $('#toastMsg').textContent = msg; const b = $('#toastAct');
  if (act) { b.textContent = act; b.classList.remove('hidden'); b.onclick = () => { $('#toast').classList.add('hidden'); fn(); }; } else b.classList.add('hidden');
  $('#toast').classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.add('hidden'), act ? 6000 : 3200);
}

boot().catch(e => { document.body.innerHTML = '<p style="padding:20px">ऐप शुरू नहीं हो सका: ' + esc(e.message) + '</p>'; });
