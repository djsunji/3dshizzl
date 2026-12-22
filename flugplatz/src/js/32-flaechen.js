// Die Flächen im Raum: Hindernisbegrenzungsflächen (Anflug, Übergang, innere Horizontal-, Kegel-, Abflugfläche), die Flächen der
// hindernisfreien Zone, die neuen Flächen ab 2030 und die Schutzflächen am Boden (Streifen, planierter Teil, RESA, Freifläche,
// Stoppfläche). Alles aus den Massen in dims(); y in km über der Schwelle, die Gruppe SG streckt die Höhen mit EX.k.
const SG = group(scene, [0, TH_Y, 0]); SG.userData.y0 = TH_Y; EX.groups.push(SG);
const surfMat = (c, o) => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uO: { value: o === undefined ? 0.26 : o }, uG: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'varying vec3 vP; varying float vD; void main(){ vP = position * 1000.0; vec4 q = modelViewMatrix * vec4(position, 1.0); vD = -q.z; gl_Position = projectionMatrix * q; }',
  // Höhenlinien alle 10 m (ebene Flächen: Gitter 500 m), sie blassen aus, wenn sie zu dicht liegen
  fragmentShader: `uniform vec3 uC; uniform float uO; uniform float uG; varying vec3 vP; varying float vD;
float li(float v, float st){ float w = max(fwidth(v / st), 1e-5), f = abs(fract(v / st + 0.5) - 0.5); return (1.0 - smoothstep(w * 0.7, w * 1.5, f)) * (1.0 - smoothstep(0.12, 0.35, w)) * smoothstep(1.5e-5, 4e-5, w); }
void main(){ float l = uG > 0.5 ? max(li(vP.x, 500.0), li(vP.z, 500.0)) * 0.55 : li(vP.y, 10.0); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.28 * l), clamp(uO + l * uO * 1.15, 0.0, 0.92) * mix(0.3, 1.0, smoothstep(0.05, 0.6, vD))); }  // nah blasser, sonst färbt sie das Bild ein` });
const SM = {}, sEdge = tubes(2.4); sEdge.renderOrder = 7; SG.add(sEdge);
const ORD = { con: 4, ihs: 4.1, toc: 4.2, app: 4.3, tr: 4.4, balk: 4.5, iapp: 4.6, itr: 4.7, nhs: 4, ntr: 4.4, napp: 4.3 };
for (const k of Object.keys(ORD)) { const c = SURF[k] ? SURF[k].c : { nhs: '#1d6fe0', ntr: '#f2a516', napp: '#e8590c' }[k]; const m = SM[k] = new T.Mesh(new T.BufferGeometry(), surfMat(c)); m.renderOrder = ORD[k]; m.frustumCulled = false; m.raycast = () => {}; m.userData.c = c; if (k === 'ihs' || k === 'nhs') m.material.uniforms.uG.value = 1; SG.add(m); }
const p3 = (x, y, z) => V(x / 1000, y / 1000, z / 1000);
// Fläche aus Rippen (Listen gleich langer Punktreihen)
function ribs(R) { const pos = [], ix = [], n = R[0].length; R.forEach((r, i) => { r.forEach(p => pos.push(p.x, p.y, p.z)); if (i) for (let k = 0; k < n - 1; k++) { const a = (i - 1) * n + k, b = a + n; ix.push(a, b, a + 1, a + 1, b, b + 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); return g; }
function join(L) { const pos = [], ix = []; for (const g of L) { const o = pos.length / 3; pos.push(...g.attributes.position.array); for (const i of g.index.array) ix.push(i + o); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); return g; }
const steps = (a, b, n, extra) => [...new Set([...Array(n + 1)].map((_, i) => a + (b - a) * i / n).concat(extra || []))].filter(v => v >= Math.min(a, b) && v <= Math.max(a, b)).sort((p, q) => (b > a ? p - q : q - p));
// Trapezfläche: ab x0 in Richtung dir, halbe Breite w(s), Höhe h(s)
const fan = (x0, dir, S1, w, h) => ribs(S1.map(s => [-1, -0.5, 0, 0.5, 1].map(e => p3(x0 + dir * s, h(s), e * w(s)))));
const fanEdge = (x0, dir, S1, w, h) => [...S1.map(s => p3(x0 + dir * s, h(s), -w(s))), ...S1.slice().reverse().map(s => p3(x0 + dir * s, h(s), w(s)))];
// Umriss der Piste im Abstand R (Halbkreise um die Schwellen)
function stadium(R, h) { const P = [], n = 64; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; P.push(p3(EH + Math.cos(a) * R, h, Math.sin(a) * R)); } for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + i / n * Math.PI; P.push(p3(-EH + Math.cos(a) * R, h, Math.sin(a) * R)); } return P; }
let surfK = '';
function buildSurf() {
  const c = cfg(), key = [c.type, c.num, c.cwy, c.swy].join('|'); if (key === surfK) return; surfK = key;
  const d = dims(c.type, c.num), set = (k, g) => { SM[k].geometry.dispose(); SM[k].geometry = g || new T.BufferGeometry(); }, E = SM.E = {};
  const xe = EH + d.app.d, half = s => appHalf(d, s), ah = s => appH(d, s), br = []; let q = 0; for (const [L] of d.app.sec) br.push(q += L);
  const Sa = steps(0, d.app.len, 30, br); set('app', fan(xe, 1, Sa, half, ah)); E.app = [{ p: fanEdge(xe, 1, Sa, half, ah), closed: true }, ...br.slice(0, -1).map(s => ({ p: [p3(xe + s, ah(s), -half(s)), p3(xe + s, ah(s), half(s))] }))];
  // Übergangsfläche: unten Streifenrand und Rand der Anflugfläche, oben 45 m
  const s45 = Math.min(appS(d, 45), d.app.len), xw = stripW(c), lo = [...steps(xw, xe, 20).map(x => [x, 0, d.strip.half]), ...steps(0, s45, 20).slice(1).map(s => [xe + s, ah(s), half(s)])], G = []; E.tr = [];
  for (const e of [-1, 1]) { G.push(ribs(lo.map(([x, h, w]) => [0, 0.33, 0.67, 1].map(u => p3(x, h + (45 - h) * u, e * (w + (45 - h) * u / d.tr)))))); E.tr.push({ p: [...lo.map(([x, h, w]) => p3(x, h, e * w)), ...lo.slice().reverse().map(([x, h, w]) => p3(x, 45, e * (w + (45 - h) / d.tr)))], closed: true }); }
  set('tr', join(G));
  // innere Horizontalfläche mit Loch über Piste und Anflug
  const sh = new T.Shape(stadium(d.ihs.r, 0).map(p => new T.Vector2(p.x, -p.z))), hole = [], zt = (d.strip.half + 45 / d.tr) / 1000;
  hole.push([xw / 1000, -zt], [xe / 1000, -zt], [(xe + s45) / 1000, -half(s45) / 1000], [(xe + s45) / 1000, half(s45) / 1000], [xe / 1000, zt], [xw / 1000, zt]); sh.holes.push(new T.Path(hole.map(p => new T.Vector2(p[0], -p[1]))));
  { const g = new T.ShapeGeometry(sh, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0.045, 0); set('ihs', g); } E.ihs = [{ p: stadium(d.ihs.r, 45), closed: true }];
  const r1 = d.ihs.r + d.con.h / d.con.slope, A = stadium(d.ihs.r, 45), Bq = stadium(r1, 45 + d.con.h); A.push(A[0]); Bq.push(Bq[0]); set('con', ribs(A.map((p, i) => [0, 0.5, 1].map(u => p.clone().lerp(Bq[i], u))))); E.con = [{ p: stadium(r1, 45 + d.con.h), closed: true }];
  const xt = tocX0(c), St = steps(0, d.toc.len, 24, [(d.toc.fw - d.toc.w) / 2 / d.toc.div]), tw = s => tocHalf(d, s), thh = s => s * d.toc.slope; set('toc', fan(xt, -1, St, tw, thh)); E.toc = [{ p: fanEdge(xt, -1, St, tw, thh), closed: true }];
  // hindernisfreie Zone
  if (d.ofz) {
    const o = d.ofz, w = o.w / 2, Si = steps(0, o.len, 6), xb = EH - o.bd, sb = 45 / o.bs, Sb = steps(0, sb, 8), G2 = [];
    set('iapp', fan(xe, 1, Si, () => w, s => s * o.slope)); E.iapp = [{ p: fanEdge(xe, 1, Si, () => w, s => s * o.slope), closed: true }];
    set('balk', fan(xb, -1, Sb, s => w + s * o.bdiv, s => s * o.bs)); E.balk = [{ p: fanEdge(xb, -1, Sb, s => w + s * o.bdiv, s => s * o.bs), closed: true }];
    const bt = [...Sb.slice().reverse().map(s => [xb - s, s * o.bs, w + s * o.bdiv]), ...steps(xb, xe, 8).slice(1).map(x => [x, 0, w]), ...Si.slice(1).map(s => [xe + s, s * o.slope, w])]; E.itr = [];
    for (const e of [-1, 1]) { G2.push(ribs(bt.map(([x, h, y]) => [0, 0.5, 1].map(u => p3(x, h + (45 - h) * u, e * (y + (45 - h) * u / o.tr)))))); E.itr.push({ p: [...bt.map(([x, h, y]) => p3(x, h, e * y)), ...bt.slice().reverse().map(([x, h, y]) => p3(x, 45, e * (y + (45 - h) / o.tr)))], closed: true }); }
    set('itr', join(G2));
  } else for (const k of ['iapp', 'balk', 'itr']) { set(k); E[k] = []; }
  ZONE.uA1.value.set(xe, d.app.w / 2, d.app.div, d.app.sec[0][1]); ZONE.uA2.value.set(-xt, d.toc.w / 2, d.toc.div, d.toc.slope); ZONE.uH1.value.set(d.ihs.r, 45, 45 + d.con.h, 0.05);
}
// neue Flächen (Annex 14, Änderung 18): vereinfacht Anflug, Übergang bis 60 m, Horizontalfläche auf 90 m
(function buildNew() {
  const N = NEW, xe = EH + N.d, hw = s => N.w / 2 + N.div * s, ah = s => s * N.slope, Sa = steps(0, N.len, 12), E = SM.EN = {}, s60 = N.trH / N.slope;
  SM.napp.geometry = fan(xe, 1, Sa, hw, ah); E.napp = [{ p: fanEdge(xe, 1, Sa, hw, ah), closed: true }];
  const lo = [...steps(-EH - 60, xe, 16).map(x => [x, 0, N.w / 2]), ...steps(0, s60, 12).slice(1).map(s => [xe + s, ah(s), hw(s)])], G = []; E.ntr = [];
  for (const e of [-1, 1]) { G.push(ribs(lo.map(([x, h, w]) => [0, 0.5, 1].map(u => p3(x, h + (N.trH - h) * u, e * (w + (N.trH - h) * u / N.tr)))))); E.ntr.push({ p: [...lo.map(([x, h, w]) => p3(x, h, e * w)), ...lo.slice().reverse().map(([x, h, w]) => p3(x, N.trH, e * (w + (N.trH - h) / N.tr)))], closed: true }); }
  SM.ntr.geometry = join(G);
  const g = new T.ShapeGeometry(new T.Shape(stadium(N.hr, 0).map(p => new T.Vector2(p.x, -p.z))), 1); g.rotateX(-Math.PI / 2); g.translate(0, N.hh / 1000, 0); SM.nhs.geometry = g; E.nhs = [{ p: stadium(N.hr, N.hh), closed: true }];
})();
const NEWK = ['nhs', 'napp', 'ntr'], OFZK = ['iapp', 'itr', 'balk'];
const surfOn = k => (NEWK.includes(k) ? S.neu : OFZK.includes(k) ? S.area.includes('ofz') && !!dims(S.type, S.num).ofz : S.show.includes(k));
let edgeK = '';
function showSurf() {
  buildSurf(); const cab = S.view === 'pilot', L = []; for (const k of Object.keys(ORD)) {
    const on = surfOn(k), hi = !S.hi || S.hi === k; SM[k].visible = on; SM[k].material.uniforms.uO.value = (S.hi === k ? 0.42 : hi ? 0.27 : 0.09) * (cab ? 0.7 : 1);
    if (on) for (const e of (NEWK.includes(k) ? SM.EN : SM.E)[k]) L.push(Object.assign({ c: SM[k].userData.c, a: hi ? 1 : 0.4 }, e));
  }
  const kk = surfK + L.length + S.hi + S.show + S.neu + S.area.includes('ofz'); if (kk !== edgeK) { edgeK = kk; tubeGeo(L, sEdge.geometry); }
  sEdge.visible = L.length > 0; ZONE.uPen.value = S.pen && !S.neu && S.show.includes('ihs') && !cab ? 1 : 0; buildArea();
}

/* ---------- Schutzflächen am Boden ---------- */
const AG = group(scene, [0, TH_Y, 0]); AG.userData.y0 = TH_Y; EX.groups.push(AG);
const areaMat = c => new T.ShaderMaterial({ polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uC: { value: new T.Color(c) }, uS: { value: new T.Vector2(1, 1) }, uM: { value: 0 }, uO: { value: 0.42 }, uL: { value: 0 } }, transparent: true, depthWrite: false, extensions: { derivatives: true },
  vertexShader: 'varying vec2 vU; varying vec2 vQ; void main(){ vU = uv; vQ = (modelMatrix * vec4(position, 1.0)).xz * 1000.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  // uM 0: Fläche, 1: schräg schraffiert (RESA), 2: Karo (Fangbett); Rand 1 m breit, mindestens 1.6 Pixel
  fragmentShader: `uniform vec3 uC; uniform vec2 uS; uniform float uM; uniform float uO; uniform float uL; varying vec2 vU; varying vec2 vQ; void main(){ if (uL > 0.5 && abs(vQ.x) < 1300.0 && abs(vQ.y) < 22.5) discard; vec2 p = vU * uS, e = min(p, uS - p); vec2 w = max(fwidth(p), 1e-4); float ed = 1.0 - min(smoothstep(max(1.0, w.x * 1.6), max(1.5, w.x * 2.6), e.x), smoothstep(max(1.0, w.y * 1.6), max(1.5, w.y * 2.6), e.y)); float a = uO;
  if (uM > 0.5 && uM < 1.5) { float q = (p.x + p.y) / 14.0, g = fwidth(q); a *= mix(0.65, mix(0.45, 1.25, smoothstep(0.5 - g, 0.5 + g, abs(fract(q) - 0.5) * 2.0)), 1.0 - smoothstep(0.3, 0.6, g)); }
  if (uM > 1.5) { vec2 q = floor(p / 5.0); a *= mod(q.x + q.y, 2.0) < 0.5 ? 1.5 : 1.0; }
  gl_FragColor = vec4(mix(uC, vec3(1.0), ed * 0.35), max(a, ed * 0.95)); }` });
const AR = {}; [['strip', '#22c55e', 0], ['grade', '#a3e635', 0], ['resaW', '#f97316', 1], ['resaE', '#f97316', 1], ['cwy', '#38bdf8', 0], ['swy', '#facc15', 0], ['emas', '#64748b', 2]].forEach(([k, c, m], i) => { const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const q = AR[k] = mesh(g, areaMat(c), AG); q.material.uniforms.uM.value = m; q.position.y = 0.0011 + i * 0.00005; q.renderOrder = 2 + i * 0.05; q.raycast = () => {}; q.visible = false; });
AR.strip.material.uniforms.uL.value = AR.grade.material.uniforms.uL.value = 1;   // der Pistenbelag bleibt frei
AR.strip.material.uniforms.uO.value = 0.2; AR.grade.material.uniforms.uO.value = 0.24; AR.cwy.material.uniforms.uO.value = 0.3; AR.emas.material.uniforms.uO.value = 0.6;
function rect(k, on, x0, x1, hw) { const q = AR[k]; q.visible = on; if (!on) return; const l = Math.abs(x1 - x0); q.scale.set(l / 1000, 1, hw * 2 / 1000); q.position.x = (x0 + x1) / 2000; q.material.uniforms.uS.value.set(l, hw * 2); }
const AON = k => S.area.includes(k);
function buildArea() {
  const c = cfg(), d = dims(c.type, c.num), xw = stripW(c), xe = stripE(c), rw = Math.max(45, d.strip.grade);
  rect('strip', AON('strip'), xw, xe, d.strip.half); rect('grade', AON('grade'), xw, xe, d.strip.grade);
  rect('resaW', AON('resa') && S.resa > 0, xw - S.resa, xw, rw); rect('resaE', AON('resa') && S.resa > 0, xe, xe + S.resa, rw);
  rect('swy', c.swy > 0, -EH - c.swy, -EH, 22.5); rect('cwy', c.cwy > 0, -EH - c.cwy, -EH, 75); rect('emas', S.emas, -EH - 60 - Math.min(S.resa, 90), -EH - 60, 26);
}
