/* Test-only QR decoder for qr.js (never shipped). It uses tables copied from ISO/IEC 18004
   (block structure, alignment positions, format strings) instead of the encoder's own formulas. */
window.__qrtest = (texts) => {
  const FORMAT_M = ['101010000010010', '101000100100101', '101111001111100', '101101101001011', '100010111111001', '100000011001110', '100111110010111', '100101010100000'];
  const BLOCKS_M = { 1: [[1, 26, 16]], 2: [[1, 44, 28]], 3: [[1, 70, 44]], 4: [[2, 50, 32]], 5: [[2, 67, 43]], 6: [[4, 43, 27]], 7: [[4, 49, 31]], 8: [[2, 60, 38], [2, 61, 39]], 9: [[3, 58, 36], [2, 59, 37]], 10: [[4, 69, 43], [1, 70, 44]] };
  const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };
  // GF(256) with exp/log tables (independent of the encoder's bitwise multiply)
  const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; }
  const syndromesOk = cw => { const n = cw.length; for (let j = 0; j < n - 0; j++) { if (j >= 64) break; } // evaluate codeword polynomial at alpha^0..alpha^(ecc-1)
    return k => { for (let i = 0; i < k; i++) { let s = 0; for (const c of cw) { s = (s === 0 ? 0 : EXP[(LOG[s] + i) % 255]) ^ c; } if (s !== 0) return false; } return true; }; };
  const results = [];
  for (const text of texts) {
    const r = { text: text.slice(0, 24), ok: false, notes: [] };
    try {
      const M = QR.matrix(text), size = M.length, v = (size - 17) / 4;
      r.version = v;
      // 1) format information: both copies, and must equal a standard string for level M
      let f1 = '', f2 = '';
      const g = (x, y) => M[y][x] ? '1' : '0';
      const pos1 = []; for (let i = 0; i <= 5; i++) pos1.push([8, i]); pos1.push([8, 7], [8, 8], [7, 8]); for (let i = 9; i < 15; i++) pos1.push([14 - i, 8]);
      const pos2 = []; for (let i = 0; i < 8; i++) pos2.push([size - 1 - i, 8]); for (let i = 8; i < 15; i++) pos2.push([8, size - 15 + i]);
      f1 = pos1.map(([x, y]) => g(x, y)).reverse().join(''); f2 = pos2.map(([x, y]) => g(x, y)).reverse().join('');
      const mask = FORMAT_M.indexOf(f1);
      if (mask < 0) { r.notes.push('format bits not a level-M standard string: ' + f1); results.push(r); continue; }
      if (f1 !== f2) r.notes.push('format copies differ');
      if (!M[size - 8][8]) r.notes.push('dark module missing');
      r.mask = mask;
      // 2) finder patterns and timing
      const finderOk = (cx, cy) => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); if (M[cy + dy][cx + dx] !== (d !== 2)) return false; } return true; };
      if (!finderOk(3, 3) || !finderOk(size - 4, 3) || !finderOk(3, size - 4)) r.notes.push('finder pattern wrong');
      for (let i = 8; i < size - 8; i++) if (M[6][i] !== (i % 2 === 0) || M[i][6] !== (i % 2 === 0)) { r.notes.push('timing wrong'); break; }
      // 3) function-module map from the standard tables
      const F = [...Array(size)].map(() => Array(size).fill(false)); const fn = (x, y) => { if (x >= 0 && y >= 0 && x < size && y < size) F[y][x] = true; };
      for (let i = 0; i < size; i++) { fn(6, i); fn(i, 6); }
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { fn(x, y); if (x < 8) fn(size - 1 - x, y); if (y < 8) fn(x, size - 1 - y); }
      const A = ALIGN[v]; A.forEach((ay, i) => A.forEach((ax, j) => { if ((i === 0 && j === 0) || (i === 0 && j === A.length - 1) || (i === A.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) fn(ax + dx, ay + dy); }));
      if (v >= 7) for (let i = 0; i < 18; i++) { const a = size - 11 + i % 3, b = Math.floor(i / 3); fn(a, b); fn(b, a); }
      // 4) unmask + read codewords in zigzag order
      const mf = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0][mask];
      const bits = [];
      for (let right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5; const up = ((size - 1 - right) >> 1) % 2 === 0;
        for (let k = 0; k < size; k++) { const y = up ? size - 1 - k : k; for (let j = 0; j < 2; j++) { const x = right - j; if (!F[y][x]) bits.push(M[y][x] !== mf(x, y) ? 1 : 0); } } }
      const total = BLOCKS_M[v].reduce((a, [n, c]) => a + n * c, 0);
      const cw = []; for (let i = 0; i + 8 <= bits.length && cw.length < total; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
      if (cw.length !== total) r.notes.push(`codeword count ${cw.length} ≠ ${total}`);
      // 5) de-interleave with the standard block table
      const blocks = []; BLOCKS_M[v].forEach(([n, c, d]) => { for (let i = 0; i < n; i++) blocks.push({ c, d, data: [], ecc: [] }); });
      let p = 0; const maxD = Math.max(...blocks.map(b => b.d)); for (let i = 0; i < maxD; i++) blocks.forEach(b => { if (i < b.d) b.data.push(cw[p++]); });
      const ecl = blocks[0].c - blocks[0].d; for (let i = 0; i < ecl; i++) blocks.forEach(b => b.ecc.push(cw[p++]));
      // 6) Reed–Solomon: every block's syndromes must be zero
      blocks.forEach((b, i) => { if (!syndromesOk(b.data.concat(b.ecc))(ecl)) r.notes.push('RS check failed in block ' + i); });
      // 7) parse byte mode
      const data = blocks.flatMap(b => b.data); const db = data.flatMap(x => [7, 6, 5, 4, 3, 2, 1, 0].map(s => (x >> s) & 1)); let q = 0; const rd = n => { let o = 0; for (let i = 0; i < n; i++) o = o * 2 + db[q++]; return o; };
      const mode = rd(4); if (mode !== 4) r.notes.push('mode ' + mode);
      const len = rd(v < 10 ? 8 : 16); const out = []; for (let i = 0; i < len; i++) out.push(rd(8));
      const decoded = new TextDecoder().decode(new Uint8Array(out));
      if (decoded !== text) r.notes.push('decoded text differs');
      r.ok = r.notes.length === 0;
    } catch (e) { r.notes.push('error ' + e.message); }
    results.push(r);
  }
  return results;
};
