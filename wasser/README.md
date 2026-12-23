# Wasser und Abwasser im Flugzeug (Water & Waste Systems)

`wasser/` (Seitentitel «Water & Waste Systems», auf Englisch) zeigt Frischwasser, Vakuumtoilette, beheizte Abläufe und die Entsorgung aufgeschnitten und in Funktion, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Aircraft · Fresh · Toilet · Drains. Der Kabinendruck steht in `druckkabine/`, die übrigen Systeme in `systeme-e195/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/wasser](https://djsunji.github.io/3dshizzl/wasser/)

- Reiter Aircraft: A321neo mit durchsichtiger Hülle, Frischwasser, Grauwasser und Toilettenabwasser getrennt schaltbar, Verbrauch nach Fluggästen und Flugzeit, am Boden mit Wasser- und Toilettenwagen, Leck in den Elektronikraum
- Reiter Fresh: Tank unter Luftdruck (Zapfluft, Kompressor, Bodenanschluss), Füllen, Überlauf und Ablassen; Waschbecken mit Warmwassergerät, Thermostat und Übertemperaturschalter
- Reiter Toilet: Vakuumtoilette mit Spülventil, Abscheider, Rückschlagventil und Gebläse unter 16 000 ft, Tank voll, Absperrventil; zum Vergleich die ältere Umwälztoilette
- Reiter Drains: Ablaufventil und beheizter Mast mit Eis und Überlauf, beheizte Leitung, Entsorgungsklappe mit Ventil und Deckel, blaues Eis am CRJ900 bis ins Triebwerk
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `wasser/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Druck, Füllstände, Spülung, Eis und Verbrauch, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js`, `30-schnitt.js` und `35-volumen.js` Licht, Grundformen, Schnittgehäuse und Volumen aus `brandschutz/`; `32-wasser.js` Tanks mit Flüssigkeit, Tropfen, Kugelhahn, Eis; `40-tank.js`; `45-becken.js`; `50-toilette.js`; `55-ablauf.js` Ablauf und Entsorgung; `57-flugzeug.js` A321neo und CRJ900; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node wasser/src/build.js
node wasser/src/pruefen.js
```

`build.js` fügt alles zu `wasser/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und die Flugzeuge aus `a321neo/` und `crj900/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.WATER3D`: `WATER3D.hold(true)` hält die Schleife an, `WATER3D.step(dt, n)` rechnet weiter, `WATER3D.act('wc:flush')` drückt einen Knopf.

## Quellen

- D. Scholz, HAW Hamburg, Skript Flugzeugsysteme, ATA 38: A321 mit 200 l Frischwasser und 170 l Abwasser, 0.2 l pro Fluggast und Stunde (0.11 Becken, 0.07 Spülung, 0.02 Küche), Vakuumgebläse am Boden und unter 16 000 ft, beheizte Ablaufmasten
- FAA AC 120-39 (Eis aus Wasser- und Toilettenanlagen) und 14 CFR 25.1455 (Abläufe dürfen kein gefährliches Eis bilden)
- Aviation Safety Network: Boeing 727 N280US, 4. Januar 1990, blaues Eis reisst Triebwerk 3 ab
- ATSB AO-2008-003: Boeing 747-400 VH-OJM, 7. Januar 2008, vereister Küchenablauf, Wasser auf drei von vier Generatorsteuergeräten
- FAA-Lufttüchtigkeitsanweisung 2023 zur Boeing 787 (Kupplungen der Wasserleitungen über dem Elektronikraum)
- 40 CFR 141.803: Desinfektion und Wasserproben in den USA

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Die Bauteile sind vereinfacht, nicht im gleichen Massstab und keinem Hersteller nachgebaut. Lehrwerte sind: 25 psi im Wassertank, Schaltpunkte des Kompressors (23 und 26.5 psi) und des Überdruckventils, Temperaturen des Warmwassergeräts (43, 47 und 88 °C), Sog des Gebläses (5 psi) und Mindestsog zum Spülen (4.5 psi), alle Zeiten, 0.08 l Ausscheidungen und Papier pro Fluggast und Stunde, 10 l Vorfüllung, die Temperaturen am Mast sowie Grösse und Wachstum des Eises. Das Ablaufventil mit Schwimmer zeigt nur das Prinzip. Im A321neo sind die Leitungen dicker als in Wirklichkeit, ihre Lage und die der Masten und Klappen ist angenähert. Das blaue Eis ist am CRJ900 gezeigt, obwohl der Unfall von 1990 eine Boeing 727 betraf; die vordere Toilettenklappe ist dort angenommen.
