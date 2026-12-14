'use strict';
/* SSIRO Notes — private, encrypted, offline-first notes (PWA)
   Storage: IndexedDB, every note sealed with AES-256-GCM; key = PBKDF2-SHA256(master password).
   Key lives only in memory while unlocked. */

const APP_VER = '2.5.0';
const ITER = 310000;
const TRASH_DAYS = 30;
const $ = (s, r = document) => r.querySelector(s);
const te = new TextEncoder(), td = new TextDecoder();

/* ---------- icons ---------- */
const P = {
  sun:'M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z',
  key:'M12.65 10C11.83 7.67 9.61 6 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6c2.61 0 4.83-1.67 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z',
  person:'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  money:'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z',
  event:'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z',
  link:'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
  article:'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z',
  call:'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
  chat:'M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z',
  mail:'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z',
  folder:'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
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
  undo:'M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z',
  redo:'M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z',
  back:'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  copy:'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
  download:'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  upload:'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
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
const fmt = ts => ts ? new Intl.DateTimeFormat(I18N.locale(), { dateStyle: 'medium', timeStyle: 'short' }).format(ts) : '—';
const ago = ts => { if (!ts) return 'कभी नहीं'; const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return 'अभी'; if (m < 60) return m + ' मिनट पहले'; const h = Math.round(m / 60); if (h < 24) return h + ' घंटे पहले'; return Math.round(h / 24) + ' दिन पहले'; };
const today = () => new Date().toISOString().slice(0, 10);

/* ---------- IndexedDB ---------- */
const DB = {
  db: null,
  open() { return new Promise((res, rej) => { const r = indexedDB.open('ssiro-notes', 2); r.onupgradeneeded = () => { const d = r.result; for (const [n, k] of [['notes', 'id'], ['meta', 'k'], ['files', 'id']]) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: k }); }; r.onsuccess = () => { DB.db = r.result; res(); }; r.onerror = () => rej(r.error); }); },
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
  view: 'notes', label: null, cat: null, q: '',
  settings: { lockMin: 5, drive: {} },
  syncState: 'none', idleAt: Date.now(), hiddenAt: 0,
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

/* ---------- smart folders (on-device organizer, see organizer.js) ---------- */
const ORG = window.Organizer;
const orgCache = new Map();
function analyzeNote(n) {
  const c = orgCache.get(n.id);
  if (c && c.u === n.updated) return c.a;
  const a = ORG.analyze(n);
  orgCache.set(n.id, { u: n.updated, a });
  return a;
}
const catOf = n => (n.type === 'id' ? 'id' : n.locked ? 'locker' : n.cat && ORG.CAT[n.cat] ? n.cat : analyzeNote(n).cat);
const isSecret = n => catOf(n) === 'secret';

/* ---------- vault (local storage key, optional app lock) ---------- */
async function setKey(raw) { S.dekRaw = raw; S.key = await importDek(raw); }
async function saveVault(v) { v = { ...v, k: 'vault', v: 2 }; await DB.put('meta', v); S.vault = v; }
async function createOpenVault() { const raw = rand(32); await saveVault({ mode: 'open', dek: b64(raw), hint: '', vaultAt: Date.now() }); await setKey(raw); }
async function setPassword(pw, hint, freshRc) {
  const rc = freshRc || !S.vault.rc ? newRC() : null;
  await saveVault({ mode: 'locked', pw: await wrapWith(pw, S.dekRaw, ITER), rc: rc ? await wrapWith(normRC(rc), S.dekRaw, RC_ITER) : S.vault.rc, hint: hint ?? S.vault.hint ?? '', vaultAt: Date.now() });
  return rc;
}
async function removePassword() { await saveVault({ mode: 'open', dek: b64(S.dekRaw), hint: '', vaultAt: Date.now() }); }

/* ---------- persistence ---------- */
async function saveNote(n, touch = true) {
  if (touch) n.updated = Date.now();
  S.notes.set(n.id, n);
  await DB.put('notes', { id: n.id, ...(await seal(S.key, n)) });
  if (touch) { S.settings.drive.dirty = true; driveSoon(); }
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
  if (st) { try { const s = await unseal(S.key, st); S.settings = { lockMin: s.lockMin ?? 5, drive: s.drive || {}, locker: s.locker || null }; } catch {} }
  const lim = Date.now() - TRASH_DAYS * 864e5, purge = [];
  for (const n of S.notes.values()) if (n.trashedAt && n.trashedAt < lim && !n.deleted) purge.push(n);
  for (const n of purge) await saveNote({ id: n.id, deleted: true });
  gcFiles().catch(() => {});
}

/* ---------- Google Drive sync ----------
   Everything goes to the app's hidden Drive folder (appDataFolder), end-to-end encrypted:
   a random Drive key (DK) encrypts the data; DK itself is stored only wrapped by the user's
   backup password / recovery code, so neither Google nor anyone else can read it.
   Notes are gzip-compressed; each photo is stored once as its own encrypted file. */
const CFG = window.SSN_CONFIG || {};
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata email';
const DAPI = 'https://www.googleapis.com/drive/v3';
const DUP = 'https://www.googleapis.com/upload/drive/v3';
const DFILE = 'ssiro-notes.bin';
const MAGIC = [83, 83, 78, 49]; // "SSN1"
const D = { token: '', exp: 0, busy: false, needsTap: false, gis: null };
const ds = () => S.settings.drive || (S.settings.drive = {});
const driveOn = () => !!ds().dk;

function loadGIS() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (D.gis) return D.gis;
  D.gis = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => res();
    s.onerror = () => { D.gis = null; rej(new Error('Google से जुड़ नहीं सका — इंटरनेट जाँचें')); };
    document.head.appendChild(s);
  });
  return D.gis;
}
/* Access token (1 hour). Without a tap the browser may block Google's popup; then we wait for the next tap. */
function requestToken(prompt) {
  return new Promise((res, rej) => {
    const tc = google.accounts.oauth2.initTokenClient({
      client_id: CFG.googleClientId,
      scope: DRIVE_SCOPE,
      login_hint: ds().email || undefined,
      callback: r => {
        if (r.error) return rej(new Error('AUTH'));
        D.token = r.access_token; D.exp = Date.now() + (r.expires_in || 3600) * 1000; D.needsTap = false;
        res(D.token);
      },
      error_callback: () => rej(new Error('AUTH')),
    });
    tc.requestAccessToken({ prompt });
  });
}
async function getToken(interactive) {
  if (D.token && Date.now() < D.exp - 60000) return D.token;
  if (!interactive && D.needsTap) throw new Error('AUTH');
  await loadGIS();
  return requestToken(interactive && !ds().consented ? 'consent' : '');
}
async function dfetch(url, opt = {}) {
  const r = await fetch(url, { ...opt, headers: { ...(opt.headers || {}), Authorization: 'Bearer ' + D.token } });
  if (r.status === 401) { D.token = ''; throw new Error('AUTH'); }
  if (!r.ok) throw new Error('Drive त्रुटि ' + r.status);
  return r;
}
const dList = async q => ((await (await dfetch(`${DAPI}/files?spaces=appDataFolder&pageSize=1000&fields=files(id,name,modifiedTime,size)&q=${encodeURIComponent(q)}`)).json()).files || []);
const dGet = async id => new Uint8Array(await (await dfetch(`${DAPI}/files/${id}?alt=media`)).arrayBuffer());
const dMeta = async id => (await dfetch(`${DAPI}/files/${id}?fields=id,modifiedTime`)).json();
const dDelete = id => dfetch(`${DAPI}/files/${id}`, { method: 'DELETE' });
async function dCreate(name, bytes) {
  const bd = 'ssn' + Math.random().toString(36).slice(2);
  const body = new Blob([`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name, parents: ['appDataFolder'] })}\r\n--${bd}\r\nContent-Type: application/octet-stream\r\n\r\n`, bytes, `\r\n--${bd}--`]);
  return (await dfetch(`${DUP}/files?uploadType=multipart&fields=id,modifiedTime`, { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${bd}` }, body })).json();
}
const dUpdate = async (id, bytes) => (await dfetch(`${DUP}/files/${id}?uploadType=media&fields=id,modifiedTime`, { method: 'PATCH', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes })).json();

async function gzip(bytes) {
  if (!('CompressionStream' in window)) return { z: 0, bytes };
  return { z: 1, bytes: new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()) };
}
async function gunzip(bytes, z) {
  if (!z) return bytes;
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
async function encBytes(key, bytes) { const iv = rand(12); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes)); const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out; }
async function decBytes(key, buf) { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.subarray(0, 12) }, key, buf.subarray(12))); }
function readHeader(buf) {
  if (MAGIC.some((m, i) => buf[i] !== m)) throw new Error('Drive की फ़ाइल पहचान में नहीं आई');
  const len = new DataView(buf.buffer, buf.byteOffset + 4, 4).getUint32(0);
  return { header: JSON.parse(td.decode(buf.subarray(8, 8 + len))), rest: buf.subarray(8 + len) };
}
async function packMain(notes, dk) {
  const { z, bytes } = await gzip(te.encode(JSON.stringify({ notes, locker: S.settings.locker || null })));
  const body = await encBytes(dk, bytes);
  const h = te.encode(JSON.stringify({ v: 1, z, at: Date.now(), ...ds().header }));
  const out = new Uint8Array(8 + h.length + body.length);
  out.set(MAGIC); new DataView(out.buffer).setUint32(4, h.length); out.set(h, 8); out.set(body, 8 + h.length);
  return out;
}
async function unpackMain(buf, dk) {
  const { header, rest } = readHeader(buf);
  const json = td.decode(await gunzip(await decBytes(dk, rest), header.z));
  const o = JSON.parse(json);
  return { header, notes: o.notes || [], locker: o.locker || null };
}
async function unwrapDK(secret, h) {
  try { return await unwrapWith(secret, h.pw); } catch {}
  if (h.rc && normRC(secret).length === 20) { try { return await unwrapWith(normRC(secret), h.rc); } catch {} }
  return null;
}
// photos: stored once per content hash
const hashMemo = new Map();
async function imgHash(d) {
  if (hashMemo.has(d)) return hashMemo.get(d);
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(d)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
  hashMemo.set(d, h);
  return h;
}
async function localImgByHash(h) {
  for (const n of S.notes.values()) for (const d of n.images || []) if (hashMemo.get(d) === h || (await imgHash(d)) === h) return d;
  return null;
}

async function driveSync({ interactive = false, quiet = true } = {}) {
  if (!driveOn() || !S.key || D.busy) return;
  if (!navigator.onLine) { setSync('off'); return; }
  D.busy = true; setSync('busy');
  let got = 0;
  try {
    await getToken(interactive);
    const st = ds();
    const dk = await importDek(unb64(st.dk));
    for (let attempt = 0; attempt < 3; attempt++) {
      const files = await dList(`name = '${DFILE}' or name contains 'img-' or name contains 'file-'`);
      const main = files.find(f => f.name === DFILE);
      const imgs = new Map(files.filter(f => f.name.startsWith('img-')).map(f => [f.name.slice(4), f.id]));
      const dfiles = new Map(files.filter(f => f.name.startsWith('file-')).map(f => [f.name.slice(5), f.id]));
      if (main && main.modifiedTime !== st.remoteMod) {
        const { header, notes, locker } = await unpackMain(await dGet(main.id), dk);
        if (locker && (!S.settings.locker || (locker.hAt || 0) > (S.settings.locker.hAt || 0))) S.settings.locker = locker;
        if ((header.hAt || 0) > (st.header?.hAt || 0)) st.header = { pw: header.pw, rc: header.rc, hint: header.hint || '', hAt: header.hAt };
        for (const n of notes) {
          if (!n.images?.length) continue;
          const out = [];
          for (const r of n.images) {
            if (!r.startsWith('img:')) { out.push(r); continue; }
            const h = r.slice(4);
            let d = await localImgByHash(h);
            if (!d && imgs.has(h)) { d = 'data:image/jpeg;base64,' + b64(await decBytes(dk, await dGet(imgs.get(h)))); hashMemo.set(d, h); }
            if (d) out.push(d);
          }
          n.images = out;
        }
        got += await mergeNotes(notes);
        st.remoteMod = main.modifiedTime;
        st.pushedAt = Math.max(st.pushedAt || 0, ...notes.map(n => n.updated || 0));
      }
      const newest = Math.max(0, ...[...S.notes.values()].map(n => n.updated || 0));
      const needPush = !main || st.dirty || newest > (st.pushedAt || 0) || (st.header?.hAt || 0) > (st.headerPushed || 0);
      if (!needPush) break;
      if (main) { const m = await dMeta(main.id); if (m.modifiedTime !== st.remoteMod) continue; } // another phone just saved: merge again
      const used = new Set(), usedF = new Set();
      const payload = [];
      for (const n of S.notes.values()) {
        for (const id of fileIdsOf(n)) {
          usedF.add(id);
          if (dfiles.has(id)) continue;
          const bytes = await getFileBytes(id);
          if (bytes) { const r = await dCreate('file-' + id, await encBytes(dk, bytes)); dfiles.set(id, r.id); }
        }
        if (!n.images?.length) { payload.push(n); continue; }
        const c = { ...n, images: [] };
        for (const d of n.images) {
          const h = await imgHash(d);
          used.add(h);
          if (!imgs.has(h)) { const r = await dCreate('img-' + h, await encBytes(dk, unb64(d.split(',')[1]))); imgs.set(h, r.id); }
          c.images.push('img:' + h);
        }
        payload.push(c);
      }
      const bytes = await packMain(payload, dk);
      const res = main ? await dUpdate(main.id, bytes) : await dCreate(DFILE, bytes);
      st.remoteMod = res.modifiedTime; st.pushedAt = newest; st.headerPushed = st.header?.hAt || 0; st.dirty = false;
      let del = 0;
      for (const [h, id] of imgs) if (!used.has(h) && del++ < 20) await dDelete(id).catch(() => {});
      for (const [h, id] of dfiles) if (!usedF.has(h) && del++ < 40) await dDelete(id).catch(() => {});
      break;
    }
    st.lastSync = Date.now();
    await saveSettings();
    setSync('ok');
    if (!quiet) toast(got ? `${got} नोट्स सिंक हुए` : 'सिंक हो गया');
  } catch (e) {
    if (e.message === 'AUTH') { D.needsTap = true; setSync('tap'); if (!quiet) toast('Google खाते से दोबारा जुड़ें'); }
    else { setSync('err'); if (!quiet) toast(e.message); }
  } finally {
    D.busy = false;
    if (S.key) render();
  }
}
const driveSoon = debounce(() => driveSync(), 6000);
function setSync(st) {
  S.syncState = st;
  const b = $('#syncBtn'); if (!b) return;
  b.classList.toggle('hidden', !driveOn());
  b.classList.toggle('spin', st === 'busy'); b.classList.toggle('syncerr', st === 'err' || st === 'tap');
  const map = { none: ['cloudUp', 'सिंक'], ok: ['cloudOk', 'Drive में सुरक्षित'], busy: ['sync', 'सिंक हो रहा है'], err: ['cloudOff', 'सिंक नहीं हुआ'], tap: ['cloudOff', 'Google से जोड़ने के लिए दबाएँ'], off: ['cloudOff', 'ऑफ़लाइन'] };
  const [i, l] = map[st] || map.none; seti(b, i, l);
}
function pullSoon() { if (S.key && driveOn() && !E && Date.now() - (ds().lastSync || 0) > 20000) driveSync(); }
addEventListener('online', () => { if (S.key && driveOn()) driveSync(); });
setInterval(() => { if (!document.hidden) pullSoon(); }, 60000);
addEventListener('focus', pullSoon);
// Google's sign-in popup needs a tap: if the token ran out, refresh it on the next tap anywhere.
addEventListener('pointerdown', () => {
  if (!S.key || !driveOn() || !D.needsTap || D.busy || !window.google?.accounts?.oauth2) return;
  requestToken('').then(() => driveSync()).catch(() => {});
}, true);

async function driveConnect() {
  if (!CFG.googleClientId) { toast('Google Drive अभी उपलब्ध नहीं है'); return; }
  try { await getToken(true); } catch { toast('Google खाते से नहीं जुड़ सका'); return; }
  try {
    const st = ds();
    st.consented = true;
    try { const u = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + D.token } })).json(); st.email = u.email || ''; } catch {}
    const [main] = await dList(`name = '${DFILE}'`);
    if (main) {
      const { header } = readHeader(await dGet(main.id));
      for (;;) {
        const s = await dialog({ title: 'बैकअप पासवर्ड', msg: 'इस Google खाते में पहले से बैकअप है। उसका बैकअप पासवर्ड या रिकवरी कोड डालें।' + (header.hint ? ' संकेत: ' + header.hint : ''), input: 'password' });
        if (s == null) { S.settings.drive = {}; return; }
        const raw = await unwrapDK(s, header);
        if (raw) { Object.assign(st, { dk: b64(raw), header: { pw: header.pw, rc: header.rc, hint: header.hint || '', hAt: header.hAt || 0 }, headerPushed: header.hAt || 0, remoteMod: null, pushedAt: 0, dirty: true }); break; }
        toast('पासवर्ड गलत है');
      }
    } else {
      const p = await askNewPassword({ title: 'बैकअप पासवर्ड बनाएँ', msg: 'Drive का डेटा इसी पासवर्ड से ताले में रहेगा। दूसरे फ़ोन में यही Google खाता जोड़ते समय यही पासवर्ड लगेगा। कम से कम 6 अक्षर।', min: 6 });
      if (!p) { S.settings.drive = {}; return; }
      const raw = rand(32), rc = newRC();
      Object.assign(st, { dk: b64(raw), header: { pw: await wrapWith(p, raw, ITER), rc: await wrapWith(normRC(rc), raw, RC_ITER), hint: '', hAt: Date.now() }, remoteMod: null, pushedAt: 0, dirty: true });
      await saveSettings();
      await showRecovery(rc, 'Drive बैकअप का रिकवरी कोड', 'बैकअप पासवर्ड भूल जाएँ तो नए फ़ोन में यही कोड डालकर डेटा वापस आएगा।');
    }
    await saveSettings();
    render();
    await driveSync({ quiet: false });
  } catch (e) { toast(e.message === 'AUTH' ? 'Google खाते से नहीं जुड़ सका' : e.message); }
}
async function driveChangePassword() {
  const cur = await dialog({ title: 'बैकअप पासवर्ड बदलें', msg: 'मौजूदा बैकअप पासवर्ड या रिकवरी कोड डालें।', input: 'password' });
  if (cur == null) return;
  const raw = await unwrapDK(cur, ds().header || {});
  if (!raw) return toast('पासवर्ड गलत है');
  const p = await askNewPassword({ title: 'नया बैकअप पासवर्ड', msg: 'कम से कम 6 अक्षर।', min: 6 });
  if (!p) return;
  ds().header = { ...ds().header, pw: await wrapWith(p, raw, ITER), hAt: Date.now() };
  await saveSettings();
  await driveSync({ interactive: true, quiet: false });
}
async function driveDisconnect() {
  const ok = await dialog({ title: 'Google Drive हटाएँ?', msg: 'इस फ़ोन पर सिंक बंद हो जाएगा। Drive में रखा बैकअप वैसा ही रहेगा।', okText: 'हटाएँ' });
  if (!ok) return;
  try { if (D.token) google.accounts.oauth2.revoke(D.token, () => {}); } catch {}
  D.token = ''; D.exp = 0; D.needsTap = false;
  S.settings.drive = {};
  await saveSettings();
  setSync('none'); render();
}

/* ---------- lock / unlock ---------- */
async function boot() {
  applyTheme();
  document.querySelectorAll('[data-eye]').forEach(b => { seti(b, 'eye'); b.onclick = () => { const i = $('#' + b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; }; });
  await DB.open();
  S.vault = await DB.get('meta', 'vault');
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    let had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('नया वर्शन तैयार है', 'रीफ़्रेश', () => location.reload()); had = true; });
  }
  if (!S.vault || S.vault.v !== 2) { await createOpenVault(); await afterUnlock(); }
  else if (!locked()) { await setKey(unb64(S.vault.dek)); await afterUnlock(); }
  else showLock();
}
function showLock(mode) {
  $('#app').classList.add('hidden'); $('#editorWrap').classList.add('hidden'); $('#lock').classList.remove('hidden');
  const rec = mode === 'recover';
  $('#unlockForm').classList.toggle('hidden', rec); $('#recoverForm').classList.toggle('hidden', !rec);
  $('#lockSub').textContent = rec ? 'रिकवरी कोड से खोलें' : 'पासवर्ड डालें';
  if (rec) { $('#rcIn').value = $('#rcNewPw').value = ''; $('#rcErr').textContent = ''; setTimeout(() => $('#rcIn').focus(), 50); }
  else { $('#pwHint').textContent = S.vault.hint ? 'संकेत: ' + S.vault.hint : ''; $('#unlockPw').value = ''; $('#unlockErr').textContent = ''; setTimeout(() => $('#unlockPw').focus(), 50); }
}
const busy = on => { $('#lockBusy').classList.toggle('hidden', !on); document.querySelectorAll('.lock button').forEach(b => b.disabled = on); };
function updateLockUI() { $('#lockBtn').classList.toggle('hidden', !locked()); }
async function afterUnlock() {
  navigator.storage?.persist?.().catch(() => {});
  await loadAll();
  $('#lock').classList.add('hidden'); $('#app').classList.remove('hidden');
  S.view = 'notes'; S.label = null; S.cat = null; S.q = ''; $('#q').value = '';
  setSync(driveOn() ? 'none' : 'none'); updateLockUI();
  render();
  if (driveOn()) { loadGIS().catch(() => {}); driveSync(); }
  S.idleAt = Date.now();
  if (new URLSearchParams(location.search).has('new')) { history.replaceState(null, '', location.pathname); openEditor(blankNote('text'), true); }
}
function shake(f) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
$('#unlockForm').onsubmit = async e => {
  e.preventDefault();
  const wait = guardWait('app'); if (wait) { $('#unlockErr').textContent = `बहुत बार गलत — ${wait} सेकंड रुकें`; return; }
  busy(true);
  const raw = await trySecret($('#unlockPw').value, S.vault);
  if (raw) { guardOk('app'); await setKey(raw); $('#unlockPw').value = ''; await afterUnlock(); }
  else { guardFail('app'); $('#unlockErr').textContent = 'पासवर्ड गलत है'; shake($('#unlockForm')); }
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
  toast(np ? 'नया पासवर्ड लग गया' : 'पासवर्ड हटा दिया गया');
};

async function lock() {
  if (!S.key || !locked()) return;
  if (E) closeEditor();
  driveSoon.cancel();
  if (driveOn() && ds().dirty) await Promise.race([driveSync(), new Promise(r => setTimeout(r, 8000))]);
  S.key = null; S.dekRaw = null; S.notes.clear(); orgCache.clear(); $('#main').innerHTML = ''; document.body.classList.remove('drawer-open');
  showLock();
}
['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, () => { S.idleAt = Date.now(); }, { passive: true, capture: true }));
setInterval(() => { const m = S.settings.lockMin; if (S.key && locked() && m > 0 && Date.now() - S.idleAt > m * 60000) lock(); }, 10000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { S.hiddenAt = Date.now(); if (E) saveSoon.flush(); if (driveOn() && ds().dirty) driveSoon.flush(); }
  else if (S.key) { const m = S.settings.lockMin; if (locked() && m > 0 && Date.now() - S.hiddenAt > m * 60000) lock(); else { S.idleAt = Date.now(); pullSoon(); } }
});

/* password dialogs */
async function verifyCurrent(why) {
  const s = await dialog({ title: why, msg: 'मौजूदा पासवर्ड या रिकवरी कोड डालें।', input: 'password' });
  if (s == null) return false;
  if (await trySecret(s, S.vault)) return true;
  toast('पासवर्ड गलत है'); return false;
}
/* wrong-password slowdown: after 5 misses, wait 30 s, doubling each time (max 1 h) */
const GK = k => 'ssn-guard-' + k;
function guardGet(k) { try { return JSON.parse(localStorage.getItem(GK(k))) || { n: 0, until: 0 }; } catch { return { n: 0, until: 0 }; } }
function guardWait(k) { const g = guardGet(k); return g.until > Date.now() ? Math.ceil((g.until - Date.now()) / 1000) : 0; }
function guardFail(k) { const g = guardGet(k); g.n++; if (g.n >= 5) g.until = Date.now() + Math.min(3600e3, 30e3 * 2 ** (g.n - 5)); try { localStorage.setItem(GK(k), JSON.stringify(g)); } catch {} }
function guardOk(k) { try { localStorage.removeItem(GK(k)); } catch {} }
async function askNewPassword({ title = 'नया पासवर्ड', msg = 'कम से कम 4 अक्षर या अंक।', min = 4 } = {}) {
  const p1 = await dialog({ title, msg, input: 'password' }); if (p1 == null) return null;
  if (p1.length < min) { toast(`कम से कम ${min} अक्षर`); return null; }
  const p2 = await dialog({ title: 'पासवर्ड दोबारा डालें', input: 'password' }); if (p2 == null) return null;
  if (p2 !== p1) { toast('दोनों पासवर्ड एक जैसे नहीं हैं'); return null; }
  return p1;
}
async function showRecovery(rc, title = 'आपका रिकवरी कोड', msg = 'पासवर्ड भूल जाएँ तो इसी कोड से ऐप खुलेगा।') {
  await dialog({
    title, html: `<div class="rc">${esc(rc)}</div>`,
    msg: msg + ' इसकी फ़ोटो लेकर सुरक्षित रखें।',
    okText: 'सेव कर लिया', cancelText: null,
    actions: [{ text: 'कॉपी', fn: async () => { try { await navigator.clipboard.writeText(rc); toast('कॉपी हो गया'); } catch { toast('कॉपी नहीं हुआ'); } } }],
  });
}
async function enablePassword() {
  const p = await askNewPassword(); if (!p) return;
  const hint = await dialog({ title: 'संकेत (वैकल्पिक)', msg: 'याद दिलाने वाला कोई शब्द। पासवर्ड खुद न लिखें।', input: 'text', okText: 'आगे' });
  const rc = await setPassword(p, (hint || '').trim(), true);
  updateLockUI(); render(); await showRecovery(rc); toast('ऐप लॉक चालू');
}
async function changePassword() {
  if (!(await verifyCurrent('पासवर्ड बदलें'))) return;
  const p = await askNewPassword(); if (!p) return;
  await setPassword(p, null); render(); toast('पासवर्ड बदल गया');
}
async function disablePassword() {
  if (!(await verifyCurrent('ऐप लॉक बंद करें'))) return;
  await removePassword(); updateLockUI(); render(); toast('ऐप लॉक बंद');
}

/* ---------- views ---------- */
const live = () => [...S.notes.values()].filter(n => !n.deleted);
function matchesQ(n, q) { return [n.title, n.body, ...(n.items || []).map(i => i.t), ...(n.labels || []), ...(n.files || []).map(f => f.name), ...(n.locked ? [] : Object.values(n.idc?.f || {})), ...(n.locked ? [] : [n.link?.url, n.link?.title, n.link?.desc, n.linkPrev?.title, n.linkPrev?.desc])].join('\n').toLowerCase().includes(q); }
function visible() {
  const q = S.q.toLowerCase().trim();
  let list = live();
  if (S.view === 'locker') return list.filter(n => n.locked && !n.trashedAt && (!q || (n.title || '').toLowerCase().includes(q))).sort((a, b) => (b.updated || 0) - (a.updated || 0));
  if (S.view === 'cat' && S.cat === 'id') return list.filter(n => n.type === 'id' && !n.trashedAt && (!q || matchesQ(n, q))).sort((a, b) => (b.updated || 0) - (a.updated || 0));
  list = list.filter(n => !n.locked || S.view === 'trash');
  if (q) list = list.filter(n => !n.trashedAt && matchesQ(n, q));
  else if (S.view === 'trash') list = list.filter(n => n.trashedAt);
  else if (S.view === 'archive') list = list.filter(n => n.archived && !n.trashedAt);
  else if (S.view === 'label') list = list.filter(n => !n.trashedAt && (n.labels || []).includes(S.label));
  else if (S.view === 'cat') list = list.filter(n => !n.trashedAt && !n.archived && catOf(n) === S.cat);
  else list = list.filter(n => !n.archived && !n.trashedAt);
  return list.sort((a, b) => (b.updated || 0) - (a.updated || 0));
}
const allLabels = () => [...new Set(live().filter(n => !n.trashedAt).flatMap(n => n.labels || []))].sort((a, b) => a.localeCompare(b, 'hi'));
function catCounts() {
  const c = {};
  for (const n of live()) if (!n.trashedAt && !n.archived) { const k = catOf(n); c[k] = (c[k] || 0) + 1; }
  return c;
}

function renderDrawer() {
  const L = allLabels(), v = S.view, cc = catCounts();
  const item = (id, icon, text, active, cnt, user) => `<button class="dr-item${active ? ' active' : ''}${user ? ' nt' : ''}" data-go="${esc(id)}" title="${esc(text)}">${ico(icon)}<span>${esc(text)}</span>${cnt ? `<em class="cnt">${cnt}</em>` : ''}</button>`;
  const contactsN = ORG.contacts(live()).length;
  const folders = ORG.CATS.filter(c => c.id !== 'contact' && cc[c.id]);
  const nFiles = live().filter(n => !n.trashedAt && !n.locked).reduce((a, n) => a + (n.files || []).length, 0);
  const nLocker = live().filter(n => n.locked && !n.trashedAt).length;
  $('#drawerList').innerHTML =
    item('notes', 'bulb', 'सभी नोट्स', v === 'notes') +
    item('contacts', 'person', 'संपर्क', v === 'contacts', contactsN) +
    item('files', 'attach', 'फ़ाइलें', v === 'files', nFiles) +
    item('locker', 'vault', 'लॉकर', v === 'locker', nLocker) +
    (folders.length ? '<div class="dr-h">स्मार्ट फ़ोल्डर</div>' + folders.map(c => item('cat:' + c.id, c.icon, c.name, v === 'cat' && S.cat === c.id, cc[c.id])).join('') : '') +
    (L.length ? '<div class="dr-h">लेबल</div>' + L.map(l => item('label:' + l, 'label', l, v === 'label' && S.label === l, 0, true)).join('') : '') +
    '<div class="dr-sep"></div>' +
    item('archive', 'archive', 'आर्काइव', v === 'archive') +
    item('trash', 'del', 'ट्रैश', v === 'trash') +
    item('settings', 'gear', 'सेटिंग्स', v === 'settings');
}
$('#drawerList').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };
function go(where) {
  S.label = S.cat = null;
  if (where.startsWith('label:')) { S.view = 'label'; S.label = where.slice(6); }
  else if (where.startsWith('cat:')) { S.view = 'cat'; S.cat = where.slice(4); }
  else S.view = where;
  S.q = ''; $('#q').value = ''; $('#qClear').classList.add('hidden');
  document.body.classList.remove('drawer-open'); if (history.state?.dr) history.back();
  render(); scrollTo(0, 0);
}

function cardHTML(n) {
  if (n.type === 'id') return idCardHTML(n);
  if (!n.locked && (n.type === 'link' || (n.linkPrev && !n.linkPrev.failed && n.linkPrev.url === firstUrl(n)))) return linkCardHTML(n);
  if (n.locked) return `<article class="card secret" data-id="${esc(n.id)}" data-c="${esc(n.color || '')}" tabindex="0"><div class="c-in">${n.title ? `<h4 class="nt">${esc(n.title)}</h4>` : ''}<div class="c-secret">${ico('lock')}<span>लॉकर में</span></div></div></article>`;
  const secret = isSecret(n);
  if (secret && S.view !== 'trash') {
    return `<article class="card secret" data-id="${esc(n.id)}" data-c="${esc(n.color || '')}" tabindex="0">
      ${n.pinned ? `<span class="pin">${ico('pin')}</span>` : ''}
      <div class="c-in">${n.title ? `<h4 class="nt">${esc(n.title)}</h4>` : ''}<div class="c-secret">${ico('key')}<span>गोपनीय — खोलने के लिए टैप करें</span></div></div>
    </article>`;
  }
  const imgs = n.images || [];
  const items = n.type === 'list' ? (n.items || []) : [];
  const open = items.filter(i => !i.done), done = items.filter(i => i.done);
  const li = i => `<div class="c-li${i.done ? ' done' : ''}">${ico(i.done ? 'check' : 'box')}<span class="nt">${maskHTML(i.t)}</span></div>`;
  return `<article class="card" data-id="${esc(n.id)}" data-c="${esc(n.color || '')}" tabindex="0">
    ${imgs.length ? `<div class="c-img${imgs.length === 1 ? ' one' : ''}">${imgs.slice(0, 6).map(s => `<img src="${s}" alt="" loading="lazy">`).join('')}</div>` : ''}
    ${n.pinned && S.view !== 'trash' ? `<span class="pin">${ico('pin')}</span>` : ''}
    ${(n.title || n.body || items.length || n.labels?.length || !n.files?.length) ? `<div class="c-in">
      ${n.title ? `<h4 class="nt">${maskHTML(n.title)}</h4>` : ''}
      ${n.type !== 'list' && n.body ? `<div class="c-body nt">${maskHTML(n.body)}</div>` : ''}
      ${open.slice(0, 8).map(li).join('')}
      ${open.length > 8 ? `<div class="c-more">+ ${open.length - 8}</div>` : ''}
      ${done.length ? `<div class="c-more">${done.length} पूरे</div>` : ''}
      ${n.labels?.length ? `<div class="chips nt">${n.labels.map(l => `<span class="chip">${esc(l)}</span>`).join('')}</div>` : ''}
    </div>` : ''}
    ${n.files?.length ? `<div class="c-files">${n.files.slice(0, 3).map(f => `<span class="fpill">${ico(kindIcon(kindOf(f)))}<span class="nt">${esc(f.name)}</span></span>`).join('')}${n.files.length > 3 ? `<span class="fpill">+${n.files.length - 3}</span>` : ''}</div>` : ''}
  </article>`;
}
function contactsHTML() {
  const q = S.q.toLowerCase().trim();
  const list = ORG.contacts(live()).filter(c => !q || [c.name, c.phone, c.email].join(' ').toLowerCase().includes(q));
  if (!list.length) return `<div class="empty">${ico('person')}<p>${q ? 'कुछ नहीं मिला' : 'किसी नोट में नाम के साथ मोबाइल नंबर या ईमेल लिखेंगे तो वह यहाँ अपने-आप आ जाएगा'}</p></div>`;
  return `<div class="contacts">${list.map(c => {
    const wa = /^[6-9]\d{9}$/.test(c.phone) ? '91' + c.phone : c.phone.replace('+', '');
    return `<div class="contact" data-note="${esc(c.notes[0])}">
      <div class="av nt">${esc((c.name || '#').trim().charAt(0).toUpperCase())}</div>
      <div class="ct-main"><b class="${c.name ? 'nt' : ''}">${esc(c.name || 'बिना नाम')}</b><span class="nt">${esc(c.display || c.email)}</span>${c.display && c.email ? `<span class="nt">${esc(c.email)}</span>` : ''}</div>
      <div class="ct-act">
        ${c.phone ? `<a class="ib" href="tel:${esc(c.phone)}" title="कॉल" aria-label="कॉल">${ico('call')}</a><a class="ib" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">${ico('chat')}</a>` : ''}
        ${c.email ? `<a class="ib" href="mailto:${esc(c.email)}" title="ईमेल" aria-label="ईमेल">${ico('mail')}</a>` : ''}
        <button class="ib" data-copy="${esc(c.phone || c.email)}" title="कॉपी" aria-label="कॉपी">${ico('copy')}</button>
      </div></div>`;
  }).join('')}</div>`;
}
function render() {
  if (!S.key) return;
  renderDrawer();
  setSync(S.syncState);
  seti($('#layoutBtn'), pref.layout === 'grid' ? 'rows' : 'grid', pref.layout === 'grid' ? 'लिस्ट व्यू' : 'ग्रिड व्यू');
  $('#fabs').classList.toggle('hidden', ['trash', 'settings', 'contacts', 'files'].includes(S.view));
  if (S.view === 'settings' && !S.q) return renderSettings();
  if (S.view === 'contacts') { $('#main').innerHTML = `<p class="sec-h">संपर्क</p>` + contactsHTML(); return; }
  if (S.view === 'files') { $('#main').innerHTML = `<p class="sec-h">फ़ाइलें</p>` + filesViewHTML(); return; }
  const list = visible(), cls = 'grid' + (pref.layout === 'list' ? ' list' : '');
  let html = '';
  if (S.view === 'trash') html += `<p class="sec-h">${TRASH_DAYS} दिन बाद अपने-आप हट जाते हैं</p>`;
  if (S.view === 'label') html += `<p class="sec-h nt">${esc(S.label)}</p>`;
  if (S.view === 'cat') html += `<p class="sec-h">${esc(ORG.CAT[S.cat]?.name || '')}</p>`;
  if (S.view === 'locker') html += `<p class="sec-h">लॉकर ${lockerOpen() ? '· खुला' : ''}</p>`;
  if (S.q) html += `<p class="sec-h">${list.length} नतीजे</p>`;
  if (!list.length) {
    const msg = { locker: ['vault', 'नोट खोलकर ' + '⋮' + ' के पास वाले ताले से उसे लॉकर में रखें। पहचान पत्र भी यहाँ सुरक्षित रहते हैं।'], notes: ['bulb', 'आपके नोट्स यहाँ दिखेंगे'], archive: ['archive', 'आर्काइव खाली है'], trash: ['del', 'ट्रैश खाली है'], label: ['label', 'कोई नोट नहीं'], cat: ['bulb', 'कोई नोट नहीं'] }[S.view] || ['search', ''];
    html += `<div class="empty">${ico(S.q ? 'search' : msg[0])}<p>${S.q ? 'कुछ नहीं मिला' : msg[1]}</p></div>`;
  } else if (!S.q && S.view !== 'trash' && list.some(n => n.pinned)) {
    const pin = list.filter(n => n.pinned), rest = list.filter(n => !n.pinned);
    html += `<p class="sec-h">पिन किए गए</p><div class="${cls}">${pin.map(cardHTML).join('')}</div>`;
    if (rest.length) html += `<p class="sec-h">अन्य</p><div class="${cls}">${rest.map(cardHTML).join('')}</div>`;
  } else html += `<div class="${cls}">${list.map(cardHTML).join('')}</div>`;
  $('#main').innerHTML = html;
}
$('#main').addEventListener('click', async e => {
  const cp = e.target.closest('[data-copy]');
  if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); toast('कॉपी हो गया'); } catch {} return; }
  if (e.target.closest('a')) return;
  const ct = e.target.closest('.contact'); if (ct) return openNote(S.notes.get(ct.dataset.note));
  const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go);
  const c = e.target.closest('.card'); if (c) openNote(S.notes.get(c.dataset.id));
});
$('#main').addEventListener('keydown', e => { if (e.key === 'Enter') { const c = e.target.closest('.card'); if (c) openNote(S.notes.get(c.dataset.id)); } });

/* ---------- settings ---------- */
function renderSettings() {
  const st = ds();
  $('#main').innerHTML = `<div class="set">
  <h2>सेटिंग्स</h2>
  <div class="panel">
    <h3>${ico('cloudOk')}Google Drive</h3>
    ${driveOn() ? `
      <p class="acct"><span class="${st.email ? 'nt' : ''}">${esc(st.email || 'Google खाता जुड़ा है')}</span><br><small>आखिरी सिंक: ${ago(st.lastSync)}</small></p>
      <div class="acts"><button class="btn primary" data-act="dSync">अभी सिंक करें</button><button class="btn" data-act="dPw">बैकअप पासवर्ड बदलें</button><button class="btn danger" data-act="dOff">हटाएँ</button></div>`
    : `<p>नोट्स एन्क्रिप्ट होकर आपकी Drive में रहेंगे और जिस फ़ोन में यही खाता जोड़ेंगे, वहाँ सिंक हो जाएँगे।</p>
      <div class="acts"><button class="btn primary" data-act="dOn">Google खाता जोड़ें</button></div>`}
  </div>
  <div class="panel">
    <h3>${ico('vault')}लॉकर</h3>
    ${lockerSet() ? `<div class="acts"><button class="btn" data-act="lkPin">लॉकर PIN बदलें</button>${lockerOpen() ? '<button class="btn" data-act="lkClose">अभी बंद करें</button>' : ''}</div>`
    : `<p>पासवर्ड, ID कार्ड और गोपनीय PDF अलग PIN वाले लॉकर में रखें।</p><div class="acts"><button class="btn" data-act="lkOn">लॉकर PIN बनाएँ</button></div>`}
  </div>
  <div class="panel">
    <h3>${ico('lock')}ऐप लॉक</h3>
    ${locked() ? `
      <div class="row2"><label>अपने-आप लॉक</label><select id="lockMin">${[[1, '1 मिनट'], [5, '5 मिनट'], [15, '15 मिनट'], [30, '30 मिनट'], [60, '1 घंटा'], [0, 'कभी नहीं']].map(([v, t]) => `<option value="${v}"${S.settings.lockMin === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="acts" style="margin-top:12px"><button class="btn" data-act="pwChange">पासवर्ड बदलें</button><button class="btn danger" data-act="pwOff">लॉक हटाएँ</button></div>`
    : `<div class="acts"><button class="btn" data-act="pwOn">पासवर्ड लगाएँ</button></div>`}
  </div>
  <div class="panel">
    <h3>${ico('moon')}भाषा व रंग</h3>
    <div class="row2"><label>भाषा</label><select id="lang"><option value="hi"${I18N.lang === 'hi' ? ' selected' : ''}>हिंदी</option><option value="en"${I18N.lang === 'en' ? ' selected' : ''}>English</option></select></div>
    <div class="row2" style="margin-top:10px"><label>थीम</label><select id="theme">${[['auto', 'फ़ोन के अनुसार'], ['light', 'लाइट'], ['dark', 'डार्क']].map(([v, t]) => `<option value="${v}"${pref.theme === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
  </div>
  <p class="hint foot">SSIRO Notes ${APP_VER} · <a href="privacy.html" target="_blank" rel="noopener">गोपनीयता नीति</a></p>
  </div>`;
  if ($('#lockMin')) $('#lockMin').onchange = async e => { S.settings.lockMin = +e.target.value; await saveSettings(); };
  $('#theme').onchange = e => { pref.theme = e.target.value; updThemeBtn(); };
  $('#lang').onchange = e => I18N.set(e.target.value);
}
$('#main').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  ({ dOn: driveConnect, dSync: () => driveSync({ interactive: true, quiet: false }), dPw: driveChangePassword, dOff: driveDisconnect, pwOn: enablePassword, pwChange: changePassword, pwOff: disablePassword, lkOn: () => setupLocker().then(render), lkPin: changeLockerPin, lkClose: () => { closeLocker(); render(); } })[b.dataset.act]?.();
});

/* ---------- editor ---------- */
let E = null;
const saveSoon = debounce(() => saveEditor(), 600);
function blankNote(type) { return { id: uid(), title: '', body: '', type: type || 'text', items: type === 'list' ? [{ t: '', done: false }] : [], color: '', labels: S.view === 'label' ? [S.label] : [], cat: S.view === 'cat' && S.cat !== 'id' ? S.cat : undefined, locked: S.view === 'locker' && lockerOpen() ? true : undefined, pinned: false, archived: false, trashedAt: 0, images: [], files: [], created: Date.now(), updated: 0 }; }
const isEmpty = n => !n.title.trim() && !(n.body || '').trim() && !(n.items || []).some(i => i.t.trim()) && !(n.images || []).length && !(n.files || []).length && !Object.values(n.idc?.f || {}).some(v => String(v).trim());

async function openNote(n) {
  if (!n) return;
  if (n.locked) {
    if (!(await openLocker())) return;
    try { n = await unsealNote(n); } catch { return toast('यह नोट खुल नहीं सका'); }
  }
  openEditor(n);
}
function openEditor(note, isNew) {
  if (!note) return;
  E = { n: structuredClone(note), isNew: !!isNew, dirty: false };
  const n = E.n;
  $('#editor').dataset.c = n.color || '';
  $('#edTitle').value = n.title || '';
  $('#edText').value = n.body || '';
  renderEdMode(); renderImages(); renderLabels(); renderColors(); renderEdBar(); renderCat(); renderFiles(); renderIdForm(); renderLinkBox(); maybeSafeView(); hReset(); $('#moreMenu').classList.add('hidden');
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
  const closedId = E.n.id, wasLocked = E.n.locked;
  setSafeView(false); hRecordSoon.cancel();
  E = null; $('#editorWrap').classList.add('hidden'); document.body.style.overflow = '';
  if (!wasLocked) setTimeout(() => suggestLocker(closedId), 300);
  if (!fromPop && history.state?.ed) history.back();
  render();
}
addEventListener('popstate', () => { if (E) { if (!history.state?.ed) closeEditor(true); } else if (document.body.classList.contains('drawer-open')) document.body.classList.remove('drawer-open'); });

function saveEditor() {
  if (!E || !E.dirty || !S.key) return;
  const n = E.n;
  if (E.isNew && isEmpty(n)) return;
  if (n.type === 'list') n.items = n.items.filter((it, i, a) => it.t.trim() || i === a.length - 1 || false);
  E.isNew = false; E.dirty = false;
  if (n.locked) { L.at = Date.now(); sealNote(structuredClone(n)).then(sn => saveNote(sn)); }
  else saveNote(structuredClone(n));
  $('#edTime').textContent = 'बदला गया: ' + fmt(Date.now());
  renderCat();
}
/* smart folder of the open note: automatic, or chosen by the user */
function renderCat() {
  if (!E) return;
  const auto = ORG.analyze(E.n).cat;
  const sel = $('#edCat');
  sel.innerHTML = `<option value="">${esc(ORG.CAT[auto].name)} (ऑटो)</option>` + ORG.CATS.filter(c => c.id !== auto).map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  sel.value = E.n.cat && E.n.cat !== auto ? E.n.cat : '';
}
$('#edCat').onchange = e => { if (!E) return; E.n.cat = e.target.value || undefined; touch(); };
const touch = () => { if (!E) return; E.dirty = true; saveSoon(); if (!H.applying) hRecordSoon(); };

/* ---------- undo / redo (title, text, checklist, photos, labels) ---------- */
const H = { stack: [], idx: 0, applying: false, kind: '' };
const H_MAX = 300;
function hSnap() {
  const n = E.n;
  return { title: n.title || '', body: n.body || '', type: n.type, items: structuredClone(n.items || []), images: [...(n.images || [])], labels: [...(n.labels || [])], color: n.color || '' };
}
const hKey = s => JSON.stringify([s.title, s.body, s.type, s.items, s.labels, s.color, s.images.map(x => x.length + x.slice(-24))]);
function hReset() { H.stack = E ? [hSnap()] : []; H.idx = 0; H.kind = ''; hRecordSoon.cancel(); hBtns(); }
function hRecord() {
  if (!E || H.applying) return;
  const s = hSnap(); if (hKey(s) === hKey(H.stack[H.idx])) return;
  H.stack.splice(H.idx + 1); H.stack.push(s);
  if (H.stack.length > H_MAX) H.stack.shift();
  H.idx = H.stack.length - 1; hBtns();
}
const hRecordSoon = debounce(hRecord, 700);
function hFlush() { hRecordSoon.cancel(); hRecord(); }
function hBtns() { $('#edUndo').disabled = !(H.idx > 0); $('#edRedo').disabled = !(H.idx < H.stack.length - 1); }
function hApply(s) {
  H.applying = true;
  Object.assign(E.n, { title: s.title, body: s.body, type: s.type, items: structuredClone(s.items), images: [...s.images], labels: [...s.labels], color: s.color });
  $('#edTitle').value = s.title; $('#edText').value = s.body; $('#editor').dataset.c = s.color;
  renderEdMode(); renderImages(); renderLabels(); renderColors(); renderEdBar(); autoGrow($('#edText'));
  if (E.safe) { if (typeof hasSecrets === 'function' && hasSecrets(s.body)) renderSafeView(); else setSafeView(false); }
  E.dirty = true; saveSoon(); H.applying = false; H.kind = ''; hBtns();
}
function hUndo() { if (!E) return; hFlush(); if (H.idx > 0) { H.idx--; hApply(H.stack[H.idx]); } }
function hRedo() { if (!E) return; hFlush(); if (H.idx < H.stack.length - 1) { H.idx++; hApply(H.stack[H.idx]); } }
$('#edUndo').onclick = hUndo; $('#edRedo').onclick = hRedo;
/* keep the moment just before a deletion (or before typing after one) as its own step */
$('#editor').addEventListener('beforeinput', e => {
  if (!E || H.applying) return;
  if (e.inputType === 'historyUndo') { e.preventDefault(); return hUndo(); }
  if (e.inputType === 'historyRedo') { e.preventDefault(); return hRedo(); }
  const k = e.inputType.startsWith('delete') ? 'del' : 'ins';
  if (k !== H.kind) hFlush();
  if (e.inputType === 'insertFromPaste' || e.inputType === 'deleteByCut') hFlush();
  H.kind = k;
}, true);
$('#editor').addEventListener('input', e => { if (e.inputType === 'insertFromPaste' || e.inputType === 'deleteByCut' || e.inputType === 'deleteContentBackward' && e.target.value === '') setTimeout(hFlush, 0); }, true);
/* buttons that change the note (tick, remove item, photo, label…) are a step each */
$('#editor').addEventListener('click', e => { if (E && !e.target.closest('#edUndo,#edRedo')) setTimeout(hFlush, 0); }, true);
addEventListener('keydown', e => {
  if (!E || !(e.ctrlKey || e.metaKey) || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'z' && !e.shiftKey) { e.preventDefault(); hUndo(); }
  else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); hRedo(); }
}, true);
function autoGrow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }

$('#edTitle').oninput = e => { E.n.title = e.target.value; touch(); };
$('#edText').oninput = e => { E.n.body = e.target.value; autoGrow(e.target); touch(); if (E.n.type !== 'link') linkBoxSoon(); };
const linkBoxSoon = debounce(() => { if (E) renderLinkBox(); }, 1200);

function renderEdMode() {
  const list = E.n.type === 'list', id = E.n.type === 'id';
  $('#edText').placeholder = E.n.type === 'link' ? 'यह लिंक क्यों सेव किया? (अपना नोट)' : 'नोट लिखें…';
  $('#edText').classList.toggle('hidden', list || id); $('#edList').classList.toggle('hidden', !list);
  $('#editor').classList.toggle('is-id', id);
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
  $('#edLabels').innerHTML = L.map((l, i) => `<span class="chip nt">${esc(l)}<button data-rml="${i}" aria-label="लेबल हटाएँ">${ico('close')}</button></span>`).join('') +
    `<input id="labelIn" list="labelList" placeholder="+ लेबल" maxlength="40" class="${E.showLabel || L.length ? '' : 'hidden'}"><datalist id="labelList" class="nt">${allLabels().filter(l => !L.includes(l)).map(l => `<option value="${esc(l)}">`).join('')}</datalist>`;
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
  seti($('#edBack'), 'back', 'बंद करें'); seti($('#edUndo'), 'undo', 'वापस लाएँ (Undo)'); seti($('#edRedo'), 'redo', 'फिर से करें (Redo)');
  seti($('#edPin'), 'pin', n.pinned ? 'अनपिन करें' : 'पिन करें'); $('#edPin').classList.toggle('on', !!n.pinned);
  seti($('#edArchive'), n.archived ? 'unarchive' : 'archive', n.archived ? 'आर्काइव से निकालें' : 'आर्काइव करें');
  seti($('#edColor'), 'palette', 'रंग'); seti($('#edImage'), 'image', 'फ़ोटो जोड़ें');
  seti($('#edCheck'), n.type === 'list' ? 'rows' : 'check', n.type === 'list' ? 'साधारण नोट बनाएँ' : 'चेकलिस्ट बनाएँ');
  seti($('#edLabel'), 'label', 'लेबल'); seti($('#edCopy'), 'copy', 'टेक्स्ट कॉपी करें');
  seti($('#edRestore'), 'restore', 'वापस लाएँ'); seti($('#edDelete'), tr ? 'delForever' : 'del', tr ? 'हमेशा के लिए हटाएँ' : 'ट्रैश में डालें');
  seti($('#edLock'), n.locked ? 'lock' : 'unlock', n.locked ? 'लॉकर में है — निकालें' : 'लॉकर में रखें'); $('#edLock').classList.toggle('on', !!n.locked);
  ['edPin', 'edArchive', 'edColor', 'edImage', 'edAttach', 'edMic', 'edLock', 'edMore'].forEach(id => $('#' + id).classList.toggle('hidden', tr));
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
const isDark = () => document.documentElement.dataset.theme === 'dark';
function updThemeBtn() { seti($('#themeBtn'), isDark() ? 'sun' : 'moon', isDark() ? 'लाइट मोड' : 'डार्क मोड'); }
$('#themeBtn').onclick = () => { pref.theme = isDark() ? 'light' : 'dark'; updThemeBtn(); if (S.view === 'settings') render(); };
updThemeBtn();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', updThemeBtn);
$('#layoutBtn').onclick = () => { pref.layout = pref.layout === 'grid' ? 'list' : 'grid'; render(); };
$('#syncBtn').onclick = () => driveSync({ interactive: true, quiet: false });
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


