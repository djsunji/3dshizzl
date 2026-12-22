# Wirbelschleppen und Windscherung (Wake Turbulence & Windshear)

`wirbelschleppen/` (Seitentitel «Wake Turbulence & Windshear», auf Englisch) zeigt Wirbelschleppen, die Staffelung nach Kategorien und den Microburst für die Fächer 070 Operational Procedures, 050 Meteorology und 081 Principles of Flight (Dejan, 14.12.2026). Reiter Lessons · Vortices · Spacing · Windshear · Info. Piste 27 und Flughafen wie in `startstrecken/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/wirbelschleppen](https://djsunji.github.io/3dshizzl/wirbelschleppen/)

- Reiter Vortices: eine Boeing 777-9 (220 t, aus der 777-300ER von `edto/` beim Bauen umgebaut: 76,7 m lang, 71,8 m Spannweite mit Klappspitzen, GE9X; mit Fahrwerk), Dejans A321neo oder Dejans Cessna 172 im Anflug, beim Start oder waagrecht auf 3'000 ft. Die beiden Wirbel als Kerne (Farbe nach Stärke) und als Rauch, der um die Kerne kreist; Querschnitt mit Pfeilen (Abwind zwischen den Wirbeln, Aufwind aussen). Seitenwind, Gegen- oder Rückenwind, ruhige oder unruhige Luft. Grafiken: Weg der Kerne von hinten gesehen (Sinken, Bodeneffekt, Seitenwind) und Stärke über die Zeit
- Reiter Spacing: zwei Flugzeuge hintereinander, Anflug (NM) oder Start (s, von Abheben zu Abheben), ICAO Doc 4444 oder RECAT-EU mit Matrix der Mindestabstände. Das folgende Flugzeug fliegt auf dem Gleitweg, darunter oder darüber mit Aufsetzen hinter dem Aufsetzpunkt; beim Start rotiert es früh oder spät. Rollmoment der Wirbel gegen die volle Querruderwirkung, Querneigung, Fluglageanzeige, Ansicht aus der Nase
- Reiter Windshear: Microburst (1,7 km breit) im Anflug oder im Steigflug, mässig, stark oder schwer; die Besatzung fliegt weiter, fliegt das Escape-Manöver bei der Warnung oder weicht nach der vorausschauenden Warnung aus. Gewitterwolke, Regenschacht, Strömung bis zum Boden, Windpfeile entlang der Bahn, kleines PFD mit WINDSHEAR und Stick shaker, Grafiken Wind entlang der Bahn, Fahrt und F-Faktor
- 21 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `wirbelschleppen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wirbelpaar mit Spiegelwirbeln am Boden, Zerfall, Begegnung mit Streifenmethode, Staffelungstabellen, Microburst nach Oseguera-Bowles und Flug des A321neo hindurch, auch mit `node` prüfbar; `10-basis.js`; `30-objekte.js` Flugzeuge, Fahrwerk der 777 und Lichter; `40-wirbel.js` Kerne, Rauch, Querschnitt, Microburst; `45-ablauf.js`; `50-anzeige.js` Anzeigen und Grafiken; `60-lektionen.js`; `70-start.js`).

```sh
node wirbelschleppen/src/build.js
```

Das Skript übernimmt beim Bauen `startstrecken/src/js/20-szene.js` (Gelände für den Anflug bis 30 km nach Westen verlängert und in der Anflugachse flach) und `startstrecken/src/js/35-flughafen.js`, schneidet der A321neo aus `a321neo/src/js/` aus (`a321neo/src/a321-auszug.js`, Option `srgb`) und die Cessna 172 aus `cessna-172/src/js` (`propeller/src/c172-auszug.js`) und die 777-300ER aus `edto/src/js/30-flugzeug.js`, die dabei zur 777-9 wird.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Wirbel nach dem Lehrbuch: elliptische Auftriebsverteilung (Abstand π/4 · Spannweite, Zirkulation m · g ÷ (ρ · V · b₀)), jedes Stück der Spur bewegt sich für sich (zwei Wirbel mit Spiegelwirbeln, Wind, Zerfall nach einer Lebensdauer von 5, 3 oder 2 Bezugszeiten je nach Luft). Rollmoment aus der Streifenmethode, Steuerung und Trägheit typische Werte. Microburst nach Oseguera und Bowles (NASA TM-100632), Flug als Massenpunkt mit typischen, gerundeten Werten des A321neo, keine Herstellerdaten. Mindestabstände nach ICAO Doc 4444 und RECAT-EU (EUROCONTROL, Abflug in Sekunden). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
