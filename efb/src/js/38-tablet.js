// Die zwei Tablets im Cockpit: ein gezeichnetes Bild (900 × 700) mit Tastflächen. Dasselbe Bild steht auf dem Tablet im 3D und im Menü.
// Seiten: home (Apps mit Typ A und B), perf (Startrechnung), load (Loadsheet), chart (Flugplatzkarte mit eigener Position).
// Dazu das Gerät selbst: Glas, Anzeige, Platine, Akku, Hülle, Halterung, Kabel, auseinanderziehbar.
const PW = 900, PH2 = 700, PADS = [], K = { bg: '#0f1826', pan: '#1a2638', pan2: '#24344c', ink: '#f3f7fd', mut: '#9fb2cc', line: '#33455f', blue: '#2f7de1', sel: '#ffcf3f', grn: '#3ddc84', red: '#ff5c68', amb: '#ffb52e', cy: '#6fd2ff' };
const pf = (g, w, z) => { g.font = `${w} ${z}px Inter, system-ui, sans-serif`; };
const tx = (g, s, x, y, c, z, w, al, mw) => { pf(g, w || 600, z); if (mw) while (g.measureText(s).width > mw && z > 12) pf(g, w || 600, --z); g.fillStyle = c; g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
const rbx = (g, x, y, w, h, r, c, st) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (st) { g.strokeStyle = st; g.lineWidth = 3; g.stroke(); } };
const windTxt = w => w ? `${w > 0 ? '270' : '090'}°/${String(Math.abs(w)).padStart(2, '0')}` : 'Calm', windLong = w => w ? `${Math.abs(w)} kt ${w > 0 ? 'headwind' : 'tailwind'}` : 'calm';
const FLD = [['pos', 'Runway 27 from'], ['sfc', 'Runway'], ['wind', 'Wind along, kt'], ['oat', 'OAT, °C'], ['qnh', 'QNH, hPa'], ['m', 'Take-off mass, t'], ['flap', 'Flaps']];
const POSS = { A: 'Full length', B: 'Intersection B', C: 'Intersection C' }, CYC = { pos: ['A', 'B', 'C'], sfc: ['dry', 'wet'], flap: [1, 2, 3] };
const valTxt = (k, v) => k === 'pos' ? POSS[v] : k === 'sfc' ? (v === 'wet' ? 'Wet' : 'Dry') : k === 'wind' ? (v > 0 ? '+' + v + ' head' : v < 0 ? '−' + -v + ' tail' : '0') : k === 'm' ? (v / 1000).toFixed(1) : k === 'flap' ? RT.FLAP[v].n : k === 'oat' ? (v < 0 ? '−' + -v : String(v)) : String(v);
function makePad(i) {
  const c = document.createElement('canvas'); c.width = PW; c.height = PH2; const P = { i, c, g: c.getContext('2d'), page: 'perf', edit: null, buf: '', res: null, sent: false, msg: '', dirty: true, hit: [] };
  P.tex = new T.CanvasTexture(c); P.tex.encoding = T.sRGBEncoding; P.tex.anisotropy = 8; P.tex.generateMipmaps = true; P.tex.minFilter = T.LinearMipmapLinearFilter; PADS.push(P); return P;
}
const PAD = makePad(0), PADR = makePad(1);
const entry = P => P.i ? EF.foEntry(S.q, S.e, { copy: S.copy, stale: S.stale }) : S.e;
const result = P => P.i ? EF.calc(entry(P)) : P.res;
/* ---------- Zeichnen ---------- */
function drawPad(P) {
  const g = P.g; P.hit = []; P.dirty = false; g.fillStyle = K.bg; g.fillRect(0, 0, PW, PH2); if (S.dead && !P.i) { g.fillStyle = '#05070b'; g.fillRect(0, 0, PW, PH2); rbx(g, 390, 290, 110, 60, 10, null, '#7b8798'); g.fillStyle = '#7b8798'; g.fillRect(502, 308, 9, 24); g.fillStyle = '#ff4d55'; g.fillRect(397, 297, 12, 46); tx(g, 'Battery empty', PW / 2, 410, '#7b8798', 30, 600, 'center'); P.tex.needsUpdate = true; return; }
  const H = (x, y, w, h, a) => P.hit.push({ x, y, w, h, a });
  // Kopfzeile
  g.fillStyle = '#0a111c'; g.fillRect(0, 0, PW, 62); rbx(g, 12, 10, 104, 42, 10, P.page === 'home' ? K.blue : K.pan2); tx(g, 'Apps', 64, 40, K.ink, 26, 700, 'center'); H(0, 0, 122, 62, 'page:home');
  tx(g, { home: 'Electronic flight bag', perf: 'Take-off performance', load: 'Loadsheet', chart: 'Aerodrome chart' }[P.page], 136, 41, K.ink, 28, 700); tx(g, `RDY321  ${P.i ? 'F/O' : 'CPT'}  ${P.i ? 91 : Math.round(S.bat)} %`, PW - 16, 40, !P.i && S.bat < 20 ? K.amb : K.mut, 24, 600, 'right');
  if (P.page === 'home') drawHome(P, g, H); else if (P.page === 'load') drawLoad(P, g, H); else if (P.page === 'chart') drawChart(P, g, H); else drawPerf(P, g, H);
  P.tex.needsUpdate = true;
}
function drawPerf(P, g, H) {
  const e = entry(P), r = result(P), y0 = 76, h = 74;
  FLD.forEach(([k, n], i) => {
    const y = y0 + i * h, on = P.edit === k; rbx(g, 12, y, 420, h - 8, 12, on ? '#33445f' : K.pan, on ? K.sel : null); tx(g, n, 26, y + 27, K.mut, 21, 600); const v = on ? (P.buf || '') + '▏' : valTxt(k, e[k]); tx(g, v, 26, y + 57, on ? K.sel : K.ink, 29, 700);
    if (CYC[k]) tx(g, '⟳', 414, y + 45, K.mut, 28, 600, 'right'); if (!P.i) H(12, y, 420, h - 8, 'fld:' + k);
  });
  const X = 448, W = PW - X - 12;
  if (P.edit) {
    rbx(g, X, y0, W, 62, 12, '#0a111c', K.sel); tx(g, FLD.find(f => f[0] === P.edit)[1], X + 16, y0 + 40, K.mut, 23, 600); tx(g, P.buf || '–', X + W - 16, y0 + 43, K.sel, 34, 700, 'right');
    const KY = ['1', '2', '3', '4', '5', '6', '7', '8', '9', P.edit === 'm' ? '.' : '+/−', '0', '⌫'], kw = (W - 20) / 3, kh = 84; KY.forEach((t, i) => { const x = X + (i % 3) * (kw + 10), y = y0 + 74 + Math.floor(i / 3) * (kh + 8); rbx(g, x, y, kw, kh, 14, K.pan2); tx(g, t, x + kw / 2, y + 57, K.ink, 38, 700, 'center'); H(x, y, kw, kh, 'key:' + t); });
    rbx(g, X, y0 + 74 + 4 * 92, W, 66, 14, K.blue); tx(g, 'Enter', X + W / 2, y0 + 74 + 4 * 92 + 46, '#fff', 30, 700, 'center'); H(X, y0 + 74 + 4 * 92, W, 70, 'key:ok');
  } else if (!r) { rbx(g, X, y0, W, 510, 14, K.pan); tx(g, 'No result yet', X + W / 2, y0 + 220, K.ink, 32, 700, 'center'); tx(g, 'Check the entries, then calculate.', X + W / 2, y0 + 262, K.mut, 23, 500, 'center', W - 30); }
  else if (!r.ok) { rbx(g, X, y0, W, 510, 14, '#3a1720', K.red); tx(g, 'No take-off', X + W / 2, y0 + 220, K.red, 36, 800, 'center'); tx(g, r.why, X + W / 2, y0 + 264, K.ink, 25, 600, 'center', W - 30); }
  else {
    const cw = (W - 20) / 3; [['V1', r.v1], ['VR', r.vr], ['V2', r.v2]].forEach(([n, v], i) => { const x = X + i * (cw + 10); rbx(g, x, y0, cw, 112, 14, K.pan); tx(g, n, x + cw / 2, y0 + 36, K.mut, 25, 700, 'center'); tx(g, String(v), x + cw / 2, y0 + 92, K.grn, 54, 800, 'center'); });
    const y1 = y0 + 122, w2 = (W - 10) / 2; rbx(g, X, y1, w2, 104, 14, K.pan); tx(g, 'FLEX', X + 16, y1 + 34, K.mut, 23, 700); tx(g, r.flex === null ? 'TOGA' : r.flex + '°', X + 16, y1 + 86, K.cy, 46, 800); rbx(g, X + w2 + 10, y1, w2, 104, 14, K.pan); tx(g, 'GREEN DOT', X + w2 + 26, y1 + 34, K.mut, 23, 700); tx(g, String(r.gd), X + w2 + 26, y1 + 86, K.grn, 46, 800);
    // Pistenbild: verfügbar und gebraucht
    const y2 = y1 + 114, hh = 274; rbx(g, X, y2, W, hh, 14, K.pan); const bx = X + 18, bw = W - 36, k = bw / RW.L, x0 = RT.RWY[e.pos] || 0; g.fillStyle = '#4c5666'; g.fillRect(bx, y2 + 66, bw, 44); g.fillStyle = '#7e8aa0'; g.fillRect(bx + x0 * k, y2 + 66, (RW.L - x0) * k, 44); g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(bx + 34, y2 + 88); g.lineTo(bx + bw - 10, y2 + 88); g.stroke(); g.setLineDash([]);
    g.fillStyle = K.sel; const px = bx + x0 * k; g.beginPath(); g.moveTo(px, y2 + 62); g.lineTo(px - 11, y2 + 42); g.lineTo(px + 11, y2 + 42); g.fill(); tx(g, `${e.pos === 'A' ? 'Full length' : 'From ' + e.pos}   ${fmt(r.tora)} m`, clamp(px, bx + 20, bx + bw - 250) - (e.pos === 'A' ? 20 : 0) + (e.pos === 'A' ? 0 : 18), y2 + 36, K.sel, 24, 700);
    const bar = (y, d, c, t) => { rbx(g, bx + x0 * k, y, Math.max(8, Math.min(d * k, bw - x0 * k)), 14, 6, c); tx(g, t, bx, y + 42, K.mut, 21, 600); tx(g, fmt(Math.round(d / 10) * 10) + ' m', bx + bw, y + 42, K.ink, 23, 700, 'right'); }; bar(y2 + 122, r.tod, K.cy, 'Take-off distance'); bar(y2 + 178, r.asd, K.amb, 'Accelerate-stop'); tx(g, `Margin ${fmt(Math.round(r.margin))} m`, bx, y2 + hh - 14, r.margin < 60 ? K.amb : K.grn, 23, 700);
  }
  const y = PH2 - 98; if (P.i) { rbx(g, 12, y, PW - 24, 84, 16, K.pan); tx(g, S.copy ? 'Copied from the captain' : 'Own calculation from loadsheet and ATIS', PW / 2, y + 52, S.copy ? K.amb : K.grn, 28, 700, 'center'); return; }
  const w = (PW - 34) / 2, can = !P.edit; rbx(g, 12, y, w, 84, 16, P.res ? K.pan2 : K.blue); tx(g, 'Calculate', 12 + w / 2, y + 53, '#fff', 32, 800, 'center'); if (can) H(12, y, w, 84, 'calc');
  const ok = P.res && P.res.ok; rbx(g, 22 + w, y, w, 84, 16, P.sent ? '#14603a' : ok ? K.blue : K.pan); tx(g, P.sent ? 'In the FMS ✓' : 'Enter into the FMS', 22 + w * 1.5, y + 53, ok ? '#fff' : '#5b6d88', 32, 800, 'center', w - 20); if (ok && can) H(22 + w, y, w, 84, 'send');
}
const APPS = [['perf', 'Performance', 'B', '#2f7de1'], ['load', 'Mass & balance', 'B', '#17a267'], ['chart', 'Charts', 'B', '#8b5cf6'], ['', 'Weather', 'B', '#0ea5c6'], ['', 'Manuals', 'B', '#d97706'], ['', 'Certificates', 'A', '#64748b'], ['', 'Crew rest', 'A', '#64748b'], ['', 'Forms', 'A', '#64748b']];
function drawHome(P, g, H) {
  APPS.forEach(([p, n, ty, c], i) => { const x = 22 + (i % 4) * 218, y = 92 + Math.floor(i / 4) * 286, w = 202, h = 262; rbx(g, x, y, w, h, 22, K.pan); rbx(g, x + 46, y + 28, 110, 110, 26, c); icon(g, i, x + 101, y + 83); tx(g, n, x + w / 2, y + 178, K.ink, 25, 700, 'center', w - 16); rbx(g, x + w / 2 - 52, y + 198, 104, 42, 12, ty === 'B' ? '#5a3a05' : '#23374a'); tx(g, 'Type ' + ty, x + w / 2, y + 228, ty === 'B' ? K.sel : K.mut, 25, 700, 'center'); if (p) H(x, y, w, h, 'page:' + p); });
  tx(g, 'Database  Dec 2026   current', PW / 2, 684, K.grn, 24, 600, 'center');
}
function icon(g, i, x, y) { g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; const L = p => { g.beginPath(); p.forEach((q, k) => k ? g.lineTo(x + q[0], y + q[1]) : g.moveTo(x + q[0], y + q[1])); g.stroke(); };
  if (i === 0) { L([[-34, 26], [-4, 26], [32, -20]]); L([[14, -22], [32, -20], [30, -2]]); } else if (i === 1) { L([[-34, -8], [34, -8]]); L([[0, -8], [-18, 26], [18, 26], [0, -8]]); } else if (i === 2) { L([[-30, 26], [-30, -24], [-10, -32], [10, -24], [30, -32], [30, 18], [10, 26], [-10, 18], [-30, 26]]); L([[-10, -32], [-10, 18]]); L([[10, -24], [10, 26]]); } else if (i === 3) { L([[-24, 0], [16, 0]]); L([[-32, 16], [30, 16]]); L([[-18, -16], [28, -16]]); } else if (i === 4) { L([[0, 24], [0, -20], [-32, -26], [-32, 18], [0, 24], [32, 18], [32, -26], [0, -20]]); } else if (i === 5) { L([[-24, -30], [24, -30], [24, 30], [-24, 30], [-24, -30]]); L([[-10, 4], [0, 14], [14, -8]]); } else if (i === 6) { g.beginPath(); g.arc(x, y, 30, 0, TAU); g.stroke(); L([[0, -16], [0, 0], [12, 8]]); } else { L([[-24, -26], [24, -26]]); L([[-24, 0], [24, 0]]); L([[-24, 26], [8, 26]]); } g.lineCap = 'butt'; }
function drawLoad(P, g) {
  const q = S.q, fuel = q.m - q.zfm, dry = 51400, L = [['Dry operating mass', dry], ['Traffic load', q.zfm - dry], ['Zero fuel mass', q.zfm, 1], ['Take-off fuel', fuel], ['Take-off mass', q.m, 1]]; rbx(g, 16, 80, PW - 32, 600, 18, '#f7f5ee');
  tx(g, 'LOADSHEET   FINAL', 44, 128, '#1b2433', 32, 800); tx(g, 'RDY321   LSZH – LEBL   A321neo', 44, 166, '#5a6b80', 25, 600); L.forEach(([n, v, b], i) => { const y = 236 + i * 82; if (b) { g.fillStyle = i === 4 ? '#ffe9a8' : '#e9e6da'; g.fillRect(30, y - 46, PW - 60, 68); } tx(g, n, 44, y, '#1b2433', 31, b ? 800 : 600); tx(g, (v / 1000).toFixed(1) + ' t', PW - 52, y, '#1b2433', 36, b ? 800 : 600, 'right'); }); tx(g, 'Maximum take-off mass 89.0 t', 44, 652, '#5a6b80', 25, 600);
}
function drawChart(P, g) {
  rbx(g, 16, 76, PW - 32, 608, 14, '#eef1ea'); const k = 0.262, X = x => 64 + (x + 40) * k, y0 = 430, Y = z => y0 + z * 1.02, q = S.q; g.fillStyle = '#c9cec3'; const R = (a, b, c, d) => g.fillRect(X(a), Y(c), (b - a) * k, (d - c) * 1.02);
  R(-60, RW.L + 60, -210, -170); for (const x of [-30, RT.RWY.B, RT.RWY.C, 1500, RW.L + 30]) R(x - 24, x + 24, -190, -10); R(780, 1520, -325, -200); g.fillStyle = '#2c333d'; R(0, RW.L, -22, 22); tx(g, '27', X(-10) - 6, Y(0) + 9, '#2c333d', 26, 800, 'right'); tx(g, '09', X(RW.L) + 8, Y(0) + 9, '#2c333d', 26, 800);
  [['A', -30], ['B', RT.RWY.B], ['C', RT.RWY.C], ['D', 1500]].forEach(([n, x]) => { rbx(g, X(x) - 17, Y(-118), 34, 34, 6, '#f3c316'); tx(g, n, X(x), Y(-118) + 26, '#1b2433', 26, 800, 'center'); }); tx(g, 'Apron', X(1150), Y(-258), '#5a6b80', 26, 700, 'center');
  g.strokeStyle = '#1b2433'; g.lineWidth = 2.5; [['A', 0, 90], ['B', RT.RWY.B, 136], ['C', RT.RWY.C, 182]].forEach(([n, x, d]) => { const y = y0 + d; g.beginPath(); g.moveTo(X(x), y - 8); g.lineTo(X(x), y + 8); g.moveTo(X(x), y); g.lineTo(X(RW.L), y); g.moveTo(X(RW.L), y - 8); g.lineTo(X(RW.L), y + 8); g.stroke(); const t = `TORA from ${n}   ${fmt(RW.L - x)} m`; pf(g, 700, 24); const w = g.measureText(t).width + 16; g.fillStyle = '#eef1ea'; g.fillRect(X((x + RW.L) / 2) - w / 2, y - 14, w, 28); tx(g, t, X((x + RW.L) / 2), y + 8, '#1b2433', 24, 700, 'center'); });
  tx(g, 'RUNWAY 27 / 09', 40, 122, '#1b2433', 32, 800); tx(g, 'elevation 1,400 ft', 40, 156, '#5a6b80', 24, 600);
  const s = cur.a, x = s ? s.x : RT.startX(EF.cond(q)); if (!s || s.h < 3 && x < RW.L + 100) { const px = X(x), py = Y(0); g.fillStyle = 'rgba(47,125,225,.25)'; g.beginPath(); g.arc(px, py, 40, 0, TAU); g.fill(); g.fillStyle = '#1d6fe0'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(px + 24, py); g.lineTo(px - 16, py - 15); g.lineTo(px - 8, py); g.lineTo(px - 16, py + 15); g.closePath(); g.fill(); g.stroke(); tx(g, 'own ship', px, py - 48, '#1d6fe0', 24, 800, 'center'); }
}
/* ---------- Tippen ---------- */
function padTap(P, u, v) { if (P.i || S.dead) return false; const x = u * PW, y = v * PH2; if (P.dirty) drawPad(P); for (let i = P.hit.length - 1; i >= 0; i--) { const h = P.hit[i]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { padDo(h.a); return true; } } return false; }
function touched() { PAD.res = null; PAD.sent = false; S.id = 'own'; PADR.dirty = true; }
function padDo(a) {
  const P = PAD, i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i), v = a.slice(i + 1); P.dirty = true;
  if (k === 'page') { P.page = v; P.edit = null; if (v === 'perf' && S.mode === 'run' && $('[data-panel=tablet]').hidden === false) syncUi(); }
  else if (k === 'fld') { if (S.mode === 'catch') return; if (CYC[v]) { const L = CYC[v]; S.e[v] = L[(L.indexOf(S.e[v]) + 1) % L.length]; P.edit = null; touched(); } else if (P.edit === v) P.edit = null; else { P.edit = v; P.buf = ''; } }
  else if (k === 'key') {
    if (v === 'ok') { const n = parseFloat(P.buf.replace('−', '-')), f = P.edit; if (P.buf && isFinite(n)) { S.e[f] = f === 'm' ? Math.round((n >= 1000 ? n / 1000 : n >= 200 ? n / 10 : n) * 10) * 100 : clamp(Math.round(n), f === 'qnh' ? 940 : -40, f === 'qnh' ? 1060 : 55); if (f === 'wind') S.e.wind = clamp(S.e.wind, -15, 40); touched(); } P.edit = null; P.buf = ''; }
    else if (v === '⌫') P.buf = P.buf.slice(0, -1); else if (v === '+/−') P.buf = P.buf[0] === '−' ? P.buf.slice(1) : '−' + P.buf; else if (P.buf.length < 5 && !(v === '.' && P.buf.includes('.'))) P.buf += v;
  }
  else if (S.mode === 'catch') return;
  else if (k === 'calc') { P.res = EF.calc(S.e); P.sent = false; }
  else if (k === 'send') { S.fms = fmsOf(P.res); P.sent = true; recompute(); setTime(0); S.play = false; }
  syncUi(); if (typeof LES !== 'undefined' && LES) LES.refresh();
}
document.addEventListener('keydown', e => { if (!PAD.edit || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; const m = /^\d$/.test(k) ? k : k === '.' ? (PAD.edit === 'm' ? '.' : null) : k === '-' ? (PAD.edit === 'm' ? null : '+/−') : k === 'Backspace' ? '⌫' : k === 'Enter' ? 'ok' : null; if (!m) return; e.preventDefault(); e.stopPropagation(); padDo('key:' + m); }, true);

/* ---------- Das Gerät im Cockpit ---------- */
const DEV = { on: false, pads: [], parts: [] };
// Punkt im Cockpit in den Massen von a321neo (Station ab Nase, Höhe, z links positiv) im Rahmen von craft, gemessen am Sidestick
const ckO = (() => { if (!A321) return V(0, 0, 0); craft.updateMatrixWorld(true); const p = A321.ck.COCKPIT.stick.map(g => craft.worldToLocal(g.getWorldPosition(V()))); const l = p[0].z < p[1].z ? p[0] : p[1]; return l; })();
const CP = (x, y, z) => V(ckO.x - (x - 3.29), ckO.y + (y - 0.18), ckO.z - (z - 1.04));
const EYE = [CP(3.46, 0.93, 0.56), CP(3.46, 0.93, -0.56)];
const PM = { al: new T.MeshStandardMaterial({ color: 0x9aa4b0, metalness: 0.7, roughness: 0.35 }), blk: new T.MeshStandardMaterial({ color: 0x0d1014, roughness: 0.5, metalness: 0.2 }), rub: new T.MeshStandardMaterial({ color: 0x1c232d, roughness: 0.9 }), pcb: new T.MeshStandardMaterial({ color: 0x0c5a3a, roughness: 0.6 }), chip: new T.MeshStandardMaterial({ color: 0x15181c, roughness: 0.4 }), gold: new T.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.8, roughness: 0.3 }), wh: new T.MeshStandardMaterial({ color: 0xe8ebef, roughness: 0.5 }), arm: new T.MeshStandardMaterial({ color: 0x2b323c, roughness: 0.45, metalness: 0.5 }),
  glass: new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.10, roughness: 0.04, metalness: 0, depthWrite: false, envMapIntensity: 1.4 }) };
const PARTS = [['glass', 'Glass and touch layer', 0.27], ['screen', 'Display', 0.18], ['board', 'Processor board', 0.09], ['battery', 'Lithium-ion battery', 0.0], ['case', 'Case', -0.08], ['mount', 'Mounting device', -0.17], ['cable', 'Power from the aircraft', -0.17]];
const PTXT = { glass: 'The crew types here. Turbulence, gloves and glare make wrong keys more likely.', screen: 'Must be readable in bright sun and dim enough for the night.', board: 'Runs only the approved software. Updates go through the EFB administrator.', battery: 'Stores the energy for a flight without aircraft power. It can overheat, so its condition is checked.', case: 'Protects the device when it falls.', mount: 'Bolted to the aircraft and certified as an aircraft part. Holds the tablet in view during take-off and landing.', cable: 'Charges the tablet. At least one power source must last for the whole flight.' };
function buildDevice(i) {
  const g = new T.Group(), W = 0.25, H = 0.196, dw = 0.232, dh = dw * PH2 / PW, P = PADS[i], pt = {}, add = (k, m) => { if (!pt[k]) { pt[k] = new T.Group(); g.add(pt[k]); pt[k].userData.k = k; } pt[k].add(m); return m; }, bx = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); return o; };
  const sm = new T.MeshBasicMaterial({ map: P.tex, toneMapped: false }), sc = new T.Mesh(new T.PlaneGeometry(dw, dh), sm); sc.position.z = 0.0046; add('screen', sc); add('screen', bx(W - 0.004, H - 0.004, 0.0016, PM.blk, 0, 0, 0.0036)); P.mesh = sc;
  add('glass', bx(W, H, 0.0008, PM.glass, 0, 0, 0.0054));
  add('board', bx(0.074, 0.178, 0.0012, PM.pcb, 0.078, 0, 0.0018)); for (const [x, y, w, h] of [[0.08, 0.05, 0.022, 0.022], [0.062, 0.018, 0.014, 0.01], [0.092, 0.015, 0.016, 0.02], [0.078, -0.03, 0.03, 0.014], [0.064, -0.062, 0.012, 0.016], [0.094, -0.066, 0.014, 0.012]]) add('board', bx(w, h, 0.0016, PM.chip, x, y, 0.003)); for (let k = 0; k < 7; k++) add('board', bx(0.003, 0.004, 0.0016, PM.gold, 0.047 + k * 0.01, -0.084, 0.003));
  const bt = cnvT(512, 640, x => { x.fillStyle = '#20262e'; x.fillRect(0, 0, 512, 640); x.fillStyle = '#e8c33a'; x.fillRect(0, 0, 512, 80); x.fillStyle = '#111'; x.font = '800 48px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('Li-ion', 256, 57); x.fillStyle = '#dfe6ee'; x.font = '700 62px Inter, sans-serif'; x.fillText('3.8 V', 256, 280); x.fillText('29 Wh', 256, 370); }), bm = new T.MeshStandardMaterial({ map: bt, roughness: 0.55 });
  for (const x of [-0.077, -0.003]) { const b = bx(0.07, 0.17, 0.003, PM.chip, x, 0, 0.0012); add('battery', b); const f = new T.Mesh(new T.PlaneGeometry(0.069, 0.168), bm); f.position.set(x, 0, 0.0029); add('battery', f); }
  add('case', bx(W, H, 0.0022, PM.al, 0, 0, -0.0014)); add('case', bx(W + 0.012, H + 0.012, 0.004, PM.rub, 0, 0, -0.0046)); for (const s of [-1, 1]) { add('case', bx(0.006, H + 0.012, 0.012, PM.rub, s * (W / 2 + 0.003), 0, 0)); add('case', bx(W, 0.006, 0.012, PM.rub, 0, s * (H / 2 + 0.003), 0)); }
  add('mount', bx(0.11, 0.09, 0.006, PM.arm, 0, 0, -0.011)); for (const s of [-1, 1]) { add('mount', bx(0.022, 0.03, 0.026, PM.arm, s * 0.139, 0, -0.004)); add('mount', bx(0.10, 0.018, 0.005, PM.arm, s * 0.09, 0, -0.012)); }
  const cy = (r, h, m, x, y, z, rx, rz) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 20), m); o.position.set(x, y, z); o.rotation.set(rx || 0, 0, rz || 0); return add('mount', o); }; { const b = new T.Mesh(new T.SphereGeometry(0.015, 20, 14), PM.al); b.position.set(0, 0, -0.026); add('mount', b); } cy(0.009, 0.15, PM.arm, 0, -0.072, -0.032, 0.09); { const b = new T.Mesh(new T.SphereGeometry(0.014, 20, 14), PM.al); b.position.set(0, -0.145, -0.039); add('mount', b); } cy(0.034, 0.014, PM.arm, 0, -0.16, -0.039);
  const side = i ? -1 : 1, cb = new T.CatmullRomCurve3([V(side * 0.128, -0.03, 0.001), V(side * 0.15, -0.034, -0.004), V(side * 0.162, -0.07, -0.02), V(side * 0.13, -0.14, -0.034), V(side * 0.06, -0.168, -0.036)]); add('cable', new T.Mesh(new T.TubeGeometry(cb, 40, 0.0024, 8), PM.wh)); add('cable', bx(0.014, 0.01, 0.006, PM.wh, side * 0.131, -0.03, 0.001));
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; } }); L1(g); craft.add(g); return { g, pt, i };
}
if (A321) { [0, 1].forEach(i => { DEV.pads.push(buildDevice(i)); }); }
const SEAT = { home: [CP(3.0, 0.41, 0.93), CP(3.0, 0.41, -0.93)], lap: CP(3.16, 0.21, 0.56), show: CP(3.1, 0.62, 0.62) };
function placePads() {
  if (!DEV.pads.length) return; const on = inCk(); DEV.pads.forEach((D, i) => {
    D.g.visible = on; if (!on) return; const loose = !S.mount && !i, p = loose ? SEAT.lap : SEAT.home[i], e = EYE[i]; D.g.position.copy(p); const m = new T.Matrix4().lookAt(e, p, V(0, 1, 0)); D.g.quaternion.setFromRotationMatrix(m); if (loose) D.g.rotateX(-0.25); if (!i && S.view === 'inside') { D.g.position.copy(SEAT.show); D.g.quaternion.setFromRotationMatrix(m.lookAt(V(e.x, SEAT.show.y, e.z), SEAT.show, V(0, 1, 0))); }
    for (const [k, , z] of PARTS) { const q = D.pt[k]; q.position.z = i ? 0 : z * S.ex; q.visible = !(loose && (k === 'mount' || k === 'cable')); } D.g.updateMatrixWorld(true); });
  for (const P of PADS) if (P.dirty || P.page === 'chart' && S.play) drawPad(P);
}
const partAt = k => { const D = DEV.pads[0]; if (!D) return V(); const o = { glass: [-0.09, 0.098, 0], screen: [0.03, 0.098, 0.004], board: [0.1, 0.09, 0], battery: [-0.077, 0.085, 0], case: [0.128, -0.05, 0], mount: [0.0, -0.16, -0.03], cable: [0.16, -0.07, -0.02] }[k]; return D.pt[k].localToWorld(V(...o)); };
const PLB = PARTS.map(([k, n]) => { const l = label('note', () => partAt(k), () => S.view === 'inside' && S.ex > 0.6, 1); setLabel(l, n, k === 'battery' ? C.bad : C.b); l.d.style.pointerEvents = 'none'; return l; });
// Finger oder Maus auf dem 3D-Tablet
const RC = new T.Raycaster(); RC.layers.set(1); let dn = null;
function padHit(e) { if (!inCk() || !DEV.pads.length || S.view === 'inside') return null; const r = cv.getBoundingClientRect(); RC.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, camera); const h = RC.intersectObject(PAD.mesh, false)[0]; return h ? h.uv : null; }
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 8) return; const u = padHit(e); if (!u) return; if (S.view === 'cockpit') { go('efb'); if (LES) LES.refresh(); return; } padTap(PAD, u.x, 1 - u.y); });
const FLB = label('note', () => A321 && A321.ck.COCKPIT.flap ? A321.ck.COCKPIT.flap.localToWorld(V(0, 0.1, 0)) : V(), () => S.view === 'cockpit' && S.ck === 'flap', 0);
