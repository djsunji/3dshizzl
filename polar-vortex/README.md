# Polarwirbel und plötzliche Stratosphärenerwärmung

`polar-vortex/` (Seitentitel «Polar Vortex & Sudden Warming», auf Englisch) zeigt den Ring aus Westwind hoch über dem Nordpol, wie er zerbricht und was davon am Boden ankommt, aus 050 Meteorology (Dejan, 23.12.2026). Reiter Lessons · Vortex · Winter · Flight · Quiz. `jetstream/` zeigt den Strahlstrom auf Reiseflughöhe, `blocking/` die stehenden Wetterlagen; hier geht es um die Stratosphäre darüber.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/polar-vortex](https://djsunji.github.io/3dshizzl/polar-vortex/)

- Vier echte Winter aus ERA5, je 65 Tage: 2017/18 (der Wirbel teilt sich, danach die grosse Kälte), 2018/19 (er zerbricht, am Boden folgt wenig), 2019/20 (er bleibt stark), 2020/21 (er wird vom Pol geschoben)
- Vortex: der Wirbel als Körper von 12 bis 40 km über dem Globus, nach Temperatur gefärbt, ganz oder aufgeschnitten; dazu der Wind auf 30 und 10 km, sechs Umrisse von 5 bis 37 km, aufsteigende Wellen, sinkende Luft, kalter und warmer Boden und ein Höhenmast mit A321neo und Wetterballon
- Winter: Wind über Zeit und Höhe als Wand, davor die Temperatur einer Stadt; das Mittel nach 40 Erwärmungen von 1960 bis 2021 und jede einzelne als Säule
- Flight: A321neo zwischen London und New York mit der Flugzeit jedes Tages; Temperatur, Wind, QNH und Höhenmesserfehler an sieben Orten
- 24 Lektionen in vier Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit fünf Themen

## Bauen

Die Quellen liegen in `polar-vortex/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Felder, Zeitreihen, Umkehr, Flug, Höhenmesser; `06-fragen.js` Quiz; `10-basis.js`; `22-weltall.js` Globus; `25-wirbel.js` Wirbelkörper, Wind, Umrisse, Wellen, Mast; `33-flugzeug.js`; `35-wand.js` Reiter Winter; `40-flug.js`; `50-tafeln.js` Zeichnungen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node polar-vortex/src/build.js
node polar-vortex/src/pruefen.js
```

`build.js` fügt alles zu `polar-vortex/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`, der Bühne aus `contrails/` und dem A321neo aus `a321neo/`. Das Erdbild kommt aus `navigationsglobus/`. `daten/reihen.js` und `daten/w2018.js` lädt die Seite sofort, die anderen Winter (je 3,3 MB) erst, wenn sie gebraucht werden. `pruefen.js` vergleicht die Zahlen der Lektionen mit den Daten. Für automatische Prüfungen gibt es `window.PVM`; `window.PVM_STOP = true` vor dem Laden hält die Bildschleife an.

Die Daten erzeugt `werkzeug/` (Python mit numpy, scipy, numcodecs; Zwischendateien, etwa 9 GB, in `/tmp/w`). Der Reihe nach, im Ordner `werkzeug/`:

```sh
python3 lade.py 2018 2020 2019 2021      # Geopotential, Temperatur, Wind, potentielle Vorticity je Tag
python3 klima.py                         # Normalwerte auf 10 hPa
python3 boden.py && python3 klima_boden.py
python3 compo.py && python3 ereignisse.py
python3 packen.py 2018 2020 2019 2021 reihen
```

## Hinweis

Lernmodell, nicht für die Flugplanung. Wetterdaten: ERA5, Copernicus Climate Change Service, über [ARCO ERA5](https://github.com/google-research/arco-era5) und [WeatherBench 2](https://weatherbench2.readthedocs.io/); enthält veränderte Copernicus-Informationen, weder die Europäische Kommission noch das ECMWF haften für die Verwendung. Daten der 40 Erwärmungen: [NOAA CSL SSW Compendium](https://csl.noaa.gov/groups/csl8/sswcompendium/majorevents.html), Spalte ERA5. Rekordflug vom 9. Februar 2020: [Guinness World Records](https://www.guinnessworldrecords.com/world-records/601621-fastest-subsonic-transatlantic-commercial-flight). Wirkung am Boden in rund 70 % der Fälle und Vorhersage der Erwärmung von 2018 rund zwei Wochen voraus: [Atmos. Chem. Phys. 22, 2601 (2022)](https://acp.copernicus.org/articles/22/2601/2022/).

Der Rand des Wirbels ist eine feste Schwelle der skalierten potentiellen Vorticity, oben stärker geglättet. «Normal» ist beim Wind auf 10 hPa das Mittel von 20 Wintern (2001 bis 2020, alle 5 Tage, geglättet) und am Boden das Mittel 1990 bis 2019. Die Tage der Umkehr sind aus dem Wind um 00 UTC gerechnet; 2019 ergibt das den 3. Januar, das Compendium nennt den 1. Januar. «Nordeuropa» ist das Gebiet 5 bis 40° Ost, 52 bis 66° Nord, samt Ostsee. Die Flugzeiten gelten für den Grosskreis auf FL 340 mit Mach 0,78 und dem Wind des Tages, ohne Steigflug und Rollen; der Höhenmesserfehler rechnet mit der Tagesmitteltemperatur. Lehrwerte sind die Dichte der Wellenpunkte und die Pfeile der sinkenden Luft. Höhen sind 45-fach überhöht, das Flugzeug ist viel zu gross gezeichnet.
