// Bild der Reiter Formation, Life und Climate: Streifen des Flugzeugs, zweites Flugzeug daneben, alte Streifen am Himmel, Schichten,
// Abgaspaket mit Ring, eisübersättigte Schicht, Pfeile für Sonnenlicht und Wärmestrahlung.
const TRA = trail(), TRB = trail(), OLD = [trail(), trail(), trail()];
const LANE = layer({ uY: -88, uH: 92, uSz: 420, uCov: 0.93, uExt: 0.034, uLane: 1, uSoft: 3.4, uFar: 90000 });
const FRONT = layer({ uY: -900, uH: 1300, uSz: 5200, uCov: 0.55, uExt: 0.0011, uSoft: 2.2, uFar: 120000, str: new T.Vector2(0.45, 1.7) });
const NEBEL = layer({ uY: -9700, uH: 420, uSz: 2600, uCov: 0.93, uExt: 0.011, uSoft: 4.5, uFar: 200000 });
const DUOZ = 78, DUOX = -8;
const WORLD = { flow: 0, px: 0 };                                                                       // Weg der Luft am Flugzeug vorbei, Lage des Flugzeugs (Blick vom Boden)
function setTrail(t, k, st, o) {
  const U = t.U, p = PL[k], a = CT.AC[k]; U.uNE.value = p.eng.length; p.eng.forEach((e, i) => U.uE.value[i].set(e[0], e[1], e[2], 0)); U.uB.value = p.b; U.uK.value = Math.sqrt(a.kgs / 0.33); U.uA.value.set(0, 1 / a.V);
  U.uDense.value = st.forms ? (S.fuel === 'saf' ? 0.72 : S.fuel === 'h2' ? 0.6 : 1) : 0; U.uOn.value = st.on || 1; U.uLife.value = st.life || 1; U.uCut.value = -Math.max(...p.eng.map(e => e[0])) + 0.5; Object.assign(U.uO.value, o || {});
  U.uX.value = st.persists ? 9000 : 140; U.uL.value = st.persists ? -760 : -420;
}
// Mitte der Abgasfahne i im Alter a (wie im Schattierer, ohne Wellen)
function plumeC(k, i, a, out) { const p = PL[k], e = p.eng[i], V0 = CT.AC[k].V, kk = smooth(a, 0.6, 13); return (out || V(0, 0, 0)).set(e[0] - a * V0, e[1] - CT.sink(a), lerp(e[2], Math.sign(e[2]) * p.b * 0.3927, kk)); }

/* ---------- Ring um das Paket Abgas, Lücke hinter dem Triebwerk ---------- */
const RING = tubes(3), GAP = tubes(2.4), LADD = tubes(2); overScene.add(RING, GAP, LADD); [RING, GAP, LADD].forEach(m => { m.material.depthTest = false; m.renderOrder = 8; });
const _p = V(0, 0, 0), _q = V(0, 0, 0); let ringK = '', gapK = '', laddK = '';
function placeRing(on) {
  RING.visible = on; if (!on) return; const a = parcelAge(), r = CT.plumeR(a, Math.sqrt(CT.AC[S.ac].kgs / 0.33)) * 1.35 + 0.35; plumeC(S.ac, PL[S.ac].eng.length - 1, a, RING.position); RING.scale.setScalar(r);
  const q = CT.parcel(a, ST), c = q.rw >= 100 ? '#33d6ff' : '#ff8a3d'; if (ringK !== c) { ringK = c; tubeGeo([{ p: [...Array(48)].map((_, i) => V(0, Math.cos(i / 48 * TAU), Math.sin(i / 48 * TAU))), c, closed: true }], RING.geometry); }
}
function placeGap(on) {
  GAP.visible = on && ST.forms; if (!GAP.visible) return; const e = PL[S.ac].eng[PL[S.ac].eng.length - 1], g = ST.gap, k = [S.ac, g.toFixed(1)].join(); if (k === gapK) return; gapK = k; const y = e[1] - 3.4, z = e[2], x0 = e[0], x1 = e[0] - g;
  tubeGeo([{ p: [V(x0, y, z), V(x1, y, z)], c: '#ffffff' }, { p: [V(x0, y - 1, z), V(x0, y + 1, z)], c: '#ffffff' }, { p: [V(x1, y - 1, z), V(x1, y + 1, z)], c: '#ffffff' }], GAP.geometry);
}
/* ---------- Eisübersättigte Schicht: Ober- und Untergrenze als feine Flächen mit Gitter, weich auslaufend ---------- */
const LAYER = { top: 130, bot: -420 };
const sheetM = () => new T.ShaderMaterial({ uniforms: { uR: { value: 1000 }, uC: { value: new T.Color('#39c6f0') }, uA: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float uR, uA; uniform vec3 uC; varying vec2 vQ; void main(){ float r = length(vQ); if (r > 1.0) discard; vec2 g = abs(fract(vQ * 8.0) - 0.5) * 2.0, w = fwidth(vQ * 8.0) * 2.2; float l = max(smoothstep(1.0 - w.x, 1.0, g.x), smoothstep(1.0 - w.y, 1.0, g.y)); gl_FragColor = vec4(uC, (0.13 + 0.38 * l) * (1.0 - smoothstep(0.45, 1.0, r)) * uA); }' });
const SHT = [0, 1].map(() => { const m = mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), sheetM(), overScene); m.renderOrder = 4; m.frustumCulled = false; return m; });
function placeSheets(on, R) { SHT.forEach((m, i) => { m.visible = on; m.scale.set(R, 1, R); m.position.y = i ? LAYER.bot : LAYER.top; }); }
/* ---------- Höhenleiter neben den Wirbeln: 1,000 ft unter dem Flugweg ---------- */
function placeLadder(on, x) { LADD.visible = on; if (!on) return; if (laddK !== '1') { laddK = '1'; const L = [{ p: [V(0, 0, 0), V(0, -304.8, 0)], c: '#ffffff' }]; for (let i = 0; i <= 10; i++) L.push({ p: [V(0, -30.48 * i, i % 5 ? -5 : -14), V(0, -30.48 * i, i % 5 ? 5 : 14)], c: i === 10 ? '#ff5b6b' : '#ffffff' }); tubeGeo(L, LADD.geometry); } LADD.position.set(x, 0, 95); }

/* ---------- Pfeile der Strahlung ---------- */
const RAYS = {}, rayS = 0.8;
function ray(k, c) { const g = group(overScene), t = flowTubes(5, rayS), h = mesh(new T.ConeGeometry(1, 2.2, 20), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95 }), g); t.material.uniforms.uB.value = 0.5; g.add(t); t.renderOrder = 6; h.renderOrder = 7; RAYS[k] = { g, t, h, c, key: '' }; }
ray('sun', '#ffd23f'); ray('through', '#ffd23f'); ray('refl', '#fff3b8'); ray('heat', '#ff5a3c'); ray('space', '#ff5a3c'); ray('back', '#ff2f6d');
function setRay(k, a, b, W, on) {
  const R = RAYS[k]; R.g.visible = on && W > 0.5; if (!R.g.visible) return; const px = clamp(Math.sqrt(W) * 0.62, 2.2, 15), r = 55 + px * 34, d = _q.subVectors(b, a), L = d.length(); d.divideScalar(L); R.b = b.clone();
  const key = [a.x, a.y, a.z, b.x, b.y, b.z].map(v => v.toFixed(0)).join() + px.toFixed(1); if (R.key === key) return; R.key = key; const e = b.clone().addScaledVector(d, -r * 2); tubeGeo([{ p: seg(a, e, 24), c: R.c, dash: L / 1500 }], R.t.geometry); R.t.material.uniforms.uW.value = px;
  R.h.position.copy(b).addScaledVector(d, -r * 1.1); R.h.quaternion.setFromUnitVectors(V(0, 1, 0), d); R.h.scale.setScalar(r);
}
let FC = null;
function placeClimate() {
  const h = hourNow(); FC = CT.forcing(h, S.gnd, S.tau); const el = FC.el, ha = (h - 12) / 12 * Math.PI, ce = Math.cos(el * DEG); SUN.set(-Math.sin(ha), Math.max(FC.mu, -0.3), 0.55).normalize(); if (FC.mu > 0) { const az = Math.atan2(Math.sin(ha), 0.62); SUN.set(-Math.sin(az) * ce, FC.mu, Math.cos(az) * ce).normalize(); }
  setDay(smooth(el, -7, 6), 1 - smooth(el, 2, 22)); terrU.uDay.value = DAY.k; terrU.uLow.value = DAY.low; terrU.uSnow.value = S.gnd === 'snow' ? 1 : 0;
  const m = V(-5600, -350, 0), day = FC.mu > 0.03, s = SUN.clone(), gy = S.gnd === 'fog' ? -9300 : -10000; setRay('sun', m.clone().addScaledVector(s, 5600), m.clone().addScaledVector(s, 500), FC.inc, day); setRay('through', m.clone().addScaledVector(s, -600), m.clone().addScaledVector(s, -5200), FC.inc + FC.sw * 0.9, day);
  setRay('refl', V(-3000, 100, 0), V(-3000 - s.x * 1500 + 1200, 5000, -1800), -FC.sw, day); setRay('heat', V(3400, gy, 0), V(3400, -1000, 0), FC.olr, true); setRay('space', V(3400, 100, 0), V(3400, 5600, 0), FC.olr - FC.lw, true); setRay('back', V(6200, -900, 0), V(6200, -6800, 0), FC.lw, true);
}

/* ---------- Alles für das aktuelle Bild stellen ---------- */
function placeAir(dt, now) {
  calc(); const M = S.mode, ground = S.view === 'ground', k = S.ac, P = plane(k), pers = ST.persists; for (const m of VOLS) m.visible = false; for (const j in PL) if (PL[j].g) PL[j].g.visible = false; for (const j in RAYS) RAYS[j].g.visible = false;
  GEO.alt = S.fl * 30.48; VC.uHaze.value = skyU.uHazeC.value; if (M !== 'climate') { SUN.copy(SUN0); setDay(1, 0); terrU.uDay.value = 1; terrU.uLow.value = 0; terrU.uSnow.value = 0; }
  const v = CT.AC[k].V, run = S.play ? dt : 0;
  if (M === 'form') {
    if (P.g.parent !== scene) scene.add(P.g); if (ground) { WORLD.px += run * v * 4; if (WORLD.px > 16000) WORLD.px = -16000; } else { WORLD.flow = (WORLD.flow + run * v * SLOW) % 131072; WORLD.px = 0; }
    placeTerr(ground ? 0 : WORLD.flow); P.g.visible = true; P.g.position.set(WORLD.px, 0, 0); P.g.rotation.z = 2 * DEG; setTrail(TRA, k, ST, { x: WORLD.px, y: 0, z: 0 }); TRA.U.uFlow.value = ground ? -WORLD.px : WORLD.flow; TRA.m.visible = ST.forms || S.wing; planeLife(P, dt, now);
    TRA.U.uWing.value = S.wing ? 1 : 0; if (S.duo) { const B = plane('b732'); if (B.g.parent !== scene) scene.add(B.g); B.g.visible = true; B.g.position.set(WORLD.px + DUOX, 0, DUOZ); B.g.rotation.z = 2.5 * DEG; planeLife(B, dt, now); setTrail(TRB, 'b732', ST2, { x: WORLD.px + DUOX, y: 0, z: DUOZ }); TRB.U.uFlow.value = TRA.U.uFlow.value + DUOX + 600; TRB.m.visible = ST2.forms; }
    if (ground && pers) OLD.forEach((t, i) => { const a = [420, 1500, 3600][i]; setTrail(t, 'a321', ST, { x: 0, y: -60 * i, z: [-2600, 3400, -8200][i] }); const an = [0.16, -0.42, 0.55][i]; t.U.uF.value.set(Math.cos(an), Math.sin(an)); t.U.uA.value.set(a, 0); t.U.uCut.value = -1e5; t.U.uFlow.value = 777 * i; t.U.uDense.value = 1; t.U.uX.value = 9000; t.m.visible = true; });
    LANE.m.visible = S.sky === 'distrail'; LANE.U.uFlow.value = -WORLD.flow * 1; LANE.U.uFlow.value = ground ? 0 : -WORLD.flow; FRONT.m.visible = S.sky === 'front'; FRONT.U.uFlow.value = ground ? 0 : -WORLD.flow;
    placeRing(!ground && !S.duo && !S.wing && S.sky === 'none' && S.view !== 'wide'); placeGap(!ground && !S.duo && !S.wing && S.sky === 'none' && S.view !== 'wide'); placeSheets(S.level && !ground, 5200); LADD.visible = false;
  } else {
    const a = M === 'life' ? lifeAge() : 4200; RING.visible = GAP.visible = false; placeTerr(0); const st = Object.assign({}, M === 'life' ? ST : ST, M === 'climate' ? { forms: true, persists: true, life: 1e9, on: 0.1 } : {}); setTrail(TRA, k, st, { x: 0, y: 0, z: 0 }); const U = TRA.U; U.uWing.value = 0;
    U.uA.value.set(a, 0); if (M === 'life' && a < 45) U.uA.value.set(a, 1 / v); U.uCut.value = S.view === 'cross' ? 0 : -1e5; U.uX.value = Math.max(260, CT.width(a) * 1.3); U.uL.value = -Math.max(200, CT.sink(a) + 140, CT.depth(a) * 1.15); U.uFlow.value = 400; U.uOd.value = M === 'climate' ? 3.2 * S.tau / 0.3 : 1.7 + 2.6 * smooth(a, 900, 7000) + 1.2 * (1 - smooth(a, 200, 900)) + (S.view === 'above' ? 3 * smooth(a, 900, 5000) : 0); if (M === 'climate') { U.uFlow.value = 2600; U.uDense.value = 1; }
    if (a < 45 && M === 'life') { U.uA.value.set(Math.max(0.01, a), 0); } TRA.m.visible = st.forms && a < st.life * 1.2; placeSheets(M === 'life' && pers && a > 25 && !ground && S.view !== 'above', Math.max(500, CT.width(a) * 1.5)); placeLadder(M === 'life' && a > 20 && a < 400 && !ground && S.view !== 'above', S.view === 'cross' ? 0 : 0);
    if (M === 'climate') { placeClimate(); NEBEL.m.visible = S.gnd === 'fog'; NEBEL.U.uY.value = -GEO.alt + 1650; }
  }
  TRA.U.uF.value.set(1, 0); if (M === 'form' && (ground || S.view === 'wide')) TRA.U.uDense.value *= ground ? 3.5 : clamp(camera.position.distanceTo(controls.target) / 900, 2, 8);           // aus grosser Entfernung bleibt der dünne Strich lesbar
}
