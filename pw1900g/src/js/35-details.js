/* ====================== FLANSCHVERSCHRAUBUNGEN UND KLEINTEILE ====================== */
(function () {
  const B = (id, s, r, n, o) => bolts(byId[id], s, r, n, o);
  B('fancase', -0.274, fByO(-0.274) + 0.030 + 0.024, 40, { size: 0.0065, len: 0.036 });           // Flansch zum Einlauf
  B('fancase', 0.580, fByO(0.58) + 0.030 + 0.017, 72, { size: 0.005, len: 0.04 });
  B('fegv', 0.894, fByO(0.894) + 0.03 + 0.0165, 72, { size: 0.005, len: 0.026 });
  B('lpc', 0.5165, fTipF(0.5165) + 0.010 + 0.0065, 48, { size: 0.003, len: 0.03 });
  B('cic', 0.745, fTipF(0.745) + 0.011 + 0.0075, 48, { size: 0.003, len: 0.03 });
  B('hpc', 1.085, fTipF(1.085) + 0.011 + 0.011, 40, { size: 0.0034, len: 0.03 });
  B('hpc', 1.582, fTipF(1.582) + 0.011 + 0.0165, 48, { size: 0.0034, len: 0.024 });
  B('comb', 1.594, 0.2796, 48, { size: 0.0036, len: 0.024 });
  B('comb', 1.869, 0.3272, 48, { size: 0.0036, len: 0.024 });
  B('hpt', 1.881, fTipT(1.881) + 0.021 + 0.014, 48, { size: 0.0034, len: 0.024 });
  B('tic', 2.030, fTipT(2.03) + 0.012 + 0.016, 48, { size: 0.0036, len: 0.036 });
  B('lpt', 2.250, fTipT(2.25) + 0.012 + 0.012, 56, { size: 0.0038, len: 0.036 });
  B('tec', 2.530, fTipT(2.53) + 0.014 + 0.011, 64, { size: 0.004, len: 0.036 });
  B('tec', 2.759, fTipT(2.759) + 0.014 + 0.011, 60, { size: 0.004, len: 0.026 });
  /* Verschlüsse der Fan-Verkleidung an der Unterseite */
  const fc = byId.fancowl;
  fc.add(merge([-0.12, 0.30, 0.72].map(s => boxAt(0.085, 0.012, 0.05, s, fNaO(s) + 0.001, 6))), fc.ms(0x6f7a84, { metal: 0.6, rough: 0.4 }));
})();
