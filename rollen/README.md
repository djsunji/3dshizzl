# Rollen, Schilder und Runway Incursion (Taxiing)

`rollen/` (Seitentitel «Taxiing: Signs & Runway Incursion», auf Englisch) zeigt den Stoff aus 010 Air Law (Aerodromes, Rules of the Air) und 070 Operational Procedures zum Rollen am Boden. Es ergänzt `piste/`, das die Markierungen und Lichter der Piste zeigt. Reiter Lessons · Taxi · Signals · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rollen](https://djsunji.github.io/3dshizzl/rollen/)

- Erfundener Flugplatz mit Piste 09/27 und kreuzender Piste 15/33, Rollwegen A, B, C, D, N1, N2, Vorfeld und Turm; Karte im Bild mit eigener Position, Freigabe, Haltebalken und Hot Spots (antippen zoomt)
- Reiter Taxi: mit Dejans A321neo vom Vorfeld zur Piste 27 rollen. Funk mit Rücklesen zur Auswahl, Abzweigungen, Tempo, Halt am Rollhalteort, Kreuzen der Piste 33 hinter einer startenden Dash 8, bedingte Freigabe hinter der landenden A321, Start. Wer ohne Freigabe über die Linie rollt, bekommt die Runway Incursion mit Schweregrad erklärt
- Reiter Signals: zehn Zeichen des Einwinkers und die Lichtsignale vom Turm am Boden und im Flug, mit Bestätigung (Ruder, Flügelwackeln, Landescheinwerfer)
- Reiter Practice: Fragen zu Schildern, Lichtsignalen, Einwinker und Regeln
- Tag, Nacht und Nebel (LVP mit CAT-II/III-Rollhalteort); Hauptfahrwerk schleppt in Kurven nach; Wolken als echte Volumen
- 20 Lektionen in sechs Gruppen (Leaving the stand, Reading the signs, The holding position, Crossing and lining up, Runway incursion, Signals without radio), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `rollen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Netz, Rollweg, Rollhalteorte, Schilder, Verkehr, Signale und Fragen; `10-basis.js` Zustand; `20-szene.js` Bild und Gelände; `30-objekte.js` A321neo und Cockpit; `32-flugplatz.js` Beläge, Markierungen, Lichter, Schilder; `35-flughafen.js` Terminal, Hangars, Turm; `38-verkehr.js` Verkehr, Einwinker, Lichtkanone, Wolken; `40-ablauf.js` Rollen und Funk; `50-anzeige.js` Karte und Werte; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung).

```sh
node rollen/src/build.js
node rollen/src/pruefen.js
```

`build.js` fügt alles zu `rollen/index.html` zusammen und schneidet die Aussenhaut der A321neo und der Dash 8 aus ihren Seiten aus. `pruefen.js` prüft den Rechenkern ohne Browser. `window.TAXI` ist für automatische Prüfungen immer da.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Flugplatz, Rufzeichen, Frequenz und Verkehr sind erfunden; Rollhalteorte, Muster A und B, Schilder und Lichter nach ICAO Annex 14 und EASA CS-ADR-DSN, Vorrang und Signale nach SERA.3210, SERA.3215 und Anhang 1, Schweregrade nach ICAO Doc 9870. Der Schweregrad im Spiel kommt vereinfacht nur aus dem Abstand des Verkehrs. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
