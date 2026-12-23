// Die beiden Stationen in echten Massen (m, Halter mit Massstab 0.001): konventionelles VOR (Haus, Metallscheibe, weisser Kegel) und
// Doppler-VOR (Gegengewicht von 30 m Durchmesser auf Stützen, 48 Antennen im Kreis, eine in der Mitte), Monitorantenne, Windrad.
const G0Y = THR_FT * FTK - 0.003, SY = { cvor: 5.2, dvor: 5.0 };             // Höhe der Antennen über Boden (m)
const STG = group(ENV, [STN.x, G0Y, STN.z]); STG.scale.setScalar(0.001);
const AM = { or: mStd('#e4581f', { roughness: 0.5, envMapIntensity: 0.35 }), wh: mStd('#eef0f1', { roughness: 0.55, envMapIntensity: 0.3 }), al: mStd('#aeb6be', { metalness: 0.45, roughness: 0.5, envMapIntensity: 0.5 }), hut: mStd('#d9dcde', { roughness: 0.8, envMapIntensity: 0.15 }), dk: mStd('#454d56', { roughness: 0.7, envMapIntensity: 0.2 }), con: mStd('#a9aba8', { roughness: 0.95, envMapIntensity: 0.1 }) };
const boxG = (l, h, b, x, y, z) => { const g = new T.BoxGeometry(l, h, b); g.translate(x, y, z); return g; };
const cylG = (r0, r1, h, x, y, z, n) => { const g = new T.CylinderGeometry(r0, r1, h, n || 20); g.translate(x, y, z); return g; };
const stab = (a, b, r) => { const d = V(...b).sub(V(...a)), L = d.length(), g = new T.CylinderGeometry(r, r, L, 6); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a); return g; };
// Metallgitter als Textur
function gridMat(rep, op) { const K = canvasTex(256, 256), g = K.g; g.fillStyle = `rgba(176,184,192,${op})`; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(232,237,242,.95)'; g.lineWidth = 7; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } K.t.wrapS = K.t.wrapT = T.RepeatWrapping; K.t.repeat.set(rep, rep); K.t.needsUpdate = true; return new T.MeshStandardMaterial({ map: K.t, roughness: 0.6, metalness: 0.3, envMapIntensity: 0.35, side: T.DoubleSide, transparent: op < 1 }); }
const CV = group(STG), DV = group(STG);
// konventionell: rundes Haus, Scheibe als Gegengewicht, Schutzhaube aus Kunststoff
mesh(mergeGeo([cylG(3.0, 3.0, 2.9, 0, 1.45, 0, 28)]), AM.hut, CV); mesh(boxG(1.0, 2.1, 0.12, 0, 1.05, 3.0), AM.dk, CV); mesh(cylG(3.3, 3.3, 0.2, 0, 0.1, 0, 28), AM.con, CV);
{ const g = new T.CircleGeometry(6, 48); g.rotateX(-Math.PI / 2); mesh(g, gridMat(6, 1), CV, [0, 3.12, 0]); const e = new T.TorusGeometry(6, 0.08, 8, 60); e.rotateX(Math.PI / 2); mesh(e, AM.al, CV, [0, 3.1, 0]); const L = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; L.push(stab([Math.cos(a) * 3, 2.1, Math.sin(a) * 3], [Math.cos(a) * 5.9, 3.05, Math.sin(a) * 5.9], 0.05)); } mesh(mergeGeo(L), AM.al, CV); }
const RADOM = new T.MeshStandardMaterial({ color: '#f5f6f7', roughness: 0.5, envMapIntensity: 0.3, transparent: true, opacity: 1 });
mesh(mergeGeo([cylG(1.25, 1.35, 2.2, 0, 4.25, 0, 32), cylG(0.16, 1.25, 2.4, 0, 6.55, 0, 32)]), RADOM, CV); mesh(cylG(0.06, 0.06, 0.9, 0, 8.1, 0, 8), AM.or, CV); mesh(cylG(1.38, 1.38, 0.16, 0, 3.2, 0, 32), AM.or, CV);
// Innenleben: vier Schlitze im Zylinder (dreht nicht, das Feld dreht elektronisch), nur bei offener Haube
const CORE = group(CV, [0, 4.3, 0]); mesh(cylG(0.32, 0.32, 1.5, 0, 0, 0, 24), AM.al, CORE); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.785; mesh(boxG(0.08, 1.1, 0.1, 0, 0, 0), AM.dk, CORE, [Math.cos(a) * 0.31, 0, Math.sin(a) * 0.31], [0, -a, 0]); }
// Doppler: Stützen, Gitter, Antennen
const DH = 3.8, NANT = 48, RR = RING_D / 2;
{ const L = [], A = []; for (const [r, n] of [[14.2, 16], [8.5, 8]]) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; L.push(stab([x, 0, z], [x, DH, z], 0.09)); A.push(boxG(0.7, 0.24, 0.7, x, 0.1, z)); const b = (i + 1.5) / n * TAU; L.push(stab([x, 0.4, z], [Math.cos(b) * r, DH - 0.15, Math.sin(b) * r], 0.035)); }
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU; L.push(stab([0, DH - 0.12, 0], [Math.cos(a) * 15, DH - 0.12, Math.sin(a) * 15], 0.07)); } mesh(mergeGeo(L), AM.al, DV); mesh(mergeGeo(A), AM.con, DV);
  const g = new T.CircleGeometry(15, 72); g.rotateX(-Math.PI / 2); mesh(g, gridMat(12, 0.93), DV, [0, DH, 0]); const e = new T.TorusGeometry(15, 0.1, 8, 90); e.rotateX(Math.PI / 2); mesh(e, AM.al, DV, [0, DH, 0]);
  mesh(mergeGeo([boxG(6, 2.6, 3, 0, 1.3, 0), boxG(6.3, 0.16, 3.3, 0, 2.66, 0)]), AM.hut, DV); mesh(boxG(1, 2, 0.06, 1.7, 1.0, 1.53), AM.dk, DV); }
const antM = new T.InstancedMesh(mergeGeo([cylG(0.05, 0.05, 1.0, 0, 0.5, 0, 8), cylG(0.34, 0.38, 0.42, 0, 1.2, 0, 16), cylG(0.1, 0.34, 0.16, 0, 1.49, 0, 16)]), AM.wh, NANT + 1); antM.frustumCulled = false; DV.add(antM);
// leuchtende Hüllen über den gerade gespeisten Antennen: oberes (grün) und unteres Seitenband (violett), Mitte weiss-blau
const glow = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 });
const gU = mesh(cylG(0.62, 0.62, 0.95, 0, 1.25, 0, 20), glow('#22c55e'), DV), gL = mesh(cylG(0.62, 0.62, 0.95, 0, 1.25, 0, 20), glow('#a855f7'), DV), gC = mesh(cylG(0.62, 0.62, 0.95, 0, 1.25, 0, 20), glow(CREF), DV);
let diaK = 0;
function placeRing() { if (diaK === S.dia) return; diaK = S.dia; const m = new T.Matrix4(); for (let i = 0; i <= NANT; i++) { const r = i < NANT ? S.dia / 2 : 0, a = i / NANT * TAU; m.makeTranslation(Math.sin(a) * r, DH, -Math.cos(a) * r); antM.setMatrixAt(i, m); } antM.instanceMatrix.needsUpdate = true; }
// Monitorantenne im Feld, 80 m neben der Station
const MONG = group(STG, [58, 0, 55]); mesh(mergeGeo([stab([0, 0, 0], [0, 4.6, 0], 0.07), boxG(0.8, 0.2, 0.8, 0, 0.1, 0), boxG(0.08, 0.08, 1.5, 0, 4.6, 0), boxG(0.5, 0.7, 0.3, 0, 1.3, 0.2)]), AM.wh, MONG); mesh(boxG(0.1, 0.1, 0.5, 0, 4.6, 0.8), AM.or, MONG);

/* ---------- Windrad (Hindernis) ---------- */
// Nabe 120 m über Boden, Rotor 126 m Durchmesser
const WT_O = OBST.turbine, WTG = group(ENV, [WT_O.x, hAt(WT_O.x, WT_O.z), WT_O.z]); WTG.scale.setScalar(0.001);
mesh(cylG(1.5, 2.7, 120, 0, 60, 0, 28), AM.wh, WTG); const NAC = group(WTG, [0, 121, 0]); mesh(boxG(12, 4.2, 4.2, 3, 0, 0), AM.wh, NAC); const ROT = group(NAC, [-4.6, 0, 0]);
{ const g = new T.SphereGeometry(2, 20, 14); g.scale(1.3, 1, 1); mesh(g, AM.wh, ROT); const pr = [[0, 1.0], [4, 1.4], [12, 2.1], [30, 1.5], [50, 0.8], [62, 0.15]], p = [], ix = [];
  for (const [r, c] of pr) p.push(-0.25 * c * 0.5, r, -c, 0.3 * c * 0.5, r, -c * 0.35, 0.25 * c * 0.3, r, c, -0.3 * c * 0.5, r, -c * 0.2); for (let i = 0; i < pr.length - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; ix.push(a, a + 4, b, b, a + 4, b + 4); }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); const m = mStd('#eef0f1', { side: T.DoubleSide, roughness: 0.5, envMapIntensity: 0.3 }); for (let i = 0; i < 3; i++) mesh(b, m, ROT, null, [i * TAU / 3, 0, 0]); }

// Lage der Antenne im Bild (km)
const antY = () => G0Y + SY[S.type] / 1000;
function placeStation(dt) {
  const d = S.type === 'dvor'; CV.visible = !d; DV.visible = d; placeRing(); WTG.visible = S.obst === 'turbine'; ROT.rotation.x += dt * 0.9;
  // Doppler: die gespeiste Antenne läuft im Gegenuhrzeigersinn, das untere Seitenband gegenüber
  if (d) { const a = Math.round(-(WT - Math.PI / 2 + VAR * -DEG) / TAU * NANT) / NANT * TAU, r = S.dia / 2; gU.position.set(Math.sin(a) * r, DH, -Math.cos(a) * r); gL.position.set(-Math.sin(a) * r, DH, Math.cos(a) * r); gC.position.set(0, DH, 0); gC.material.opacity = 0.35 + 0.45 * (0.5 + 0.5 * Math.cos(WT)); gU.visible = gL.visible = S.fld !== 'none' || S.waves; gC.visible = gU.visible; S.src = a; }
  RADOM.opacity = S.view === 'stn' && S.scn !== 'fault' ? 0.45 : 1; RADOM.depthWrite = RADOM.opacity === 1;
}
