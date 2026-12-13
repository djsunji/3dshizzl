// Gegenstände: Dejans E195-E2 (Drehpunkt am Hauptfahrwerk, Fans drehen, Klappen, Fahrwerk, Spoiler, Seitenruder),
// Reifenrauch beim Aufsetzen und die Zeichen im Bild: angegebene Strecken, Clearway, Wege, Marken für V1/VR/…, die 35-ft-Schranke,
// Steigsegmente, Nettobahn, Hindernisraum und der Abstand über dem Mast.
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const body = new T.Group(); craft.add(body);
let E195 = null; const FANS = [], ACL = [], ACLB = [];
const PITCH0 = -0.56 * DEG;
try {
  E195 = window.makeE195(T, renderer);
  E195.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|land|beaconT|beaconB)$/.test(c.userData.kind)) { ACL.push(c); c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.userData && c.userData.kind === 'beam') { ACLB.push(c); c.material.opacity = 0.22; c.visible = false; }
    else if (c.isSprite) c.visible = false;
    if (c.isMesh) { c.castShadow = true; } });
  if (E195.G && E195.G.glow) E195.G.glow.visible = true;
  // Hauptfahrwerk (Station 20,26 m, Reifen unten 0,15 m) in den Ursprung
  E195.ROOT.position.set(-(20.75 - 20.26), -0.15, 0);
  body.add(E195.ROOT);
  // Fans: Schaufeln jedes Triebwerks in einen eigenen Drehkörper
  const byParent = new Map();
  E195.ROOT.traverse(o => { if (o.isMesh && o.material === E195.M.fan && o.geometry.type === 'BoxGeometry') { const p = o.parent; if (!byParent.has(p)) byParent.set(p, []); byParent.get(p).push(o); } });
  for (const [p, bl] of byParent) {
    const piv = new T.Group(); piv.position.set(-0.74, 0, 0); p.add(piv);
    for (const b of bl) { b.position.x += 0.74; piv.add(b); }
    p.updateMatrixWorld(true); const w = new T.Vector3(); p.getWorldPosition(w);
    FANS.push({ piv, left: w.z < 0, a: 0 });
  }
} catch (e) { console.error('E195', e); const j = makeJet(41.5, '#d6246e'); body.add(j); }
let cfgNow = '';
// Fahrwerk 0 … 1, Klappenstufe (Index in E195.FLAPS), Spoiler 0 … 1, Seitenruder −1 … 1
function setCfg(g, f, spd, rud) {
  const key = g.toFixed(2) + '/' + f.toFixed(2) + '/' + spd.toFixed(2) + '/' + rud.toFixed(2); if (!E195 || key === cfgNow) return; cfgNow = key;
  const F = E195.FLAPS, i0 = Math.floor(f), i1 = Math.min(F.length - 1, i0 + 1), u = f - i0, fl = [0, lerp(F[i0][1], F[i1][1], u), lerp(F[i0][2], F[i1][2], u)];
  const e = g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2;
  for (const s of E195.surfs) { let a = 0;
    if (s.type === 'flap') a = s.sd * fl[1] * DEG; else if (s.type === 'slat') a = -s.sd * fl[2] * DEG;
    else if (s.type === 'gs') a = -s.sd * spd * 55 * DEG; else if (s.type === 'mfs') a = -s.sd * spd * 40 * DEG; else if (s.type === 'rud') a = rud * 25 * DEG;
    s.piv.quaternion.setFromAxisAngle(s.axis, a); }
  if (E195.gearN) E195.gearN.grp.rotation.z = (1 - e) * 92 * DEG;
  for (const m of E195.gearM) { m.grp.rotation.x = m.sd * (1 - e) * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - (1 - e) * 0.3, m.pv.z - m.sd * (1 - e) * 0.6); }
  for (const b of E195.braces) b.visible = g > 0.55;
  const nd = Math.sin(Math.PI * clamp(g, 0, 1)); for (const d of E195.ngDoors || []) d.piv.quaternion.setFromAxisAngle(d.axis, -d.sd * nd * 85 * DEG);
}
// Schatten des Flugzeugs: weiche Fläche am Boden (das Schattenbild der Sonne reicht nur in der Nähe)
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blob = new T.Mesh(new T.PlaneGeometry(44, 38), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, toneMapped: false }));
blob.rotation.x = -Math.PI / 2; blob.renderOrder = 6; scene.add(blob);
// Reifenrauch beim Aufsetzen
const smokeTex = cnvT(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(235,235,235,0.9)'); g.addColorStop(0.5, 'rgba(225,225,225,0.45)'); g.addColorStop(1, 'rgba(220,220,220,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const SMOKE = [];
for (let i = 0; i < 16; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); SMOKE.push({ s, sd: i % 2 ? 1 : -1, k: i >> 1 }); }

/* ---------- Zeichen im Bild ---------- */
const OV = new T.Group(); world.add(OV);        // gestreckt mit der Welt
const W = (x, h, z) => V(x, h * EXH.v, z);      // Weltpunkt mit gestreckter Höhe (für Beschriftungen)
// Angegebene Strecken rechts der Piste, in der Höhe gestaffelt
const DECLS = [
  { k: 'tora', n: 'TORA', x0: 0, x1: DL.tora, z: RW.H + 34, c: C.tora },
  { k: 'asda', n: 'ASDA', x0: 0, x1: DL.asda, z: RW.H + 50, c: C.asda },
  { k: 'toda', n: 'TODA', x0: 0, x1: DL.toda, z: RW.H + 66, c: C.toda },
  { k: 'lda', n: 'LDA', x0: RW.thr, x1: RW.L, z: RW.H + 18, c: C.lda },
];
const declL = tubes(2.4); declL.renderOrder = 20; OV.add(declL);
const declLab = DECLS.map(d => { const o = label('dim', () => V((d.x0 + d.x1) / 2, 1.2, d.z), () => S.decl && declShow(d.k), d.k === 'lda' ? 3 : 2); setLabel(o, `${d.n} <small>${fmt(d.x1 - d.x0)} m</small>`, d.c); return o; });
function declShow(k) { return S.mode === 'ldg' ? k === 'lda' : S.mode === 'to' ? k !== 'lda' : false; }
function buildDecl() {
  const L = [];
  for (const d of DECLS) { if (!declShow(d.k)) continue;
    L.push({ p: seg(V(d.x0, 1, d.z), V(d.x1, 1, d.z), 40), c: d.c, a: 0.95 });
    for (const x of [d.x0, d.x1]) L.push({ p: [V(x, 0.1, d.z), V(x, 4, d.z)], c: d.c, a: 0.95 });
    L.push({ p: [V(d.x1, 1, d.z), V(d.x1, 1, -RW.H - 4)], c: d.c, a: 0.35, dash: 14 });
  }
  tubeGeo(L, declL.geometry); declL.visible = S.decl && L.length > 0;
}
// Clearway: 300 m lang, mindestens 152 m breit, nichts darf über eine Ebene mit 1,25 % ragen
const clearM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: C.toda, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
{ const g = clearM.geometry, x0 = RW.L, x1 = RW.clear, h1 = (x1 - x0) * 0.0125 + 0.4; g.setAttribute('position', new T.Float32BufferAttribute([x0, 0.4, -RW.clW, x1, h1, -RW.clW, x1, h1, RW.clW, x0, 0.4, RW.clW], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); }
clearM.renderOrder = 9; OV.add(clearM);
const clearL = tubes(1.8); clearL.renderOrder = 19; OV.add(clearL);
{ const x0 = RW.L, x1 = RW.clear, h1 = (x1 - x0) * 0.0125 + 0.4, z = RW.clW; tubeGeo([{ p: [V(x0, 0.4, -z), V(x1, h1, -z), V(x1, h1, z), V(x0, 0.4, z)], c: C.toda, a: 0.9, closed: true }], clearL.geometry); }
const clearLab = label('dim', () => V((RW.L + RW.clear) / 2, 4, -RW.clW + 10), () => S.decl && S.mode === 'to', 4); setLabel(clearLab, 'Clearway <small>300 m · nothing above 1.25 %</small>', C.toda);
const stopLab = label('dim', () => V((RW.L + RW.stop) / 2, 1, 0), () => S.decl && S.mode === 'to', 4); setLabel(stopLab, 'Stopway <small>200 m · for stopping only</small>', C.asda);
const dtLab = label('dim', () => V(RW.thr / 2, 1, 0), () => S.decl && S.mode !== 'climb', 4); setLabel(dtLab, 'Displaced threshold <small>250 m: take-off yes, landing no</small>', C.lda);
// Weg des Flugzeugs: ganz (schwach) und schon gefahren (farbig nach Abschnitt)
const pathAll = tubes(1.6); pathAll.renderOrder = 21; OV.add(pathAll);
const pathDone = tubes(3.4); pathDone.renderOrder = 22; OV.add(pathDone);
// Marken: senkrechte Stäbe links der Piste mit Beschriftung
const markL = tubes(2); markL.renderOrder = 23; OV.add(markL);
const MARKS = [...Array(9)].map((_, i) => ({ o: label('v', () => MARKS[i].p, () => MARKS[i].on && S.t >= MARKS[i].t - 1e-6, 1), p: V(), on: false, t: 0 }));
// Strecke, die gebraucht wird: Balken links der Piste
const reqL = tubes(3); reqL.renderOrder = 23; OV.add(reqL);
const REQ = [0, 1].map(i => ({ o: label('dim', () => REQ[i].p, () => REQ[i].on && S.t >= REQ[i].t - 1e-6, 2), p: V(), on: false, t: 0 }));
// Die 35-ft-Schranke (nass 15 ft) am Ende der Startstrecke
const gate = new T.Group(); OV.add(gate);
const gateM = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: C.ok, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
gateM.rotation.y = Math.PI / 2; gate.add(gateM);
const gateL = tubes(2.4); gateL.renderOrder = 22; gate.add(gateL);
function setGate(x, hft, c, wide) { const h = hft * FT, w = wide || 70; gate.visible = true; gate.position.set(x, 0, 0); gateM.scale.set(w, h, 1); gateM.position.y = h / 2; gateM.material.color.set(c);
  tubeGeo([{ p: [V(0, 0, -w / 2), V(0, h, -w / 2), V(0, h, w / 2), V(0, 0, w / 2)], c, a: 1 }], gateL.geometry); }
const gateLab = label('dim', () => W(gate.position.x, gateM.scale.y + 3, -36), () => gate.visible, 2);
// Steigflug: Segmente brutto, Nettobahn, Hindernisraum, Abstand über dem Mast
const segL = tubes(3.4); segL.renderOrder = 22; OV.add(segL);
const netL = tubes(2.4); netL.renderOrder = 21; OV.add(netL);
const domM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xf2a516, transparent: true, opacity: 0.14, depthWrite: false, side: T.DoubleSide, toneMapped: false })); domM.renderOrder = 8; OV.add(domM);
const domL = tubes(1.8); domL.renderOrder = 18; OV.add(domL);
const clrL = tubes(3); clrL.renderOrder = 24; OV.add(clrL);
const SEGLAB = [0, 1, 2, 3].map(i => ({ o: label('dim', () => W(SEGLAB[i].p.x, SEGLAB[i].p.y, SEGLAB[i].p.z), () => S.mode === 'climb' && SEGLAB[i].on, 2), p: V(), on: false }));
const clrLab = label('v', () => W(RW.obs.x, OBS_TOP + 40, RW.obs.z), () => S.mode === 'climb' && clrL.visible, 1);
const mastLab = label('dim', () => W(RW.obs.x, OBS_TOP * 0.55, RW.obs.z + 30), () => S.mode === 'climb', 3); setLabel(mastLab, `Mast <small>${Math.round(OBS_TOP / FT)} ft above the runway, 6.0 km from the start</small>`, '#8a6a3c');
const domLab = label('dim', () => W(RW.obs.x - 1500, 2, 330), () => S.mode === 'climb' && S.dom && domM.visible, 4); setLabel(domLab, 'Obstacle domain <small>widens by 12.5 % each side</small>', '#f2a516');
// Landung: 50-ft-Schranke über der Schwelle, Aufsetzpunkt, Halt
const ldgLab = label('v', () => W(RW.thr, 50 * FT + 8, 0), () => S.mode === 'ldg', 1);

/* ---------- Lichter am Flugzeug ---------- */
// Positionslichter (rot links, grün rechts, weiss hinten), Blitzlichter, rote Drehlichter oben und unten, Landelichter.
// Nachts dazu ein Scheinwerferkegel auf die Piste.
const llTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,236,200,0.75)'); g.addColorStop(0.45, 'rgba(255,226,180,0.32)'); g.addColorStop(1, 'rgba(255,220,170,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const LLS = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: llTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -36 }));
LLS.rotation.order = 'YXZ'; LLS.renderOrder = 8; LLS.visible = false; scene.add(LLS);
function acLights(time) {
  const d = U.uDark.value > 0.5, s = cur, onRwy = !!s, land = !!s && (s.h < 900 * FT || RUN.kind !== 'climb');
  const ph = time % 1.2, strobe = (ph < 0.05) || (ph > 0.15 && ph < 0.2), b = time % 1.0;
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (k === 'nav') sc = z * (d ? 1.25 : 0.55);
    else if (k === 'land') sc = land ? (d ? 3.2 : 1.5) : 0.001;
    else if (k === 'strobe') sc = onRwy && strobe ? (d ? 6 : 3) : 0.001;
    else if (k === 'beaconT') sc = b < 0.12 ? (d ? 3.4 : 1.6) : 0.001;
    else if (k === 'beaconB') sc = b > 0.5 && b < 0.62 ? (d ? 3.4 : 1.6) : 0.001;
    c.scale.setScalar(sc); }
  const hh = s ? s.h : 999, k = d && land ? clamp(1 - hh / 70, 0, 1) : 0;
  LLS.visible = k > 0.01; if (LLS.visible) { const ya = craft.rotation.y; LLS.position.set(craft.position.x + Math.cos(ya) * 95, 0.15, craft.position.z - Math.sin(ya) * 95); LLS.rotation.set(-Math.PI / 2, ya, 0, 'YXZ'); LLS.rotation.set(0, ya, 0); LLS.rotateX(-Math.PI / 2); LLS.scale.set(150, 42, 1); LLS.material.opacity = k; }
}
/* ---------- Nasse Piste: glänzender Belag, Gischt hinter den Rädern, Himmel bedeckt ---------- */
const SPRAY = [];
for (let i = 0; i < 42; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0, color: 0xdfe6ee })); s.visible = false; scene.add(s); SPRAY.push({ s, sd: i % 3 - 1, k: Math.floor(i / 3) }); }
const RM0 = new Map([[RM.rwy, 0xffffff], [RM.stp, 0xb9b3a2], [RM.twy, 0xd8d8d8], [RM.sh, 0x6d6f70]]);
let wetNow = null;
function setWet(w) {
  w = !!w; if (w === wetNow) return; wetNow = w;
  for (const [m, c] of RM0) { m.color.set(c); if (w) m.color.multiplyScalar(0.62); m.roughness = w ? 0.2 : 0.92; m.metalness = w ? 0.1 : 0; m.envMapIntensity = w ? 1.7 : 1; m.needsUpdate = true; }
  RM.white.roughness = RM.yel.roughness = w ? 0.3 : 0.8;
  U.uCov.value = w ? 0.66 : 0.34;
  sunL.intensity = TH.sun * (w ? 0.45 : 1); hemiL.intensity = TH.hemi * (w ? 1.12 : 1);
  skyU.uTop.value.set(TH.top).lerp(new T.Color(U.uDark.value > 0.5 ? '#0b0f1a' : '#7d8ba0'), w ? 0.7 : 0);
  dirty = true;
}
themeHooks.push(() => { const w = wetNow; wetNow = null; setWet(w); });
function placeSpray(s) {
  const wet = RUN.kind === 'ldg' ? S.lwet : S.c.wet, on = wet && s && s.h < 0.3 && s.gs > 12;
  const k0 = on ? clamp((s.gs - 12) / 45, 0, 1) : 0, ph = (S.t * 28) % 2.4;
  for (const p of SPRAY) {
    if (!k0) { p.s.visible = false; continue; }
    const back = p.k * 2.4 + ph, nose = p.sd === 0, x0 = nose ? 16.3 : -0.6;
    const zz = (s.z || 0) + (nose ? 0 : p.sd * (3.37 + p.k * 0.32));
    p.s.visible = true; p.s.position.set(s.x + x0 - back - 1.5, 0.5 + p.k * (nose ? 0.12 : 0.22), zz);
    p.s.scale.setScalar((nose ? 1.6 : 2.4) + p.k * (nose ? 0.7 : 1.15));
    p.s.material.opacity = k0 * (nose ? 0.55 : 0.85) * (1 - p.k / 15);
  }
}
