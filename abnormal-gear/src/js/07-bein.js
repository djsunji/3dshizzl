// Ausfahren des Fahrwerks als Zeitplan (ohne Bild): mit dem Hebel oder von Hand mit der Kurbel, dazu die Fehler der Lektionen.
// Zeiten und Klappenwinkel sind Lehrwerte. l, r, n: Bein 0 oben … 1 unten; dl, dr, dn: Klappen 0 zu … 1 offen.
const LG = (() => {
  const { clamp, smooth } = LW, up = (t, a, b) => smooth(t, a, b);
  const FAULT = {
    none: { n: 'No fault', s: 'Green hydraulics drive the gear' }, sens: { n: 'One sensor fails', s: 'The leg is down and locked' }, hyd: { n: 'No hydraulics', s: 'Green system lost' },
    left: { n: 'Left main hangs', s: 'The leg is caught on its door' }, nose: { n: 'Nose gear stuck', s: 'Doors open, no leg' }, skew: { n: 'Nose wheels turned', s: 'Down, but 90° across' },
  };
  const MODE = { lever: { n: 'Gear lever', T: 16 }, grav: { n: 'Gravity extension', T: 22 } };
  // Dreiecke der Seite WHEEL: je Bein zwei (ein Rechner je Dreieck). g grün verriegelt, r rot nicht verriegelt, '' oben verriegelt
  const tri = (x, moved) => x > 0.995 ? 'g' : moved || x > 0.005 ? 'r' : '';
  function at(fault, mode, t) {
    const o = { l: 0, r: 0, n: 0, dl: 0, dr: 0, dn: 0, crank: 0, skew: fault === 'skew' ? 1 : 0, lever: t > 1.5 || mode === 'grav' ? 1 : 0 }, bad = fault === 'left' || fault === 'nose';
    if (mode === 'lever') {
      if (fault !== 'hyd') { const d = up(t, 2, 3.6), c = 1 - up(t, 10.6, 12.4); o.dl = o.dr = o.dn = d * c; o.l = up(t, 3.2, 10); o.r = up(t, 3.3, 10.3); o.n = up(t, 3, 9); }
      if (fault === 'left') { o.l = 0.13 * up(t, 3.2, 4.6); o.dl = 0.42 * up(t, 2, 3.4); } if (fault === 'nose') { o.n = 0; o.dn = 0.55 * up(t, 2, 3.4); }
    } else {
      o.crank = clamp((t - 1.5) / 1.7, 0, 3); if (bad) { o.l = o.r = o.n = 1; }
      const d = up(t, 6.8, 8.4); o.dl = o.dr = o.dn = d; if (!bad) { o.l = up(t, 7.6, 15.5); o.r = up(t, 7.8, 16); o.n = up(t, 7.4, 14); }
      if (fault === 'left') { o.l = 0.13; o.dl = 0.42; } if (fault === 'nose') { o.n = 0; o.dn = 0.55; }
    }
    const mv = mode === 'lever' ? t > 2 && fault !== 'hyd' : t > 6.8, m2 = mv || (mode === 'grav' && bad);
    o.tri = { l: [tri(o.l, m2 && o.l < 1), tri(o.l, m2 && o.l < 1)], n: [tri(o.n, m2), tri(o.n, m2)], r: [tri(o.r, m2), tri(o.r, m2)] }; if (fault === 'sens' && m2) o.tri.l[1] = 'r';
    o.ok = [o.l, o.r, o.n].every(x => x > 0.995); o.nws = mode === 'lever' && fault !== 'hyd' && fault !== 'skew' ? 1 : 0; return o;
  }
  // Ansagen im Ablauf: [Zeit, Farbe, Titel, Satz]
  function events(fault, mode) {
    const L = [];
    if (mode === 'lever') {
      L.push([1.5, 'blue', 'Gear lever down', '']); if (fault === 'hyd') { L.push([8, 'red', 'Nothing moves', 'No pressure in the green system']); return L; }
      L.push([2.4, 'blue', 'Doors open', '']); L.push([4.2, 'amber', 'Legs in transit', 'Red until they lock']);
      if (fault === 'left') L.push([10.6, 'red', 'Left main gear not locked', 'Two legs are down']); else if (fault === 'nose') L.push([10.6, 'red', 'Nose gear not locked', 'Both main legs are down']);
      else if (fault === 'sens') L.push([10.6, 'green', 'All legs locked', 'One green triangle per leg is enough']); else if (fault === 'skew') L.push([10.6, 'amber', 'Down and locked', 'But the nose wheels stand across']); else L.push([10.6, 'green', 'Three legs locked', 'The doors close again']);
    } else {
      L.push([1.5, 'blue', 'Turn the crank', 'Three turns to the stop']); L.push([6.8, 'amber', 'Doors and legs released', fault === 'left' || fault === 'nose' ? '' : 'They fall by their own weight']);
      if (fault === 'left') L.push([13, 'red', 'The left leg still hangs', 'Prepare the abnormal landing']); else if (fault === 'nose') L.push([13, 'red', 'The nose gear stays up', 'Prepare the abnormal landing']); else L.push([16.2, 'green', 'All legs locked', 'Doors stay open, no nose wheel steering']);
    }
    return L;
  }
  return { FAULT, MODE, at, events };
})();
if (typeof module !== 'undefined') module.exports = LG;
