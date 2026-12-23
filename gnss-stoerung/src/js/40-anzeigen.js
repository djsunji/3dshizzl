// Anzeigen: PFD, ND aus Sicht des FMS (nicht der Wirklichkeit), ECAM, dazu die Tafel «Cross-check» mit dem Vergleich der Quellen und den Empfangsbalken.
const DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', m: '#ff55ee', w: '#f1f3f5', y: '#ffdf1f' }, dtx = AK.tx, dseg = AK.seg;
const iasOf = s => s.D.ground ? 0 : s.h > 20000 ? 262 : s.V / KT * 0.985, blink = p => Math.floor(performance.now() / (p || 350)) % 2;
const raOf = s => Math.max(0, s.h - hgt(s.x, s.z) / FT - 8);
function pfdState(s) {
  const ap = s.D.app, ga = s.ga, ilsOn = ap === 'ils' && !ga, W = s.D.ground, r = ap ? alongRwy(s.x, s.z) : null, ld = r ? r.r / Math.max(300, -r.a + RWYL) / DEG : 0;
  const lat = W ? '' : ga ? 'GA TRK' : ap === 'ils' ? 'LOC' : ap ? 'FINAL APP' : s.lat, vm = W ? '' : ga ? 'SRS' : ap === 'ils' ? 'G/S' : ap ? '' : Math.abs(s.vs) > 300 ? 'V/S' : 'ALT CRZ';
  const fma = [[[W ? '' : ga ? 'MAN TOGA' : 'SPEED', ga ? DC.w : DC.g]], [[vm, DC.g]], [[lat, DC.g]], [[ilsOn ? 'CAT 3' : '', DC.w], [ilsOn ? 'DUAL' : '', DC.w]], [[W ? '' : 'AP1', DC.w], ['1FD2', DC.w], [W ? '' : 'A/THR', DC.w]]];
  return { pwr: 1, roll: s.bank * DEG, pitch: pitchOf(s), slip: 0, fd: 1, fdp: 0, fdr: 0, ias: iasOf(s), iasT: ap ? 138 : W ? null : 262, spdMan: false, vmax: s.conf ? 190 : 285, vls: s.conf ? 128 : 215, trend: 0, mach: s.h > 20000 ? 0.78 : 0, alt: s.h, altT: ap ? 3500 : W ? null : 35000, altMan: true, gnd: 0, vs: s.vs || 0, hdg: s.psi, trk: s.psi, fma, std: s.h > 8000, ils: null, ld, ilsOn };
}
function drawPfdAll(s) {
  const q = pfdState(s); for (const k of [0, 1]) {
    const d = AK.DU.pfd[k]; AK.drawPFD(d, q); const x = d.x; x.textBaseline = 'middle'; const ra = raOf(s);
    if (ra < 2500 && !s.D.ground) dtx(x, String(ra < 50 ? Math.round(ra) : Math.round(ra / 10) * 10), 238, 356, ra < 400 ? DC.a : DC.g, 26, 'center', 700);
    if (q.ilsOn) { for (const i of [-2, -1, 1, 2]) { x.strokeStyle = DC.w; x.lineWidth = 2; x.beginPath(); x.arc(238 + i * 34, 392, 4, 0, TAU); x.stroke(); x.beginPath(); x.arc(360, 250 + i * 40, 4, 0, TAU); x.stroke(); } dseg(x, [[238, 382], [238, 402]], DC.y, 3); dseg(x, [[351, 250], [369, 250]], DC.y, 3); const dm = (a, b) => { x.strokeStyle = DC.m; x.lineWidth = 3; x.beginPath(); x.moveTo(a - 9, b); x.lineTo(a, b - 7); x.lineTo(a + 9, b); x.lineTo(a, b + 7); x.closePath(); x.stroke(); }; dm(238 - clamp(q.ld / 0.8, -2, 2) * 34, 392); dm(360, 250); dtx(x, 'ILS22', 30, 484, DC.m, 17, 'left', 600); }
    if (s.D.app === 'rnp' && !s.ga && !primary(s)) { x.fillStyle = '#000'; x.fillRect(120, 446, 240, 28); dtx(x, 'GPS PRIMARY LOST', 238, 460, DC.a, 22, 'center', 700); }
    if (s.warn && blink(300)) { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(158, 296, 160, 40); dtx(x, 'PULL UP', 238, 317, DC.r, 34, 'center', 700); }
    AK.duEnd(d);
  }
}
// ND: Bild rund um die Position, die das FMS glaubt. Geländefarben kommen aus der GPS-Lage im TAWS.
const ndTerr = s => s.terr && s.gps.st !== 'jam' && (s.D.app || s.gps.st === 'spoof' && s.D.kind !== 'drag');
function drawNdAll(s) {
  const f = s.fms, g = s.gps, rng = s.D.app ? 10 : s.D.ground ? 20 : 80;
  for (const k of [0, 1]) {
    const d = AK.DU.nd[k], x = AK.duBegin(d), CX = 256, CY = 430, R = 336, px = R / rng, hd = s.psi, P_ = p => { const r = (brg(f, p) - hd) * DEG, q = dist(f, p) / NM * px; return [CX + Math.sin(r) * q, CY - Math.cos(r) * q]; };
    if (ndTerr(s) && k === (ndTerr(s) ? k : 0)) { const h = (g.st === 'spoof' ? g.h : s.h) * FT, st = 9; for (let j = 0; j < 38; j++) for (let i = -26; i <= 26; i++) { const dx = i * st, dy = j * st, q = Math.hypot(dx, dy); if (q > R || Math.abs(dx) > dy * 1.15 + 6) continue; const a = (hd - 90) * DEG, u = dy / px * NM, v = dx / px * NM, e = hgt(g.x + Math.cos(a) * u - Math.sin(a) * v, g.z + Math.sin(a) * u + Math.cos(a) * v), D = (e - h) / FT; if (e < 1 || D < -2000) continue; x.fillStyle = D > 2000 ? '#ff2d22' : D > -500 ? D > 1000 ? '#e8b400' : '#b89000' : '#1c8f35'; if ((i + j) % 2 && D < 1000) continue; x.fillRect(CX + dx - 3, CY - dy - 3, D > 2000 ? 8 : 5, D > 2000 ? 8 : 5); } dtx(x, 'TERR', 498, 470, DC.c, 17, 'right', 600); }
    x.strokeStyle = DC.w; x.lineWidth = 2.5; x.beginPath(); x.arc(CX, CY, R, -Math.PI / 2 - 0.86, -Math.PI / 2 + 0.86); x.stroke(); x.lineWidth = 1.6; x.setLineDash([7, 9]); for (const q of [0.25, 0.5, 0.75]) { x.beginPath(); x.arc(CX, CY, R * q, -Math.PI / 2 - 0.86, -Math.PI / 2 + 0.86); x.stroke(); } x.setLineDash([]);
    for (const q of [0.5, 0.75]) dtx(x, String(rng * q), CX - R * q * 0.644 - 14, CY - R * q * 0.765 + 4, DC.c, 15, 'center', 500);
    for (let a = Math.ceil((hd - 49) / 5) * 5; a <= hd + 49; a += 5) { const r = (a - hd - 90) * DEG, l = a % 10 ? 9 : 16, c = Math.cos(r), n = Math.sin(r); dseg(x, [[CX + R * c, CY + R * n], [CX + (R - l) * c, CY + (R - l) * n]], DC.w, 2.5); if (a % 10 === 0) dtx(x, String(wrap(a) / 10), CX + (R - 34) * c, CY + (R - 34) * n, DC.w, a % 30 ? 17 : 22, 'center', 600); }
    dseg(x, [[CX, CY - R - 16], [CX, CY - R + 16]], DC.y, 4);
    x.save(); x.beginPath(); x.rect(0, 74, 512, CY - 34); x.clip(); const wp = (p, n, c) => { const q = P_(p); if (Math.hypot(q[0] - CX, q[1] - CY) > R + 40) return; x.save(); x.translate(q[0], q[1]); x.rotate(Math.PI / 4); x.strokeStyle = c; x.lineWidth = 2.5; x.strokeRect(-6, -6, 12, 12); x.restore(); dtx(x, n, q[0] + 14, q[1] - 12, c, 18, 'left', 600); };
    if (s.D.rte) { const L = s.D.rte.slice(s.leg), nav = s.lat === 'NAV'; x.setLineDash(nav ? [] : [10, 8]); dseg(x, L.map(P_), DC.g, 3); x.setLineDash([]); L.forEach((p, i) => { if (i) wp(p, p.n, i === 1 ? DC.w : DC.g); }); if (!nav) { const r = (s.selH - hd) * DEG; dseg(x, [[CX, CY], [CX + Math.sin(r) * R, CY - Math.cos(r) * R]], DC.c, 2.5); } }
    else { const e = E22, u = (RWYH - 90) * DEG, a0 = { x: T22.x - Math.cos(u) * 18000, z: T22.z - Math.sin(u) * 18000 }; if (s.D.app) dseg(x, [P_(a0), P_(T22)], DC.g, 3); dseg(x, [P_(T22), P_(e)], DC.w, 7); dtx(x, '22', P_(T22)[0] + 16, P_(T22)[1], DC.w, 17, 'left', 600); if (s.D.ground) wp(BEY, 'BEIRUT', DC.w); wp(DME.LCA, 'LCA', DC.g); }
    x.restore(); x.strokeStyle = DC.y; x.lineWidth = 4; x.beginPath(); x.moveTo(CX, CY - 22); x.lineTo(CX, CY + 24); x.moveTo(CX - 22, CY - 4); x.lineTo(CX + 22, CY - 4); x.moveTo(CX - 9, CY + 20); x.lineTo(CX + 9, CY + 20); x.stroke();
    const gs = (g.st === 'spoof' && s.D.kind !== 'drag' && f.src === 'GPS' ? g.gs : s.V) / KT; dtx(x, 'GS', 10, 20, DC.w, 17); dtx(x, String(Math.round(gs)), 40, 20, DC.g, 21, 'left', 600); dtx(x, 'TAS', 100, 20, DC.w, 17); dtx(x, String(Math.round(s.V / KT)), 140, 20, DC.g, 21, 'left', 600);
    if (s.D.rte) { const p = s.D.rte[s.leg + 1]; dtx(x, p.n, 498, 20, DC.w, 19, 'right', 600); dtx(x, String(Math.round(brg(f, p))).padStart(3, '0') + '°', 498, 44, DC.g, 19, 'right', 600); dtx(x, String(Math.round(dist(f, p) / NM)), 462, 68, DC.g, 20, 'right', 600); dtx(x, 'NM', 498, 68, DC.c, 16, 'right'); }
    // Rohdaten: VOR/DME LCA, unabhängig vom GPS
    dtx(x, 'VOR1', 10, 452, DC.w, 16); dtx(x, 'LCA', 10, 474, DC.w, 18, 'left', 600); dtx(x, f1(dist(s, DME.LCA) / NM), 10, 496, DC.g, 19, 'left', 600); dtx(x, 'NM', 70, 496, DC.c, 15); { const r = (brg(s, DME.LCA) - hd - 90) * DEG, c = Math.cos(r), n = Math.sin(r); if (!s.D.ground) { dseg(x, [[CX + c * 60, CY + n * 60], [CX + c * (R - 44), CY + n * (R - 44)]], 'rgba(241,243,245,.55)', 2); AK.tri(x, CX + c * (R - 30), CY + n * (R - 30), CX + c * (R - 48) - n * 8, CY + n * (R - 48) + c * 8, CX + c * (R - 48) + n * 8, CY + n * (R - 48) - c * 8, DC.w, false); } }
    if (!primary(s)) { x.fillStyle = '#000'; x.fillRect(148, 480, 216, 28); x.strokeStyle = DC.a; x.lineWidth = 2; x.strokeRect(148, 480, 216, 28); dtx(x, 'GPS PRIMARY LOST', 256, 495, DC.a, 20, 'center', 700); }
    AK.duEnd(d);
  }
}
function drawOther(s) {
  const n = s.ga ? 0.93 : s.D.app ? 0.46 : s.D.ground ? 0.2 : 0.84, q = [[0, 0], [18, 0], [18, 10], [22, 14], [22, 21], [27, 25]][s.conf];
  AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [n, n], n2: [0.62 + n * 0.32, 0.62 + n * 0.32], thr: s.ga ? 1 : 0.74, lim: s.ga ? ['TOGA', '93.1%'] : ['CLB', '86.1%'], fob: 7400, slat: q[0] / 27, flap: q[1] / 25, conf: s.conf ? ['', '1', '1+F', '2', '3', 'FULL'][s.conf] : '0', memo: ecam(s).map(m => [m[0], DC[m[1]]]) });
  AK.drawSD(AK.DU.sd, { pwr: 1, page: 'hyd', hyd: [3000, 3000, 3000], ptu: 0, rat: 0, eng: [1, 1], bluePump: 1, yelec: 0, tat: s.h > 20000 ? -24 : 16, sat: s.h > 20000 ? -52 : 13, gw: 68000 }); AK.drawISIS(AK.DU.isis, pfdState(s));
  const d = AK.DU.fcu, x = AK.duBegin(d), OR = '#ffab2e', big = (t, px) => dtx(x, t, px, 82, OR, 58, 'center', 600); [[0, 200], [212, 412], [424, 744], [756, 1024]].forEach(w => { x.fillStyle = '#100c06'; x.fillRect(w[0], 0, w[1] - w[0], 128); }); [['SPD', 50], ['HDG', 250], ['ALT', 470], ['V/S', 800]].forEach(l => dtx(x, l[0], l[1], 22, OR, 20, 'center', 600)); big('---', 100); big(s.lat === 'HDG' ? String(s.selH).padStart(3, '0') : '---', 312); big(s.D.app ? '03500' : '35000', 570); big('-----', 890); AK.duEnd(d);
}
let lastScr = 0, lastSlow = 0;
function drawScreens(now) { if (now - lastScr < 110) return; lastScr = now; drawPfdAll(fl); if (now - lastSlow < 320) return; lastSlow = now; drawNdAll(fl); drawOther(fl); }

/* ---------- Tafel oben rechts ---------- */
const ROWS = { norm: 'sat pos nav clk ads taws', jam: 'sat nav dme clk ads taws', out: 'sat pos nav clk ads taws', jump: 'pos nav alt gs clk ads taws', circ: 'pos nav alt gs clk ads', drag: 'pos dme nav alt gs clk', gnd: 'pos nav clk ads', rnp: 'sat nav ads taws', ils: 'pos nav alt clk ads taws' };
const GROWS = 'pos dme nav alt gs clk ads';
const cCol = cn => cn < CN_LOSS ? COL.bad : cn < 35 ? '#f0a21e' : COL.ok;
function barsHtml(s) { const st = s.gps.st, b = bars(s); return `<div class="bars" role="img" aria-label="Signal of eight satellites">${b.map(v => `<i style="height:${clamp((v - 8) / 44 * 100, 3, 100).toFixed(0)}%;background:${st === 'spoof' ? COL.gps : cCol(v)}"></i>`).join('')}<u style="bottom:${((CN_LOSS - 8) / 44 * 100).toFixed(0)}%"></u></div><p class="bn">${st === 'spoof' ? 'All bars equally high: false signals' : st === 'jam' ? 'Below the line: signal lost' : b.filter(v => v >= CN_LOSS).length + ' satellites above the line: usable'}</p>`; }
function updChk() {
  const el = $('#chk'), rx = S.mode === 'reach', sig = S.view === 'sig' || rx, gm_ = S.mode === 'game' && !S.shown; el.hidden = S.view === 'sys'; if (el.hidden) return;
  if (sig) { const q = rx ? rxState() : null; setOut('#chH', rx ? 'At the receiver' : 'What the receiver hears'); setOut('#chB', barsHtml(fl) + (rx ? `<dl><dt>${S.rx.kind === 'jam' ? 'Noise' : 'False'} over true signal</dt><dd>${q.js > 0 ? '+' + Math.round(q.js) + ' dB' : 'weaker'}</dd><dt>GPS</dt><dd class="s${q.st === 'ok' ? 0 : 2}">${q.st === 'ok' ? 'works' : q.st === 'jam' ? 'lost' : 'spoofed'}</dd></dl>` : '')); return; }
  const c = checks(fl), k = (S.mode === 'game' ? GROWS : ROWS[fl.id]).split(' '); let L = k.map(i => c[i]); const ph = phone(); if (ph && !gm_) { const b = L.filter(r => r[3]); L = b.sort((p, q) => q[3] - p[3]).slice(0, 3); } else if (ph) L = [c.pos, c.dme, c.alt, c.clk];
  setOut('#chH', gm_ ? 'Compare the sources' : 'Cross-check'); setOut('#chB', L.length ? `<dl>${L.map(r => `<dt>${r[0]}</dt><dd class="s${gm_ ? 'x' : r[3]}">${r[1]}${r[2] ? `<small>${r[2]}</small>` : ''}</dd>`).join('')}</dl>` : '<p class="bn">All sources agree</p>');
}
