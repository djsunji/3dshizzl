# CPDLC und ACARS (CPDLC & ACARS)

`datalink/` (Seitentitel «CPDLC & ACARS», auf Englisch) zeigt für die Fächer 062 und 022, wie Lotse, Cockpit und Airline sich schreiben statt sprechen: Freigaben als Text auf einem Flug Zürich – New York (Dejan, 22.12.2026, «Freigaben als Text statt über Funk»). Reiter Lessons · Links · Talk · Practice. Sprechfunk steht nicht hier, sondern in Dejans Funktrainer. ADS-C und Überwachung stehen in `adsb/`, die Ausbreitung der Funkwellen in `funk/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/datalink](https://djsunji.github.io/3dshizzl/datalink/)

- Erdkugel mit der Strecke, acht Zentralen, VHF- und HF-Stationen, geostationären und 66 Iridium-Satelliten. Jede Nachricht wandert als Licht über ihren wirklichen Weg (Station oder Satellit, Rechner des Anbieters, Zentrale), mit Laufzeit
- Abdeckung von VHF, SATCOM und HF, Wahl des Funkwegs durch den Rechner an Bord, Ausfall einzelner Funkgeräte
- Cockpit der A321neo: DCDU mit bedienbaren Tasten, MCDU (Anmeldung, Verbindung, Anfragen, Airline), Leuchte «ATC MSG». Durchsichtiges Flugzeug mit Rechner, Funkgeräten und Antennen
- Bildschirm des Lotsen mit Karte und Nachrichtenfenster zum Selbersenden
- Ablaufbild «wer sendet wann» und Höhenprofil zur bedingten Freigabe
- Anmeldung (auch mit falscher Flugnummer), Current und Next Data Authority, CONTACT und MONITOR, WILCO/UNABLE/STANDBY, 100-s-Frist, RCP 240, verspätete Nachricht, Ausfall, Notfall
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen, auch gerechnete

## Bauen

Die Quellen liegen in `datalink/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern und `06-fragen.js` Fragen, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `30-erde.js` Erde, Stationen, Satelliten, Wege; `32-flugzeug.js` A321neo, DCDU, Geräte an Bord; `40-anzeigen.js` Bildschirme im Cockpit, Ablaufbild, Lotsenbildschirm; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Menüs).

```sh
node datalink/src/build.js
node datalink/src/pruefen.js
```

`build.js` fügt alles zu `datalink/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und das Flugzeug aus `a321neo/`. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite `navigationsglobus/earth.webp`, `navigationsglobus/land.js` und `gnss/earth-water.webp`. Für automatische Prüfungen gibt es `window.DLK`; `window.DLK_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Vereinfacht sind:

- Grenzen der Zentralen (Längengrade entlang der Strecke), Zahl und Orte der Bodenstationen, Lage der Satelliten. Flugnummer, Frequenzen und Nachrichten sind Beispiele
- Laufzeiten sind Lehrwerte (VDL Mode 2 2 bis 4 s, VHF ACARS 4 bis 8 s, SATCOM 8 bis 15 s, HF 55 bis 95 s je Richtung)
- Die beiden DCDU liegen im Modell zwischen den MCDU. Im Flugzeug sitzen sie darüber, eine vor jedem Piloten. Lage der Antennen und Geräte an Bord ungefähr
- Das Flugzeug hat ATN B1 und FANS 1/A zugleich. Das Gebiet «North Atlantic» auf der Kugel ist grob gezeichnet, ohne die Ausnahmen

Quellen: ICAO Doc 4444 und Doc 10037 (GOLD), NAT Doc 007 (V.2026-1), NAT Data Link Guidance v19.1, Eurocontrol LINK 2000+ Guidance v5, Verordnung (EU) 2023/1770, SKYbrary, FAA AIP, CASA (RCP 240, RSP 180), Studie des Volpe Center zu CPDLC-Fehlern, OPSGROUP (Ausnahmen, Freigabe mit überlesenem «AT»). Aus allgemeinem Wissen ohne eigene Quelle: Flugplancode J4, Orte der HFDL-Stationen und Satelliten-Bodenstationen, Aufteilung VHF 1 bis 3.
