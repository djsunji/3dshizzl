// Echte Flugzeuge am Himmel: Cessna 172 mit einem Satz Wirbelbleche (und eine zweite ohne), MiG-15bis mit Grenzschichtzäunen, Long-EZ mit Vortilons.
// Körper-Achsen: x zur Nase, y nach oben, z nach rechts, Bezugspunkt nahe der Flügelmitte.
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k || 0.85; } });
// Stationen [halbe Spannweite, Vorderkante ab Nase, Tiefe, Höhe]
const MIGW = []; for (let i = 0; i <= 12; i++) { const s = i / 12 * 5.04, tp = i === 12; MIGW.push([s, 2.35 + 0.770 * s + (tp ? 0.18 : 0), 2.75 - 0.2778 * s - (tp ? 0.30 : 0), -0.05 - 0.035 * s]); }
const REFP = { mig: [4.9, 0], lez: [2.9, 0.4] }, LENG = { c172: 8.3, mig: 10.1, lez: 5.1 }, SPAN = { c172: 11, mig: 10.08, lez: 7.96 }, SIZE = id => Math.max(LENG[id.slice(0, 4)] || LENG[id], SPAN[id.slice(0, 4)] || SPAN[id]);
const own = id => () => { const q = TY[id](), g = group(null), r = REFP[id]; q.g.position.set(r[0], -r[1], 0); g.add(q.g); return { g, spin: a => q.props.forEach(p => { p.rotation.x = -a * 1.7 * q.dir; }) }; };
const mk172 = () => { const C1 = makeC172(T), r = C1.root; r.rotation.z = 0; const le = C1.wingPt(0.8, 0, true), g = group(null); r.position.set(-le.x, -le.y + 0.04, 0); g.add(r); return { g, C1, off: r.position.clone(), spin: a => { C1.propSpin.rotation.x = a * 3; } }; };
const MAKE = { c172: mk172, c172b: mk172, mig: own('mig'), lez: own('lez') };
const FLEET = {};
function craft(id) { if (FLEET[id]) return FLEET[id]; let M1; try { M1 = MAKE[id](); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; } const g = group(scene), body = group(g); body.add(M1.g); calm(M1.g); M1.g.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.castShadow = true; }); g.rotation.order = 'YZX'; return FLEET[id] = { id, g, body, M: M1 }; }
const hideAll = keep => { for (const k in FLEET) FLEET[k].g.visible = keep.includes(k); };
const wpt = (id, x, y, z) => { const r = REFP[id]; return FLEET[id].body.localToWorld(V(r[0] - x, y - r[1], z)); }, cw = (id, p) => FLEET[id].body.localToWorld(p.clone());

/* ---------- Cessna 172: Flügeloberseite, Leitwerke und der Satz ---------- */
const CZ = [0.62, 5.12], cPt = (f, sd) => (u, x) => f.M.C1.wingPt(sd * lerp(CZ[0], CZ[1], u), clamp(x, 0.001, 1), true).clone().add(f.M.off);
const KIT = { x: 0.07 }, vaneM = mStd('#d6246e', { roughness: 0.4, side: T.DoubleSide, emissive: '#d6246e', emissiveIntensity: 0.25 }), VSZ = 2;     // Bleche doppelt so gross gezeichnet: 25 mm lang, 8 mm hoch
function dress(id, kit) {
  const f = craft(id); if (f.sep) return f; f.sep = [1, -1].map(s => sepSkin(f.body, cPt(f, s), { nu: 44, scale: 0.9, off: 0.006 })); f.wake = makeWake(f.body, LOW ? 50 : 90, 0.012); f.wake.U.uAmp.value = 0.30; f.wake.U.uL.value = 5; if (!kit) return f;
  const L = f.vl = [], C1 = f.M.C1, l = 0.0254 * VSZ, h = 0.0085 * VSZ; for (const sd of [1, -1]) { const pt = cPt(f, sd); for (let i = 0; i < 40; i++) { const u = (i + 0.5) / 40, fr = frameAt(pt, u, KIT.x); L.push({ k: 'w', i: sd > 0 ? i : -1, u, sd, p: pt(u, KIT.x), n: fr.n, t: fr.t, yaw: (i % 2 ? 1 : -1) * 16 * DEG, l, h, w: 0.004 }); } }
  // Flosse: 20 je Seite kurz vor dem Ruder; Höhenflosse: 20 je Seite auf der Unterseite
  for (const sd of [1, -1]) for (let i = 0; i < 20; i++) { const y = lerp(0.62, 1.58, (i + 0.5) / 20), a = C1.vtPt(y, 0.42, sd), b = C1.vtPt(y, 0.48, sd), n = V(0, 0, sd); L.push({ k: 'f', p: b.clone().add(f.M.off), n, t: b.clone().sub(a).normalize(), yaw: (i % 2 ? 1 : -1) * 16 * DEG, l, h, w: 0.004 }); }
  for (const sd of [1, -1]) for (let i = 0; i < 20; i++) { const z = sd * lerp(0.22, 1.60, (i + 0.5) / 20), a = C1.htPt(z, 0.36, false), b = C1.htPt(z, 0.42, false); L.push({ k: 'h', p: b.clone().add(f.M.off), n: V(0, -1, 0), t: b.clone().sub(a).normalize(), yaw: (i % 2 ? 1 : -1) * 16 * DEG, l, h, w: 0.004 }); }
  f.vanes = makeVanes(f.body, L.length, vaneM); f.hx = makeLines(f.body, 40, LOW ? 60 : 90, 0.0045); f.tufts = makeTufts(f.body, 12, 5, 0.16, 0.0046); f.tufts.build(cPt(f, 1), 0.25, 0.92); return f;
}
const MISS = [17, 24];                                                  // diese Bleche fehlen in der Kontrolle vor dem Flug
function kitSet(f, miss, helix1) {
  if (f.kk === miss + '|' + helix1) return; f.kk = miss + '|' + helix1; f.vanes.set(f.vl.filter(v => !(miss && v.i >= MISS[0] && v.i <= MISS[1]))); let k = 0; if (helix1) { const pt = cPt(f, 1); for (let i = 0; i < 40; i++) { if (miss && i >= MISS[0] && i <= MISS[1]) continue; const u0 = (i + 0.5) / 40; helix(f.hx, k++, u => { const x = lerp(KIT.x + 0.01, 0.95, u), fr = frameAt(pt, u0, x); return { p: pt(u0, x).addScaledVector(fr.n, 0.020 + 0.03 * u), n: fr.n, s: fr.s }; }, u => 0.010 + 0.022 * u, 7, i % 2 ? 1 : -1, i, i % 2 ? '#ffffff' : LINE.edge, 0.9); } } while (k < 40) f.hx.off(k++); f.hx.done(0.45, 1.5, 0.03);
}
/* ---------- MiG-15 und Long-EZ: Flügeloberseite aus den Stationen, Zäune, Vortilons ---------- */
const WTAB = { mig: MIGW, lez: PL.AC.lez.w }, wst = (id, s) => { const w = WTAB[id]; let i = 1; while (i < w.length - 1 && w[i][0] < s) i++; const a = w[i - 1], b = w[i], u = clamp((s - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; };
const RNG = { mig: [0.82, 4.95], lez: [1.5, 3.86] }, TH1 = { mig: 0.11, lez: 0.14 }, CAM = { mig: 0.005, lez: 0.015 };
const upPt = (id, sd) => (u, x) => { const s = lerp(RNG[id][0], RNG[id][1], u), [le, c, y] = wst(id, s), r = REFP[id]; return V(r[0] - le - x * c, y - r[1] + c * (CAM[id] * 4 * x * (1 - x) + hT(clamp(x, 0, 1)) * TH1[id]), sd * s); };
const uOf = (id, z) => (z - RNG[id][0]) / (RNG[id][1] - RNG[id][0]), FZ = [2.05, 3.35], VZ = [1.80, 2.52, 3.24], FMAT = mStd('#d6246e', { roughness: 0.4, metalness: 0.1, side: T.DoubleSide, emissive: '#d6246e', emissiveIntensity: 0.15 });
function gear2(id) {
  const f = craft(id); if (f.sep) return f; f.sep = [1, -1].map(s => sepSkin(f.body, upPt(id, s), { nu: 44, scale: 0.9, off: 0.008 })); f.st = makeLines(f.body, 48, LOW ? 50 : 80, id === 'mig' ? 0.011 : 0.007); f.hx = makeLines(f.body, 48, LOW ? 80 : 120, id === 'mig' ? 0.011 : 0.007); f.wake = makeWake(f.body, LOW ? 50 : 90, 0.010); f.wake.U.uAmp.value = id === 'mig' ? 0.24 : 0.15; f.wake.U.uL.value = id === 'mig' ? 5 : 3.4; f.dev = group(f.body);
  for (const sd of [1, -1]) if (id === 'mig') for (const z of FZ) { const pt = upPt('mig', sd), u = uOf('mig', z), sh = new T.Shape(), n = 26, y0 = i => pt(u, clamp(lerp(0.03, 0.97, i / n), 0, 1)); for (let i = 0; i <= n; i++) { const p = y0(i), h = 0.105 * Math.min(1, i / 3, (n - i) / 5); i ? sh.lineTo(p.x, p.y + h) : sh.moveTo(p.x, p.y); } for (let i = n; i >= 0; i--) { const p = y0(i); sh.lineTo(p.x, p.y - 0.03); } mesh(new T.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }), FMAT, f.dev, [0, 0, sd * z - 0.006]).castShadow = true; }
  else for (const z of VZ) { const [le, c, y] = wst('lez', z), r = REFP.lez, sh = vortShape(p => new T.Vector2(r[0] - le - p[0] * c, y - r[1] + p[1] * c)); mesh(new T.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }), FMAT, f.dev, [0, 0, sd * z - 0.004]).castShadow = true; }
  return f;
}
// Ablösung nach der Rechnung des Pfeilflügels, Platz auf die halbe Spannweite bezogen
const MFIX = () => S.fences ? 'fence:0:2' : 'none', LFIX = () => S.vort ? 'vort:0.45' : 'none';
function flowW(id, al, on) {
  const f = gear2(id), ar = Math.round(al * 2) / 2, key = ar + '|' + on; f.dev.visible = !!on; if (f.key === key) return f; f.key = key; const mig = id === 'mig', fx = mig ? MFIX() : LFIX(), st = PL.stall('swept', Math.min(ar, 22), fx), H = PB.w.h, b2 = SPAN[id] / 2, tOf = u => lerp(RNG[id][0], RNG[id][1], u) / b2, fu = u => 1 - PL.sepAt(st, Math.min(0.985, tOf(u)) * H); f.q = st; f.sep.forEach(m => m.set(fu));
  const cu = on ? (mig ? FZ : VZ).map(z => uOf(id, z)) : [], hs = RNG[id][1] - RNG[id][0], dv = VG.sm(ar, 10, 14), kt = u => { let c0 = -1; for (const c of cu) if (u > c) c0 = c; const near = c0 >= 0 ? 0.35 + 0.8 * (u - c0) : 0.55 + 0.6 * u; return mig ? near : lerp(0.55 + 0.6 * u, near * 0.8, dv); };
  [1, -1].forEach((sd, i) => streaks(f.st, i * 24, 24, { pt: upPt(id, sd), hs, c: u => wst(id, lerp(RNG[id][0], RNG[id][1], u))[1], cuts: mig ? cu : [], k: (mig ? 1.5 : 1.1) * VG.sm(ar, 0.5, 13), kt, f: fu, off: 0.014 })); f.st.done(1.6, 0.9, 0.03);
  let k = 0; const am = mig ? VG.sm(ar, 4, 10) * 0.95 : dv * 0.95; if (am > 0.03) for (const c of cu) for (const sd of [1, -1]) for (let j = 0; j < 4; j++) { const pt = upPt(id, sd), ch = wst(id, lerp(RNG[id][0], RNG[id][1], c))[1]; helix(f.hx, k++, u => { const x = lerp(-0.08, 1.9, u), xx = clamp(x, 0.01, 0.985), u1 = c + 0.02 + 0.03 * clamp(x, 0, 1), fr = frameAt(pt, u1, xx), p = pt(u1, xx).addScaledVector(fr.n, mig ? 0.12 + 0.05 * u : 0.040 + 0.035 * u); if (x > 0.985) p.x -= (x - 0.985) * ch; if (x < 0.01) p.x += (0.01 - x) * ch; return { p, n: fr.n, s: fr.s }; }, u => (mig ? 0.10 : 0.046) * lerp(0.3, 1, Math.min(1, u * 1.8)) * (0.7 + 0.3 * (j % 2)), 4, sd, j / 4 * TAU, j % 2 ? '#ffffff' : LINE.edge, am); } while (k < 48) f.hx.off(k++); f.hx.done(1.4, 1.2, 0.05);
  wakeOf(f, sd => upPt(id, sd), fu); return f;
}
function wakeOf(f, ptOf, fu) { const L = [], n = LOW ? 50 : 90; for (let i = 0; i < n; i++) { const u = (i * 0.618034) % 1, sd = i % 2 ? 1 : -1, g = fu(u); if (g > 0.95) continue; const p = ptOf(sd)(u, lerp(g, 0.98, (i * 0.381) % 1)); L.push([p.x, p.y + 0.03, p.z, 0.8 * VG.sm(1 - g, 0.03, 0.3)]); } f.wake.set(L); }

/* ---------- Pfeile ---------- */
const mkA = c => { const a = arrow(c, 1); a.traverse(o => { if (o.isMesh) o.castShadow = false; }); scene.add(a); a.put = (p, d, L, w) => { const u = a.userData, hl = Math.min(w * 6, L * 0.55); a.position.copy(p); a.quaternion.setFromUnitVectors(V(0, 1, 0), d); u.sh.scale.set(w, Math.max(0.001, L - hl), w); u.sh.position.y = (L - hl) / 2; u.hd.position.y = L - hl / 2; u.hd.scale.set(w, hl / 6, w); a.visible = L > w * 0.5; a.end = p.clone().addScaledVector(d, L); }; a.visible = false; return a; };
const AR = { sink: mkA('#e0364b') }, DN = V(0, -1, 0);

/* ---------- Flug ---------- */
const SK = { t: 0, kt: 90, mal: 14, lal: 14, drop: [0, 0], p: [2, 2] }, DUZ = 6.4;
const put = (f, x, y, z, th) => { f.g.position.set(x, y, z); f.body.rotation.set(0, 0, th * DEG); f.g.updateMatrixWorld(true); };
// abgerissener Anteil am Rechteckflügel: zuerst innen, dann nach aussen
const sepC = (q, u) => 1 - q.sep * 1.25 * (1 - smooth(u, q.st ? 0.75 : 0.10, q.st ? 1.05 : 0.62));
function placeSky(dt) {
  const m = S.mode, q = dt ? 1 - Math.exp(-dt * 3) : 1; SK.t += dt; AR.sink.visible = false;
  if (m === 'duo') {
    if (S.slow) { S.kt = Math.max(47, S.kt - dt * (S.kt > 60 ? 4 : 1.5)); if (S.kt <= 47) { S.slow = false; uiDirty = true; } } SK.kt += (S.kt - SK.kt) * q; if (Math.abs(SK.kt - S.kt) < 0.05) SK.kt = S.kt; hideAll(['c172', 'c172b']);
    [['c172', 1, DUZ], ['c172b', 0, -DUZ]].forEach(([id, kit, z], i) => { const f = dress(id, kit), r = SK['r' + i] = VG.fly(SK.kt, kit), tp = r.st ? 7.5 : r.al - 1.5, ty = r.st ? -5.5 * clamp((1 - r.lw) * 5, 0.5, 1) : 0; SK.drop[i] += (ty - SK.drop[i]) * (dt ? 1 - Math.exp(-dt * 0.9) : 1); SK.p[i] += (tp - SK.p[i]) * q; put(f, 0, SK.drop[i], z, SK.p[i]); f.M.spin(SK.t * 9); if (kit) { kitSet(f, 0, false); f.hx.visible = false; f.tufts.visible = false; } f.wake.visible = true; f.sep.forEach(s => { s.visible = true; }); const k = r.sep.toFixed(2) + r.st; if (f.key !== k) { f.key = k; f.sep.forEach(s => s.set(u => sepC(r, u))); wakeOf(f, sd => cPt(f, sd), u => sepC(r, u)); } if (r.st && !kit) AR.sink.put(cw(id, V(-0.8, -2.6, 0)), DN, 2.6, 0.16); }); return;
  }
  if (m === 'kit') { hideAll(['c172']); const f = dress('c172', 1); f.key = ''; put(f, 0, 0, 0, 5); f.M.spin(SK.t * 9); kitSet(f, S.miss, S.helix); f.hx.visible = S.helix; f.tufts.visible = true; f.tufts.step(FL.t.value, () => 1.1); f.sep.forEach(s => { s.visible = false; }); f.wake.visible = false; return; }
  const id = m, a = m === 'mig' ? 'mal' : 'lal', on = m === 'mig' ? S.fences : S.vort; SK[a] += (S[a] - SK[a]) * q; if (Math.abs(S[a] - SK[a]) < 0.05) SK[a] = S[a]; hideAll([id]); const f = flowW(id, SK[a], on ? 1 : 0); put(f, 0, 0, 0, SK[a]); f.M.spin(SK.t * 9);
}
