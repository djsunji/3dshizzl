# Stufensteigflug und optimale Höhe (Step Climb & Optimum Altitude)

`step-climb/` (Seitentitel «Step Climb & Optimum Altitude», auf Englisch) zeigt, welche Flugfläche am wenigsten Treibstoff braucht, warum sie im Lauf des Flugs steigt und wann sich eine Stufe lohnt (033 Flight Planning, 032 Performance; Dejan, 23.12.2026). Reiter Lessons · Level · Ridge · Route · Fly. Geschwindigkeiten für Reichweite und Cost Index stehen in `reichweite/`, das Absinken nach Triebwerksausfall in `driftdown/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/step-climb](https://djsunji.github.io/3dshizzl/step-climb/)

- Level: Boeing 787-9 auf allen erreichbaren Flugflächen, jede mit derselben Tonne Treibstoff. Der Bogen durch die Nasen zeigt, welche am weitesten kommt. Masse, Machzahl, Temperatur und Wind verstellbar; Widerstand als Balken am Flugzeug (parasitär, induziert, Welle)
- Ridge: Landschaft aus Meilen pro Tonne über Masse und Flugfläche. Der Grat ist die optimale Höhe; Flug auf einer Höhe, in Stufen oder als Cruise Climb darüber
- Route: Zürich – São Paulo als farbige Wand über der Karte. Fünf fertige Pläne und ein eigener, dazu Strahlstrom, besetzte FL 380 und warme Luft in den Tropen, mit Treibstoffvergleich
- Fly: selbst entscheiden, wann gestiegen wird, mit FMS-Seite; drei Tage, am Ende Vergleich mit dem besten Plan
- 22 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Wolkendecke und Gewitter sind echte Volumenwolken.

## Bauen

Die Quellen liegen in `step-climb/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js`; `35-meer.js` Meer und Wolkendecke; `36-stufen.js` Reiter Level; `45-strecke.js` Reiter Route und Fly; `50-grat.js` Reiter Ridge; `55-tafeln.js` Diagramme und FMS-Seite; `60-lektionen.js`; `65-flug.js` Übungsflug; `70-start.js` Kameras und Bedienung).

```sh
node step-climb/src/build.js
node step-climb/src/pruefen.js
```

`build.js` fügt alles zu `step-climb/index.html` zusammen und nimmt Rahmen, Volumenwolken und Flugzeuge aus `gemeinsam/`, Bühne und Diagrammhelfer aus `contrails/`. Beim Öffnen lädt die Seite das Erdbild aus `navigationsglobus/`. Für automatische Prüfungen gibt es `window.STEP3D`; `window.STEP_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Mehrverbrauch neben der optimalen Höhe geeicht an der Tabelle in CAP 697 (UK CAA), Vergleich von Stufen und Cruise Climb nach einer NASA-Studie (2011, rund 0,5 % Unterschied), Schreibweise des Cruise Climb im Flugplan nach ICAO Doc 4444.

Lehrwerte sind Widerstand, Schub, Verbrauch und Massen der 787-9 (245 t am Anfang, 185 t am Ende des Reiseflugs), der Wind, die Temperaturen und der Verkehr. Die beste Lösung gilt nur für dieses Modell. Höhen sind auf der Karte stark gestreckt, das Flugzeug ist viel zu gross gezeichnet, und die Abstände im Reiter Level sind vergrössert.
