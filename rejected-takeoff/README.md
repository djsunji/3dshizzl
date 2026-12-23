# Startabbruch (Rejected Take-off)

`rejected-takeoff/` (auf Englisch) zeigt die Entscheidung bei V1, mit Bremsenergie und Restpiste, für die Fächer 032 Performance und 070 Operational Procedures (Dejan, 23.12.2026). Reiter Lessons · Stop · Decide · Brakes · Info. Die Berechnung von V1 und den Pistenlängen steht in `startstrecken/`, der Aufbau von Rad, Bremse und Anti-skid in `fahrwerk/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rejected-takeoff](https://djsunji.github.io/3dshizzl/rejected-takeoff/)

- Ein A321neo bricht ab oder startet weiter, ein blaues Vergleichsflugzeug macht es anders. Farbige Bänder neben der Piste zeigen Beschleunigen, Reagieren, Bremsaufbau, volles Bremsen und die Restpiste
- Ein Triebwerksbrand mit Rauch und Feuerschein, Gischt auf nasser Piste, zerbrochene EMAS-Blöcke und Energie, die in Tropfen von einem Glaszylinder in den nächsten fliesst
- Störungen: Triebwerksausfall, Triebwerksbrand, Reifenplatzer, Türmeldung, Konfigurationswarnung, offenes Cockpitfenster und klemmendes Höhenruder, bei frei wählbarer Geschwindigkeit
- Reiter Stop: Reaktionszeit, Autobrake, Pedale, Störklappen, Umkehrschub, Anti-skid, nasse Piste mit trockener V1, Masse, Wind, Temperatur, RESA oder EMAS, dazu Kurve, Energiebilanz und Ablauf
- Reiter Decide: im Cockpit STOP oder GO drücken. Die Übung misst die Reaktionszeit und zeigt, wo das Flugzeug steht
- Reiter Brakes: die Stunde nach dem Halt am aufgeschnittenen Rad, mit glühenden Scheiben, Anzeige im Cockpit, Lüftern und Schmelzsicherungen
- Acht Ansichten, darunter Pistenende, Flügel mit Störklappen, Energiesäulen und Cockpit mit ECAM-Meldungen
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `rejected-takeoff/src/`: `page.html`, `base.css` und `js/` (`06-rto.js` Abbruch, Energie, Wärme und Entscheidungsregel, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-objekte.js` Flugzeuge; `33-piste.js` Bänder, RESA, EMAS, Feuer und Rauch, Rad, Energiesäulen; `40-ablauf.js`; `47-cockpit.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung).

```sh
node rejected-takeoff/src/build.js
node rejected-takeoff/src/pruefen.js
```

`build.js` fügt alles zu `rejected-takeoff/index.html` zusammen. Es nimmt Rahmen und Volumenwolken aus `gemeinsam/`, Startrechnung, Landschaft und Flughafen aus `startschub/`, das Rad aus `fahrwerk/`, Flammen und Rauch aus `triebwerksstart/` und die A321neo aus `a321neo/`. Farben, Belag und Wolken der Landschaft stimmt `build.js` für dieses Modell feiner ab (Liste `FEIN`). Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.RTO3D`; `window.RTO3D_HOLD = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Geschwindigkeiten, Strecken, Verzögerung, Bremsenergie, Temperaturen und Zeiten sind gerundete Lehrwerte aus einer einfachen Rechnung, keine Herstellerdaten. Flughafen und Hügel sind erfunden. Entscheidungsregeln nach dem Takeoff Safety Training Aid der FAA und den Unterlagen von Airbus, Nachweise nach CS 25.101, 25.109 und 25.735, RESA nach ICAO Annex 14, Unfälle nach den Berichten des NTSB (Chicago 2016, Ypsilanti 2017).
