// Geteiltes Bild: links (oder oben) das Bild im Kopf der Crew, rechts (oder unten) die Wirklichkeit. Beide Teilbilder haben dieselbe Kamera
// relativ zu «ihrem» Flugzeug. Dazu Flugwege, Sollwerte, der Weg der nächsten Sekunden und die Beschriftungen je Teilbild.
controls.enabled = false; camera.far = 400; camera.near = 0.004;
let F = null, FKEY = '', FZ = null;
function flight() { const k = S.c + '/' + S.tc; if (FKEY !== k) { FKEY = k; F = runCase(S.c, S.tc); lineKey = ''; } return F; }
const fzOf = () => { if (!FZ || FZ.seed !== S.seed) FZ = freezeCase(S.seed); return FZ; };
const wid = () => (S.mode === 'case' ? S.c : 'ridge'), endT = () => (S.mode === 'case' ? flight().end : S.mode === 'crew' ? CREWT : S.mode === 'blocks' ? 1 : fzOf().T);
function acUpdate() {
  if (S.mode === 'case') { const f = flight(); S.t = clamp(S.t, 0, f.end); S.r = atT(f.R, S.t); S.m = atT(f.M, S.t); }
  else { const z = fzOf(), a = S.mode === 'freeze' || S.mode === 'quiz' ? z.at(Math.min(S.t, z.T)) : z.at(4), r = Object.assign({}, a, { x: a.x - 24, bank: 0, pitch: a.vs > 0 ? 6 : 1, gear: 0, conf: 0, n1: a.vs > 0 ? 0.86 : 0.4, gnd: 0 }); r.gnd = terFt(r.x, 0); r.agl = r.ft - r.gnd; S.r = S.m = r; S.tr = Object.assign({}, a.tr, { x: a.tr.x - 24, bank: 0, pitch: a.tr.vs > 0 ? 6 : 1 }); }
}
const kindOf = () => (S.mode === 'case' ? S.pane : 'real');

/* ---------- Aufteilung der Bühne ---------- */
// Rechtecke in CSS-Punkten: { k: mind | real | gap | cab | blocks, x, y, w, h }
let PANES = [];
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight, L = [], two = (x, y, W, H, side) => { if (side) { const a = Math.floor(W / 2); L.push({ k: 'mind', x, y, w: a - 1, h: H }, { k: 'real', x: x + a + 1, y, w: W - a - 1, h: H }); } else { const a = Math.floor(H / 2); L.push({ k: 'mind', x, y, w: W, h: a - 1 }, { k: 'real', x, y: y + a + 1, w: W, h: H - a - 1 }); } };
  if (S.mode === 'blocks') L.push({ k: 'blocks', x: 0, y: 0, w, h }); else if (S.mode === 'crew') { const b = Math.min(h * 0.5, $('#board').offsetHeight || h * 0.45); L.push({ k: 'cab', x: 0, y: b, w, h: h - b }); }
  else if (S.mode !== 'case') L.push({ k: 'real', x: 0, y: 0, w, h }); else if (S.view === 'cockpit') { const a = Math.round(h * 0.42); two(0, 0, w, a, true); L.push({ k: 'cab', x: 0, y: a + 2, w, h: h - a - 2 }); }
  else if (S.pane === 'both') two(0, 0, w, h, w / h > 1.3); else L.push({ k: S.pane, x: 0, y: 0, w, h });
  PANES = L; return L;
}

/* ---------- Linien: Weg, Sollwert, Vorausschau, Geländeprofil, Abstand ---------- */
const LN = {}; for (const [k, w, dt] of [['real', 3.2], ['mind', 3.2], ['ref', 2], ['nextR', 3], ['nextM', 3], ['gap', 2.6, true], ['prof', 2.6, true]]) { const m = tubes(w); if (dt) m.material.depthTest = false; m.renderOrder = dt ? 7 : 5; m.raycast = () => {}; scene.add(m); LN[k] = m; }
let lineKey = '', hitP = null;
const PT = (r, k) => V(r.x, Math.max(Y(r.ft), Y(r.gnd) + 0.0006) + (S.c === 'runway' ? 0.0012 : GH * 0.5) * (k || 1), r.z), thin = (L, a, b, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(PT(atT(L, lerp(a, b, i / n)))); return o; };
function refLine() {
  if (S.c === 'bulb') return [{ p: seg(V(12, Y(2000), 0), V(-42, Y(2000), 0), 60), c: '#7ee0a5', a: 0.95, dash: 220 }]; if (S.c === 'ridge') return [{ p: seg(V(-44, Y(3400), 0), V(9.6, Y(3400), 0), 60), c: '#22a35a', a: 0.95, dash: 200 }];
  if (S.c === 'taxiway') return [{ p: seg(V(0.3, Y(13), 0), V(-9, Y(13) + 9.3 * 0.0524, 0), 60), c: '#7ee0a5', a: 0.95, dash: 150 }]; const y = Y(974) + 0.0008; return [{ p: seg(V(0, y, 0), V(LEX.L22, y, 0), 40), c: '#7ee0a5', a: 0.95, dash: 60 }];
}
const NEXT = { bulb: 45, runway: 14, ridge: 60, taxiway: 14 };
// Weg der nächsten Sekunden: in der Wirklichkeit so, wie es weitergeht, im Bild der Crew so, wie sie es erwartet
function drawLines() {
  const k = [FKEY, Math.round(S.t * 4), S.lv].join('|'); if (k === lineKey) return; lineKey = k; const seen = S.m.see ? Math.min(S.t, S.tc !== null ? S.tc : 97) : S.c === 'runway' ? 0 : Math.max(0, S.t - 150); const R = F.R, M_ = F.M, t = S.t, t0 = S.c === 'runway' ? 0 : Math.max(0, t - 150), n = Math.max(2, Math.round((t - t0) / 1.2));
  tubeGeo([{ p: thin(R, t0, t, n), c: CREAL, a: 0.25, a1: 1 }], LN.real.geometry); tubeGeo([{ p: thin(M_, seen, t, n), c: CMIND, a: 0.25, a1: 1 }], LN.mind.geometry); tubeGeo(refLine(), LN.ref.geometry);
  const t1 = Math.min(F.end, t + NEXT[S.c]); hitP = F.out.dead && t1 >= F.end - 0.01 ? PT(R[R.length - 1]) : null; tubeGeo([{ p: thin(R, t, Math.max(t1, t + 0.1), 40), c: hitP ? CBAD : CREAL, a: 1, a1: 0.8, dash: 26 }], LN.nextR.geometry);
  const m = S.m, dir = dirT(m.trk), v = m.kt * KT / 1000, N = NEXT[S.c], up = S.c === 'runway' && m.ph === 'roll', P = [...Array(41)].map((_, i) => { const u = i / 40 * N; return S.m.see ? null : V(m.x + dir.x * (v * u + (up ? 0.001 * u * u : 0)), Math.max(Y(m.ft + (S.c === 'taxiway' ? m.vs / 60 * u : 0)), Y(m.gnd) + 0.001) + (up ? 0.00016 * Math.max(0, u - 9) ** 2 * 20 * 0.05 : 0), m.z + dir.z * (v * u + (up ? 0.001 * u * u : 0))); });
  tubeGeo([{ p: S.m.see ? thin(M_, t, Math.max(t1, t + 0.1), 40) : P, c: CMIND, a: 1, a1: 0.8, dash: 26 }], LN.nextM.geometry);
  const a = PT(S.r), b = PT(S.m); if (S.c === 'ridge') { const g = V(S.r.x, Y(S.r.gnd), S.r.z), q = V(S.r.x, Y(S.m.gnd), S.r.z); tubeGeo(g.distanceTo(q) > 0.002 ? [{ p: seg(q, g, 8), c: '#ffffff', a: 1 }] : [], LN.gap.geometry); } else tubeGeo(a.distanceTo(b) > 0.003 ? [{ p: seg(a, b, 8), c: '#ffffff', a: 1 }] : [], LN.gap.geometry);
  if (S.c === 'ridge') { const x0 = S.r.x - 7, x1 = S.r.x + 7, H = [...Array(141)].map((_, i) => { const x = lerp(x0, x1, i / 140); return V(x, Y(terFt(x, 0)) + 0.004, 0); }); tubeGeo([{ p: H, c: CREAL, a: 0.95 }], LN.prof.geometry); PROFM.position.set(S.r.x, Y(MINDG) + 0.003, 0); }
}
const dirT = t => ({ x: Math.sin(t * DEG), z: -Math.cos(t * DEG) });
const PROFM = tubes(2.6); PROFM.material.depthTest = false; PROFM.renderOrder = 7; tubeGeo([{ p: seg(V(-7, 0, 0), V(7, 0, 0), 30), c: CMIND, a: 0.95, dash: 60 }], PROFM.geometry); scene.add(PROFM);
const HIT = mesh(new T.RingGeometry(0.82, 1, 48), new T.MeshBasicMaterial({ color: CBAD, transparent: true, opacity: 0.9, side: T.DoubleSide, depthTest: false }), scene); HIT.renderOrder = 8; HIT.raycast = () => {};

/* ---------- Kameras: eine Umlaufbahn für beide Teilbilder ---------- */
const VBASE = { chase: { az: 158, el: 13 }, side: { az: 90, el: 7 }, above: { az: 90, el: 68 } }, CO = { az: 0, el: 0, k: 1 }, cur = { az: 90, el: 8, d: 1, w: 1, set: false };
const refFt = () => (S.c === 'bulb' ? 2000 : S.c === 'ridge' ? Math.max(3400, S.r.ft) : Math.max(S.r.ft, S.m.ft));
// Abstand (km) und Bezugshöhe der Seitenansicht, damit Flugzeug und Boden im Bild sind
function goalCam() {
  const v = S.view === 'cockpit' || S.mode !== 'case' ? 'chase' : S.view, b = VBASE[v] || VBASE.chase, ph = phone() ? 1.15 : 1; let d = v === 'chase' ? 0.15 * ph : 0.5;
  if (S.mode !== 'case') d = 0.17 * ph; else if (v === 'chase' && S.c === 'runway') d = 0.12 * ph; else if (v === 'chase' && S.c === 'taxiway') d = 0.17 * ph;
  if (v === 'side') { const g = S.c === 'ridge' ? Math.min(S.r.gnd, MINDG) : S.r.gnd, hgt = Y(Math.max(refFt() - g, 60)); d = Math.max(S.c === 'runway' ? 0.16 : 0.22, hgt * 2.3); }
  if (v === 'above') d = S.c === 'runway' ? 1.5 : S.c === 'taxiway' ? clamp(Math.abs(S.r.x - 0.5) * 0.95 + 0.4, 0.8, 5) : 1.5; return { az: b.az, el: b.el, d, w: v === 'side' ? 1 : 0, top: v === 'above' };
}
function stepCam(dt) { const g = goalCam(), k = !cur.set || dt < 0 ? 1 : 1 - Math.exp(-dt * 4.5); cur.set = true; for (const q of ['az', 'el', 'd', 'w']) cur[q] = lerp(cur[q], g[q], k); }
function placeCam(kind, p) {
  const a = kind === 'mind' ? S.m : S.r, v = S.view, top = v === 'above' && S.mode === 'case', side = v === 'side' && S.mode === 'case';
  // Von oben: fester Ausschnitt um Piste und Flugzeug, Seite: Blick quer zum Flugweg
  const hdg = top || side ? (S.c === 'bulb' ? 270 : 90) : a.trk, yMid = Y((refFt() + (S.c === 'ridge' ? Math.min(S.r.gnd, MINDG) : a.gnd)) / 2), t = V(a.x, lerp(Y(a.ft) + GH, yMid, cur.w * (S.c === 'runway' ? 0 : 1)), a.z);
  if (top && S.c === 'runway') t.set(0.55, Y(974), 0.24); if (top && S.c === 'taxiway') t.set((S.r.x + 0.5) / 2, Y(13), 0); if (kind === 'gap' && !top) { if (S.c !== 'bulb' || !side) t.set(lerp(S.r.x, S.m.x, 0.5), side ? t.y : lerp(Y(S.r.ft), Y(S.m.ft), 0.5) + GH, lerp(S.r.z, S.m.z, 0.5)); }
  const as = p.w / p.h, low = side && p.w < 700 && as > 1.4 ? 1.65 : 1, az = (hdg + (side || top ? (S.c === 'bulb' && side ? -cur.az : cur.az) : cur.az) + CO.az) * DEG, el = clamp(cur.el + CO.el, 1.5, 88) * DEG, gp = kind === 'gap' && !top && !side ? Math.max(0, V(S.r.x - S.m.x, Y(S.r.ft - S.m.ft), S.r.z - S.m.z).length() * 1.7) : 0, d = (cur.d * low + gp) * CO.k * Math.max(1, (top ? 1.5 : 1.05) / as), n = { x: Math.sin(az), z: -Math.cos(az) };
  camera.aspect = as; camera.fov = 40; camera.position.set(t.x + n.x * Math.cos(el) * d, t.y + Math.sin(el) * d, t.z + n.z * Math.cos(el) * d); const x = camera.position.x, z = camera.position.z, g = Y(gndFt(wid(), x, z, kind === 'mind' && !S.m.see)) + 0.0025; if (camera.position.y < g) camera.position.y = g; camera.up.set(0, 1, 0); camera.lookAt(t);
  camera.near = clamp(d * 0.02, 0.0025, 0.4); // Kopf und Knöpfe verdecken einen Teil: das Bild rückt in die freie Fläche
  const cs = S.mode === 'case', nar = p.w < 700, bes = cs && nar && as > 1.4, sh = (bes && side ? Math.min(0.5 * (p.foot || 0), 0.16 * p.h) : 0.5 * ((p.foot || 0) - (cs && !bes ? p.head || 0 : 0))) - (S.mode === 'freeze' && nar ? p.h * 0.17 : 0), ox = bes ? -0.42 * (p.headW || 0) : S.mode === 'freeze' && nar ? -p.w * 0.14 : 0; if (sh || ox) camera.setViewOffset(p.w, p.h, ox, sh, p.w, p.h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); setPx(p.h);
}
function setPx(h) { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); LU.uH.value = h * renderer.getPixelRatio(); }
// In der Seitenansicht ist das Flugzeug vergrössert, am Boden nähert es sich der wahren Grösse
function acScale(r, p) { if (S.mode !== 'case') return 1; const d = camera.position.distanceTo(_t.set(r.x, Y(r.ft), r.z)), want = clamp(p.h * 0.2, 52, 104) * d * PX.k / LEN, top = S.view === 'above', lim = S.view === 'side' ? 40 : top ? (S.c === 'taxiway' ? 1.6 : 60) : 1; return clamp(want * (S.view === 'side' ? lerp(0.45, 1, smooth(r.agl, 60, 900)) : 1), 1, S.c === 'runway' || S.c === 'taxiway' ? (top ? (S.c === 'runway' ? 4 : 1.6) : 1.0001) : lim); }

/* ---------- Beschriftungen je Teilbild ---------- */
const TAGS = []; function tag(k, txt, small, c, get, show, pr) { if (k === 'mr') { tag('mind', txt, small, c, get, show, pr); return tag('real', txt, small, c, get, show, pr); } const o = label(txt, small, c, get, show, pr); o.k = k; o.d.setAttribute('data-ar-keep', ''); o.d.classList.toggle('mind', c === CMIND); TAGS.push(o); return o; }
const sideV = () => S.view === 'side', isC = (...c) => () => S.mode === 'case' && c.includes(S.c), fl = r => V(r.x, Y(r.ft) + GH + LEN * 0.24 * (r.k || 1), r.z);
tag('gap', 'What the crew believes', '', CMIND, () => fl(S.m), () => S.c !== 'ridge' && !S.m.see, 1); tag('gap', 'What is real', '', CREAL, () => fl(S.r), () => S.c !== 'ridge' && !S.m.see, 1);
const GAPL = tag('gap', '', '', '#0e1b2c', () => (S.c === 'ridge' ? V(S.r.x, Y((S.r.gnd + S.m.gnd) / 2), S.r.z) : PT(S.r).lerp(PT(S.m), 0.5)), () => !S.m.see && !/^0 /.test(gapOf(S.c, S.r, S.m)), 0);
tag('gap', 'Real ground', '', CREAL, () => V(S.r.x + 2.1, Y(terFt(S.r.x + 2.1, 0)), 0), isC('ridge'), 2); tag('gap', 'Ground in the mind', '', CMIND, () => V(S.r.x - 1.2, Y(MINDG), 0), () => S.c === 'ridge' && !S.m.see, 2);
tag('mr', 'Cleared: 2,000 ft', '', '#22a35a', () => V(S.r.x - S.kx * 0.32, Y(2000), 0), () => S.c === 'bulb' && S.lv > 1 && sideV(), 3); tag('mr', '3,400 ft until Round Hill', '', '#22a35a', () => V(S.r.x + S.kx * 0.3, Y(3400), 0), () => S.c === 'ridge' && S.lv > 1 && sideV(), 3);
tag('mr', 'Runway 22', '', '#22a35a', () => V(0.42, Y(974), 0), () => S.c === 'runway' && S.view === 'above', 2); tag('real', 'Runway 26', '', CREAL, () => { const p = on26(0.75); return V(p[0], Y(974), p[1]); }, () => S.c === 'runway' && S.view === 'above', 2); tag('gap', 'Runway 26', '', CREAL, () => { const p = on26(0.75); return V(p[0], Y(974), p[1]); }, () => S.c === 'runway' && S.view === 'above', 2);
tag('mr', 'Runway 28R', '', '#22a35a', () => V(0.5, Y(13), 0), isC('taxiway'), 2); tag('gap', 'Runway 28R', '', '#22a35a', () => V(0.5, Y(13), 0), isC('taxiway'), 2); tag('real', 'Taxiway C', '', CREAL, () => V(0.2, Y(13) + 0.017, SFO.zC), isC('taxiway'), 2); tag('real', '28L closed', '', '#8796ab', () => V(0.3, Y(13), SFO.zL), () => S.c === 'taxiway' && S.lv > 1, 4); tag('mind', 'Taxiway C', '', CREAL, () => V(0.2, Y(13) + 0.017, SFO.zC), () => S.c === 'taxiway' && S.m.see, 2); tag('mind', '"Runway 28L"', '', CMIND, () => V(0.3, Y(13), SFO.zL), () => S.c === 'taxiway' && S.t > 50 && !S.m.see, 4);
tag('real', 'Hits here', '', CBAD, () => hitP || V(0, -9, 0), () => S.mode === 'case' && S.lv > 2 && !!hitP, 1);
const TRFL = tag('real', '', '', '#2563c9', () => V(S.tr.x, Y(S.tr.ft) + 0.012, S.tr.z), () => S.mode === 'freeze' && !!S.tr, 1);
const EY = (X, y, z) => { const v = P0(X, y, z); return ACF.localToWorld(v); };
tag('cab', 'Captain', '', '#2563c9', () => ACF.localToWorld(headLoc(0).add(V(0, 0.2, 0))), () => true, 1); tag('cab', 'Co-pilot', '', '#0f8a6a', () => ACF.localToWorld(headLoc(1).add(V(0, 0.2, 0))), () => true, 1);
tag('cab', 'Light bulb', '', '#b77400', () => ACF.localToWorld(BULB.clone().add(V(0, 0.05, 0))), () => S.c === 'bulb' && S.mode === 'case', 2);
const WATCH = tag('cab', 'Altimeter', '', CREAL, () => ACF.localToWorld(LOOK[gaze().watch || 'pfd'](1).add(V(0, 0.13, 0))), () => S.mode === 'case' && !!gaze().watch, 1);
const WNAME = { bulb: 'Altimeter', runway: 'Compass', ridge: 'Chart: 3,400 ft', taxiway: 'No ILS needles' };
function gaze() {
  if (S.mode !== 'case') return { l: ['mate', 'mate'], watch: null, show: false }; const t = S.t, see = S.m.see, c = S.c; const L = { bulb: () => (t > 281 ? ['pfd', 'pfd'] : t > 200 && t < 222 ? ['out', 'bulb'] : ['bulb', 'bulb']), runway: () => (t < 30 ? ['mate', 'mate'] : t < 57 ? ['nd', 'out'] : t < 60 ? ['mate', 'mate'] : ['out', 'out']), ridge: () => (t < 9 ? ['chart', 'chart'] : t > 165 && t < 185 ? ['chart', 'pfd'] : t > 292 ? ['pfd', 'pfd'] : ['pfd', 'out']), taxiway: () => ['out', 'out'] }[c]();
  const w = { bulb: 'pfd', runway: 'nd', ridge: 'chart', taxiway: 'pfd' }[c]; return { l: see ? [w, w] : L, watch: w, ok: !!see, show: true };
}
const _r0 = { left: 0 };
function tags(p) {
  const kept = p.kept = []; for (const o of TAGS) {
    if (o.k !== p.k) continue; const use = S.labels && o.show(); if (!use) continue; const cam = p.k === 'cab' ? cabCam : camera; v3.copy(o.get()).project(cam); if (v3.z > 1 || Math.abs(v3.x) > 0.98 || Math.abs(v3.y) > 0.98) continue;
    const w = (o.w = o.w && o.wh === o.d.innerHTML ? o.w : ((o.wh = o.d.innerHTML), o.d.offsetWidth)), h = 20; let x = (v3.x + 1) / 2 * p.w, y = (1 - v3.y) / 2 * p.h; x = clamp(x, w / 2 + 4, p.w - w / 2 - 4); const bes = p.w < 700 && p.w / p.h > 1.4 && p.headW; if (bes) { y = Math.max(y, h + 12); if (y - h < p.head) x = Math.min(p.w - w / 2 - 4, Math.max(x, p.headW + w / 2 + 14)); } else y = Math.max(y, (p.head || 0) + h + 10); if (S.mode === 'freeze') { const I = $('#inst'); if (y - h < I.offsetHeight + 16) x = Math.max(x, I.offsetWidth + 24 + w / 2); } kept.push({ o, x, y, w, h });
  }
  kept.sort((a, b) => a.o.pr - b.o.pr); const done = []; for (const q of kept) { for (let i = 0; i < 4; i++) { const c = done.find(r => Math.abs(r.x - q.x) < (r.w + q.w) / 2 + 4 && Math.abs(r.y - q.y) < 24); if (!c) break; q.y = c.y + (q.y >= c.y ? 25 : -25); } if (q.y > p.h - (p.foot || 0) - 2) continue; done.push(q); q.o.px = p.x + q.x; q.o.py = p.y + q.y; q.o.seen = frameN; }
}
let frameN = 0; function flushTags() { for (const o of TAGS) { if (o.seen === frameN) { o.d.style.visibility = 'visible'; o.d.style.left = o.px.toFixed(1) + 'px'; o.d.style.top = o.py.toFixed(1) + 'px'; } else o.d.style.visibility = 'hidden'; } }

/* ---------- Teilbild zeichnen ---------- */
const TRAF = { g: null }; function traffic() { const on = S.mode === 'freeze' && !!S.tr; if (on && !TRAF.g) { TRAF.g = jet('a321'); TRAF.g.rotation.order = 'YZX'; scene.add(TRAF.g); } if (TRAF.g) { TRAF.g.visible = on; if (on) { const r = S.tr; TRAF.g.position.set(r.x, Y(r.ft), r.z); TRAF.g.rotation.set(0, headRot(r.trk), r.pitch * DEG); TRAF.g.scale.setScalar(3); } } }
function clip(p) { const h = stage.clientHeight; renderer.setViewport(p.x, h - p.y - p.h, p.w, p.h); renderer.setScissor(p.x, h - p.y - p.h, p.w, p.h); }
function drawWorld(p) {
  const k = p.k, id = wid(), cs = S.mode === 'case', mind = k === 'mind', gap = k === 'gap'; showWorld(id, mind && !S.m.see); placeCam(k, p); plane.position.x = camera.position.x; plane.position.z = camera.position.z; GHU.uC.value.set(id === 'ridge' ? '#1f74e0' : CMIND); S.kx = cur.d * CO.k * (p.w / p.h) * 0.6 * (S.c === 'bulb' ? -1 : 1);
  OWN.visible = !mind; GHOST.visible = cs && (mind || (gap && !S.m.see && S.c !== 'ridge')); const fr = Y(S.r.gnd), fm = Y(S.m.gnd); S.r.k = acScale(S.r, p); S.m.k = acScale(S.m, p); setAtt(OWN, S.r, S.r.k, fr); setAtt(GHOST, S.m, S.m.k, fm); if (GHOST.userData.gear) GHOST.userData.gear.visible = S.m.gear > 0.5; GHU.uO.value = gap ? 0.6 : 0.9;
  LN.real.visible = cs && !mind; LN.mind.visible = cs && (mind || (gap && S.c !== 'ridge')); LN.ref.visible = cs && S.lv > 1 && (S.view === 'side' || S.c === 'runway' || S.c === 'taxiway') && !(S.c === 'runway' && S.view !== 'above' && mind); LN.nextR.visible = cs && S.lv > 2 && !mind; LN.nextM.visible = cs && S.lv > 2 && mind; LN.gap.visible = gap && !S.m.see; LN.prof.visible = PROFM.visible = gap && S.c === 'ridge'; if (PROFM.visible) PROFM.visible = !S.m.see;
  HIT.visible = cs && !mind && S.lv > 2 && !!hitP; if (HIT.visible) { HIT.position.copy(hitP); HIT.quaternion.copy(camera.quaternion); HIT.scale.setScalar(camera.position.distanceTo(hitP) * PX.k * 13); }
  if (TRAF.g && TRAF.g.visible) TRAF.g.scale.setScalar(5); renderer.render(scene, camera); tags(p);
}
const CABC = { back: () => ({ p: PW(3.62, 5.0, 0), t: PW(1.9, 4.12, 0.02), fov: 58 }), front: () => ({ p: PW(0.95, 4.86, 0), t: PW(3.0, 4.42, 0), fov: 46 }) };
function drawCab(p, now, dt) {
  const m = S.mode === 'crew' ? 'front' : 'back'; setInside(m); const c = CABC[m](), as = p.w / p.h, dv = c.p.clone().sub(c.t), sph = new T.Spherical().setFromVector3(dv); sph.theta = sph.theta - CO.az * DEG * 0.35; sph.phi = clamp(sph.phi - CO.el * DEG * 0.5, 0.35, 1.9); sph.radius *= clamp(CO.k, 0.6, 1.25); cabCam.fov = clamp(c.fov * (as < 1.5 ? (1.5 / as) ** 0.8 : 1), 30, 88); cabCam.aspect = as; cabCam.position.setFromSpherical(sph).add(c.t); cabCam.lookAt(c.t); cabCam.updateProjectionMatrix(); cabCam.updateMatrixWorld(true);
  const g = gaze(); poseCrew(g, now / 1000, dt); if (g.watch) setLabel(WATCH, WNAME[S.c]); stepSpark(dt); liveCockpit(S.r); cabScene.environment = scene.environment; cabScene.background = CABBG; renderer.render(cabScene, cabCam); tags(p); setInside(null);
}
const CABBG = new T.Color('#0d1626');
// 100 Würfel: auf welcher Stufe die Fehler in den Unfallberichten lagen
const BLK = (() => { const s = new T.Scene(), c = new T.PerspectiveCamera(34, 1, 0.1, 100), h = new T.HemisphereLight(0xffffff, 0x8894a8, 0.62), k = new T.DirectionalLight(0xffffff, 0.55); k.position.set(4, 9, 6); s.add(h, k); const col = ['#f2801e', '#4da3ff', '#8b5cf6'], g = new T.BoxGeometry(0.86, 0.86, 0.86), cub = []; let lv = 0; for (const L of LEVELS) { const n = L.p, cx = [-5.4, 1.6, 6.6][lv], w = [4, 3, 2][lv], d = [3, 2, 1][lv], im = new T.InstancedMesh(g, mStd(col[lv], { roughness: 0.4, metalness: 0 }), n), M4 = new T.Matrix4(); for (let i = 0; i < n; i++) { const a = i % (w * d); im.setMatrixAt(i, M4.makeTranslation(cx + (a % w - (w - 1) / 2) * 0.95, 0.45 + Math.floor(i / (w * d)) * 0.95, (Math.floor(a / w) - (d - 1) / 2) * 0.95)); } im.frustumCulled = false; s.add(im); cub.push({ x: cx, y: 0.6 + Math.ceil(n / (w * d)) * 0.95, L, c: col[lv] }); lv++; } const fl_ = mesh(new T.CircleGeometry(12, 64), mStd('#8c9ab0', { roughness: 1, transparent: true, opacity: 0.35 }), s, [0.5, 0, 0], [-Math.PI / 2, 0, 0]); return { s, c, cub, fl_ }; })();
BLK.cub.forEach(q => { const o = tag('blocks', q.L.n, q.L.p + ' %', q.c, () => V(q.x, q.y, 0), () => true, 1); o.big = true; });
function drawBlocks(p) { const as = p.w / p.h, d = 25 * Math.max(1, 1.25 / as) * CO.k, az = (18 + CO.az * 0.6) * DEG, el = clamp(16 + CO.el * 0.6, 3, 70) * DEG, t = V(0.4, 2.7, 0); BLK.c.aspect = as; BLK.c.position.set(t.x + Math.sin(az) * Math.cos(el) * d, t.y + Math.sin(el) * d, t.z + Math.cos(az) * Math.cos(el) * d); BLK.c.lookAt(t); BLK.c.updateProjectionMatrix(); BLK.c.updateMatrixWorld(true); BLK.s.background = CABBG.clone().set(isDark() ? '#0b1426' : '#e3eaf3'); renderer.render(BLK.s, BLK.c); const c = camera; camera.copy(BLK.c); tags(p); }
