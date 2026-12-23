# Radar Vectors und PAR: der Lotse führt bis zur Piste (Radar Vectors & PAR)

`radar-vectors/` (Seitentitel «Radar Vectors & PAR», auf Englisch) zeigt für das Fach 062 Radio Navigation, wie ein Lotse ein Flugzeug mit Radar und Stimme führt: Radarkurse zum ILS, Anflug mit Rundsichtradar (SRA) und Präzisionsanflug mit PAR (Dejan, 23.12.2026, Nummer 13 der Liste). Wie Radar selbst funktioniert, steht in `radar/`, die Reihenfolge mehrerer Flugzeuge in `arrival-sequencing/`. Reiter Lessons · Vector · Talkdown · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/radar-vectors](https://djsunji.github.io/3dshizzl/radar-vectors/)

- Vektor heisst Steuerkurs: Kurs und Weg über Grund bei Wind. Mindesthöhen je Sektor als farbige Decken über dem Gelände, dazu ein sehr kalter Tag mit falscher Höhenanzeige.
- Zum Endanflug: Muster, Winkel von 20° bis 90° mit gerechnetem Überschiessen, Gleitweg von unten oder von oben, Führung quer durch die Achse.
- SRA: Entfernung und Sollhöhe, Ende bei 2, 1 oder ½ NM, ein Radarbild alle vier Sekunden.
- PAR: Azimut- und Höhenstrahl, zweiteiliger Schirm mit gespreiztem Nahbereich, Abdeckung 20° × 7° × 9 NM, zulässiger Fehler als Rahmen um das Flugzeug.
- Talkdown: Ablauf, Sinkrate, Wind, Entscheidungshöhe in Wolken, Stille im Funk, Ausfall des Höhenteils, Vergleich mit ILS. Die Ansagen kommen aus der Rechnung und lassen sich vorlesen (aus, bis man sie einschaltet).
- Zwei Spiele: selber mit Kursen und Höhen zum ILS führen, selber das PAR sprechen. Beide werden bewertet.
- 22 Lektionen in fünf Gruppen und Übungsfragen nach Thema. A321neo aus `a321neo/`, Wolken als Volumenwolken, Gelände in wahrer Höhe.

## Bauen

Die Quellen liegen in `radar-vectors/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flug, Lotse, Radar, Spiele und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz; `28-antennen.js` PAR und Rundsichtradar; `30-objekte.js` Flugzeug; `32-signale.js` Strahlen, Abdeckung, Sektoren und Wege; `35-wolken.js`; `40-anzeige.js` Radarschirme; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menüs, Bildschleife). `build.js` hängt A321neo, Volumenwolken und den Rahmen an.

```sh
node radar-vectors/src/build.js
node radar-vectors/src/pruefen.js
```

baut `radar-vectors/index.html` und prüft den Rechenkern (rund 629,000 Einzelprüfungen). Im Browser steht `window.RVP` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Regeln zum Führen, zum SRA und zum PAR nach (EU) 2017/373, ATS.TR.155 mit AMC und GM, Ergänzungen zum Ablauf des Talkdowns aus FAA Order 7110.65, Kapitel 5.

Nicht im Original nachgelesen, sondern aus dem Gedächtnis: die Werte aus ICAO Annex 10 (Abdeckung, 0.6 % und 0.4 %, Bilderneuerung, Standort des PAR) sowie dass der Lotse für die Hindernisfreiheit und die Kältekorrektur der zugewiesenen Höhen zuständig ist. Die Minima (PAR 200 ft, SRA 250, 300 und 350 ft) stammen aus einer Zweitquelle.

Vereinfacht: Der Lotse ist ein Regler, die Pausen und Korrekturen sind Lernwerte. Die PAR-Strahlen schwenken langsamer als in Wirklichkeit. Das Flugzeug ist aus der Ferne vergrössert gezeichnet. Rechtweisend und missweisend sind gleich. Waldau, Sektoren und Mindesthöhen sind erfunden.
