// Rechnungen ohne Bild: Flughäfen, Flugpläne der Geschäftsmodelle (Drehkreuz mit Wellen, Punkt-zu-Punkt, Ferienflug, Zubringer,
// Fracht-Drehkreuz in der Nacht, Allianz), Kennzahlen daraus, Netzrechnung n(n−1)/2, Bodenabfertigung und die Freiheiten der Luft.
// Zeiten in Minuten ab Mitternacht (Ortszeit, für alle gleich), Entfernungen in km. Am Ende module.exports für node (pruefen.js).

/* ---------- Flughäfen: Breite, Länge, Name ---------- */
const AP = {
  ZRH: [47.46, 8.55, 'Zurich'], LHR: [51.47, -0.45, 'London Heathrow'], CDG: [49.01, 2.55, 'Paris CDG'], AMS: [52.31, 4.76, 'Amsterdam'],
  BRU: [50.90, 4.48, 'Brussels'], HAM: [53.63, 9.99, 'Hamburg'], BER: [52.37, 13.50, 'Berlin'], CPH: [55.62, 12.65, 'Copenhagen'],
  ARN: [59.65, 17.92, 'Stockholm'], OSL: [60.19, 11.10, 'Oslo'], WAW: [52.17, 20.97, 'Warsaw'], PRG: [50.10, 14.26, 'Prague'],
  VIE: [48.11, 16.57, 'Vienna'], BUD: [47.44, 19.26, 'Budapest'], ATH: [37.94, 23.94, 'Athens'], FCO: [41.80, 12.25, 'Rome'],
  BCN: [41.30, 2.08, 'Barcelona'], MAD: [40.47, -3.56, 'Madrid'], LIS: [38.77, -9.13, 'Lisbon'], DUB: [53.42, -6.27, 'Dublin'],
  MAN: [53.35, -2.27, 'Manchester'], NCE: [43.66, 7.21, 'Nice'], OPO: [41.24, -8.68, 'Porto'], FRA: [50.03, 8.56, 'Frankfurt'],
  MUC: [48.35, 11.79, 'Munich'], IST: [41.26, 28.74, 'Istanbul'], HEL: [60.32, 24.96, 'Helsinki'], EDI: [55.95, -3.37, 'Edinburgh'],
  // Punkt-zu-Punkt: Nebenflughäfen und Ferienziele
  STN: [51.89, 0.24, 'London Stansted'], BGY: [45.67, 9.70, 'Milan Bergamo'], CRL: [50.46, 4.45, 'Brussels Charleroi'],
  GRO: [41.90, 2.76, 'Girona'], AGP: [36.67, -4.50, 'Malaga'], ALC: [38.28, -0.56, 'Alicante'], PMI: [39.55, 2.73, 'Palma'],
  FAO: [37.01, -7.97, 'Faro'], KRK: [50.08, 19.78, 'Krakow'], SOF: [42.70, 23.41, 'Sofia'], CIA: [41.80, 12.59, 'Rome Ciampino'],
  BRI: [41.14, 16.76, 'Bari'], VLC: [39.49, -0.48, 'Valencia'], SVQ: [37.42, -5.90, 'Seville'], CTA: [37.47, 15.07, 'Catania'],
  WMI: [52.45, 20.65, 'Warsaw Modlin'], TFS: [28.04, -16.57, 'Tenerife South'], LPA: [27.93, -15.39, 'Gran Canaria'],
  HER: [35.34, 25.18, 'Heraklion'], AYT: [36.90, 30.80, 'Antalya'], DLM: [36.71, 28.79, 'Dalaman'], CFU: [39.60, 19.91, 'Corfu'],
  RHO: [36.41, 28.09, 'Rhodes'], DUS: [51.29, 6.77, 'Düsseldorf'], LGW: [51.15, -0.19, 'London Gatwick'],
  // Zubringer zum Drehkreuz und Fracht
  LUG: [46.00, 8.91, 'Lugano'], FDH: [47.67, 9.51, 'Friedrichshafen'], SXB: [48.54, 7.63, 'Strasbourg'], GVA: [46.24, 6.11, 'Geneva'],
  INN: [47.26, 11.34, 'Innsbruck'], FLR: [43.81, 11.20, 'Florence'], LYS: [45.73, 5.08, 'Lyon'], TRN: [45.20, 7.65, 'Turin'],
  DRS: [51.13, 13.77, 'Dresden'], GOA: [44.41, 8.84, 'Genoa'], LEJ: [51.42, 12.24, 'Leipzig'], EMA: [52.83, -1.33, 'East Midlands'],
  MXP: [45.63, 8.72, 'Milan Malpensa'], BLL: [55.74, 9.15, 'Billund'], VCE: [45.51, 12.35, 'Venice'],
  // Langstrecke, ausserhalb der Karte
  JFK: [40.64, -73.78, 'New York'], BOS: [42.36, -71.01, 'Boston'], ORD: [41.98, -87.90, 'Chicago'], SIN: [1.36, 103.99, 'Singapore'],
  BKK: [13.69, 100.75, 'Bangkok'], DXB: [25.25, 55.36, 'Dubai'], GRU: [-23.43, -46.47, 'São Paulo'], JNB: [-26.14, 28.25, 'Johannesburg'],
};
const RAD = Math.PI / 180, R_KM = 6371;
function distKm(a, b) {
  const A = AP[a] || a, B = AP[b] || b, p1 = A[0] * RAD, p2 = B[0] * RAD, dl = (B[1] - A[1]) * RAD;
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}
// Blockzeit (min): Rollen und Steig-/Sinkzuschlag plus Reise; Düsen 810 km/h, Turboprops 560 km/h, Langstrecke 880 km/h
const TYPES = {
  jet: { n: 'A321neo', v: 810, add: 24, seats: 200 },
  lcc: { n: 'A321neo', v: 810, add: 22, seats: 239 },
  lei: { n: 'A321neo', v: 820, add: 24, seats: 220 },
  wide: { n: 'Boeing 777', v: 880, add: 30, seats: 340 },
  prop: { n: 'Dash 8-400', v: 560, add: 18, seats: 76 },
  frt: { n: 'Freighter', v: 800, add: 22, seats: 0 },
};
function blockMin(a, b, type) { const t = TYPES[type] || TYPES.jet; return Math.round(t.add + distKm(a, b) / t.v * 60); }

/* ---------- Geschäftsmodelle ---------- */
// Farben je Fluggesellschaft im Bild
const MODELS = {
  fsc: { n: 'Full-service network carrier', s: 'Hub & spoke', c: '#2f7de1', hub: 'ZRH' },
  lcc: { n: 'Low-cost carrier', s: 'Point to point', c: '#f2a516' },
  lei: { n: 'Leisure & charter', s: 'Sun routes, seasonal', c: '#16b8a6' },
  reg: { n: 'Regional airline', s: 'Feeder to the hub', c: '#8b5cf6', hub: 'ZRH' },
  frt: { n: 'Cargo integrator', s: 'Night hub', c: '#e0364b', hub: 'LEJ' },
  ally: { n: 'Alliance', s: 'Three hubs, one network', c: '#2f7de1' },
};
const MODEL_ORDER = ['fsc', 'lcc', 'lei', 'reg', 'frt', 'ally'];

// Wellen (Banks) des Drehkreuzes: Mitte der Welle; Ankünfte bis 5 min davor, Abflüge ab der Mindestumsteigezeit danach
const MCT = 40;
function bankTimes(hub) { return hub === 'LEJ' ? [] : [7 * 60, 9 * 60 + 45, 12 * 60 + 30, 15 * 60 + 15, 18 * 60, 20 * 60 + 45]; }
let rs = 7; const rng = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const jit = (a, b) => a + Math.round(rng() * (b - a));

// Ein Flugzeug: { id, type, air (Gesellschaft), col, base, legs: [{ a, b, dep, arr }] }
function hubFleet(hub, spokes, type, air, col, o) {
  o = o || {}; const B = bankTimes(hub), turn = o.turn || 35, out = [];
  spokes.forEach((s, i) => {
    const d = blockMin(hub, s, type), legs = [];
    // Zwei Takte: gerade Flugzeuge bedienen die Wellen 1, 3, 5 …, ungerade die Wellen 2, 4, 6 … So hat jede Welle
    // Ankünfte und danach Abflüge. Jedes Flugzeug übernachtet draussen und kommt am Morgen zu seiner ersten Welle.
    let k = i % 2; if (k >= B.length) return;
    const arr0 = B[k] - 6 - jit(0, 30); legs.push({ a: s, b: hub, dep: arr0 - d, arr: arr0 });
    while (k < B.length) {
      const dep = B[k] + MCT + jit(0, 30), arr = dep + d; legs.push({ a: hub, b: s, dep, arr });
      const back0 = arr + turn + d;
      let m = k + 1; while (m < B.length && B[m] - 6 - 32 < back0) m++;
      if (m >= B.length) break;                       // keine Welle mehr erreichbar: Nacht draussen
      const harr = B[m] - 6 - jit(0, 32); legs.push({ a: s, b: hub, dep: harr - d, arr: harr });
      k = m;
    }
    out.push({ id: air + i, type, air, col, base: s, legs });
  });
  return out;
}
function longHaul(hub, dests, col) {
  const B = bankTimes(hub);
  return dests.map((s, i) => {
    const d = blockMin(hub, s, 'wide'), arr0 = B[0] - 10 - i * 6, dep1 = B[i % 2 ? 3 : 1] + MCT + 5 + i * 4;
    return { id: 'LH' + i, type: 'wide', air: 'fsc', col, base: hub, legs: [{ a: s, b: hub, dep: arr0 - d, arr: arr0 }, { a: hub, b: s, dep: dep1, arr: dep1 + d }] };
  });
}
// Punkt-zu-Punkt: jedes Flugzeug pendelt ab seiner Basis zu immer neuen Zielen, 25 min am Boden, von 06:00 bis etwa 23:30
function p2pFleet(bases, type, air, col, turn) {
  const out = []; let n = 0;
  bases.forEach(([base, dests, nAc]) => {
    for (let j = 0; j < nAc; j++) {
      const legs = []; let t = 6 * 60 + j * 8, q = j * 2;
      for (;;) {
        const s = dests[q % dests.length]; q += nAc > 1 ? 1 : 1; const d = blockMin(base, s, type);
        if (t + 2 * d + turn > 23 * 60 + 45) break;
        legs.push({ a: base, b: s, dep: t, arr: t + d }); legs.push({ a: s, b: base, dep: t + d + turn, arr: t + 2 * d + turn });
        t += 2 * d + 2 * turn;
      }
      out.push({ id: air + n++, type, air, col, base, legs });
    }
  });
  return out;
}
// Ferienflug: früh los, lange Strecken in den Süden, zwei Umläufe, wenn es reicht
function leisureFleet(bases, col) {
  const out = []; let n = 0;
  bases.forEach(([base, dests]) => dests.forEach((pair, j) => {
    const legs = []; let t = 5 * 60 + 40 + j * 25 + n * 3;
    pair.forEach(s => { const d = blockMin(base, s, 'lei'); if (t + 2 * d + 50 > 24 * 60 + 30) return; legs.push({ a: base, b: s, dep: t, arr: t + d }); legs.push({ a: s, b: base, dep: t + d + 50, arr: t + 2 * d + 50 }); t += 2 * d + 100; });
    out.push({ id: 'lei' + n++, type: 'lei', air: 'lei', col, base, legs });
  }));
  return out;
}
// Fracht-Drehkreuz: Abflug 03:00–04:30 zu den Kunden, tagsüber draussen, Rückkehr 22:00–00:30, Sortieren in der Nacht
function cargoFleet(hub, spokes, col) {
  return spokes.map((s, i) => {
    const d = blockMin(hub, s, 'frt'), dep1 = 3 * 60 + 5 + (i % 6) * 15, arr2 = 22 * 60 + 40 + (i % 7) * 13;
    return { id: 'frt' + i, type: 'frt', air: 'frt', col, base: hub, legs: [{ a: hub, b: s, dep: dep1, arr: dep1 + d }, { a: s, b: hub, dep: arr2 - d, arr: arr2 }] };
  });
}

const SPOKES_FSC = ['LHR', 'CDG', 'AMS', 'BRU', 'HAM', 'BER', 'CPH', 'ARN', 'OSL', 'WAW', 'PRG', 'VIE', 'BUD', 'ATH', 'FCO', 'BCN', 'MAD', 'LIS', 'DUB', 'MAN', 'NCE', 'OPO', 'EDI', 'HEL'];
const LH_FSC = ['JFK', 'BOS', 'ORD', 'SIN', 'BKK', 'DXB', 'GRU', 'JNB'];
const P2P = [
  ['STN', ['GRO', 'AGP', 'PMI', 'FAO', 'KRK', 'CIA', 'BRI', 'VLC', 'DUB', 'SOF', 'CTA', 'SVQ'], 4],
  ['BGY', ['STN', 'CRL', 'VLC', 'AGP', 'KRK', 'BRI', 'CTA', 'SOF', 'ATH', 'OPO', 'WMI', 'SVQ'], 4],
  ['CRL', ['GRO', 'ALC', 'PMI', 'FAO', 'CIA', 'WMI', 'SOF', 'BGY', 'OPO', 'TFS', 'KRK', 'EDI'], 4],
];
const LEI = [
  ['HAM', [['PMI', 'HER'], ['AYT'], ['TFS']]], ['DUS', [['PMI', 'PMI'], ['AYT'], ['LPA']]], ['MAN', [['FAO', 'PMI'], ['DLM'], ['TFS']]],
  ['LGW', [['CFU', 'FAO'], ['RHO']]], ['ZRH', [['PMI', 'HER'], ['AYT']]], ['BRU', [['AGP', 'PMI'], ['HER']]],
];
const REG = ['LUG', 'FDH', 'SXB', 'GVA', 'INN', 'FLR', 'LYS', 'TRN', 'DRS', 'GOA', 'VCE', 'PRG'];
const CARGO = ['CDG', 'BRU', 'MAD', 'MXP', 'EMA', 'CPH', 'VIE', 'WAW', 'BCN', 'ATH', 'STN', 'BLL', 'BUD', 'LYS', 'OSL', 'ARN', 'FCO', 'IST', 'HEL', 'DUB'];
const ALLY = [
  { hub: 'ZRH', c: '#2f7de1', sp: ['LHR', 'CDG', 'BCN', 'ATH', 'HAM', 'LIS', 'WAW'], lh: ['JFK', 'SIN'] },
  { hub: 'FRA', c: '#d6246e', sp: ['MAN', 'ARN', 'MAD', 'FCO', 'BUD', 'OSL', 'DUB', 'ZRH'], lh: ['ORD', 'BKK'] },
  { hub: 'VIE', c: '#16a34a', sp: ['IST', 'PRG', 'CPH', 'BER', 'SOF', 'NCE', 'HEL', 'ZRH', 'FRA'], lh: ['DXB'] },
];

// Flotte eines Modells (immer gleich gewürfelt)
function fleetOf(m) {
  rs = 7 + MODEL_ORDER.indexOf(m) * 101;
  const c = MODELS[m].c;
  if (m === 'fsc') return hubFleet('ZRH', SPOKES_FSC, 'jet', 'fsc', c).concat(longHaul('ZRH', LH_FSC, '#1d4fa8'));
  if (m === 'lcc') return p2pFleet(P2P, 'lcc', 'lcc', c, 25);
  if (m === 'lei') return leisureFleet(LEI, c);
  if (m === 'reg') return hubFleet('ZRH', REG, 'prop', 'reg', c, { turn: 25 }).concat(hubFleet('ZRH', ['LHR', 'CDG', 'AMS', 'VIE', 'BER', 'FCO', 'BCN', 'HAM'], 'jet', 'fsc', '#2f7de1'));
  if (m === 'frt') return cargoFleet('LEJ', CARGO, c);
  if (m === 'ally') { let all = []; ALLY.forEach(a => { all = all.concat(hubFleet(a.hub, a.sp, 'jet', a.hub, a.c), longHaul(a.hub, a.lh, a.c).map(f => Object.assign(f, { id: a.hub + f.id, air: a.hub }))); }); return all; }
  return [];
}
// Flughäfen, Strecken und Drehkreuze eines Modells
function networkOf(m) {
  const F = fleetOf(m), aps = new Set(), routes = new Map();
  F.forEach(f => f.legs.forEach(l => { aps.add(l.a); aps.add(l.b); const k = [l.a, l.b].sort().join('-'); if (!routes.has(k)) routes.set(k, { a: l.a, b: l.b, col: f.col, type: f.type, n: 0 }); routes.get(k).n++; }));
  const hubs = m === 'ally' ? ALLY.map(a => a.hub) : MODELS[m].hub ? [MODELS[m].hub] : m === 'lcc' ? P2P.map(b => b[0]) : m === 'lei' ? LEI.map(b => b[0]) : [];
  return { F, aps: [...aps], routes: [...routes.values()], hubs };
}
// Kennzahlen: Blockstunden je Flugzeug und Tag, Flüge, Bewegungen am Drehkreuz je Stunde, Zeit am Boden
function statsOf(m) {
  const N = networkOf(m), F = N.F.filter(f => f.type !== 'wide' && (m !== 'reg' || f.type === 'prop'));
  const blk = F.map(f => f.legs.reduce((s, l) => s + Math.max(0, Math.min(l.arr, 1440) - Math.max(l.dep, 0)), 0) / 60);
  const legs = F.reduce((s, f) => s + f.legs.length, 0);
  const avgBlk = blk.reduce((a, b) => a + b, 0) / F.length, avgLeg = F.reduce((s, f) => s + f.legs.reduce((q, l) => q + (l.arr - l.dep), 0), 0) / legs;
  const hub = N.hubs[0], mov = new Array(24).fill(0);
  N.F.forEach(f => f.legs.forEach(l => { if (l.a === hub && l.dep >= 0 && l.dep < 1440) mov[Math.floor(l.dep / 60)]++; if (l.b === hub && l.arr >= 0 && l.arr < 1440) mov[Math.floor(l.arr / 60)]++; }));
  const air = new Array(24).fill(0).map((_, h) => F.filter(f => stateAt(f, h * 60 + 30).air).length);
  return { air, n: F.length, blk: avgBlk, legs: legs / F.length, leg: avgLeg, mov, hub, aps: N.aps.length, routes: N.routes.length };
}
// Wo ist Flugzeug f zur Zeit t? { air: true, leg, u } oder { air: false, at }
function stateAt(f, t) {
  let at = f.legs.length ? f.legs[0].a : f.base;
  for (const l of f.legs) {
    if (t < l.dep) return { air: false, at, next: l };
    if (t < l.arr) return { air: true, leg: l, u: (t - l.dep) / (l.arr - l.dep) };
    at = l.b;
  }
  return { air: false, at };
}

// Kürzester Weg zwischen zwei Flughäfen über die Strecken des Netzes (höchstens drei Flüge): Liste der Flughäfen
function pathOf(N, a, b) {
  const nb = {}; N.routes.forEach(r => { (nb[r.a] = nb[r.a] || []).push(r.b); (nb[r.b] = nb[r.b] || []).push(r.a); });
  const prev = { [a]: null }, q = [a];
  while (q.length) { const x = q.shift(); if (x === b) break; for (const y of nb[x] || []) if (!(y in prev)) { prev[y] = x; q.push(y); } }
  if (!(b in prev)) return null; const P = []; for (let x = b; x !== null; x = prev[x]) P.unshift(x); return P.length <= 4 ? P : null;
}
// Welche Gesellschaft fliegt die Strecke a–b (Farbe)
function routeCol(N, a, b) { const r = N.routes.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a)); return r ? r.col : '#ffffff'; }

/* ---------- Netzrechnung ---------- */
// n Städte: jede mit jeder direkt n(n−1)/2 Strecken, über ein Drehkreuz (eine der Städte) n − 1 Strecken für dieselben Märkte
const netMath = n => ({ p2p: n * (n - 1) / 2, hub: n - 1, markets: n * (n - 1) / 2, direct: n - 1, viaHub: (n - 1) * (n - 2) / 2 });
// Märkte über eine Welle: a Ankünfte × b Abflüge ergeben a × b Umsteigeverbindungen (ohne Rückflug zum selben Ort)
const bankLinks = (a, b) => a * b - Math.min(a, b);

/* ---------- Bodenabfertigung (Turnaround) eines A321neo, Minuten ab Blockzeit ---------- */
// Aufgabe: [id, Name, Start, Ende, Farbe]; Geräte (Fahrzeuge) hängen an den Aufgaben, siehe 40-vorfeld.js
const TURN = {
  lcc: { n: 'Low-cost', T: 30, seats: 239, doors: 'Both doors, own stairs', tasks: [
    ['blk', 'On blocks, chocks, cones', 0, 1, '#5b6b80'],
    ['stairs', 'Stairs to doors 1L and 4L', 0.5, 2.5, '#5b6b80'],
    ['deb', 'Deboarding: front and rear', 2.5, 9, '#2f7de1'],
    ['unl', 'Unload bags', 2, 9, '#a47148'],
    ['tidy', 'Cabin crew tidies the cabin', 9, 13, '#16a34a'],
    ['fuel', 'Fuelling (passengers boarding)', 8, 19, '#e0a800'],
    ['load', 'Load bags', 11, 25, '#a47148'],
    ['brd', 'Boarding: front and rear', 13, 26, '#d6246e'],
    ['close', 'Doors closed, stairs away', 26, 28, '#5b6b80'],
    ['push', 'Pushback', 28, 30, '#7c3aed'],
  ] },
  fsc: { n: 'Full-service', T: 50, seats: 200, doors: 'Jet bridge at door 1L', tasks: [
    ['blk', 'On blocks, chocks, cones', 0, 1, '#5b6b80'],
    ['bridge', 'Jet bridge to door 1L', 0.5, 3, '#5b6b80'],
    ['deb', 'Deboarding through one door', 3, 14, '#2f7de1'],
    ['unl', 'Unload bags and transfer bags', 2, 14, '#a47148'],
    ['clean', 'Cleaning crew', 14, 26, '#16a34a'],
    ['cat', 'Catering at 1R and 4R', 10, 28, '#0e9aa7'],
    ['fuel', 'Fuelling (no passengers)', 12, 27, '#e0a800'],
    ['load', 'Load bags', 18, 42, '#a47148'],
    ['brd', 'Boarding through the bridge', 28, 45, '#d6246e'],
    ['close', 'Doors closed, bridge away', 45, 47, '#5b6b80'],
    ['push', 'Pushback', 47, 50, '#7c3aed'],
  ] },
};
// Kritischer Pfad: die Kette, die das Ende bestimmt (Abfertigung durch die Kabine)
const CRIT = { lcc: ['blk', 'stairs', 'deb', 'tidy', 'brd', 'close', 'push'], fsc: ['blk', 'bridge', 'deb', 'clean', 'brd', 'close', 'push'] };
function taskOf(m, id) { return TURN[m].tasks.find(x => x[0] === id); }
// Wie weit eine Aufgabe zur Zeit t ist: 0 vorher, 0..1 dabei, 1 danach
function prog(m, id, t) { const x = taskOf(m, id); if (!x) return 0; return Math.max(0, Math.min(1, (t - x[2]) / Math.max(0.01, x[3] - x[2]))); }
// Utilisation: wie viele Umläufe passen in einen Tag von 06:00 bis 23:00 mit 1 h 45 min Flug
function rotations(turnMin, blockMin, day) { day = day || 17 * 60; return Math.floor((day + turnMin) / (blockMin + turnMin)); }

/* ---------- Freiheiten der Luft ---------- */
// Staaten als Flecken auf der Karte (Mitte, Radius in Breitengraden); Rollen je Freiheit: home (Heimatstaat A), grant (der Staat,
// der das Recht gibt), other (weiterer Staat), over (nur überflogen)
const STATES = { CH: [46.8, 8.2, 1.3], FR: [46.6, 2.4, 3.0], ES: [40.2, -3.7, 3.2], PT: [39.6, -8.1, 1.4], AT: [47.6, 14.2, 1.5], IT: [42.6, 12.6, 2.6], UK: [53.0, -1.6, 2.4] };
// Abschnitt: [von, nach, Art] mit Art rev = befördert Verkehr nach dieser Freiheit, own = eigener Verkehr ab/zum Heimatstaat, tech = ohne Fluggäste ein/aus
const FREEDOMS = [
  { n: 1, t: 'Overfly', s: 'Fly across B without landing', st: { CH: 'home', FR: 'grant', ES: 'other' }, legs: [['ZRH', 'MAD', 'own']], stop: null, ag: 'Transit Agreement' },
  { n: 2, t: 'Technical stop', s: 'Land in B for fuel or repairs, no traffic', st: { CH: 'home', FR: 'grant', ES: 'other' }, legs: [['ZRH', 'LYS', 'tech'], ['LYS', 'MAD', 'tech']], stop: 'LYS', ag: 'Transit Agreement' },
  { n: 3, t: 'Home to B', s: 'Carry traffic from the home state to B', st: { CH: 'home', ES: 'grant' }, legs: [['ZRH', 'MAD', 'rev']], ag: 'Transport Agreement' },
  { n: 4, t: 'B to home', s: 'Carry traffic from B back to the home state', st: { CH: 'home', ES: 'grant' }, legs: [['MAD', 'ZRH', 'rev']], ag: 'Transport Agreement' },
  { n: 5, t: 'Beyond', s: 'Carry traffic between B and C on a flight from or to home', st: { CH: 'home', ES: 'grant', PT: 'other' }, legs: [['ZRH', 'MAD', 'own'], ['MAD', 'LIS', 'rev']], ag: 'Transport Agreement' },
  { n: 6, t: 'Via home', s: 'Carry traffic between B and C through the home state', st: { CH: 'home', ES: 'grant', AT: 'other' }, legs: [['MAD', 'ZRH', 'rev'], ['ZRH', 'VIE', 'rev']], ag: 'Not written in the agreements' },
  { n: 7, t: 'Outside home', s: 'Carry traffic between B and C, never touching home', st: { CH: 'home', ES: 'grant', PT: 'other' }, legs: [['MAD', 'LIS', 'rev']], ag: 'Bilateral only' },
  { n: 8, t: 'Consecutive cabotage', s: 'Domestic traffic in B on a flight from home', st: { CH: 'home', ES: 'grant' }, legs: [['ZRH', 'MAD', 'own'], ['MAD', 'BCN', 'rev']], ag: 'Chicago Art. 7' },
  { n: 9, t: 'Stand-alone cabotage', s: 'Domestic traffic inside B only', st: { CH: 'home', ES: 'grant' }, legs: [['BCN', 'MAD', 'rev']], ag: 'Chicago Art. 7' },
];

if (typeof module !== 'undefined' && module.exports) module.exports = { pathOf, routeCol, AP, distKm, blockMin, MODELS, MODEL_ORDER, fleetOf, networkOf, statsOf, stateAt, bankTimes, MCT, netMath, bankLinks, TURN, CRIT, prog, taskOf, rotations, FREEDOMS, STATES, TYPES };
