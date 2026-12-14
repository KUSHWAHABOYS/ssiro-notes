'use strict';
/* SSIRO Notes — Hindi / English.
   The app is written in Hindi; in English mode every Hindi UI text that reaches the screen
   (text, placeholder, title, aria-label) is swapped here. User content (marked .nt, inputs) is never touched. */
(function () {
  const KEY = 'ssn-lang';
  // first start: Hindi for Hindi phones or anyone in India, English elsewhere (changeable in Settings)
  const inIndia = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Calcutta' || Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Kolkata'; } catch { return false; } })();
  let lang = localStorage.getItem(KEY) || ((navigator.languages || [navigator.language]).some(l => String(l).toLowerCase().startsWith('hi')) || inIndia ? 'hi' : 'en');

  const EN = {
    '(ऑटो)': '(auto)', '+ लेबल': '+ Label', '1 घंटा': '1 hour', '1 मिनट': '1 minute', '15 मिनट': '15 minutes', '30 मिनट': '30 minutes', '5 मिनट': '5 minutes',
    'ATM / क्रेडिट कार्ड': 'ATM / Credit card',
    'Drive का डेटा इसी पासवर्ड से ताले में रहेगा। दूसरे फ़ोन में यही Google खाता जोड़ते समय यही पासवर्ड लगेगा। कम से कम 6 अक्षर।': 'Your Drive data is locked with this password. You will need it when you add the same Google account on another phone. At least 6 characters.',
    'Drive की फ़ाइल पहचान में नहीं आई': 'Drive file not recognised', 'Drive बैकअप का रिकवरी कोड': 'Drive backup recovery code', 'Drive में सुरक्षित': 'Safe in Drive', 'Drive से ला रहे हैं…': 'Fetching from Drive…',
    'EPIC नंबर': 'EPIC number', 'Google Drive अभी उपलब्ध नहीं है': 'Google Drive is not available yet', 'Google Drive हटाएँ?': 'Remove Google Drive?', 'Google खाता जुड़ा है': 'Google account connected', 'Google खाता जोड़ें': 'Connect Google account',
    'Google खाते से दोबारा जुड़ें': 'Reconnect your Google account', 'Google खाते से नहीं जुड़ सका': 'Could not connect Google account', 'Google से जुड़ नहीं सका — इंटरनेट जाँचें': 'Could not reach Google — check internet', 'Google से जोड़ने के लिए दबाएँ': 'Tap to reconnect Google',
    'PAN कार्ड': 'PAN card', 'PAN नंबर': 'PAN number', 'PDF बन गई': 'PDF created', 'PDF बनाएँ': 'Make PDF', 'PIN गलत है': 'Wrong PIN', 'PIN भूल जाएँ तो इसी कोड से लॉकर खुलेगा।': 'If you forget the PIN, this code opens the locker.',
    'अधूरा करें': 'Mark not done', 'अनपिन करें': 'Unpin', 'अन्य': 'Others', 'अन्य ID': 'Other ID', 'अन्य नोट्स': 'Other notes', 'अपने-आप लॉक': 'Auto-lock', 'अभी': 'just now', 'अभी बंद करें': 'Close now', 'अभी सिंक करें': 'Sync now', 'आगे': 'Next',
    'आगे-पीछे की फ़ोटो नीचे': 'Add front & back photos with', 'से जोड़ें': 'below', 'आधार कार्ड': 'Aadhaar card', 'आधार नंबर': 'Aadhaar number', 'आपका रिकवरी कोड': 'Your recovery code', 'आपके नोट्स यहाँ दिखेंगे': 'Your notes will appear here',
    'आर्काइव': 'Archive', 'आर्काइव करें': 'Archive', 'आर्काइव किया': 'Archived', 'आर्काइव खाली है': 'Archive is empty', 'आर्काइव से निकाला': 'Unarchived', 'आर्काइव से निकालें': 'Unarchive', 'आवाज़ रिकॉर्ड करें': 'Record voice',
    'इस Google खाते में पहले से बैकअप है। उसका बैकअप पासवर्ड या रिकवरी कोड डालें।': 'This Google account already has a backup. Enter its backup password or recovery code.',
    'इस डिवाइस पर रिकॉर्डिंग नहीं हो सकती': 'Recording is not supported on this device', 'इस फ़ोन पर सिंक बंद हो जाएगा। Drive में रखा बैकअप वैसा ही रहेगा।': 'Sync stops on this phone. The backup in Drive stays as it is.',
    'ईमेल': 'Email', 'ऐप लॉक': 'App lock', 'ऐप लॉक चालू': 'App lock on', 'ऐप लॉक बंद': 'App lock off', 'ऐप लॉक बंद करें': 'Turn off app lock', 'ऑफ़लाइन': 'Offline', 'और': 'More', 'और पेज': 'More pages', 'और पेज जोड़ें या PDF बना दें।': 'Add more pages or make the PDF.',
    'कंपनी': 'Company', 'कभी नहीं': 'Never', 'कम से कम 4 अंक।': 'At least 4 digits.', 'कम से कम 4 अक्षर या अंक।': 'At least 4 letters or digits.', 'कम से कम 6 अक्षर।': 'At least 6 characters.', 'काम व लिस्ट': 'Tasks & lists', 'कार्ड नंबर': 'Card number', 'कार्ड पर नाम': 'Name on card', 'किसका कार्ड': 'Card type',
    'किसी नोट में नाम के साथ मोबाइल नंबर या ईमेल लिखेंगे तो वह यहाँ अपने-आप आ जाएगा': 'Write a name with a mobile number or email in any note and it shows up here automatically',
    'कुछ नहीं मिला': 'Nothing found', 'कृपया रुकें…': 'Please wait…', 'कैमरा से स्कैन (PDF)': 'Scan with camera (PDF)', 'कॉपी': 'Copy', 'कॉपी नहीं हुआ': 'Could not copy', 'कॉपी नहीं हो सका': 'Could not copy', 'कॉपी हो गया': 'Copied', 'कॉल': 'Call', 'कोई नोट नहीं': 'No notes', 'कौन-सा कार्ड?': 'Which card?',
    'खाता नंबर': 'Account number', 'खाताधारक': 'Account holder', 'खुल रहा है…': 'Opening…', 'खोज साफ़ करें': 'Clear search', 'खोजें': 'Search', 'खोलें': 'Open', 'गोपनीय — खोलने के लिए टैप करें': 'Confidential — tap to open', 'गोपनीयता नीति': 'Privacy policy', 'ग्रिड व्यू': 'Grid view',
    'चेकलिस्ट': 'Checklist', 'चेकलिस्ट बनाएँ': 'Make checklist', 'छोटा करें': 'Zoom out', 'जन्म तिथि': 'Date of birth', 'जारी तिथि': 'Issue date', 'जारी स्थान': 'Place of issue', 'टेक्स्ट कॉपी करें': 'Copy text', 'ट्रैश': 'Trash', 'ट्रैश खाली है': 'Trash is empty', 'ट्रैश में डाला': 'Moved to trash', 'ट्रैश में डालें': 'Move to trash',
    'ठीक है': 'OK', 'डाउनलोड': 'Download', 'डार्क': 'Dark', 'डिफ़ॉल्ट': 'Default', 'ड्राइविंग लाइसेंस': 'Driving licence', 'तारीख व मीटिंग': 'Dates & meetings', 'थीम': 'Theme',
    'दोनों पासवर्ड एक जैसे नहीं हैं': 'Passwords do not match', 'नंबर': 'Number', 'नई चेकलिस्ट': 'New checklist', 'नया नोट': 'New note', 'नया पासवर्ड': 'New password', 'नया पासवर्ड (वैकल्पिक)': 'New password (optional)', 'नया पासवर्ड लग गया': 'New password set', 'नया बैकअप पासवर्ड': 'New backup password', 'नया लॉकर PIN': 'New locker PIN', 'नया वर्शन तैयार है': 'New version ready',
    'नाम': 'Name', 'निकालें': 'Remove', 'नोट': 'Note', 'नोट में PDF, Word, फ़ोटो या कोई भी फ़ाइल जोड़ें — सब यहाँ दिखेंगी': 'Attach PDF, Word, photos or any file to a note — they all show up here', 'नोट लिखें…': 'Write a note…', 'नोट वापस आ गया': 'Note restored',
    'नोट्स एन्क्रिप्ट होकर आपकी Drive में रहेंगे और जिस फ़ोन में यही खाता जोड़ेंगे, वहाँ सिंक हो जाएँगे।': 'Notes are kept encrypted in your own Drive and sync to every phone where you add the same account.',
    'पता': 'Address', 'पहचान पत्र': 'ID cards', 'पहचान पत्र जोड़ें': 'Add ID card', 'पासपोर्ट': 'Passport', 'पासपोर्ट नंबर': 'Passport number', 'पासवर्ड': 'Password', 'पासवर्ड गलत है': 'Wrong password', 'पासवर्ड डालें': 'Enter password', 'पासवर्ड दिखाएँ': 'Show password', 'पासवर्ड दोबारा डालें': 'Enter password again',
    'पासवर्ड बदल गया': 'Password changed', 'पासवर्ड बदलें': 'Change password', 'पासवर्ड भूल गए?': 'Forgot password?', 'पासवर्ड भूल जाएँ तो इसी कोड से ऐप खुलेगा।': 'If you forget the password, this code opens the app.', 'पासवर्ड लगाएँ': 'Set password', 'पासवर्ड व गोपनीय': 'Passwords & private', 'पासवर्ड हटा दिया गया': 'Password removed',
    'पासवर्ड, ID कार्ड और गोपनीय PDF अलग PIN वाले लॉकर में रखें।': 'Keep passwords, ID cards and private PDFs in a locker with its own PIN.', 'पिता का नाम': "Father's name", 'पिन करें': 'Pin', 'पिन': 'Pin', 'पिन किए गए': 'Pinned', 'पूरा करें': 'Mark done',
    'पॉलिसी नंबर': 'Policy number', 'फ़ाइल': 'File', 'फ़ाइल इस डिवाइस पर नहीं है': 'File is not on this device', 'फ़ाइल जोड़ें (PDF, Word, फ़ोटो…)': 'Attach file (PDF, Word, photo…)', 'फ़ाइल नहीं जुड़ी': 'Could not attach file', 'फ़ाइल नहीं मिली': 'File not found', 'फ़ाइलें': 'Files',
    'फ़ोटो जोड़ें': 'Add photo', 'फ़ोटो नहीं जुड़ सकी': 'Could not add photo', 'फ़ोटो नहीं पढ़ी जा सकी': 'Could not read photo', 'फ़ोटो हटाएँ': 'Remove photo', 'फ़ोन के अनुसार': 'Same as phone', 'फ़ोल्डर': 'Folder', 'बंद करें': 'Close', 'बड़ा करें': 'Zoom in',
    'बिना नाम': 'No name', 'बिल व पैसा': 'Bills & money', 'बीमा पॉलिसी': 'Insurance policy', 'बीमा/फिटनेस समाप्ति': 'Insurance/fitness expiry', 'बीमित व्यक्ति': 'Insured person', 'बैंक': 'Bank', 'बैंक खाता': 'Bank account', 'बैकअप पासवर्ड': 'Backup password', 'बैकअप पासवर्ड बदलें': 'Change backup password', 'बैकअप पासवर्ड बनाएँ': 'Create backup password',
    'बैकअप पासवर्ड भूल जाएँ तो नए फ़ोन में यही कोड डालकर डेटा वापस आएगा।': 'If you forget the backup password, enter this code on the new phone to get your data back.',
    'माइक की अनुमति नहीं मिली': 'Microphone permission denied', 'मालिक': 'Owner', 'मेन्यू': 'Menu', 'मौजूदा पासवर्ड या रिकवरी कोड डालें।': 'Enter the current password or recovery code.', 'मौजूदा बैकअप पासवर्ड या रिकवरी कोड डालें।': 'Enter the current backup password or recovery code.', 'मौजूदा लॉकर PIN': 'Current locker PIN',
    'यह नोट खुल नहीं सका': 'This note could not be opened', 'यह नोट फिर से सामान्य नोट्स में दिखेगा।': 'This note will show with your other notes again.', 'यह नोट हमेशा के लिए हट जाएगा। पक्का?': 'This note will be deleted forever. Sure?', 'यह फ़ाइल खुल नहीं पाई': 'This file could not be opened',
    'याद दिलाने वाला कोई शब्द। पासवर्ड खुद न लिखें।': "A word that reminds you. Don't write the password itself.", 'रंग': 'Colour', 'रद्द करें': 'Cancel', 'रिकवरी कोड (XXXX-XXXX-…)': 'Recovery code (XXXX-XXXX-…)', 'रिकवरी कोड गलत है': 'Wrong recovery code', 'रिकवरी कोड से खोलें': 'Open with recovery code',
    'रिकॉर्डिंग': 'Recording', 'रिकॉर्डिंग रोकें': 'Stop recording', 'रीफ़्रेश': 'Refresh', 'लाइट': 'Light', 'लाइसेंस नंबर': 'Licence number', 'लिंक': 'Links', 'लिस्ट व्यू': 'List view', 'लेआउट बदलें': 'Change layout', 'लेख': 'Articles', 'लेबल': 'Labels', 'लेबल हटाएँ': 'Remove label',
    'लॉक करें': 'Lock', 'लॉक हटाएँ': 'Remove lock', 'लॉक है — पासवर्ड डालें': 'Locked — enter password', 'लॉकर': 'Locker', 'लॉकर PIN डालें (या रिकवरी कोड)': 'Enter locker PIN (or recovery code)', 'लॉकर PIN बदल गया': 'Locker PIN changed', 'लॉकर PIN बदलें': 'Change locker PIN', 'लॉकर PIN बनाएँ': 'Create locker PIN',
    'लॉकर का रिकवरी कोड': 'Locker recovery code', 'लॉकर की चीज़ें इसी PIN से खुलेंगी। कम से कम 4 अंक।': 'Locker items open with this PIN. At least 4 digits.', 'लॉकर खोलें': 'Open locker', 'लॉकर में': 'In locker', 'लॉकर में रख दिया': 'Moved to locker', 'लॉकर में रखें': 'Move to locker', 'लॉकर में है — निकालें': 'In locker — remove', 'लॉकर से निकालें?': 'Remove from locker?',
    'वापस': 'Undo', 'वापस लाएँ': 'Restore', 'वाहन RC': 'Vehicle RC', 'वाहन नंबर': 'Vehicle number', 'वोटर ID': 'Voter ID', 'शाखा': 'Branch', 'शीर्षक': 'Title', 'शेयर': 'Share', 'शेयर करें': 'Share', 'संकेत (वैकल्पिक)': 'Hint (optional)', 'संपर्क': 'Contacts', 'सभी नोट्स': 'All notes',
    'समाप्त हो चुका': 'Expired', 'समाप्ति (MM/YY)': 'Expiry (MM/YY)', 'समाप्ति तिथि': 'Expiry date', 'साधारण नोट बनाएँ': 'Make plain note', 'सिंक': 'Sync', 'सिंक नहीं हुआ': 'Sync failed', 'सिंक हो गया': 'Synced', 'सिंक हो रहा है': 'Syncing', 'सूची आइटम': 'List item', 'सेटिंग्स': 'Settings', 'सेव कर लिया': 'I saved it',
    'स्मार्ट फ़ोल्डर': 'Smart folders', 'हटाएँ': 'Remove', 'हमेशा के लिए हटा दिया': 'Deleted forever', 'हमेशा के लिए हटाएँ': 'Delete forever', 'अन्य ': 'Others', 'भाषा': 'Language', 'मोड': 'Mode', 'लाइट मोड': 'Light mode', 'डार्क मोड': 'Dark mode', 'लॉकर ·  खुला': 'Locker · open',
    'नोट खोलकर ⋮ के पास वाले ताले से उसे लॉकर में रखें। पहचान पत्र भी यहाँ सुरक्षित रहते हैं।': 'Open a note and tap the lock next to ⋮ to move it here. ID cards are kept safe here too.',
    'पुरानी .doc फ़ाइल यहाँ नहीं खुलती — Word में .docx में सेव करें, या डाउनलोड करके खोलें': 'Old .doc files cannot open here — save as .docx in Word, or download to open',
    'यह फ़ाइल यहाँ नहीं खुल सकती — डाउनलोड करके खोलें': 'This file cannot open here — download to open',
    'पासवर्ड लगाते समय मिला रिकवरी कोड डालें। फिर नया पासवर्ड रखें — या खाली छोड़ दें तो पासवर्ड हट जाएगा।': 'Enter the recovery code you got when you set the password. Then set a new password, or leave it empty to remove the password.',
    'पासवर्ड भूल जाएँ तो इसी कोड से ऐप खुलेगा। इसकी फ़ोटो लेकर सुरक्षित रखें।': 'If you forget the password, this code opens the app. Take a photo of it and keep it safe.',
    'PIN भूल जाएँ तो इसी कोड से लॉकर खुलेगा। इसकी फ़ोटो लेकर सुरक्षित रखें।': 'If you forget the PIN, this code opens the locker. Take a photo of it and keep it safe.',
    'बैकअप पासवर्ड भूल जाएँ तो नए फ़ोन में यही कोड डालकर डेटा वापस आएगा। इसकी फ़ोटो लेकर सुरक्षित रखें।': 'If you forget the backup password, enter this code on the new phone to get your data back. Take a photo of it and keep it safe.',
    'Sync / बैकअप': 'Sync / backup', 'दिखाएँ': 'Show', 'वापस लाएँ (Undo)': 'Undo', 'फिर से करें (Redo)': 'Redo', 'वापस लाएँ (Ctrl+Z)': 'Undo (Ctrl+Z)', 'फिर से करें (Ctrl+Y)': 'Redo (Ctrl+Y)', 'कम से कम 6 अंक/अक्षर।': 'At least 6 digits/characters.', 'लॉकर की चीज़ें इसी PIN से खुलेंगी। कम से कम 6 अंक/अक्षर।': 'Locker items open with this PIN. At least 6 digits/characters.', 'गोपनीय जानकारी छुपी है': 'Private details are hidden', 'बदलें': 'Edit', 'यह नोट गोपनीय लगता है': 'This note looks private', 'द्वारा': 'by', 'क्यों:': 'Why:', 'यह लिंक क्यों सेव किया? (अपना नोट)': 'Why did you save this link? (your note)', 'प्रीव्यू आ रहा है…': 'Loading preview…', 'लिंक कॉपी करें': 'Copy link', 'प्रीव्यू दोबारा लाएँ': 'Reload preview', 'लिंक बदलें': 'Change link', 'लिंक सेव करें': 'Save link', 'लिंक चिपकाएँ (paste करें)': 'Paste the link', 'सेव करें': 'Save', 'सही लिंक डालें': 'Enter a valid link', 'आवाज़': 'Voice', 'स्कैन': 'Scan', 'भाषा व रंग': 'Language & look', 'संकेत': 'Hint', 'लॉकर ': 'Locker',
  };
  const PATTERNS = [
    [/^(\d+) नतीजे$/, '$1 results'], [/^(\d+) पूरे( हुए)?$/, '$1 done'], [/^(\d+) मिनट पहले$/, '$1 min ago'], [/^(\d+) घंटे पहले$/, '$1 h ago'], [/^(\d+) दिन पहले$/, '$1 days ago'],
    [/^(\d+) दिन बाद अपने-आप हट जाते हैं$/, 'Deleted automatically after $1 days'], [/^(\d+) दिन में समाप्त$/, 'Expires in $1 days'], [/^(\d+) पेज स्कैन हुए$/, '$1 pages scanned'],
    [/^(\d+) नोट्स सिंक हुए$/, '$1 notes synced'], [/^कम से कम (\d+) अक्षर$/, 'At least $1 characters'], [/^बहुत बार गलत — (\d+) सेकंड रुकें$/, 'Too many wrong tries — wait $1 s'], [/^Drive त्रुटि (\d+)$/, 'Drive error $1'],
    [/^रंग (.+)$/, m => 'Colour ' + (m[1] === 'डिफ़ॉल्ट' ? 'default' : m[1])],
    [/^लॉकर\s*·\s*खुला$/, 'Locker · open'], [/^लॉकर\s*$/, 'Locker'],
    [/^आखिरी सिंक: (.+)$/, m => 'Last sync: ' + tr(m[1])], [/^बदला गया: (.+)$/, m => 'Edited: ' + m[1]], [/^संकेत: (.+)$/, m => 'Hint: ' + m[1]],
    [/^(.+) \(ऑटो\)$/, m => tr(m[1]) + ' (auto)'], [/^(.+) बहुत बड़ी है \(100 MB तक\)$/, m => m[1] + ' is too large (max 100 MB)'], [/^ऐप शुरू नहीं हो सका: (.*)$/, m => 'App could not start: ' + m[1]],
  ];
  function tr(s) {
    if (lang === 'hi' || !s || !/[ऀ-ॿ]/.test(s)) return s;
    const k = s.trim();
    if (EN[k] != null) return s.replace(k, EN[k]);
    for (const [rx, rep] of PATTERNS) {
      const m = rx.exec(k);
      if (m) return s.replace(k, typeof rep === 'function' ? rep(m) : k.replace(rx, rep));
    }
    return s;
  }
  const SKIP = ['TEXTAREA', 'INPUT', 'SCRIPT', 'STYLE'];
  const userContent = el => el && el.closest && el.closest('.nt');
  function translateNode(node) {
    if (lang === 'hi') return;
    if (node.nodeType === 3) {
      const p = node.parentElement;
      if (!p || SKIP.includes(p.tagName) || userContent(p)) return;
      const v = tr(node.nodeValue);
      if (v !== node.nodeValue) node.nodeValue = v;
      return;
    }
    if (node.nodeType !== 1 || node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;
    if (userContent(node)) return;
    for (const a of ['placeholder', 'title', 'aria-label']) {
      const v = node.getAttribute(a);
      if (v && /[\u0900-\u097F]/.test(v)) { const t = tr(v); if (t !== v) node.setAttribute(a, t); }
    }
    if (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA') return;
    for (const c of node.childNodes) translateNode(c);
  }
  let obs = null;
  function start() {
    document.documentElement.lang = lang;
    if (lang === 'hi') return;
    translateNode(document.body);
    obs = new MutationObserver(list => {
      for (const m of list) {
        if (m.type === 'characterData') translateNode(m.target);
        else if (m.type === 'attributes') translateNode(m.target);
        else m.addedNodes.forEach(translateNode);
      }
    });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
  }
  window.I18N = {
    get lang() { return lang; },
    set(l) { localStorage.setItem(KEY, l); location.reload(); },
    t: tr,
    locale: () => (lang === 'hi' ? 'hi-IN' : 'en-IN'),
  };
  window.t = tr;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
