// Flugzeuge im Flug: Airbus A321neo (Vorflügel und einfache Fowler-Klappen), Boeing 747-8 (Krueger-Klappen) und Cessna 172 (Klappen ohne Vorflügel).
// Alle drei sind die ausführlichen Modelle des Repos, jedes wird erst gebaut, wenn es gebraucht wird. Hochauftriebshilfen sind wie im Windkanal gefärbt.
const TINT = [];
function tint(g, col) { const done = new Map(); g.traverse(o => { if (!o.isMesh) return; const one = m => { if (!done.has(m)) { const n = m.clone(); TINT.push({ n, c0: m.color.clone(), c1: lin(col).multiplyScalar(0.8), e0: n.envMapIntensity, m0: n.metalness }); done.set(m, n); } return done.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); }
function setTint(on) { for (const t of TINT) { t.n.color.copy(on ? t.c1 : t.c0); if (t.e0 !== undefined) t.n.envMapIntensity = on ? Math.min(t.e0, 0.4) : t.e0; if (t.m0 !== undefined) t.n.metalness = on ? 0 : t.m0; } }
const AG = { a321: group(scene), b748: group(scene), c172: group(scene) }, AM = {};
for (const k in AG) { AG[k].visible = false; AG[k].rotation.order = 'YZX'; }
const JOX = 38;
const MAKE = {
  a321() { const m = window.makeA321(T, renderer, {}), g = group(AG.a321, [0, -m.CY, 0]); m.ROOT.position.set(0, 0, 0); g.add(m.ROOT); tint(m.byId.vorfluegel.g, PC.slat); tint(m.byId.klappen.g, PC.flap); m.root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; if (o.isSprite) o.visible = false; }); return m; },
  b748() { const m = window.makeB7478(T, renderer, {}); m.ROOT.position.x = JOX; AG.b748.add(m.ROOT); m.ROOT.traverse(o => { if (o.isSprite) o.visible = false; }); for (const c of m.comps) if (c.vis === false) c.g.visible = false; tint(m.byId.krueger.g, PC.slat); tint(m.byId.klappen.g, PC.flap); return m; },
  c172() { const m = makeC172(T); m.root.rotation.z = 0; AG.c172.add(m.root); m.root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); tint(m.byId.flaps.g, PC.flap); return m; },
};
function ensure(k) { if (AM[k] || !MAKE[k]) return AM[k]; AM[k] = MAKE[k](); setTint(S.tint); return AM[k]; }

/* ---------- Stellungen ---------- */
function pose321(le, tl, tr, gear, ail) {               // Vorflügel, Klappe links und rechts in Grad
  const m = AM.a321, A = m.ANIM, D = DEG; m.pose({ slat: le, flap: tl, gear, roll: ail || 0, pitch: 0 });
  if (Math.abs(tl - tr) > 0.01) {                        // Seite +1 im Modell ist links
    const each = p => p.side > 0 ? tl : tr; A.flaps.forEach(p => { const f = each(p), k = f / 25; SP(p, -f * D * p.side, V(0.8 * p.cf * k, -0.1 * p.cf * k, 0)); }); A.tabs.forEach(p => { const e = Math.max(0, each(p) - 10) / 15 * 10; SP(p, -e * D * p.side); });
  }
}
const SP = (p, a, off) => AM.a321.setPivot(p, a, off);
function pose748(le, te) {
  const m = AM.b748, A = m.ANIM, sp = m.setPivot, kr = smooth(le, 0, 1), k = te / 30;
  A.kru.forEach(p => sp(p, -kr * (p.vc ? 2.15 : 1.95) * p.side)); A.flaps.forEach(p => { sp(p, -te * (p.aft ? 0.62 : 0.9) * DEG * p.side, V(0.62 * p.cf * k, -0.10 * p.cf * k, 0)); if (p.aft) sp(p.aft, -te * 0.6 * DEG * p.side); });
}

/* ---------- Linien und Pfeile je Flugzeug ---------- */
// Grösse der Zeichnung: Länge der Linien, Dicke der Pfeile, Lage der Tragfläche
const GEOA = { a321: { L: 29, r: 0.22, nose: 21, wing: [0.8, -0.2, 9], cz: 0 }, b748: { L: 60, r: 0.35, nose: 38, wing: [4, 0, 16], cz: 0 }, c172: { L: 8, r: 0.045, nose: 2.4, wing: [-1, 1.0, 3.2], cz: 0 } };
const PATHL = tubes(3.4), AXISL = tubes(2.6); scene.add(PATHL, AXISL); PATHL.renderOrder = AXISL.renderOrder = 6;
const LFA = {}, CZ = {};
for (const k in AG) { const r = GEOA[k].r; LFA[k] = [arrow(PC.lift, r), arrow(PC.lift, r)]; LFA[k].forEach(a => AG[k].add(a)); }
// Cessna: Abwind hinter dem Flügel und Kräfte an Flügel und Höhenleitwerk
const DWN = flowTubes(5, 1.2), WLA = arrow(PC.lift, 0.055), TLA = arrow(PC.drag, 0.05); AG.c172.add(DWN, WLA, TLA); DWN.renderOrder = 6;
let dwK = '';
function drawDown(te, on) {
  DWN.visible = on; const b = 3 + te * 0.32, key = Math.round(b * 4); if (!on || key === dwK) return; dwK = key; const L = [], s = Math.tan(b * DEG);
  // Abwind: vor dem Flügel leicht hoch, dahinter um b nach unten
  for (const [z, y, a] of [[1.5, 1.28, 0.95], [2.1, 1.28, 0.8], [2.7, 1.28, 0.65], [1.5, 0.5, 0.6], [2.1, 0.5, 0.5]]) { const P = []; for (let i = 0; i <= 60; i++) { const x = lerp(2.6, -9, i / 60), u = smooth(-x, -1.6, 0.6), w = smooth(-x, 0.4, 3.2); let Y = y + (y > 1 ? 0.16 * Math.sin(Math.PI * clamp((1.4 - x) / 3.4, 0, 1)) : -0.05 * u); Y -= s * Math.max(0, -x - 1.3) * w; P.push(V(x, Y, -z)); } L.push({ p: P, c: '#1d6fe0', a, a1: a * 0.8, dash: lenV(P) / 1.4 }); }
  tubeGeo(L, DWN.geometry);
}

/* ---------- Zustand des Fluges ---------- */
const FS = { c: 0, kt: 200, q: null, ph: 0, lim: 0, gear: 0, th: 0, gam: 0, shake: 0, r: null, prop: 0 };
const massOf = () => S.place === 'a321' ? S.mass : HL.AC[S.place] ? HL.AC[S.place].m : 75;
const runOf = () => S.run && S.place === 'a321' ? HL.run(S.run, S.run === 'app' ? S.mass : undefined) : null;
// Bahnwinkel im freien Flug: S.gam 'glide' = Gleitflug ohne Schub
function airPlace(dt, snap) {
  const k = S.place, m = ensure(k), g = AG[k], go = (v, t, r) => snap ? t : v + clamp(t - v, -r * dt, r * dt), R = runOf(); let al = 0, ar = 0, le = 0, ail = 0;
  if (R) {
    const p = R.at(S.t); FS.r = p; FS.c = p.c; FS.kt = p.kt; FS.gear = p.gear || 0; FS.ph = p.ph || 0; FS.gam = p.gam || 0; const q = HL.at(k, p.c); FS.q = HL.trim(k, p.c, p.kt, S.run === 'app' ? S.mass : 75, FS.gear, FS.gam); FS.q.stalled = p.stalled; FS.q.aoa = p.aoa; FS.q.pitch = p.th; le = q.le; al = ar = q.te; if (p.al !== undefined) { al = p.al; ar = p.ar; le = 18; ail = -(p.ail || 0); }
  } else {
    FS.r = null; FS.c = go(FS.c, S.conf, 1.8); FS.kt = go(FS.kt, S.kt, 40); FS.gear = go(FS.gear, S.gear, 0.3); FS.ph = go(FS.ph, 0, 30);
    let q = HL.trim(k, FS.c, FS.kt, massOf(), FS.gear, 0); const gm = S.gam === 'glide' ? q.glide : S.gam; FS.gam = go(FS.gam, gm, 6); FS.q = q = HL.trim(k, FS.c, FS.kt, massOf(), FS.gear, FS.gam); le = q.q.le; al = ar = q.q.te;
  }
  // Lektion zum Nickmoment: der Pilot greift nicht ein, die Nase steigt mit den Klappen
  if (S.mom && k === 'c172') { FS.rise = al * 0.24; FS.q.pitch = HL.trim(k, 0, 80, massOf(), 0, 0).pitch + FS.rise; FS.q.aoa = FS.q.pitch; }
  FS.al = al; FS.ar = ar;
  if (k === 'a321') pose321(le, al, ar, FS.gear, ail); else if (k === 'b748') pose748(le, al); else { m.setSurfaces({ flap: al, roll: 0, pitch: 0.12, yaw: 0, trim: 0 }); FS.prop += dt * 21; m.propSpin.rotation.x = FS.prop; }
  // Buffeting im überzogenen Zustand
  tph += dt; const st = FS.q.stalled ? 1 : 0, sh = st * Math.sin(tph * 47) * 0.25; FS.th = go(FS.th, clamp(FS.q.pitch, -20, 24), 9);
  g.rotation.set(FS.ph * DEG, 0, (FS.th + sh) * DEG);
  const G = GEOA[k], ln = S.lines; PATHL.visible = AXISL.visible = ln;
  if (ln) { const z = G.cz, u = V(Math.cos(FS.gam * DEG), Math.sin(FS.gam * DEG), 0), a = V(Math.cos(FS.th * DEG), Math.sin(FS.th * DEG), 0); tubeGeo([{ p: seg(u.clone().multiplyScalar(-G.L * 0.75).setZ(z), u.clone().multiplyScalar(G.L).setZ(z), 20), c: '#19c37d', dash: 26 }], PATHL.geometry); tubeGeo([{ p: seg(a.clone().multiplyScalar(G.nose * 0.9), a.clone().multiplyScalar(G.L), 10), c: '#d6246e' }], AXISL.geometry); PL.copy(u).multiplyScalar(G.L); AL.copy(a).multiplyScalar(G.L * 0.94); }
  // Auftrieb links und rechts: bei ungleichen Klappen verschieden lang
  const asy = R && (S.run === 'asym' || S.run === 'wtb'); LFA[k].forEach((a, i) => { const s = i ? 1 : -1, e = i ? ar : al; a.set(V(G.wing[0], G.wing[1] + 0.6, s * G.wing[2]), V(0, 1, 0), S.arrows && asy ? 3 + e * 0.24 : 0); });
  if (k === 'c172') { const on = S.mom; drawDown(al, on); const f = al / 30; WLA.set(V(-0.95 - 0.35 * f, 1.35, -1.0), V(0, 1, 0), on ? 1.7 : 0); TLA.set(V(-5.95, 0.42, -1.35), V(0, -1, 0), on ? 0.55 + 0.85 * f : 0); }
  CLOUDS.step(dt, 0, FS.kt * HL.KT * (k === 'c172' ? 1 : 1.2)); CLOUDS.g.position.y = k === 'b748' ? -55 : k === 'a321' ? -45 : 0;   // nie zwischen Kamera und Flugzeug
}
const PL = V(0, 0, 0), AL = V(0, 0, 0), agp = (k, x, y, z) => { const p = V(x, y, z); return AG[k].localToWorld(p); };
