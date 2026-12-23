# Runway Excursion

`runway-excursion/` (Seitentitel «Runway Excursion», auf Englisch) zeigt aus 070 Operational Procedures, wie viele kleine Fehler zusammen über das Pistenende führen, mit der A321neo (Dejan, 23.12.2026). Reiter Lessons · Overrun · Veer · Beyond · Decide · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/runway-excursion](https://djsunji.github.io/3dshizzl/runway-excursion/)

- Landung auf 2100 m nasser Piste mit sieben Fehlern zum Ein- und Ausschalten: Rückenwind, zu schnell, zu hoch an der Schwelle, langes Ausschweben, weniger Haftung, später Umkehrschub, zu früh gelöste Bremsen
- Farbige Bänder neben der Piste: so viele Meter kostet jeder Fehler, auch über das Ende hinaus
- Linie quer zur Piste: hier käme das Flugzeug mit bester Bremsung noch zum Stehen (grün, gelb, rot)
- Durchstarten in der Luft und nach dem Aufsetzen, Ende der Aufsetzzone, Warnungen wie beim Airbus ROPS
- Seitlich hinaus mit fünf Faktoren und der richtigen Korrektur: Umkehrschub in Leerlauf, Bremsen lösen, zurück zur Mitte, wieder bremsen
- Hinter der Piste: Streifen, RESA 90 m und 240 m, EMAS, Zaun und Strasse, mit wählbarer Geschwindigkeit am Pistenende
- Drei echte Unfälle im gleichen Massstab nebeneinander: Chicago Midway 2005, Kingston 2009, Toronto 2005
- Übung im Cockpit: jeder Anflug ist anders, landen oder durchstarten, mit Bewertung
- 28 Lektionen in acht Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `runway-excursion/src/`: `page.html`, `base.css` und `js/` (`06-rx.js` Rechenkern für Überrollen, seitliches Abkommen und Übung, auch mit `node` nutzbar; `10-basis.js` Lageplan und Unfälle; `33-ende.js` Bänder, RESA, EMAS, Zaun, Spuren, Gischt; `42-ablauf.js` abspielen; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node runway-excursion/src/build.js
node runway-excursion/src/pruefen.js
```

`build.js` fügt alles zu `runway-excursion/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, Landerechnung, Szene, Flugzeugaufbau und Flughafen aus `seitenwind/`, Gischt und Staub aus `triebwerksstart/`, die A321neo aus `a321neo/` und die Höhendaten `15-landschaft.js` aus `vogelschlag/`. Nach Änderungen dort muss diese Seite neu gebaut werden. Die drei Luftbilder lädt die Seite aus `vogelschlag/`. Für automatische Prüfungen gibt es `window.REX`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Zahlen und Verfahren nach Flight Safety Foundation (Runway Excursion Data, ALAR), Eurocontrol GAPPRE, ICAO Annex 14, FAA AC 91-79A, Airbus Safety First, SKYbrary und den Untersuchungsberichten zu den drei Unfällen. Haftung, Umkehrschub, Boden, EMAS, der Querzug beim Umkehrschub und alle Strecken der A321neo sind Lehrwerte. Zwischen Aufsetzpunkt und Pistenende bremsen die drei echten Flugzeuge im Bild gleichmässig, das war in Wirklichkeit nicht so.
