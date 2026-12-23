// Rechenkern (ohne three.js, auch mit node prüfbar): ein Zweiwellentriebwerk mit den Zahlen des LEAP-1A, dazu drei Arten zu regeln
// (hydromechanisch, FADEC, von Hand), die Zumesseinheit, die Logik der beiden Rechnerkanäle und die Schubhebel.
// N1, N2 in %, Treibstoff in kg/h, EGT in °C, Druck in bar, Zeit in s, Hebel in Grad (0 Leerlauf, 25 CL, 35 MCT/FLX, 45 TOGA).
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* Belegt: Höchstdrehzahlen N1 101 %, N2 116.5 % und EGT 1060 °C (EASA-Kennblatt E.110). Übrige Zahlen: Lehrwerte, gleich wie in triebwerksstart/ */
  const L = { i1: 19.5, i2: 68, ap: 32, to1: 88, wi: 285, red1: 101, red2: 116.5, egt: 1060, ovs: 111, alt: 10, wmin: 230 };
  const DET = { rev: -20, idle: 0, cl: 25, mct: 35, toga: 45 };
  const thr1 = n1 => clamp((n1 - L.i1) / (L.to1 - L.i1), 0, 1.25), n2At = n1 => L.i2 + 38 * Math.pow(thr1(n1), 0.6);
  const thr2 = n2 => n2 <= L.i2 ? 0 : Math.pow((n2 - L.i2) / 38, 1 / 0.6), n1At = n2 => n2 >= L.i2 ? L.i1 + (L.to1 - L.i1) * thr2(n2) : L.i1 * Math.pow(Math.max(0, n2) / L.i2, 1.7);
  const wss = n2 => n2 >= L.i2 ? L.wi + 3600 * Math.pow(thr2(n2), 1.5) * (1 + 0.15 * Math.max(0, thr2(n2) - 1)) : lerp(100, L.wi, clamp((n2 - 20) / 48, 0, 1));   // Treibstoff im Gleichgewicht
  const ps3 = n2 => n2 >= L.i2 ? 3.4 + 36 * Math.pow(thr2(n2), 0.8) : 1 + 2.4 * Math.pow(Math.max(0, n2) / L.i2, 3);

  /* ---------- Grenzen der Treibstoffmenge, als Vielfaches der Gleichgewichtsmenge ---------- */
  const vsvNeed = n2 => 45 * (1 - smooth(n2, 66, 98)), bleedNeed = n2 => 1 - smooth(n2, 76, 90);          // Leitschaufeln: 45° = zu, 0 = offen; Abblaseventil 1 = offen
  const surgeQ = (n2, vsv, bl) => 1.62 + 0.18 * smooth(n2, 74, 104) - 0.026 * Math.max(0, vsvNeed(n2) - (vsv === undefined ? vsvNeed(n2) : vsv)) - 0.3 * Math.max(0, bleedNeed(n2) - (bl === undefined ? bleedNeed(n2) : bl));
  const accQ = n2 => 1.40 + 0.14 * smooth(n2, 74, 104), decQ = 0.58, leanQ = 0.4;

  /* ---------- Hebel und Schubstufen ---------- */
  const RT = { cl: 82, mct: 85.5, toga: 88 };
  const rate = (k, oat) => { const f = Math.sqrt((273 + Math.min(oat, 30)) / 288); return RT[k] * f * (oat > 30 ? 1 - 0.0042 * (oat - 30) : 1); };
  // Schub bei Vollgas in % des Nennwerts: flach bis 30 °C, danach begrenzt die Temperatur
  const flat = oat => oat <= 30 ? 100 : 100 - 1.0 * (oat - 30), egtTo = oat => 1050 - 4.4 * Math.max(0, 30 - oat), egtAt = n1 => 440 + 500 * Math.pow(thr1(n1), 0.85);
  function n1Lever(tla, oat, idle) {
    const p = [[0, idle || L.i1], [DET.cl, rate('cl', oat)], [DET.mct, rate('mct', oat)], [DET.toga, rate('toga', oat)]]; if (tla <= 0) return tla < -5 ? lerp(L.i1, 60, clamp((-tla - 5) / 15, 0, 1)) : p[0][1];
    for (let i = 1; i < p.length; i++) if (tla <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (tla - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[3][1];
  }
  // Raste oberhalb des Hebels bestimmt die Schubstufe
  const rating = tla => tla < -5 ? 'REV' : tla <= DET.cl + 1 ? 'CL' : tla <= DET.mct + 1 ? 'MCT' : 'TOGA';
  /* Autothrust. sty 'air': Hebel bleibt in der Raste und begrenzt; 'boe': der Hebel fährt mit */
  function athr(o) { const lim = n1Lever(o.tla, o.oat, o.idle); if (o.floor) return { n1: rate('toga', o.oat), who: 'floor' }; if (!o.on || o.tla <= 0 || o.tla > DET.cl + 1 && o.two !== false) return { n1: lim, who: 'lever' }; const w = Math.max(o.want, o.idle || L.i1); return w > lim ? { n1: lim, who: 'limit' } : { n1: w, who: 'athr' }; }
  const tlaOf = (n1, oat) => { let a = 0, b = 45; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (n1Lever(m, oat) < n1) a = m; else b = m; } return a; };

  /* ---------- Triebwerk ---------- */
  const FMAX = 9000;                                                                             // Durchfluss bei ganz offenem Zumessventil und normaler Druckdifferenz
  const engine = n1 => { const n2 = n1 < L.i1 ? L.i2 : n2At(n1); return { t: 0, n1, n2, wf: wss(n2), q: 1, egt: 440 + 500 * Math.pow(thr1(n1), 0.85), ps: ps3(n2), lit: true, pul: 0, sur: 0, heat: 0, int: 0, vsv: vsvNeed(n2), bl: bleedNeed(n2), lim: 'gov', ref: n1, fmv: wss(n2) / FMAX, back: 0, dp: 1, ovs: false, pump: 98 * n2, byp: 98 * n2 - wss(n2) }; };
  const rateK = n2 => n2 < 72 ? 6.4 : lerp(6.4, 23, clamp((n2 - 72) / 28, 0, 1));
  /* c: { by: 'fadec' | 'gov' | 'hand', ref: Soll-N1 (fadec), set: Hebel 0…1 (gov), q: Vielfaches (hand), load: Zapfluft 0…, stuck, fail: 'min' | 'open' | '', sov: Absperrventil offen,
        vsv, bleed: 'auto' | Zahl, dpBad: Umlaufventil klemmt, prot: Überdrehschutz } */
  const GOV = { g: 520 }, govSet = s => { const n1 = lerp(L.i1, L.to1, s), n2 = n2At(n1); return n2 + (wss(n2) - L.wi) / GOV.g; };
  const HP = { ap: 9800 };                                                                     // Fördermenge der Pumpe bei 100 % N2, kg/h
  function step(e, c, dt) {
    const ws = Math.max(60, wss(e.n2) * (1 + (c.load || 0) * smooth(e.n2, 60, 80))), hot = 1 + (c.hot || 0); e.t += dt; let want, lo = Math.min(ws * decQ, Math.max(L.wmin, ws * decQ)), hi = ws * (accQ(e.n2) - 0.8 * (c.by === 'gov' ? 0 : e.back)) + 25; e.back = Math.max(0, e.back - dt / 2.2);
    if (c.by === 'gov') want = L.wi + GOV.g * (govSet(c.set) - e.n2);
    else if (c.by === 'hand') { want = ws * c.q; lo = 0; hi = 1e9; }
    else { const n2r = n2At(Math.max(L.i1, c.ref)), err = c.ref - e.n1, d = n2r - e.n2; if (Math.abs(d) < 2.5 && Math.abs(err) < 3 && e.lim === 'gov') e.int = clamp(e.int + err * dt * 0.05, -0.35, 0.35); else e.int *= Math.exp(-dt / 0.8); want = ws * (1 + 0.24 * d + e.int); }
    e.lim = want > hi ? 'acc' : want < lo ? 'dec' : 'gov'; want = clamp(want, lo, hi);
    if (c.fail === 'min') want = L.wmin * 0.9;  if (c.stuck !== undefined && c.stuck !== null) want = c.stuck; if (c.sov === false) want = 0;
    // Zumessventil: Öffnung mal Wurzel der Druckdifferenz
    const pump = HP.ap * Math.max(e.n2, 0) / 100; e.pump = pump; const a = clamp(want / FMAX, 0, 1); if (c.fail === 'open') e.fmv = Math.min(0.9, e.fmv + 0.075 * dt); else e.fmv += (a - e.fmv) * (1 - Math.exp(-dt / 0.09)); e.dp = c.dpBad ? Math.pow(e.n2 / 85, 2) : 1;
    let wf = e.fmv * FMAX * Math.sqrt(Math.max(0, e.dp)); wf = Math.min(wf, pump); if (c.sov === false) wf = 0;
    if (c.prot !== false) { if (e.n2 > L.ovs) e.ovs = true; else if (e.n2 < L.ovs - 1.2 && c.fail !== 'open') e.ovs = false; if (e.ovs) wf = Math.min(wf, ws * clamp(1 + 0.55 * (L.ovs - e.n2), 0.45, 1.05)); }
    e.byp = Math.max(0, pump - wf); e.wf = wf; if (!e.lit) { e.q = wf / ws; }
    // Luftweg: Leitschaufeln und Abblaseventil folgen der Drehzahl oder klemmen
    const vt = c.vsv === undefined || c.vsv === 'auto' ? vsvNeed(e.n2) : c.vsv, bt = c.bleed === undefined || c.bleed === 'auto' ? Math.max(bleedNeed(e.n2), wf / ws < 0.8 ? 0.7 : 0) : c.bleed; e.vsv += (vt - e.vsv) * (1 - Math.exp(-dt / 0.15)); e.bl += (bt - e.bl) * (1 - Math.exp(-dt / 0.12));
    const q = wf / ws; e.q = q; e.qs = surgeQ(e.n2, e.vsv, e.bl); if (wf < 25) e.lit = false;
    if (e.lit && q > e.qs && e.sur <= 0) { e.sur = 0.42; e.back = 1; e.count = (e.count || 0) + 1; } if (e.sur > 0) e.sur -= dt; e.pul = e.sur > 0 ? Math.sin(Math.PI * clamp(e.sur / 0.42, 0, 1)) : 0;
    if (e.lit && q < leanQ && e.n2 > 50 && c.fail !== 'min') { e.thin = (e.thin || 0) + dt; if (e.thin > 0.35) { e.lit = false; e.out = true; } } else e.thin = 0;
    // Drehzahlen
    const close = 0.35 * Math.max(0, e.vsv - vsvNeed(e.n2)) / 45; let acc = e.lit ? rateK(e.n2) * clamp(q - 1 - close, -0.62, 0.9) : -Math.max(1.4, e.n2 * 0.075); if (e.lit && e.n2 < L.i2 - 0.5) acc = q < 0.95 ? -Math.max(0.4, 5 * (1 - q)) : 2.4 * Math.min(1, q); if (e.sur > 0) acc = -11 * clamp((e.n2 - 50) / 12, 0, 1); if (!e.lit && e.n2 < 12) acc = (10 - e.n2) * 0.2;
    e.n2 = clamp(e.n2 + acc * dt, 0, 125); const t1 = Math.min(112, n1At(e.n2)) * (1 - 0.5 * e.pul * 0.4); e.n1 += (t1 - e.n1) * (1 - Math.exp(-dt / 0.45)); e.ps = ps3(e.n2) * (1 - 0.55 * e.pul);
    const tg = e.lit ? (440 + 500 * Math.pow(thr2(e.n2), 0.85)) * hot + 330 * clamp(q - 1, -0.5, 1.6) + (e.sur > 0 ? 420 : 0) + 520 * close : 60; e.egt += (tg - e.egt) * (1 - Math.exp(-dt / (e.lit ? 0.7 : 7)));
    return e;
  }

  /* ---------- Rechner: zwei Kanäle, Geber, Strom ----------
     f: { a, b: Kanal ausgefallen, sa, sb: Drehzahlgeber für A, B ausgefallen, link: Querverbindung getrennt, alt: Wechselstromgenerator ausgefallen, ac: 28 V aus dem Flugzeug fehlen, air: Luftdaten fehlen, cal: Kenndaten des Triebwerks fehlen }; first: Kanal nach dem letzten Start */
  function eec(f, n2, first) {
    const own = !f.alt && n2 >= L.alt, ac = !f.ac, pw = own || ac, src = own ? 'alt' : ac ? 'ac' : 'none', A = { on: pw && !f.a, own: !f.sa }, B = { on: pw && !f.b, own: !f.sb }, link = !f.link && A.on && B.on;
    A.data = A.own ? 'own' : link && B.own ? 'cross' : 'none'; B.data = B.own ? 'own' : link && A.own ? 'cross' : 'none';
    const score = c => c.on ? c.data === 'own' ? 3 : c.data === 'cross' ? 3 : 1 : 0, sa = score(A), sb = score(B); let act = null; if (sa || sb) act = sa === sb ? first || 'a' : sa > sb ? 'a' : 'b';
    const c = act === 'a' ? A : B, mode = !act ? 'safe' : f.cal ? 'frozen' : c.data === 'none' ? 'model' : f.air ? 'alt' : 'prim';
    return { src, A, B, link, act, mode, own, spare: !!(act && (act === 'a' ? sb : sa) > 1) };
  }
  /* Hochdrehen beim Anlassen, vereinfacht (genau in triebwerksstart/) */
  function crank(e, dt) { e.n2 = Math.min(L.i2, e.n2 + 11 * dt); e.n1 = n1At(e.n2); e.lit = e.n2 > 24; e.wf = e.n2 > 20 ? wss(e.n2) : 0; e.fmv = e.wf / FMAX; e.egt += ((e.lit ? 480 : 40) - e.egt) * (1 - Math.exp(-dt)); e.ps = ps3(e.n2); e.q = 1; e.pul = 0; e.byp = HP.ap * e.n2 / 100 - e.wf; return e.n2 >= L.i2 - 0.01; }
  const rest = () => Object.assign(engine(L.i1), { n1: 0, n2: 0, wf: 0, fmv: 0, egt: 25, ps: 1, lit: false, byp: 0 });
  return { crank, rest, clamp, lerp, smooth, L, DET, RT, thr1, thr2, n2At, n1At, wss, ps3, vsvNeed, bleedNeed, surgeQ, accQ, decQ, leanQ, rate, flat, egtTo, egtAt, n1Lever, rating, athr, tlaOf, engine, step, GOV, govSet, eec, FMAX };
})();
if (typeof module !== 'undefined') module.exports = R;
