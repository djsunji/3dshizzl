# Stickstoff statt Sauerstoff im Tank (Fuel Tank Inerting)

`inerting/` (Seitentitel «Fuel Tank Inerting», auf Englisch) zeigt, wann Treibstoffdampf im Tank brennt, was bei TWA 800 geschah und wie Stickstoff aus Zapfluft den Mitteltank schützt, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Fire · Tank · System · Aircraft. Der Treibstoff selbst steht in `treibstoff/`, die Zapfluft in `klimaanlage/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/inerting](https://djsunji.github.io/3dshizzl/inerting/)

- Reiter Fire: aufgeschnittene Prüfkammer mit Jet A, Zündkerze und Berstscheibe; Temperatur, Höhe und Sauerstoff frei wählbar. Dazu Kurzschluss an der Messleitung mit und ohne Spannungsbegrenzer
- Reiter Tank: Mitteltank in drei Kammern über einen Flug von 150 Minuten, mit Inertgas, nur mit kleinem Durchfluss, ohne System, mit und ohne Wärme von unten; danach das Lüften im Hangar
- Reiter System: Weg der Zapfluft über Ozonwandler, Kühler und Filter zum Luftzerleger und in den Tank; eine Hohlfaser vergrössert, mit Druck, Temperatur und Durchfluss
- Reiter Aircraft: A321neo mit durchsichtiger Hülle (Zapfluft, Stickstoff, Belüftung) und der Ablauf von TWA 800 im Mitteltank, gezeigt an der Boeing 747-8
- 22 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `inerting/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Zündbereich, Sauerstoffgrenze, Luftzerleger, Flug und TWA 800, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js`, `30-schnitt.js` und `35-volumen.js` Licht, Grundformen, Schnittgehäuse und Volumen aus `wasser/`; `32-gas.js` Gasteilchen, Flammenfront, Funke; `40-kammer.js` Prüfkammer und Messleitung; `45-tank.js`; `50-zerleger.js` Luftzerleger und ganze Anlage; `55-flugzeug.js` A321neo und 747-8; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node inerting/src/build.js
node inerting/src/pruefen.js
```

`build.js` fügt alles zu `inerting/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und die Flugzeuge aus `a321neo/` und `b747-8/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.INERT3D`: `INERT3D.hold(true)` hält die Schleife an, `INERT3D.step(dt, n)` rechnet weiter, `INERT3D.act('fire:1')` drückt einen Knopf.

## Quellen

- 14 CFR 25 Anhang N: Zündbereich von Jet A über der Höhe, Sauerstoffgrenze 12 % bis 10 000 ft und 14.5 % in 40 000 ft
- FAA Lessons Learned, TWA 800 (N93119, 17. Juli 1996), und die Untersuchungsergebnisse der NTSB: Klimageräte rund 2.5 Stunden in Betrieb, rund 50 Gallonen im Mitteltank, Explosion in 13 700 ft, 230 Tote, wahrscheinlichste Zündquelle ein Kurzschluss an der Leitung der Treibstoffanzeige
- FAA-Bericht 04-41 (Versuche mit einer Boeing 747): Reinheit bei kleinem und grossem Durchfluss, Unterschiede zwischen den Kammern
- Federal Register, 21. Juli 2008 (E8-16084): Regel zur Verminderung der Entzündbarkeit, höchstens 3 % im Flottenmittel
- EASA Decision 2014/024/R: Einbau ab Werk, keine Nachrüstung
- aviationhunt.com, A320 Fuel Tank Inerting: Durchflussstufen, nur Mitteltank, am Boden aus

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Die Bauteile sind vereinfacht, nicht im gleichen Massstab und keinem Hersteller nachgebaut. Lehrwerte sind: Explosionsdrücke und Berstscheibe (25 psi), Tanktemperaturen, Durchflüsse, alle Zeiten, die Kurven des Luftzerlegers, 180 °C Zapfluft, Abschalten bei 95 °C, 7 % Sauerstoff im Hangar und die Zeitlupe. Sauerstoff, der im Steigflug aus dem Treibstoff austritt, ist nicht gerechnet. Nicht auf einer Seite nachgeschlagen, sondern aus allgemeinem Fachwissen: 19.5 % Sauerstoff zum Betreten, befristeter Weiterflug nach MEL, Ozonwandler und die elektrischen Kompressoren der 787. TWA 800 war eine Boeing 747-100, gezeigt an der 747-8; das Auseinanderbrechen des Flugzeugs ist bewusst nicht dargestellt. Der Ort des Kurzschlusses ist unbekannt und hier angenommen.
