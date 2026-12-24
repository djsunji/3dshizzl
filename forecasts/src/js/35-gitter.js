// Reiter Grid: die Alpen in Gitterzellen. Jede Zelle hat nur eine Höhe; Wolken gibt es nur als Anteil je Zelle; die Schichten folgen dem Gelände.
const GRID = group(scene), CG = {}, XA = x => x / AK, ZA = n => -n / AK;
const cellsOf = km => CG[km] || (HG.al ? CG[km] = FC.cells(hAl, km) : null);
let cellK = 0;
function setCells() { const G = S.cell ? cellsOf(S.cell) : null; if (!G || cellK === S.cell) return; cellK = S.cell; const t = CELLT(); t.image = { data: G.A, width: G.nx, height: G.ny }; t.needsUpdate = true; PU.uCT.value.dispose(); PU.uCT.value = t; PU.uCN.value.set(G.nx, G.ny, G.km); }
// Höhe des Geländes im Modell (km) an einem Ort
const modH = (x, n) => { const G = S.cell && cellsOf(S.cell); return G ? FC.cellAt(G, x, n) : hAl(x, n); };

/* ---------- Wolken je Zelle: Kästen, Deckkraft = Anteil ---------- */
const BOXM = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute float aA; varying float vA; varying vec3 vN2; void main(){ vA = aA; vN2 = normal; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uDark; varying float vA; varying vec3 vN2; void main(){ float l = 0.80 + 0.20 * max(0.0, dot(vN2, normalize(vec3(-0.45, 0.8, 0.5)))); gl_FragColor = vec4(vec3(0.97, 0.98, 1.0) * l * mix(1.0, 0.75, uDark), vA); }', uniforms: { uDark: PU.uDark } });
let boxM = null, boxK = ''; const CFR = {};
// Bedeckung je Zelle: Quellwolken als Mittel, Nebel nur, wo die Zelle tiefer liegt als die Oberkante
function cloudCells(sky, km) { const k = sky + km; if (CFR[k]) return CFR[k]; const G = cellsOf(km); if (!G) return null; const f = sky === 'cu' ? FC.cells((x, n) => cuAt(x, n)[0], km, Math.max(2, Math.min(16, Math.round(km / 1.5)))).A : null, L = []; for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) { const x = (i + 0.5) * km - FC.AW / 2, n = FC.AH / 2 - (j + 0.5) * km, h = G.A[j * G.nx + i], xc = Math.min(x, FC.AW / 2), nc = Math.max(n, -FC.AH / 2); if (sky === 'fog') { if (h < FOGT - 0.02 && (nc > -18 - 0.2 * xc ? nc > 5 : nc < -45)) L.push([i, j, 1, h, FOGT]); } else { const a = f[j * G.nx + i]; if (a > 0.04) { const q = Math.hypot(xc - CBP[0], nc - CBP[1]) < Math.max(9, km * 0.6); L.push([i, j, a, 2.0, q && km < 5 ? 11 : q ? 7 : 4.2]); } } } return CFR[k] = L; }
function updBoxes() {
  const k = S.mode + S.sky + S.cell + (HG.al ? 1 : 0); if (k === boxK) return; boxK = k; if (boxM) { GRID.remove(boxM); boxM.geometry.dispose(); boxM.dispose(); boxM = null; } if (S.mode !== 'grid' || !S.sky || !S.cell) return; const L = cloudCells(S.sky, S.cell); if (!L || !L.length) return;
  const G = cellsOf(S.cell), g = new T.BoxGeometry(1, 1, 1), a = new Float32Array(L.length), m = new T.Matrix4(); boxM = new T.InstancedMesh(g, BOXM, L.length); const s = S.cell / AK;
  L.forEach(([i, j, f, b, t], q) => { const x0 = Math.max(-100, i * s - 100), x1 = Math.min(100, (i + 1) * s - 100), z0 = j * s - 80, z1 = Math.min(80, (j + 1) * s - 80), gp = S.cell > 5 ? 0.985 : 1; m.makeScale((x1 - x0) * gp, (t - b) * YK, (z1 - z0) * gp).setPosition((x0 + x1) / 2, (t + b) / 2 * YK, (z0 + z1) / 2); boxM.setMatrixAt(q, m); a[q] = clamp(f * (S.cell > 5 ? 0.75 : 0.55), 0.03, 0.62); });
  g.setAttribute('aA', new T.InstancedBufferAttribute(a, 1)); boxM.frustumCulled = false; boxM.renderOrder = 6; GRID.add(boxM);
}

/* ---------- Schnitt mit den Schichten des Modells ---------- */
const CUTN = -17, ZC = ZA(CUTN), LEVM = tubes(1.5), WALL = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0x8a6a4e, side: T.DoubleSide })), NLV = 26, LTOP = 14; GRID.add(LEVM, WALL); LEVM.renderOrder = 7;
// Höhe der Schicht k über dem Meer: unten dem Gelände nach, oben waagrecht; unten dicht, oben weit
const levZ = (h, k) => { const s = k / NLV, e = LTOP * (0.12 * s + 0.88 * s * s); return e + h * Math.pow(1 - s, 1.6); };
let levK = '';
function updLev() {
  const on = S.mode === 'grid' && S.view === 'side', k = [on, S.cell, S.lev, isDark(), HG.al ? 1 : 0].join(); GRID.visible = S.mode === 'grid'; LEVM.visible = on && S.lev; WALL.visible = on; PU.uCutZ.value = on ? ZC : 1e3; if (k === levK || !on || !HG.al) return; levK = k;
  const G = S.cell && cellsOf(S.cell), P = []; if (G) for (let i = 0; i < G.nx; i++) { const h = FC.cellAt(G, (i + 0.5) * G.km - FC.AW / 2, CUTN); P.push([i * G.km / AK - 100, h], [Math.min(100, (i + 1) * G.km / AK - 100), h]); } else for (let i = 0; i <= 500; i++) { const x = i / 500 * 200 - 100; P.push([x, hAl(x * AK * 0.9999, CUTN)]); }
  const v = [], ix = []; P.forEach(([x, h], i) => { v.push(x, h * TKA, ZC + 0.02, x, -0.1, ZC + 0.02); if (i) { const a = i * 2; ix.push(a - 2, a - 1, a, a, a - 1, a + 1); } }); WALL.geometry.dispose(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); WALL.geometry = g;
  if (!S.lev) return; const Q = G ? Array.from({ length: G.nx }, (_, i) => [Math.min(100, (i + 0.5) * G.km / AK - 100), FC.cellAt(G, (i + 0.5) * G.km - FC.AW / 2, CUTN)]) : P.filter((_, i) => i % 3 === 0), L = [];
  if (G) { Q.unshift([-100, Q[0][1]]); Q[Q.length - 1][0] < 100 && Q.push([100, Q[Q.length - 1][1]]); }
  for (let k2 = 1; k2 <= NLV; k2++) L.push({ p: Q.map(([x, h]) => V(x, levZ(h, k2) * YK, ZC + 0.1)), c: isDark() ? '#8cc0ff' : '#1d4fa8', a: k2 === NLV ? 0.9 : 0.6 });
  if (G && G.km > 5) for (let i = 0; i <= G.nx; i++) { const x = Math.min(100, i * G.km / AK - 100), h = FC.cellAt(G, clamp(i * G.km - FC.AW / 2 - 0.01, -FC.AW / 2, FC.AW / 2), CUTN); L.push({ p: [V(x, h * TKA, ZC + 0.1), V(x, LTOP * YK, ZC + 0.1)], c: isDark() ? '#8cc0ff' : '#1d4fa8', a: 0.35 }); }
  tubeGeo(L, LEVM.geometry);
}
const TKA = YK;                                                             // Berge der Alpen gleich überhöht wie die Luft

/* ---------- Orte: wahre Höhe und Höhe im Modell ---------- */
const POLE = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 1, 8), new T.MeshBasicMaterial({ color: 0xd6246e })), DOTA = new T.Mesh(new T.CircleGeometry(1.5, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xd6246e, transparent: true, opacity: 0.8 })); GRID.add(POLE, DOTA); const plcOf = () => FC.PLACES.find(p => p.n === S.pl);
function updPlace() { const p = S.mode === 'grid' && S.view !== 'side' && plcOf(); POLE.visible = DOTA.visible = !!p; if (!p || !HG.al) return; const a = p.h / 1000 * TKA, b = modH(p.x, p.y) * TKA, t = Math.max(a, b) + 4; POLE.scale.y = t - Math.min(a, b); POLE.position.set(XA(p.x), (t + Math.min(a, b)) / 2, ZA(p.y)); DOTA.position.set(XA(p.x), a + 0.1, ZA(p.y)); DOTA.material.depthTest = false; }
// Fehler der Temperatur, wenn niemand die Höhe ausgleicht: 0,65 °C je 100 m
const plErr = p => { const m = modH(p.x, p.y) * 1000; return { m, dT: -(m - p.h) / 100 * 0.65 }; };
function updGrid() { if (S.mode === 'grid') { loadAlps(); if (S.cell) setCells(); if (S.sky && !S.cell) alpFields(); } updBoxes(); updLev(); updPlace(); }
