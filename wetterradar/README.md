# Wetterradar im Cockpit

`wetterradar/` (Seitentitel «Weather Radar in the Cockpit», auf Englisch) zeigt, was das Wetterradar eines A321neo sieht und was nicht, aus 062 Radio Navigation und 050 Meteorology (Dejan, 23.12.2026). Reiter Lessons · Radar · Avoid · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/wetterradar](https://djsunji.github.io/3dshizzl/wetterradar/)

- Das Radarbild ist gerechnet: Strahl von 3,5°, Gewitter mit Regen, Hagel und Eis, Dämpfung im Regen, Bodenechos vom echten Gelände der Alpen und der Poebene
- Tilt von −15° bis +15° oder automatisch, Gain, Reichweite 10 bis 160 NM, WX, WX+T und MAP, mit und ohne Lageausgleich der Antenne
- Volumenwolken, in die man hineinsehen kann (Stärke des Echos in Farbe), Radarschatten in Violett, Bodenechos auf dem Gelände
- Offene Nase mit Antenne, Blick aus dem Cockpit, Navigationsdisplay, Seitenansicht mit Höhenschnitt
- Microburst am Anflug und beim Start in Malpensa mit den drei Stufen der Windshear-Warnung
- «Avoid»: ein zufälliges Gewitterfeld nur nach dem Radar umfliegen, danach Karte mit dem kleinsten Abstand
- 26 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Übungsfragen in vier Themen, teils gerechnet

`radar/` und `satellitenbild/` erklären das Radar allgemein und das Wetterradar am Boden, hier geht es um die Bedienung im Flug.

## Bauen

Die Quellen liegen in `wetterradar/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Radar, Gewitter, Wege und Fragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bühne; `25-gelaende.js`; `30-flugzeug.js` A321neo, Nase und Cockpit; `35-wolken.js`; `40-radar.js` Strahl, Displays und Schnitt; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node wetterradar/src/build.js
node wetterradar/src/pruefen.js
```

`build.js` fügt alles zu `wetterradar/index.html` zusammen, mit dem Rahmen und den Volumenwolken aus `gemeinsam/` und dem A321neo aus `a321neo/`. Gelände und Satellitenbild lädt die Seite aus `mindesthoehen/`. Für automatische Prüfungen gibt es `window.WXR`, `window.WXR_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Gewitter, Wind und Flüge sind erfunden. Quellen: Airbus Safety First «Optimum use of weather radar» (Tilt-Regeln, 40 NM, 20 NM, 5'000 ft), Honeywell RDR-4000 (Farben nach dBZ, Windshear-Grenzen), FAA AC 20-68C (Vorsicht am Boden), Skybrary, Lernziele nach EASA 062 03 und 050.

Lehrwerte sind Stärke und Aufbau der Echos, Dämpfung, Rauschgrenze, Stärke der Bodenechos, Gain-Bereich, automatischer Tilt und die Schwelle für Turbulenz. Magenta steht in WX für Echos ab 50 dBZ und in WX+T nur für Turbulenz. Die Farben im MAP-Modus sind nicht an einer Quelle nachgeprüft. Der Gefahrenbereich von 5 m ist ein Beispiel, es gilt das Handbuch des Flugzeugs. Von aussen sind Höhen doppelt so gross gezeichnet und das Flugzeug vergrössert, die Lage der Pisten von Malpensa ist ungefähr. Gelände: Terrain Tiles (AWS), Bild: Copernicus Sentinel.
