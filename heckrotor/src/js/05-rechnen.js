// Rechenkern ohne Bild (auch mit node prüfbar): Drehmoment des Hauptrotors, nötiger Schub am Heck, Leistung von Heckrotor, Fenestron und NOTAR,
// Anteile von Gerät, Schlitzen und Flossen, Seitendrift und Hängelage, Klang der Blätter, Gieren im Zeitschritt.
// Vorzeichen: x nach vorn, z nach rechts. Gieren psi positiv = Nase nach rechts. Schub T positiv = Heck nach rechts.
// dir +1: Hauptrotor dreht von oben gesehen gegen den Uhrzeigersinn (R44, H145, MD 520N), −1: im Uhrzeigersinn (H125).
const G = 9.81, KTM = 0.514444, FTM = 0.3048, FPM = 196.8504, D2 = Math.PI / 180;
const clampR = (x, a, b) => Math.min(b, Math.max(a, x)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Masse in kg, R und Rt in m, Drehzahlen in 1/min, sig = Völligkeit, f = schädliche Fläche (m²), lt = Hebelarm (m), Sf = Flosse · Auftriebsbeiwert (m²),
// hh, ht, cg = Höhe von Rotorkopf, Heckrotor und Schwerpunkt über den Kufen, Sb = Fläche der Windfahne (m²), izk = Trägheitsradius um die Hochachse
const TYP = {
  r44: { n: 'Robinson R44', dev: 'Tail rotor', kind: 'open', dir: 1, m: 1089, mMin: 760, mMax: 1134, R: 5.03, rpm: 408, sig: 0.0322, cd: 0.0105, f: 0.92, lt: 5.87, Rt: 0.737, nb: 2, rpmT: 2426, sigT: 0.112, Sb: 1.0, Sf: 0.075, hh: 3.15, ht: 1.93, cg: 1.25, izk: 1.55, Pmax: 183 },
  h145: { n: 'Airbus H145', dev: 'Fenestron', kind: 'fen', dir: 1, m: 3700, mMin: 2300, mMax: 3800, R: 5.4, rpm: 383, sig: 0.093, cd: 0.0095, f: 1.5, lt: 6.97, Rt: 0.575, nb: 10, rpmT: 3117, sigT: 0.42, Sb: 2.6, Sf: 0.46, hh: 3.3, ht: 2.40, cg: 1.55, izk: 1.75, Pmax: 838 },
  md520: { n: 'MD 520N', dev: 'NOTAR', kind: 'notar', dir: 1, m: 1500, mMin: 900, mMax: 1519, R: 4.17, rpm: 477, sig: 0.065, cd: 0.0100, f: 0.62, lt: 5.05, lb: 3.15, Rt: 0.28, nb: 13, rpmT: 5800, sigT: 0.6, Sb: 1.5, Sf: 0.24, hh: 2.62, ht: 1.67, cg: 1.25, izk: 1.4, Pmax: 317 },
  h125: { n: 'Airbus H125', dev: 'Tail rotor', kind: 'open', dir: -1, m: 2100, mMin: 1350, mMax: 2250, R: 5.35, rpm: 390, sig: 0.0625, cd: 0.0100, f: 1.0, lt: 6.05, Rt: 0.93, nb: 2, rpmT: 2086, sigT: 0.127, Sb: 1.5, Sf: 0.17, hh: 3.3, ht: 1.985, cg: 1.35, izk: 1.6, Pmax: 632 },
};
const atmo = (pa, oat) => { const p = 101325 * Math.pow(1 - 2.25577e-5 * pa * FTM, 5.25588); return { rho: p / (287.05 * (oat + 273.15)) }; };
const RHO0 = 1.225;
/* Induzierte Geschwindigkeit nach Glauert, V quer zur Achse, vc entlang der Achse gegen den Schub (Steigen) */
function indV(T, A, rho, V, vc) { const s = Math.sign(T) || 1, vh2 = Math.abs(T) / (2 * rho * A); let v = Math.sqrt(vh2); for (let i = 0; i < 30; i++) v = 0.5 * v + 0.5 * vh2 / Math.max(0.3, Math.hypot(V, v + (vc || 0) * s)); return v; }
/* Hauptrotor: Leistung in W, Drehmoment in Nm. vs = Steigrate m/s, eng = false: Autorotation (nur die Reibung des Getriebes bremst den Rumpf nicht, das Drehmoment ist weg) */
function haupt(k, m, V, vs, rho) {
  const H = TYP[k], om = H.rpm * Math.PI / 30, A = Math.PI * H.R * H.R, W = m * G, Ut = om * H.R, vi = indV(W, A, rho, V, Math.max(0, vs) * 0.5), mu = V / Ut;
  const ind = 1.15 * W * vi, prof = rho * A * Ut * Ut * Ut * H.sig * H.cd / 8 * (1 + 4.65 * mu * mu), par = 0.5 * rho * V * V * V * H.f, P = Math.max(0, ind + prof + par + W * vs * (vs > 0 ? 0.92 : 1));
  return { ind, prof, par, P, Q: P / om, vi, om };
}
/* Schub der Flosse gegen das Drehmoment (gewölbt oder schräg eingebaut), höchstens so viel, wie gebraucht wird */
const flosse = (k, V, rho) => 0.5 * rho * V * V * TYP[k].Sf;
/* Wie viel die Schlitze des NOTAR tragen: der Abwind des Hauptrotors verlässt den Ausleger mit der Fahrt */
const schlitz = V => 0.64 * (1 - sst(6, 26, V));
/* Leistung des Heckgeräts in W für den Schub T (N) bei der Fahrt V (m/s) */
function heckP(k, T, V, rho) {
  const H = TYP[k], At = Math.PI * H.Rt * H.Rt, U = H.rpmT * Math.PI / 30 * H.Rt; T = Math.abs(T);
  if (H.kind === 'open') { const v = indV(T, At, rho, V); return 1.25 * T * v + rho * At * U * U * U * H.sigT * 0.011 / 8 * (1 + 4.65 * Math.pow(V / U, 2)); }
  // Fenestron: die Hälfte des Schubs trägt der Kanal, der Strahl zieht sich hinter dem Kanal nicht zusammen
  if (H.kind === 'fen') { const v = Math.sqrt(T / (4 * 0.5 * rho * At) * 0.5); return 1.12 * T * v + rho * At * U * U * U * H.sigT * 0.012 / 8 * 0.55; }
  // NOTAR: Gebläse für Schlitze und Düse, dazu ein Grundbedarf, weil der Ausleger immer unter Druck steht (Lehrwert)
  return 7500 + 11.5 * T;
}
/* Gleichgewicht: nötiger Schub, wer ihn liefert, Leistung. Alle Schübe auf den Hebelarm lt bezogen */
function trimm(k, m, V, vs, rho) {
  const H = TYP[k], q = haupt(k, m, V, vs, rho), need = q.Q / H.lt, fin = Math.min(0.92 * need, flosse(k, V, rho)), rest = need - fin, slot = H.kind === 'notar' ? Math.min(rest, schlitz(V) * need) : 0, dev = rest - slot;
  const Pt = heckP(k, H.kind === 'notar' ? slot + dev : dev, V, rho);
  return Object.assign(q, { need, fin, slot, dev, Pt, Ptot: (q.P + Pt) * 1.03, sf: need > 1 ? fin / need : 0, ss: need > 1 ? slot / need : 0, sd: need > 1 ? dev / need : 0 });
}
/* Schwebeflug: der Schub am Heck drückt zur Seite. Neigung der Rotorebene dagegen und Hängelage der Kabine (rad) */
function haenge(k, m, T, ht) { const H = TYP[k], b = Math.atan2(T, m * G), h = ht === undefined ? H.ht : ht; return { b, phi: T / (m * G) * (1 - (h - H.cg) / (H.hh - H.cg)) }; }
/* Klang: Blattwinkel in Grad, Stärke der m-ten Harmonischen der Welle (0 … 1) */
const GLEICH = n => [...Array(n)].map((_, i) => i * 360 / n);
const UNGLEICH = [7, 41.6, 67, 96, 141, 185, 217, 243.3, 272, 320.4];      // H145, vom Airbus-Foto abgemessen (h145/src/js/20-antrieb.js)
function harm(w, m) { let c = 0, s = 0; for (const a of w) { c += Math.cos(m * a * D2); s += Math.sin(m * a * D2); } return Math.hypot(c, s) / w.length; }
/* Zylinder im Abwind: Auftriebsbeiwert (auf den Durchmesser), Zirkulation und Lage der Staupunkte. blow 0 … 1 */
const CLMAX = 5.2;
function zylinder(blow, U, a) { const cl = CLMAX * blow, gam = cl * U * a; return { cl, gam, th: Math.asin(clampR(cl / (4 * Math.PI), -1, 1)) }; }
/* ---------- Zeitschritt: Gieren, Seitendrift, Höhe, Fahrt ---------- */
const NEUZ = () => ({ t: 0, x: 0, z: 0, h: 3, V: 0, vs: 0, psi: 0, r: 0, u: 0, w: 0, ph: 0, b: 0, ped: 0, ip: 0, Q: 0, Qe: 1, T: 0, slot: 0, dev: 0, fin: 0, need: 0, P: 0, Pt: 0, drv: 1, beta: 0, yw: 0 });
/* Pedal −1 … 1 (+ = das Pedal, das mehr Schub gegen das Drehmoment gibt) → Schub des Geräts. Tr = Bezugsschub im Schweben mit grösster Masse */
const pedT = (Tr, p) => Tr * (0.72 + 1.25 * p), pedOf = (Tr, T) => (T / Tr - 0.72) / 1.25;
const bezug = (k, rho) => { const q = haupt(k, TYP[k].mMax, 0, 0, RHO0); return q.Q / TYP[k].lt * clampR(rho / RHO0, 0.5, 1.2); };
/* o: k Typ, m, rho, V (Soll), vs (Soll), feet: 'hold' | 'fixed' | 'man', pman, psiT (Soll), eng (Triebwerk treibt), drv (Heckantrieb ganz), cyc (Pilot hält die Stelle), slots, acc */
function schritt(s, o, dt) {
  const H = TYP[o.k], d = H.dir, I = o.m * H.izk * H.izk, rho = o.rho;
  s.t += dt; s.V += clampR(o.V - s.V, -(o.acc || 5) * dt, (o.acc || 5) * dt); s.vs += clampR(o.vs - s.vs, -5 * dt, 5 * dt);
  s.Qe += clampR((o.eng ? 1 : 0) - s.Qe, -2.2 * dt, 2.2 * dt); s.drv += clampR((o.drv ? 1 : 0) - s.drv, -7 * dt, 7 * dt);
  const tr = trimm(o.k, o.m, s.V, s.vs, rho), Q = tr.Q * s.Qe, need = Q / H.lt, Tr = bezug(o.k, rho); s.tr = tr;
  // Gerät: Pedal bestimmt den Schub; beim NOTAR kommt der Anteil der Schlitze aus dem Abwind dazu und ist im Pedalweg enthalten
  const fin0 = Math.min(0.92 * tr.need, tr.fin), fb = 0.5 * rho * s.V * s.V * H.Sb, slotF = H.kind === 'notar' ? (o.slots === false ? 0 : 1) * schlitz(s.V) * tr.need * lerpR(0.55, 1, s.Qe) * s.drv : 0;
  let p = s.ped; const wunsch = need - fin0;
  if (o.feet === 'hold') { const e = (((o.psiT || 0) - s.psi + Math.PI * 3) % (Math.PI * 2)) - Math.PI, rs = clampR(1.3 * e, -(o.rmax || 0.5), o.rmax || 0.5) + (o.rate || 0), er = (rs - s.r) * d; s.ip = clampR(s.ip - er * 0.5 * dt, -0.6, 0.6); p = pedOf(Tr, wunsch - er * I * 2.4 / H.lt) + s.ip; }
  else if (o.feet === 'man') p = o.pman || 0;
  s.ped += clampR(clampR(p, -1, 1) - s.ped, -2.6 * dt, 2.6 * dt);
  const Td = pedT(Tr, s.ped), dev = (Td - slotF) * s.drv;
  s.slot = slotF; s.dev = H.kind === 'notar' ? (s.drv < 1 ? Math.max(-Tr, Td - schlitz(s.V) * tr.need) * s.drv : Td - schlitz(s.V) * tr.need) : dev; s.T = s.slot + s.dev; s.need = need; s.fin = fin0; s.Q = Q; s.P = (tr.P * s.Qe + tr.Pt * s.drv) * 1.03; s.Pt = tr.Pt * s.drv; s.Pmr = tr.P * s.Qe;
  // Momente um die Hochachse: Drehmoment − Schub − Flosse + Windfahne; im Vorwärtsflug zeigt die Nase gegenüber der Bahn um beta weg
  const sb = Math.sin(s.psi - s.yw), wf = -fb * sb * Math.max(0.15, Math.cos(s.psi - s.yw)) * H.lt - fb * 0.02 * s.r * H.lt * H.lt / Math.max(4, s.V);
  const damp = -(H.kind === 'open' ? 0.20 : 0.15) * I * s.r - 0.055 * I * s.r * Math.abs(s.r);
  s.r += (d * H.lt * (need - s.T - s.fin) + wf + damp) / I * dt; s.r = clampR(s.r, -9, 9); s.psi += s.r * dt; s.beta = s.psi - s.yw;
  // Seite: Schub des Hecks gegen Neigung der Rotorebene (nur im Schwebeflug gerechnet); Hängelage folgt mit Verzögerung
  const Fs = s.T * d, hg = haenge(o.k, o.m, Math.max(0, s.T)), zw = o.cyc === false ? 0 : -(hg.b + clampR(0.05 * s.z + 0.12 * s.w, -0.12, 0.12) * d) * d;
  if (s.V < 3) { s.b += (zw - s.b) * Math.min(1, dt * 1.8); s.w += (Fs / o.m + G * s.b - 0.12 * s.w) * dt; s.w = clampR(s.w, -6, 6); } else { s.b += (-hg.b * 0.4 * d - s.b) * Math.min(1, dt); s.w *= Math.exp(-dt); }
  const phz = o.cyc === false ? Fs / (o.m * G) * (H.ht - H.cg) / (H.hh - H.cg) : -hg.phi * d; s.ph += (phz * (s.V < 3 ? 1 : 0.4) - s.ph) * Math.min(1, dt * 1.5);
  s.z += s.w * dt; s.x += s.V * dt; s.h = s.h + s.vs * dt; if (s.h < 0) { s.h = 0; s.vs = 0; s.gnd = true; s.r *= Math.exp(-6 * dt); s.w *= Math.exp(-6 * dt); s.ph *= Math.exp(-4 * dt); } else s.gnd = s.h < 0.02;
  return s;
}
if (typeof module !== 'undefined') module.exports = { G, KTM, FTM, FPM, D2, TYP, atmo, RHO0, indV, haupt, flosse, schlitz, heckP, trimm, haenge, GLEICH, UNGLEICH, harm, zylinder, CLMAX, NEUZ, pedT, pedOf, bezug, schritt };
