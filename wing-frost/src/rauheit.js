// Macht aus dem Schalter «rough» der Grenzschicht-Rechnung (grenzschicht/src/js/05-rechnen.js) eine Stärke: um so viele Grad reisst das Profil früher ab.
// Dazu wächst die Reibung mit der Stärke. Fehlt eine Marke, bricht der Bau ab.
module.exports = src => {
  const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt in grenzschicht: ' + a); return t.replace(a, () => b); };
  let s = swap(src, "if (o.rough) a1 -= o.foil === 'thin' ? 1.2 : o.foil === 'lam' ? 3.6 : 3.2;", 'if (o.rough) a1 -= o.rough;');
  s = swap(s, '+!!o.rough', '(o.rough || 0)'); s = swap(s, 'forced = o.rough && x[i] > 0.04;', 'forced = o.rough > 0.3 && x[i] > 0.01;');
  return swap(s, 'const c = coeffs(o, cf);', 'const c = coeffs(o, cf * (1 + 0.05 * (o.rough || 0)));');
};
