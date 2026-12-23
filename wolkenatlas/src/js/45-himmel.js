// Der Himmel zu jeder Gattung und Art: Bauart, Höhe, Dichte und Form der Volumen; dazu alle zehn auf Kacheln (Reiter Levels) und der Steigflug.
const CBC = [-2000, -27000];                                                                              // Lage des Cb: im Norden, damit man ihn vom Standort aus ganz sieht
function cfg(g, sp, lat, tile) {
  const [y0, y1] = CA.levels(g, sp, lat), h = y1 - y0, B = (a, b, o) => Object.assign({ g, y: y0, h, box: [a, b], tile }, o);
  if (g === 'cu') { const A = { hum: 70, med: 130, con: 260 }[sp], top = { hum: 700, med: 1700, con: 5400 }[sp]; return B(y0 - 80, y0 + top, { kind: 'heap', map: cuMap(sp), ext: 0.03, p1: [26000, 1, A, { hum: 28, med: 34, con: 48 }[sp]], ls: { hum: 26, med: 38, con: 70 }[sp], c: sp === 'con' ? [1500, -2500] : [0, 0], h: { hum: 420, med: 1300, con: 4400 }[sp] }); }
  if (g === 'cb') { const f = h / 10300, cal = sp === 'cal'; return B(CA.GND, y1 + 900 * f, { kind: 'cb', map: cbMap(), ext: 0.022, p1: [28000, cal ? 7300 / 9700 : f, 420, 90], p2: [cal ? 0 : 1, sp === 'mam' ? 1 : 0, 0.0004, h + 100], ls: 130, half: 19000, c: CBC, y: y0, h }); }
  if (g === 'ac' && sp === 'len') return B(y0 - 700, y0 + 1300, { kind: 'lens', ext: 0.016, p1: [0, 0, 0, 110], ls: 45, c: [0, 16000], h: 1200 });
  if (g === 'ac') { const cas = sp === 'cas'; return B(y0 - 60, y0 + h * 0.42 + h * 0.5 * (cas ? 7 : 1.4), { kind: 'cell', ext: 0.02, p1: [cas ? 420 : 300, cas ? 0.52 : 0.38, cas ? 3.0 : 3.4, 45], p2: [cas ? 1 : 1.25, cas ? 1.1 : 0.62, cas ? 4.4 : 3.6, cas ? 1 : 0], p3: [cas ? 9000 : 15000, cas ? 80 : 74, 0.62], ls: 34 }); }
  if (g === 'cc') { const un = sp === 'und'; return B(y0 - 40, y1 + 50, { kind: 'cell', ext: 0.0042, p1: [un ? 135 : 120, 0.44, 3.2, 50], p2: [un ? 1.9 : 1, un ? 0.42 : 1, 5.0, 0], p3: [un ? 12000 : 9000, 26, 0.25], ls: 26 }); }
  if (g === 'sc') { const un = sp === 'und', op = sp === 'opa'; return B(y0 - 110, y1 + 150, { kind: 'cell', ext: 0.024, p1: [un ? 760 : 700, op ? 0.18 : 0.36, op ? 2.0 : 2.8, 60], p2: [un ? 1.5 : 1, un ? 0.36 : 0.9, op ? 1.2 : 2.4, 0], p3: [14000, 95, 0.9], ls: 44 }); }
  if (g === 'st') { const fr = sp === 'fra'; return B(y0 - 120, y1 + 20, { kind: 'layer', ext: fr ? 0.02 : 0.021, p1: [0.65, 0.35, fr ? 1.1 : 0.85, fr ? 0.62 : 1], p2: [fr ? 0 : 0.00012, 0, 1, 1], p3: [0, fr ? 0 : 0.25, fr ? 900 : 1300], path: 3500 }); }
  if (g === 'ns') return B(CA.GND, y1, { kind: 'layer', ext: 0.0125, p1: [0.45, 0.45, 0.10, 1], p2: [0.00026, sp === 'pan' ? 1.5 : 0.35, 0.8, 1], p3: [0, 0, 2600], path: 9000 });
  if (g === 'as') return B(y0 - 60, y1, { kind: 'layer', ext: sp === 'tra' ? 0.0021 : 0.0085, p1: [0.35, sp === 'tra' ? 0.5 : 0.65, 0.10, 1], p2: [0, 0, 0.32, 1.1], p3: [0, sp === 'tra' ? 1 : 0.2, 3400], path: 14000 });
  if (g === 'cs') return B(y0, y1, { kind: 'layer', ext: 0.00042, p1: [sp === 'fib' ? 0.95 : 0.3, 0.35, 0.2, 1], p2: [0, 0, sp === 'fib' ? 0.16 : 0.5, sp === 'fib' ? 2.4 : 1], p3: [1.3, 0.2, 5200] });
  return B(y0, y1, { kind: 'ci', ext: { fib: 0.0010, unc: 0.0017, spi: 0.0030 }[sp], p1: [{ fib: 2200, unc: 7600, spi: 2600 }[sp], { fib: 0.46, unc: 0.40, spi: 0.55 }[sp], sp === 'unc' ? 1 : 0, sp === 'spi' ? 1.5 : 0.85], p2: [{ fib: 260, unc: 260, spi: 620 }[sp], sp === 'unc' ? 3.4 : 2.2, { fib: 30000, unc: 9000, spi: 9000 }[sp], { fib: 900, unc: 1300, spi: 3000 }[sp]] });
}
// Kacheln im Reiter Levels: [Mitte x, z, Halbachsen] in m; hinten stehen die hohen Wolken frei über den tiefen
const TILE = { st: [-15700, 4500, 3100, 3100], sc: [-8900, 4000, 3100, 3100], cu: [-2100, 4000, 3300, 3600], ns: [5600, 1500, 3500, 3700], cb: [17500, -8000, 11500, 7000], ac: [-12600, -1500, 3500, 3700], as: [-4300, -1500, 3600, 3700], cs: [-15600, -5500, 4000, 4000], cc: [-7300, -5000, 3300, 3600], ci: [1000, -5000, 4300, 4200] };
const LSP = { st: 'neb', sc: 'str', cu: 'med', ns: 'pra', cb: 'cap', ac: 'str', as: 'opa', cs: 'fib', cc: 'str', ci: 'fib' };
const SKY = {};                                                                                          // Schlüssel → Wolken, einmal gebaut
function skyKey() { return S.mode === 'levels' ? 'levels.' + S.lat : S.mode === 'fly' && S.tour ? 'tour' : S.g + '.' + S.sp; }
function buildSky(k) {
  if (SKY[k]) return SKY[k]; let L;
  if (k.startsWith('levels')) { const lat = k.slice(7); if (!SKY.lv) SKY.lv = CA.ORDER.map(g => { const o = cfg(g, LSP[g], 'temp', TILE[g]); if (g === 'cb') { o.tile = null; o.c = [TILE.cb[0] - 0, TILE.cb[1]]; } return volume(o); });
    SKY.lv.forEach(v => { const o = cfg(v.o.g, LSP[v.o.g], lat); v.U.uY.value = o.y; v.U.uH.value = o.h; v.U.uB.value.x = o.box[0]; v.U.uB.value.y = o.box[1]; v.o.box = o.box; if (v.o.g === 'cb') { v.U.uP1.value.y = o.p1[1]; v.U.uP2.value.w = o.p2[3]; } if (v.o.g === 'ci' || v.o.g === 'cs') v.U.uExt.value = o.ext * (v.o.g === 'ci' ? 2.4 : 3.4); if (v.o.g === 'cc') v.U.uExt.value = o.ext * 2; }); return SKY.lv; }
  if (k === 'tour') L = [volume(cfg('sc', 'str')), volume(cfg('ac', 'str')), volume(cfg('cs', 'fib'))]; else { const [g, sp] = k.split('.'); L = [volume(cfg(g, sp))]; }
  return SKY[k] = L;
}
let skyOn = '', shLow = -1, shFlow = 0; const DR = { x: 0 };
function setSun() {   // Lage der Sonne: am Tag 41° hoch im Süden, am Abend 9° hoch im Südwesten
  if (S.low) SUN.set(-0.86, 0.16, 0.46).normalize(); else SUN.set(0.42, 0.66, 0.62).normalize(); setDay(1, S.low); terrU.uLow.value = S.low; keyL.position.copy(SUN).multiplyScalar(1000);
}
const DICHT = { ns: 0.55, st: 0.62, as: 0.72, sc: 0.8, cb: 0.95 };                                        // Himmelslicht unter der Wolkendecke
function setSky() {
  const k = skyKey(); if (k !== skyOn) { const L = buildSky(k); VOLS.forEach(v => { v.m.visible = L.includes(v); }); skyOn = k; shLow = -1; }
  if (shLow !== S.low) { shLow = S.low; setSun(); shade(); }
}
function shade() { shFlow = DR.x; const c = S.mode === 'levels' ? [6000, 0] : S.g === 'cb' && !(S.tour && S.mode === 'fly') ? CBC : [0, 0]; shC.x = c[0]; shC.y = c[1]; bakeShadow(); terrU.uSh.value.set(-c[0], -c[1], 1 / SHW, ({ ns: 0, st: S.sp === 'fra' ? 0.7 : 0.05, as: S.sp === 'tra' ? 0.35 : 0, sc: 0.4, cu: 0.8, cb: 1, ac: 0.6, cs: 0.8 })[S.mode === 'levels' ? 'cb' : S.tour && S.mode === 'fly' ? 'sc' : S.g] || 0.9); }
// Himmel und Bodenlicht unter der Kamera: unter dicken Schichten fehlt das Blau
function under() { if (S.mode === 'levels') return 1; const g = S.mode === 'fly' && S.tour ? 'sc' : S.g, d = DICHT[g]; if (!d || S.g === 'st' && S.sp === 'fra') return 1; const y = VOLS.find(v => v.m.visible); return y ? lerp(d, 1, smooth(camera.position.y, y.o.box[0] + (y.o.box[1] - y.o.box[0]) * 0.4, y.o.box[1])) : 1; }

/* ---------- Standort am Boden ---------- */
const EYE = V(0, groundY(0, 0) + 14, 0);
