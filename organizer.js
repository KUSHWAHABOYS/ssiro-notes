'use strict';
/* SSIRO Notes — on-device auto organizer.
   No AI, no network: rules + patterns (Hindi + English) decide each note's smart folder,
   pull out phone numbers / emails into a contact book, and flag confidential notes. */
(function (root) {
  const CATS = [
    { id: 'id', name: 'पहचान पत्र', icon: 'badge' },
    { id: 'secret', name: 'पासवर्ड व गोपनीय', icon: 'key' },
    { id: 'contact', name: 'संपर्क', icon: 'person' },
    { id: 'money', name: 'बिल व पैसा', icon: 'money' },
    { id: 'event', name: 'तारीख व मीटिंग', icon: 'event' },
    { id: 'task', name: 'काम व लिस्ट', icon: 'check' },
    { id: 'link', name: 'लिंक', icon: 'link' },
    { id: 'article', name: 'लेख', icon: 'article' },
    { id: 'note', name: 'अन्य नोट्स', icon: 'bulb' },
  ];
  const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));

  const DEV = '०१२३४५६७८९';
  const toLatinDigits = s => s.replace(/[०-९]/g, d => String(DEV.indexOf(d)));

  // ---- patterns ----
  const RX = {
    email: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g,
    url: /\b(?:https?:\/\/|www\.)[^\s<>"']+/gi,
    // Indian mobile (+91 / 0 optional), spaces or dashes allowed: 98765 43210, +91-98765-43210
    phoneIn: /(?<![\d+])(?:\+?91[\s-]?|0)?[6-9]\d(?:[\s-]?\d){8}(?!\d)/g,
    // international / landline with explicit + or STD code like 0522-1234567
    phoneIntl: /(?<![\d])\+\d{1,3}[\s-]?\d(?:[\s-]?\d){6,12}(?!\d)/g,
    landline: /(?<!\d)0\d{2,4}[\s-]\d{6,8}(?!\d)/g,
    pan: /\b[A-Z]{5}\d{4}[A-Z]\b/,
    ifsc: /\b[A-Z]{4}0[A-Z0-9]{6}\b/,
    card: /(?<!\d)\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/,
    aadhaar: /(?<!\d)[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/,
    amount: /(?:₹|\brs\.?|\binr\b|रु\.?|रुपये|रुपए|rupees?)\s*\d[\d,]*(?:\.\d+)?|\d[\d,]*(?:\.\d+)?\s*(?:₹|\/-|\brs\b|rupees?|रुपये|रुपए|रु(?![\u0900-\u097F]))/gi,
    date: /(?<!\d)(?:\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?)(?!\d)|\b\d{1,2}\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\b|(?:जनवरी|फरवरी|फ़रवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर)/gi,
    time: /\b\d{1,2}[:.]\d{2}\s*(?:am|pm)?\b|\b\d{1,2}\s*(?:am|pm)\b|बजे/gi,
    bullet: /^\s*(?:[-*•✓✔☐]|\[\s?[xX ]?\]|\d{1,2}[.)])\s+\S/,
  };
  const KW = {
    secret: /(password|passwd|\bpwd\b|\bpass\s*[:=-]|passcode|\bpin\b|mpin|upi\s*pin|\botp\b|\bcvv\b|\blogin\b|user\s*id|username|\bid\s*[:=-]|पासवर्ड|पिन(?![\u0900-\u097F])|गोपनीय|गुप्त|secret|confidential|private\s*key|account\s*(?:no|number)|a\/c\s*no|खाता\s*(?:संख्या|नंबर|नं)|\bifsc\b|aadhaa?r|आधार|\bpan\s*(?:card|no|number)?\b|पैन\s*कार्ड|wifi|wi-fi|वाईफाई)/i,
    contact: /(mobile|\bmob\b|phone|\bph\b|contact|whats\s*app|\bcall\b|\bno\.?\s*[:=-]|नंबर|नम्बर|मोबाइल|फोन|फ़ोन|संपर्क|कॉल|व्हाट्सएप|भाई|भैया|जी(?![\u0900-\u097F])|सर(?![\u0900-\u097F])|मैडम|sir\b|ji\b|bhai)/i,
    money: /(\bbill\b|invoice|receipt|\bpaid\b|payment|\bdue\b|\bemi\b|\bgst\b|recharge|salary|\bfees?\b|\bloan\b|udhar|hisab|kharch|बिल|भुगतान|बकाया|किस्त|उधार|हिसाब|खर्च|वेतन|फीस|कर्ज|रसीद|जमा|बैलेंस|balance|transaction|txn|upi)/i,
    event: /(meeting|appointment|birthday|anniversary|\bexam\b|deadline|interview|\bevent\b|reminder|मीटिंग|जन्मदिन|सालगिरह|शादी|परीक्षा|तारीख|डेडलाइन|इंटरव्यू|कार्यक्रम|याद\s*दिला|कल(?![\u0900-\u097F])|परसों|सोमवार|मंगलवार|बुधवार|गुरुवार|शुक्रवार|शनिवार|रविवार|monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today)/i,
    task: /(\btodo\b|to\s*do|\btask\b|checklist|shopping|\blist\b|करना\s*है|करने\s*हैं|काम(?![\u0900-\u097F])|खरीदना|खरीदारी|सामान|सूची|लिस्ट)/i,
  };

  function textOf(n) {
    return toLatinDigits([n.title || '', n.body || '', ...(n.items || []).map(i => i.t || '')].join('\n'));
  }
  const digits = s => s.replace(/\D/g, '');
  function normPhone(raw) {
    let d = digits(raw);
    if (raw.trim().startsWith('+') && !d.startsWith('91')) return '+' + d; // foreign number
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    if (d.length === 11 && d.startsWith('0') && /^[6-9]/.test(d[1])) d = d.slice(1); // 0 + mobile
    return d;
  }
  function fmtPhone(p) {
    if (p.startsWith('+')) return p;
    if (/^[6-9]\d{9}$/.test(p)) return '+91 ' + p.slice(0, 5) + ' ' + p.slice(5);
    return p;
  }

  function phonesIn(t) {
    const out = [];
    const seen = new Set();
    for (const rx of [RX.phoneIn, RX.phoneIntl, RX.landline]) {
      rx.lastIndex = 0;
      let m;
      while ((m = rx.exec(t))) {
        const n = normPhone(m[0]);
        if (n.replace('+', '').length < 8 || seen.has(n)) continue;
        // skip numbers that are really card / aadhaar / account fragments
        if (/^\d{12,}$/.test(n)) continue;
        seen.add(n);
        out.push({ raw: m[0], num: n, index: m.index });
      }
    }
    return out;
  }

  /** Analyse one note → { cat, phones, emails, urls, secret } */
  function analyze(n) {
    if (n.type === 'id') return { cat: 'id', phones: [], emails: [], urls: [], secret: true };
    if (n.type === 'link') return { cat: 'link', phones: [], emails: [], urls: [n.link?.url].filter(Boolean), secret: false };
    const t = textOf(n);
    const lower = t.toLowerCase();
    const urls = t.match(RX.url) || [];
    const emails = t.match(RX.email) || [];
    const phones = phonesIn(t);
    const amounts = t.match(RX.amount) || [];
    const dates = t.match(RX.date) || [];
    const times = t.match(RX.time) || [];
    const lines = t.split('\n').map(s => s.trim()).filter(Boolean);
    const len = t.replace(/\s+/g, ' ').trim().length;
    const withoutLinks = t.replace(RX.url, '').replace(/\s+/g, ' ').trim();

    const sc = { secret: 0, contact: 0, money: 0, event: 0, task: 0, link: 0, article: 0 };

    // confidential: keywords or ID-like patterns (PAN, IFSC, card, Aadhaar)
    if (KW.secret.test(lower)) sc.secret += 6;
    if (RX.pan.test(t) || RX.ifsc.test(t)) sc.secret += 6;
    if (RX.card.test(t)) sc.secret += 6;
    if (/(?<![A-Za-z0-9])(sk-[A-Za-z0-9_\-]{16,}|AIza[0-9A-Za-z_\-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_|xox[abprs]-|AKIA[0-9A-Z]{16})/.test(t) || /(api[\s_-]*key|apikey|access[\s_-]*key|secret[\s_-]*key|token|bearer)\s*[:=]/i.test(t)) sc.secret += 6;
    if (RX.aadhaar.test(t) && /aadhaa?r|आधार|uid/i.test(t)) sc.secret += 6;
    if (emails.length && /(pass|पासवर्ड|pwd|pin)/i.test(lower)) sc.secret += 4;

    sc.contact += Math.min(phones.length, 4) * 4 + Math.min(emails.length, 3) * 2;
    if (phones.length || emails.length) {
      if (KW.contact.test(t)) sc.contact += 2;
      if (len < 260) sc.contact += 2;
    }

    sc.money += Math.min(amounts.length, 4) * 3;
    if (KW.money.test(lower)) sc.money += 4;

    sc.event += Math.min(dates.length, 3) * 2 + Math.min(times.length, 2) * 2;
    if (KW.event.test(lower)) sc.event += 3;

    if (n.type === 'list') sc.task += 8;
    sc.task += Math.min(lines.filter(l => RX.bullet.test(l)).length, 4) * 1.5;
    if (KW.task.test(lower)) sc.task += 3;

    if (urls.length && withoutLinks.length < 120) sc.link += 6 + urls.length;
    else if (urls.length) sc.link += 2;

    const avgLine = lines.length ? len / lines.length : 0;
    if (len > 500 && avgLine > 50) sc.article += 7;
    else if (len > 900) sc.article += 6;

    let cat = 'note';
    if (sc.secret >= 6) cat = 'secret'; // privacy first: anything confidential goes to the safe folder
    else {
      let best = 0;
      for (const id of ['contact', 'money', 'event', 'task', 'link', 'article']) {
        if (sc[id] > best) { best = sc[id]; cat = id; }
      }
      if (best < 4) cat = 'note';
    }
    return { cat, phones, emails, urls, secret: cat === 'secret' };
  }

  // ---- contact book ----
  const NAME_JUNK = /(mobile|mob|phone|ph|contact|whats\s*app|call|number|no|नंबर|नम्बर|मोबाइल|फोन|फ़ोन|संपर्क|का|की|के|wala|वाला|वाले|\+91)\b\.?/gi;
  function cleanName(s) {
    return toLatinDigits(s)
      .replace(RX.email, ' ')
      .replace(RX.url, ' ')
      .replace(/[\d+()]/g, ' ')
      .replace(NAME_JUNK, ' ')
      .replace(/[-–—:=|,;.*#@_/\\]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40);
  }

  /** Build a de-duplicated contact list from all notes (skips confidential notes). */
  function contacts(notes) {
    const map = new Map();
    for (const n of notes) {
      if (n.deleted || n.trashedAt || n.locked || n.type === 'id') continue;
      const a = analyze(n);
      if (a.secret) continue;
      const t = textOf(n);
      const lines = t.split('\n');
      const lineOf = idx => {
        let pos = 0;
        for (let i = 0; i < lines.length; i++) {
          if (idx < pos + lines[i].length + 1) return i;
          pos += lines[i].length + 1;
        }
        return lines.length - 1;
      };
      const lineStart = i => lines.slice(0, i).reduce((s, l) => s + l.length + 1, 0);
      for (const p of a.phones) {
        const li = lineOf(p.index);
        // name = words right before this number on its line (after any earlier number), else words after it
        const ls = lineStart(li);
        const line = lines[li] || '';
        const at = p.index - ls;
        const prevNums = a.phones.filter(q => q !== p && q.index >= ls && q.index < p.index);
        const from = prevNums.length ? prevNums[prevNums.length - 1].index - ls + prevNums[prevNums.length - 1].raw.length : 0;
        let name = cleanName(line.slice(from, at));
        if (name.length < 2) {
          const nextNum = a.phones.find(q => q.index > p.index && q.index < ls + line.length);
          name = cleanName(line.slice(at + p.raw.length, nextNum ? nextNum.index - ls : line.length));
        }
        if (name.length < 2 && li > 0) name = cleanName(lines[li - 1] || '');
        if (name.length < 2) name = cleanName(n.title || '');
        const key = p.num;
        const prev = map.get(key);
        if (prev) {
          if ((!prev.name || prev.name.length < 2) && name.length >= 2) prev.name = name;
          if (!prev.notes.includes(n.id)) prev.notes.push(n.id);
        } else {
          map.set(key, { key, name, phone: p.num, display: fmtPhone(p.num), email: '', notes: [n.id], updated: n.updated || 0 });
        }
      }
      for (const e of a.emails) {
        const li = lineOf(t.indexOf(e));
        // attach to a phone contact from the same note if there is one, else own entry
        const sameNote = [...map.values()].find(c => c.notes.includes(n.id) && !c.email);
        if (sameNote) { sameNote.email = e; continue; }
        const key = e.toLowerCase();
        if (map.has(key)) continue;
        let name = cleanName(lines[li] || '') || cleanName(n.title || '') || e.split('@')[0];
        map.set(key, { key, name, phone: '', display: '', email: e, notes: [n.id], updated: n.updated || 0 });
      }
    }
    return [...map.values()].sort((x, y) => (x.name || '~').localeCompare(y.name || '~', 'hi'));
  }

  root.Organizer = { CATS, CAT, analyze, contacts, fmtPhone };
  if (typeof module !== 'undefined') module.exports = root.Organizer;
})(typeof window !== 'undefined' ? window : globalThis);
