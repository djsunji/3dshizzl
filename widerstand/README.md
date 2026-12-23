# Schädlicher Widerstand (Parasite Drag)

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/widerstand](https://djsunji.github.io/3dshizzl/widerstand/)

`widerstand/index.html`, Fach 081. 23 Lektionen in sechs Gruppen (Parasite drag, Form drag, Friction drag, Interference drag, Real aircraft, Drag and speed), dazu vier freie Reiter: **Shape** (Körper im Rauchkanal, Schlankheit, Wind), **Skin** (Grenzschicht, Oberfläche, Länge), **Joints** (Flügel und Rumpf, Verkleidung, Flügellage) und **Aircraft** (Fahrwerk, Radverkleidungen, Bremsklappen, Schmutz, Widerstandskurve).

- **Orte:** ein Rauchkanal mit Platte, runder Stange, Strebe und Draht, eine Platte mit sichtbarer Grenzschicht, ein Modell aus Flügel und Rumpf mit Wollfäden und drei Flugzeuge im grossen Windkanal.
- **Rechnung** (`src/js/05-rechnen.js`, ohne Browser prüfbar): Die Strömung im Rauchkanal läuft live mit (Lattice-Boltzmann, zweidimensional). Rauch und Druckfarben stammen daraus. Die Zahlen für den Widerstand kommen dagegen aus bekannten Beiwerten und Formeln: Platte 2.0, runde Stange 1.2, Strebe nach Hoerner, Reibung nach Blasius und Prandtl-Schlichting.
- **Flugzeuge:** Cessna 172, DA42 und A321neo aus dem Repo. Halle, Rauchfäden und Diagramme kommen aus `steuerung/` und `winglets/`.
- **Vereinfacht:** Die Rechnung läuft bei viel kleinerer Reynoldszahl als in Wirklichkeit. An schlanken Körpern gleitet die Haut deshalb mit, und die Luft dahinter ist zäher. Das ersetzt die dünne turbulente Grenzschicht und hält die Strömung an. Die Grenzschicht ist 6-fach dicker gezeichnet. Die Rauchfäden um die Flugzeuge folgen nur der Form und sind nicht gerechnet. Interferenzwiderstand und die Anteile der Flugzeuge sind gerundete Lehrwerte, keine Herstellerdaten.
- **Quellen:** [NASA TN D-8206](https://ntrs.nasa.gov/citations/19760019077) (Flugzeuge im Dienstzustand mit rund 66 % mehr Widerstand als abgedichtet), [Smithsonian zum grossen Windkanal in Langley](https://airandspace.si.edu/stories/editorial/sleeker-and-faster-impact-full-scale-wind-tunnel) (Brewster XF2A, April 1938, von 250 auf 281 mph).

Bauen: `node widerstand/src/build.js`, prüfen: `node widerstand/src/pruefen.js` (195 Prüfungen, rund 20 Sekunden). Nach Änderungen an den drei Flugzeugen, an `steuerung/src/js/`, an `winglets/src/js/` oder an `gemeinsam/` neu bauen. Für Tests steht `window.PDR` bereit: `PDR.stop = true` hält die Bildschleife an, `PDR.frame(jetzt, dt)` zeichnet ein Bild, `PDR.openLesson(k, schritt)` öffnet eine Lektion, `PDR.act(code)` drückt einen Knopf.
