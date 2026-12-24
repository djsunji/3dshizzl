# Versteckte Schäden in Verbundwerkstoffen (Hidden Composite Damage)

`hidden-composite-damage/` (Seitentitel «Hidden Composite Damage», auf Englisch) zeigt, warum ein Schlag auf Carbon aussen fast nichts und innen viel hinterlässt, für das Fach 021 Airframe & Systems (Dejan, 24.12.2026). Reiter Lessons · Impact · Fuselage · Inspect · Repair. Wie Carbon hergestellt wird, steht in `bauweise/`, Lasten und Ermüdung von Metall in `struktur/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hidden-composite-damage](https://djsunji.github.io/3dshizzl/hidden-composite-damage/)

- Der Regler unten rechts im Bild ändert je nach Teil Zeit, Last, abgesuchte Fläche, Arbeitsschritt oder Kategorie; daneben Abspielen und Pause
- Reiter Impact, «The blow»: Platte aus 32 Lagen, aufgeschnitten oder mit auseinandergezogenen Lagen; Schraubenschlüssel, Hagelkorn oder Stein mit wählbarer Energie; zum Vergleich Aluminium und Wabe; wahre Dicke und Delle nach einem Tag
- Reiter Impact, «The load afterwards»: die Platte wird zusammengedrückt, die losen Lagen beulen aus und brechen; vier Schadensgrössen gegen Limit Load und Ultimate Load
- Reiter Fuselage, «The piece»: Bandlader gegen den Rumpf der A350, von aussen, innen, nahe und von der Seite; Tempo und Stossfänger wählbar, Haut durchsichtig
- Reiter Fuselage, «Whole aircraft»: die fünf Schadenskategorien an der A350-900
- Reiter Inspect: Platte mit drei Schäden, absuchen mit Lampe, Klopfhammer (mit Ton), Ja/Nein-Gerät, Ultraschall oder Wärmebild; Antippen setzt das Gerät
- Reiter Repair: geklebte Reparatur in sieben Schritten mit wählbarer Schäftung, oder geschraubte Platten
- 28 Lektionen, je mit Watch, Try it, «Exam tip» und Frage; zwei Fälle: MD-83 in Seattle 2005 und Air Transat 961

## Bauen

Die Quellen liegen in `hidden-composite-damage/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Schlag, Ablösung, Restfestigkeit, Bandlader, Prüfverfahren und Schäftung, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js` Licht und Formen aus `blade-off/`; `32-kulisse.js` Werkstatt und Vorfeld als Hintergrund und Spiegelung, Holzbank, Beton; `40-platte.js` Platte, Wabe, Schlagkörper und Presse; `50-rumpf.js` Rumpf aussen, Struktur innen, Bandlader und A350; `60-lektionen.js`; `60-pruefen3d.js` Prüfplatte, Geräte und Reparatur; `70-start.js` Ansichten, Diagramme und Bedienung).

```sh
node hidden-composite-damage/src/build.js
node hidden-composite-damage/src/pruefen.js
```

`build.js` fügt alles zu `hidden-composite-damage/index.html` zusammen und nimmt den Rahmen und die A350 (`flugzeug-auszug.js`) aus `gemeinsam/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.HCD3D`: `HCD3D.hold(true)` hält die Schleife an, `HCD3D.step(dt, n)` rechnet weiter, `HCD3D.act('J:35')` drückt einen Knopf.

## Quellen

- EASA AMC 20-29: fünf Schadenskategorien, BVID, Ultimate Load mit unentdecktem Schaden, Limit Load beim Versagen einer Klebung
- Journal of Composites Science 2021, 5(11), 296: 35 J auf 4 mm geben eine Delle von 0.29 mm, nach 24 Stunden 0.24 mm, rund 40 % weniger Druckfestigkeit; Grenze für BVID 0.3 mm
- UC San Diego und FAA, Versuche mit stumpfem Stoss auf ganze Rumpfplatten: zuerst Klammern, dann Spante, Ablösung der Stringer, Haut von aussen ohne sichtbaren Schaden
- Airbus Safety First: Schäden an der A350, Ja/Nein-Ultraschall für die Line
- FAA AC 43-214A: Trocknen unter dem Siedepunkt, Klopftest nur für dünne Häute, Grenze für geklebte Reparaturen
- NTSB und Aviation Safety Network, 26.12.2005 (MD-83, Seattle): nicht gemeldete Berührung, Druckverlust auf rund 26 000 ft
- TSB A05F0047 (Air Transat 961, A310): Seitenruder verloren, Klopftest hatte an einem anderen Ruder eine Ablösung nicht gefunden

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Lehrwerte sind alle Kurven ausser den genannten Versuchen: Schaden je Energie, Dellen von Hagel und Stein, Aluminium und Wabe, Bruchlasten, Tempo, bei dem Klammern, Spante, Stringer und Haut brechen, Grenzen der Prüfverfahren, Festigkeit der Schäftung und Temperaturverlauf. Rumpfstück, Klammern und Stringer sind vereinfacht, die Dicke der Platte ist fünffach, bei der Reparatur zehnfach gezeichnet. Gezeichnet sind 16 Lagen, jede steht für zwei. Die MD-83 ist aus Metall; das Modell zeigt dazu die A350. Was am Flugzeug gilt, steht im Structural Repair Manual.
