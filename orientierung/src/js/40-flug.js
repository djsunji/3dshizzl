// Täuschungen im Flug: Dejans Cessna 172 in Wolken (Leans, Friedhofsspirale, Coriolis) und die E195-E2 beim Durchstarten
// bei Nacht (Somatogravic illusion). Das Flugzeug bleibt in der Mitte, die Welt läuft vorbei. Rosa: wie es sich anfühlt.
const FLY = group(scene);
FLY.visible = false;
const WORLD = group(FLY);              // Boden, Wolken, Lichter, Bahn (verschoben mit der Position des Flugzeugs)
const AC_ATT = group(FLY);             // wahre Lage
const AC_FELT = group(FLY);            // gefühlte Lage
const GHOST_AC = new T.MeshBasicMaterial({ color: lin('#ff4f93'), transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide });
const GHOST_AC_E = new T.LineBasicMaterial({ color: lin('#ff4f93'), transparent: true, opacity: 0.55 });

// Kopie als Geist: alle Flächen rosa durchsichtig, Kanten betont, Lichter weg
function ghostOf(src) {
  const g = src.clone(true);
  const kill = [];
  g.traverse(o => {
    if (o.isSprite || o.isPoints || (o.isLine && !o.isLineSegments)) { kill.push(o); return; }
    if (o.isMesh) { o.material = GHOST_AC; o.castShadow = false; }
    if (o.isLineSegments) o.material = GHOST_AC_E;
  });
  kill.forEach(o => o.parent && o.parent.remove(o));
  return g;
}
// Mitte eines Modells in den Ursprung (Schwerpunkt ungefähr: Mitte der Hülle, etwas vor)
function centre(o, fx) { o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), c = b.getCenter(V()); o.position.sub(c); o.position.x += (b.max.x - b.min.x) * (fx || 0); return b; }

/* ---------- Cessna 172 ---------- */
let C172 = null, C172G = null, C172_PROP = null;
try {
  const C1 = makeC172(T);
  const r = C1.root; r.rotation.z = 0;
  const hold = group(AC_ATT); hold.add(r);
  // Bauteil-Verweise in userData sind zyklisch: für die Kopie leeren
  r.traverse(o => { if (o.isMesh) o.castShadow = false; if (o.userData && o.userData.part) o.userData = {}; });
  const seats = r.getObjectByName('seats'); if (seats) seats.visible = true;
  centre(r, 0.05);
  C172 = hold;
  const pr = r.getObjectByName('propeller'); C172_PROP = pr ? pr.children[0] : null;
  C172G = group(AC_FELT); C172G.add(ghostOf(r));
} catch (e) { console.error('C172', e); }

/* ---------- E195-E2 ---------- */
let E195 = null, E195G = null, E195H = null;
try {
  E195 = window.makeE195(T, renderer);
  E195.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|beaconT|beaconB)$/.test(c.userData.kind)) { c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.isSprite) c.visible = false;
    else if (c.userData && c.userData.kind === 'beam') c.visible = false;
  });
  if (E195.G && E195.G.glow) E195.G.glow.visible = true;
  for (const s of E195.surfs) s.piv.quaternion.identity();
  if (E195.gearN) E195.gearN.grp.rotation.z = 92 * DEG;
  for (const m of E195.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); }
  for (const b of E195.braces) b.visible = false;
  E195H = group(AC_ATT); E195H.add(E195.ROOT);
  centre(E195.ROOT, 0.02);
  E195G = group(AC_FELT); E195G.add(ghostOf(E195.ROOT));
} catch (e) { console.error('E195', e); fail('The aircraft model could not be built. Please reload the page.'); }

/* ---------- Boden, Lichter, Wolken ---------- */
const GROUND_T = (function () {
  const c = canvasTex(1024, 1024), g = c.g;
  let sd = 3; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  g.fillStyle = '#7e9a5e'; g.fillRect(0, 0, 1024, 1024);
  // Felder in Streifen, leicht gedreht
  for (let i = 0; i < 420; i++) { const x = rnd() * 1024, y = rnd() * 1024, w = 30 + rnd() * 90, h = 14 + rnd() * 50; g.fillStyle = ['#8aa665', '#6f8d52', '#a7a86a', '#7f9a58', '#9a8f5c', '#b3b07a', '#6d8a4e'][Math.floor(rnd() * 7)]; g.save(); g.translate(x, y); g.rotate(rnd() * 0.3 - 0.15 + (rnd() < 0.5 ? Math.PI / 2 : 0)); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }
  // Wälder: unregelmässige Flecken aus vielen kleinen Kreisen
  for (let f = 0; f < 22; f++) { const cx = rnd() * 1024, cy = rnd() * 1024, r = 20 + rnd() * 60; g.fillStyle = 'rgba(52,78,44,.85)'; for (let i = 0; i < 40; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r; g.beginPath(); g.arc(cx + Math.cos(a) * d * 1.6, cy + Math.sin(a) * d, 4 + rnd() * 8, 0, TAU); g.fill(); } }
  // Dörfer
  for (let f = 0; f < 6; f++) { const cx = rnd() * 1024, cy = rnd() * 1024; for (let i = 0; i < 26; i++) { g.fillStyle = rnd() < 0.5 ? '#b5a79a' : '#a0574a'; g.fillRect(cx + (rnd() - 0.5) * 50, cy + (rnd() - 0.5) * 40, 4 + rnd() * 4, 4 + rnd() * 4); } }
  g.strokeStyle = 'rgba(190,185,170,.55)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(rnd() * 1024, 0); g.bezierCurveTo(rnd() * 1024, 340, rnd() * 1024, 680, rnd() * 1024, 1024); g.stroke(); }
  c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(40, 40);
  return c.t;
})();
const GROUND = mesh(new T.PlaneGeometry(60000, 60000), new T.MeshStandardMaterial({ map: GROUND_T, roughness: 0.95, metalness: 0 }), WORLD, [0, 0, 0], [-Math.PI / 2, 0, 0]);
// Lichter am Boden in der Nacht: Dörfer und Strassen, über dem dunklen Gebiet keine
const NIGHT = (function () {
  let sd = 19; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const pts = [], cols = [];
  const town = (cx, cz, n, r) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.pow(rnd(), 0.6) * r; pts.push(cx + Math.cos(a) * d, 1, cz + Math.sin(a) * d); const w = rnd(); cols.push(1, 0.75 + w * 0.2, 0.45 + w * 0.3); } };
  // Flughafen und Stadt hinter dem Flugzeug, vorne dunkles Land (Wald, See)
  town(-1800, -900, 900, 900); town(-2600, 1200, 700, 700); town(-600, 2600, 400, 500); town(9000, 3500, 300, 600); town(12000, -4000, 500, 900);
  for (let i = 0; i < 120; i++) { pts.push(-3000 + i * 30, 1, -1500 + i * 8); cols.push(1, 0.85, 0.6); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const m = new T.PointsMaterial({ size: 3.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false });
  const p = new T.Points(g, m); WORLD.add(p);
  // Piste hinter dem Flugzeug: Randfeuer
  const rw = [], rc = [];
  for (let i = 0; i <= 50; i++) for (const z of [-22.5, 22.5]) { rw.push(-3000 + i * 60, 0.5, z); rc.push(1, 0.95, 0.8); }
  for (let i = 0; i < 9; i++) { rw.push(0, 0.5, -20 + i * 5); rc.push(1, 0.1, 0.1); rw.push(-3000, 0.5, -20 + i * 5); rc.push(0.2, 1, 0.3); }
  const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(rw, 3)); g2.setAttribute('color', new T.Float32BufferAttribute(rc, 3));
  const p2 = new T.Points(g2, new T.PointsMaterial({ size: 4, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); WORLD.add(p2);
  return { p, p2 };
})();
// Wolkenfetzen um die Bahn: zeigen in den Wolken die Bewegung
const PUFF_T = (function () {
  const c = canvasTex(128, 128), g = c.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c.t;
})();
const PUFFS = (function () {
  const N = 260, g = group(WORLD), list = [];
  for (let i = 0; i < N; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: PUFF_T, color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, fog: true })); g.add(s); list.push(s); }
  return { g, list };
})();
function placePuffs(run) {
  // um die ganze Bahn verteilt, in der Höhe der Bahn
  let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const a = run.run;
  PUFFS.list.forEach((s, i) => {
    const p = a[Math.floor(rnd() * a.length)], r = 30 + rnd() * 220, ang = rnd() * TAU;
    s.position.set(p.x + Math.cos(ang) * r, p.h * 0.3048 + (rnd() - 0.5) * 120, p.y + Math.sin(ang) * r);
    const k = 40 + rnd() * 90; s.scale.set(k, k * 0.6, 1);
  });
}
// Bahn: gerade geflogen (rot) und, beim Durchstarten nach Gefühl, die Bahn nach Instrumenten (grün)
function pathLine(color, dashed) {
  const m = dashed ? new T.LineDashedMaterial({ color: lin(color), dashSize: 14, gapSize: 9, transparent: true, opacity: 0.85, depthWrite: false }) : new T.LineBasicMaterial({ color: lin(color), transparent: true, opacity: 0.9, depthWrite: false });
  const l = new T.Line(new T.BufferGeometry(), m); l.frustumCulled = false; WORLD.add(l); return l;
}
const TRAIL = pathLine('#e8590c'), REF = pathLine('#16a34a', true), DROP = (function () {
  // Senkrechte vom Flugzeug zum Boden (zeigt die Höhe)
  const l = new T.Line(new T.BufferGeometry().setFromPoints([V(), V(0, -1, 0)]), new T.LineDashedMaterial({ color: lin('#7f8ea3'), dashSize: 4, gapSize: 3, transparent: true, opacity: 0.8 })); FLY.add(l); return l;
})();
function setPath(l, run, n) {
  const a = run.run, pts = [];
  const step = Math.max(1, Math.floor(a.length / 600));
  for (let i = 0; i < Math.min(a.length, n === undefined ? a.length : n); i += step) pts.push(V(a[i].x, a[i].h * 0.3048, a[i].y));
  if (n !== undefined && n > 0 && n <= a.length) pts.push(V(a[n - 1].x, a[n - 1].h * 0.3048, a[n - 1].y));
  l.geometry.dispose(); l.geometry = new T.BufferGeometry().setFromPoints(pts.length > 1 ? pts : [V(), V()]);
  if (l.material.isLineDashedMaterial) l.computeLineDistances();
}

/* ---------- Himmel ---------- */
const FSKY = (function () {
  const g = new T.SphereGeometry(20000, 32, 16), col = new Float32Array(g.attributes.position.count * 3);
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = -10; FLY.add(m);
  return { g, m, col, k: '' };
})();
function paintSky(night) {
  const k = (night ? 'n' : 'd') + (isDark() ? 1 : 0); if (FSKY.k === k) return; FSKY.k = k;
  const top = new T.Color(night ? '#02040b' : '#2f6fc4'), hor = new T.Color(night ? '#0d1424' : '#cfe1f2'), bot = new T.Color(night ? '#03050a' : '#9fb3c7');
  const p = FSKY.g.attributes.position;
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 20000, c = h > 0 ? hor.clone().lerp(top, Math.pow(h, 0.5)) : hor.clone().lerp(bot, Math.pow(-h, 0.4)); FSKY.col.set([c.r, c.g, c.b].map(x => Math.pow(x, 2.2)), i * 3); }
  FSKY.g.attributes.color.needsUpdate = true;
}

/* ---------- Stellen ---------- */
let flyRun = null, flyRef = null;
function flyCase() { return S.fly === 'somato' ? 'somato' : S.fly; }
function setupFly() {
  const c = R.CASES[flyCase()], e195 = c.ac === 'e195';
  if (C172) { C172.visible = !e195; C172G.visible = !e195; }
  if (E195H) { E195H.visible = e195; E195G.visible = e195; }
  placePuffs(flyRun);
  setPath(REF, flyRef || flyRun);
  REF.visible = S.fly === 'somato' && S.feel;
}
const FOG = new T.FogExp2(0xb9c3cf, 0.012);
function placeFly(p) {
  const c = R.CASES[flyCase()], night = c.ac === 'e195', imc = S.imc && !night;
  // Welt: Flugzeug im Ursprung
  WORLD.position.set(-p.x, -p.h * 0.3048, -p.y);
  setAtt(AC_ATT, p.psi, p.th, p.ph);
  AC_FELT.visible = S.felt; setAtt(AC_FELT, p.psi, p.fth, p.fph);
  // Boden und Himmel
  GROUND.visible = !imc; GROUND.material.color.set(night ? '#0b0d12' : '#ffffff'); GROUND.material.envMapIntensity = night ? 0 : 0.5;
  NIGHT.p.visible = NIGHT.p2.visible = night;
  PUFFS.g.visible = imc;
  if (FSKY.m.parent !== FLY) FLY.add(FSKY.m);
  FSKY.m.position.set(0, 0, 0);
  paintSky(night);
  FSKY.m.visible = true;
  scene.fog = imc ? FOG : night ? null : null;
  if (imc) { FOG.color.set(isDark() ? '#3a4352' : '#b9c3cf'); FOG.density = 0.0065; }
  FSKY.m.material.color.set(imc ? (isDark() ? '#3a4352' : '#b9c3cf') : '#ffffff'); FSKY.m.material.vertexColors = !imc; FSKY.m.material.needsUpdate = FSKY.m.material._imc !== imc; FSKY.m.material._imc = imc;
  // Bahn bis jetzt
  const n = Math.round(S.t / flyRun.dt) + 1; setPath(TRAIL, flyRun, n);
  DROP.geometry.setFromPoints([V(0, -2, 0), V(0, -p.h * 0.3048, 0)]); DROP.computeLineDistances(); DROP.visible = night;
  if (C172_PROP) C172_PROP.rotation.x += 0.9;
}
