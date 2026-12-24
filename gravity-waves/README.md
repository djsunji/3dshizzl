# Schwerewellen und Morning Glory (Gravity Waves & Morning Glory)

`gravity-waves/` (Seitentitel «Gravity Waves & Morning Glory», auf Englisch) zeigt für das Fach 050 Meteorology, warum stabile Luft schwingt, wie daraus Leewellen über einem Gebirge werden und wie eine Wolkenrolle Hunderte Kilometer weit läuft (Dejan, 23.12.2026). Reiter Lessons · Air · Mountain · Glory · Fly. Den Flug in den Bergen zeigt `gebirgsflug/`, Land- und Seewind `lokalwinde/`, den Segelflug `segelflug/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gravity-waves](https://djsunji.github.io/3dshizzl/gravity-waves/)

- Reiter Air: ein Luftpaket wird angehoben und schwingt, in fünf Schichtungen von Inversion bis überadiabatisch. Mit Wind zeichnet es eine Welle: Wellenlänge = Wind mal Schwingungsdauer
- Reiter Mountain: Leewellen über der echten Sierra Nevada mit Wind, Winkel, Schichtung und Feuchte. Föhnmauer, Rotor- und Linsenwolken, gefangene Wellen, Wellen, die nach oben laufen und brechen, Schnitt mit Strömung oder Auf- und Abwind, Einstufung MOD und SEV MTW
- Reiter Glory: die Morning Glory zieht am echten Flugplatz Burketown vorbei, mit Wind, Barograph und Inversion. Dazu die Entstehung über Cape York auf der Karte
- Reiter Fly: eine DA42 quert den Kamm gegen den Wind, eine Cessna 172 landet in Burketown, während die Böenfront kommt, eine ASK 21 fliegt entlang der Rolle
- 24 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

Das Gelände ist nicht überhöht. Alle Wolken sind gerechnete Volumen.

## Bauen

Die Quellen liegen in `gravity-waves/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Luftpaket, Gebirgswelle, Morning Glory und Flüge, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Himmel und Volumenwolken; `25-gelaende.js` Landschaften und Flugplatz; `28-ask21.js` Segelflugzeug; `30-dinge.js` Flugzeuge, Stromlinien, Schnittwand, Luftpaket, Kartenlinien; `40-ablauf.js` Wetter, Licht und Flug; `60-lektionen.js`; `70-start.js` Kameras, Diagramme, Bedienung).

```sh
node gravity-waves/src/build.js
node gravity-waves/src/pruefen.js
```

`build.js` holt Rahmen, Volumenwolken und den durchsichtigen Menschen aus `gemeinsam/`, die Cessna 172 über `instrumente/src/c172-auszug.js`, die DA42 über `da42/src/da42-auszug.js` und Rumpf- und Flügelhelfer aus `vorflug/`. Neben `index.html` braucht die Seite `gelaende-data.js` und die fünf `.webp`. Diese erzeugt `werkzeug/gelaende.py` aus Terrain Tiles (AWS) und ESA WorldCover 2021 (enthält veränderte Copernicus-Sentinel-Daten). `window.GWAVE` dient automatischen Prüfungen, `window.GWAVE_STOP = true` hält die Bildschleife an.

## Zahlen

- Morning Glory vom 4. Oktober 1979 (Messung in Burketown): 11.2 m/s, 10 km Abstand, 0.8 hPa, stabile Schicht 630 m
- Gebirgswellen: Bedingungen und Brechhöhe nach FAA AC 00-57, Empfehlungen zu Höhe und Anflugwinkel nach dem Merkblatt der irischen IAA, Stärke der Wellen nach dem Sierra Wave Project
- SEV MTW ab 3 m/s (600 ft/min) abwärts nach dem SIGMET-Leitfaden der ICAO. Die Grenze für MOD MTW (350 bis 600 ft/min) stammt aus Fachwissen und wurde nicht an der Quelle nachgelesen
- Vereinfacht sind die Wellenrechnung, die Turbulenz, das Verhalten der Flugzeuge und der Ablauf der Seewinde

## Hinweis

Lernmodell, nicht für den Flugbetrieb.
