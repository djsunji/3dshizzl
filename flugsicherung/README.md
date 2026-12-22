# Flugsicherungsdienste (Air Traffic Services)

`flugsicherung/` (Seitentitel «Air Traffic Services», auf Englisch) zeigt die Flugverkehrsdienste aus 010 Air Law auf einem Flug: eine A321neo fliegt von Zürich nach Mailand und wird von neun Stellen betreut, eine Cessna 172 fliegt nach VFR über den Gotthard und spricht mit dem Fluginformationsdienst (Dejan, 22.12.2026). Reiter Lessons · Flight · Airspace · Practice. Funkphrasen kommen nicht vor, dafür gibt es den Funktrainer. Luftraumklassen stehen in `luftraum/`, Staffelung in `staffelung/`, die Suche in `suche-rettung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugsicherung](https://djsunji.github.io/3dshizzl/flugsicherung/)

- Karte mit echtem Gelände: CTR, TMA und CTA von Zürich und Mailand als durchscheinende Körper, der Raum der zuständigen Stelle leuchtet, ein Strahl führt von der Stelle zum Flugzeug. Der Flugweg hat die Farbe der Stelle
- Flugplatz aus der Nähe: Zurückstossen, Rollen, Start, Blick aus der Turmkanzel, Vorfeld und Manövrierfläche eingefärbt, Fahrzeug auf der Piste mit Durchstart, Start bei VMC und im Nebel
- Kette der Stellen zum Antippen, von Delivery bis Ground in Mailand. «Milan not ready»: Zürich behält den Flug und lässt ihn warten
- Fluginformationsdienst mit Gewitter, ausgefallenem VOR, Freiballon und Gegenverkehr, AFIS in Samedan, Alarmdienst mit den drei Phasen
- 22 Lektionen in sieben Gruppen, je mit Watch, Try it, «Exam tip» und Frage; Übung mit 31 Fragen und «Who is it?» mit immer neuen Stellen auf dem Flug

## Bauen

Die Quellen liegen in `flugsicherung/src/`: `page.html`, `base.css`, `js/` (`05-rechnen.js` Lufträume, Flug, Übergaben und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js`; `30-objekte.js` Flugzeuge, Türme, Strahl; `32-luftraum.js`; `35-wolken.js` Gewitter; `38-verkehr.js` Verkehr, Hinweise, Alarmdienst; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung) und `platz/40-platz.js` (Flugplatz).

```sh
node flugsicherung/src/build.js
node flugsicherung/src/pruefen.js
```

`build.js` fügt alles zu `flugsicherung/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, den Flugplatz aus `rollen/src/js/`, dazu A321neo, Dash 8-400 und Cessna 172. Beim Öffnen lädt die Seite `alpen-data.js` und `alpen-bild.webp` aus `mindesthoehen/`. Für automatische Prüfungen gibt es `window.ATS`; `window.ATS_STOP = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für die Navigation. Lufträume, Sektoren, Route, Höhen und Übergabepunkte sind vereinfacht, die FIR-Grenze folgt grob dem Alpenkamm. Der Flugplatz ist ein Modellplatz mit Piste 27, nicht der echte Flughafen Zürich. Höhen sind 1,8-fach überhöht, das Gelände ist im Bild leicht geglättet, Flugzeuge und Gebäude auf der Karte vergrössert, die Zeiten am Boden gekürzt. Regeln nach (EU) 2017/373 (Part-ATS), ICAO Annex 11 und PANS-ATM. Enthält veränderte Copernicus-Sentinel-Daten 2025/2026.
