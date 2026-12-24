# Eisnebel und Diamond Dust (Ice Fog & Diamond Dust)

`ice-fog/` (Seitentitel «Ice Fog & Diamond Dust», auf Englisch) zeigt Nebel aus Eis bei −30 °C und kälter und seinen schönen Verwandten, die glitzernden Eiskristalle bei klarem Himmel (050 Meteorology; Dejan, 23.12.2026). Schauplatz ist Fairbanks in Alaska, massstäblich und nicht überhöht. Reiter Lessons · Airport · Take-off · Crystals · Identify. Strahlungsnebel und andere Nebelarten stehen in `nebel/`, Halos in `halos/`, Kondensstreifen in `contrails/`, die RVR-Messung in `wettermessung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ice-fog](https://djsunji.github.io/3dshizzl/ice-fog/)

- Airport: Eisnebel, Diamond Dust, gefrierender Nebel oder Dunst über Flugplatz und Stadt. Temperatur, Wind, Inversion und Wasserquellen sind einstellbar, die Sicht am Flugplatz und in der Stadt wird gerechnet. Sechs Ansichten, bei Nacht Lichtsäulen
- Take-off: Der Start eines A321neo macht bei −42 °C seine eigene Nebelspur. RVR an TDZ, MID und END über der Zeit, Wartezeit des nächsten Flugzeugs für 125, 400 oder 550 m
- Crystals: gleich viel Eis in vielen kleinen oder wenigen grossen Teilchen, der Weg des Lichts durch beide, warmes Abgas am Stand mit Mischungsdiagramm
- Identify: acht Beobachtungen benennen, mit Punktzahl und Begründung
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Nebel, Rauchfahnen und Nebelspur sind ein Volumen, durch das ein Strahl läuft. Kugeln als Wolken kommen nicht vor. Die Sonne steht 6° hoch: Gebäude, Bäume und Flugzeuge werfen lange Schatten, auch auf den Nebel. Läuft das Bild langsamer als 30 Mal je Sekunde, wird der Nebel von selbst gröber gerechnet.

## Bauen

Die Quellen liegen in `ice-fog/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Sättigung, Mischung, Nebelbilanz, Nebelspur, RVR, auch mit `node` prüfbar; `10-basis.js` Zustand; `25-gelaende.js` Gelände, Häuser, Wald; `30-flugzeug.js` A321neo; `35-platz.js` Flugplatz, Lichter, Kraftwerke, Lichtsäulen; `37-schatten.js` Schattenkarte und Lampenschein; `40-nebel.js` Volumen und Glitzern; `45-wetter.js` Wetter und Ablauf des Starts; `55-labor.js` Teilchen und Diagramme; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node ice-fog/src/build.js
node ice-fog/src/pruefen.js
python3 ice-fog/werkzeug/gelaende.py   # nur für neues Gelände, braucht rasterio, scipy und Pillow
```

`build.js` nimmt den Rahmen aus `gemeinsam/`, das Flugzeug aus `a321neo/` und Bühne, Strahlenrechnung und Eistabelle aus `halos/src/js/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ICEFOG`; `window.ICEFOG_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Quellen: [Wolkenatlas der WMO](https://cloudatlas.wmo.int/en/ice-fog.html) (Eisnebel, Diamond Dust, gefrierender Nebel), C. S. Benson, Ice Fog: Low Temperature Air Pollution, 1965 (DTIC AD0631553: Wasserquellen, Dichte und Tiefe des Nebels in Fairbanks), Bericht zu Eisnebel auf Flugplätzen in Alaska, 1966 (DTIC AD0632960: Nebelspur nach dem Start, 5 bis 15 Minuten), Geophysical Institute der Universität von Alaska, FAA AIM 7-1-29 (METAR). Pistendaten: AirNav, PAFA.

Lehrwerte sind die Nebelbilanz mit ihren Verlusten, Breite, Tiefe und Lebensdauer der Nebelspur, die Feuchte der Talluft, die Radien 5 und 50 µm, die Höhe der Rauchfahnen und die acht Fälle. Die Wassermengen stammen aus den 1960er-Jahren. Gebäude und Rollwege sind vereinfacht und stehen ungefähr. Hauskamine und Polarlicht sind Schmuck, sie stehen für keine gemessene Lage. Dass manche Stationen Eisnebel als FZFG melden, stammt aus dem Gedächtnis; die EASA-Grenze 550 m für LVTO ebenso. Ringe und Nebensonnen sind gerechnet und etwas heller gezeichnet, als sie meist sind.

Gelände: Copernicus DEM. Bild: Copernicus Sentinel-2 vom 10. Februar 2025. Wald und Häuser: ESA WorldCover.

Nicht geprüft: echtes Handy und Bildrate auf einer echten Grafikkarte.
