/* ====================== FAN-MODUL ====================== */
let c, m, m2, m3, g;
const SPIN = [];                                   // {g, spool}
const VSV = [];                                    // verstellbare Leitschaufelreihen
const C_TI = lin(0xc3ccd4), C_CARBON = lin(0x1b2026);

c = comp({
  id: 'spinner', name: 'Spinner', cat: 'Fan-Modul', ata: '72-21', color: 0x3a424b, spool: 1, ex: [-2.5, 0, 0], anchor: [-0.27, 0.165, 0], lift: 34,
  text: 'Die Nabenhaube leitet die Luft strömungsgünstig auf die Schaufelfüsse. Sie besteht aus einem vorderen und einem hinteren Konus. Die weisse Spirale zeigt dem Bodenpersonal schon von weitem, ob sich der Fan dreht.',
  facts: [['Welle', 'N1'], ['Aufbau', 'vorderer und hinterer Konus'], ['Markierung', 'Spirale als Drehwarnung']]
});
(function () {
  const cvs = document.createElement('canvas'); cvs.width = 512; cvs.height = 256;
  const x = cvs.getContext('2d'); x.fillStyle = '#343b43'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#eef1f3';
  for (let y = 0; y < 256; y++) {
    const sx = -0.5 + 0.5 * (y / 255 === 0 ? 0.001 : 1 - y / 255) , r = fHubF(-0.5 + 0.5 * (y / 255));
    if (r < 0.035 || r > 0.262) continue;
    const w = 512 * 0.034 / (TAU * r), x0 = ((r / 0.275) * 1.3 * 512) % 512; x.fillRect(x0, y, w, 1); if (x0 + w > 512) x.fillRect(x0 - 512, y, w, 1);
  }
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.wrapS = T.RepeatWrapping; tex.anisotropy = 4;
  const out = sample(fHubF, -0.5, 0, 26), inn = [];
  for (let i = out.length - 1; i >= 3; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.008)]);
  inn.push([-0.486, 0]);
  m = c.mr(0xffffff, { map: tex, metal: 0.35, rough: 0.38, cut: 0x59626c });
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50, uvFn: (s, r, u) => [u, 1 - (s + 0.5) / 0.5] }), m);
})();

c = comp({
  id: 'fan', name: 'Fan', cat: 'Fan-Modul', ata: '72-21', color: 0x2a3138, spool: 1, ex: [-1.9, 0, 0], anchor: [0.16, 0.80, 0], lift: 46,
  text: 'Der Fan erzeugt den grössten Teil des Schubs. Seine 18 breiten Schaufeln sind aus dreidimensional gewebter Kohlefaser im Harzinjektionsverfahren gefertigt und tragen eine Vorderkante aus Titan gegen Vogelschlag und Erosion. Unter Last entwinden sie sich leicht. Sie stecken mit Schwalbenschwanzfüssen in der Titanscheibe, Plattformen zwischen den Schaufeln bilden die Nabenkontur.',
  facts: [['Schaufeln', '18, 3D-gewebter CFK'], ['Vorderkante', 'Titan'], ['Durchmesser', '1,98 m (78 in)'], ['Scheibe', 'Titan, 18 Schwalbenschwanznuten'], ['Welle', 'N1, 100 % = 3 856 min⁻¹']],
  parts: ['Fan-Schaufeln', 'Plattformen', 'Fan-Scheibe']
});
m = c.mr(0xffffff, { vc: true, metal: 0.5, rough: 0.33, cut: 0x4a535c });
g = bladeGeo({
  s: 0.165, nu: 10, nv: 16, embed: 0.014,
  chord: v => lerp(0.30, 0.43, Math.pow(v, 0.8)),
  stag: v => -(0.20 + 0.92 * Math.pow(v, 0.85)),
  camber: v => -lerp(0.10, 0.012, Math.pow(v, 0.7)),
  thick: v => lerp(0.085, 0.02, Math.pow(v, 0.6)),
  rh: fHubF, rt: () => 0.9885,
  sweep: v => -0.05 * Math.sin(PI * Math.pow(v, 1.25)) + 0.035 * v * v * v,
  lean: v => 0.03 * Math.sin(PI * v),
  colorFn: (x, v) => { const e = x < 0.085 + 0.055 * v ? C_TI : C_CARBON; return [e.r, e.g, e.b]; }
});
ring(c.rot, g, m, 18);
c.add(revolve(shellPts(fHubF, 0.0, 0.315, -0.012, 12), { seg: 72 }), c.mr(0x8a96a2, { metal: 0.6, rough: 0.4 }));
c.add(revolve([[0.03, 0.262], [0.29, 0.305], [0.29, 0.262], [0.205, 0.228], [0.19, 0.16], [0.23, 0.132], [0.23, 0.098], [0.095, 0.098], [0.095, 0.132], [0.14, 0.16], [0.125, 0.215], [0.03, 0.222]], { seg: 72 }), c.mr(0x9aa6b1, { metal: 0.85, rough: 0.35 }));

c = comp({
  id: 'fancase', name: 'Fan-Gehäuse', cat: 'Fan-Modul', ata: '72-23', color: 0x4f5963, ex: [-1.1, 0, 0], anchor: [0.52, 1.03, 0], lift: 26,
  text: 'Das Gehäuse aus Kohlefaserverbund hält eine abgerissene Fan-Schaufel sicher zurück (Containment). Über den Schaufelspitzen sitzt ein Einlaufbelag, davor und dahinter schlucken Wabenpaneele den Fan-Lärm. Aussen trägt das Gehäuse die Regelrechner, den Öltank und den Hilfsgeräteträger.',
  facts: [['Werkstoff', 'CFK'], ['Aufgabe', 'Schaufelrückhalt, Schalldämpfung'], ['Vorderer Flansch', 'Bezugspunkt der Triebwerkslänge']],
  parts: ['Containment-Ring', 'Einlaufbelag', 'Schallpaneele']
});
c.add(revolve(casePts(fByO, -0.13, 0.74, 0.028, [[-0.124, 0.03, 0.012], [0.734, 0.03, 0.012], [0.14, 0.022, 0.40], [-0.085, 0.014, 0.008], [0.40, 0.016, 0.008], [0.50, 0.016, 0.008], [0.60, 0.016, 0.008], [0.68, 0.016, 0.008]], 14), {}), c.ms(c.color, { metal: 0.35, rough: 0.5 }));
c.add(revolve([[0.02, 0.9905], [0.31, 0.9905], [0.31, 0.9962], [0.02, 0.9962]], {}), c.ms(0xa8c9b2, { metal: 0.05, rough: 0.8 }));
c.add(revolve([[0.345, 0.9925], [0.725, 0.9965], [0.725, 1.0015], [0.345, 0.9965]], {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));
c.add(revolve([[-0.122, 0.9925], [0.0, 0.9915], [0.0, 0.9965], [-0.122, 0.9985]], {}), c.ms(0x6c7781, { metal: 0.2, rough: 0.75 }));

c = comp({
  id: 'ogv', name: 'Fan-Rahmen mit Austrittsleitrad', cat: 'Fan-Modul', ata: '72-23', color: 0x9aa7b3, ex: [-0.5, 0, 0], anchor: [0.91, 0.84, 0], lift: 30,
  text: 'Die Leitschaufeln hinter dem Fan (Outlet Guide Vanes) nehmen den Drall aus dem Nebenstrom und richten ihn axial aus. Zugleich verbinden sie als tragende Struktur das Fan-Gehäuse mit der Nabe des Fan-Rahmens. Am Aussenring auf 8-Uhr-Position sitzt die Hilfsgeräte-Antriebsgruppe.',
  facts: [['Englisch', 'Fan Frame, Outlet Guide Vanes'], ['Aufgabe', 'Entdrallen, Lastabtragung'], ['Nabe', 'Compressor Intermediate Case']]
});
m = c.ms(c.color, { metal: 0.6, rough: 0.4 });
g = bladeGeo({ s: 0.875, nu: 6, nv: 6, chord: [0.17, 0.2], stag: [0.26, 0.2], camber: 0.055, thick: 0.065, rh: fByI, rt: fByO, embed: 0.006, gap: -0.006, sweep: v => 0.075 * v });
ring(c.stat, g, m, 42, 0.5);
c.add(revolve(casePts(fByO, 0.74, 1.05, 0.03, [[0.746, 0.028, 0.012], [1.044, 0.03, 0.012]], 8), {}), m);

/* ====================== BOOSTER ====================== */
c = comp({
  id: 'booster', name: 'Niederdruckverdichter (Booster)', cat: 'Verdichter', ata: '72-21', color: 0x5aa6d8, spool: 1, ex: [-0.95, 0, 0], anchor: [0.53, 0.44, 0], lift: 62,
  text: 'Drei Laufradstufen direkt hinter der Fan-Nabe verdichten den Kernstrom vor, vier Leitradreihen richten ihn aus. Die Booster-Trommel ist an die Fan-Scheibe geschraubt und dreht mit ihr auf der Niederdruckwelle.',
  facts: [['Laufradstufen', '3'], ['Leitradreihen', '4'], ['Welle', 'N1'], ['Bauart', 'axial, Trommelrotor']]
});
m = c.mr(c.color, { metal: 0.8, rough: 0.32 }); m2 = c.ms(0x7f9db3, { metal: 0.7, rough: 0.4 });
[0.425, 0.52, 0.615].forEach((s, i) => ring(c.rot, bladeGeo({ s, nu: 5, nv: 3, chord: 0.040, stag: [-0.55, -0.80], camber: [-0.075, -0.04], thick: 0.075, rh: fHubF, rt: fTipF, gap: 0.002 }), m, 62 + i * 5));
[0.378, 0.472, 0.567, 0.665].forEach((s, i) => ring(c.stat, bladeGeo({ s, nu: 5, nv: 3, chord: i ? 0.034 : 0.03, stag: i ? [0.42, 0.48] : [0.12, 0.15], camber: i ? 0.085 : 0.045, thick: 0.075, rh: fHubF, rt: fTipF, embed: -0.0015, gap: -0.004 }), m2, 86 + i * 6, 0.5));
c.add(revolve(shellPts(fHubF, 0.318, 0.705, -0.009, 16).concat([]), { seg: 72 }), c.mr(0x4f93c2, { metal: 0.8, rough: 0.35 }));
c.add(revolve([[0.29, 0.305], [0.318, 0.340], [0.318, 0.328], [0.29, 0.291]], { seg: 72 }), c.mats[c.mats.length - 1]);
c.add(revolve(casePts(fTipF, 0.352, 0.705, 0.011, [[0.358, 0.012, 0.01], [0.699, 0.014, 0.012]], 12), {}), c.ms(0x8798a6, { metal: 0.7, rough: 0.42 }));

/* ====================== FAN-HUB-RAHMEN ====================== */
c = comp({
  id: 'fanhub', name: 'Zwischengehäuse (Fan Hub)', cat: 'Verdichter', ata: '72-23', color: 0x9ca7b0, ex: [-0.2, 0, 0], anchor: [0.93, 0.34, 0], lift: 96,
  text: 'Die Nabe des Fan-Rahmens trägt die vordere Lagerkammer und die vordere Triebwerksaufhängung. Ihr Schwanenhalskanal führt den Kernstrom vom Booster nach innen zum Hochdruckverdichter. Acht Abblaseklappen (VBV) an einem gemeinsamen Stellring lassen bei niedriger Leistung Booster-Luft in den Nebenstrom ab und schleudern dabei auch Sand, Hagel und Wasser aus dem Kern. Vorn sitzt der Strömungsteiler, dessen Lippe mit Zapfluft enteist wird.',
  facts: [['Englisch', 'Compressor Intermediate Case'], ['Abblaseklappen (VBV)', '8, ein Stellring, 2 Stellzylinder'], ['Antrieb der Klappen', 'Kraftstoffdruck (Fueldraulik)'], ['Strömungsteiler', 'enteist über SB/BAI-Ventil']],
  parts: ['Strömungsteiler', 'Streben', 'Abblaseklappen (VBV)', 'Schwanenhalskanal']
});
m = c.ms(c.color, { metal: 0.75, rough: 0.42 });
c.add(revolve(shellPts(fByI, 0.345, 0.745, -0.008, 16), {}), m);                      // Strömungsteiler
c.add(revolve(shellPts(fByI, 0.745, 1.05, -0.012, 10), {}), m);                       // Nabenaussenhaut
c.add(revolve([[0.745, fTipF(0.745) + 0.011], [0.757, fTipF(0.757) + 0.011], [0.757, fByI(0.757) - 0.01], [0.745, fByI(0.745) - 0.01]], {}), m);
c.add(revolve([[1.038, fTipF(1.038) + 0.011], [1.05, fTipF(1.05) + 0.011], [1.05, fByI(1.05) - 0.01], [1.038, fByI(1.038) - 0.01]], {}), m);
c.add(revolve(shellPts(fHubF, 0.705, 1.085, -0.012, 20), {}), m);                     // Kanal innen
c.add(revolve(shellPts(fTipF, 0.705, 0.775, 0.011, 4), {}), m);                       // Kanal aussen vorn
c.add(revolve(shellPts(fTipF, 0.84, 1.085, 0.011, 14), {}), m);                       // Kanal aussen hinten
ring(c.stat, bladeGeo({ s: 0.915, nu: 6, nv: 5, chord: 0.21, stag: 0, camber: 0, thick: 0.13, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), m, 10, 0.5);
/* VBV-Band: 8 Klappen + 8 feste Felder */
const VBV = [];
(function () {
  const door = shellPts(fTipF, 0.777, 0.838, 0.008, 3), half = 13 * PI / 180, hy = fTipF(0.777);
  const md = c.ms(0xd7a23c, { metal: 0.6, rough: 0.4 });
  const fixed = [];
  for (let i = 0; i < 8; i++) {
    const th = i * TAU / 8;                                                             // eine Klappe liegt genau in der Schnittebene
    fixed.push(revolve(shellPts(fTipF, 0.775, 0.84, 0.011, 3), { a0: th + half + 0.012, a1: th + TAU / 8 - half - 0.012, seg: 5 }));
    const dg = revolve(door, { a0: -half, a1: half, seg: 8 }); dg.translate(-0.777, -hy, 0);
    const grp = new T.Group(); grp.rotation.x = -th;
    const piv = new T.Group(); piv.position.set(0.777, hy, 0); grp.add(piv);
    piv.add(new T.Mesh(dg, md)); c.stat.add(grp); VBV.push(piv);
  }
  c.add(merge(fixed), m);
  /* Austrittsgitter im Nebenstromkanal, Stellring und Zylinder */
  const lou = []; for (let i = 0; i < 8; i++) lou.push(boxAt(0.085, 0.006, 0.13, 0.955, fByI(0.955) + 0.001, (i + 0.5) * 1.5, { rz: Math.atan2(fByI(1.0) - fByI(0.91), 0.09) }));
  c.add(merge(lou), c.ms(0x30383f, { metal: 0.4, rough: 0.6 }));
  c.add(torusAt(fTipF(0.86) + 0.05, 0.007, 0.862, { seg: 72 }), c.ms(0xc9d0d6, { metal: 0.85, rough: 0.3 }));
  c.add(merge([cylAt(0.016, 0.13, 0.80, 0.50, 3.75), cylAt(0.016, 0.13, 0.80, 0.50, 9.75)]), c.mats[c.mats.length - 1]);
})();
