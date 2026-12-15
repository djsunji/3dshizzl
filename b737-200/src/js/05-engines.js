/* ====================== TRIEBWERKE: PRATT & WHITNEY JT8D (aus dem JT8D-Schnittmodell übernommen) ======================
   Die Geometrie kommt aus jt8d-geo.js (window.buildJT8D), dem Schnittmodell der Seite jt8d/: Gondel der 737-200 mit Einlauf,
   Verkleidung, Schubrohr und Schalen-Schubumkehrer, innen 2-stufiger Fan, 4-stufiger Niederdruck- und 7-stufiger Hochdruckverdichter,
   9 Brennkammerrohre, 1-stufige Hochdruck- und 3-stufige Niederdruckturbine, Wellen, Lager und Anbaugeräte.
   Lage: Einlauflippe bei x = XE, Triebwerksachse bei (YE, ±ZE). Im Modell liegt die Lippe bei s = -1,02, darum sitzt der Bausatz bei XE + 1,02. */
const XE = 10.45, YE = -1.59, ZE = 4.25;   // YE: tiefster Punkt der Gondel 0,55 m über Boden (Boeing D6-58325-6, Tabelle 2.3.1: 0,51 bis 0,58 m)
const ENG_URL = '../jt8d/', ENG_NAME = 'The Low-Bypass Turbofan (JT8D)';
const JT_LIP = 1.02;
/* Oberseite der Gondel über der Achse, x ab der Einlauflippe (für den Träger) */
let jtTop = x => 0.6;
/* Wirbelauflöser unter dem Einlauf (Kiespisten-Option der -200), x ab der Lippe */
function vortexGeo() { return merge([rod(V(0.25, -0.60, 0), V(-0.12, -0.80, 0), 0.028, 8), sph(0.034, -0.12, -0.80, 0, 1, 1, 1, 8, 6)]); }

comp({
  id: 'gondel', name: 'Triebwerksgondeln', short: 'Gondel', cat: 'Triebwerke', ata: '71', color: 0xc8cfd6, anchor: [XE + 0.5, YE + 0.9, ZE + 0.5], engine: true,
  text: 'Die schlanke, lange Gondel ist typisch für die 737-200: Der Fan-Kanal läuft über die ganze Länge des Triebwerks bis zur Mischdüse. Vorn liegt der mit Zapfluft enteiste Einlauf, hinten der Schalen-Schubumkehrer. Seine zwei Halbschalen bilden im Flug das Düsenende; zur Schubumkehr schwenken sie hinter die Düse und lenken den ganzen Strahl schräg nach vorn. Die Advanced-Version bekam dafür eine um rund einen Meter verlängerte Gondel. Blendet man die Gondel aus, liegt das JT8D mit allen Stufen frei.',
  facts: [['Länge', 'ca. 6 m mit Schubumkehrer'], ['Einlauf', 'Aluminiumlippe, mit Zapfluft enteist'], ['Schubumkehr', 'Schalen (Target-Typ), ganzer Strahl'], ['Bodenfreiheit', 'ca. 0,5 m']],
  parts: ['Lufteinlauf', 'Gondel und Fan-Kanal', 'Schalen-Schubumkehrer']
});
comp({
  id: 'triebwerk', name: 'Triebwerk Pratt & Whitney JT8D', short: 'JT8D', cat: 'Triebwerke', ata: '72', color: 0x9fb4c8, anchor: [XE + 2.6, YE - 0.1, ZE + 0.9], engine: true,
  text: 'Zwei JT8D, ein Zweiwellen-Mantelstromtriebwerk der ersten Generation mit kleinem Nebenstromverhältnis (rund 1 : 1). Die Niederdruckwelle (N1) trägt den 2-stufigen Fan und 4 weitere Verdichterstufen und wird von 3 Turbinenstufen angetrieben; die Hochdruckwelle (N2) trägt 7 Verdichterstufen und 1 Turbinenstufe. Die Brennkammer besteht aus 9 einzelnen Flammrohren im Ring (Rohr-Ring-Brennkammer). Geregelt wird hydromechanisch über einen Kraftstoffregler, ohne Rechner. Das JT8D ist laut und raucht sichtbar; es war mit über 14 000 Stück eines der meistgebauten Strahltriebwerke.',
  facts: [['Startschub', '64–71 kN (JT8D-9A bis -17)'], ['Nebenstromverhältnis', 'ca. 1 : 1'], ['Stufen', '2 Fan + 4 ND + 7 HD | 1 HD + 3 ND'], ['Brennkammer', '9 Flammrohre (Rohr-Ring)'], ['Regelung', 'hydromechanisch, Schubhebel mit EPR-Anzeige']],
  parts: ['Fan', 'Niederdruckverdichter', 'Hochdruckverdichter', 'Brennkammer', 'Hochdruckturbine', 'Niederdruckturbine', 'Wellen', 'Mischer und Düse']
});
comp({
  id: 'anbau', name: 'Triebwerks-Anbaugeräte', short: 'Anbaugeräte', cat: 'Triebwerke', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.9, YE - 0.6, ZE + 0.5], engine: true,
  text: 'Unten am Fan-Gehäuse treibt ein Getriebe die Geräte an: den Generator mit Konstantdrehzahlgetriebe (CSD), die Hydraulikpumpe von System A, die Kraftstoffpumpe mit hydromechanischem Kraftstoffregler (FCU), den Luftanlasser und die Ölpumpen. Der Anlasser dreht mit Zapfluft von der APU, vom anderen Triebwerk oder von einem Bodenwagen.',
  facts: [['Generator', 'ca. 40 kVA, über CSD auf 400 Hz geregelt'], ['Hydraulikpumpe', 'System A an beiden Triebwerken'], ['Regelung', 'hydromechanischer Kraftstoffregler (FCU)'], ['Anlassen', 'Luftanlasser, Zapfluft von APU, Gegentriebwerk oder Bodenwagen']],
  parts: ['Getriebe', 'Generator mit CSD', 'Hydraulikpumpe', 'Kraftstoffregler', 'Anlasser', 'Öltank']
});
c = comp({
  id: 'pylone', name: 'Triebwerksaufhängung', short: 'Aufhängung', cat: 'Triebwerke', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 2.4, YE + 0.8, ZE + 0.2], engine: true,
  text: 'Anders als bei modernen Jets hängt das JT8D fast ohne Pylon direkt unter dem Flügel: Ein kurzer Träger verbindet die Gondeloberseite mit dem Flügelkasten. So steht die 737 niedrig, und Gepäck lässt sich ohne Hilfsmittel laden. Der Preis: wenig Bodenfreiheit, weshalb spätere 737 mit grösseren Triebwerken abgeflachte Einläufe brauchten. Durch die Aufhängung laufen Kraftstoff, Zapfluft, Hydraulik und Kabel.',
  facts: [['Bauform', 'kurzer Träger, Gondel direkt unter dem Flügel'], ['Leitungen', 'Kraftstoff, Zapfluft, Hydraulik, Elektrik'], ['Folge', 'niedriger Rumpf, geringe Bodenfreiheit der Gondel']],
  parts: ['Träger', 'Verkleidung', 'Brandschott']
});
const MAPE = { inlet: 'gondel', cowl: 'gondel', tailpipe: 'gondel', reverser: 'gondel', agb: 'anbau', start: 'anbau', fcu: 'anbau', oil: 'anbau', fuel: 'anbau', ign: 'anbau', bleed: 'anbau', ai: 'anbau', sens: 'anbau', fire: 'anbau', mounts: 'pylone' };
/* Was man bei geschlossener Gondel nicht sieht; Nasenhaube, Fan, Konus und die Kanalwände bleiben sichtbar (durch Einlauf und Düse) */
const ENG_OPEN = ['dome', 'inletcase', 'fan', 'fancase', 'fanexit', 'cone', 'exhcase', 'ductout', 'ductin', 'inlet', 'cowl', 'tailpipe', 'reverser'];
const ENG_SHADOW = ['inlet', 'cowl', 'reverser'];
const ENG = [];
SIDES.forEach(side => {
  const E = window.buildJT8D(DPR); E.no = side > 0 ? 1 : 2; E.side = side; ENG.push(E);
  jtTop = x => E.naR(x - JT_LIP, 0);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE + JT_LIP, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  /* Flügelanschluss des Schnittmodells entfällt, der Träger unten ersetzt ihn */
  const pl = E.byId.pylon; if (pl) { E.root.remove(pl.g); E.comps.splice(E.comps.indexOf(pl), 1); delete E.byId.pylon; }
  /* Gondelhaut in der Lackierung (Nachtblau), Lippe bleibt blank */
  ['inlet', 'cowl'].forEach(id => { const ec = E.byId[id], c0 = new T.Color(ec.color).convertSRGBToLinear(); ec.mats.forEach(m => { if (Math.abs(m.color.r - c0.r) + Math.abs(m.color.g - c0.g) + Math.abs(m.color.b - c0.b) < 1e-4) { m.color.set(NIGHT).convertSRGBToLinear(); m.metalness = 0.1; m.roughness = 0.4; } }); });
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g); ec.g.visible = true; ec.inner = ENG_OPEN.indexOf(ec.id) < 0;
    const nm = ec.name + ' · Triebwerk ' + E.no + (side > 0 ? ' (links)' : ' (rechts)'), sh = ENG_SHADOW.indexOf(ec.id) >= 0;
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
  const vd = new T.Mesh(vortexGeo(), byId.gondel.m(0xc0c5ca, { metal: 0.8, rough: 0.3 })); vd.position.set(XE, YE, ZE * side); byId.gondel.g.add(vd);
  vd.traverse(o => { o.userData.sub = 'Wirbelauflöser am Einlauf (Kiespisten-Satz) · Triebwerk ' + E.no; });
});
(function () {
  /* Verkleidung von der Gondeloberseite bis an die Flügelunterseite */
  const lowY = x => { const le = W.le(ZE), ch = W.ch(ZE), f = (x - le) / ch; return f <= 0 ? W.yr(ZE) - 0.02 + Math.min(0.3, -f * 0.6) * 0 : foilPt(W, ZE, Math.min(f, 0.98), -1)[1]; };
  const secs = stepsBy(1.1, 5.0, 0.1).map(s => { const x = XE + s, top = Math.max(lowY(x) + 0.04, YE + jtTop(s) + 0.03); return { x, y0: YE + jtTop(s) - 0.06, y1: top, w: s < 1.6 ? lerp(0.03, 0.22, sstep(1.1, 1.6, s)) : s > 4.4 ? lerp(0.22, 0.04, sstep(4.4, 5.0, s)) : 0.22, z: ZE }; });
  c.add(both(loft(secs, 3, 20)), c.m(0xc6ccd2, paint({ rough: 0.45 })), null, 'Träger und Verkleidung');
})();
