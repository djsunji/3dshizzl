// Ein Flug: die Bahn und dahinter die aufgezeichnete Messgrösse als stehende Kurve mit den drei Schwellen. Der Teil über der Schwelle ist
// gefärbt, ein Feld dahinter zeigt das erkannte Ereignis (nur wenn es lange genug dauert).
const PAR = {
  spd: { n: 'Speed', u: ' kt', lo: 120, hi: 200, ev: 'spd', w: [1000, 50], lim: () => EVT[EI.spd].lim.map(v => VAPP + v), f: v => Math.round(v) + ' kt' },
  vs: { n: 'Sink rate', u: ' ft/min', lo: 0, hi: 2100, ev: 'vs', w: [1000, 50], lim: () => EVT[EI.vs].lim, f: v => fmt(Math.round(v / 10) * 10) + ' ft/min' },
  path: { n: 'Glide slope', u: ' dot', lo: -3, hi: 3, ev: 'path', w: [1000, 200], sym: true, lim: () => EVT[EI.path].lim, f: v => (Math.abs(v) < 0.05 ? 'on path' : Math.abs(v).toFixed(1) + ' dot ' + (v > 0 ? 'high' : 'low')) },
  loc: { n: 'Localizer', u: ' dot', lo: -3, hi: 3, ev: 'loc', w: [1000, 100], sym: true, lim: () => EVT[EI.loc].lim, f: v => (Math.abs(v) < 0.05 ? 'on course' : Math.abs(v).toFixed(1) + ' dot ' + (v > 0 ? 'right' : 'left')) },
  n1: { n: 'Thrust N1', u: ' %', lo: 20, hi: 100, ev: 'thr', w: [500, 60], rev: true, dur: 5, lim: () => EVT[EI.thr].lim, f: v => Math.round(v) + ' %' } };
const recV = (r, p) => recorded(FL, r, p, GLX), overL = (P, v) => { const e = EVT[EI[P.ev]], q = P.ev === 'spd' ? v - VAPP : P.sym ? Math.abs(v) : v; return lvl(e, q); };
// Zeiten über der Schwelle: { t0, t1, l (höchste Stufe, die lange genug gehalten wird), hit }
function runsOf(F, p, gl, dur) {
  const P = PAR[p], D_ = P.dur && dur >= 3 ? P.dur : dur, R = []; for (let L = 1; L <= 3; L++) { let a = null; const end = r => { if (a) { R.push({ t0: a.t, t1: r.t, l: L, hit: r.t - a.t >= D_ - 0.01 }); a = null; } }; for (const r of F.S) { const h = r.ft - THR_FT, ok = r.ph === 'app' && (!S.win || h <= P.w[0]) && h >= P.w[1] && overL(P, recorded(F, r, p, gl)) >= L; if (ok && !a) a = r; else if (!ok) end(r); } }
  return R;
}
let RUNS = [];
const WZ = 0.4, WH = 0.5, WY = THR_EL + 0.05, FGR = group(scene), WALL = group(FGR), wY = (P, v) => WY + clamp((v - P.lo) / (P.hi - P.lo), 0, 1) * WH;
const WBG = new T.Mesh(new T.BufferGeometry(), flat('#0b1a33', 0.62)), WCV = tubes(4.6), WLM = tubes(2.6), WFI = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide })), WEV = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide }));
[WBG, WEV, WFI, WLM, WCV].forEach((m, i) => { m.renderOrder = 3 + i; m.frustumCulled = false; m.raycast = () => {}; WALL.add(m); });
const WDT = mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({ color: '#ffffff' }), WALL), WLK = tubes(1.6); WLK.renderOrder = 8; WALL.add(WLK); WDT.renderOrder = 9;
const PTH = tubes(4), PCU = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.15, depthWrite: false, side: T.DoubleSide })), CHN = tubes(1.4); PTH.renderOrder = 8; PCU.renderOrder = 3; PCU.frustumCulled = false; PCU.raycast = () => {}; FGR.add(PTH, PCU, CHN); CHN.renderOrder = 5;
{ const x0 = THR27.x + 0.12, x1 = THR27.x + 6.6 * NMK; tubeGeo([[-1, -1], [-1, 1], [1, 1], [1, -1]].map(c => ({ p: seg(V(x0, GPY(x0, c[1]), GPZ(x0, c[0])), V(x1, GPY(x1, c[1]), GPZ(x1, c[0])), 60), c: '#ffffff', a: 0.55, a1: 0.3 })), CHN.geometry); }
let KT_ = [], KI = [], wKey = '';
function buildFlight() {
  const F = FL, P = PAR[S.par], k = [FL_N, S.par, S.dur, S.win, S.gl].join(); if (k === wKey) return; wKey = k; RUNS = runsOf(F, S.par, GLX, S.dur);
  const R = F.S.filter((r, i) => (r.nm < 6.6 && r.ph !== 'roll' || r.ph === 'roll') && (i % 2 === 0 || GLX)), A = R.filter(r => r.ph !== 'roll'), c3 = new T.Color(), lines = [], pl_ = [], fp = [], fc = [], cp = [], cc = []; KT_ = []; KI = [];
  const lv = r => { let l = 0; for (const q of RUNS) if (r.t >= q.t0 && r.t < q.t1 && (q.hit || q.l > 0)) l = Math.max(l, q.l); return l; }; let cur = null, prev = null, cu2 = null, n = 0; const base = P.sym ? wY(P, 0) : WY;
  for (const r of R) {
    const l = r.ph === 'roll' ? 0 : lv(r), roll = r.ph === 'roll', p = V(r.x, Y(r.ft) + GH, r.z), w = roll ? null : V(r.x, wY(P, recV(r, S.par)), WZ), c = roll ? '#94a3b8' : l ? LC[l] : '#7dd3fc', c2 = roll ? '#94a3b8' : l ? LC[l] : '#dbeafe';
    if (prev && p.distanceTo(prev.p) < 0.002) continue; if (!cu2 || cu2.c !== c2) { cu2 = { p: prev ? [prev.p, p] : [p], c: c2 }; pl_.push(cu2); } else cu2.p.push(p);
    if (w) { if (!cur || cur.c !== c) { cur = { p: prev && prev.w ? [prev.w, w] : [w], c }; lines.push(cur); } else cur.p.push(w); if (prev && prev.w) { c3.set(c); for (const v of [[prev.w.x, base], [prev.w.x, prev.w.y], [w.x, w.y], [prev.w.x, base], [w.x, w.y], [w.x, base]]) { fp.push(v[0], v[1], WZ - 0.0005); fc.push(c3.r, c3.g, c3.b); } } }
    if (prev) { c3.set(c2); const g0 = hAt(prev.p.x, prev.p.z), g1 = hAt(p.x, p.z), a = prev.p; for (const v of [[a.x, a.y, a.z], [p.x, p.y, p.z], [p.x, g1, p.z], [a.x, a.y, a.z], [p.x, g1, p.z], [a.x, g0, a.z]]) { cp.push(...v); cc.push(c3.r, c3.g, c3.b); } n++; } KT_.push(r.t); KI.push(n); prev = { p, w };
  }
  const fix = L => L.filter(l => l.p.length > 1), set = (m, p, c) => { m.geometry.dispose(); const g = m.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (c) g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); };
  tubeGeo(fix(lines), WCV.geometry); tubeGeo(fix(pl_), PTH.geometry); set(WFI, fp, fc); set(PCU, cp, cc); FL.nW = A.length;
  const xa = THR27.x + 6.6 * NMK, xb = THR27.x - 0.1; WBG.geometry.dispose(); WBG.geometry = quads([[V(xa, WY - 0.01, WZ + 0.002), V(xa, WY + WH + 0.01, WZ + 0.002), V(xb, WY + WH + 0.01, WZ + 0.002), V(xb, WY - 0.01, WZ + 0.002)]]);
  const w0 = S.win ? xAt(P.w[0]) : xa, w1 = xAt(P.w[1]), Ls = []; P.lim().forEach((v, i) => { for (const s of P.sym ? [1, -1] : [1]) Ls.push({ p: seg(V(w0, wY(P, v * s), WZ - 0.001), V(w1, wY(P, v * s), WZ - 0.001), 60), c: LC[i + 1] }); }); Ls.push({ p: [V(w0, WY, WZ - 0.001), V(w0, WY + WH, WZ - 0.001)], c: '#ffffff', a: 0.7, dash: 14 }, { p: seg(V(xa, base, WZ - 0.001), V(xb, base, WZ - 0.001), 60), c: '#8aa0c4', a: 0.7 }); tubeGeo(Ls, WLM.geometry);
  RUNS.sort((a, b) => a.t1 - b.t1); const ep = [], ec = []; for (const q of RUNS) if (q.hit) { const a = at(F, q.t0).x, b = at(F, q.t1).x; c3.set(LC[q.l]); for (const v of [[a, WY], [a, WY + WH], [b, WY + WH], [a, WY], [b, WY + WH], [b, WY]]) { ep.push(v[0], v[1], WZ + 0.001); ec.push(c3.r, c3.g, c3.b); } } set(WEV, ep, ec);
}
const evHit = () => RUNS.filter(q => q.hit && q.t0 + Math.max(S.dur, 0.2) <= S.t).reduce((a, q) => (!a || q.l > a.l ? q : a), null);
function drawFlight() {
  const on = S.sc === 'flight'; FGR.visible = on; if (!on) { OWN.visible = OWNSH.visible = false; return; } OWN.visible = true; buildFlight(); const cab = inCab(S.view); let lo = 0, hi = KT_.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (KT_[m] <= S.t) lo = m; else hi = m - 1; } const n = KI[lo] || 0, nw = Math.min(n, FL.nW - 1);
  PTH.geometry.setDrawRange(0, n * SIDES * 6); PCU.geometry.setDrawRange(0, n * 6); PCU.visible = S.view === 'fmap'; PTH.visible = !cab && S.view !== 'graph'; CHN.visible = !cab && S.view !== 'graph'; WCV.geometry.setDrawRange(0, nw * SIDES * 6); WFI.geometry.setDrawRange(0, nw * 6);
  WALL.visible = S.wall && S.view === 'graph'; if (!WALL.visible) return; const P = PAR[S.par], a = S.ac, r = a.ph === 'roll' ? at(FL, FL.P.td - 0.2) : a, y = wY(P, recV(r, S.par)); WDT.position.set(r.x, y, WZ - 0.004); WDT.scale.setScalar(camera.position.distanceTo(WDT.position) * PX.k * 6.5);
  tubeGeo([{ p: [V(r.x, WY, WZ - 0.002), V(r.x, WY + WH, WZ - 0.002)], c: '#ffffff', a: 0.55 }], WLK.geometry);
  WEV.geometry.setDrawRange(0, RUNS.filter(q => q.hit && q.t1 <= S.t).length * 6);
}
// Das Flugzeug bleibt im Bild erkennbar
function scaleOwn() { const m = S.view === 'graph' || S.view === 'fmap' ? clamp(camera.position.distanceTo(OWN.position) * PX.k * 84 / LEN, 1, 30) : 1, low = sstep(0, 0.2, Y(S.ac.ft - THR_FT)); OWN.scale.setScalar(lerp(Math.min(m, 4), m, low)); }
