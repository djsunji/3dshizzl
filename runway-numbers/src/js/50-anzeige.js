// Anzeige: Beschriftungen, Kompassrose, Kurven der Missweisung und der Abweichung, Tabelle der drei Pisten.
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
const inField = () => S.mode === 'field';
const at = (r, b0) => { const b = b0 - GC; return V(RG.position.x + sinD(b) * r, 70, RG.position.z - cosD(b) * r); };
const gp = (ll, h) => ballOf(ll, h || 0.03);
mkLabel('True north', 'tag', () => at(2300, 0), { pr: 1, c: '#178f4c', keep: 1, show: () => RG.visible && S.norths && inField() });
mkLabel('Magnetic north', 'tag', () => at(1180, vNow()), { pr: 2, c: '#c96a00', keep: 1, show: () => RG.visible && S.norths && inField() });
const varLb = mkLabel('', 'tag', () => at(620, vNow() / 2), { pr: 3, c: '#c9a400', show: () => RG.visible && S.norths && inField() });
const EL = [0, 1].map(e => mkLabel('', 'rwn', () => { const r = RW(), q = rpt(r, e, -140, 0); return V(q[0], 60, q[1]); }, { pr: 0, keep: 1, show: () => inField() && S.view !== 'thr' && S.view !== 'sign' }));
const PL = [0, 1, 2, 3].map(i => mkLabel('', 'rwn', () => { const e = i >> 1, q = rpt(RW(), e, -140, i & 1 ? PARW : -PARW); return V(q[0], 60, q[1]); }, { pr: 0, keep: 1, show: () => inField() && PAR.visible }));
const OL = RWS.map(r => mkLabel('', 'rwn sm', () => { const q = rpt(r, 0, r.L * 0.25, 0); return V(q[0], 60, q[1]); }, { pr: 4, keep: 1, show: () => inField() && S.view !== 'thr' && S.view !== 'sign' && r.id !== S.rw }));
mkLabel('A321neo', 'tag', () => JET.localToWorld(V(-20, 13, 0)), { pr: 4, c: '#2f7dff', show: () => inField() && S.view === 'thr' && JET.visible });
mkLabel('Painting crew', 'tag', () => CREW.localToWorld(V(0, 4, 0)), { pr: 3, c: '#e09a00', show: () => inField() && CREW.visible && S.view === 'thr' });
const onE = () => S.mode === 'globe' && S.view !== 'core';
mkLabel('Geographic pole', 'tag', () => gp([86.4, -62]), { pr: 2, c: '#178f4c', keep: 1, show: () => onE() && S.view === 'pole' });
const mpLb = mkLabel('', 'tag', () => mPole.position, { pr: 0, c: '#c96a00', keep: 1, show: onE });
for (const d of TICK) mkLabel(String(d.userData.y), 'mer', () => d.position, { pr: 5, keep: 1, edge: false, show: () => onE() && S.track && S.view === 'pole' });
for (const d of SITE) { const k = d.userData.k, l = mkLabel(SITES[k].n, 'ap click', () => k === 'ORK' ? gp([50.4, -8.5]) : d.position, { pr: k === 'ZRH' ? 3 : 4, c: '#4fb3ff', show: () => onE() && S.sites && S.view !== 'pole' }); l.d.addEventListener('click', () => act('site:' + k)); }
// Werte der Linien: Schnittpunkte mit Breitenkreisen
const ISO = [], isoL = []; let isoKey = '';
function updIso() {
  const eu = S.view === 'europe', st = eu ? 2 : 10, k = onE() && S.map === 'var' ? Math.round(S.year / 2) + '/' + st : ''; if (k === isoKey) return; isoKey = k; ISO.length = 0;
  if (k) { const c = coefAt(S.year); for (const la of eu ? [55, 43] : [62, 25, -20]) { const a0 = eu ? -14 : -180, a1 = eu ? 34 : 180, ds = eu ? 1 : 4; let a = field([la, a0], 0, c).d, la0 = null; for (let l = a0 + ds; l <= a1; l += ds) { const b = field([la, l], 0, c).d; if (Math.abs(b - a) < 25) { const lo = Math.min(a, b), hi = Math.max(a, b); for (let m = Math.ceil(lo / st) * st; m < hi; m += st) { const lon = l - ds + ds * Math.abs((m - a) / (b - a)); if (la0 === null || lon - la0 > (eu ? 3 : 12)) { ISO.push({ ll: [la, lon], t: m === 0 ? '0°' : ewT(m), z: m === 0 }); la0 = lon; } } } a = b; } } }
  while (isoL.length < ISO.length) { const i = isoL.length; isoL.push(mkLabel('', 'iso', () => ISO[i] ? gp(ISO[i].ll, 0.012) : null, { pr: 6, keep: 1, edge: false, show: () => onE() && !!ISO[i] && !!isoKey })); } ISO.forEach((x, i) => { setLabel(isoL[i], x.t); isoL[i].d.classList.toggle('z', x.z); });
}
mkLabel('Mantle<small>solid rock</small>', 'tag', () => coreP(5.0, 45), { pr: 1, c: '#a2492a', keep: 1, show: () => S.mode === 'globe' && S.view === 'core' });
mkLabel('Outer core<small>liquid iron, flows</small>', 'tag', () => coreP(2.9, 25), { pr: 0, c: '#ff7a1a', keep: 1, show: () => S.mode === 'globe' && S.view === 'core' });
mkLabel('Inner core<small>solid</small>', 'tag', () => coreP(0.9, -12), { pr: 2, c: '#ffd27a', keep: 1, show: () => S.mode === 'globe' && S.view === 'core' });
function coreP(r, la) { const c = Math.cos(la * DEG) * r; return V(Math.cos(CUTA) * c, Math.sin(la * DEG) * r, Math.sin(CUTA) * c); }
function updText() {
  const r = RW(), v = vNow(), p = paintedNum(r), f = numOf(magOf(r, S.year)); setLabel(varLb, 'Variation ' + vT(v));
  EL.forEach((l, e) => { setLabel(l, p2(e ? opp(p) : p) + (PAR.visible ? 'C' : '')); l.d.classList.toggle('bad', p !== f); }); PL.forEach((l, i) => setLabel(l, p2(i >> 1 ? opp(p) : p) + 'LR'[i & 1])); OL.forEach((l, i) => setLabel(l, pairT(paintedNum(RWS[i])))); if (onE()) setLabel(mpLb, `Magnetic pole<small>${Math.round(S.year)}</small>`);
}
/* ---------- Kompassrose: missweisende Rose, Piste und gemalte Nummer ---------- */
function drawDial() {
  const c = $('#dial'), g = c.getContext('2d'), W = c.width, H = c.height, R = H / 2 - 12, x = R + 14, y = H / 2, r = RW(), m = magOf(r, S.year), p = paintedNum(r), f = numOf(m); g.clearRect(0, 0, W, H);
  g.save(); g.translate(x, y); g.fillStyle = '#0d1728'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = COL.m; g.stroke(); g.save(); g.rotate(-m * DEG);
  for (let a = 0; a < 360; a += 10) { g.save(); g.rotate(a * DEG); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = a % 30 ? 1.5 : 3; g.beginPath(); g.moveTo(0, -R + 4); g.lineTo(0, -R + (a % 30 ? 11 : 17)); g.stroke(); if (a % 30 === 0) { g.fillStyle = a % 90 ? '#fff' : '#ffc873'; g.font = `800 ${R * 0.2 | 0}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a % 90 ? a / 10 : 'NESW'[a / 90], 0, -R + 32); } g.restore(); } g.restore();
  g.fillStyle = '#4b5058'; g.fillRect(-9, -R * 0.52, 18, R * 1.04); g.fillStyle = '#fff'; for (let i = -3; i <= 3; i++) g.fillRect(-1.5, i * R * 0.15 - 5, 3, 10); g.beginPath(); g.moveTo(0, -R + 2); g.lineTo(-9, -R - 11); g.lineTo(9, -R - 11); g.fill(); g.restore();
  const tx = 2 * R + 40, ink = css('--ar-text'), mut = css('--ar-muted'); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = mut; g.font = `600 21px ${FONT}`; g.fillText('Painted', tx, 40); g.fillText('Fits', tx, 126); g.font = `800 56px ${FONT}`; g.fillStyle = p === f ? css('--ar-good') : css('--ar-bad'); g.fillText(p2(p), tx, 92); g.fillStyle = ink; g.fillText(p2(f), tx, 178);
}
/* ---------- Werte ---------- */
const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (inField()) { const r = RW(), m = magOf(r, S.year), o = offOf(paintedNum(r), m); return row('True track', m1(r.tt)) + row('Variation', vT(vNow())) + row(phone() ? 'Magnetic' : 'Magnetic track', m1(m)) + row('Off by', f1(Math.abs(o)) + '°', Math.abs(o) > 5 ? 'bad' : 'good'); }
  if (S.view === 'core') return row('Core depth', '2,890–5,150 km') + row('Made of', 'liquid iron');
  const s = SITES[S.site], a = poleAt(S.year - 0.5 < Y0 ? Y0 : S.year - 0.5), b = poleAt(Math.min(Y1, S.year + 0.5)); return row(s.n, vT(varAt(s.ll, S.year))) + row('Pole at', (phone() ? Math.round : f1)(poleAt(S.year)[0]) + '°N ' + (l => (phone() ? Math.round : f1)(Math.abs(l)) + '°' + (l > 0 ? 'E' : 'W'))(poleAt(S.year)[1])) + row('Pole moves', Math.round(distKm(a, b) / Math.max(0.5, Math.min(Y1, S.year + 0.5) - Math.max(Y0, S.year - 0.5))) + ' km a year');
}
const hudTitle = () => inField() ? 'Runway ' + pairT(paintedNum(RW())) + ', ' + Math.round(S.year) : S.view === 'core' ? 'Inside the Earth' : 'The field in ' + Math.round(S.year);
/* ---------- Kurven ---------- */
function axes(cvs, o) {
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height, L = 66, R = 18, Tp = 16, B = 40; g.clearRect(0, 0, W, H); const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp), ink = css('--ar-text'), mut = css('--ar-muted'); g.font = `500 17px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = css('--ar-border'); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = mut; g.textAlign = 'right'; g.fillText(o.yf(v), L - 7, Y(v) + 6); } for (const v of o.xt) { g.textAlign = 'center'; g.fillStyle = mut; g.fillText(v, X(v), H - B + 24); } return { g, X, Y, W, H, L, R, Tp, B, ink, mut };
}
const poly = (A, P, c, w) => { const g = A.g; g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y))); g.stroke(); };
const dotC = (A, x, y, c) => { const g = A.g; g.fillStyle = c; g.strokeStyle = A.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(x), A.Y(y), 7, 0, TAU); g.fill(); g.stroke(); };
const YT = (() => { const L = []; const st = Y1 - Y0 > 40 ? 20 : 1; for (let y = Math.ceil(Y0 / st) * st; y <= Y1; y += st) L.push(y); return L; })(), VC = {}, curve = k => VC[k] || (VC[k] = PTR.map(q => [q.y, varAt(SITES[k].ll, q.y)]));
const RC = { 10: '#2f7dff', 14: '#d6248a', 16: '#1d9e6a' };
function drawOff() {
  const nw = S.num === 'new', y0 = -4, y1 = 11, A = axes($('#offCv'), { x0: Y0, x1: Y1, y0, y1, xt: YT, yt: [-5, 0, 5, 10].filter(v => v >= y0), yf: v => v + '°' }), g = A.g; g.fillStyle = dark() ? 'rgba(255,93,108,.16)' : 'rgba(224,54,75,.12)'; g.fillRect(A.L, A.Y(y1), A.W - A.L - A.R, A.Y(5) - A.Y(y1)); g.save(); g.beginPath(); g.rect(A.L, A.Tp, A.W - A.L - A.R, A.H - A.B - A.Tp); g.clip();
  for (const r of RWS) poly(A, curve('ZRH').map(([y, v]) => [y, -offOf(nw ? r.neu : r.old, r.tt - v)]), RC[r.id], r.id === S.rw ? 5 : 2.5); g.restore(); const o = -offOf(paintedNum(RW()), magOf(RW(), S.year)); dotC(A, clamp(S.year, Y0, Y1), clamp(o, y0, y1), RC[S.rw]);
}
function drawSite() {
  const C = curve(S.site), a = Math.floor(Math.min(0, ...C.map(p => p[1])) / 5) * 5, b = Math.ceil(Math.max(0, ...C.map(p => p[1])) / 5) * 5, yt = []; for (let v = a; v <= b; v += b - a > 20 ? 10 : 5) yt.push(v); const A = axes($('#siteCv'), { x0: Y0, x1: Y1, y0: a, y1: b, xt: YT, yt, yf: ewT }); poly(A, C, COL.m, 4.5); dotC(A, clamp(S.year, Y0, Y1), varAt(SITES[S.site].ll, S.year), COL.m);
}
const tblHtml = () => '<tr><th>Runway</th><th>Magnetic</th><th>Off</th><th>Fits</th></tr>' + RWS.map(r => { const m = magOf(r, S.year), n = paintedNum(r), o = Math.abs(offOf(n, m)); return `<tr${r.id === S.rw ? ' class="hi"' : ''}><td>${pairT(n)}</td><td class="num">${m1(m)}</td><td class="num"${o > 5 ? ' style="color:var(--ar-bad)"' : ''}>${f1(o)}°</td><td>${pairT(numOf(m))}</td></tr>`; }).join('');
const siteHtml = () => { const s = SITES[S.site]; return `<b>${s.n}</b>: ${s.a} ${S.site === 'ZRH' ? 'become' : 'becomes'} ${s.b}, ${s.w}.`; };
