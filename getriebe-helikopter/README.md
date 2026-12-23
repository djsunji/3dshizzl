# Helikoptergetriebe (Helicopter Transmission)

`getriebe-helikopter/` (Seitentitel «Helicopter Transmission», auf Englisch) zeigt den Antrieb eines Helikopters vom Triebwerk bis zum Rotor aufgeschnitten und in Bewegung, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Gearbox · Clutches · Swashplate · Drive. Wie sich die Blätter bewegen, steht in `rotorkoepfe/`, der Heckrotor in `heckrotor/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/getriebe-helikopter](https://djsunji.github.io/3dshizzl/getriebe-helikopter/)

- Hauptgetriebe der UH-60A mit den echten Zähnezahlen: Eingangsstufe 22/80, Kegelräder 17/81, Planetenstufe 62/83/228, Heckabtrieb 116/34, zusammen 81 : 1. Farben: orange dreht mit dem Triebwerk, blau mit dem Rotor, grün geht zum Heck
- Kraftfluss mit Drehzahl und Drehmoment, Ausfall eines oder beider Triebwerke, Weg des Auftriebs durch Lager und Gehäuse, Rotorbremse, Ölsystem mit Leck und ausgefallenem Kühler
- Planetenstufe einzeln: Ringrad, Träger oder nichts festhalten
- Freilauf mit Klemmkörpern (Sprags) und mit Rollen, Fliehkraftkupplung, Riemenkupplung im gläsernen Robinson R44
- Taumelscheibe mit Collective, Cyclic, Scheren und Servos, dazu die Kurve des Einstellwinkels über den Umlauf
- Ganzer Antriebsstrang in der gläsernen UH-60, elastische Kupplung der Heckwelle, Spandetektor mit Wegbrennen
- 26 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `getriebe-helikopter/src/`: `page.html`, `base.css`, `antrieb-auszug.js` (holt Zelle und Antrieb aus `uh-60/` und `r44/`) und `js/` (`05-rechnen.js` Übersetzung, Freilauf, Kupplungen, Bremse, Öl und Taumelscheibe, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-formen.js` Stirn-, Ring- und Kegelräder, Lager; `32-getriebe.js` Hauptgetriebe; `36-planeten.js`; `40-kupplung.js`; `44-taumelscheibe.js`; `46-welle.js` Wellenkupplung und Spandetektor; `50-heli.js` gläserne Helikopter; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node getriebe-helikopter/src/build.js
node getriebe-helikopter/src/pruefen.js
```

`build.js` fügt alles zu `getriebe-helikopter/index.html` zusammen. Es nimmt den Rahmen aus `gemeinsam/`, die Dateien `20-szene.js`, `28-bauteile.js` und `29-optik.js` aus `hydraulik/src/js/` und die Helikopter aus `uh-60/` und `r44/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.GTR`: `GTR.hold(true)` hält die Schleife an, `GTR.step(dt, n)` rechnet weiter.

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Zähnezahlen, Drehzahlen, Leistung und Wirkungsgrad stammen aus NASA TP-2626 zur UH-60A, die 30 Minuten ohne Öl aus CS-29.927(c). Das Gehäuse ist vereinfacht, und die Zahnräder drehen im Bild rund 200-mal langsamer als in Wirklichkeit. Lehrwerte sind: Abfall der Rotordrehzahl, Leistungsgrenze mit einem Triebwerk, Greifen der Kupplungen, Zeiten und Temperaturen der Rotorbremse, Öltemperaturen und die Winkel an der Wellenkupplung. Freilauf, Fliehkraftkupplung, Taumelscheibe und Spandetektor sind typische Bauarten und keinem Hersteller nachgebaut. Die Drehzahl zwischen den beiden Heckgetrieben (rund 3300) ist nicht mit einer Quelle belegt.
