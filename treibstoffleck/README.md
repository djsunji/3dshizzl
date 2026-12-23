# Treibstoffleck und Ungleichgewicht (Fuel Leak & Imbalance)

`treibstoffleck/` (Seitentitel «Fuel Leak & Imbalance», auf Englisch) zeigt, wie man ein Treibstoffleck findet, bevor man den Crossfeed öffnet, für die Fächer 021 Airframe & Systems und 033 Flight Planning & Monitoring (Dejan, 23.12.2026). Reiter Lessons · Flight · Balance · Atlantic · Practice. Die normale Treibstoffanlage steht in `systeme-e195/`, der Treibstoff selbst in `treibstoff/`, die Mengen für den Flug in `treibstoffplanung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/treibstoffleck](https://djsunji.github.io/3dshizzl/treibstoffleck/)

- Reiter Flight: A321neo mit durchsichtiger Hülle, echtem Füllstand in drei Tanks, Pumpen, Crossfeed und Ventilen; acht Fälle (Leck am Pylon, im Triebwerk, im Flügeltank, falsche Anzeige, ungleicher Verbrauch, offener Crossfeed, ein Triebwerk aus, alles normal), Handgriffe der Besatzung, Treibstoffprüfung und Reichweite. Blick aus dem Kabinenfenster links und rechts, Sprühfahne und Wolken als Volumen
- Reiter Balance: wie viel Querruder ein ungleich voller Flügel braucht, je nach Fahrt; Hände weg, und das Flugzeug rollt
- Reiter Atlantic: Air Transat 236 auf der Karte, der Vorhang zeigt den Treibstoff an Bord, rot ist die fehlende Menge, dazu der Gleitflug nach Lajes
- Reiter Practice: verdeckter Fall, Hinweise sammeln, Diagnose stellen, handeln, landen; am Schluss ein Urteil
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `treibstoffleck/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Tanks, Lecks, Prüfung, Flug, Rollmoment und Flug 236, auch mit `node` prüfbar; `10-basis.js` Zustand und Handgriffe mit Uhrzeit, damit man zurückspulen kann; `30-flugzeug.js` Tankfüllung, Leitungen, Ventile; `35-meer.js` Atlantik und Wolken; `42-fahne.js` Sprühfahne; `45-gewichte.js`; `50-atlantik.js` Karte und Vorhang; `55-tafeln.js` Anzeigen; `60-lektionen.js`; `70-start.js`).

```sh
node treibstoffleck/src/build.js
node treibstoffleck/src/pruefen.js
```

`build.js` fügt alles zu `treibstoffleck/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, Bühne und Wolkenschicht aus `contrails/`, die Rechnung der Fahne aus `treibstoffablass/`, das Flugzeug aus `a321neo/`, die Küsten aus `navigationsglobus/` und `treibstoffplanung/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.LEAK3D` (`act('case:line')`, `openLesson(k)`, `seek(Minuten)`, `frame(now, dt)`), `window.LEAK_STOP = true` hält die Schleife an.

## Quellen

- GPIAA (Portugal), Bericht 22/ACCID/2001: Air Transat 236, Airbus A330 C-GITS, 24. August 2001 (Zeiten, Orte, Treibstoff)
- AAIB: Boeing 737-8200 EI-HEZ, 24. April 2025, Venedig nach Manchester, gelandet in Stansted (Leck, Prüfung mit 500 lb in 30 Minuten)
- ATSB: Boeing 737 VH-VZT, 25. Oktober 2021, Perth (offener Crossfeed, gesundes Triebwerk abgestellt)
- Airbus, Safety first: Treibstoffüberwachung im Flug, Low-Level-Sensoren unabhängig von der Anzeige
- EASA Air OPS: Treibstoffprüfung im Flug, MINIMUM FUEL und MAYDAY FUEL

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Es gilt immer die Checkliste des eigenen Flugzeugs. Lehrwerte sind: Verbrauch 1 200 kg/h je Triebwerk (1 900 mit einem), Leckraten, Strecken, Endreserve 1 200 kg, Wirkung der Querruder, 5 t/h als Plan für Flug 236 und alle Werte zwischen den Punkten des Berichts. Tankgrössen sind die des A321neo, die 1 500 kg für die Meldung «Fuel imbalance» stammen aus Lernunterlagen zur A320-Familie, nicht aus dem Airbus-Handbuch. Die Fälle von Stansted und Perth waren Boeing 737 und werden am A321neo gezeigt. Ein A330 fehlt im Repo, darum steht auf der Karte nur eine Nadel.
