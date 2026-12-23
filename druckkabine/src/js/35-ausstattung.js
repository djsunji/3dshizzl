// Ausstattung: Fluggäste und Piloten, durchsichtig (gemeinsam/glasmensch.js). Sitze, Pilotensitze und das Licht unter den
// Gepäckfächern bringt die A321-Kabine selbst mit.


/* ---------- Menschen (sitzend), lokal: +x nach vorn, y nach oben, Ursprung Hüfte auf dem Kissen ---------- */
// Durchsichtige Menschen mit Gehirn, Herz und Adern (gemeinsam/glasmensch.js); userData: head, arms[{ sh, el, s }]
const GM = makeGlasmensch(T, { linear: true, low: matchMedia('(pointer: coarse)').matches });
// Piloten neu: alte Figur leeren, neue einsetzen (Kopf bleibt bei 0.86 über der Hüfte, 0.08 vorn)
CREW.pilots.forEach((g, i) => {
  while (g.children.length) g.remove(g.children[0]);
  g.add(GM.person({ tint: i ? '#74dcc6' : '#8fc0ff', stripes: i ? 3 : 4 }));
});
// Fluggäste neu (Kopf 0.74 über der Hüfte, 0.04 hinten)
PAX.forEach((g, i) => {
  while (g.children.length) g.remove(g.children[0]);
  const p = GM.person({ tint: ['#a9c8f5', '#f3b0c4'][i] }); p.scale.setScalar(0.855); p.position.x = -0.1; g.add(p);
});
