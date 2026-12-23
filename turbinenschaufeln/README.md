# Turbinenschaufeln, Kühlung und Kriechen (Turbine Blades, Cooling & Creep)

`turbinenschaufeln/` (Seitentitel «Turbine Blades, Cooling & Creep», auf Englisch) zeigt, wie eine Schaufel in Gas überlebt, das heisser ist als ihr Schmelzpunkt, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Engine · Blade · Film · Creep. Der Weg der Luft durch das ganze Triebwerk steht in `leap-1a/`, reduzierter Schub in `startschub/`, Vulkanasche in `vulkanasche/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/turbinenschaufeln](https://djsunji.github.io/3dshizzl/turbinenschaufeln/)

- Der Regler unten rechts im Bild ändert je nach Teil Schub, Gastemperatur, Filmluft, Metalltemperatur oder den erstarrten Anteil
- Reiter Engine: LEAP-1A aufgeschnitten, Kühlluft um die Brennkammer herum, Verlauf der Temperatur, EGT-Sonden, EGT-Reserve, Verbrauch an Lebensdauer
- Reiter Blade: hohle Laufschaufel, ganz, mit offener Wand oder quer durchgeschnitten; Kühlung in vier Stufen, gerechnete Temperatur auf der Oberfläche, vier Schäden. Ohne Kühlung schmilzt sie
- Reiter Film: ein Stück Schaufelwand mit Filmloch, rund oder als Fächer, mit und ohne Keramik; zu viel Luft hebt den Film ab
- Reiter Creep: drei Schaufeln aus der gleichen Legierung (viele Körner, Stängel, Einkristall) kriechen im Zeitraffer bis zum Bruch, dazu Spalt und gekühltes Gehäuse; im Ofen wächst eine Schaufel mit und ohne Spirale
- 26 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `turbinenschaufeln/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wärme durch die Wand, Film, Kriechen und Triebwerk, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js`, `35-flammen.js` Licht, Formen und Flammen aus `verdichter/`; `40-schaufel.js` Schaufel; `42-filmloch.js`; `45-kriechen.js` Körner und Kriechtest; `48-guss.js` Ofen; `55-triebwerk.js` LEAP-1A; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Anzeigen, Bedienung).

```sh
node turbinenschaufeln/src/build.js
node turbinenschaufeln/src/pruefen.js
```

`build.js` fügt alles zu `turbinenschaufeln/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und das Triebwerk aus `a321neo/leap1a-geo.js`. Für automatische Prüfungen gibt es `window.BLADE3D`: `BLADE3D.hold(true)` hält die Schleife an, `BLADE3D.step(dt, n)` rechnet weiter, `BLADE3D.act('flt:dust')` drückt einen Knopf.

## Quellen

- EASA-Kennblatt E.110 (LEAP-1A): 100 % N2 = 16 645 pro Minute, Grenze 116,5 %, EGT-Grenze beim Start 1060 °C
- NETL Gas Turbine Handbook, Kapitel 4.2.2.2 und 4.4: Gas 1500 °C, Kühlluft rund 650 °C, Metall rund 1000 °C, Kühlarten, Kühl- und Leckluft 25 bis 30 %
- University of Cambridge, Phase Transformations Group: Keramik 100 bis 200 µm, 100 bis 200 °C Unterschied
- ASME Mechanical Engineering, Januar 2025: Einkristall bis neunmal so lang, Legierungen schmelzen bei rund 1200 bis 1370 °C
- Safran und CFM, 9.12.2024: neue Hochdruckschaufeln der LEAP-1A gegen Staub
- Flight Safety Foundation, «When less is more»: Nutzen von reduziertem Schub

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. CFM veröffentlicht das Innere der echten Schaufel nicht, gezeigt ist eine typische gekühlte Schaufel der ersten Stufe. Lehrwerte sind: Wärmeübergang, Masse der Schaufel (60 g), Spannung, Lebensdauer in Stunden, Temperaturen je Schubstufe, Alterung, Mehrverbrauch durch Kühlluft und die Grösse des Spalts. Im Modell halbieren rund 15 °C mehr die Lebensdauer; das NETL-Handbuch nennt für einen Fehler von rund 30 °C den Faktor zwei. Dehnung und Spalt sind zehnfach gezeichnet, die Zeit ist stark gerafft.
