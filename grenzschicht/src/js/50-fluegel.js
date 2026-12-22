// Flügelformen: vier Grundrisse mit gleicher Fläche und Spannweite auf einem Mast im Windkanal. Die Auftriebsverteilung kommt aus der
// Traglinie; wo der örtliche Anstellwinkel zu gross wird, löst die Strömung ab (rot, mit Rauch und flatternden Wollfäden).
const WNG = group(scene), WM = group(WNG);         // WM dreht mit dem Anstellwinkel um die Bezugslinie
let WN = null, wgKey = '';
const MWX = 0.3;                                    // Drehpunkt als Anteil der Wurzelsehne
const wPl = () => BL.PLAN[S.plan], wRef = () => wPl().xle(0) + 0.32 * wPl().c(0) + (wPl().sw ? 0.75 : 0);
// Punkt auf dem Flügel: Seite sd, Anteil Halbspannweite e, Anteil Sehne f, oben/unten (Schränkung dreht den Schnitt um 25 %)
function wPt(sd, e, f, up, out) {
  const P = wPl(), c = P.c(e), q = BL.surf('round', f, up, S.slatO && e > 0.5 ? { slat: true } : null), a = S.wash * e * DEG, dx = (q[0] - 0.25) * c, dy = q[1] * c, ca = Math.cos(a), sa = Math.sin(a);
  return (out || V(0, 0, 0)).set(P.xle(e) + 0.25 * c + dx * ca - dy * sa - wRef(), dx * sa + dy * ca, sd * e * BL.HB);
}
const NWX = 44, NWS = 46, WFX = [...Array(NWX + 1)].map((_, i) => 0.5 - 0.5 * Math.cos(i / NWX * Math.PI)), WE = [...Array(NWS + 1)].map((_, i) => i / NWS < 1 ? Math.sin(i / NWS * Math.PI / 2) * 0.35 + 0.65 * i / NWS : 1);
const WSIDE = [1, -1].map(sd => { const g = new T.BufferGeometry(), n = NWX + 1, idx = [], H = (NWS + 1) * n;
  for (const u of [0, 1]) for (let j = 0; j < NWS; j++) for (let i = 0; i < NWX; i++) { const a = u * H + j * n + i, b = a + 1, c = a + n, d = c + 1; if ((u === 0) === (sd > 0)) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  const tip = NWX; for (let i = 0; i < tip; i++) { const a = NWS * n + i, b = a + 1, c = H + a, d = c + 1; if (sd > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(2 * H * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(2 * H * 3).fill(1), 3)); g.setIndex(idx); mesh(g, secMat, WM); return { sd, g, H, n }; });
// Halterung in der Mitte (kein Rumpf: hier geht es nur um den Flügel), Mast, Zubehör
const POD = group(WM), MAST = group(WNG);
{ const pts = [...Array(33)].map((_, i) => { const u = i / 32; return new T.Vector2(0.42 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.75) + 0.0001, (u - 0.4) * 3.6); }); const m = mesh(new T.LatheGeometry(pts, 40), TM.steel, POD); m.rotation.z = -Math.PI / 2; }
mesh(new T.CylinderGeometry(0.16, 0.26, 5.0, 24), TM.steel, MAST, [0.25, -2.75, 0]).scale.set(1.6, 1, 0.7); mesh(new T.CylinderGeometry(0.9, 1.0, 0.14, 40), TM.navy, MAST, [0.25, YB + 0.08, 0]);
const STRP = [1, -1].map(() => mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: 0xd6246e, roughness: 0.5, side: T.DoubleSide }), WM)), FNC = [1, -1].map(() => mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: 0x0b2350, roughness: 0.4, metalness: 0.3, side: T.DoubleSide }), WM));
const WLIN = tubes(2.2); WLIN.renderOrder = 6; WM.add(WLIN);
const AILP = V(0, 0, 0), WSP = V(0, 0, 0), STP = V(0, 0, 0), FNP = V(0, 0, 0);
function buildPlan() {
  const k = [S.plan, S.wash, S.strip, S.fence, S.slatO].join(); if (k === wgKey) return; wgKey = k; const p = V(0, 0, 0);
  for (const w of WSIDE) { const a = w.g.attributes.position; for (const u of [0, 1]) for (let j = 0; j <= NWS; j++) for (let i = 0; i <= NWX; i++) { wPt(w.sd, WE[j], WFX[i], u ? 0 : 1, p); a.setXYZ(u * w.H + j * w.n + i, p.x, p.y, p.z); } a.needsUpdate = true; w.g.computeVertexNormals(); w.g.computeBoundingSphere(); }
  const L = [], aln = (sd, e0, e1, f) => [...Array(17)].map((_, k) => wPt(sd, lerp(e0, e1, k / 16), f, 1).add(V(0, 0.015, 0)));
  for (const sd of [1, -1]) { L.push({ p: [wPt(sd, 0.62, 0.99, 1).add(V(0, 0.015, 0)), ...aln(sd, 0.62, 0.94, 0.76), wPt(sd, 0.94, 0.99, 1).add(V(0, 0.015, 0))], c: '#0b2350', a: 0.95 }); if (S.slatO) L.push({ p: aln(sd, 0.5, 0.995, 0.15), c: '#0b2350', a: 0.95 }); }
  tubeGeo(L, WLIN.geometry); AILP.copy(wPt(1, 0.78, 0.86, 1));
  STRP.forEach((m, i) => { m.visible = S.strip; if (!S.strip) return; const sd = i ? -1 : 1, pos = [], idx = []; for (let k = 0; k <= 10; k++) { const e = lerp(0.1, 0.3, k / 10), a = wPt(sd, e, 0.012, 1), b = wPt(sd, e, 0.012, 0), c = wPt(sd, e, 0, 1).add(V(-0.2, -0.03, 0)); pos.push(a.x, a.y, a.z, c.x, c.y, c.z, b.x, b.y, b.z); if (k) { const q = k * 3; idx.push(q - 3, q, q - 2, q - 2, q, q + 1, q - 2, q + 1, q - 1, q - 1, q + 1, q + 2); } } m.geometry.dispose(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); m.geometry = g; });
  STP.copy(wPt(1, 0.2, 0, 1)).add(V(-0.2, 0.1, 0));
  FNC.forEach((m, i) => { m.visible = S.fence; if (!S.fence) return; const sd = i ? -1 : 1, pos = [], idx = []; for (let k = 0; k <= 20; k++) { const f = 0.8 * k / 20, a = wPt(sd, 0.55, f, 1), h = 0.34 * Math.sin(Math.PI * Math.pow(k / 20, 0.6)) + 0.02; pos.push(a.x - 0.05, a.y - 0.02, a.z, a.x - 0.05, a.y + h, a.z); if (k) { const q = k * 2; idx.push(q - 2, q, q - 1, q - 1, q, q + 1); } } m.geometry.dispose(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); m.geometry = g; });
  FNP.copy(wPt(1, 0.55, 0.3, 1)).add(V(0, 0.35, 0));
}
const fAt = e => { const x = clamp(e * WN.st.length - 0.5, 0, WN.st.length - 1), i = Math.min(WN.st.length - 2, Math.floor(x)); return lerp(WN.st[i].f, WN.st[i + 1].f, x - i); };
function paintPlan() {
  const last = WE.map(e => fAt(Math.min(e, 0.99)));
  for (const w of WSIDE) { const c = w.g.attributes.color; for (let j = 0; j <= NWS; j++) { const fs = last[j] + 0.012 * Math.sin(j * 1.9); for (let i = 0; i <= NWX; i++) { _c.copy(cW); if (fs < 0.985) _c.lerp(cSep, 0.78 * smooth(WFX[i], fs - 0.03, fs + 0.03)); c.setXYZ(j * w.n + i, _c.r, _c.g, _c.b); c.setXYZ(w.H + j * w.n + i, cW.r, cW.g, cW.b); } } c.needsUpdate = true; }
}
/* ---------- Rauch über den abgerissenen Teilen: Schichten in verschiedener Höhe über dem Flügel ---------- */
const WSMK = new T.Mesh(new T.BufferGeometry(), smokeMat(0.34, 1.1)); WSMK.frustumCulled = false; WSMK.renderOrder = 6; WM.add(WSMK);
function buildWSmoke() {
  const pos = [], av = [], af = [], idx = [], NU = 18, NL = 5, NE2 = 40, p = V(0, 0, 0); let n = 0;
  for (const sd of [1, -1]) for (let l = 0; l < NL; l++) { const b0 = n; for (let j = 0; j <= NE2; j++) { const e = 0.04 + 0.955 * j / NE2, f = fAt(Math.min(e, 0.99)), c = wPl().c(e), s = clamp((0.86 - f) / 0.5, 0, 1), h = 0.42 * c * (1 - f) * (l + 0.4) / NL, x1 = 1 + 0.9 * (1 - f);
      for (let i = 0; i <= NU; i++) { const u = i / NU, x = lerp(f, x1, u); wPt(sd, e, Math.min(1, x), 1, p); if (x > 1) { p.x += (x - 1) * c; p.y += (x - 1) * c * Math.tan(S.wA * DEG) * 0.9; } p.y += h * Math.sqrt(u) * 1.15; pos.push(p.x, p.y, p.z); av.push(0.15 + 0.7 * (l + 0.5) / NL); af.push(s * smooth(u, 0, 0.12) * (1 - smooth(u, 0.45, 1)) * (l === 0 ? 0.6 : 1)); n++; } }
    for (let j = 0; j < NE2; j++) for (let i = 0; i < NU; i++) { const a = b0 + j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
  const g = WSMK.geometry; g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aV', new T.Float32BufferAttribute(av, 1)); g.setAttribute('aF', new T.Float32BufferAttribute(af, 1)); g.setIndex(idx); WSMK.visible = WN.area > 0.004;
}
/* ---------- Wollfäden, Strömung auf der Oberfläche, Randwirbel, Rauchlinien ---------- */
const WTX = 7, WTE = 20, WTF = tufts(WTX * WTE * 2, WM);
function drift(e) { return wPl().sw ? smooth(e, 0.05, 0.7) * smooth(S.wA, 3, 13) * (S.fence ? (e < 0.55 ? 0.75 : 0.45 * smooth(e, 0.55, 0.95) + 0.1) : 1) : 0; }
function stepWTufts() {
  WTF.visible = S.tufts; if (!S.tufts || !WN) return; const p = V(0, 0, 0), q = V(0, 0, 0), t = V(0, 0, 0); let id = 0;
  for (const sd of [1, -1]) for (let j = 0; j < WTE; j++) { const e = 0.1 + 0.87 * j / (WTE - 1), f = fAt(e), dr = drift(e); for (let i = 0; i < WTX; i++) { const x = 0.1 + 0.82 * i / (WTX - 1), r = hash(id); wPt(sd, e, x, 1, p); wPt(sd, e, Math.min(1, x + 0.04), 1, q); t.subVectors(q, p).normalize();
      if (f < 0.985 && x > f) { const a = Math.sin(tph * (5 + 3 * r) + r * 40), b = Math.sin(tph * (8 + 3 * r) + r * 70); _d.set(-0.35 + 0.8 * a, 0.5 + 0.3 * b, 0.9 * b + sd * dr * 0.6); setTuft(WTF, id, p, _d, 0.3, '#c4001a'); }
      else { _d.copy(t); _d.z += sd * dr * (0.35 + 0.9 * x) + 0.06 * Math.sin(tph * 9 + r * 30); _d.y += 0.03; setTuft(WTF, id, p, _d, 0.3, '#12233c'); } id++; } }
  WTF.instanceMatrix.needsUpdate = true; WTF.instanceColor.needsUpdate = true;
}
const WFLO = flowTubes(2.4, 0.9), WSUR = flowTubes(3, 0.8); WFLO.renderOrder = 7; WSUR.renderOrder = 7; WNG.add(WFLO); WM.add(WSUR); WFLO.material.uniforms.uB.value = 0.45;
const SPP = V(0, 0, 0);
function buildWFlow() {
  const L = [], p = V(0, 0, 0), a = S.wA * DEG;
  WM.updateMatrixWorld(true);
  // Randwirbel: Stärke mit dem Auftrieb an der Spitze
  const k = clamp(WN.CL, 0, 1.6);
  for (const sd of [1, -1]) { wPt(sd, 0.985, 0.9, 1, p); WM.localToWorld(p); const x0 = p.x, y0 = p.y, z0 = p.z; for (let m = 0; m < 4; m++) { const P = []; for (let i = 0; i <= 120; i++) { const u = i / 120, x = x0 - 0.5 + u * (XE - x0 - 0.5), ph = m / 4 * TAU + (x - x0) * (0.9 + 1.0 * k) * 1.1, r = (0.07 + 0.42 * smooth(u, 0, 0.5)) * Math.sqrt(k + 0.05); P.push(V(x, y0 + r * Math.cos(ph) - 0.5 * u * k, z0 + sd * -r * Math.sin(ph) - sd * 0.35 * u)); } L.push({ p: P, c: '#8fd0ff', a: 0.8 * smooth(k, 0.05, 0.5), a1: 0.05, dash: 9 }); } }
  // Rauchlinien über den Flügel
  for (const sd of [1, -1]) for (let j = 0; j < 6; j++) { const e = 0.13 + 0.8 * j / 5, f = fAt(e), P = [], c = wPl().c(e), top = [], h0 = 0.16; for (let i = 0; i <= 16; i++) { wPt(sd, e, i / 16, 1, p); p.y += h0 * (1 + 0.6 * i / 16) + (i / 16 > f ? 0.40 * c * (1 - f) * Math.sqrt((i / 16 - f) / (1.001 - f)) * 1.1 : 0); p.z += sd * drift(e) * 0.25 * (i / 16) ** 2; top.push(WM.localToWorld(p.clone())); }
    const A = top[0], B = top[16], up = 0.55 * WN.CL; for (let i = 0; i < 26; i++) { const x = lerp(XA + 1, A.x, i / 26), d = (A.x - x); P.push(V(x, A.y - up * (1 - Math.exp(-d / 2.2)) * 1.0, A.z)); } P.push(...top);
    const sl = f < 0.8 ? 0.0 : -Math.tan(a) * 0.55; for (let i = 1; i <= 30; i++) { const d = (XE - 1 - B.x) * i / 30; P.push(V(B.x + d, B.y + sl * 2.6 * (1 - Math.exp(-d / 2.6)) - 0.02 * d, B.z)); }
    L.push({ p: P, c: '#ffffff', a: 0.75, a1: f < 0.8 ? 0.12 : 0.45, dash: 13 }); }
  tubeGeo(L, WFLO.geometry);
  // Strömung in der Grenzschicht: am Pfeilflügel nach aussen
  const Q = []; if (wPl().sw) for (const sd of [1, -1]) for (let j = 0; j < 6; j++) { let e = 0.1 + 0.13 * j; const P = []; for (let i = 0; i <= 30; i++) { const x = 0.05 + 0.9 * i / 30; if (x > fAt(Math.min(e, 0.99))) break; if (e < 0.98) { wPt(sd, e, x, 1, p); P.push(p.clone().add(V(0, 0.04, 0))); } e += drift(e) * 0.0125 * (0.4 + 1.6 * x); if (S.fence && e > 0.54 && 0.1 + 0.13 * j < 0.54) e = 0.54; } if (P.length > 3) Q.push({ p: P, c: '#22b8f0', a: 1, dash: 4 }); if (j === 3 && sd > 0 && P.length) SPP.copy(P[Math.min(P.length - 1, 14)]); }
  tubeGeo(Q, WSUR.geometry); WSUR.visible = Q.length > 0;
}
const wLift = arrow(C.green, 0.12); WNG.add(wLift); const WLP = V(0, 0, 0), WCG = group(WNG);
{ const b = canvasTex(128, 128), g = b.g; g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.fill(); g.fillStyle = '#0e1b2c'; for (const q of [0, 2]) { g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 52, q * Math.PI / 2, (q + 1) * Math.PI / 2); g.fill(); } g.lineWidth = 8; g.strokeStyle = '#0e1b2c'; g.beginPath(); g.arc(64, 64, 56, 0, TAU); g.stroke(); const s = new T.Sprite(new T.SpriteMaterial({ map: b.t, depthTest: false })); s.scale.setScalar(0.55); s.renderOrder = 12; WCG.add(s); }
function wingRebuild() {
  WN = BL.wing({ plan: S.plan, aoa: S.wA, wash: S.wash, strip: S.strip, fence: S.fence, slatO: S.slatO });
  buildPlan(); WM.rotation.z = -S.wA * DEG; WM.updateMatrixWorld(true); paintPlan(); buildWSmoke(); buildWFlow(); stepWTufts();
  // Auftrieb im Druckpunkt: Weg gegen die Lage ohne Ablösung, siebenfach vergrössert (sonst kaum zu sehen)
  const x = clamp(WN.xref - wRef() - 7 * WN.Cm / Math.max(0.3, WN.CL), -2.2, 2.6); WLP.copy(WM.localToWorld(V(x, 0.55, 0))); wLift.set(WLP, V(0, 1, 0), 0.2 + 2.1 * Math.max(0, WN.CL)); WCG.position.copy(WM.localToWorld(V(WN.xref - wRef() - 0.25, 0.15, 0.62)));
  wPt(1, clamp(WN.first, 0.12, 0.95), 0.7, 1, WSP); WSP.y += 0.3;
}
function wingPlace(dt) { wLift.visible = S.view !== 'above'; tph += dt; stepWTufts(); WFLO.visible = S.flow; }
const inW = () => S.mode === 'wings', wl = v => WM.localToWorld(_lv.copy(v));
label('Ailerons', '', '#0b57d0', () => wl(AILP), () => inW(), 3);
label('Stall starts here', '', COL.sep, () => wl(WSP), () => inW() && WN && WN.margin < 0.05 && !WN.wide, 1);
label('Spanwise flow', 'the boundary layer drifts to the tip', COL.lam, () => wl(SPP), () => inW() && !!wPl().sw && S.wA > 5 && !S.fence, 2);
label('Stall strip', 'makes the root stall first', C.mag, () => wl(STP), () => inW() && S.strip, 2);
label('Wing fence', 'stops the spanwise flow', '#8c9cab', () => wl(FNP), () => inW() && S.fence, 2);
label('Outboard slat', '', '#8c9cab', () => wl(_lw.copy(wPt(1, 0.75, 0.05, 1, _p)).add(_d.set(0, 0.1, 0))), () => inW() && S.slatO, 3);
label('Tip vortex', '', '#8fd0ff', () => wl(_lw.copy(wPt(-1, 1, 1, 1, _p)).add(_d.set(2.2, 0, 0))), () => inW() && S.flow, 6);
label('Lift', 'at the centre of pressure', C.green, () => _lv.copy(WLP).add(_lw.set(0, 0.35 + 2.1 * Math.max(0, WN ? WN.CL : 0), 0)), () => inW() && S.view !== 'above', 5);
label('Centre of gravity', '', '#0e1b2c', () => WCG.position, () => inW() && S.view !== 'above', 6);
