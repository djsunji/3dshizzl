# Rotorschwingung, Blattspur und Auswuchten (Rotor Vibration, Track & Balance)

`rotor-balance/` (Seitentitel «Rotor Vibration, Track & Balance», auf Englisch) zeigt, warum ein Hubschrauber zittert, wie man die Ursache am Rhythmus erkennt und wie der Rotor wieder ruhig wird, für das Fach 082 Principles of Flight Helicopter (Vorschlag 9 der 20 Themen, Dejan, 23.12.2026). Reiter Lessons · Rotor · Workshop · Practice. Rotorköpfe, Schwenken und Bodenresonanz stehen in `rotorkoepfe/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rotor-balance](https://djsunji.github.io/3dshizzl/rotor-balance/)

- Vier echte Typen mit 2, 3, 4 und 5 Blättern: Robinson R44, Airbus H125, Sikorsky UH-60L, Airbus H145. Die Zelle bewegt sich nach der gerechneten Schwingung, 250-mal vergrössert
- Schweres Blatt (seitlich, 1/rev), zu hohes Blatt (auf und ab, 1/rev), steigendes Blatt mit Fahrt, normales N/rev, Heckrotor, abgeworfenes Eis
- Bahn jeder Blattspitze in eigener Farbe, umlaufende Kraft und zusätzlicher Auftrieb als Pfeile, Besatzung als gläserne Hülle
- Messen: Markierstab mit weissem Band, Stroboskop, zwei Messfühler, Uhrwinkel über dem Rotor und als Diagramm
- Korrigieren: Steuerstange, Trimmklappe, Gewichte an der Blattspitze und quer dazu
- Tilger: Masse auf Federn (H125) und pendelnde Gewichte (UH-60) gegen die Rotordrehzahl
- Workshop: Hubschrauber mit zufälligen Fehlern im Schweben, bei 60 und 100 kt messen, einstellen und freigeben, auf Wunsch mit Vorschlag für den nächsten Schritt
- 24 Lektionen in fünf Gruppen; Übung «Which fault?» am zitternden Hubschrauber, Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `rotor-balance/src/`: `page.html`, `base.css` und `js/` (`06-unwucht.js` Rechnung für Unwucht, Blattspur, Tilger und Werkstatt; `10-basis.js` Zustand; `40-rotor.js` Klappen, Gewichte, Besatzung und Bewegung; `42-zeichen.js` Bahnen, Pfeile, Uhr, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js` Werkstatt und Übung; `70-start.js` Ablauf, Kameras, Bedienung).

```sh
node rotor-balance/src/build.js
node rotor-balance/src/pruefen.js
```

`build.js` fügt alles zu `rotor-balance/index.html` zusammen. Rechenkern, bewegliche Rotorköpfe, Auszug der vier Hubschrauber und das Gerüst der Diagramme kommen aus `rotorkoepfe/src/`, Bühne, Flugplatz und Wolken aus `helikopter-leistung/src/js/` und `circling/src/js/`, Rahmen, gläserne Menschen und Volumenwolken aus `gemeinsam/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.BAL`: `window.BAL_STOP = true` vor dem Laden hält die Schleife an, `BAL.LES.open(k, schritt)`, `BAL.act('key:wert')`, `BAL.advance(s)` und `BAL.render(now, dt)` stellen, rechnen und zeichnen. Der Schlüssel `tab:` gehört dem Rahmen (Reiter wechseln), die Trimmklappe heisst darum `trim:`.

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Wartung. Quellen: Robinson R44 Maintenance Manual Kapitel 10 (Grenzen 0,2 ips, ¼ und ⅜ Zoll, Wirkung von Steuerstange und Klappe), US Army FM 1-514, Aviation Pros «Helicopter Track and Balance Theory», ERF-Beitrag zum Bifilar-Tilger der UH-60. Aus der eigenen Rechnung stammt die seitliche Schwingung (starre Zelle, Zentrifugalkraft des Übergewichts). Lehrwerte sind: Schwingung auf und ab je Millimeter Spurfehler, Wirkung der Trimmklappen, Stärke des N/rev, Einfluss der Spur auf die seitliche Anzeige, Abstimmung und Masse der Tilger, Werte der R44 auf die grösseren Rotoren übertragen. Die Uhrwinkel gelten nur in diesem Modell, jedes Muster hat seine eigene Karte. Gewichte sind aussen an der Blattspitze gezeichnet, in Wirklichkeit sitzen sie innen. Klappen und Farbbänder sind zum Erkennen grösser als am Original.
