// Hilfen im Bild: Schutzraum um das Flugzeug, Abstände, Sichtkreis, Höhenband, Kontrollzone, freier Raum unter der Decke, Platz zum Umkehren.
const GRN = '#1fbf5f', RED = '#ff4455', AMB = '#ffb21e', BLU = '#2f8cff', WHT = '#ffffff', MAG = '#e0257a';
const helper = m => { m.layers.set(1); m.raycast = () => {}; m.frustumCulled = false; m.visible = false; return m; };
const flat = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, fog: false });
const line = w => { const m = tubes(w); m.visible = false; m.layers.enable(1); overScene.add(m); return m; };
const ring = (c, y, r, n = 96, a0 = 0, a1 = TAU) => [...Array(n + 1)].map((_, i) => { const a = a0 + (a1 - a0) * i / n; return V(c.x + Math.sin(a) * r, y, c.z - Math.cos(a) * r); });
const redraw = (m, k, f) => { if (m._k === k) return; m._k = k; tubeGeo(f(), m.geometry); };
const hideAns = () => tab === 'test' && PR.pick < 0;                    // Reiter Practice: Farben erst nach der Antwort
/* Schutzraum: 1500 m seitlich, 1000 ft nach oben und unten */
const BUB = group(scene), bubM = flat(GRN, 0.16), bubW = helper(mesh(new T.CylinderGeometry(VM.HOR, VM.HOR, Yf(2000), 72, 1, true), bubM, BUB)), bubT = helper(mesh(new T.CircleGeometry(VM.HOR, 72).rotateX(-Math.PI / 2), bubM, BUB)), bubL = line(2.2), DIST = line(3.4), VISR = line(2.6), TURN = line(3.6); bubT.position.y = Yf(1000);
const bubB = helper(bubT.clone()); bubB.position.y = -Yf(1000); BUB.add(bubB);
function drawBubble(p, on, ok) {
  bubW.visible = bubT.visible = bubB.visible = on; bubL.visible = on; if (!on) return; BUB.position.copy(p); const c = hideAns() ? WHT : ok ? GRN : RED; bubM.color.set(c); bubL.position.copy(p);
  redraw(bubL, 'b' + c, () => { const O = V(0, 0, 0), h = Yf(1000); return [{ p: ring(O, h, VM.HOR), c }, { p: ring(O, -h, VM.HOR), c }, ...[45, 135, 225, 315].map(a => ({ p: [V(Math.sin(a * DEG) * VM.HOR, -h, -Math.cos(a * DEG) * VM.HOR), V(Math.sin(a * DEG) * VM.HOR, h, -Math.cos(a * DEG) * VM.HOR)], c, a: 0.7 }))]; });
}
// Abstand zur Wolke als Linie mit Endstrichen
function drawDist(p, ok) {
  const on = S.mode === 'min' && S.cl !== 'none' && S.view !== 'pilot' && !S.band; DIST.visible = on; if (!on) return; DIST.position.copy(p);
  redraw(DIST, [S.cl, S.dh, S.dv, ok, hideAns()].join(), () => { const c = hideAns() ? WHT : ok ? GRN : RED, e = S.cl === 'side' ? V(0, 0, -S.dh) : V(0, Yf(S.dv) * (S.cl === 'above' ? 1 : -1), 0), u = S.cl === 'side' ? V(0, 110, 0) : V(160, 0, 0); return [{ p: [V(0, 0, 0), e], c }, { p: [e.clone().add(u), e.clone().sub(u)], c }]; });
}
const distEnd = V(0, 0, 0), distAt = p => distEnd.copy(p).add(S.cl === 'side' ? _t.set(0, 0, -S.dh * 0.55) : _t.set(0, Yf(S.dv) * (S.cl === 'above' ? 0.55 : -0.55), 0));
/* Sichtkreis am Boden der Bahnhöhe und Platz zum Umkehren */
function drawVis(p, vis, on, turn, kt, hdg) {
  VISR.visible = on && vis < 9999; if (VISR.visible) { VISR.position.copy(p); redraw(VISR, 'v' + Math.round(vis / 20), () => [{ p: ring(V(0, 0, 0), 0, vis, 128), c: WHT, dash: 64, a: 0.95 }]); }
  TURN.visible = turn; if (!turn) return; TURN.position.copy(p); TURN.rotation.y = HDG(hdg); const q = VM.turn(kt); redraw(TURN, 't' + kt, () => { const s = kt * VM.KT * 5, L = [V(0, 0, 0), V(s, 0, 0)]; for (let a = 4; a <= 180; a += 4) L.push(V(s + Math.sin(a * DEG) * q.r, 0, q.r - Math.cos(a * DEG) * q.r)); L.push(V(-900, 0, 2 * q.r)); return [{ p: L, c: q.ahead < S.vis ? GRN : RED }]; });
}
/* Höhenband: die höhere von 3,000 ft über Meer und 1,000 ft über Grund, zwei Farben */
let BANDM = null; function bandMesh() {
  if (BANDM) return BANDM; const x0 = -20000, z0 = -24000, n = 120, m = 160, d = 400, pos = [], col = [], I = [], a = new T.Color(BLU), b = new T.Color('#ff9d2e');
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = x0 + i * d, z = z0 + j * d, g = groundF(x, z), t = VM.bandTop(g), c = g > 2000 ? b : a; pos.push(x, Yf(t), z); col.push(c.r, c.g, c.b); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(I); BANDM = helper(mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false, fog: false }), scene)); return BANDM;
}
/* Kontrollzone (vereinfacht) und der Raum, der unter der Decke bleibt */
const CX = VM.CTR.x * 1000, CZ = VM.CTR.z * 1000, CR = VM.CTR.r * 1000, CB0 = 480, CTRW = helper(mesh(new T.CylinderGeometry(CR, CR, Yf(VM.CTR.top) - CB0, 96, 1, true), flat(BLU, 0.2), scene, [CX, (Yf(VM.CTR.top) + CB0) / 2, CZ])), CTRL = line(2.4);
const SLOT = helper(mesh(new T.CylinderGeometry(1, 1, 1, 72), flat(GRN, 0.22), scene)), SLOTL = line(2.4), RUL = line(3), SR = 2600, ADM = VM.AD * VM.FT, SLC = V(1300, 0, -900);
function drawCtr(on) { CTRW.visible = on; CTRL.visible = on; if (on) redraw(CTRL, 'c', () => { const O = V(CX, 0, CZ), G = ring(O, 0, CR, 180).map(p => p.setY(groundM(p.x, p.z) + 12)); return [{ p: G, c: BLU }, { p: ring(O, Yf(VM.CTR.top), CR, 128), c: BLU }]; }); }
// Freier Raum über dem Platz: unten 500 ft über Grund, oben 1,000 ft unter der Wolke (VFR) oder knapp unter der Wolke (Sonder-VFR)
function room() { const c = S.ceil, z = VM.zone(ctrCase()); return z.r === 'vfr' ? [500, S.cov === 'FEW' || S.cov === 'SCT' ? c : c - 1000, GRN] : z.r === 'svfr' ? [500, c, AMB] : [0, 0, RED]; }
const ctrCase = () => ({ gv: S.gv, fv: S.op === 'cross' ? Math.max(1500, S.gv) : S.gv, ceil: S.cov === 'BKN' || S.cov === 'OVC' ? S.ceil : null, heli: S.ac === 'h145', night: S.night, op: S.op, auth: S.auth });
function drawSlot(on) {
  const [lo, hi, c] = on ? room() : [0, 0, RED], v = on && hi - lo > 20; SLOT.visible = v; SLOTL.visible = v; if (v) { SLOT.material.color.set(c); SLOT.scale.set(SR, Yf(hi - lo), SR); SLOT.position.set(SLC.x, ADM + Yf((lo + hi) / 2), SLC.z); redraw(SLOTL, [lo, hi, c].join(), () => [{ p: ring(SLC, ADM + Yf(lo), SR), c }, { p: ring(SLC, ADM + Yf(hi), SR), c }]); }
  RUL.visible = on; if (on) redraw(RUL, [S.ceil, S.cov].join(), () => { const x = -200, z = 700, L = [{ p: [V(x, ADM, z), V(x, ADM + Yf(S.ceil), z)], c: WHT }]; for (const [f, col] of [[600, AMB], [1500, GRN]]) L.push({ p: ring(V(x, 0, z), ADM + Yf(f), 170, 40), c: col }); return L; });
}
/* Bahn im Reiter Fly */
const TRK = line(3.2), TRG = line(1.6);
