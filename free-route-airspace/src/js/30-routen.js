// Vergleich: Luftstrassennetz, die Route auf dem Netz und die freie Route mit je einem A321neo. Dazu die Punkte der FRA als Zeichen
// (E Dreieck auf der Spitze nach oben, X nach unten, beides Raute mit Kern, I Kreis, D und A Quadrat) und der eigene Flugplan.
let AWY = null, FRE = null, rtKey = '';
const onL = () => S.on ? S.on.split('+') : [];
const NETM = tubes(1.5), NETD = dots(FR.NET.length, 5), RA = tubes(5), RF = tubes(5), GA = tubes(2.4), GF = tubes(2.4), CURA = new T.Mesh(new T.BufferGeometry(), volMat(COL.awy, 0.1)), CURF = new T.Mesh(new T.BufferGeometry(), volMat(COL.fra, 0.13)); RAUM.add(NETM, NETD, CURA, CURF, GA, GF, RA, RF); NETM.renderOrder = 10; NETD.renderOrder = 11; RA.renderOrder = 16; RF.renderOrder = 17; CURA.renderOrder = CURF.renderOrder = 6; CURA.frustumCulled = CURF.frustumCulled = false; GA.renderOrder = GF.renderOrder = 6;
tubeGeo(FR.EDGE.map(([a, b]) => ({ p: [V(X3(a.p[0]), 0, Z3(a.p[1])), V(X3(b.p[0]), 0, Z3(b.p[1]))], c: '#1f3b64', a: 0.75 })), NETM.geometry);
{ const p = NETD.geometry.attributes.position.array, c = NETD.geometry.attributes.color.array; FR.NET.forEach((q, i) => { p[i * 3] = X3(q.p[0]); p[i * 3 + 2] = Z3(q.p[1]); c[i * 3] = 0.12; c[i * 3 + 1] = 0.23; c[i * 3 + 2] = 0.4; }); }
themeHooks.push(d => { const c = new T.Color(d ? '#b9cff0' : '#1f3b64'), a = NETM.geometry.attributes.aCol, b = NETD.geometry.attributes.color; for (let i = 0; i < a.count; i++) { a.array[i * 4] = c.r; a.array[i * 4 + 1] = c.g; a.array[i * 4 + 2] = c.b; a.array[i * 4 + 3] = d ? 0.22 : 0.34; } a.needsUpdate = true; for (let i = 0; i < b.count; i++) { b.array[i * 3] = c.r; b.array[i * 3 + 1] = c.g; b.array[i * 3 + 2] = c.b; } b.needsUpdate = true; });

/* ---------- Flugzeuge ---------- */
const PLA = group(scene), PLF = group(scene); let JET = null, jetTried = false;
function buildPlane() {
  if (jetTried) return; jetTried = true; try { const A = window.makeA321(T, renderer, { srgb: false }), R = A.ROOT || A.root; if (A.pose) A.pose({ gear: 0, conf: 0 }); R.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); R.updateMatrixWorld(true); const b = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) b.expandByObject(o); }); R.position.x -= (b.min.x + b.max.x) / 2; if (A.CY) R.position.y -= A.CY;
    const k = 5 / (b.max.x - b.min.x), g = new T.Group(); g.add(R); g.scale.setScalar(k); PLF.add(g); const h = g.clone(true); PLA.add(h); JET = A;
    const env = t => R.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture); } catch (e) { console.error('A321', e); }
}
const p3 = q => V(X3(q.p[0]), YF(q.fl), Z3(q.p[1]));
function curtain(m, R) { const pos = [], I = []; R.forEach((q, i) => { const p = p3(q); pos.push(p.x, 0.1, p.z, p.x, p.y, p.z); if (i) { const j = (i - 1) * 2; I.push(j, j + 1, j + 2, j + 2, j + 1, j + 3); } }); m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.geometry.setIndex(I); }
function plan() {
  const k = [S.rt, S.goal, S.w, S.fl, S.on].join(); if (k === rtKey) return; rtKey = k; AWY = FR.airway(S.rt, S.w, S.fl, onL()); FRE = FR.free(S.rt, S.goal, S.w, S.fl, onL());
  for (const [o, m, g, c, u, y] of [[AWY, RA, GA, COL.awy, CURA, 0.3], [FRE, RF, GF, COL.fra, CURF, 0.36]]) { tubeGeo([{ p: o.R.map(p3), c }], m.geometry); tubeGeo([{ p: o.R.map(q => p3(q).setY(y)), c, dash: 50, a: 0.9 }], g.geometry); curtain(u, o.R); }
}
const endT = () => Math.max(S.show === 'fra' ? 0 : AWY.end, S.show === 'awy' ? 0 : FRE.end);
function updRoute() {
  const c = S.mode === 'compare', a = c && S.show !== 'fra', f = c && S.show !== 'awy'; if (c) plan(); RA.visible = GA.visible = a; RF.visible = GF.visible = f; CURA.visible = a && S.lift > 0.3; CURF.visible = f && S.lift > 0.3; NETM.visible = NETD.visible = (c && S.net && S.show !== 'fra'); NETM.position.y = NETD.position.y = YF(S.mode === 'traffic' ? 350 : S.fl);
  PLA.visible = PLF.visible = false; if (!c || S.lift < 0.3 && S.view !== 'chart') return; buildPlane();
  for (const [o, G, on] of [[AWY, PLA, a], [FRE, PLF, f]]) { if (!on || !JET) continue; const q = FR.posAt(o, S.t), R = o.R, i = clamp(Math.floor(q.i), 0, R.length - 2), x = p3(R[Math.max(0, i - 1)]), y = p3(R[Math.min(R.length - 1, i + 2)]), d = y.sub(x), p = p3(q); G.visible = true; G.position.set(p.x, p.y * S.lift + 0.1, p.z); G.rotation.set(0, Math.atan2(-d.z, d.x), 0); G.children[0].rotation.z = Math.atan2(d.y, Math.hypot(d.x, d.z)) * 0.6 * S.lift; }
}

/* ---------- Punkte der FRA als Zeichen mit fester Grösse ---------- */
const SYM = { I: 0, E: 1, X: 2, EX: 3, D: 4, A: 4, AD: 4 };
const ptMat = new T.ShaderMaterial({ uniforms: { uS: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false,
  vertexShader: 'attribute vec3 color; attribute vec2 aK; uniform float uS; varying vec3 vC; varying float vK; void main(){ vC = color; vK = aK.x; gl_PointSize = aK.y * uS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 vC; varying float vK;
float tri(vec2 p){ return max(abs(p.x) * 0.9 + p.y * 0.52, -p.y) - 0.42; }
void main(){ vec2 p = (gl_PointCoord - 0.5) * 2.0; p.y = -p.y; float d = vK < 0.5 ? length(p) - 0.62 : vK < 1.5 ? tri(p + vec2(0.0, 0.12)) : vK < 2.5 ? tri(vec2(p.x, -p.y) + vec2(0.0, 0.12)) : vK < 3.5 ? min(tri(p), tri(vec2(p.x, -p.y))) : max(abs(p.x), abs(p.y)) - 0.55;
  if (d > 0.24) discard; gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.0, 0.1, d)), smoothstep(0.24, 0.14, d)); }` });
const PTS = new T.Points(new T.BufferGeometry(), ptMat); PTS.frustumCulled = false; PTS.renderOrder = 18; RAUM.add(PTS); let ptList = [], ptKey = '';
const planL = () => { const L = S.mid ? S.mid.split('+').map(n => FR.byN[n]) : []; if (S.pa) L.unshift(FR.byN[S.pa]); if (S.pb) L.push(FR.byN[S.pb]); return L; };
const kindOf = q => { const t = FR.TASK[S.task]; if (FR.AP[t.a] && FR.CON[t.a].includes(q)) return 'D'; if (FR.AP[t.b] && FR.CON[t.b].includes(q)) return 'A'; return q.t; };
function updPts() {
  let L = []; const h = hid();
  if (S.mode === 'plan') L = FR.PT.filter(q => FR.SEE.includes(q.k) && (q.t || !q.b)).map(q => ({ q, t: kindOf(q) })); else if (S.mode === 'compare' && S.pts) { const on = new Set([...(S.show !== 'awy' ? FRE.pts : []), ...(S.show === 'awy' ? AWY.pts : [])]), rs = routeStates(); L = FR.PT.filter(q => q.t === 'I' && rs.has(q.k)).map(q => ({ q, t: on.has(q) && (q === FRE.pts[0] || q === FRE.pts[FRE.pts.length - 1]) ? 'AD' : 'I', on: on.has(q) })); }
  const pl = S.mode === 'plan' ? planL() : [], key = [S.mode, S.task, S.pts, S.hl, pl.map(q => q.n).join(), rtKey, S.show, h].join(); PTS.visible = L.length > 0; PTS.position.y = YF(S.mode === 'plan' ? S.pfl : S.fl); if (key === ptKey) return; ptKey = key; ptList = L; if (!L.length) return;
  const P = [], C2 = [], K = [], c = new T.Color(); for (const o of L) { const hl = S.hl && !(S.hl === 'E' && o.t.includes('E') || S.hl === 'X' && o.t.includes('X') || S.hl === o.t || S.hl === 'AD' && 'AD'.includes(o.t)), r = pl.includes(o.q) || o.on; P.push(X3(o.q.p[0]), 0, Z3(o.q.p[1])); c.set(r ? (S.mode === 'plan' ? COL.plan : COL.fra) : COL[o.t] || COL.AD); if (hl) c.lerp(new T.Color('#9aa9bd'), 0.8); C2.push(c.r, c.g, c.b); K.push(SYM[o.t] || 0, hl ? 8 : r ? 22 : o.t === 'I' ? 12 : 19); }
  const g = PTS.geometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C2, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 2)); ptMat.uniforms.uS.value = Math.min(2, devicePixelRatio || 1) * (phone() ? 0.85 : 1);
}

/* ---------- Der eigene Flugplan ---------- */
const PLR = tubes(5), PLD = tubes(3); PLR.renderOrder = 17; PLD.renderOrder = 16; RAUM.add(PLR, PLD); let CHK = null, chkKey = '';
function updPlan() {
  const on = S.mode === 'plan'; PLR.visible = PLD.visible = false; if (!on) return; const t = FR.TASK[S.task], L = planL(), key = [S.task, S.pfl, L.map(q => q.n)].join(); if (key !== chkKey) { chkKey = key; CHK = FR.check(L, S.pfl, t.on, S.task); }
  const y = YF(S.pfl), at = q => V(X3(q.p[0]), y, Z3(q.p[1])), bad = new Set(S.filed ? CHK.E.filter(e => e.s >= 0).map(e => e.s) : []), R = [], D2 = [];
  for (let i = 1; i < L.length; i++) R.push({ p: seg(at(L[i - 1]), at(L[i]), 8), c: bad.has(i - 1) ? '#e0364b' : S.filed ? CHK.ok ? COL.fra : '#f4f7fc' : COL.plan });
  for (const [e, q, u] of [[t.a, L[0], 1], [t.b, L[L.length - 1], 0]]) if (FR.AP[e] && q && (u ? S.pa : S.pb)) { const a = FR.AP[e].p; D2.push({ p: [...Array(13)].map((_, i) => { const v = i / 12; return V(X3(lerp(a[0], q.p[0], v)), y * Math.sin(v * Math.PI / 2), Z3(lerp(a[1], q.p[1], v))); }), c: COL.AD, dash: 9 }); }
  if (R.length) { tubeGeo(R, PLR.geometry); PLR.visible = true; } if (D2.length) { tubeGeo(D2, PLD.geometry); PLD.visible = true; }
}
