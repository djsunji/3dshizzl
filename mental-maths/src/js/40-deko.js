// Was die Faustregel zeigt: Sollstrecke, Winkel, Zifferblatt für den Wind, Minutenpfosten, Piste, Funkfeuer, Höhenlinien.
/* ---------- Piste 34 in Zürich ---------- */
const RWY = group(scene);
(function piste() {
  const K = canvasTex(64, 1024), g = K.g; g.fillStyle = '#3b414b'; g.fillRect(0, 0, 64, 1024); g.fillStyle = '#f4f6fa'; g.fillRect(3, 0, 2, 1024); g.fillRect(59, 0, 2, 1024); for (let y = 90; y < 940; y += 44) g.fillRect(31, y, 3, 24); for (let i = 0; i < 6; i++) for (const y of [984, 6]) { g.fillRect(8 + i * 4, y, 2.4, 34); g.fillRect(36 + i * 4, y, 2.4, 34); } K.t.needsUpdate = true;
  const m = mesh(new T.PlaneGeometry(0.16, 3.3), new T.MeshBasicMaterial({ map: K.t, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), RWY), c = ahead(THR, RWH, 1.65 / NMK); let y = 0; for (let d = -0.2; d < 2; d += 0.1) { const p = ahead(THR, RWH, d); y = Math.max(y, hY(p.x, p.z)); }
  m.rotation.set(-Math.PI / 2, 0, 0); RWY.rotation.y = -RWH * DEG; RWY.position.set(c.x, y + 0.012, c.z); m.renderOrder = 2;
})();
/* ---------- Zifferblatt: 12 Uhr = Flugrichtung, Winkel als Minuten; Pfeile Wind, Anteil nach Regel (rosa) und exakt (grün) ---------- */
const DIAL = group(scene), DT = canvasTex(1024, 1024), DM = mesh(new T.CircleGeometry(1, 96), new T.MeshBasicMaterial({ map: DT.t, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), DIAL, null, [-Math.PI / 2, 0, 0]); DM.renderOrder = 7;
const DW = arrow('#eaf5ff', 0.022), DE = arrow(COL.ref, 0.02), DP = arrow(COL.own, 0.02); DIAL.add(DW, DE, DP);
const OVR = { xw: -30, wca: -40, gs: -40 };   // Schrift aufrecht zur Kamera der Übersicht
function dial(K) {   // K: { p, y, R, hdg, a, w, head }: head = Gegenwind statt Seitenwind
  DIAL.visible = !!K; if (!K) return; DIAL.position.set(K.p.x, K.y, K.p.z); DIAL.rotation.y = -K.hdg * DEG; DIAL.scale.setScalar(K.R);
  const g = DT.g, c = 512, an = m => (m * 6 - 90) * DEG; g.clearRect(0, 0, 1024, 1024); g.fillStyle = 'rgba(10,20,40,.62)'; g.beginPath(); g.arc(c, c, 508, 0, TAU); g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.beginPath(); g.arc(c, c, 500, 0, TAU); g.stroke();
  const mn = K.head ? 90 - K.a : K.a, f = clock(mn); if (!K.hide) { g.fillStyle = 'rgba(255,79,160,.55)'; g.beginPath(); g.moveTo(c, c); g.arc(c, c, 455, an(0), an(Math.min(60, mn))); g.closePath(); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (let m = 0; m < 60; m++) { const a = an(m), r0 = m % 5 ? 478 : 458; g.lineWidth = m % 15 ? (m % 5 ? 3 : 6) : 10; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * 496, c + Math.sin(a) * 496); g.stroke(); }
  for (const [m, t, s] of [[60, '60', 'all'], [15, '15', '¼'], [30, '30', '½'], [45, '45', '¾']]) { const a = an(m), x = c + Math.cos(a) * 350, y = c + Math.sin(a) * 350; g.save(); g.translate(x, y); g.rotate(S.view === 'top' ? 0 : S.view === 'side' ? -83 * DEG : -OVR[S.rule] * DEG); g.fillStyle = '#fff'; g.font = '800 104px Inter, system-ui, sans-serif'; g.fillText(t, 0, -22); g.fillStyle = '#ffd34d'; g.font = '800 72px Inter, system-ui, sans-serif'; g.fillText(s, 0, 60); g.restore(); } DT.t.needsUpdate = true;
  const wd = V(Math.sin(K.a * DEG), 0, -Math.cos(K.a * DEG)), up = V(0, 0.05, 0); DW.set(wd.clone().multiplyScalar(0.98).add(up), wd.clone().negate(), 0.98);
  const ax = K.head ? V(0, 0, 1) : V(-1, 0, 0), o = K.head ? V(0.035, 0, 0) : V(0, 0, 0.035), ex = K.head ? Math.cos(K.a * DEG) : Math.sin(K.a * DEG); DE.set(up.clone().sub(o), ax, Math.max(0.001, ex * 0.98)); DP.set(up.clone().add(o), ax, Math.max(0.001, f * 0.98)); DE.visible = !K.hide && ex > 0.02; DP.visible = !K.hide && f > 0.02;
}
/* ---------- Wind als Stromlinien ---------- */
const AIR = flowTubes(2.4, 0.8); AIR.renderOrder = 8; AIR.material.uniforms.uB.value = 0.14; scene.add(AIR);
/* ---------- Ziel und Funkfeuer ---------- */
const VOR = group(scene); { const w = mStd('#f4f6fa', { roughness: 0.6 }), r = mStd('#d6246e'); mesh(new T.CylinderGeometry(0.5, 0.5, 0.05, 40), w, VOR, [0, 0.12, 0]); mesh(new T.CylinderGeometry(0.16, 0.18, 0.16, 24), w, VOR, [0, 0.05, 0]); mesh(new T.CylinderGeometry(0.07, 0.07, 0.16, 16), r, VOR, [0, 0.22, 0]); mesh(new T.ConeGeometry(0.09, 0.14, 20), w, VOR, [0, 0.36, 0]); for (let i = 0; i < 24; i++) mesh(new T.SphereGeometry(0.022, 8, 6), r, VOR, [Math.cos(i / 24 * TAU) * 0.42, 0.17, Math.sin(i / 24 * TAU) * 0.42]); }
const PIN = group(scene); { const c = mStd('#ffffff', { emissive: new T.Color('#ffffff'), emissiveIntensity: 0.25 }), r = mStd(COL.red, { emissive: new T.Color(COL.red), emissiveIntensity: 0.35, side: T.DoubleSide }); mesh(new T.CylinderGeometry(0.03, 0.03, 1, 10), c, PIN, [0, 0.5, 0]); mesh(new T.BoxGeometry(0.42, 0.26, 0.02), r, PIN, [0.22, 0.86, 0]); }
/* ---------- je Regel ---------- */
let DK = { L: [], A: [], M: [], pts: [] };
const pl = (o, h, a, r, ft) => { const p = place(o, h, a, r); return V(p.x, Y(ft), p.z); };
const wedge = (o, a, b, c, op) => { const n = 14, Q = []; for (let i = 0; i < n; i++) Q.push({ p: [o, o.clone().add(a.clone().sub(o).lerp(b.clone().sub(o), i / n)), o.clone().add(a.clone().sub(o).lerp(b.clone().sub(o), (i + 1) / n))], c, a: op }); return Q; };
function deco(F) {
  const id = S.rule, v = S.v, r = RULE[id], D = { L: [], A: [], M: [], pts: [], pin: null, vor: null, dial: null, wind: null, rwy: ['xw', 'rod', 'tod', 'climb', 'cold'].includes(id) }, W = '#ffffff', h = F.P[0].h;
  const m = (t, p, c, x, dn) => D.M.push({ t, p, c: c || '#0e1b2c', x, dn }), dash = (a, b, n, c) => D.L.push({ p: seg(a, b, 40), c: c || W, a: 0.95, dash: n || 26 });
  if (id === 'te') {
    const A = pl(WEST, TRK, 0, 0, h), B = pl(WEST, TRK, v.d + v.go, 0, h), Q = pl(WEST, TRK, v.d, v.off, h), Q0 = pl(WEST, TRK, v.d, 0, h); dash(A, B, 40); D.L.push({ p: seg(Q0, Q, 12), c: COL.err }, { p: seg(Q, B, 40), c: COL.ref, a: 0 });
    D.A.push(...wedge(A, Q0, Q, COL.err, 0.35), ...wedge(B, Q0, Q, COL.blue, 0.35)); D.pin = B; m('Destination', B.clone().setY(B.y + 3), COL.red); m(`${v.off} NM off`, Q, COL.err, 0, 1); m(`${N1(Math.atan(v.off / v.d) / DEG)}°`, A.clone().lerp(Q, 0.45), COL.err, 1); m(`${N1(Math.atan(v.off / v.go) / DEG)}°`, B.clone().lerp(Q, 0.45), COL.blue, 1);
  } else if (id === 'vor') {
    const L1 = v.gs * v.t / 3600, A = pl(MITTE, TRK, 0, 0, h), Q = pl(MITTE, TRK, L1, 0, h), s = place(MITTE, TRK, 0, F.D), St = V(s.x, Y(h), s.z), G = V(s.x, hY(s.x, s.z), s.z); D.vor = G; dash(A, St, 24); dash(Q, St, 24); D.A.push(...wedge(St, A, Q, COL.err, 0.35)); D.L.push({ p: seg(G, St, 6), c: W, a: 0.5 }); m('Station', G.clone(), COL.red, 0, 1); m(`${v.b}° in ${v.t} s`, A.clone().lerp(Q, 0.5).lerp(St, 0.3), COL.err); D.pts.push(St);
  } else if (id === 'xw') {
    const p = ahead(THR, RWH, 0.9); D.dial = { p, y: Y(ELEV + 900), R: 3.2, hdg: RWH, a: v.a, w: v.w }; const e = V(p.x, 0, p.z), a = pl(THR, RWH + 180, 0, 0, ELEV + 50), b = pl(THR, RWH + 180, 8, 0, ELEV + 50 + 8 * FNM * _t3); dash(a, b, 34); D.wind = { dir: RWH + v.a, kt: v.w, o: THR, hdg: RWH + 180, a0: 0, a1: 8, w: 3, h: ELEV + 2600 }; D.pts.push(V(p.x + 2.7, Y(ELEV + 900), p.z), V(p.x - 2.7, Y(ELEV + 900), p.z), e.setY(Y(ELEV)).clone().add(V(0, 0, -2.7)));
  } else if (id === 'wca' || id === 'gs') {
    const L = id === 'wca' ? 60 : v.v / 2, A = pl(WEST, TRK, 0, 0, h), B = pl(WEST, TRK, L, 0, h), c = place(WEST, TRK, L * 0.16, L * 0.34); if (id === 'wca') { dash(A, B, 34); D.pin = B; m('60 NM', B.clone().setY(B.y + 1.5), COL.red); } D.dial = { p: c, y: Y(h), R: L * 0.31, hdg: TRK, a: v.a, w: v.w, head: id === 'gs' }; D.wind = { dir: TRK + v.a, kt: v.w, o: WEST, hdg: TRK, a0: L * 0.45, a1: L, w: L * 0.16, h: h + 1500 }; for (const [a, b] of [[-0.15, 0.34], [0.16, 0.65], [0.47, 0.34]]) D.pts.push(pl(WEST, TRK, L * a, L * b, h));
  } else if (id === 'rod' || id === 'tod') {
    if (id === 'tod') { const x = F.x, H = v.fl * 100, g = (d, c, t) => { const p = ahead(THR, RWH + 180, d), a = V(p.x, Y(H), p.z); D.L.push({ p: seg(a, V(a.x, hY(a.x, a.z), a.z), 8), c, a: 0.8, x: 1 }); m(t, a, c, 1, c === COL.ref); }; g(F.val, COL.own, `Start at ${N1(F.val)} NM`); if (Math.abs(F.val - x) > 1) g(x, COL.ref, `${N1(x)} NM`); }
    else { const n = v.d; for (let d = 1; d < n; d++) { const p = ahead(THR, RWH + 180, d), a = V(p.x, Y(ELEV + 50 + d * FNM * _t3), p.z); D.L.push({ p: seg(a, V(a.x, hY(a.x, a.z), a.z), 5), c: W, a: 0.5 }); } }
    const z = pl(THR, RWH, 0, 0, ELEV); m('Runway 34', z, COL.blue, 0, 1);
  } else if (id === 'climb') {
    const e = last(F.E.P), E = pV(e); D.L.push({ p: seg(E, V(E.x, hY(E.x, E.z), E.z), 8), c: COL.ref, a: 0.8, x: 1 }); for (let d = 1; d < 10; d++) { const q = at(F.E.P, F.E.T * d / 10), a = pV(q); D.L.push({ p: seg(a, V(a.x, hY(a.x, a.z), a.z), 5), c: W, a: 0.5 }); } m(`Needed: ${F0(rd(e.h, 10))} ft`, E, COL.ref, 1, 1);
  } else if (id === 'lvl') { const a = F.P[0], b = last(F.P); dash(V(a.x, Y(v.alt), a.z), V(b.x, Y(v.alt), b.z), 30); m(`Cleared ${F0(v.alt)} ft`, V(b.x, Y(v.alt), b.z), W); const s = at(F.P, 24); D.L.push({ p: seg(pV(s), V(s.x, Y(v.alt), s.z), 6), c: COL.own, x: 1 }); m('Start to level off', pV(s), COL.own, 1, 1); }
  else if (id === 'time') { const B = pl(WEST, TRK, v.d, 0, h); D.pin = B; dash(pl(WEST, TRK, 0, 0, h), B, 34); m('Next point', B.clone().setY(B.y + 2), COL.red); }
  else if (id === 'rad') { const p0 = place(MITTE, TRK, -F.R * 1.2, 0), p1 = place(MITTE, TRK, F.R * 2.2 + v.v / 260, 0); dash(V(p0.x, Y(h), p0.z), V(p1.x, Y(h), p1.z), 26); m('New track', V(p1.x, Y(h), p1.z), W); D.pts.push(V(p0.x, Y(h), p0.z), V(p1.x, Y(h), p1.z)); const c = pl(MITTE, TRK, F.R, -F.R, h); D.L.push({ p: seg(c, pl(MITTE, TRK, 0, -F.R, h), 8), c: COL.ref, a: 0.9, x: 1 }, { p: seg(c, pl(MITTE, TRK, F.R, 0, h), 8), c: COL.ref, a: 0.9, x: 1 }); m(`Radius ${F.R.toFixed(2)} NM`, c, COL.ref, 1); }
  else if (id === 'bank') { m('Start', pl(MITTE, TRK, 0, 0, h), W, 0, 1); }
  else if (r.g === 'air') { const a = F.P[0], b = last(F.P); dash(V(a.x, Y(F.base), a.z), V(b.x, Y(F.base), b.z), 30); if (id === 'met') m(`${F0(v.m)} m`, V(a.x, Y(F.base), a.z), W, 1); else m({ da: 'Pressure altitude ', hpa: 'Altimeter reads ', cold: 'Altimeter reads ' }[id] + F0(F.base) + ' ft', V(b.x, Y(F.base), b.z), W); }
  if (['time', 'tas', 'mach', 'gs'].includes(id)) { const st = F.T / 60 > 25 ? 300 : 60; for (const [P, c, o] of [[F.ref, COL.ref, 0], [F.P, COL.own, 0]]) for (let t = st; t <= last(P).t + 0.1; t += st) { const p = at(P, t), a = pV(p), up = c === COL.own ? 1 : -1; D.L.push({ p: [a, V(a.x, a.y + up * F.T / 60 * 0.09 * v0(id, v) / 200, a.z)], c, a: 0.95, x: 1 }); } }
  return D;
}
const v0 = (id, v) => id === 'mach' ? 460 : id === 'tas' ? v.c * 1.4 : v.gs || v.v || 120;   // grobe Fahrt für die Länge der Minutenpfosten
flHooks.push(F => {
  const D = DK = deco(F), hid = S.hide; tubeGeo(D.L.filter(l => !(hid && l.x)), DECO.geometry); fillGeo(AREA, D.A); RWY.visible = true; if (D.dial) D.dial.hide = hid; dial(D.dial);
  VOR.visible = !!D.vor; if (D.vor) VOR.position.copy(D.vor); PIN.visible = !!D.pin; if (D.pin) PIN.position.copy(D.pin);
  AIR.visible = !!D.wind; if (D.wind) { const w = D.wind, L = [], n = 9; AIR.material.uniforms.uSp.value = 0.2 + w.kt / 40; for (let i = 0; i < n; i++) for (const y of [0, 1]) { const a = w.a0 + (w.a1 - w.a0) * (i + 0.5 * y + 0.25) / n, c = place(w.o, w.hdg, a, 0), p = ahead(c, w.dir, w.w), q = ahead(c, w.dir + 180, w.w), hh = w.h - y * 900; L.push({ p: seg(V(p.x, Y(hh), p.z), V(q.x, Y(hh), q.z), 20), c: COL.wind, a: 0.95, dash: 4 }); } tubeGeo(L, AIR.geometry); }
});
function scaleDeco() { const s = (o, px) => { if (o.visible) o.scale.setScalar(clamp(camera.position.distanceTo(o.position) * PX.k * px, 0.02, 40)); }; s(PIN, phone() ? 44 : 60); s(VOR, phone() ? 40 : 56); }
