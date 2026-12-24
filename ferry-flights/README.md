# Ferry Flights

`ferry-flights/` (Seitentitel «Ferry Flights», auf Englisch) zeigt aus 032 Performance und 070 Operational Procedures, wie ein defektes Flugzeug ohne Passagiere zur Reparatur nach Hause fliegt: eine Boeing 747-8 mit drei Triebwerken und eine A321neo mit ausgefahrenem Fahrwerk (Dejan, 24.12.2026). Reiter Lessons · Take-off · Gear · Route · Practice · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ferry-flights](https://djsunji.github.io/3dshizzl/ferry-flights/)

- Start der 747-8 mit drei Triebwerken: die zwei symmetrischen zuerst auf vollen Schub, das dritte passend zur Geschwindigkeit
- Pfeile für den Schub und Bögen für die Drehung: rot drehen die Triebwerke, blau halten Seitenruder und Bugräder dagegen
- Seitenwind, Masse, nasse Piste, stehendes oder drehendes Triebwerk, Ausfall eines zweiten Triebwerks
- Sicherungsstifte mit roten Fahnen an allen drei Beinen, Flug mit Fahrwerk unten neben dem normalen Flug
- Europakarte mit scharfem Relief, Meerestiefe und Dunst: Reichweite, Gipfelhöhe und der Weg um die Alpen
- Permit to fly und die Erlaubnis der Staaten auf dem Weg
- Übung: Schubhebel, Seitenruder und Bugräder selbst bedienen, mit Bewertung
- Echte Fälle: DC-8 in Kansas City 1995 und Hapag-Lloyd 3378 im Jahr 2000
- 27 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `ferry-flights/src/`: `page.html`, `base.css` und `js/` (`03-hoehen.js` höchste Geländepunkte je 25 km; `06-ferry.js` Rechenkern für Start, Flug und Strecken, auch mit `node` nutzbar; `10-basis.js`; `21-licht.js` Sonne, Himmel, Wasser und Spiegelungen; `33-bild.js` Flugzeuge, Pfeile, Abgasstrahl, Stifte; `42-ablauf.js` abspielen und Übung; `45-karte.js` Europakarte; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node ferry-flights/src/build.js
node ferry-flights/src/pruefen.js
```

`build.js` fügt alles zu `ferry-flights/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, die Szene aus `seitenwind/` und `vogelschlag/`, die Karte aus `free-route-airspace/`, die Flugzeuge aus `b747-8/` und `a321neo/`. Nach Änderungen dort muss diese Seite neu gebaut werden. Die Luftbilder lädt die Seite aus `vogelschlag/`, die Höhenkarte aus `free-route-airspace/`. Das Kartenbild `relief.webp` liegt hier und kommt aus `ferry-flights/werkzeug/relief.py` (Höhen und Meerestiefe aus den AWS Terrain Tiles, Farbe des Landes aus der Karte von `free-route-airspace/`). `ferry-flights/werkzeug/hoehen.py` hat die Höhendaten aus den AWS Terrain Tiles berechnet und ist nur bei einem neuen Gebiet nötig. Für automatische Prüfungen gibt es `window.FERRY`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Geprüfte Quellen: 14 CFR 91.611 (Ferry mit einem Triebwerk ausser Betrieb), Unterlagen von BA Virtual zum Dreimotoren-Start der 747-400, NTSB DCA95MA020 (DC-8, Kansas City, 16.2.1995), Berichte zu Hapag-Lloyd 3378 (12.7.2000), EASA-Seiten zum Permit to fly nach Part 21 Subpart P und Artikel 40 des Abkommens von Chicago. Nicht mit einer Quelle bestätigt: dass die Sicherungsstifte während des ganzen Flugs stecken bleiben und dass das Permit einen Weg in Landnähe verlangen kann. Lehrwerte sind alle Massen, Schubwerte, Geschwindigkeiten, Strecken und Treibstoffmengen und die Antworten der Staaten: dass Serbien ablehnt, ist nur ein Beispiel.
