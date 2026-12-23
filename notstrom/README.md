# Notstrom (Emergency Electrical Power)

`notstrom/` (Seitentitel «Emergency Electrical Power», auf Englisch) zeigt, was im Flugzeug noch läuft, wenn ein Generator nach dem anderen ausfällt, für das Fach 021 (Dejan, 23.12.2026). Das Netz ist das der A320-Familie, eingebaut in die durchsichtige A321neo bei Nacht. Dazu kommen die aufgeschnittene Stauturbine (RAT), die Batterien und die Cessna 172 mit nur einem Generator. Das Modell ergänzt `elektrik/` (Generator, Motor, Transformator von innen), `systeme-e195/` (Systeme im Überblick), `apu/` (Hilfsturbine) und `all-engines-out/` (Flug ohne Triebwerke). Reiter Lessons · Failures · RAT · Batteries.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/notstrom](https://djsunji.github.io/3dshizzl/notstrom/)

- Schaltbild in 3D: jede Quelle hat ihre Farbe, und jede Schiene, jedes Kabel und jeder Verbraucher nimmt die Farbe der Quelle an, die ihn speist. Schütze schalten sichtbar um
- Reiter Failures: zehn Abläufe vom Ausfall eines Generators bis zu reinen Batterien und zur Landung. Generatoren, APU, RAT und Fahrwerk lassen sich jederzeit von Hand schalten, die Zeitleiste läuft vor und zurück
- Derselbe Ablauf im Flugzeug, im Cockpit (Schirme und Licht gehen aus) und auf dem Overhead Panel
- Reiter RAT: Propeller mit Regler, Hydraulikpumpe, Hydraulikmotor und Notgenerator im Schnitt. Fahrt, Bauart und Fahrwerk einstellen
- Reiter Batteries: Kapazität, Ladung, Startversuche der APU und Umformer bestimmen die Zeit. Dazu die Cessna 172 mit zehn Verbrauchern zum Abschalten
- Zwei echte Fälle: A319 G-EZAC (2006) und Boeing 747-400 VH-OJM (2008)
- 25 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `notstrom/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand und Farben; `20-szene.js` Bühne; `28-bauteile.js` Formen, Kabel und Strompfeile aus `elektrik/` und `apu/`; `30-tafel.js` Schaltbild; `40-flugzeug.js` A321neo mit Kabeln, Schirmen und Overhead Panel; `50-rat.js` Stauturbine; `55-batterie.js`; `58-cessna.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Anzeige, Kurven, Bedienung). Die Flugzeuge kommen aus `a321neo/` und `cessna-172/`, der Rahmen aus `gemeinsam/`: nach Änderungen dort neu bauen.

```sh
node notstrom/src/build.js
node notstrom/src/pruefen.js
```

Für automatische Prüfungen gibt es `window.NOT3D`: `hold(true)` hält die Bildschleife an, `step(dt)` rechnet ein Bild, `openLesson(k)`, `act(code)`, `go(view)` und `setTime(t)` bedienen das Modell.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Es gilt immer das Handbuch des eigenen Flugzeugs.

Aus Quellen: Generatoren mit 90 kVA und Notgenerator mit 5 kVA, RAT von selbst über 100 kt, mindestens 140 kt mit RAT, rund 8 s bis zum Notgenerator (eine Airbus-Unterlage für Fluglehrer nennt 5 s), Batterien 2 × 23 Ah für rund 22 bis 30 Minuten, rund 3.5 Minuten je Startversuch der APU, Batterien unter 100 kt, AC ESS aus unter 50 kt. Vieles davon stammt aus Lernunterlagen zur A320, nicht aus dem Airbus-Handbuch. Vorschrift: CS-25.1351(d) mit AMC. Fälle: Berichte der AAIB (4/2009) und des ATSB (AO-2008-003). Cessna 172S: Handbuchwerte für 28 V, 60 A, LOW VOLTS bei 24.5 V und mindestens 30 Minuten Reservebatterie.

Aus Fachwissen, nicht auf einer Seite belegt: Die RAT der A380 treibt ihren Generator direkt an. Lehrwerte sind die Leistung je Verbraucher, die Kurven der Batterien und der RAT, 85 A Batterielast, die 13-Ah-Batterie der Cessna und ihre Ströme je Verbraucher. Das Netz ist vereinfacht: Schienen und Schütze, die für den Lernstoff keine Rolle spielen, fehlen. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
