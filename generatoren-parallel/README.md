# Parallele Generatoren (Generators in Parallel)

`generatoren-parallel/` (Seitentitel «Generators in Parallel», auf Englisch) zeigt, warum zwei Drehstromgeneratoren im gleichen Takt laufen müssen, bevor man sie verbindet, und wie sie sich danach die Last teilen, für das Fach 021 (Dejan, 24.12.2026). Das Modell ergänzt `elektrik/` (ein Generator von innen) und `notstrom/` (Ausfälle bei der A320-Familie). Reiter Lessons · Sync · Share · Network · DC.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/generatoren-parallel](https://djsunji.github.io/3dshizzl/generatoren-parallel/)

- Reiter Sync: zwei aufgeschnittene Generatoren mit Schütz, drei Synchronlampen, Synchronoskop und Oszilloskop. Frequenz, Spannung, Phase und Phasenfolge einstellen, dann das Schütz schliessen: im richtigen Moment gleitet der Läufer in den Takt, im falschen knallt es
- Automatischer Synchronisierer, Stroboskop und gekreuzte Lampen zum Zuschalten
- Reiter Share: das Drehmoment des Antriebs verschiebt kW, das Feld verschiebt kvar. Dazu Lastregler, Überlast, Rückleistung und Fehler im Spannungsregler
- Reiter Network: Stromtafel der Boeing 747-400 mit vier Generatoren und Synchronschiene, auch im durchsichtigen Jumbo. Daneben ein Zweistrahler mit getrennten Schienen, unterbrechungsfreier Übergabe und variabler Frequenz. Jede Schiene hat die Farbe ihrer Quelle, Grün heisst mehrere Generatoren im Gleichtakt
- Reiter DC: zwei Gleichstromgeneratoren mit Ausgleichsleitung und Rückstromrelais
- Ein echter Fall: Boeing 747-400 9M-MPL, London 2012
- 27 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `generatoren-parallel/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand und Farben; `20-szene.js` Bühne und `28-teile.js` Formen, Kabel und Strompfeile aus `elektrik/`; `30-paar.js` Generatorpaar; `40-tafel.js` Stromtafeln; `45-jumbo.js` durchsichtige 747 mit Kabeln; `50-gleichstrom.js`; `60-lektionen.js`; `70-start.js` Ablauf, Kameras, Beschriftungen, Kurven, Bedienung). Das Flugzeug kommt aus `b747-8/`, der Rahmen aus `gemeinsam/`: nach Änderungen dort neu bauen.

```sh
node generatoren-parallel/src/build.js
node generatoren-parallel/src/pruefen.js
```

Für automatische Prüfungen gibt es `window.GENP`: `hold(true)` hält die Bildschleife an, `step(dt)` rechnet ein Bild, `sim(s)` mehrere Sekunden, `openLesson(k)`, `act(code)` und `go(view)` bedienen das Modell.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Es gilt immer das Handbuch des eigenen Flugzeugs.

Aus Quellen: vier Generatoren mit je 90 kVA, normal alle parallel, Lastabwurf bei 83.8 kVA nach 4 Minuten und 105.2 kVA nach 5 Sekunden, Trennung für die automatische Landung und der Ablauf in London (AAIB Bulletin 4/2014, 9M-MPL). Synchronlampen, Teilung von Wirk- und Blindlast und der Schutz stammen aus dem Lehrbuch AP 4343 der Royal Air Force und aus allgemeinen Unterlagen zu grossen Flugzeugen.

Das gezeigte Netz ist das der 747-400. Der durchsichtige Jumbo ist die 747-8 aus dem Repo, weil es hier kein Modell der 747-400 gibt.

Lehrwerte sind der Ausgleichsstrom (Reaktanz 0.2, also fünffacher Nennstrom bei 180°), die Schwingung nach dem Schliessen, die Grenzen des Synchronisierers (2 Hz, 5 V, 10°), die Last je Schiene, die Kennlinien der Regler und die Werte der Gleichstromgeneratoren. Drift und Schwingung laufen zehnmal langsamer als echt.
