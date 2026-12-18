// Rechenkern des Winddreiecks (auch mit node prüfbar, siehe ../pruefen.js): Winddreieck vorwärts (Steuerkurs → Kurs über Grund)
// und rückwärts (gewünschter Kurs → Steuerkurs), Gegen- und Seitenwind, Uhrregel, grösste Abtrift, Wind aus dem Dreieck,
// 1-in-60-Regel, ein Flugschritt mit Wind und Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (geografisch Nord = −z), Höhen in ft.
// Alle Richtungen sind rechtweisend (true), wie Wind im METAR/TAF und Kurse auf der Karte. Missweisend nur für die Anzeige (VAR).
const NMK = 1.852, FTK = 0.0003048;
const VAR = 2;                                              // 2° Ost, etwa wie im Mittelland («east is least»)
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const D2R = Math.PI / 180;
const r3 = a => String(Math.round(w360(a)) % 360).padStart(3, '0');
// Richtung (rechtweisend) als Vektor in der Ebene (x, z)
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
function brgT(a, b) { return w360(Math.atan2(b.x - a.x, -(b.z - a.z)) / D2R); }
const groundKm = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const magOf = t => w360(t - VAR);
// Wind aus wd mit ws kt → Bewegung der Luft (kt) als Vektor (x, z): er weht nach wd + 180
function windVec(wd, ws) { const d = dirT(wd + 180); return { x: d.x * ws, z: d.z * ws }; }

/* ---------- Winddreieck ---------- */
// vorwärts: Steuerkurs und TAS plus Wind → Kurs über Grund (TR), Grundgeschwindigkeit (GS), Abtrift (drift = TR − HDG, + = nach rechts)
function fromHeading(hdg, tas, wd, ws) {
  const h = dirT(hdg), w = windVec(wd, ws || 0), vx = h.x * tas + w.x, vz = h.z * tas + w.z, gs = Math.hypot(vx, vz);
  const trk = gs > 1e-9 ? w360(Math.atan2(vx, -vz) / D2R) : hdg;
  return { trk, gs, drift: w180(trk - hdg) };
}
// rückwärts: gewünschter Kurs (TR) und TAS plus Wind → Steuerkurs, Luvwinkel (WCA = HDG − TR, + = nach rechts), GS
function forTrack(trk, tas, wd, ws) {
  ws = ws || 0; const s = ws * Math.sin((wd - trk) * D2R) / tas;
  if (Math.abs(s) >= 1) return { hdg: NaN, wca: NaN, gs: 0, ok: false };
  const wca = Math.asin(s) / D2R, gs = tas * Math.cos(wca * D2R) - ws * Math.cos((wd - trk) * D2R);
  return { hdg: w360(trk + wca), wca, gs, ok: gs > 0 };
}
// Anteile des Windes zu einer Richtung dir: head > 0 = Gegenwind, cross > 0 = Wind von rechts
function comps(dir, wd, ws) { const a = (wd - dir) * D2R; return { head: ws * Math.cos(a), cross: ws * Math.sin(a), angle: w180(wd - dir) }; }
// Uhrregel (clock code): Seitenwind ≈ Wind × Minuten/60 mit Minuten = Winkel in Grad (ab 60° ganz)
function clockFrac(angle) { return Math.min(60, Math.abs(w180(angle)) > 90 ? 180 - Math.abs(w180(angle)) : Math.abs(w180(angle))) / 60; }
// grösste Abtrift (Wind ganz von der Seite) in Grad: Wind × 60 / TAS
const maxDrift = (ws, tas) => ws * 60 / tas;
// Wind aus dem Dreieck: Steuerkurs/TAS und Kurs/GS (z. B. vom GPS) → Wind aus wd mit ws kt
function findWind(hdg, tas, trk, gs) {
  const a = dirT(hdg), g = dirT(trk), wx = g.x * gs - a.x * tas, wz = g.z * gs - a.z * tas, ws = Math.hypot(wx, wz);
  return { wd: ws > 1e-9 ? w360(Math.atan2(wx, -wz) / D2R + 180) : 0, ws };
}

/* ---------- 1-in-60 ---------- */
// Ablage off (NM) nach along (NM) → Kursfehler (Grad); off nach togo (NM) bis zum Ziel → Schliesswinkel (Grad)
const trackErr = (off, along) => off / along * 60;
const closingAng = (off, togo) => off / togo * 60;
const trackErrExact = (off, along) => Math.atan2(off, along) / D2R;

/* ---------- Strecke ---------- */
// erfundene Flugplätze Brunnau (A) und Seedorf (B), 60 NM auf Kurs 060 rechtweisend
const ROUTE = (() => {
  const trk = 60, nm = 60, d = dirT(trk), L = nm * NMK;
  const A = { id: 'A', n: 'Brunnau', x: -d.x * L / 2, z: -d.z * L / 2 }, B = { id: 'B', n: 'Seedorf', x: d.x * L / 2, z: d.z * L / 2 };
  return { A, B, trk, nm, d };
})();
// Lage zur Strecke A→B: along (NM ab A), xt (NM, + = rechts der Linie), togo (NM bis B entlang der Linie)
function legPos(p, A, B) {
  A = A || ROUTE.A; B = B || ROUTE.B;
  const L = groundKm(A, B), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L, px = p.x - A.x, pz = p.z - A.z;
  const along = (px * dx + pz * dz) / NMK, xt = (px * -dz + pz * dx) / NMK;
  return { along, xt, togo: L / NMK - along, dist: groundKm(p, B) / NMK };
}
// Punkt auf der Strecke: nm ab A, off NM rechts davon
function onLeg(nm, off) { const d = ROUTE.d, A = ROUTE.A, k = nm * NMK, o = (off || 0) * NMK; return { x: A.x + d.x * k - d.z * o, z: A.z + d.z * k + d.x * o }; }

/* ---------- Fliegen ---------- */
// Ein Schritt (dt in Sekunden Flugzeit): Kurve mit Standardrate (3°/s), Bewegung mit TAS und dem wirklichen Wind.
// o: { mode: 'hdg' | 'trk', hdg, trk (gewünschter Kurs), fwd, fws (Wind, mit dem der Pilot rechnet), tas, wd, ws (wirklicher Wind) }
function steer(st, o) {
  if (o.mode === 'trk') { const s = forTrack(o.trk, o.tas, o.fwd, o.fws); return s.ok ? s.hdg : o.trk; }
  return o.hdg;
}
function stepFly(st, dt, o) {
  const want = steer(st, o), d = w180(want - st.hdg), rate = 3;
  const turn = Math.max(-rate * dt, Math.min(rate * dt, d));
  st.hdg = w360(st.hdg + turn);
  st.bank = Math.abs(d) > 0.2 ? Math.max(-20, Math.min(20, d * 2)) : 0;
  const r = fromHeading(st.hdg, o.tas, o.wd || 0, o.ws || 0), g = dirT(r.trk), k = r.gs * NMK / 3600;
  st.x += g.x * k * dt; st.z += g.z * k * dt;
  st.gs = r.gs; st.trk = r.trk; st.drift = r.drift;
  return st;
}

/* ---------- Übungsfragen ---------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function shuffle(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const QTYPES = ['hdg', 'drift', 'comp', 'clock', 'sixty', 'wind', 'eta'];
// Eine Frage: Lage (sc: trk, hdg, tas, wd, ws), Frage, vier Antworten, richtige Antwort c, Erklärung
function makeQuestion(R, type) {
  type = type || QTYPES[Math.floor(R() * QTYPES.length)];
  const pick = a => a[Math.floor(R() * a.length)];
  const tas = pick([90, 100, 110, 120, 150, 180, 240]), trk = Math.round(R() * 71) * 5, ws = 10 + Math.round(R() * 5) * 5;
  const off = pick([20, 30, 40, 50, 60, 70, 90, 110, 130, 150]) * (R() < 0.5 ? -1 : 1), wd = w360(trk + off);
  const opts = (right, wrong) => { const a = [right]; for (const w of wrong) if (!a.includes(w)) a.push(w); return a.slice(0, 4); };
  let q, ans, why, sc = { trk, tas, wd, ws, hdg: trk };
  if (type === 'hdg') {
    const s = forTrack(trk, tas, wd, ws), h = Math.round(s.hdg), g = Math.round(s.gs), wc = Math.round(s.wca), hw = Math.round(comps(trk, wd, ws).head);
    q = `Required track ${r3(trk)}°T, TAS ${tas} kt, wind ${r3(wd)}/${ws} kt. Which heading and ground speed?`;
    ans = opts(`${r3(h)}°T, ${g} kt`, [`${r3(trk - wc)}°T, ${g} kt`, `${r3(h)}°T, ${tas + hw} kt`, `${r3(trk - wc)}°T, ${tas + hw} kt`, `${r3(h + (wc >= 0 ? 4 : -4))}°T, ${g - 6} kt`, `${r3(h)}°T, ${tas} kt`, `${r3(trk + wc * 2)}°T, ${g + 8} kt`, `${r3(h + 10)}°T, ${g - 10} kt`]);
    why = `The wind comes from the ${s.wca > 0 ? 'right' : 'left'}, so head ${Math.abs(wc)}° into it: heading ${r3(h)}. The ${hw >= 0 ? 'headwind' : 'tailwind'} component of about ${Math.abs(hw)} kt gives a ground speed of about ${g} kt.`;
    sc.hdg = s.hdg;
  } else if (type === 'drift') {
    const hdg = trk, r = fromHeading(hdg, tas, wd, ws), dr = Math.round(r.drift);
    q = `Heading ${r3(hdg)}°T, TAS ${tas} kt, wind ${r3(wd)}/${ws} kt. Which drift and track?`;
    const sd = x => `${Math.abs(x)}° ${x >= 0 ? 'right' : 'left'}, track ${r3(hdg + x)}`;
    ans = opts(sd(dr), [sd(-dr), sd(dr * 2), sd(Math.round(dr / 2)), sd(dr + (dr >= 0 ? 3 : -3)), sd(-dr - (dr >= 0 ? 3 : -3)), sd(dr + (dr >= 0 ? 6 : -6))].filter(x => !/^0°/.test(x)));
    why = `Wind from the ${off > 0 ? 'right' : 'left'} pushes the aircraft to the ${dr >= 0 ? 'right' : 'left'}: drift ${Math.abs(dr)}° ${dr >= 0 ? 'right (starboard)' : 'left (port)'}, track = heading ${dr >= 0 ? '+' : '−'} drift = ${r3(r.trk)}.`;
    sc.hdg = hdg;
  } else if (type === 'comp') {
    const rw = pick([6, 9, 14, 16, 24, 27, 28, 32, 34, 36]), rdir = rw * 10, a = pick([20, 30, 40, 50, 60]) * (R() < 0.5 ? -1 : 1), wdd = w360(rdir + a), w = pick([10, 15, 20, 25, 30]);
    const c = comps(rdir, wdd, w), hw = Math.round(c.head), xw = Math.round(Math.abs(c.cross));
    q = `Runway ${String(rw).padStart(2, '0')}, wind ${r3(wdd)}/${w} kt. Which headwind and crosswind components?`;
    ans = opts(`${hw} kt head, ${xw} kt cross`, [`${xw} kt head, ${hw} kt cross`, `${w} kt head, ${xw} kt cross`, `${hw} kt head, ${w} kt cross`, `${Math.round(w / 2)} kt head, ${Math.round(w / 2)} kt cross`]);
    why = `The wind is ${Math.abs(a)}° off the runway. Headwind = ${w} × cos ${Math.abs(a)}° ≈ ${hw} kt, crosswind = ${w} × sin ${Math.abs(a)}° ≈ ${xw} kt from the ${a > 0 ? 'right' : 'left'}.`;
    sc = { trk: rdir, tas: 0, wd: wdd, ws: w, hdg: rdir, rwy: true };
  } else if (type === 'clock') {
    const a = pick([15, 30, 45, 60, 90]), w = pick([12, 20, 24, 30, 36, 40]), t = pick([90, 100, 120, 150, 180]), wdd = w360(trk + (R() < 0.5 ? a : -a));
    const fr = clockFrac(a), xw = w * fr, dr = Math.round(xw * 60 / t);
    q = `Track ${r3(trk)}°T, TAS ${t} kt, wind ${r3(wdd)}/${w} kt. Using the clock code, about how much drift?`;
    ans = opts(`${dr}°`, [`${Math.round(w * 60 / t)}°`, `${Math.max(1, Math.round(dr / 2))}°`, `${Math.round(xw)}°`, `${dr + 4}°`, `${dr + 2}°`, `${dr * 2 + 1}°`, `${dr + 7}°`]);
    why = `The wind is ${a}° off the track: ${a} minutes = ${fr === 1 ? 'the whole' : fr === 0.25 ? '¼' : fr === 0.5 ? '½' : '¾'} of the wind is crosswind, about ${Math.round(xw)} kt. Maximum drift = ${w} × 60 / ${t} = ${Math.round(w * 60 / t)}°, so the drift is about ${dr}°.`;
    sc = { trk, tas: t, wd: wdd, ws: w, hdg: trk };
  } else if (type === 'sixty') {
    const along = pick([10, 15, 20, 25, 30]), o = pick([2, 3, 4, 5]), togo = pick([20, 30, 40, 45, 60]), side = R() < 0.5 ? -1 : 1;
    const te = trackErr(o, along), ca = closingAng(o, togo), tot = Math.round(te + ca);
    q = `After ${along} NM you are ${o} NM ${side > 0 ? 'right' : 'left'} of track, ${togo} NM to go. How do you alter heading to reach the destination?`;
    ans = opts(`${tot}° ${side > 0 ? 'left' : 'right'}`, [`${tot}° ${side > 0 ? 'right' : 'left'}`, `${Math.round(te)}° ${side > 0 ? 'left' : 'right'}`, `${Math.round(te * 2 + ca)}° ${side > 0 ? 'left' : 'right'}`]);
    why = `Track error = ${o} / ${along} × 60 = ${+te.toFixed(1)}°. Closing angle = ${o} / ${togo} × 60 = ${+ca.toFixed(1)}°. Turn ${side > 0 ? 'left' : 'right'} by the sum, about ${tot}°.`;
    sc = { trk, tas, wd, ws, hdg: trk, sixty: { along, off: o * side, togo } };
  } else if (type === 'wind') {
    const hdg = Math.round(R() * 71) * 5, r = fromHeading(hdg, tas, wd, ws), tr = Math.round(r.trk), gs = Math.round(r.gs), f = findWind(hdg, tas, tr, gs);
    const W = Math.round(f.wd / 10) * 10, S = Math.round(f.ws);
    q = `Heading ${r3(hdg)}°T, TAS ${tas} kt. The GPS shows track ${r3(tr)}°T and ground speed ${gs} kt. What is the wind?`;
    ans = opts(`${r3(W)}/${S} kt`, [`${r3(W + 180)}/${S} kt`, `${r3(W)}/${Math.abs(gs - tas) || S + 10} kt`, `${r3(W + (r.drift > 0 ? 40 : -40))}/${S} kt`, `${r3(W)}/${S + 10} kt`, `${r3(W + 180)}/${S + 10} kt`, `${r3(W - 40)}/${S + 5} kt`]);
    why = `Wind = ground vector − air vector. Drift ${Math.abs(Math.round(r.drift))}° ${r.drift >= 0 ? 'right' : 'left'} means a wind from the ${r.drift >= 0 ? 'left' : 'right'}; GS ${gs < tas ? 'below' : 'above'} TAS means a ${gs < tas ? 'head' : 'tail'}wind part. Solved: ${r3(W)}/${S} kt.`;
    sc = { trk: r.trk, tas, wd, ws, hdg };
  } else {
    const d = pick([12, 18, 24, 30, 36, 45]), t = pick([6, 8, 9, 10, 12, 15]), gs = Math.round(d / t * 60), rest = pick([30, 40, 50, 60, 75]), m = Math.round(rest / gs * 60);
    q = `Two checkpoints ${d} NM apart are passed ${t} minutes apart. How long for the remaining ${rest} NM?`;
    ans = opts(`${m} min`, [`${Math.round(rest / tas * 60)} min`, `${Math.round(m * 1.25)} min`, `${Math.max(1, Math.round(m * 0.8))} min`, `${m + 7} min`]);
    why = `Ground speed = ${d} NM in ${t} min = ${gs} kt. ${rest} NM at ${gs} kt = ${rest} / ${gs} × 60 ≈ ${m} min.`;
    sc = { trk, tas, wd, ws, hdg: forTrack(trk, tas, wd, ws).hdg || trk };
  }
  const right = ans[0]; shuffle(ans, R);
  return { type, sc, q, a: ans, c: ans.indexOf(right), why };
}

if (typeof module !== 'undefined') module.exports = { NMK, FTK, VAR, w360, w180, r3, dirT, brgT, groundKm, magOf, windVec, fromHeading, forTrack, comps, clockFrac, maxDrift, findWind, trackErr, closingAng, trackErrExact, ROUTE, legPos, onLeg, steer, stepFly, rng, makeQuestion, QTYPES };
