// Pfeile für die Kräfte, Haltelinien auf der Piste und Stromfäden, auf denen Luft wandert (für beide Triebwerke am Flugzeug und das Triebwerk im Schnitt).
/* ---------- Pfeile im Raum ---------- */
function arrow3(col, w, par) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: new T.Color(col).convertSRGBToLinear(), emissive: new T.Color(col).convertSRGBToLinear(), emissiveIntensity: 0.62, roughness: 0.7, envMapIntensity: 0.25, toneMapped: false });
  const sh = new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, 1, 20).translate(0, 0.5, 0), m), hd = new T.Mesh(new T.ConeGeometry(w * 1.15, w * 2.3, 24).translate(0, w * 1.15, 0), m); g.add(sh, hd); (par || scene).add(g); g.visible = false; const up = V(0, 1, 0), d = V(0, 0, 0);
  g.tip = V(0, 0, 0); g.mid = V(0, 0, 0); g.set = (from, dir, len) => { g.visible = len > w * 0.5; if (!g.visible) return; const k = Math.min(1, len / (w * 3)), hl = w * 2.3 * k; g.position.copy(from); d.copy(dir).normalize(); g.quaternion.setFromUnitVectors(up, d); sh.scale.set(k, Math.max(0.01, len - hl), k); hd.scale.setScalar(k); hd.position.y = len - hl; g.tip.copy(from).addScaledVector(d, len); g.mid.copy(from).addScaledVector(d, len / 2); }; return g;
}
const FA = { lift: arrow3(C.lift, 0.9), load: arrow3(C.load, 0.9), aero: arrow3(C.aero, 0.8), rev: arrow3(C.rev, 0.8), brk: arrow3(C.brk, 0.8) }, KA = 6.5, KV = 9;   // m je m/s², m für das ganze Gewicht
const hideForces = () => { for (const k in FA) FA[k].visible = false; };
function forces(o) {
  const W = BR.AC.m * BR.G, on = S.forces && /^(side|chase)$/.test(S.view); if (!on || !o || o.air) { hideForces(); return; }
  const n = o.wl + o.wr, B = V(-1, 0, 0);
  FA.lift.set(acPt(-0.4, 6.4, 0), V(0, 1, 0), o.L / W * KV); { const l = n / W * KV; FA.load.set(V(o.x + 0.2, Math.max(0.2, l + 0.15), -10.2), V(0, -1, 0), l); }
  FA.aero.set(acPt(-19, 7.6, 0), B, o.ad * KA); FA.rev.set(acPt(E0.x - 4.6, 1.7, -8.4), B, Math.max(0, o.ar - o.af) * KA); FA.brk.set(V(o.x - 1.6, 0.6, -6.4), B, o.ab * KA);
}

/* ---------- Haltelinien quer über die Piste ---------- */
const BARS = {}; for (const [k, c] of [['stop', C.own], ['ref', '#ffffff'], ['cut', '#ff3b30']]) { const m = new T.Mesh(new T.PlaneGeometry(1.6, RW.W + 6), new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -70 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.08; m.renderOrder = 9; m.visible = false; scene.add(m); BARS[k] = m; }
function stopBar(k, x) { const m = BARS[k]; m.visible = x !== null; if (x !== null) m.position.x = x; }

/* ---------- Stromfäden ---------- */
const FLOW_FS = 'uniform float uT, uA; varying vec4 vCol; varying float vL; void main(){ float f = fract(vL - uT); float a = 0.16 + 0.84 * smoothstep(0.25, 0.92, f) * (1.0 - smoothstep(0.94, 1.0, f)); gl_FragColor = vec4(vCol.rgb, vCol.a * a * uA); }';
function streams(w, par, ro) { const m = tubes(w, { fragmentShader: FLOW_FS }); m.material.uniforms.uT = { value: 0 }; m.material.uniforms.uA = { value: 1 }; m.renderOrder = ro || 12; par.add(m); return m; }
// Linien [{ p, c, a, a1, ph, len }]: len = Abstand der wandernden Lichter in m
function streamGeo(L, m) { tubeGeo(L.map(l => Object.assign({ dash: 1 }, l)), m.geometry); const al = m.geometry.attributes.aL; let v = 0; for (const l of L) { if (l.p.length < 2) continue; let tot = 0; for (let i = 1; i < l.p.length; i++) tot += l.p[i].distanceTo(l.p[i - 1]); const n = l.p.length * SIDES; for (let i = 0; i < n; i++, v++) al.array[v] = (al.array[v] * tot + (l.s0 || 0)) / (l.len || 1.6) + (l.ph || 0); } al.needsUpdate = true; }
const smoothPath = (P, n) => new T.CatmullRomCurve3(P, false, 'centripetal').getPoints(n);
const AIRC = { cold: '#48b4ff', back: '#5ff0e0', hot: '#ff8a3c' };
// Strömung durch ein Triebwerk mit Fan nach vorn (−s): k Hülse offen, V Fahrt (m/s), r Drehzahlanteil. hrs: Uhrpositionen, back: Bilder nur der hinteren Hälfte
const PH = (() => { const r = mulberry(31); return [...Array(200)].map(() => r()); })();
function engineFlow(o) {
  const L = [], pt = (s, r, a) => V(s, r * Math.cos(a), -r * Math.sin(a)), len = 1.1 + 1.1 * o.r, back = Math.min(1, 0.35 + 0.65 * o.r);
  o.hrs.forEach((h, i) => { const a = h * Math.PI / 6, ph = PH[i % 200], x0 = 1.18 + 0.44 * ((i * 0.618) % 1), open = o.k > 0.3 + 0.35 * ph;
    const inn = [[-2.6, 1.05 + 0.25 * ph], [-1.5, 0.9 + 0.12 * ph], [-0.75, 0.62 + 0.24 * ph], [0, 0.66 + 0.22 * ph], [0.75, 0.74 + 0.14 * ph]];
    if (!open) { L.push({ p: smoothPath(inn.concat([[1.5, 0.80 + 0.1 * ph], [2.3, 0.78 + 0.12 * ph], [3.2, 0.74 + 0.16 * ph], [o.far || 6, 0.78 + 0.3 * ph]]).map(q => pt(q[0], q[1], a)), 44), c: AIRC.cold, a: 0.95, a1: 0.1, ph, len }); return; }
    const p = inn.concat([[1.02, 0.86], [x0 + 0.1, 0.97], [x0 + 0.02, 1.08]]), q = BR.plume(x0, o.V, o.r), v1 = p.map(z => pt(z[0], z[1], a)); const m = smoothPath(v1, 24); let s = 0; for (let j = 1; j < m.length; j++) s += m[j].distanceTo(m[j - 1]);
    L.push({ p: m, c: AIRC.cold, a: 0.95, ph, len }); const w = q.P.map((z, j) => { const f = a + (i % 2 ? 1 : -1) * 0.10 * smooth(j, 0, 30); return pt(z[0], z[1], f); }); L.push({ p: smoothPath(w, 40), c: o.col && !q.inl ? o.col : q.inl ? '#ffd23f' : AIRC.back, a: back, a1: q.inl ? back : 0.02, ph, len, s0: s }); });
  (o.core || []).forEach((h, i) => { const a = h * Math.PI / 6, ph = PH[60 + i], c1 = [[-1.4, 0.5], [-0.75, 0.38], [-0.1, 0.40], [0.4, 0.40], [0.95, 0.27], [1.4, 0.19], [1.85, 0.2]].map(q => pt(q[0], q[1], a)), c2 = [[1.85, 0.2], [2.1, 0.24], [2.5, 0.37], [3.0, 0.5], [3.3, 0.46], [3.9, 0.36], [5.2, 0.36], [o.far || 6, 0.42]].map(q => pt(q[0], q[1], a)); L.push({ p: smoothPath(c1, 24), c: AIRC.cold, a: 0.9, ph, len }, { p: smoothPath(c2, 28), c: AIRC.hot, a: 0.95, a1: 0.08, ph, len, s0: 3.3 }); });
  return L;
}
// Stromfäden an beiden Triebwerken des Flugzeugs
const ACF = [-1, 1].map(sd => { const h = new T.Group(); h.position.set(E0.x, E0.y, sd * E0.z); h.rotation.y = Math.PI; body.add(h); const m = streams(2.4, h, 14); m.userData = { sd, key: '' }; return m; });
const HRS_AC = [1, 1.7, 2.4, 3.1, 3.8, 4.5, 7.5, 8.2, 8.9, 9.6, 10.3, 11];
function acFlow(o, dt) {
  for (const m of ACF) { const l = m.userData.sd < 0, k = o ? l ? o.rl : o.rr : 0, r = o ? l ? o.nl : o.nr : 0, on = o && !o.air && k > 0.3 && o.gs > 0.5 && /^(side|chase|eng)$/.test(S.view); m.visible = !!on; if (!on) continue;
    const key = [k.toFixed(1), Math.round(o.V / 4), r.toFixed(1)].join(); if (m.userData.key !== key) { m.userData.key = key; streamGeo(engineFlow({ k, V: o.V, r, hrs: HRS_AC, core: [2, 5, 9], far: 7 }), m); } m.material.uniforms.uT.value += dt * (1.5 + 2.2 * r); m.material.uniforms.uA.value = 0.85; }
}
