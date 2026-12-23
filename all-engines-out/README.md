# Alle Triebwerke aus (All Engines Out)

`all-engines-out/` (Seitentitel «All Engines Out», auf Englisch) zeigt für das Fach 070 Operational Procedures, was ein Airliner ohne Schub kann: Ein A321neo verliert über dem Atlantik beide Triebwerke und gleitet bis zur Piste von Lajes auf Terceira oder aufs Wasser (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 2). Die Notlandung mit dem Kleinflugzeug zeigt `notlandung/`, die Evakuierung nach der Wasserung `notfall/`, den Ausfall in Vulkanasche `vulkanasche/`, den Triebwerksstart am Boden `triebwerksstart/`. Reiter Lessons · Glide · Low · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/all-engines-out](https://djsunji.github.io/3dshizzl/all-engines-out/)

- Die ersten Minuten: Nase senken, was dunkel wird, die Ram Air Turbine am durchsichtigen A321neo mit dem blauen Hydrauliksystem, Wiederstart mit Fahrtwind (280 kt) oder mit der APU (Green Dot), steigende Kabinenhöhe.
- Wie weit: Green Dot, schwer oder leicht, Wind, NM je 1,000 ft. Ein Kreis auf dem Meer zeigt die Reichweite, Ringe über der Insel die nötige Höhe.
- Ankommen ohne Schub: Key Point, Vollkreis, längerer Endanflug, Fahrwerk durch Schwerkraft, steiler Endteil, Anhalten nur mit dem Bremsspeicher.
- Tief und ohne Piste: Ausfall nach dem Start in 2,000 bis 10,000 ft, sofort oder nach 15 und 35 Sekunden, umkehren oder geradeaus, Wasserung entlang oder quer zur Dünung.
- Drei echte Flüge: Air Transat 236, der Gimli Glider, US Airways 1549.
- «Fly»: vier Startpunkte, ein Versuch, von Hand bis zur Piste mit Wertung.
- Cockpit des A321neo mit PFD, ECAM und Hydraulikseite. Echte Insel und echte Piste in natürlicher Höhe. Wolken als Volumenwolken.
- 26 Lektionen in fünf Gruppen und Übungsfragen nach Thema.

## Bauen

Die Quellen liegen in `all-engines-out/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Gleitflug, Bahnplanung, Selberfliegen und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`; `22-welt.js` Meer, Terceira, Piste; `30-flugzeug.js` A321neo, Cockpit, Turbine; `32-bild.js` Bahn, Reichweite, Höhenringe; `35-wolken.js`; `40-anzeige.js` Anzeigen und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen und Fliegen; `70-start.js`). `build.js` hängt die A321neo mit Kabine, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node all-engines-out/src/build.js
node all-engines-out/src/pruefen.js
```

baut `all-engines-out/index.html` und prüft den Rechenkern (1,162 Einzelprüfungen: Gleitzahlen gegen die Checkliste, Bahnen, Landungen, Wasserungen, Selberfliegen, Fragen, Lektionen). Im Browser steht `window.AEO` für Tests bereit.

`azoren-daten.js`, `terceira.webp` und `terceira-land.webp` erzeugt `werkzeug/gelaende.py` aus dem Copernicus-Höhenmodell GLO-30 und Bildern von Sentinel-2 (25.8.2026, Wolkenlücken aus dem 1.9.2025 und 2.8.2026).

## Hinweis

Lernmodell, nicht für den Betrieb. Es gilt immer das QRH und das Operations Manual des Betreibers.

Quellen: Gleitwerte 2 NM (280 kt), 2.5 NM (Green Dot) und 1.6 NM (CONF 2, Fahrwerk unten) je 1,000 ft nach dem Airbus-QRH «ALL ENG FAIL», zitiert in einer [Masterarbeit der Universität Lund](https://lup.lub.lu.se/student-papers/record/9062511/file/9062645.pdf); Wiederstart nach Airbus Safety First, [«Engine relight after an all-engine flameout»](https://safetyfirst.airbus.com/engine-relight-after-an-all-engine-flameout/amp); Air Transat 236 nach dem Bericht der GPIAA; US Airways 1549 nach dem Bericht der NTSB; Gimli nach öffentlichen Darstellungen von Air Canada 143; Piste 15/33 nach dem AIP Portugal (LPLA). Die 140 kt für den Notgenerator und die Punkte zu Fahrwerk und Wasserung stammen aus Pilotenforen und Typennotizen, nicht aus einem Airbus-Dokument.

Lehrwerte sind Masse 70 t, die Formel für Green Dot, die Grenzen der Wiederstart-Bereiche, die APU-Grenze FL250, das Kabinenleck von 640 ft/min, 30 Minuten Batterie, die Umkehrhöhe von rund 5,500 ft, Bremsweg, Dünung und das Verhalten beim Aufsetzen auf dem Wasser. Von weitem ist das Flugzeug grösser gezeichnet.

Gelände: © DLR e.V. 2010-2014 und © Airbus Defence and Space GmbH 2014-2018, bereitgestellt im Rahmen von COPERNICUS durch die Europäische Union und die ESA. Bild: enthält veränderte Copernicus-Sentinel-Daten 2025 und 2026.
