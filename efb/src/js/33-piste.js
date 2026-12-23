// An der Piste: farbiger Streifen mit den Abschnitten des Starts (breit: mit den Zahlen im FMS, schmal: mit den richtigen Zahlen),
// Schleifspur, Funken und Staub am Heck, der Winkel am Heck und die Tore für V1, VR, Abheben.
const OV = new T.Group(); scene.add(OV);
const flatM = (c, a, off) => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -(off || 10), polygonOffsetUnits: -6 * (off || 10), toneMapped: false });
const unit = new T.PlaneGeometry(1, 1); unit.rotateX(-Math.PI / 2); unit.translate(0.5, 0, 0);
const laneOn = () => /^(over|side|end|chase|tail)$/.test(S.view) && !(S.mode === 'catch' && !CT.done);
const strip = (c, a, z, w) => { const m = new T.Mesh(unit, flatM(c, a, 10)); m.position.set(0, 0.12, z); m.scale.z = w; m.renderOrder = 9; m.frustumCulled = false; OV.add(m); return m; };
const SEG = {}, SEGB = {}; let zA = 50, zB = 61;
for (const k in PH) { SEG[k] = { m: strip(PH[k][0], k === 'left' ? 0.55 : 0.96, 50, 8), x0: 0, x1: 0, on: false }; SEGB[k] = { m: strip(PH[k][0], k === 'left' ? 0.35 : 0.6, 61, 4), on: false };
  const g = SEG[k]; g.lab = label('dim', () => V((g.x0 + g.x1) / 2, 3, zA + 1), () => laneOn() && g.on && g.x1 - g.x0 > (S.view === 'over' ? 90 : 20) && !(k === 'acc' && S.view !== 'over'), k === 'over' || k === 'drag' ? 0 : k === 'left' ? 1 : 3); }
// Abschnitte eines Starts: [Name, von, bis]
function phases(R) {
  const x = k => { const z = R.get(k); return z ? z.x : null; }, end = R.tr[R.tr.length - 1].x, out = [], P = (k, a, b) => { if (b > a + 0.5) out.push([k, a, b]); }, L = RW.L;
  if (R.o.fail === 'stop' && x('v1') !== null) { const v = x('v1'); P('acc', R.x0, v); P('brk', v, Math.min(end, L)); if (end < L) P('left', end, L); else P('over', L, end); return out; }
  const r = x('vr'), l = x('lof'), t = x('tail'); if (r === null) { P('acc', R.x0, Math.min(end, L)); if (end > L) P('over', L, end); return out; }
  const e = l === null ? end : l, m = t === null ? e : Math.min(t, e); P('acc', R.x0, Math.min(r, L)); P('rot', r, Math.min(m, L)); if (t !== null) P('drag', m, Math.min(e, L)); if (e < L) P('left', e, L); else P('over', L, e); return out;
}
function setStrips() {
  for (const [host, R, lab] of [[SEG, RUN.a, 1], [SEGB, RUN.b, 0]]) { for (const k in host) host[k].on = false; if (!R || R.park) continue; for (const [k, a, b] of phases(R)) { const g = host[k]; g.on = true; g.x0 = a; g.x1 = b; g.m.position.x = a; g.m.scale.x = b - a; if (lab) setLabel(g.lab, `${PH[k][1]} <small>${fmt(Math.round((b - a) / 5) * 5)} m</small>`, k === 'left' ? C.ok : PH[k][0]); } }
}
function placeStrips() {
  const on = laneOn(), wd = S.view === 'over' ? 4 : 1; zA = wd > 1 ? 64 : 48; zB = wd > 1 ? 94 : 56;
  for (const [h, z, w] of [[SEG, zA, 8 * wd], [SEGB, zB, 4 * wd]]) for (const k in h) { const g = h[k]; g.m.visible = on && g.on && (h === SEG || (!!RUN.b && S.cmp)); g.m.position.z = z; g.m.scale.z = w; }
}
const MARKS = [...Array(6)].map(() => { const m = { on: false, p: V() }; m.o = label('v', () => m.p, () => m.on && laneOn(), 2); return m; }), markL = tubes(2.6); markL.renderOrder = 13; OV.add(markL);

/* ---------- Heck auf der Piste: Schleifspur, Funken, Staub ---------- */
const TP = [-12.25, 2.094];                                              // tiefster Punkt des Hecks vor den Hauptfahrwerken (m), wie in tail-strike/
const lift = th => clamp(-(TP[0] * Math.sin(th * DEG) + TP[1] * Math.cos(th * DEG)), 0, 0.33);   // ausgefederte Beine
const scrape = new T.Mesh(unit, flatM('#e9e6df', 0.85, 14)); scrape.position.y = 0.1; scrape.scale.z = 0.7; scrape.renderOrder = 11; scrape.frustumCulled = false; scene.add(scrape);
const NSP = 90, SPK = new T.InstancedMesh(new T.BoxGeometry(1, 0.05, 0.05), new T.MeshBasicMaterial({ color: new T.Color(3.2, 1.7, 0.5), toneMapped: false }), NSP), SPD = (() => { const R = rng(4177); return [...Array(NSP)].map(() => [R(), R() - 0.5, R(), R()]); })(); SPK.frustumCulled = false; scene.add(SPK); const _so = new T.Object3D();
const DUST = volume(scene, [0, 0.7, 0], [0, 0, Math.PI - 0.06], 26, 5, 2, { r0: 0.1, sp: 2.0 });
function placeTail(s) {
  const R = RUN.a, t = R.get('tail'), l = R.get('lof'), x1 = l ? l.x : R.tr[R.tr.length - 1].x, on = !!t && S.t >= t.t, tx = TP[0] * Math.cos(s.th * DEG);
  const near = /^(side|tail|chase|end)$/.test(S.view), act = on && s.tail > 0.5 && s.h < 0.4; scrape.visible = on && near; if (on) { scrape.position.x = t.x + tx; scrape.scale.x = Math.max(0.5, Math.min(s.x, x1) - t.x); }
  DUST.set(act && near ? 0.6 : 0); DUST.H.position.set(s.x + tx, 0.5, 0); SPK.visible = act && near; if (!SPK.visible) return;
  SPD.forEach((p, i) => { const u = (S.t * (2.2 + p[0]) + p[2] * 7) % 1; _so.position.set(s.x + tx - u * (7 + 9 * p[0]), 0.1 + Math.max(0, u * (2.4 * p[3]) - 2.2 * u * u * p[3] * 1.2), p[1] * (0.7 + 3.4 * u)); _so.rotation.set(0, p[1] * 0.4, -0.12); _so.scale.set((1 - u) * (0.5 + p[0]), (1 - u) * (0.6 + p[2]), 1); _so.updateMatrix(); SPK.setMatrixAt(i, _so.matrix); }); SPK.instanceMatrix.needsUpdate = true;
}
// Winkel: Pistenebene, Rumpfachse und die Grenze, bei der das Heck aufsetzt
const angL = tubes(2.4); angL.renderOrder = 24; scene.add(angL); const angLb = label('v', () => angLb.p || V(), () => S.view === 'tail' && !!angLb.p && laneOn(), 0);
function placeAngle(s) {
  const on = S.view === 'tail' && s.h < 25 && !RUN.a.park && laneOn(); angL.visible = on; if (!on) { angLb.p = null; return; }
  const z = 3.2, o = V(s.x, s.h + 0.15, z), L = 17, arm = a => o.clone().add(V(-Math.cos(a * DEG) * L, -Math.sin(a * DEG) * L + 0, 0)), up = a => V(s.x + Math.cos(a * DEG) * L, s.h + 0.3 + Math.sin(a * DEG) * L, z), arc = []; for (let i = 0; i <= 16; i++) { const a = s.th * i / 16 * DEG; arc.push(V(s.x + Math.cos(a) * L * 0.8, s.h + 0.3 + Math.sin(a) * L * 0.8, z)); }
  const hot = s.th > s.lim - 1.5 && s.h < 1, c = hot ? '#ff4d55' : '#ffffff'; tubeGeo([{ p: [up(0), V(s.x, s.h + 0.3, z)], c: '#ffffff', a: 0.8 }, { p: [V(s.x, s.h + 0.3, z), up(s.th)], c }, { p: arc, c }, ...(s.h < 2 ? [{ p: [V(s.x + L * 0.72, s.h + 0.3 + Math.tan(s.lim * DEG) * L * 0.72, z), up(s.lim)], c: '#ff4d55' }] : [])], angL.geometry);
  angLb.p = up(s.th / 2).add(V(1.5, 0, 0)); setLabel(angLb, `Pitch ${s.th.toFixed(1)}° <small>tail touches at ${s.lim.toFixed(1)}°</small>`, undefined, 'lbl v' + (hot ? ' red' : ''));
}
// Localizer-Antenne hinter der Piste (steht im Flughafen aus startschub/)
const locLb = label('tag', () => V(EF.LOC, 6, -20), () => S.view === 'end' && laneOn(), 3); setLabel(locLb, 'Localizer antenna <small>310 m after the end</small>', C.amb);
