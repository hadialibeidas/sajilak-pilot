/* SAJILAK pilot layer — loads before app.js.
   1. Optional app PIN: when set, the app's saved state is encrypted on this phone (AES-GCM, key from the PIN with PBKDF2).
      app.js keeps using localStorage as before; a small shim encrypts/decrypts the 'sajilak.v1' key transparently.
   2. "My own data" mode: swaps the fictional demo collections for the person's own (empty at first) records.
   3. File store: uploaded documents and photos are kept in IndexedDB (encrypted too when a PIN is set).
   4. Registers the service worker so the app can be installed on the home screen and work offline.
   Nothing here sends data anywhere. */
(() => {
  'use strict';
  /* Older iPhones (iOS < 17.5) don't understand CSS light-dark(): give them the pre-built stylesheet with fallbacks */
  try { if (!(window.CSS && CSS.supports('color', 'light-dark(#000, #fff)'))) { const l = document.querySelector('link[href="app.css"]'); if (l) l.href = 'app.compat.css'; } } catch {}
  const KEY = 'sajilak.v1', ENC = 'sajilak.v1.enc', UI = 'sajilak.ui', FAILS = 'sajilak.lock.fails';
  const ITER = 310000;
  const SP = Storage.prototype, rawGet = SP.getItem, rawSet = SP.setItem, rawDel = SP.removeItem, rawClear = SP.clear;
  const ls = window.localStorage;
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const te = new TextEncoder(), td = new TextDecoder();
  const hasCrypto = !!(window.crypto && crypto.subtle);

  let aesKey = null, salt = null, cache = null, writing = Promise.resolve();

  const deriveKey = async (pin, saltBytes) => {
    const base = await crypto.subtle.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: saltBytes, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  };
  const encBytes = async bytes => { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, bytes); return { iv, ct }; };
  const decBytes = async (iv, ct, key = aesKey) => crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  const writeEnc = text => {
    const snapshot = text;
    writing = writing.then(async () => {
      if (!aesKey || snapshot !== cache) return; // a newer write is queued; skip this one
      const { iv, ct } = await encBytes(te.encode(snapshot));
      rawSet.call(ls, ENC, JSON.stringify({ v: 1, it: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
    }).catch(() => {});
    return writing;
  };
  const uiSnap = text => { try { const s = JSON.parse(text); rawSet.call(ls, UI, JSON.stringify({ lang: s.lang, theme: s.theme, text: s.text })); } catch {} };

  /* While locked mode is on, 'sajilak.v1' lives only in memory and in its encrypted copy. */
  const installShim = () => {
    SP.getItem = function (k) { return this === ls && k === KEY && aesKey ? cache : rawGet.call(this, k); };
    SP.setItem = function (k, v) {
      if (this === ls && k === KEY) { uiSnap(String(v)); if (aesKey) { cache = String(v); writeEnc(cache); return; } }
      return rawSet.call(this, k, v);
    };
    SP.removeItem = function (k) { if (this === ls && k === KEY && aesKey) { cache = null; rawDel.call(this, ENC); return; } return rawDel.call(this, k); };
  };
  installShim();

  /* ---------- file store (IndexedDB) ---------- */
  const idb = () => new Promise((res, rej) => { const r = indexedDB.open('sajilak-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('f', mode); const st = t.objectStore('f'); const out = fn(st); t.oncomplete = () => { db.close(); res(out instanceof IDBRequest ? out.result : out); }; t.onerror = () => { db.close(); rej(t.error); }; }); };
  const FILES = {
    async put(id, file) {
      const data = await file.arrayBuffer();
      const rec = { id, type: file.type || 'application/octet-stream', name: file.name || '', size: file.size, enc: false, data };
      if (aesKey) { const { iv, ct } = await encBytes(data); rec.enc = true; rec.iv = iv; rec.data = ct; }
      await tx('readwrite', s => s.put(rec));
    },
    async get(id) {
      const rec = await tx('readonly', s => s.get(id)); if (!rec) return null;
      let data = rec.data; if (rec.enc) { if (!aesKey) return null; data = await decBytes(rec.iv, rec.data); }
      return { type: rec.type, name: rec.name, size: rec.size, blob: new Blob([data], { type: rec.type }) };
    },
    async del(id) { await tx('readwrite', s => s.delete(id)); },
    async all() { return tx('readonly', s => s.getAll()); },
    async clear() { try { await tx('readwrite', s => s.clear()); } catch {} },
    async recrypt(toKey) { // re-encrypt every stored file when the PIN is set, changed or removed
      const recs = await FILES.all(); const fromKey = aesKey;
      for (const r of recs) {
        let data = r.data; if (r.enc) data = await decBytes(r.iv, r.data, fromKey);
        const out = { ...r, enc: false, iv: undefined, data };
        if (toKey) { const iv = crypto.getRandomValues(new Uint8Array(12)); out.data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, toKey, data); out.iv = iv; out.enc = true; }
        await tx('readwrite', s => s.put(out));
      }
    }
  };
  window.SJ_FILES = FILES;

  /* ---------- app PIN ---------- */
  window.SJ_LOCK = {
    available: hasCrypto,
    enabled: () => !!rawGet.call(ls, ENC),
    async enable(pin) {
      const s = crypto.getRandomValues(new Uint8Array(16)), k = await deriveKey(pin, s);
      const text = rawGet.call(ls, KEY) ?? cache ?? '{}';
      await FILES.recrypt(k);
      salt = s; aesKey = k; cache = text; await writeEnc(text);
      rawDel.call(ls, KEY);
    },
    async verify(pin) {
      const e = JSON.parse(rawGet.call(ls, ENC) || 'null'); if (!e) return false;
      try { const k = await deriveKey(pin, unb64(e.salt)); await decBytes(unb64(e.iv), unb64(e.ct), k); return true; } catch { return false; }
    },
    async disable(pin) {
      if (!(await window.SJ_LOCK.verify(pin))) return false;
      await writing; const text = cache ?? '{}';
      await FILES.recrypt(null);
      aesKey = null; salt = null; rawSet.call(ls, KEY, text); rawDel.call(ls, ENC); cache = null;
      return true;
    },
    async change(oldPin, newPin) { if (!(await window.SJ_LOCK.disable(oldPin))) return false; await window.SJ_LOCK.enable(newPin); return true; },
    lockNow() { location.reload(); }
  };

  /* Erase everything this layer keeps (called by Settings → Erase all data). */
  window.SJ_ERASE = async () => {
    const text = cache ?? rawGet.call(ls, KEY);
    aesKey = null; salt = null; cache = null;
    rawDel.call(ls, ENC); rawDel.call(ls, FAILS);
    if (text) rawSet.call(ls, KEY, text);
    await FILES.clear();
  };

  /* ---------- "My own data" mode ---------- */
  const OWN_SPECS = { other: { ar: 'طبيب', en: 'Doctor' } };
  const ageFrom = dob => { if (!dob) return null; const d = new Date(dob); if (isNaN(d)) return null; const n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a >= 0 && a < 130 ? a : null; };
  const both = t => ({ ar: t, en: t });
  const SEX = { f: { ar: 'أنثى', en: 'Female' }, m: { ar: 'ذكر', en: 'Male' } };
  const toPerson = (pr = {}, account = {}) => {
    const full = (pr.name || account?.full || account?.name || '').trim();
    return {
      id: 'me', own: true, name: both(full || '—'), short: both(full.split(/\s+/)[0] || '—'), age: ageFrom(pr.dob || account?.dob), dob: pr.dob || account?.dob || '',
      color: '#2867C0', rel: { ar: 'أنا', en: 'Me' }, blood: pr.blood || '', height: +pr.height || null,
      sex: SEX[pr.sex] || { ar: '', en: '' }, sexCode: pr.sex || '',
      allergies: (pr.allergies || []).map(both), conditions: (pr.conditions || []).map(c => ({ ...both(c.t), since: c.since || null, by: null })),
      surgeries: (pr.surgeries || []).map(s => ({ ...both(s.t), year: s.year || null })), vaccines: (pr.vaccines || []).map(v => ({ ...both(v.t), when: v.when || null })),
      emergency: pr.ec && (pr.ec.name || pr.ec.phone) ? { name: both(pr.ec.name || ''), rel: both(pr.ec.rel || ''), phone: pr.ec.phone || '' } : null,
      notes: (pr.notes || []).filter(Boolean).map(both)
    };
  };
  const toDoctor = d => ({ id: d.id, own: true, name: both(d.name), spec: 'other', clinic: both(d.clinic || ''), city: both(d.city || ''), years: null, langs: [], hue: 200, fee: null, about: both(''), area: null });
  /* own lab results: one entry per test; history is built from earlier entries with the same name */
  const toLabs = list => list.map(l => { const same = list.filter(x => x.name.trim().toLowerCase() === l.name.trim().toLowerCase() && x.when <= l.when).sort((a, b) => a.when - b.when);
    return { id: l.id, who: 'me', own: true, name: both(l.name), value: l.value, unit: l.unit || '', lo: l.lo ?? -Infinity, hi: l.hi ?? Infinity, noRange: l.lo == null && l.hi == null, when: l.when, lab: both(l.lab || ''), order: null,
      hist: same.map(x => [Math.round((x.when - Date.now()) / 864e5), x.value]) }; });
  window.SJ_OWN = { toPerson, toDoctor, ageFrom, specs: OWN_SPECS, labs: toLabs };

  const applyOwn = () => {
    let st = {}; try { st = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
    window.SJ_MODE = st.mode === 'own' ? 'own' : 'demo';
    const D = window.SJ_DATA;
    // Readings the person typed in are kept in st.userVitals in both modes
    const addReadings = () => Object.entries(st.userVitals || {}).forEach(([k, arr]) => { if (D.vitals[k] && Array.isArray(arr)) { D.vitals[k].data = D.vitals[k].data.concat(arr).sort((a, b) => a[0] - b[0]); } });
    if (window.SJ_MODE !== 'own') { addReadings(); return; }
    const own = st.own || {};
    D.people.length = 0; D.people.push(toPerson(own.profile, st.account));
    Object.assign(D.specs, OWN_SPECS);
    D.ownDoctors = (own.doctors || []).map(toDoctor); // the person's own doctors stay out of the fictional directory
    for (const k of ['meds', 'records', 'appts', 'pendingLabs', 'notifs', 'accessLog']) if (Array.isArray(D[k])) D[k].length = 0;
    D.labs.length = 0; D.labs.push(...toLabs(own.labs || []));
    Object.values(D.vitals).forEach(v => { v.data = []; v.src = { ar: 'إدخال يدوي', en: 'Entered manually' }; });
    D.vitals.glu = { unit: 'mg/dL', src: { ar: 'إدخال يدوي', en: 'Entered manually' }, data: [] };
    D.vitals.kcal = { unit: { ar: 'سعرة', en: 'kcal' }, src: { ar: 'إدخال يدوي', en: 'Entered manually' }, data: [] };
    addReadings();
  };

  /* ---------- lock screen ---------- */
  const uiPrefs = () => { try { return JSON.parse(rawGet.call(ls, UI)) || {}; } catch { return {}; } };
  const lockScreen = () => new Promise(resolve => {
    const ui = uiPrefs(), ar = ui.lang !== 'en', T = (a, e) => ar ? a : e;
    const root = document.documentElement; root.lang = ar ? 'ar' : 'en'; root.dir = ar ? 'rtl' : 'ltr'; if (ui.theme && ui.theme !== 'system') root.dataset.theme = ui.theme; root.dataset.text = ui.text || 'm'; root.dataset.palette = 'sj';
    const dev = document.querySelector('.device');
    dev.innerHTML = `<main class="screen noTab" id="main" style="display:flex;flex-direction:column;justify-content:center;gap:14px;padding:28px">
      <h1 id="scr-t" tabindex="-1" class="t-h" style="margin:0">${T('سجلّك مقفل', 'SAJILAK is locked')}</h1>
      <p class="muted" style="margin:0">${T('أدخل رمز التطبيق لفتح بياناتك. بياناتك مشفّرة على هذا الهاتف.', 'Enter your app PIN to open your data. It is encrypted on this phone.')}</p>
      <form id="f-unlock" novalidate><label class="f" for="pin">${T('رمز التطبيق', 'App PIN')}</label>
      <input class="input num" id="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="12" dir="ltr" aria-describedby="pin-e">
      <p class="err" id="pin-e" role="alert" hidden></p>
      <button class="btn primary" style="margin-top:12px" id="pin-go">${T('افتح', 'Unlock')}</button></form>
      <button type="button" class="btn text" id="pin-forgot">${T('نسيت الرمز؟', 'Forgot your PIN?')}</button></main><div id="live" class="sr" aria-live="polite"></div>`;
    const inp = dev.querySelector('#pin'), err = dev.querySelector('#pin-e'), go = dev.querySelector('#pin-go');
    const say = m => { err.hidden = false; err.textContent = m; };
    setTimeout(() => inp.focus(), 50);
    dev.querySelector('#f-unlock').onsubmit = async e => {
      e.preventDefault();
      const f = JSON.parse(rawGet.call(ls, FAILS) || '{"n":0,"until":0}');
      if (f.until > Date.now()) { say(T(`محاولات كثيرة. انتظر ${Math.ceil((f.until - Date.now()) / 1000)} ثانية.`, `Too many tries. Wait ${Math.ceil((f.until - Date.now()) / 1000)} seconds.`)); return; }
      const pin = inp.value.trim(); if (!/^\d{4,12}$/.test(pin)) { say(T('الرمز من 4 إلى 12 رقماً.', 'The PIN is 4 to 12 digits.')); return; }
      go.disabled = true; go.textContent = T('جارٍ الفتح…', 'Unlocking…');
      try {
        const e2 = JSON.parse(rawGet.call(ls, ENC)); const s = unb64(e2.salt); const k = await deriveKey(pin, s);
        const text = td.decode(await decBytes(unb64(e2.iv), unb64(e2.ct), k));
        salt = s; aesKey = k; cache = text; rawDel.call(ls, FAILS); resolve();
      } catch {
        f.n = (f.n || 0) + 1; if (f.n >= 5) { f.until = Date.now() + 30000 * Math.pow(2, Math.min(f.n - 5, 6)); }
        rawSet.call(ls, FAILS, JSON.stringify(f));
        go.disabled = false; go.textContent = T('افتح', 'Unlock'); inp.value = ''; inp.focus();
        say(f.n >= 5 ? T('رمز غير صحيح. أُوقفت المحاولات مؤقتاً.', 'Wrong PIN. Tries are paused for a while.') : T('رمز غير صحيح. حاول مجدداً.', 'Wrong PIN. Try again.'));
      }
    };
    dev.querySelector('#pin-forgot').onclick = () => {
      if (!confirm(T('لا يمكن استعادة الرمز. الطريقة الوحيدة هي مسح كل بيانات سجلّك على هذا الهاتف ثم الاستعادة من نسخة احتياطية إن كانت لديك. هل تريد المسح؟', 'A PIN can’t be recovered. The only way back is to erase all SAJILAK data on this phone, then restore a backup if you have one. Erase now?'))) return;
      rawDel.call(ls, ENC); rawDel.call(ls, KEY); rawDel.call(ls, FAILS); FILES.clear().then(() => location.reload());
    };
  });

  /* ---------- boot ---------- */
  const loadApp = () => { applyOwn(); const s = document.createElement('script'); s.src = 'app.js'; document.body.appendChild(s); };
  const boot = async () => {
    // language, theme and palette before the app draws, so dark mode never flashes light
    { const ui = uiPrefs(), r = document.documentElement; r.dataset.palette = 'sj'; if (ui.theme && ui.theme !== 'system') r.dataset.theme = ui.theme; if (ui.lang) { r.lang = ui.lang; r.dir = ui.lang === 'en' ? 'ltr' : 'rtl'; } }
    // auto-lock after time in the background; also covers a PIN that was set after the app opened
    let hiddenAt = 0; document.addEventListener('visibilitychange', () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > (window.SJ_PILOT?.autoLockMinutes ?? 5) * 60000 && window.SJ_LOCK?.enabled()) location.reload();
    });
    if (rawGet.call(ls, ENC)) {
      if (!hasCrypto) { document.querySelector('.device').innerHTML = '<p style="padding:24px">This browser cannot open encrypted data. Open the app over https.</p>'; return; }
      await lockScreen();
    }
    loadApp();
  };
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && window.top === window) {
    window.addEventListener('load', () => navigator.serviceWorker?.register('sw.js').catch(() => {}));
  }
  boot();
})();
