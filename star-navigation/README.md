# Navigation nach den Sternen (Star Navigation)

`star-navigation/` (Seitentitel «Star Navigation», auf Englisch) zeigt, wie ein Navigator vor INS und GPS mit dem Sextanten seinen Standort fand, als Geschichte zum Fach 061 General Navigation (Dejan, 23.12.2026). Reiter Lessons · Sky · Sextant · Fix · Flight · Practice. Zeit und Sonnenstand stehen in `zeit/`, Grosskreis und Kurse auf der Kugel in `navigationsglobus/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/star-navigation](https://djsunji.github.io/3dshizzl/star-navigation/)

**Was heute geprüft wird:** Navigation nach Sternen ist kein Thema der Prüfung 061 mehr. Jeder «Exam tip» trägt darum ein Schild: grün «Still in the 061 exam» (Himmelsäquator, Deklination, 15° pro Stunde, Grosskreis, Standlinie, Koppeln) oder grau «History, not in today’s exam» (Sextant, Tafeln, Sternstandort).

- Reiter Sky: echter Himmel mit 1198 Sternen und den 57 Navigationssternen für fünf Orte, als Blick nach oben, als Himmelskuppel und auf der Erde mit den Bildpunkten der Sterne
- Reiter Sextant: Flugdeck einer C-130H mit gläserner Besatzung (nur Hülle), Periskopsextant im Dach, Blick durch das Okular. Zwei Minuten messen lassen oder selber messen
- Reiter Fix: Blatt von 120 NM mit Standlinien und Fehlerdreieck, dazu Bewegung des Flugzeugs, Coriolis, Uhrfehler und Sextantfehler
- Reiter Flight: Nachtflug Kalifornien–Honolulu mit falscher Windvorhersage, mit und ohne Sterne
- Reiter Practice: Aufgaben in neun Arten mit immer neuen Zahlen und Lösungsweg
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Am Schluss der Sternsucher der SR-71A und der Vergleich mit GPS

## Bauen

Die Quellen liegen in `star-navigation/src/`: `page.html`, `base.css` und `js/` (`02-sterne.js` Sterne und Figuren; `05-rechnen.js` Rechenkern und `08-fragen.js` Aufgaben, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Szenen, Erde und Sternhimmel; `30-globus.js` Bildpunkte, Kreise und Flug; `35-himmel.js` Blick nach oben und Kuppel; `40-deck.js` Flugdeck und Sextant; `42-okular.js` Okular; `45-blatt.js` Blatt; `48-sr71.js`; `50-tafel.js` Kurve; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node star-navigation/src/build.js
node star-navigation/src/pruefen.js
```

`build.js` fügt alles zu `star-navigation/index.html` zusammen und nimmt den Rahmen und `glasmensch.js` aus `gemeinsam/` sowie C-130H und SR-71A aus ihren eigenen Seiten (`src/auszug.js`). `src/werkzeug/sterne.py` macht `02-sterne.js` aus den Daten von d3-celestial; das ist nur für ein anderes Jahr nötig. Beim Öffnen lädt die Seite Bilder aus `navigationsglobus/` und `gnss/`. Für automatische Prüfungen gibt es `window.STAR`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Sternörter für 2027, verglichen mit PyEphem auf rund 2 Bogenminuten. Lehrwerte sind der Fehler der Windvorhersage (15 kt), das Schwanken der Blase, die Messfehler und der Flug. Ort und Innenleben des Sextanten in der C-130H und des Sternsuchers in der SR-71A sind vereinfacht, die Abstände zu den Sternen nicht massstäblich.

## Lizenz der Sterndaten

Sterne und Figuren stammen aus [d3-celestial](https://github.com/ofrohn/d3-celestial) (Hipparcos-Katalog), umgerechnet auf 2027:

```text
Copyright (c) 2015, Olaf Frohn
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```
