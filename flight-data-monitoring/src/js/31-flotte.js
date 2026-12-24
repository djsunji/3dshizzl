// Alle Flüge des Jahres im Raum: jede Linie ein Anflug, gefärbt nach der Stufe des Ereignisses. Dazu der übliche Bereich (90 % der Flüge),
// die Treffer am Tor bei 500 ft, der Stapel der Aufsetzpunkte auf der Piste und die Verteilung der Aufsetzpunkte nach Monaten.
const GPY = (x, d) => THR_EL + (x - GS.x) * Math.tan((GPA + (d || 0) * DOT_GS) * DEG), GPZ = (x, d) => d * 0.0525 * (x - LOC.x) * 1000 / LOC_THR;
const flat = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide }, o));
const quads = Q => { const p = []; for (const [a, b, c, d] of Q) for (const v of [a, b, c, a, c, d]) p.push(v.x, v.y, v.z); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return g; };
const FLT = group(scene), exF = x => lerp(1, S.view === 'gate' ? 1 : S.ex, sstep(0.5, 2.2, x - THR27.x));
const PXn = FNM.map(n => THR27.x + n * NMK);
const smpX = (i, j) => (j < NP - 1 ? PXn[j] : THR27.x - FD.pk[i][EI.td] / 1000), smpB = x => Math.max(THR_EL, Y(pathFt(x))) + GH, smpY = (i, j) => FD.h[i * NP + j] / 4 * FTK, smpZ = (i, j) => FD.z[i * NP + j] / 1e4;
/* ---------- Linien: ein Netz, Farbe je Flug, wachsen mit dem Jahr ---------- */
const FLM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPx: { value: PX.k }, uW: { value: 1.5 }, uN: { value: NFL }, uA: { value: 0 }, uB: { value: NFL }, uEx: { value: 4 }, uX: { value: THR27.x }, uFade: { value: 1 } },
  vertexShader: `attribute vec3 aN; attribute vec2 aD; attribute float aI; attribute vec4 aCol; uniform float uPx, uW, uN, uA, uB, uEx, uX; varying vec4 vCol; varying float vX;
void main(){ float k = mix(1.0, uEx, smoothstep(0.5, 2.2, position.x - uX)); vec4 w = vec4(position + vec3(0.0, aD.x * k, aD.y * k), 1.0); float d = length(cameraPosition - w.xyz), ev = step(0.5, aCol.a), neu = clamp(1.0 - (uN - aI) / 26.0, 0.0, 1.0);
  w.xyz += aN * (uW * (1.0 + 1.1 * ev + 1.2 * neu) * 0.5 * uPx * d); vCol = aCol; vCol.a = max(vCol.a, 0.75 * neu); vCol.rgb = mix(vCol.rgb, vec3(1.0), 0.45 * neu * (1.0 - ev)); vX = clamp((uN - aI) * 0.16, 0.0, 1.0) * 14.5 - (14.5 - (position.x - uX) - 1.4);
  gl_Position = (aI >= uN || aI < uA || aI >= uB) ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * w; }`,
  fragmentShader: 'uniform float uFade; varying vec4 vCol; varying float vX; void main(){ if (vX < 0.0) discard; gl_FragColor = vec4(vCol.rgb, vCol.a * uFade); }' });
lineMats.push(FLM);
const FLG = new T.BufferGeometry(), SD = 3;
{
  const nv = NFL * NP * SD, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), dv = new Float32Array(nv * 2), id = new Float32Array(nv), idx = new Uint32Array(NFL * (NP - 1) * SD * 6); let v = 0, q = 0;
  for (let i = 0; i < NFL; i++) for (let j = 0; j < NP; j++) { const x = smpX(i, j), y = smpB(x), dy = smpY(i, j), dz = smpZ(i, j); for (let s = 0; s < SD; s++) { const a = s / SD * TAU + 0.4; pos.set([x, y, 0], v * 3); nor.set([0, Math.sin(a), Math.cos(a)], v * 3); dv.set([dy, dz], v * 2); id[v] = i; if (j < NP - 1) { const s1 = (s + 1) % SD - s; idx.set([v, v + SD, v + s1, v + s1, v + SD, v + s1 + SD], q); q += 6; } v++; } }
  FLG.setAttribute('position', new T.BufferAttribute(pos, 3)); FLG.setAttribute('aN', new T.BufferAttribute(nor, 3)); FLG.setAttribute('aD', new T.BufferAttribute(dv, 2)); FLG.setAttribute('aI', new T.BufferAttribute(id, 1)); FLG.setAttribute('aCol', new T.BufferAttribute(new Float32Array(nv * 4), 4)); FLG.setIndex(new T.BufferAttribute(idx, 1));
}
const FLL = new T.Mesh(FLG, FLM); FLL.frustumCulled = false; FLL.renderOrder = 7; FLL.raycast = () => {}; FLT.add(FLL);
let LEVS = new Uint8Array(NFL), levKey = '';
const inMon = i => !S.mon || MOF[i] === S.mon - 1, yrN = () => { if (S.yr >= 12) return NFL; const m = Math.floor(S.yr); return M0[m] + (S.yr - m) * MFL[m]; };
const shown = i => i < yrN() && inMon(i);
function colorFleet() {
  const k = [S.ev, S.sh, S.only, isDark() || S.night].join(); if (k === levKey) return; levKey = k; const a = FLG.attributes.aCol, c = new T.Color(), cs = LC.map(h => new T.Color(h)), nm = new T.Color(isDark() || S.night ? '#8fb4ee' : '#1f4f9c');
  for (let i = 0; i < NFL; i++) { const l = LEVS[i] = levOf(i, S.ev, S.sh); c.copy(l ? cs[l] : nm); const al = l ? 0.92 : S.only ? 0.03 : 0.15; for (let v = i * NP * SD, e = v + NP * SD; v < e; v++) a.setXYZW(v, c.r, c.g, c.b, al); } a.needsUpdate = true; paintDots(); paintPile();
}
/* ---------- Der gewählte Flug ---------- */
const PCK = tubes(4.5); PCK.renderOrder = 9; FLT.add(PCK); let pickKey = '';
const linePt = (i, j) => { const x = smpX(i, j), k = exF(x); return V(x, smpB(x) + smpY(i, j) * k, smpZ(i, j) * k); };
function drawPick() { const on = S.pick >= 0 && S.view !== 'ridge' && S.view !== 'td'; PCK.visible = on; const k = S.pick + '|' + (S.view === 'gate' ? 1 : S.ex); if (!on || k === pickKey) return; pickKey = k; tubeGeo([{ p: [...Array(NP).keys()].map(j => linePt(S.pick, j)), c: COWN }], PCK.geometry); }
/* ---------- Üblicher Bereich: 5 % bis 95 % der Flüge ---------- */
const COR = group(FLT), COM = new T.Mesh(new T.BufferGeometry(), flat('#38bdf8', 0.22)), COL_ = tubes(2.4); COM.renderOrder = 5; COL_.renderOrder = 8; COM.raycast = () => {}; COR.add(COM, COL_); let corKey = '';
const bandOf = (arr, j, m) => { const v = []; for (let i = 0; i < NFL; i++) if (!m || MOF[i] === m - 1) v.push(arr(i, j)); return [pctl(v, 0.05), pctl(v, 0.5), pctl(v, 0.95)]; };
function drawCorr() {
  COR.visible = S.corr && !['gate', 'td', 'ridge'].includes(S.view); const k = S.mon + '|' + S.ex; if (!COR.visible || k === corKey) return; corKey = k;
  const R = PXn.map((x, j) => { const f = exF(x), a = bandOf(smpY, j, S.mon), b = bandOf(smpZ, j, S.mon), y = smpB(x); return [V(x, y + a[0] * f, b[0] * f), V(x, y + a[2] * f, b[0] * f), V(x, y + a[2] * f, b[2] * f), V(x, y + a[0] * f, b[2] * f)]; }), Q = [];
  for (let j = 1; j < R.length; j++) for (let s = 0; s < 4; s++) Q.push([R[j - 1][s], R[j][s], R[j][(s + 1) % 4], R[j - 1][(s + 1) % 4]]); COM.geometry.dispose(); COM.geometry = quads(Q);
  tubeGeo([...[0, 1, 2, 3].map(s => ({ p: R.map(r => r[s]), c: '#0ea5e9' })), ...R.filter((_, j) => j % 3 === 0).map(r => ({ p: r, c: '#0ea5e9', a: 0.6, closed: true }))], COL_.geometry);
}
/* ---------- Tor bei 500 ft: wo die Flüge durchgehen ---------- */
const GX = xAt(500), GJ = (GX - THR27.x) / NMK, gj = FNM.findIndex(n => n <= GJ), gu = (FNM[gj - 1] - GJ) / (FNM[gj - 1] - FNM[gj]);
const hitG = i => V(GX, GPY(GX, 0) + lerp(smpY(i, gj - 1), smpY(i, gj), gu), lerp(smpZ(i, gj - 1), smpZ(i, gj), gu));
const GAT = group(FLT), DOTS = new T.InstancedMesh(new T.CircleGeometry(0.0021, 14).rotateY(Math.PI / 2), new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: 0.92 }), NFL); DOTS.frustumCulled = false; DOTS.renderOrder = 6; GAT.add(DOTS);
{ const m4 = new T.Matrix4(); for (let i = 0; i < NFL; i++) { const p = hitG(i); m4.setPosition(p.x + (i % 40) * 1e-5, p.y, p.z); DOTS.setMatrixAt(i, m4); } const P = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(c => V(GX, GPY(GX, c[1]), GPZ(GX, c[0]))), L = tubes(4); tubeGeo([{ p: P, c: COK, closed: true }, { p: [V(GX, GPY(GX, 0), GPZ(GX, -1)), V(GX, GPY(GX, 0), GPZ(GX, 1))], c: '#ffffff', a: 0.8, dash: 30 }, { p: [V(GX, GPY(GX, -1), 0), V(GX, GPY(GX, 1), 0)], c: '#ffffff', a: 0.8, dash: 8 }], L.geometry); L.renderOrder = 7; const f = new T.Mesh(quads([P]), flat('#0b1a33', 0.42)); f.position.x = -0.0008; f.renderOrder = 4; GAT.add(L, f); }
function paintDots() { const c = new T.Color(), cs = ['#a9ccff', LC[1], LC[2], LC[3]].map(h => new T.Color(h)); for (let i = 0; i < NFL; i++) DOTS.setColorAt(i, c.copy(cs[LEVS[i]])); DOTS.instanceColor.needsUpdate = true; }
/* ---------- Stapel der Aufsetzpunkte: je Landung ein Klotz an seinem Ort auf der Piste ---------- */
const PIL = group(FLT), BIN = 50, ROW = 5, PILE = new T.InstancedMesh(new T.BoxGeometry(0.0455, 1, 0.0082), new T.MeshStandardMaterial({ roughness: 0.55, envMapIntensity: 0.35 }), NFL); PILE.frustumCulled = false; PIL.add(PILE); let pileKey = '', PIX = [], PH = 0.008;
const tdE = () => EVT[EI.td], tdShift = () => (S.ev === 'td' ? S.sh : 0), tdLev = i => lvl(tdE(), FD.pk[i][EI.td], tdShift());
function drawPile() {
  PIL.visible = S.view === 'td'; if (!PIL.visible) return; const k = '' + S.mon; if (k !== pileKey) {
    pileKey = k; PIX = []; const n = {}, m4 = new T.Matrix4(), q0 = new T.Quaternion(), slot = []; for (let i = 0; i < NFL; i++) if (inMon(i)) { const b = Math.floor(FD.pk[i][EI.td] / BIN), c = n[b] = (n[b] || 0) + 1; PIX.push(i); slot.push([b, c - 1]); }
    PH = clamp(0.34 / Math.ceil(Math.max(...Object.values(n)) / ROW), 0.004, 0.014); PIX.forEach((i, j) => { const [b, c] = slot[j]; m4.compose(V(THR27.x - (b + 0.5) * BIN / 1000, THR_EL + 0.0012 + (Math.floor(c / ROW) + 0.5) * PH, (c % ROW - 2) * 0.0089), q0, V(1, PH * 0.9, 1)); PILE.setMatrixAt(j, m4); }); PILE.instanceMatrix.needsUpdate = true; paintPile();
  }
  const N_ = yrN(); let c = PIX.length; if (N_ < NFL) { c = 0; while (c < PIX.length && PIX[c] < N_) c++; } PILE.count = c;
}
function paintPile() { const c = new T.Color(), cs = ['#22a55b', LC[1], LC[2], LC[3]].map(h => new T.Color(h)); PIX.forEach((i, j) => PILE.setColorAt(j, c.copy(cs[tdLev(i)]))); if (PILE.instanceColor) PILE.instanceColor.needsUpdate = true; }
// Grenzen quer über die Piste
const LIMS = [0, 1, 2].map(l => { const g = group(FLT), L = tubes(4), f = new T.Mesh(quads([[V(0, 0.001, -0.034), V(0, 0.05, -0.034), V(0, 0.05, 0.034), V(0, 0.001, 0.034)]]), flat(LC[l + 1], 0.3)); tubeGeo([{ p: [V(0, 0.001, -0.034), V(0, 0.05, -0.034), V(0, 0.05, 0.034), V(0, 0.001, 0.034)], c: LC[l + 1] }], L.geometry); L.renderOrder = 6; f.renderOrder = 5; g.add(L, f); return g; });
const limX = l => THR27.x - (tdE().lim[l] + tdShift()) / 1000;
/* ---------- Monate: Verteilung der Aufsetzpunkte als Bergrücken, Säulen für die Häufigkeit ---------- */
const RDG = group(FLT), RZ = m => 0.17 + m * 0.105, RX = d => THR27.x - d / 1000, RY = THR_EL + 0.006, RID = [];
{ const b = new T.Mesh(new T.PlaneGeometry(1.95, 1.42).rotateX(-Math.PI / 2), flat('#0c1a30', 0.72)); b.position.set(RX(640), RY - 0.002, RZ(5.5)); b.renderOrder = 2; RDG.add(b); }
const kde = m => { const I = []; for (let i = M0[m]; i < M0[m + 1]; i++) I.push(FD.pk[i][EI.td]); const D_ = []; for (let d = 150; d <= 1250; d += 12) { let s = 0; for (const v of I) s += Math.exp(-((d - v) ** 2) / (2 * 38 * 38)); D_.push([d, s / I.length]); } return D_; };
for (let m = 0; m < 12; m++) { const g = group(RDG), D_ = kde(m), H = 0.62, z = RZ(m), f = new T.Mesh(quads(D_.slice(1).map((p, i) => [V(RX(D_[i][0]), RY, z), V(RX(D_[i][0]), RY + D_[i][1] * H, z), V(RX(p[0]), RY + p[1] * H, z), V(RX(p[0]), RY, z)])), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: true })), L = tubes(2.6);
  tubeGeo([{ p: D_.map(p => V(RX(p[0]), RY + p[1] * H, z)), c: '#ffffff' }, { p: [V(RX(150), RY, z), V(RX(1250), RY, z)], c: '#7f93b5', a: 0.7 }], L.geometry); L.renderOrder = 6; f.renderOrder = 5; const bar = mesh(new T.BoxGeometry(0.05, 1, 0.05), mStd(LC[2], { roughness: 0.5 }), g); g.add(f, L); RID.push({ g, f, D: D_, z, bar }); }
const MEDL = tubes(4); MEDL.renderOrder = 8; RDG.add(MEDL); { const q = p => [...Array(12).keys()].map(m => V(RX(pctl(FD.pk.slice(M0[m], M0[m + 1]).map(k => k[EI.td]), p)), RY + 0.004, RZ(m))); tubeGeo([{ p: q(0.5), c: '#38bdf8' }, { p: q(0.95), c: '#f97316', dash: 40 }], MEDL.geometry); }
let rdKey = '';
const inEv = (i, ev, sh) => levOf(i, ev, sh) > 0;
// Ereignisse eines Monats: Anzahl und je 100 Landungen, nur bis zum Stand des Jahres
function monStat(m, ev, sh) { let n = 0; for (let i = M0[m]; i < M0[m + 1]; i++) if (inEv(i, ev, sh)) n++; return { n, fl: MFL[m], r: n / MFL[m] * 100 }; }
const BARX = RX(-150);
function drawRidge() {
  RDG.visible = S.view === 'ridge'; if (!RDG.visible) return; const k = [S.ev, S.sh, S.base].join(); if (k !== rdKey) { rdKey = k; const cs = ['#22a55b', LC[1], LC[2], LC[3]].map(h => new T.Color(h)); RID.forEach((R, m) => { const c = []; for (let i = 1; i < R.D.length; i++) { const l = lvl(tdE(), R.D[i][0] - 6, tdShift()); for (let q = 0; q < 6; q++) c.push(cs[l].r, cs[l].g, cs[l].b); } R.f.geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const s = monStat(m, S.ev, S.sh), v = S.base === 'rate' ? s.r : s.n; R.v = v; }); const mx = Math.max(1, ...RID.map(R => R.v)); RID.forEach(R => { const h = Math.max(0.002, R.v / mx * 0.3); R.bar.scale.y = h; R.bar.position.set(BARX, RY + h / 2, R.z); R.top = RY + h; }); }
  RID.forEach((R, m) => { R.g.visible = S.yr > m + 0.02; const u = clamp((S.yr - m) * 1.4, 0.02, 1); R.f.scale.y = 1; R.g.position.y = 0; R.g.scale.y = u; R.g.position.y = RY * (1 - u); }); MEDL.geometry.setDrawRange(0, Infinity); MEDL.visible = S.yr >= 11.9;
}
function drawFleet() {
  const on = S.sc === 'fleet'; FLT.visible = on; if (!on) return; FLM.uniforms.uN.value = yrN(); FLM.uniforms.uA.value = S.mon ? M0[S.mon - 1] : 0; FLM.uniforms.uB.value = S.mon ? M0[S.mon] : NFL; FLM.uniforms.uEx.value = S.ex; FLM.uniforms.uFade.value = S.corr ? 0.75 : 1;
  colorFleet(); drawPick(); drawCorr(); FLL.visible = S.view !== 'ridge' && S.view !== 'gate'; GAT.visible = S.view === 'gate'; if (GAT.visible) { const n = yrN(); if (S.mon) { DOTS.count = Math.max(0, Math.min(Math.floor(n), M0[S.mon])); } else DOTS.count = Math.floor(n); DOTS.visible = true; }
  drawPile(); drawRidge(); LIMS.forEach((g, l) => { g.visible = S.view === 'td'; g.position.set(limX(l), THR_EL + 0.001, 0); });
}
