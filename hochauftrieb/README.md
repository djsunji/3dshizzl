# Hochauftriebshilfen (High-Lift Devices)

`hochauftrieb/` (Seitentitel «High-Lift Devices», auf Englisch) zeigt Klappen, Vorflügel und Krueger-Klappen im Windkanal und am Flugzeug für das Fach 081 Principles of Flight, mit Bezügen zu 021 und 032 (Dejan, 22.12.2026). Reiter Lessons · Section · Aircraft · Operation. Grenzschicht und Überziehen im Einzelnen stehen in `grenzschicht/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hochauftrieb](https://djsunji.github.io/3dshizzl/hochauftrieb/)

- Reiter Section: Flügelschnitt zum Zusammenstellen im Windkanal. Fünf Klappenarten (Plain, Split, Slotted, Fowler, Double-slotted) und drei Vorderkanten (Slat, Krueger, Droop nose), stufenlos ausfahrbar. Berechnete Stromlinien um alle Teile, Luft durch die Schlitze in Türkis, abgelöste Strömung in Rot, dazu Druckbild, Wollfäden und Pfeile für Auftrieb und Widerstand
- Reiter Aircraft: A321neo, Boeing 747-8 und Cessna 172 mit allen Klappenstufen, Fluglage, Überziehgeschwindigkeit und VFE
- Reiter Operation: Anflug Stufe für Stufe, Einfahren nach dem Start, zu frühes Einfahren mit Strömungsabriss, unsymmetrische Klappen mit und ohne Wing Tip Brakes, Klappenwahl für den Start
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `hochauftrieb/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Bühne, Himmel, Wolken; `30-kanal.js` Windkanal; `40-profil.js` Flügelschnitt und Strömung; `50-flugzeuge.js`; `60-lektionen.js`; `65-tafeln.js` Diagramme; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node hochauftrieb/src/build.js
node hochauftrieb/src/pruefen.js
```

`build.js` fügt alles zu `hochauftrieb/index.html` zusammen und nimmt Rahmen, Volumenwolken und Flugzeug-Auszüge aus `gemeinsam/` sowie die drei Flugzeuge aus ihren Ordnern. Für automatische Prüfungen gibt es `window.HLD`; mit `window.HLD_STOP = true` vor dem Laden steht die Schleife still.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Stromlinien kommen aus einem reibungsfreien Panelverfahren, die Ablösung ist vereinfacht. Beiwerte, kritische Winkel, Widerstände, Überziehgeschwindigkeiten, Rollstrecken und Steiggradienten sind gerundete Lehrwerte, die Zunahme von CLmax lehnt sich an Lehrbuchwerte an. Klappenwinkel und VFE der Flugzeuge sind nicht mit einem Handbuch abgeglichen.
