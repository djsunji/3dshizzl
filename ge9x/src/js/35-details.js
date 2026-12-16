/* ====================== FLANSCHVERSCHRAUBUNGEN UND KLEINTEILE ====================== */
(function () {
  const B = (id, s, r, n, o) => bolts(byId[id], s, r, n, o);
  B('fancase', X.fcA + 0.01, fByO(X.fcA + 0.01) + 0.045 + 0.027, 72, { size: 0.011, len: 0.07 });           // zum Einlauf
  B('fancase', X.fcB, fByO(X.fcB) + 0.072, 96, { size: 0.0085, len: 0.072 });                             // Fan-Gehäuse an Fan-Rahmen
  B('ogv', X.ogv1 - 0.01, fByO(X.ogv1 - 0.01) + 0.05 + 0.027, 96, { size: 0.0085, len: 0.046 });
  B('hpc', 1.731, fTipF(1.731) + 0.018 + 0.019, 48, { size: 0.006, len: 0.042 });
  B('hpc', 2.90, 0.405, 60, { size: 0.006, len: 0.066 });                                                 // Verdichter an Brennkammergehäuse
  B('comb', 3.38, 0.5025, 60, { size: 0.0058, len: 0.062 });                                              // Brennkammer an Hochdruckturbine
  B('hpt', 3.64, 0.537, 60, { size: 0.006, len: 0.062 });
  B('tcf', 4.02, 0.825, 96, { size: 0.0062, len: 0.062 });
  B('lpt', 4.82, 1.031, 120, { size: 0.0065, len: 0.062 });
  B('trf', 5.079, fTipT(5.079) + 0.022 + 0.0105, 96, { size: 0.0052, len: 0.042 });
  /* Verschlüsse der Fan-Verkleidung an der Unterseite */
  const fc = byId.fancowl;
  fc.add(merge([0.0, 0.5, 1.0, 1.5].map(s => boxAt(0.14, 0.02, 0.085, s, fNaO(s) + 0.002, 6))), fc.ms(0x6f7a84, { metal: 0.6, rough: 0.4 }));
})();
