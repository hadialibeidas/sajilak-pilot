/* Design QA audit helper — testing only, never loaded by the app or published.
   window.__audit(routes) → array of findings for the current language / theme / viewport. */
(() => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const vis = el => { if (el.closest('[hidden],.sr,[aria-hidden=true]')) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const INTER = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=switch],[role=tab],[role=checkbox],[role=radio],[role=link],[tabindex]:not([tabindex="-1"])';
  const name = el => {
    const l = el.getAttribute('aria-label'); if (l && l.trim()) return l.trim();
    const lb = el.getAttribute('aria-labelledby'); if (lb) return lb.split(/\s+/).map(i => document.getElementById(i)?.textContent || '').join(' ').trim();
    if (el.id) { const f = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (f && f.textContent.trim()) return f.textContent.trim(); }
    const wrap = el.closest('label'); if (wrap && wrap.textContent.trim()) return wrap.textContent.trim();
    if (el.title) return el.title; if (el.alt) return el.alt; if (el.placeholder) return '(placeholder only) ' + el.placeholder;
    const svgL = el.querySelector('svg[aria-label],img[alt]'); if (svgL) return svgL.getAttribute('aria-label') || svgL.alt;
    return el.textContent.trim();
  };
  const scrollAnc = el => { for (let e = el.parentElement; e && !e.classList.contains('device'); e = e.parentElement) { const o = getComputedStyle(e).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' && e !== el) return e; } return null; };
  const sel = el => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''));
  const txt = el => (el.getAttribute?.('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);

  window.__audit = async (routes, opts = {}) => {
    const out = [], tokens = { radius: {}, font: {}, size: {}, icon: {}, shadow: {} };
    for (const r of routes) {
      location.hash = '#x'; await w(40); location.hash = '#' + r; await w(opts.wait || 300);
      const dev = document.querySelector('.device'), D = dev.getBoundingClientRect(), scr = document.querySelector('.screen');
      const add = (type, el, extra = '') => out.push({ r, type, el: el ? sel(el) : '', text: el ? txt(el) : '', extra });
      if (document.querySelector('.screen h1, #scr-t, .ob h1, .hello h1') == null && !document.querySelector('.device h1')) add('no-h1', null);
      if (document.querySelectorAll('.device h1').length > 1) add('multi-h1', null, document.querySelectorAll('.device h1').length);
      let prev = 0; document.querySelectorAll('.device h1,.device h2,.device h3,.device h4').forEach(h => { if (!vis(h)) return; const l = +h.tagName[1]; if (prev && l > prev + 1) add('heading-skip', h, `h${prev}→h${l}`); prev = l; });
      if (scr && scr.scrollWidth > scr.clientWidth + 1) add('screen-hscroll', scr, `${scr.scrollWidth}>${scr.clientWidth}`);
      const ids = {}; document.querySelectorAll('.device [id]').forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; }); Object.entries(ids).filter(([, n]) => n > 1).forEach(([id, n]) => add('dup-id', null, id + '×' + n));
      document.querySelectorAll('.device *').forEach(el => {
        if (!vis(el) || el.closest('svg') && el.tagName !== 'svg') return;
        const R = el.getBoundingClientRect(), cs = getComputedStyle(el);
        // overflow beyond the device frame (ignore things inside horizontal scrollers)
        if ((R.right > D.right + 1 || R.left < D.left - 1) && !scrollAnc(el) && cs.position !== 'fixed') add('overflow', el, `${Math.round(R.left - D.left)}..${Math.round(R.right - D.left)} / ${Math.round(D.width)}`);
        // clipped text
        const ownText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
        if (ownText && el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'visible' && el.clientWidth > 0 && !/auto|scroll/.test(cs.overflowX)) add(cs.textOverflow === 'ellipsis' ? 'truncated' : 'clipped-text', el, `${el.scrollWidth}>${el.clientWidth}`);
        if (ownText && el.scrollHeight > el.clientHeight + 2 && cs.overflowY === 'hidden' && el.clientHeight > 0 && !el.closest('.sr')) add('clipped-text-v', el, `${el.scrollHeight}>${el.clientHeight}`);
        // tokens
        if (el.matches('.card,.list,.btn,.input,.chip,.ib,.seg,.note,.pill,.row,.md-card,.rf-fc,.rf-lab,select,textarea')) {
          const k = el.className.toString().split(' ')[0] || el.tagName; (tokens.radius[k] = tokens.radius[k] || {})[cs.borderRadius] = 1;
          if (/card|list/.test(k)) (tokens.shadow[k] = tokens.shadow[k] || {})[cs.boxShadow.slice(0, 60)] = 1; }
        if (ownText) { tokens.font[cs.fontFamily.split(',')[0].replace(/"/g, '')] = (tokens.font[cs.fontFamily.split(',')[0].replace(/"/g, '')] || 0) + 1; tokens.size[cs.fontSize + '/' + cs.fontWeight] = (tokens.size[cs.fontSize + '/' + cs.fontWeight] || 0) + 1;
          if (document.documentElement.lang === 'en' && /[؀-ۿ]/.test([...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('')) && !el.closest('[lang=ar]')) add('ar-in-en', el);
          if (document.documentElement.lang === 'ar' && /[٠-٩]/.test(el.textContent)) add('arabic-indic-digits', el); }
        if (el.tagName === 'svg' && el.parentElement.matches('.ib,.ic,.row>span,.btn,.chip')) { const k = el.parentElement.className.toString().split(' ')[0] + ' ' + Math.round(R.width); tokens.icon[k] = (tokens.icon[k] || 0) + 1; }
        if (el.tagName === 'IMG' && !el.hasAttribute('alt')) add('img-no-alt', el);
        if (el.tagName === 'svg' && el.getAttribute('role') === 'img' && !el.getAttribute('aria-label') && !el.querySelector('title')) add('svg-img-no-name', el);
      });
      // interactive elements: names, target sizes, focus indicator
      const inter = [...document.querySelectorAll('.device ' + INTER.split(',').join(',.device '))].filter(vis);
      let focusChecked = 0;
      for (const el of inter) {
        const n = name(el); if (!n) add('no-name', el); else if (n.startsWith('(placeholder only)')) add('placeholder-label', el);
        const R = el.getBoundingClientRect(); const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p,li,.note,.meta,small');
        if (!inline && (R.width < 24 || R.height < 24)) add('target<24', el, `${Math.round(R.width)}×${Math.round(R.height)}`);
        else if (!inline && (R.width < 44 || R.height < 44) && !el.matches('input[type=checkbox],input[type=radio],input[type=range]')) add('target<44', el, `${Math.round(R.width)}×${Math.round(R.height)}`);
        if (opts.focus && focusChecked < 60 && el.matches('a[href],button,input,select,textarea,[tabindex]')) { focusChecked++;
          try { el.focus({ preventScroll: true, focusVisible: true }); } catch { el.focus(); }
          const c = getComputedStyle(el); if (document.activeElement === el && (c.outlineStyle === 'none' || parseFloat(c.outlineWidth) === 0) && c.boxShadow === 'none') { const p = el.closest('label,.switch'); const pc = p && getComputedStyle(p); if (!pc || (pc.outlineStyle === 'none' && pc.boxShadow === 'none')) add('no-focus-indicator', el); }
          el.blur(); }
      }
      document.querySelectorAll('.device input:not([type=hidden]),.device select,.device textarea').forEach(el => { if (vis(el) && el.matches('[aria-invalid=true]') && !el.getAttribute('aria-describedby')) add('error-not-linked', el); });
    }
    window.__tokens = tokens;
    return out;
  };
  window.__summ = out => { const g = {}; out.forEach(f => { const k = f.type + ' | ' + f.el + ' | ' + f.text; (g[k] = g[k] || new Set()).add(f.r); }); return Object.entries(g).map(([k, s]) => k + ' @ ' + [...s].slice(0, 6).join(',') + (s.size > 6 ? ` +${s.size - 6}` : '')); };
})();
window.__ids = () => ({ lab: S.labs[0]?.id, rec: recordsOf()[0]?.id, med: allMeds().map(m => m.id).slice(0, 2), appt: allAppts().map(a => a.id).slice(0, 2), doc: S.doctors[0].id, slv: st.slv?.[0]?.id, people: (S.people || S.family || []).map?.(p => p.id).slice(0, 3), stKeys: Object.keys(st).slice(0, 60).join(',') });
window.__st = (k, v) => { if (v !== undefined) { st[k] = v; save(); render(); } return st[k]; };
