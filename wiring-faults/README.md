# Kabelfehler und Lichtbögen (Wiring Faults & Arcing)

`wiring-faults/` (Seitentitel «Wiring Faults & Arcing», auf Englisch) zeigt, wie ein Draht durchscheuert und funkt, ohne dass der Sicherungsautomat etwas merkt, für das Fach 021 (Dejan, 24.12.2026). Das Modell ergänzt `elektrik/` (Grundlagen), `notstrom/` (Ausfälle) und `brandschutz/` (Melden und Löschen). Reiter Lessons · Chafe · Breaker · Tracking · Aircraft.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/wiring-faults](https://djsunji.github.io/3dshizzl/wiring-faults/)

- Reiter Chafe: ein Kabelbündel im Loch eines Spants. Schelle lösen, Kantenschutz weglassen und die Flugstunden laufen lassen, bis Kupfer das Metall berührt. Dazu ein Draht von innen und der richtige Einbau mit Schellen, Tropfschlaufe und Abstand zur Treibstoffleitung
- Reiter Breaker: ein aufgeschnittener Sicherungsautomat mit Bimetall in einem ganzen Stromkreis. Überlast und Kurzschluss löst er aus, einzelne Funken und eine lose Klemme nicht. Zum Vergleich ein Automat mit Lichtbogenschutz, dazu Stromverlauf und Auslösekurve
- Reiter Tracking: ein Tropfen Wasser auf zwei gerissenen Drähten. Die Isolierung verkohlt, leitet selbst, und der Bogen läuft durch das Bündel. Mit Wiedereinschalten und mit zwei Kunststoffen
- Reiter Aircraft: durchsichtiger A321neo mit zwei getrennten Kabelwegen und acht Stellen, an denen Drähte leiden, und ein Brand über der Kabinendecke
- Echte Fälle: Swissair 111 (1998), Boeing 767 N657UA (2019), Concorde G-BOAC (2003)
- 25 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `wiring-faults/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand und Farben; `20-szene.js` Bühne und `28-teile.js` Formen und Strompfeile aus `generatoren-parallel/`; `24-stoffe.js` Oberflächen mit Rauschen und Licht je Szene; `29-raum.js` Isoliermatten, Nieten, Spanten und Tisch; `30-draht.js` biegsamer Draht und Lichtbogen; `35-flammen.js` Flammen und Rauch als Volumen aus `brandschutz/`; `40-scheuern.js`; `45-sicherung.js`; `50-kriechspur.js`; `52-einbau.js`; `55-feuer.js`; `57-flugzeug.js`; `60-lektionen.js`; `70-start.js` Ablauf, Kameras, Beschriftungen, Kurven, Bedienung). Das Flugzeug kommt aus `a321neo/`, der Rahmen aus `gemeinsam/`: nach Änderungen dort neu bauen.

```sh
node wiring-faults/src/build.js
node wiring-faults/src/pruefen.js
```

Für automatische Prüfungen gibt es `window.ARC3D`: `hold(true)` hält die Bildschleife an, `step(dt, n)` rechnet n Bilder, `openLesson(k)`, `act(code)` und `go(view)` bedienen das Modell.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Es gilt immer das Handbuch des eigenen Flugzeugs.

Aus Quellen:

- Auslösezeiten: Bereiche aus dem Katalogblatt der Klixon 7274 bei 25 °C (200 %: 2 bis 20 s, 500 %: 0.16 bis 1.2 s, 1000 %: 0.046 bis 0.8 s)
- Einbauregeln und 7.5 A für AWG 20: FAA AC 43.13-1B, Kapitel 11
- Kriechspur im Bündel aus sieben Drähten: FAA-Versuch CT-89/21
- Wiedereinschalten: EASA SIB 2009-07. Versteckter Brand: FAA AC 120-80A. Alterung und Inspektion: FAA AC 25-27A. Vorschriften: CS-25 Subpart H und 25.856
- Swissair 111: Bericht A98H0003 des TSB. N657UA: Bericht der AAIB. G-BOAC: Fachvortrag zu Kabelschäden bei einer britischen Fluggesellschaft

Lehrwerte sind der Strom und die Spannung am Bogen (zehnfacher Nennstrom, 35 V), Dauer und Abstand der Funken, die Grenze des Lichtbogenschutzes (acht Halbwellen in einer Sekunde), die Flugstunden bis zum blanken Kupfer, der Zeitablauf der Kriechspur und die Ausbreitung des Brandes. Die Kabelwege im A321neo sind schematisch. Die Szene über der Decke ist allgemein und keine Nachbildung der MD-11.
