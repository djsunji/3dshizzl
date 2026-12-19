/* ====================== FLANSCHVERSCHRAUBUNGEN UND KLEINTEILE ====================== */
(function () {
  const B = (id, s, r, n, o) => bolts(byId[id], s, r, n, o);
  B('inletcase', 0.006, fFanO(0.006) + 0.006 + 0.005, 48, { size: 0.0042, len: 0.028 });          // zum Einlauf
  B('fancase', 0.135, fFanO(0.135) + 0.009 + 0.0045, 60, { size: 0.004, len: 0.036 });
  B('fancase', 0.297, fFanO(0.297) + 0.009 + 0.0045, 60, { size: 0.004, len: 0.034 });
  B('fanexit', 0.459, fByO(0.459) + 0.008 + 0.005, 60, { size: 0.004, len: 0.036 });
  B('fanexit', 0.535, fByO(0.535) + 0.008 + 0.005, 60, { size: 0.004, len: 0.036 });
  B('intcase', 0.783, fByO(0.783) + 0.012 + 0.012, 60, { size: 0.0045, len: 0.036 });
  B('intcase', 0.867, fByO(0.867) + 0.012 + 0.012, 60, { size: 0.0045, len: 0.036 });
  B('hpc', 0.873, fTipF(0.873) + 0.007 + 0.0065, 44, { size: 0.0032, len: 0.022 });
  B('diffuser', 1.325, fTipF(1.325) + 0.007 + 0.0065, 48, { size: 0.0032, len: 0.03 });
  B('comb', 1.578, 0.391 + 0.008 + 0.0075, 54, { size: 0.0036, len: 0.03 });
  B('comb', 2.196, 0.391 + 0.008 + 0.0075, 54, { size: 0.0036, len: 0.03 });
  B('lpt', 2.305, fTipT(2.305) + 0.006 + 0.008 + 0.0065, 48, { size: 0.0034, len: 0.03 });
  B('exhcase', 2.548, fTipT(2.548) + 0.008 + 0.0065, 48, { size: 0.0034, len: 0.03 });
  [1.335, 1.578, 2.196, 2.548].forEach(s => B('ductout', s, fByO(s) + 0.005 + 0.0065, 72, { size: 0.0036, len: 0.03 }));
  B('ductout', 2.822, fByO(2.822) + 0.005 + 0.014, 72, { size: 0.0045, len: 0.04 });               // hinterer Flansch zum Schubrohr
  /* Verschlüsse der unteren Wartungsklappen */
  const cw = byId.cowl;
  cw.add(merge([0.35, 0.95, 1.55, 2.15, 2.75].map(s => boxAt(0.085, 0.012, 0.05, s, naR(s, 6) + 0.001, 6))), cw.ms(0x6f7a84, { metal: 0.6, rough: 0.4 }));
})();
