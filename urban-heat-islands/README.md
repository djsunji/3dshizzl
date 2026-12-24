# Städte als Wärmeinseln

`urban-heat-islands/` (Seitentitel «Urban Heat Islands», auf Englisch) zeigt am echten London, wie Städte ihr eigenes Wetter machen, aus 050 Meteorology (Dejan, 24.12.2026, Vorschlag 18 von 20). Reiter Lessons · City · Street · Flight · Practice · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/urban-heat-islands](https://djsunji.github.io/3dshizzl/urban-heat-islands/)

- Wärmekarte von 64 × 64 km rund um London, gerechnet aus der echten Bebauung, Stunde für Stunde über einen ganzen Tag
- Wind, Wolken, Jahreszeit und Stadtgrösse ändern die Insel; Vergleich mit Harlow, Brentwood und Epping
- Schnitt durch die Luft: Bodeninversion auf dem Land, durchmischte Schicht über der Stadt, Stadtwind, Abluftfahne, Dunst
- Aufgeschnittene Strasse neben einer Wiese: eingerichtete Zimmer, Läden, Doppeldecker, Cottage und Schafe, dazu Energie als Pfeile, Wärmebild, Himmelssicht, helle Dächer und Bäume
- Canary Wharf mit 16'585 Gebäuden im Wärmebild und im böigen Wind
- Mehr Quellwolken mit höherer Basis, Schauer hinter der Stadt, ein Loch im Nebel, Frost nur auf dem Land; Wolken als Volumen
- E195-E2 startet in London City aus der warmen Luft und landet durch die Thermik; Startstrecke mit der richtigen Temperatur
- 25 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Übung mit immer neuen Zahlen

## Bauen

Die Quellen liegen in `urban-heat-islands/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `22-boden.js` Boden, Wärmekarte, Lichter; `24-himmel.js`; `26-stadt.js` Gebäude; `27-platz.js` Flughafen; `30-objekte.js` Flugzeug; `40-luft.js` Wärmefeld, Schnitt, Volumen, Luftströme; `42-diorama.js` Strasse und Wiese; `44-flug.js`; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js`).

```sh
node urban-heat-islands/src/build.js
node urban-heat-islands/src/pruefen.js
```

`build.js` fügt alles zu `urban-heat-islands/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und die E195-E2 aus `e195-e2/`. **Stadt und Satellitenbilder lädt die Seite aus `steilanflug/`** (`london-daten.js` und vier `.webp`); dort nichts umbenennen. Die Bebauung (`bebauung.js`, `bebauung.webp`) macht `src/daten/bebauung.py`, das Satellitenbild der Region (`region.webp`, aus `steilanflug/fern.webp` ohne die Naht zwischen zwei Aufnahmen) macht `src/daten/fern.py`. Für automatische Prüfungen gibt es `window.UHI`.

## Quellen

- Stärke der Insel: Oke 1973 und 1981 (Stadtgrösse, Wind, Strassenschlucht), Watkins und Kolokotroni (London, Sommer 1999), Gedzelman u. a. 2003 (New York)
- Luft darüber: Hidalgo u. a. 2008 (Stadtwind Toulouse), Barlow u. a. 2011 (Mischungshöhe London)
- Wolken, Regen, Nebel: Theeuwes u. a. 2019 (London und Paris), Liu und Niyogi 2019 (85 Studien zum Regen), Gautam und Singh 2018 (Nebel über Delhi)
- Startstrecke: CAA Safety Sense Leaflet 7 (10 % mehr je 10 °C)
- Bebauung: © ESA WorldCover 2021 (CC BY 4.0), enthält veränderte Copernicus-Sentinel-Daten
- Gebäude, Wasser und Strassen: © OpenStreetMap contributors (ODbL) und weitere über Overture Maps; Bild: Copernicus Sentinel-2, 25.05.2026

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Temperaturen kommen aus einem einfachen Modell mit zwei Luftsäulen, das auf die Messwerte aus der Literatur abgestimmt ist, keine Messung für einen bestimmten Tag. Vereinfacht sind: Das Gelände ist eben, Höhen der Luft sind überhöht gezeichnet (der Faktor steht auf der Karte), der Unterschied der Bewölkung zwischen Stadt und Land ist deutlicher als in Wirklichkeit, und Windprofil, Thermik, Schauer, Flugbahn und Startstrecke sind Lehrwerte.
