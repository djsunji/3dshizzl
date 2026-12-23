# Stress und Entscheiden (Stress & Decision Making)

`stress-entscheidung/` (Seitentitel «Stress & Decision Making», auf Englisch) zeigt, was Druck mit Körper, Blick und Urteil macht und wie man trotzdem gut entscheidet, für das Fach 040 Human Performance (040.03.03 und 040.03.06, Dejan, 23.12.2026). Das Modell vertieft, was `crm-tem/` und `informationsverarbeitung/` nur streifen; Müdigkeit steht in `muedigkeit/`. Reiter Lessons · Stress · Cockpit · Pass · Divert.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/stress-entscheidung](https://djsunji.github.io/3dshizzl/stress-entscheidung/)

- Durchsichtiger Pilot: Sympathikus, Nebennieren, Hypophyse, Adrenalin und Cortisol als wandernde Punkte, 90 Minuten nach einem Schreck; daneben 12 Wochen Dauerstress nach Selye, mit und ohne Pause
- Glas mit Ring: Belastungen als Blöcke, der Ring ist die eigene Grenze. Drei Wege der Bewältigung, Erfahrung, Lebensereignisse nach Holmes und Rahe
- Cockpit des A321neo: Lichtkegel der Aufmerksamkeit je nach Erregung, Schreck in einer Wirbelschleppe mit drei Verhaltensweisen
- Versuche, der Lernende ist die Versuchsperson: Flugplatz wählen mit und ohne Zeitdruck, Regel finden (nach Wason), Entfernung schätzen mit Anker, Gewinn oder Verlust
- Flug mit einer Cessna 172 Richtung Gotthardpass durch echtes Gelände, die Wolken (Volumen) sinken. Man kehrt selbst um; danach sechs Einzelbilder, der ganze Flug im Rückblick und derselbe Flug mit einer Grenze, die am Boden gesetzt wurde
- Halten bei Zürich: die offenen Ausweichplätze werden weniger, FOR-DEC Schritt für Schritt, derselbe Plan an 100 Tagen
- 22 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `stress-entscheidung/src/`: `page.html`, `base.css`, `extra.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-stress.js` Botenstoffe, Glas und Blöcke; `43-himmel.js` Himmel und Wolkendecke; `45-pass.js` Gotthard; `48-karte.js` Alpenkarte; `50-cockpit.js` Lichtkegel und Schreck; `55-versuche.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Grafiken, Bedienung).

```sh
node stress-entscheidung/src/build.js
node stress-entscheidung/src/pruefen.js
```

`build.js` holt Teile aus anderen Modellen: Bühne, Cockpit und Anzeigen aus `informationsverarbeitung/`, den Piloten aus `koerper/`, Gelände und Flugrechnung aus `gebirgsflug/`, die Geländekacheln aus `adsb/`, die Flugzeuge aus `a321neo/` und `cessna-172/`. Nach Änderungen dort neu bauen. Geländedaten und Bilder bleiben in `gebirgsflug/` und `mindesthoehen/` und werden erst geladen, wenn man sie braucht. Für Tests steht `window.STRESS` bereit.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und kein psychologischer Test. Hormonverlauf, Puls, Widerstand, Grösse der Blöcke, Blickfeld und Zeiten nach dem Schreck sind Lehrwerte: der Verlauf stimmt, die Zahlen sind je nach Person verschieden. Wetter, Treibstoff und Zeiten sind erfunden, das Gelände ist echt (swisstopo), auf der Alpenkarte 1,8-fach überhöht. Quellen: EASA-Lernziele 040, EASA/NLR «Startle Effect Management», Holmes und Rahe (1967). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
