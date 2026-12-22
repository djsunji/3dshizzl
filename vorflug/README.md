# Vorflug, Lichter und Abfangen (Rules of the Air)

`vorflug/` (Seitentitel «Rules of the Air», auf Englisch) zeigt für das Fach 010 Air Law, wer in der Luft ausweicht, wie man Positionslichter liest und was bei einer Interception zu tun ist (Dejan, 22.12.2026). Vorflug am Boden und Lichtsignale des Turms stehen in `rollen/`, Kollisionswarnung in `tcas/`. Reiter Lessons · Traffic · Lights · Intercept · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vorflug](https://djsunji.github.io/3dshizzl/vorflug/)

- Zwei Luftfahrzeuge auf Kollisionskurs, Winkel frei einstellbar: Gegenkurs, Kreuzen, Überholen mit dem 70°-Sektor. Das Modell bestimmt, wer ausweicht, und fliegt es; zum Vergleich weicht niemand aus, dreht jemand falsch oder reagiert erst im letzten Moment
- Rangfolge mit echten Mustern: Ballon, Segelflugzeug ASK 21, Zeppelin NT, Schleppzug, Cessna 172, Dash 8-400 und A321neo
- Landung auf Piste 27: der Tiefere zuerst, kein Hineindrängen, Segelflugzeug, Notlandung
- Positionslichter mit den Sektoren 110°, 110° und 140°, Beacon und Strobes, bei Tag und Nacht. Der Betrachter lässt sich um das Flugzeug drehen
- Abfangen durch zwei F/A-18C der Schweizer Luftwaffe: Annäherung in drei Phasen, Signalserien 1 bis 6 mit Antwort, Rennbahn neben einem langsamen Flugzeug, Sprechgruppen
- 23 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage, dazu Übungsfragen mit immer neuen Begegnungen

## Bauen

Die Quellen liegen in `vorflug/src/`: `page.html`, `base.css` und `js/` (`06-regeln.js` Rechenkern: Vorflug, Flugwege, Lichter, Abfangen, Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flieger.js` ASK 21, Zeppelin NT, Ballon; `40-flotte.js` Flugzeuge und ihre Lichter; `45-bild.js` Wege, Sektoren, Nacht; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node vorflug/src/build.js
node vorflug/src/pruefen.js
```

`build.js` fügt alles zu `vorflug/index.html` zusammen und holt Gelände und Flugplatz Waldau aus `circling/`, die A321neo aus `a321neo/`, die Dash 8 aus `dash8-400/`, die Cessna 172 aus `cessna-172/`, die F/A-18C aus `fa-18c/` (über `gemeinsam/jet-auszug.js`, ohne Innenteile) und den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` prüft ohne Browser die Vorflugregeln aus beiden Cockpits, die Abstände aller Begegnungen und Landungen, die Lichtsektoren, die Signale und die Fragen. `window.ROA` steht für Tests immer zur Verfügung.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach SERA.3201 bis 3215 und SERA.11015 (EU 923/2012) und ICAO Annex 2. SERA nennt für «head-on» keinen Winkel; das Modell nimmt 15° auf jede Seite. Ausweichkurven, Abstände und Geschwindigkeiten sind Beispiele. In der Übersicht sind die Flugzeuge vergrössert. ASK 21, Zeppelin NT und Ballon sind nach veröffentlichten Hauptmassen gebaut, Einzelheiten angenähert. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
