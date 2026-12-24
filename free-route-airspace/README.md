# Free Route Airspace

`free-route-airspace/` (Seitentitel «Free Route Airspace», auf Englisch) zeigt, wie man in Europa direkt fliegt statt von Luftstrasse zu Luftstrasse, aus 033 Flight Planning and Monitoring (Dejan, 23.12.2026). Reiter Lessons · Europe · Compare · Plan · Traffic · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/free-route-airspace](https://djsunji.github.io/3dshizzl/free-route-airspace/)

- Europakarte zum Drehen: Gruppen (SEE FRA, SECSI, BALTIC, BOREALIS, ESPORT), Lufträume als Körper mit ihren Untergrenzen, Zeitreise von 2009 bis heute, jedes Land lässt sich antippen
- Derselbe Flug mit zwei A321neo, einmal auf Luftstrassen und einmal frei: Strecke, Zeit, Treibstoff, CO₂ und Streckengebühren auf acht Strecken; kürzeste, schnellste oder billigste Route, mit und ohne Strahlstrom, mit und ohne militärische Gebiete
- Sechs Aufgaben zum Planen: Punkte (E, X, I, D, A) antippen, Item 15 entsteht dabei, dann den Plan aufgeben und annehmen oder ablehnen lassen, mit Begründung
- Bis zu 120 Flüge in beiden Welten: Säulen zeigen, wo und wie oft sich zwei Flugzeuge zu nahe kämen
- 22 Lektionen in sieben Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit fünf Themen und gerechneten Aufgaben

## Bauen

Die Quellen liegen in `free-route-airspace/src/`: `page.html`, `base.css` und `js/` (`02-staaten.js` Grenzen, erzeugt; `05-rechnen.js` Staaten, Punkte, Netz, Wind, Routensuche, Gebühren, Planprüfung und Verkehr, `06-fragen.js` Quiz und `60-lektionen.js`, alle drei auch mit `node` prüfbar; `10-basis.js`; `25-karte.js` Karte und Lufträume; `30-routen.js` Routen, Punkte, Flugzeuge; `35-verkehr.js`; `50-tafeln.js` Höhenschnitt; `65-uebung.js`; `70-start.js` Kameras, Antippen, Anzeigen, Bedienung).

```sh
node free-route-airspace/src/build.js
node free-route-airspace/src/pruefen.js
```

`build.js` fügt alles zu `free-route-airspace/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`, der Bühne `20-szene.js` aus `sigwx/` und dem A321neo aus `a321neo/`. Es rechnet auch die Musterlösungen der Aufgaben. Die Karten `karte.webp` und `karte-hoehe.webp` kommen aus `werkzeug/karte.py`, die Grenzen aus `werkzeug/staaten.js`. Für automatische Prüfungen gibt es `window.FRA`.

## Hinweis

Lernmodell, nicht für die Flugplanung. Erfunden sind die Punkte und ihre Namen, das Netz der Luftstrassen, die militärischen Gebiete, der Wind und die Flüge. Lehrwerte sind Treibstoff (2400 kg/h), Preise, die Geschwindigkeit von 450 kt und der Gewinn je Flug; das Netz ist so gewählt, dass die Luftstrassen 3 bis 5,5 % länger sind als der Grosskreis.

Echt sind die Einteilung der Staaten und die H24-Angaben (EUROCONTROL ERNIP Teil 2, Juli 2026), die Untergrenzen mit Zahl in der Karteikarte (AIP Tschechien, Ungarn, Bosnien und Herzegowina, CANSO für die Schweiz), die Gebührensätze vom 1. Januar 2026 (EUROCONTROL) und die Regel «mindestens über FL305» (EU 2021/116). Untergrenzen, die nicht nachgeprüft sind, zeichnet das Modell bei FL245 und sagt das dazu. SEE FRA steht hier für sich allein, in Wirklichkeit ist es mit den Nachbarn verbunden. Die Grenzen über dem Meer sind vereinfacht. Dass der AUP am Vortag erscheint, und die Beschreibung der FBZ sind Allgemeinwissen und nicht an einer Quelle im Netz nachgeprüft.

Höhen in der Luft sind 28-fach überhöht, Berge 13-fach, Flugzeuge stark vergrössert. Karten: NASA Blue Marble, Höhen AWS Terrain Tiles, Grenzen Natural Earth.
