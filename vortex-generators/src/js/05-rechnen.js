// Rechenkern (auch mit node prüfbar). Baut auf BL (Strömung um den Schnitt) und PL (Pfeilflügel) auf.
// Wirkung der Wirbelbleche nach Höhe, Platz und Abstand, Dicke der Grenzschicht, Geschwindigkeit nahe der Haut mit und ohne Wirbel, Verdichtungsstoss,
// Zaun, Sägezahn, Vortilon und Bleche am Pfeilflügel, Cessna 172 mit und ohne Satz. Zahlen mit * sind Lehrwerte.
const VG = ((BL, PL) => {
  const D = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const tab = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };

  /* ---------- Schnitt: Flügeltiefe 1.6 m, 50 m/s (rund 100 kt) ---------- */
  const CH = 1.6, U0 = 50, NU = 1.46e-5;
  // Dicke der turbulenten Grenzschicht in Metern beim Anteil x der Tiefe
  const delta = x => 0.37 * Math.max(0.01, x) * CH * Math.pow(U0 * Math.max(0.01, x) * CH / NU, -0.2);
  // Wirkung*: Höhe in Grenzschichtdicken, Platz in Anteilen der Tiefe, Abstand 0 eng, 1 normal, 2 weit
  const HGT = [[0, 0], [0.1, 0.34], [0.2, 0.56], [0.5, 0.86], [0.8, 0.96], [1, 1], [1.5, 1.02], [3, 1.03]], POS = [[0, 0.3], [0.03, 0.7], [0.07, 1], [0.15, 1], [0.3, 0.66], [0.5, 0.28], [0.7, 0.08], [0.9, 0]], SPC = [{ k: 0.72, d: 1.8, n: 'close' }, { k: 1, d: 1, n: 'normal' }, { k: 0.52, d: 0.55, n: 'wide' }];
  const BEST = 3.3, eff = o => tab(HGT, o.h) * tab(POS, o.x) * SPC[o.sp].k * (o.co ? 0.9 : 1), dA = o => BEST * eff(o);
  // Mehrwiderstand* der Bleche im Reiseflug (Beiwert); bei 1 Grenzschichtdicke 0.0015 wie in NACA TN 3523
  const cdv = o => 0.0015 * Math.pow(o.h, 1.55) * SPC[o.sp].d, CD0 = 0.028;
  const sec = (al, vg, f) => Object.assign({ foil: 'round', aoa: al, V: U0, vg: vg || 0 }, f === undefined ? {} : { f }), flow = (al, vg, f) => BL.flow(sec(al, vg, f)), co = (al, vg) => BL.coeffs(sec(al, vg)), polar = vg => BL.polar(sec(0, Math.round((vg || 0) * 10) / 10));
  const vsr = vg => Math.sqrt(polar(0).clmax / polar(vg).clmax);          // Verhältnis der Überziehgeschwindigkeiten

  /* ---------- Verdichtungsstoss*: Ort, örtliche Machzahl davor, Ablösung hinter dem Stossfuss ---------- */
  function shock(M, o) { const on = M > 0.715, x = lerp(0.34, 0.68, sm(M, 0.70, 0.88)), Ml = on ? 1 + 0.62 * Math.pow(clamp((M - 0.70) / 0.16, 0, 1.2), 0.75) : 1, lim = 1.30 + (o ? 0.16 * tab(HGT, o.h) * SPC[o.sp].k * (o.x < x - 0.03 ? 1 - sm(x - o.x, 0.35, 0.6) * 0.6 : 0) : 0), s = on ? sm(Ml, lim, lim + 0.12) : 0; return { on, x, Ml, lim, s, f: 1 - (1 - x - 0.015) * s }; }

  /* ---------- Geschwindigkeit nahe der Haut ---------- */
  // Exponent des Profils: weiter hinten und bei mehr Anstellwinkel ist die Schicht müder; e: Wirkung der Bleche 0 … 1
  const prof = (y, m) => y >= 1 ? 1 : Math.max(0, Math.pow(Math.max(0, y), 1 / m));
  const tired = (x, al, f) => lerp(7, 1.45, clamp(sm(x, f - 0.62, f + 0.02) * (0.35 + 0.65 * sm(al, 3, 14)), 0, 1));
  // Wirbel hinter den Blechen: Ort z der Kerne [m], Drehsinn; pitch: Abstand der Paare in Blechhöhen
  const PITCH = [5, 9, 18];
  function vanes(w, H, o) { const P = PITCH[o.sp] * H, n = Math.max(1, Math.round(w / P)), L = []; for (let i = 0; i < n; i++) { const z = (i + 0.5) / n * w - w / 2; if (o.co) { L.push({ z: z - w / n / 4, s: 1 }, { z: z + w / n / 4, s: 1 }); } else L.push({ z: z - H * 1.25, s: 1 }, { z: z + H * 1.25, s: -1 }); } return L; }
  // Querströmung: Wirbel mit Spiegelbild unter der Haut. V: [{ z, y, g, r }] → [w (quer), v (nach oben)]
  function cross(V, z, y) { let w = 0, v = 0; for (const q of V) for (const m of [1, -1]) { const dz = z - q.z, dy = y - m * q.y, r2 = dz * dz + dy * dy + q.r * q.r, g = m * q.g / r2; w += -g * dy; v += g * dz; } return [w, v]; }

  /* ---------- Pfeilflügel ---------- */
  const TIP = t => Math.pow(t, 1.3), base = d => 1.45 * (1 - 0.42 * d);
  // fix: 'none' | 'fence:0.6:1' (Platz, Anzahl) | 'saw:0.6' | 'vort:0.6' | 'vg'. Rückgabe: höchster Beiwert des Schnitts bei t (0 Mitte … 1 Spitze)
  const cuts = fix => { const [k, p, n] = (fix || '').split(':'); if (k === 'fence') return +n > 1 ? (+n > 2 ? [0.3, 0.55, 0.78] : [0.45, 0.72]) : [+p]; return k === 'saw' || k === 'vort' ? [+p] : []; };
  function rule(t, fix) { const k = (fix || 'none').split(':')[0]; let t0 = 0; for (const c of cuts(fix)) if (t > c) t0 = c; let d = t0 ? 0.08 + Math.pow(t - t0, 1.3) : TIP(t), add = 0; if (k === 'saw' && t0) add = 0.05; if (k === 'vort' && t0) d += 0.05; if (k === 'vg' && t > 0.45) { d *= 0.5; add = 0.10; } return base(d) + add; }
  PL.rule = rule;
  const sw = (al, fix) => PL.stall('swept', al, fix);
  const memo = {}, pitchUp = fix => { if (memo[fix]) return memo[fix]; let cm = 0, a1 = 0; for (let a = 4; a < 28; a += 0.25) { const q = sw(a, fix); if (!a1 && q.dcp > 0.03) a1 = a; cm = Math.max(cm, q.CL); } return memo[fix] = { al: a1 || 28, CL: cm }; };
  const FCD = { none: 0, fence: 0.0022, saw: 0.0006, vort: 0.0004, vg: 0.0015 }, dragOf = fix => { const [k, , n] = (fix || 'none').split(':'); return FCD[k] * (k === 'fence' ? +n || 1 : 1); };   // Lehrwerte, vg nach NACA TN 3523

  /* ---------- Cessna 172S: 53 kt kalibriert ohne Klappen bei 2550 lb, mit Satz 8 % weniger ---------- */
  const C172 = { vs: 53, k: 0.92, W: 1157 * 9.81, S: 16.2, cruise: 2 }; C172.vsk = C172.vs * C172.k;
  const clv = kt => C172.W / (0.5 * 1.225 * (kt * 0.514444) ** 2 * C172.S), CM0 = clv(C172.vs), CM1 = clv(C172.vsk);
  // Zustand bei kt: Anstellwinkel, abgelöster Anteil*, Auftrieb geteilt durch Gewicht
  function fly(kt, kit) { const vs = kit ? C172.vsk : C172.vs, mx = kit ? CM1 : CM0, st = kt < vs - 0.05, cl = Math.min(clv(kt), mx), q = cl / mx, al = -2 + cl / 0.1 + 1.6 * q ** 6; return { st, cl, al: st ? al + 2 + (vs - kt) * 0.5 : al, sep: st ? 0.75 : 0.30 * sm(q, 0.82, 1), lw: st ? (kt / vs) ** 2 * 0.92 : 1 }; }
  const c172CL = (al, kit) => { const mx = kit ? CM1 : CM0; let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (-2 + m * mx / 0.1 + 1.6 * m ** 6 < al) lo = m; else hi = m; } const am = -2 + mx / 0.1 + 1.6; return al <= am ? lo * mx : mx * (1 - 0.30 * sm(al, am, am + 5)); };
  return { D, clamp, lerp, sm, tab, CH, U0, delta, HGT, POS, SPC, BEST, eff, dA, cdv, CD0, sec, flow, co, polar, vsr, shock, prof, tired, PITCH, vanes, cross, rule, cuts, sw, pitchUp, dragOf, C172, clv, CM0, CM1, fly, c172CL };
})(typeof BL !== 'undefined' ? BL : require('../kernladen.js').BL, typeof PL !== 'undefined' ? PL : require('../kernladen.js').PL);
if (typeof module !== 'undefined') module.exports = VG;
