/* ====================== EIS- UND REGENSCHUTZ (ATA 30) ======================
   Beheizte Vorflügelnasen 3 bis 5 mit Piccolo-Rohren (fahren mit den Vorflügeln aus), Einlauflippen der Triebwerke,
   beheizte Cockpitscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Eis- und Regenschutz', short: 'Eisschutz', cat: 'Systeme', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [21.6, -0.55, 11.4],
  text: 'Heisse Zapfluft hält die Nasen der drei äusseren Vorflügel und die Einlauflippen beider Triebwerke eisfrei. Elektrische Heizungen schützen Frontscheiben, Seitenfenster, Staurohre, statische Anschlüsse, Anstellwinkelgeber und Temperaturfühler. Gegen Regen arbeiten zwei Scheibenwischer.',
  facts: [['Flügel', 'Zapfluft, Vorflügel 3 bis 5'], ['Triebwerke', 'eigene Hochdruck-Zapfluft je Einlauflippe'], ['Scheiben', 'Frontscheiben gegen Eis und Beschlag, Seitenfenster gegen Beschlag'], ['Sonden', 'elektrisch, automatisch mit laufendem Triebwerk'], ['Regen', '2 Wischer, 2 Geschwindigkeiten']],
  parts: ['Piccolo-Rohre', 'Beheizte Vorflügelnasen', 'Einlauflippen', 'Scheibenheizung', 'Sondenheizung', 'Scheibenwischer']
});
const ICE = { wing: [], eng: [], heat: [] };
(function () {
  const glow = (col, op) => { const m = c.m(col, { metal: 0.1, rough: 0.45, op, glow: 0xff2aa0, gi: 0 }); m.userData.noHi = false; return m; };
  /* 1 Flügel: eigene Gelenke mit derselben Achse wie die Vorflügel 3 bis 5, damit die Heizzone mitfährt */
  const mN = glow(0xff8fd8, 0.42), mP = flowMat(c, 0xff70d0, 'wai', { metal: 0.5, rough: 0.35 });
  ICE.wing.push(mN);
  [2, 3, 4].forEach(i => {
    const r = SLAT_S[i], g = foilGeo(W, stepsBy(r[0] + 0.05, r[1] - 0.05, 0.6), 0, 0.055, { sc: 1.07, nF: 6, caps: false });
    SIDES.forEach(side => {
      const sp = ANIM.slats[i * 2 + (side > 0 ? 0 : 1)], p = pivot(c.g, sp.A, sp.A.clone().add(sp.ax), sp.side); ANIM.slats.push(p);
      c.add(sideGeo(g, side), mN, p.inner, 'Beheizte Nase Vorflügel ' + (i + 1) + (side > 0 ? ' links' : ' rechts'));
      c.add(tube(stepsBy(r[0] + 0.1, r[1] - 0.1, 0.45).map(s => onW(s, 0.05, 0, side)), 0.026), mP, p.inner, 'Piccolo-Rohr Vorflügel ' + (i + 1));
    });
  });
  /* Zuleitung aus der Zapfluftleitung in der Flügelnase zum ersten beheizten Vorflügel */
  const L = [];
  SIDES.forEach(side => L.push(tube([onW(ZE - 0.3, 0.11, 0.1, side), onW(ZE + 0.5, 0.1, 0, side), onW(8.0, 0.07, 0, side), onW(8.75, 0.06, 0, side)], 0.032)));
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(1.085, 0.06, 10, 72); g.rotateY(PI / 2); g.translate(XE - 0.8, YE, ZE * side);
    c.add(g, mE, null, 'Einlauflippe Triebwerk ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(1.75, 0.5, 0, side), engP(1.2, 0.95, 0, side), engP(0.4, 1.12, 0, side), engP(-0.45, 1.1, 0, side), engP(-0.74, 1.07, 0, side)], 0.028));
  });
  c.add(merge(L), mP, null, 'Zapfluftleitungen der Enteisung');
  /* 3 Cockpitscheiben: dünne Heizfolie knapp über dem Glas; Frontscheiben kräftiger (Eis und Beschlag), Seitenfenster schwach (Beschlag) */
  const fan = (Wn, side, off) => {
    const R = cwRing(Wn, side, 0.03, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), n = R.length, pos = [], idx = [], F = 6;
    const cx = R.reduce((m, r) => m + r[0], 0) / n, ct = R.reduce((m, r) => m + r[1], 0) / n;
    for (let k = 0; k <= F; k++) for (let i = 0; i < n; i++) { const f = k / F, p = fpt(lerp(cx, R[i][0], f), lerp(ct, R[i][1], f), off); pos.push(p[0], p[1], p[2]); }
    for (let k = 0; k < F; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, cc = (k + 1) * n + i, d = (k + 1) * n + (i + 1) % n; idx.push(a, cc, d, a, d, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const mWs = glow(0xff9be0, 0.34), mWf = glow(0xffb5ea, 0.2); ICE.heat.push(mWs, mWf);
  c.add(merge(SIDES.map(side => fan(CWIN[0], side, 0.006))), mWs, null, 'Frontscheibenheizung (Eis und Beschlag)', { cast: false });
  c.add(merge([].concat(...SIDES.map(side => [fan(CWIN[1], side, 0.006), fan(CWIN[2], side, 0.006)]))), mWf, null, 'Seitenfensterheizung (Beschlag)', { cast: false });
  /* 4 Sonden: Staurohre, Anstellwinkelgeber, statische Anschlüsse */
  const mS = glow(0xff70d0, 0.75), S = []; ICE.heat.push(mS);
  PROBES.pitot.forEach(q => { const p = prb(q, 0.075); S.push(cyl(0.02, 0.02, 0.18, 'x', p.e.x - 0.055, p.e.y, p.e.z, 10)); });
  PROBES.tat.forEach(q => { const p = prb(q, 0.05); S.push(cyl(0.024, 0.024, 0.07, 'x', p.e.x - 0.012, p.e.y, p.e.z, 10)); });
  PROBES.aoa.forEach(q => { const p = prb(q, 0.022); S.push(rod(p.b.clone().addScaledVector(p.n, 0.004), p.b.clone().addScaledVector(p.n, 0.03), 0.062, 16)); });
  PROBES.stat.forEach(q => S.push(prbPlate(q, 0.19, 0.16, 0.006)));
  c.add(merge(S), mS, null, 'Sondenheizung (Staurohre, Anstellwinkelgeber, statische Anschlüsse)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Einschübe an den Geräteschränken im Avionikraum (Gangseite), farbig nach Aufgabe. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionik-Rechner und Flugschreiber', short: 'Rechner', cat: 'Avionik und Licht', ata: '22 27 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [6.6, -0.75, 0.2],
  text: 'Im Avionikraum unter dem Cockpit stecken die Rechner als genormte Einschübe in den Geräteschränken: Flugsteuerung (ELAC, SEC, FAC, SFCC), Flugführung (FMGC), Luftdaten und Trägheitsnavigation (ADIRU), Funknavigation, Anzeige- und Warnrechner (DMC, FWC, SDAC) und Systemrechner. Flugdatenschreiber und Stimmenrekorder sitzen weit hinten im Rumpf, wo sie einen Aufprall am ehesten überstehen.',
  facts: [['Flugsteuerung', '2 ELAC, 3 SEC, 2 FAC, 2 SFCC'], ['Flugführung', '2 FMGC'], ['Navigation', '3 ADIRU, 2 MMR (ILS, GPS), VOR, DME, Funkhöhenmesser'], ['Anzeigen', '3 DMC, 2 FWC, 2 SDAC'], ['Schreiber', 'FDR und CVR im Heck, orange']],
  parts: ['ELAC', 'SEC', 'FAC', 'SFCC', 'FMGC', 'ADIRU', 'MMR', 'DMC', 'FWC', 'SDAC', 'LGCIU', 'BSCU', 'FDR', 'CVR', 'ELT']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fc', 'ELAC 1 · Höhen- und Querruderrechner'], ['fc', 'SEC 1 · Spoiler- und Höhenruderrechner'], ['fc', 'FAC 1 · Seitenruder, Gierdämpfer, Flugbereich'],
        ['fg', 'FMGC 1 · Flugmanagement und Flugführung'], ['nav', 'ADIRU 1 · Luftdaten und Trägheitsnavigation'], ['ind', 'DMC 1 · Bildschirmrechner'],
        ['ind', 'FWC 1 · Warnrechner'], ['ind', 'SDAC 1 · Systemdatenerfassung'], ['sys', 'LGCIU 1 · Fahrwerksrechner']],
    2: [['nav', 'ADIRU 3 · Luftdaten und Trägheitsnavigation (Reserve)'], ['ind', 'DMC 3 · Bildschirmrechner (Reserve)'], ['fc', 'SEC 3 · Spoilerrechner'],
        ['nav', 'MMR 1 · ILS- und GPS-Empfänger'], ['nav', 'VOR 1 · Drehfunkfeuer-Empfänger'], ['nav', 'DME 1 · Entfernungsmessung'],
        ['nav', 'ATC 1 · Transponder Mode S'], ['nav', 'RA 1 · Funkhöhenmesser'], ['com', 'VHF 1 · Sprechfunk']],
    3: [['fc', 'SFCC 1 · Vorflügel- und Klappenrechner'], ['sys', 'BSCU · Brems- und Lenkrechner'], ['com', 'CIDS 1 · Kabinenkommunikation'],
        ['sys', 'BMC 1 · Zapfluftrechner'], ['fc', 'FCDC 1 · Flugsteuerungs-Datenkonzentrator'], ['sys', 'EIU 1 · Triebwerks-Schnittstelle'],
        ['sys', 'ACSC 1 · Klimarechner'], ['sys', 'FQIC · Kraftstoffmengenrechner'], ['ind', 'CFDIU · Wartungsrechner']],
    '-1': [['fc', 'ELAC 2 · Höhen- und Querruderrechner'], ['fc', 'SEC 2 · Spoiler- und Höhenruderrechner'], ['fc', 'FAC 2 · Seitenruder, Gierdämpfer, Flugbereich'],
        ['fg', 'FMGC 2 · Flugmanagement und Flugführung'], ['nav', 'ADIRU 2 · Luftdaten und Trägheitsnavigation'], ['ind', 'DMC 2 · Bildschirmrechner'],
        ['ind', 'FWC 2 · Warnrechner'], ['ind', 'SDAC 2 · Systemdatenerfassung'], ['sys', 'LGCIU 2 · Fahrwerksrechner']],
    '-2': [['nav', 'MMR 2 · ILS- und GPS-Empfänger'], ['nav', 'VOR 2 · Drehfunkfeuer-Empfänger'], ['nav', 'DME 2 · Entfernungsmessung'],
        ['nav', 'ATC 2 · Transponder Mode S'], ['nav', 'RA 2 · Funkhöhenmesser'], ['nav', 'TCAS · Kollisionswarnung'],
        ['nav', 'WXR · Wetterradar-Rechner'], ['nav', 'EGPWS · Bodenannäherungswarnung'], ['com', 'VHF 2 · Sprechfunk']],
    '-3': [['fc', 'SFCC 2 · Vorflügel- und Klappenrechner'], ['com', 'CIDS 2 · Kabinenkommunikation'], ['sys', 'BMC 2 · Zapfluftrechner'],
        ['fc', 'FCDC 2 · Flugsteuerungs-Datenkonzentrator'], ['sys', 'EIU 2 · Triebwerks-Schnittstelle'], ['sys', 'ACSC 2 · Klimarechner'],
        ['com', 'VHF 3 · Datenfunk'], ['com', 'ATSU · Datenlink (ACARS, CPDLC)'], ['sys', 'Reserveplatz']]
  };
  const XR = [5.95, 6.6, 7.25];
  Object.keys(R).forEach(key => {
    const k = +key, side = k > 0 ? 1 : -1, x0 = XR[Math.abs(k) - 1];
    R[key].forEach((u, j) => {
      const col = j % 3, row = Math.floor(j / 3), x = x0 + (col - 1) * 0.17, y = -1.0 - row * 0.3;
      c.add(rbox(0.15, 0.25, 0.06, 0.008, x, y, side * 0.485), G[u[0]], null, u[1]);
    });
  });
  /* Flugschreiber unter dem Kabinenboden hinten, Notsender oben im Heck */
  const mO = c.m(0xff6a00, { metal: 0.2, rough: 0.5 });
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 35.4, FLOOR - 0.2, 0.42), mO, null, 'FDR · Flugdatenschreiber');
  c.add(rbox(0.32, 0.16, 0.42, 0.02, 35.4, FLOOR - 0.2, -0.42), mO, null, 'CVR · Cockpit-Stimmenrekorder');
  c.add(rbox(0.3, 0.12, 0.2, 0.02, 37.0, FT(37.0) - 0.42, 0), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · Notsender (406 und 121,5 MHz)');
})();
