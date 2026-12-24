// Der Himmel zu jeder Erscheinung: Wolke, Auge des Betrachters, Sonne und Anteil der Teilchen.
const EYE = V(0, groundY(0, 0) + 14, 0);
const B = (g, y0, y1, o) => Object.assign({ g, y: y0, h: y1 - y0, box: [y0 - 80, y1 + 60] }, o);
const WOLKE = {
  cs: () => B('cs', 7700, 9000, { kind: 'layer', ext: 0.00036, p1: [0.35, 0.35, 0.2, 1], p2: [0, 0, 0.4, 1], p3: [1, 0, 5200], path: 16000 }),
  ac: () => B('ac', 3900, 4300, { kind: 'layer', ext: 0.0022, p1: [0.45, 0.55, 0.3, 1], p2: [0, 0, 1, 1], p3: [0, 0, 1500], path: 12000 }),
  shower: () => B('ns', 1400, 3600, { kind: 'layer', ext: 0.0125, p1: [0.45, 0.5, 0.18, 1], p2: [0.00034, 0.5, 0.8, 1], p3: [0, 0, 2600], path: 9000, tile: [0, -8200, 16000, 7600], box: [HA.GND - 40, 3700] }),
  fog: () => B('fg', HA.GND - 60, HA.GND + 78, { kind: 'layer', ext: 0.0062, p1: [0.3, 0.25, 0.5, 1], p2: [0, 0, 1, 1], p3: [0, 0, 300], path: 4000, box: [HA.GND - 90, HA.GND + 80] }),
  deck: () => B('sc', 1400, 2050, { kind: 'cell', ext: 0.024, p1: [820, 0.09, 1.9, 60], p2: [1, 0.9, 1.0, 0], p3: [14000, 80, 0.9], ls: 44, box: [1290, 2200] }),
  cold: () => B('sc', 2750, 3400, { kind: 'cell', ext: 0.024, p1: [820, 0.09, 1.9, 60], p2: [1, 0.9, 1.0, 0], p3: [14000, 80, 0.9], ls: 44, box: [2640, 3550] }),
  ice: () => B('cs', 7600, 9000, { kind: 'layer', ext: 0.0021, p1: [0.6, 0.45, 0.25, 1], p2: [0, 0, 0.5, 1], p3: [1, 0, 4200], path: 16000 }),
};
const TOP = { deck: 2030, cold: 3380, ice: 8960 };
// w: Anteile (Tropfen, Eis regellos, Eis ausgerichtet), gain, att: Dämpfung mit der Dicke, wob: Schaukeln der Kristalle (Grad), col: Anteil Säulen
const BILD = {
  halo: { sky: 'cs', w: [0, 1, 0], gain: 0.065, att: 0.4 }, dogs: { sky: 'cs', w: [0, 1, 0.45], gain: 0.05, att: 0.4, wob: 1.2, col: 0 }, cza: { sky: 'cs', w: [0, 0.3, 0.9], gain: 0.08, att: 0.4, wob: 0.8, col: 0 }, pillar: { sky: 'cs', w: [0, 0, 1], gain: 0.25, att: 0.4, wob: 3, h: 0.015, col: 0 }, subsun: { sky: 'ice', w: [0, 0.1, 1], gain: 0.012, att: 0.02, wob: 0.8, h: 0.05, col: 0, dim: 0.86 },
  corona: { sky: 'ac', w: [1, 0, 0], gain: 0.012, att: 0.45 }, rainbow: { sky: 'shower', w: [1, 0, 0], gain: 1.1, att: 0.25 }, fogbow: { sky: 'fog', w: [1, 0, 0], gain: 0.6, att: 0.35 }, glory: { sky: 'deck', w: [1, 0, 0], gain: 0.6, att: 0.02, dim: 0.88 },
};
const air = () => S.mode === 'fly' || HA.P[S.p].from === 'air' || S.view === 'air' || S.p === 'fogbow' && S.view === 'geo';
function skyKey() { if (S.mode === 'fly') return { warm: 'deck', cold: 'cold', ice: 'ice' }[S.cld]; return S.p === 'fogbow' && air() ? 'deck' : BILD[S.p].sky; }
const flyP = () => S.cld === 'ice' ? 'subsun' : 'glory';
const SKY = {}, eye = V(0, 0, 0), COCK = V(18, 1.2, 0), PX3 = V(0, 0, 0);      // COCK: Platz im Cockpit, von der Mitte des Flugzeugs aus; PX3: Mitte des Flugzeugs
// Lage des Auges: am Boden bei Zürich, im Flugzeug über der Wolke oder (Regenbogen) am Rand des Schauers
function setEye() { if (S.mode === 'fly') { eye.copy(PX3).add(COCK); } else if (S.view === 'air' && S.p === 'rainbow') eye.set(0, 1230, -1150); else if (air()) eye.set(0, TOP[skyKey()] + S.h, 0); else eye.copy(EYE); OPT.uEye.value.copy(eye); if (S.mode !== 'fly') PX3.copy(eye).sub(COCK); acU.uAc.value.copy(PX3); return eye; }
let skyOn = '', sunK = '';
function setSun() {
  const up = air() && !(S.p === 'rainbow' && S.mode !== 'fly'), sub = (S.mode === 'fly' ? flyP() : S.p) === 'subsun', az = S.mode !== 'fly' && S.p === 'rainbow' ? [0.18, 0.98] : S.p === 'pillar' && S.mode === 'sky' ? [-0.75, 0.66] : up ? (sub ? [0.8, 0.6] : [-0.66, 0.75]) : [0.55, 0.83], k = S.el.toFixed(1) + az; if (k === sunK) return false; sunK = k;
  const e = S.el * DEG, L = Math.hypot(...az); SUN.set(az[0] / L * Math.cos(e), Math.sin(e), az[1] / L * Math.cos(e)); const low = 1 - smooth(S.el, 3, 16); setDay(1, low); terrU.uLow.value = low; keyL.position.copy(SUN).multiplyScalar(1000); return true;
}
function setSky() {
  const k = skyKey(); let neu = setSun(); if (k !== skyOn) { if (!SKY[k]) SKY[k] = volume(WOLKE[k]()); VOLS.forEach(v => { v.m.visible = v === SKY[k]; }); skyOn = k; neu = true; } if (neu) shade();
  const p = S.mode === 'fly' ? flyP() : S.p, b = BILD[p], thin = SKY[k].o; OPT.uW.value.set(...b.w, air() && p === 'fogbow' ? 0.4 : b.gain); OPT.uOp.value.set(S.view === 'geo' || S.mode === 'fly' && S.view === 'chase' ? 1 : 0, air() ? 0.02 : b.att, k === 'shower' ? thin.tile[1] + thin.tile[3] : 0, k === 'shower' ? thin.y : 0);
  if (b.w[0]) setDrop(S.r); if (b.w[2]) setCrystals(S.el, b.wob, b.col, b.h); OPT.uDim.value = b.dim || (air() && p === 'fogbow' ? 0.8 : 1); setEye();
  const pl = S.mode === 'fly' || air() && (S.view !== 'air' || S.p === 'fogbow'); acU.uAn.value = pl ? 1 : 0; if (pl && acU.k !== sunK) { bakePlane(); acU.k = sunK; }
}
const FEST = { shower: 0.55, fog: 0.6, deck: 0.45, cold: 0.45, ice: 0.7, cs: 0.85, ac: 0.65 };
function shade() { shC.set(0, 0); bakeShadow(); terrU.uSh.value.set(0, 0, 1 / SHW, FEST[skyOn]); }
// Himmelslicht am Boden: unter dicken Schichten dunkler
const under = () => { const d = { shower: 0.9, fog: 0.8, deck: 0.7, cold: 0.7, ice: 0.85 }[skyOn] || 1, o = SKY[skyOn].o; return d === 1 || skyOn === 'shower' ? d : lerp(d, 1, smooth(camera.position.y, o.y, o.y + o.h)); };
