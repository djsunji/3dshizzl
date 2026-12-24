# Triebwerksöl und Lager (Engine Oil & Bearings)

`engine-oil/` (Seitentitel «Engine Oil & Bearings», auf Englisch) zeigt den Weg des Öls durchs Triebwerk, was es im Lager tut, wie es in der Lagerkammer bleibt und was Druck, Temperatur und Späne verraten, für das Fach 021 Airframe & Systems (Dejan, 24.12.2026). Reiter Lessons · Engine · Bearing · Sump · Checks. Der Ölkreislauf mit Pumpe, Überdruckventil, Filter und acht Störungen steht in `triebwerksstart/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/engine-oil](https://djsunji.github.io/3dshizzl/engine-oil/)

- Der Regler unten rechts im Bild ändert je nach Teil Drehzahl, Temperatur, Stunden oder Uhrzeit
- Reiter Engine: das LEAP-1A aufgeschnitten mit sechs Lagern in drei Kammern, Zulauf, Rücklauf und Entlüftung; dazu der Kreislauf mit Tank und Kühler als kalter oder heisser Tank und dem Ölverbrauch
- Reiter Bearing: Kugel- und Rollenlager aufgeschnitten (Schub, Gewicht, wachsende Welle, Öl durch Düsen oder durch die Welle, Keramikkugeln, Lager ohne Öl), Ölfilm unter dem Mikroskop, Quetschöldämpfer mit Unwucht
- Reiter Sump: Lagerkammer mit Labyrinth- und Kohledichtung, Sperrluft, Ölabscheider und Rückförderpumpe; gesund, zu wenig Luft, verschlissen, Entlüftung zu, Pumpe steht, verkokte Düse
- Reiter Checks: ein Lager geht langsam kaputt (Labor, Magnet, Cockpit) und Eastern 855 vom 5.5.1983 als Zeitregler
- 29 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `engine-oil/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Zähigkeit, Ölfilm, Kugelkräfte, Dehnung, Dämpfer, Lagerkammer, Wärme, Verbrauch, Verschleiss und Eastern 855, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `28-bauteile.js`, `29-optik.js`, `35-flammen.js` Licht und Formen aus `brennkammer/`; `36-punkte.js` Öltropfen; `40-triebwerk.js` LEAP-1A mit Ölleitungen; `42-lager.js`; `44-film.js`; `46-daempfer.js`; `48-kammer.js`; `50-tank.js`; `52-spaene.js`; `54-e855.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Anzeigen, Bedienung).

```sh
node engine-oil/src/build.js
node engine-oil/src/pruefen.js
```

`build.js` fügt alles zu `engine-oil/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und das Triebwerk aus `a321neo/leap1a-geo.js`. Für automatische Prüfungen gibt es `window.OIL3D`: `OIL3D.hold(true)` hält die Schleife an, `OIL3D.step(dt, n)` rechnet weiter, `OIL3D.act('st:vent')` drückt einen Knopf.

## Quellen

- EASA TCDS E.110 (LEAP-1A): Öl höchstens 140 °C, 155 °C für 15 Minuten, mindestens 19 °C für Startleistung, Anlassen ab −40 °C, höchstens 14 Sekunden unter Mindestdruck
- Lernkarten zum LEAP-1A (Brainscape): Lager 1 bis 5, Kammern A, B und C, Keramikkugeln im Lager 3, Entlüftung am Heckkonus, Eductor-Ventil
- ExxonMobil, Tech Topics: rund 90 % Wärme abführen, 5 bis 10 % Reibung, 2 bis 3 % Dichten und Reinigen; Eisen mit Chrom weist auf ein Lager
- Datenblatt Mobil Jet Oil II: 27,6 mm²/s bei 40 °C, 5,1 bei 100 °C, 11 000 bei −40 °C
- FAA, Aviation Maintenance Technician Handbook Powerplant, Kapitel 6: Trockensumpf, Rückförderpumpen, Feinsiebe vor den Düsen, Luftabscheider, Magnetstopfen
- US-Patent 5344239: Spalt des Quetschöldämpfers rund 0,25 mm
- 14 CFR 121.374: Ölverbrauch überwachen, nicht dieselbe Arbeit an beiden Triebwerken
- NTSB AAR-84/04, Eastern Air Lines 855, Miami 5.5.1983: Uhrzeiten, Ölmengen, fehlende Dichtringe, 12 frühere Fälle

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Alles läuft in Zeitlupe, Spalte und Ausschläge sind stark vergrössert. Die Bahnen der Punkte sind gezeichnet, nicht simuliert. Lehrwerte sind: Dicke des Ölfilms, Drücke in der Lagerkammer, das Lager ohne Öl (fest nach 40 Sekunden), Ölverbrauch, Temperaturen im Kreislauf, Kugelgrösse und Kugelkraft, die Kurve des Dämpfers, der Verlauf des Lagerschadens in Stunden sowie die Lage der Ölleitungen im LEAP-1A.
