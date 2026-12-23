# Unreliable Airspeed: falsche Fahrt, Fliegen nach Lage und Schub (Pitch, Thrust & Three Sources)

`unreliable-airspeed/` (Seitentitel «Unreliable Airspeed: Blocked Probes & Flying by Pitch and Thrust», auf Englisch) zeigt für 022 Instrumentation und 070 Operational Procedures, wie eine verstopfte Sonde die Anzeigen verfälscht und wie man eine A321neo ohne Fahrtanzeige sicher fliegt (Dejan, 23.12.2026). Reiter Lessons · Fly · Probes · Power · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/unreliable-airspeed](https://djsunji.github.io/3dshizzl/unreliable-airspeed/)

- Drei unabhängige Luftdatensysteme (Kapitän, Copilot, Standby) mit Leitungen von der Sonde bis zur Anzeige. Jedes rechnet Fahrt und Höhe aus seinen eigenen zwei Drücken, die falschen Anzeigen entstehen also von selbst
- Reiter Probes: aufgeschnittenes Pitotrohr neben dem Bug. Eis mit offenem oder verstopftem Ablaufloch, Eiskristalle, vergessene Hülle, abgeklebte statische Öffnungen; dazu steigen, sinken, schneller, langsamer
- Reiter Fly: sechs Situationen (Hüllen beim Start, eine Sonde verstopft, zwei falsch und eine richtig, Eiskristalle auf FL350, alle Fahrten fallen auf null, statische Öffnungen abgeklebt). Selbst fliegen mit Coach und Auswertung, nach Lehrbuch, mit typischem Fehler oder beides im Vergleich
- Reiter Power: Pitch und N1 einstellen und raten, welche Fahrt sich einstellt
- Reiter Practice: aus drei Fahrten und der Pitch-und-Schub-Tabelle die falsche Quelle finden, dazu 17 Prüfungsfragen
- Ansichten: von hinten, von der Seite, Sonden am Bug, Kapitänssitz mit eigener Anzeige für jede Quelle, ganzer Flugweg mit der Höhe, die der Höhenmesser glaubt
- 20 Lektionen in fünf Gruppen (Where the speed comes from, What goes wrong, Recognise it, React, Traps from real accidents), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `unreliable-airspeed/src/`: `page.html`, `base.css` und `js/` (`06-luftdaten.js` Drücke, Sonden, Abstimmung der Rechner, Situationen, Piloten und Auswertung; `10-basis.js` Zustand; `31-sonde.js` Sonden am Bug, Leitungen, Schnittmodell, Cockpit; `32-bild.js` Pfeile und Flugweg; `40-anzeigen.js` PFD und Verlauf; `50-ablauf.js` Ablauf; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung). `flug-auszug.js` schneidet die Flugrechnung aus `upset-recovery/`.

```sh
node unreliable-airspeed/src/build.js
node unreliable-airspeed/src/pruefen.js
```

`build.js` fügt alles zu `unreliable-airspeed/index.html` zusammen und holt die A321neo aus `a321neo/`, Flugrechnung und Abzüge der Zelle aus `upset-recovery/`, Bühne und Welt aus `warnsysteme/`, den Sidestick aus `fly-by-wire/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` prüft ohne Browser die Anzeigen bei jeder Verstopfung, alle Situationen, 400 Übungstafeln und die Lektionen. `window.UNRSPD` steht für Tests immer zur Verfügung.

## Quellen

- Erste Werte 15° TOGA, 10° CLB, 5° CLB der A320-Familie: [flyawaysimulation.com](https://flyawaysimulation.com/) und Lernkarten auf [brainscape.com](https://www.brainscape.com/) (keine Herstellerunterlage)
- [Air France 447](https://en.wikipedia.org/wiki/Air_France_Flight_447), [Birgenair 301](https://en.wikipedia.org/wiki/Birgenair_Flight_301), [Aeroperú 603](https://en.wikipedia.org/wiki/Aeroper%C3%BA_Flight_603)
- Brisbane 2018, Airbus A330 mit Hüllen auf den Sonden: ATSB AO-2018-053
- Digital backup speed und BUSS: Airbus, [Safety first](https://safetyfirst.airbus.com/)

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Es gelten die Verfahren des Betreibers und des Herstellers. Pitch, N1 und Fahrten sind Lehrwerte dieses Modells (72 t), keine Tabellenwerte von Airbus. Wie stark die Fahrt bei Eiskristallen springt, ist erfunden. Die Unfall-Lektionen zeigen das Prinzip mit einer A321neo und stellen die Flüge nicht nach. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
