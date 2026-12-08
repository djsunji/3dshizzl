/* ====================== FLANSCHVERSCHRAUBUNGEN UND KLEINTEILE ====================== */
(function () {
  const B = (id, s, r, n, o) => bolts(byId[id], s, r, n, o);
  B('fancase', -0.124, fByO(-0.124) + 0.028 + 0.016, 36, { size: 0.0065, len: 0.036 });      // 36 Bolzen zum Einlauf
  B('fancase', 0.740, fByO(0.74) + 0.028 + 0.016, 72, { size: 0.005, len: 0.04 });
  B('ogv', 1.044, fByO(1.044) + 0.03 + 0.0165, 72, { size: 0.005, len: 0.026 });
  B('hpc', 1.091, fTipF(1.091) + 0.011 + 0.011, 40, { size: 0.0034, len: 0.024 });
  B('hpc', 1.774, fTipF(1.774) + 0.011 + 0.0176, 48, { size: 0.0034, len: 0.024 });
  B('comb', 1.786, 0.291, 48, { size: 0.0036, len: 0.024 });
  B('comb', 2.074, 0.3295, 48, { size: 0.0036, len: 0.024 });
  B('hpt', 2.086, 0.290, 48, { size: 0.0034, len: 0.024 });
  B('tcf', 2.240, 0.297, 48, { size: 0.0036, len: 0.036 });
  B('lpt', 2.500, 0.446, 64, { size: 0.0038, len: 0.036 });
  B('trf', 3.030, 0.600, 80, { size: 0.004, len: 0.036 });
  B('trf', 3.194, 0.5818, 72, { size: 0.004, len: 0.026 });
  /* Verschlüsse der Fan-Verkleidung an der Unterseite */
  const fc = byId.fancowl;
  fc.add(merge([0.06, 0.46, 0.86].map(s => boxAt(0.085, 0.012, 0.05, s, fNaO(s) + 0.001, 6))), fc.ms(0x6f7a84, { metal: 0.6, rough: 0.4 }));
})();
