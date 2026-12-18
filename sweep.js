/* contrast sweep (testing helper, not loaded by the app) */
window.__sweep = async (routes, themes = ['light', 'dark']) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const p = c => { const m = c.match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number); if (c.startsWith('color(srgb')) { v[0] *= 255; v[1] *= 255; v[2] *= 255; } return v; };
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const bgOf = el => { let stack = []; for (let e = el; e; e = e.parentElement) { const c = p(getComputedStyle(e).backgroundColor); if ((c[3] ?? 1) > 0) { stack.push(c); if ((c[3] ?? 1) >= 1) break; } } let base = [255, 255, 255]; for (const c of stack.reverse()) { const a = c[3] ?? 1; base = base.map((v, i) => v * (1 - a) + c[i] * a); } return base; };
  const out = [];
  for (const t of themes) for (const r of routes) {
    window.__act({ act: 'prefLive', k: 'theme', v: t });
    location.hash = '#x'; await w(50); location.hash = '#' + r; await w(350);
    document.querySelectorAll('.device *').forEach(el => {
      if (el.closest('[hidden],.sr,svg') || !el.offsetParent) return;
      const txt = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).length; if (!txt) return;
      const cs = getComputedStyle(el); const fg = p(cs.color); const bg = bgOf(el); const a = fg[3] ?? 1; const f = bg.map((v, i) => v * (1 - a) + fg[i] * a);
      const k = ratio(f, bg) * (+cs.opacity || 1 > 0 ? 1 : 1); const big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
      if (k < (big ? 3 : 4.5)) out.push([t, r, el.className || el.tagName, el.textContent.trim().slice(0, 30), k.toFixed(2)]);
    });
  }
  return out;
};
window.__act = d => { const b = document.createElement('button'); Object.entries(d).forEach(([k, v]) => b.dataset[k] = v); const g = document.createElement('div'); g.setAttribute('role', 'group'); g.hidden = true; g.appendChild(b); document.body.appendChild(g); b.click(); g.parentNode.removeChild(g); };
