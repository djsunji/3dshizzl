// Passt die beiden übernommenen Rechenkerne an: grenzschicht/ (BL, Strömung um den Schnitt) bekommt eine einstellbare Wirkung der Wirbelbleche und einen
// vorgebbaren Ablösepunkt (Verdichtungsstoss), fluegelformen/ (PL, Pfeilflügel) fragt für Zaun, Sägezahn, Vortilon und Bleche die Regeln dieser App (PL.rule).
// Fehlt eine Marke, bricht der Bau ab. Auch pruefen.js benutzt diese Datei.
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
exports.grenz = t => {
  t = swap(t, "if (o.vg) { a1 += o.foil === 'thin' ? 0.8 : 3.2; s1 *= 0.7; }", 'if (o.vg) { a1 += o.vg; s1 *= 1 - 0.3 * Math.min(1, o.vg / 3); }');
  t = swap(t, 'const c = crit(o), f = sepF(o.aoa, c), a =', 'const c = crit(o), f = o.f !== undefined ? o.f : sepF(o.aoa, c), a =');
  return swap(t, "+!!o.rough, +!!o.vg, +!!o.slat, +!!o.flap].join('|')", "+!!o.rough, (o.vg || 0).toFixed(2), +!!o.slat, +!!o.flap, o.f === undefined ? '' : o.f.toFixed(2)].join('|')");
};
exports.form = t => {
  t = swap(t, 'function clmax(id, t, fix) {', "function clmax(id, t, fix) {\n    const own = id === 'swept' && api.rule ? api.rule(t, fix) : null; if (own !== null) return own;");
  t = swap(t, "if (fix === 'saw') for (const p of main) if (p.s > TF * h) {", "if (/^saw/.test(fix)) for (const p of main) if (p.s > +fix.split(':')[1] * h) {");
  t = swap(t, "const k = id + (fix || 'none');", "const k = id + (/^saw/.test(fix) ? fix : 'none');");
  t = swap(t, '  return { AREA, SH, FIX, TF, testWing,', '  const api = { AREA, SH, FIX, TF, testWing,');
  return swap(t, 'wakeHit, sm, lerp, clamp };\n})(', 'wakeHit, sm, lerp, clamp };\n  return api;\n})(');
};
