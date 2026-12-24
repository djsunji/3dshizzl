// Abläufe abspielen: Besatzung, Hebel, Rollweg mit einem Tor je Kontrolle, Startlauf, Anflug im Nebel.
const PL = { P: null, t: 0, run: true, q: null, key: '' };
const ease = (cur, to, dt, k) => cur.lerp(to, Math.min(1, dt * (k || 10)));
const planKey = () => S.mode === 'int' ? { kind: 'int', at: S.at, how: S.how, horn: S.horn } : S.mode === 'case' ? { kind: 'case', id: S.id } : { kind: 'list', sty: S.sty };
/* ---------- Welt: Ort und Kurs auf dem Boden, Höhe des Auges, Nase ---------- */
function placeAt(x, z, h, y, pitch) { const c = Math.cos(h), s = Math.sin(h); LANDG.rotation.y = h; LANDG.position.set(-(x * c + z * s), -y, x * s - z * c); WORLD.rotation.set(0, 0, -(pitch || 0) * DEG); }
const RIDGE = LANDG.children.find(o => o.isMesh && o.geometry.attributes.position.count === 421 * 45);
/* ---------- Tore über dem Rollweg: jede Kontrolle ist ein Tor ---------- */
const GATES = group(LANDG), GCOL = { wait: '#9fc4ff', ok: GRN2, set: BLU2, skip: RED2, said: RED2, dead: RED2, caught: GRN2 };
const GW = 46, GH = 17;
function clearGates() { for (let i = GATES.children.length - 1; i >= 0; i--) { const g = GATES.children[i]; GATES.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); } }
function buildGates(P) {
  clearGates(); GATES.visible = !!P.T; if (!P.T) return;
  P.items.forEach(it => {
    const horn = it.k === 'horn', p = horn ? { x: 120, z: 0, h: Math.PI * 2 } : R.route(R.taxiS(it.t, P.T) + 3), g = group(GATES, [p.x, 0, p.z]); g.rotation.y = -p.h - Math.PI / 2;
    const m = new T.MeshBasicMaterial({ color: lin(GCOL.wait), toneMapped: false }), box = (w, h, x, y) => mesh(new T.BoxGeometry(w, h, 0.9), m, g, [x, y, 0]); box(1, GH, -GW / 2, GH / 2); box(1, GH, GW / 2, GH / 2); box(GW + 1, 3.6, 0, GH + 1.8);
    const k = canvasTex(1024, 80), c = k.g; c.fillStyle = '#0b1c36'; c.fillRect(0, 0, 1024, 80); c.fillStyle = '#fff'; c.font = `800 58px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it.n, 512, 43); for (const e of [0, 1]) mesh(new T.PlaneGeometry(GW - 1, 3), new T.MeshBasicMaterial({ map: k.t, toneMapped: false }), g, [0, GH + 1.8, e ? 0.5 : -0.5], [0, e ? 0 : Math.PI, 0]);
    const cu = mesh(new T.PlaneGeometry(GW - 1, GH), glow(GCOL.wait, 0.12), g, [0, GH / 2, 0]); cu.renderOrder = 6; g.traverse(o => { o.raycast = () => {}; }); it.g = { m, cu };
  });
}
function paintGates(P, t) { P.items.forEach(it => { if (!it.g) return; const st = t >= it.t ? it.st : 'wait'; if (it.g.st === st) return; it.g.st = st; const c = lin(GCOL[st]); it.g.m.color.copy(c); it.g.cu.material.color.copy(c); it.g.cu.material.opacity = st === 'ok' || st === 'caught' ? 0.05 : st === 'wait' ? 0.12 : 0.34; }); }
/* ---------- Ablauf laden und zeigen ---------- */
function planStart(keepT) { PL.P = R.planOf(planKey()); PL.t = keepT || 0; PL.run = true; PL.key = ''; buildGates(PL.P); const f = PL.P.ev.find(e => e.mv && e.mv.flap); PL.flapT = f ? f.t : null; HAND.forEach((a, i) => a.forEach((p, k) => p.copy(REST[i][k]))); }
function seek(t) { PL.t = clamp(t, 0, PL.P.end); PL.key = ''; tickPlan(0.4); }
const REDD = lin('#ff2a2a');
function tickPlan(dt) {
  if (!PL.P) planStart(); const P = PL.P; if (PL.run) PL.t = Math.min(P.end, PL.t + dt); const t = PL.t, q = PL.q = R.stateAt(P, t);
  // Hände: jede Person greift mit der Hand zur Mitte
  for (const i of [0, 1]) { const k = i ? 0 : 1, to = q.h[i] ? gripP(q.h[i]) : REST[i][k]; ease(HAND[i][k], to, dt, 6); if (!(i && S.mode !== 'case')) ease(HAND[i][i ? 1 : 0], REST[i][i ? 1 : 0], dt); }
  const pap = P.kind !== 'case' || S.id !== 'clt'; PAPER.visible = pap && S.view === 'back'; if (pap) ease(HAND[1][1], V(18.58, 4.02, 0.84), dt);
  for (const i of [0, 1]) LOOK[i] = lookP(i, q.l[i]);
  MOVT.flap = q.mv.flap; MOVT.sb = q.mv.sb; MOVT.thr = q.mv.thr; MOVT.trim = MOVT.eng = MOVT.wxr = MOVT.xpdr = 0;
  for (const k in RING) { const st = q.r[k], hot = q.h[1] === k || q.h[0] === k; setRing(k, st === 'ok' ? GRN2 : st === 'set' ? BLU2 : st === 'miss' ? RED2 : st === 'hold' ? AMB2 : '#ffffff', st === 'miss' ? 0.4 : st ? 0.18 : 0, !!st || hot); }
  drawPaper(P.abn ? 'Engine fire' : P.kind === 'case' ? { dtw: 'Taxi checklist', dfw: 'Taxi checklist', mad: 'After start', clt: 'Approach' }[S.id] : 'Before take-off', P.abn || P.kind === 'case' ? (P.items.length ? P.items : []).filter(i => i.k !== 'horn').map(i => [i.n, t >= i.t ? (i.st === 'ok' ? GRN2 : RED2) : '']) : R.LIST.map(k => { const it = P.items.find(i => i.k === k); return [R.ITEM[k].n, it && t >= it.t ? it.st === 'ok' ? GRN2 : it.st === 'set' ? BLU2 : '' : '']; }));
  // Flugzeug: Klappen fahren in 6 s aus
  const air = R.takeoff(P, t), cf = q.mv.flap && PL.flapT !== null ? 2 * clamp((t - PL.flapT) / 6, 0, 1) : P.mv0.flap ? 2 : 0;
  if (P.app) { const h = R.cltH(t); poseAc(1, 4); placeAt(R.cltX(t), 0, 0, EYEY + h * 0.3048, -1); } else { if (S.view === 'out') poseAc(1, cf); if (air) placeAt(air.x, 0, 0, EYEY + air.y, air.pitch); else if (P.T) { const p = R.route(R.taxiS(t, P.T)); placeAt(p.x, p.z, p.h, EYEY, 0); } else placeAt(640, 262, -Math.PI / 2, EYEY, 0); }
  paintGates(P, t); const warn = P.warn && t > P.warn && q.mv.thr; MW.forEach(m => { m.opacity = warn || P.abn && t < 9 ? (Math.sin(t * 12) > -0.3 ? 1 : 0.1) : 0; });
  // Bildschirme
  const kt = air ? air.kt : P.app ? 165 : 0, alt = P.app ? 726 + R.cltH(t) : 1400 + (air ? air.y / 0.3048 : 0); if (++scrN % 5 === 0 || dt > 0.2) drawPFD({ spd: kt, alt, pitch: air ? air.pitch : P.app ? -2 : 0, fma: air ? ['MAN TOGA', 'SRS', 'RWY'] : ['', '', ''] });
  drawEWD({ n1: air || q.mv.thr ? [91.2, 91.2] : P.abn && t > 9 ? [22.4, 24.1] : P.app ? [52.1, 52.1] : [19.6, 19.6], big: warn ? { t: 'CONFIG', c: DRED, s: 'FLAPS NOT SET' } : P.abn ? { t: 'ENG 1 FIRE', c: DRED, s: t > 14.2 ? 'MASTER 1 OFF' : 'LAND ASAP' } : undefined, msg: [q.mv.flap ? ['FLAPS 1', DGRN] : ['FLAPS 0', DWHT], ['SEAT BELTS', DGRN], ['NO SMOKING', DGRN]] });
  const key = q.w + q.s + PL.run + (t >= P.end) + P.items.filter(i => t >= i.t).length; if (key !== PL.key) { PL.key = key; xDraw(); } const r = $('#plSl'); if (r && document.activeElement !== r) r.value = t; dirty = true;
}
let scrN = 0; const LOOK = [null, null];
