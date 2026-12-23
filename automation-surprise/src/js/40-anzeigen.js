// Anzeigen: PFD, ND mit der echten Strecke, FCU (heute «−3300», 1992 «−33»), E/WD und SD im Cockpit, dazu die FMA-Tafel oben rechts.
const DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', m: '#ff55ee', w: '#f1f3f5', y: '#ffdf1f' }, dtx = AK.tx, dseg = AK.seg;
const tasOf = s => s.v / Math.sqrt(rhoAt(s.h) / RHO0), bigSpd = s => s.h > 30000, machNow = s => tasOf(s) / (661.5 * Math.sqrt(Math.max(0.75, 1 - 6.8756e-6 * Math.min(s.h, 36089))));
const iasShown = s => s.vFalse ? 92 + 9 * Math.sin(s.t * 1.7) : s.v;
const isGP = () => S.old && (S.scn === 'fpa');
function pfdState(s, side) {
  const sp = speeds(s.conf), v = side ? s.v : iasShown(s), rev = S.scn === 'mem' && fl.on && s.t - s.ch.vm < 10, bl = Math.floor(performance.now() / 350) % 2;
  const tgt = s.vm === 'FPA' ? s.sel.fpa : s.vm === 'V/S' ? Math.asin(clamp(s.sel.vs * FT / 60 / s.V, -0.3, 0.3)) / RD : s.gam;
  return { pwr: 1, roll: s.bank * DEG, pitch: s.pitch, slip: 0, fd: s.fd && s.vm && !(rev && bl) ? 1 : 0, fdp: clamp((s.gam - tgt) * 7, -50, 50), fdr: s.l === 'HDG' ? clamp(dAng(s.psi, s.sel.hdg) * 1.5 - s.bank, -50, 50) : 0,
    ias: v, iasT: s.at || s.sel.spd ? s.sel.spd : null, spdMan: true, vmax: s.conf ? CF[s.conf].vfe : 350, vls: sp.vls, trend: 0, mach: s.h > 20000 ? machNow(s) : 0, alt: s.h, altT: s.sel.alt, altMan: true, gnd: 0, vs: s.vs, hdg: s.psi, trk: s.psi,
    fma: fma(s).map(c => c.map(r => [r[0], DC[r[1]], r[2]])), std: s.h > 8000, ils: null };
}
function drawPfdAll(s) {
  for (const k of [0, 1]) {
    const d = AK.DU.pfd[k]; AK.drawPFD(d, pfdState(s, k)); const x = d.x; x.textBaseline = 'middle';
    const ra = k === 0 && s.ra1 !== null ? s.ra1 : s.ra; if (ra < 2500) dtx(x, String(ra < 50 ? Math.round(ra) : Math.round(ra / 10) * 10).replace('-', '−'), 238, 356, ra < 400 ? DC.a : DC.g, 26, 'center', 700);
    if (s.warn && Math.floor(performance.now() / 300) % 2) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(183, 172, 110, 36); dtx(x, 'STALL', 238, 191, DC.r, 28, 'center', 700); }
    if (s.law === 'alt') for (const q of [-1, 1]) dtx(x, '×', 238 + q * 92, 196, DC.a, 22, 'center', 700);
    if (S.col >= 0) { x.strokeStyle = DC.y; x.lineWidth = 4; x.strokeRect([4, 106, 208, 310, 412][S.col], 5, 98, 72); }
    AK.duEnd(d);
  }
}
const RNG = { hdg: 80, wpt: 40, rwy: 20, lvl: 20, fpa: 20, scan: 20, drop: 80 };
// Wegpunkte der Situation für das ND: [Name, x, z]
const ndPts = () => fl.id === 'hdg' ? ROUTE_H : fl.id === 'wpt' ? [ROZO] : (fl.r.rte && fl.r.rte.filter(p => p.n.length > 1)) || [];
const brgTo = (s, p) => wrap(Math.atan2(p.z - s.z, p.x - s.x) / RD + fl.W.hdg0), dstTo = (s, p) => Math.hypot(p.x - s.x, p.z - s.z) / NM;
function toPoint(s) { return s.l === 'NAV' && s.rte ? s.rte[Math.min(s.leg + 1, s.rte.length - 1)] : null; }
function drawNdAll(s) {
  for (const k of [0, 1]) {
    const d = AK.DU.nd[k], x = AK.duBegin(d), CX = 256, CY = 430, R = 336, rng = RNG[fl.id] || 20, px = R / rng, hd = s.psi;
    const P_ = p => { const r = (brgTo(s, p) - hd) * DEG, q = dstTo(s, p) * px; return [CX + Math.sin(r) * q, CY - Math.cos(r) * q]; };
    x.strokeStyle = DC.w; x.lineWidth = 2.5; x.beginPath(); x.arc(CX, CY, R, -Math.PI / 2 - 0.86, -Math.PI / 2 + 0.86); x.stroke(); x.lineWidth = 1.6; x.setLineDash([7, 9]); for (const f of [0.25, 0.5, 0.75]) { x.beginPath(); x.arc(CX, CY, R * f, -Math.PI / 2 - 0.86, -Math.PI / 2 + 0.86); x.stroke(); } x.setLineDash([]);
    for (const f of [0.5, 0.75]) dtx(x, String(rng * f), CX - R * f * 0.644 - 14, CY - R * f * 0.765 + 4, DC.c, 15, 'center', 500);
    for (let a = Math.ceil((hd - 49) / 5) * 5; a <= hd + 49; a += 5) { const r = (a - hd - 90) * DEG, l = a % 10 ? 9 : 16, c = Math.cos(r), n = Math.sin(r); dseg(x, [[CX + R * c, CY + R * n], [CX + (R - l) * c, CY + (R - l) * n]], DC.w, 2.5); if (a % 10 === 0) dtx(x, String(wrap(a) / 10), CX + (R - 34) * c, CY + (R - 34) * n, DC.w, a % 30 ? 17 : 22, 'center', 600); }
    dseg(x, [[CX, CY - R - 16], [CX, CY - R + 16]], DC.y, 4);
    x.save(); x.beginPath(); x.rect(0, 74, 512, CY - 34); x.clip();
    // aktive Strecke grün, gewählter Kurs gestrichelt, vorgewählte Strecke hellblau
    const nav = s.l === 'NAV' && s.rte; if (s.rte) { const L = s.rte.slice(nav ? s.leg : 0).map(P_); if (nav && fl.id !== 'lvl') L[0] = [CX, CY]; x.setLineDash(nav ? [] : [10, 8]); dseg(x, L, nav ? DC.g : s.aL ? DC.c : '#c8ced6', 3); x.setLineDash([]); }
    if (!nav) { const b = s.l === 'HDG' || s.l === 'TRK' ? s.sel.hdg : s.psi, r = (b - hd) * DEG; dseg(x, [[CX, CY], [CX + Math.sin(r) * R, CY - Math.cos(r) * R]], DC.g, 2.5); }
    const pts = ndPts().slice(); if (s.l === 'NAV' && fl.id === 'wpt' && fl.on && toPoint(s) && !pts.includes(toPoint(s))) pts.push(toPoint(s));
    pts.forEach(p => { const q = P_(p); if (Math.hypot(q[0] - CX, q[1] - CY) > R + 60) return; const c = toPoint(s) === p ? DC.w : DC.g; x.save(); x.translate(q[0], q[1]); x.rotate(Math.PI / 4); x.strokeStyle = c; x.lineWidth = 2.5; x.strokeRect(-6, -6, 12, 12); x.restore(); dtx(x, p.n, q[0] + 14, q[1] - 12, c, 18, 'left', 600); });
    if (s.l === 'HDG' || s.l === 'TRK') { const r = (dAng(hd, s.sel.hdg) - 90) * DEG; if (Math.abs(dAng(hd, s.sel.hdg)) < 49) { x.save(); x.translate(CX + R * Math.cos(r), CY + R * Math.sin(r)); x.rotate(r + Math.PI / 2); AK.tri(x, 0, 0, -10, -18, 10, -18, DC.c, false); x.restore(); } }
    x.restore();
    x.strokeStyle = DC.y; x.lineWidth = 4; x.beginPath(); x.moveTo(CX, CY - 22); x.lineTo(CX, CY + 24); x.moveTo(CX - 22, CY - 4); x.lineTo(CX + 22, CY - 4); x.moveTo(CX - 9, CY + 20); x.lineTo(CX + 9, CY + 20); x.stroke();
    dtx(x, 'GS', 10, 20, DC.w, 17); dtx(x, String(Math.round(tasOf(s))), 40, 20, DC.g, 21, 'left', 600); dtx(x, 'TAS', 100, 20, DC.w, 17); dtx(x, String(Math.round(tasOf(s))), 140, 20, DC.g, 21, 'left', 600);
    const p = toPoint(s) || (s.aL && s.rte ? s.rte[1] : null); if (p && p.n.length > 0) { dtx(x, p.n, 498, 20, DC.w, 19, 'right', 600); dtx(x, String(Math.round(brgTo(s, p))).padStart(3, '0') + '°', 498, 44, DC.g, 19, 'right', 600); dtx(x, String(Math.round(dstTo(s, p))), 462, 68, DC.g, 20, 'right', 600); dtx(x, 'NM', 498, 68, DC.c, 16, 'right'); }
    if (fl.id === 'hdg') { const xt = Math.abs(s.z) / NM; dtx(x, f1(xt) + (s.z > 0 ? 'R' : 'L'), CX + 40, CY + 6, DC.w, 18, 'left', 600); }
    AK.duEnd(d);
  }
}
const OR = '#ffab2e', ORD = '#3a2508', FCW = [[0, 200], [212, 412], [424, 744], [756, 1024]];
const vsWin = s => s.vm === 'FPA' ? (s.sel.fpa < 0 ? '−' : '+') + Math.abs(s.sel.fpa).toFixed(1) : s.vm === 'V/S' ? (s.sel.vs < 0 ? '−' : '+') + String(Math.abs(Math.round(s.sel.vs / 100))).padStart(2, '0') + (isGP() ? '' : 'oo') : '-----';
function drawFcuAll(s) {
  const d = AK.DU.fcu, x = AK.duBegin(d), tr = s.vm === 'FPA' || s.l === 'TRK', lab = (t, px, on) => dtx(x, t, px, 22, on ? OR : ORD, 20, 'center', 600), big = (t, px) => dtx(x, t, px, 82, OR, 58, 'center', 600);
  FCW.forEach(w => { x.fillStyle = '#100c06'; x.fillRect(w[0], 0, w[1] - w[0], 128); });
  lab('SPD', 50, true); big(String(Math.round(s.sel.spd)), 100); lab('HDG', 250, !tr); lab('TRK', 308, tr); lab('LAT', 376, true); if (s.l === 'NAV') { big('---', 300); x.fillStyle = OR; x.beginPath(); x.arc(382, 82, 9, 0, TAU); x.fill(); } else big(String(Math.round(s.sel.hdg)).padStart(3, '0'), 312);
  lab('ALT', 470, true); lab('LVL/CH', 620, true); big(String(Math.round(s.sel.alt)).padStart(5, '0'), 570); lab('V/S', 800, !tr); lab('FPA', 860, tr); big(vsWin(s), 890); AK.duEnd(d);
}
function drawOther(s) {
  const n = clamp(s.thr, 0.2, 1) * 0.96, q = [[0, 0], [18, 0], [18, 10], [22, 14], [22, 21], [27, 25]][s.conf], lm = { TOGA: ['TOGA', '92.4%'], MCT: ['FLX', '84.0%'] }[s.lvr] || ['CLB', '86.1%'];
  const memo = s.law === 'alt' ? [['F/CTL ALTN LAW', DC.a], ['AUTO FLT AP OFF', DC.r], ['A/THR OFF', DC.a]] : s.gear && s.h < 2500 ? [['LDG GEAR DN', DC.g], ['SIGNS ON', DC.g], ['FLAPS SET', DC.g]] : [['SEAT BELTS', DC.g]];
  AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [n, n], n2: [0.62 + s.thr * 0.36, 0.62 + s.thr * 0.36], thr: ({ IDLE: 0, CL: 0.74, MCT: 0.87, TOGA: 1 })[s.lvr] || 0.74, lim: lm, fob: 7400, slat: q[0] / 27, flap: q[1] / 25, conf: s.conf ? CF[s.conf].n : '0', memo });
  AK.drawSD(AK.DU.sd, { pwr: 1, page: 'hyd', hyd: [3000, 3000, 3000], ptu: 0, rat: 0, eng: [1, 1], bluePump: 1, yelec: 0, tat: 12, sat: 5, gw: 64000 });
  AK.drawISIS(AK.DU.isis, Object.assign(pfdState(s, 1), {}));
}
let lastScr = 0, lastSlow = 0;
function drawScreens(now) { if (now - lastScr < 100) return; lastScr = now; const s = fl.r; drawPfdAll(s); if (now - lastSlow < 300) return; lastSlow = now; drawNdAll(s); drawFcuAll(s); drawOther(s); }

/* ---------- FMA-Tafel oben rechts: fünf Spalten jetzt, darunter was die Crew erwartet, dazu die Werte am FCU ---------- */
const COLN = ['Thrust', 'Vertical', 'Lateral', 'Approach', 'Engaged'];
const COLT = ['Column 1, thrust: what the autothrust is doing', 'Column 2, vertical: how the aircraft climbs or descends', 'Column 3, lateral: where it turns', 'Column 4, approach capability', 'Column 5, what is engaged: AP, FD, A/THR'];
// Vergleich: Text je Spalte; unterscheidet sich die erwartete Anzeige, wird die Spalte rot unterlegt
const colKey = c => c.map(r => r[0]).join('/');
function fmaRow(s, o) { const A = fma(s), B = o ? fma(o) : null; return A.map((c, i) => `<i class="${B && colKey(c) !== colKey(B[i]) ? 'df' : ''}${S.col === i && !o ? ' hl' : ''}">${c.filter(r => r[0]).map(r => `<b class="${r[1]}${r[2] && !o ? ' bx' : ''}">${r[0]}</b>`).join('') || '<b>&nbsp;</b>'}</i>`).join(''); }
const fcuCells = s => [['SPD', Math.round(s.sel.spd)], [s.l === 'TRK' ? 'TRK' : 'HDG', s.l === 'NAV' ? '---' : String(Math.round(s.sel.hdg)).padStart(3, '0') + '°'], ['ALT', fmt(s.sel.alt)], [s.vm === 'FPA' ? 'FPA' : 'V/S', vsWin(s).replace('oo', '00').replace('-----', '- - -')]];
function updFma() {
  const s = fl.r, w = $('#fma'), ex = ghostOn() && !['scan', 'lvl', 'rwy'].includes(fl.id) && fl.on; setOut('#fmR', fmaRow(s, null)); $('#fmX').hidden = !ex; if (ex) setOut('#fmG', fmaRow(fl.g, fl.r));
  const nv = fl.id === 'wpt' && (S.mode !== 'game' || S.shown) && toPoint(s) ? `<span class="${ex && toPoint(s) !== toPoint(fl.g) ? 'df' : ''}"><small>DIR TO</small>${toPoint(s).n} · ${Math.round(dstTo(s, toPoint(s)))} NM</span>` : '';
  setOut('#fcR', nv || fcuCells(s).map(([k, v], i) => `<span${i === 3 && S.scn === 'fpa' && fl.on ? ' class="up"' : ''}><small>${k}</small>${v}</span>`).join('')); w.classList.toggle('nav', !!nv);
}
