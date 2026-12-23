// Dejans Boeing 777-9 (Drehpunkt am Boden unter dem Hauptfahrwerk; Klappen, Spoiler, Ruder, Fahrwerk, Schubumkehr, Flügelbiegung),
// die A321neo für Vorfeld und Gegenverkehr, dazu Lichter, glühende Bremsen, Reifenrauch und Schatten.
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
let A321 = null;
try { A321 = window.makeA321(T, renderer, { spin: false }); A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; if (c.isMesh) c.castShadow = true; }); if (A321.G && A321.G.glow) A321.G.glow.visible = false; A321.ROOT.position.set(-(A321.OX - 21.97), 0, 0); A321.pose({ gear: 1, conf: 0 }); } catch (e) { console.error('A321', e); }

const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const body = new T.Group(); craft.add(body);
const MGX = 38.22, MGY = 5.318 + 0.00955 * 38.22;                 // Hauptfahrwerk: 38,22 m hinter der Nase, Räder 5,68 m unter der Rumpfmitte
const B = window.makeB7779(T, renderer, { spin: false }), MATS = new Map();
B.ROOT.position.set(MGX, MGY, 0); body.add(B.ROOT);
B.ROOT.traverse(c => { if (c.isSprite) c.visible = false; if (c.isMesh) { c.castShadow = true; c.receiveShadow = false; (Array.isArray(c.material) ? c.material : [c.material]).forEach(m => { if (!MATS.has(m)) MATS.set(m, { t: m.transparent, o: m.opacity, d: m.depthWrite }); }); } });
const AN = B.ANIM, FLEX = v => { AN.flex.value = v; };
const rootPt = (x, y, s) => { const k = clamp((Math.abs(s) - 4) / (35.875 - 4), 0, 1); return V(MGX - x, MGY + y + AN.flex.value * 2.9 * k * k, -s); };   // Punkt aus den Quellen der 777-9 (x nach hinten, s nach links) am Flugzeug
let poseK = '';
function setAc(s) {
  const f = s.flap || 0, gs = s.gs || 0, el = s.el || 0, ro = s.roll || 0, k = [f.toFixed(1), gs.toFixed(2), (s.gear === undefined ? 0 : s.gear).toFixed(2), el.toFixed(2), ro.toFixed(2), (s.rev || 0).toFixed(2)].join();
  FLEX(s.flex === undefined ? 1 : s.flex); if (k === poseK) return; poseK = k;
  const slat = f < 0.5 ? 0 : f < 20 ? 18 : 27, sl = f < 0.5 ? 0 : clamp(f / 5, 0, 1) * slat, P = B.setPivot;
  AN.slats.forEach(p => { const u = sl / 27, ch = B.W.ch(Math.abs(p.A.z)), gap = smooth(sl, 20, 27); P(p, sl * DEG * p.side, V(-(0.045 + 0.02 * gap) * ch * u, -0.03 * ch * u, 0)); });
  AN.flaps.forEach(p => { const u = f / 30; P(p, -f * DEG * p.side, V(0.55 * p.cf * u, -0.08 * p.cf * u, 0)); });
  AN.flaperon.forEach(p => P(p, -((p.side > 0 ? ro : -ro) * 18 + f * 0.4) * DEG * p.side)); AN.ail.forEach(p => P(p, -((f > 1 ? (p.side > 0 ? ro : -ro) * 22 : 0) + f * 0.15) * DEG * p.side));
  AN.spoil.forEach(p => { const a = gs * 60; P(p, (a > 0.5 ? a : -6 * Math.min(1, f / 20)) * DEG * p.side); });
  AN.elev.forEach(p => P(p, el * 20 * DEG * p.side)); if (B.poseGear) B.poseGear(clamp(s.gear === undefined ? 0 : s.gear, 0, 1)); B.ENG.forEach(E => { if (E.setReverser) E.setReverser(s.rev || 0); });
}
// durchsichtig für die Szene «System»
let ghostK = 0;
function ghost(on) { if (on === ghostK) return; ghostK = on; MATS.forEach((o, m) => { m.transparent = on ? true : o.t; m.opacity = on ? Math.min(o.o, 0.13) : o.o; m.depthWrite = on ? false : o.d; m.needsUpdate = true; }); B.ROOT.traverse(c => { if (c.isMesh) c.castShadow = !on; }); }
function putAc(x, h, z, psi, th, ph) { craft.position.set(x, h, z); craft.rotation.set(ph, -psi, th); }
const _pt = V(0, 0, 0), acPt = (x, y, z) => craft.localToWorld(_pt.set(x, y, z)).clone();
let fanA = 0;
const blob = new T.Mesh(new T.PlaneGeometry(88, 76), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false })); blob.rotation.x = -Math.PI / 2; blob.renderOrder = 8; scene.add(blob);

/* ---------- Lichter ---------- */
const glowT = TXR.glow, spr = (col, add) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: col, transparent: true, depthWrite: false, toneMapped: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.renderOrder = 26; return s; };
const LAMP = [['nav', 0xff3020, 47.25, 3.3, 33.5], ['nav', 0x30ff60, 47.25, 3.3, -33.5], ['strobe', 0xffffff, 48.95, 3.3, 33.5], ['strobe', 0xffffff, 48.95, 3.3, -33.5], ['strobe', 0xffffff, 76.3, 0.9, 0], ['bcn', 0xff2010, 33, 3.25, 0], ['bcn', 0xff2010, 33, -3.6, 0], ['land', 0xfff4dc, 27.6, -1.0, 3.6], ['land', 0xfff4dc, 27.6, -1.0, -3.6]].map(([k, c, x, y, s]) => { const o = spr(new T.Color(c), true); craft.add(o); return { k, o, x, y, s }; });
function acLights(time, gear) {
  const d = U.uDark.value > 0.5, ph = time % 1.2, st = ph < 0.05 || (ph > 0.15 && ph < 0.2), b = time % 1.0 < 0.12;
  for (const l of LAMP) { l.o.position.copy(rootPt(l.x, l.y, l.s)); const sc = l.k === 'nav' ? (d ? 1.5 : 0.6) : l.k === 'strobe' ? (st ? (d ? 7 : 3.4) : 0.001) : l.k === 'bcn' ? (b ? (d ? 4 : 1.8) : 0.001) : gear > 0.5 ? (d ? 4 : 2) : 0.001; l.o.scale.setScalar(sc); l.o.visible = sc > 0.01 && S.scene !== 'sys'; }
}

/* ---------- Bremsen: 12 Räder, glühen ab etwa 500 °C ---------- */
const BRK = []; { const g = new T.RingGeometry(0.16, 0.42, 28); for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) for (const e of [-1, 1]) for (const f of [-1, 1]) { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide })); m.position.set(-k * 1.465, 0.66, sd * 5.41 + e * 0.70 + f * 0.275); m.renderOrder = 9; body.add(m); BRK.push(m); } }
function brakes(Tb, gear) { const u = smooth(Tb, 330, 620); for (const m of BRK) { m.visible = gear > 0.9 && u > 0.01; m.material.opacity = u * 0.95; m.material.color.setRGB(1, 0.16 + 0.5 * u * u, 0.03 + 0.12 * u * u); } }

/* ---------- Reifenrauch beim Aufsetzen, Reifenspuren ---------- */
const softSpr = new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.4, 'rgba(255,255,255,0.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })());
const SMK = [...Array(28)].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: softSpr, color: 0xe9ebee, transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; s.renderOrder = 26; scene.add(s); return s; });
const MARK = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x0a0a0c, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -60 })), MARK2 = MARK.clone(); for (const m of [MARK, MARK2]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 7; m.visible = false; scene.add(m); }
function touch(L, t0, t) {   // L: Landung aus JM.land, t0: Beginn der Landung auf der Zeitleiste
  let k = 0; const td = L && L.td, a = td ? t - t0 - td.t : -1;
  if (td && a >= 0 && a < 3.4) for (const sd of [-1, 1]) for (let i = 0; i < 14; i++) { const s = SMK[k++], u = i / 14, q = a - u * 0.22; if (q < 0) { s.visible = false; continue; } s.visible = true; s.position.set(td.x + td.kt * KT * (u * 0.22) + 9 * (1 - Math.exp(-q * 2)), 0.6 + q * 1.4, sd * 5.4 + ((i % 3) - 1) * (0.7 + q)); s.scale.setScalar(2.2 + q * 6); s.material.opacity = clamp(td.fpm / 380, 0.45, 1) * 0.8 * Math.max(0, 1 - q / 3.1); }
  for (; k < SMK.length; k++) SMK[k].visible = false;
  [MARK, MARK2].forEach((m, i) => { m.visible = !!td && a > 0; if (!m.visible) return; const l = Math.min(90, Math.max(1, craft.position.x - td.x)); m.scale.set(l, 1.9, 1); m.position.set(td.x + l / 2, 0.05, (i ? 1 : -1) * 5.41); });
}
const flatM = (c, a) => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide, toneMapped: false });
