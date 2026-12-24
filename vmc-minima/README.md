# VMC-Minima und Sonder-VFR (VMC Minima & Special VFR)

`vmc-minima/` (auf Englisch) zeigt für das Fach 010 Air Law, wie weit man als VFR-Pilot von Wolken wegbleiben muss, wie viel Sicht nötig ist und was in einer Kontrollzone gilt (Dejan, 23.12.2026). Die Luftraumklassen selbst stehen in `luftraum/`, die Dienste der Flugsicherung in `flugsicherung/`. Reiter Lessons · Minima · Zone · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vmc-minima](https://djsunji.github.io/3dshizzl/vmc-minima/)

- Schutzraum von 1,500 m und 1,000 ft im wahren Massstab um eine Cessna 172 oder einen H145, daneben, darüber oder darunter echte Volumenwolken. Klasse, Höhe, Sicht, Abstand, Fahrt, Tag und Nacht sind einstellbar, die Tabelle rechnet mit
- Warum die Werte so sind: eine E195-E2 kommt aus der Wolke oder entgegen, mit der Zeit, die zum Reagieren bleibt
- Tiefes Höhenband (3,000 ft über Meer oder 1,000 ft über Grund, die höhere gilt) als farbige Fläche über dem echten Gelände bis zu den Alpen
- Kontrollzone Bern: Hauptwolkenuntergrenze, Bedeckung, Boden- und Flugsicht, freier Raum für die Platzrunde, Entscheid VFR, Sonder-VFR oder keines von beiden, Durchflug, Warten auf einen IFR-Anflug
- Flug Thun–Bern unter sinkender Wolke mit sechs Verhalten des Piloten und Höhenprofil
- 26 Lektionen in fünf Gruppen, dazu Übungsfälle mit immer neuen Werten

## Bauen

```sh
node vmc-minima/src/build.js
node vmc-minima/src/pruefen.js
```

`src/js/`: `05-rechnen.js` Rechenkern (Tabelle, Kontrollzone, Zeiten, Flug), `08-hoehen.js` Geländehöhen, `25-gelaende.js` und `27-baeume.js` Landschaft, `30-flieger.js` Flugzeuge und Lichter, `32-brett.js` Uhren im Cockpit, `42-himmel.js` Wolken, Dunst, Nacht und Bildaufbau, `45-zeichen.js` Hilfslinien, `50-tafel.js` Höhenprofil, `60-lektionen.js`, `65-uebung.js`, `70-start.js` Bewegung, Kameras und Bedienung.

`build.js` holt Bühne und Volumenwolken aus `wolkenatlas/src/js/`, die Cessna 172 aus `cessna-172/`, den H145 aus `h145/`, die E195-E2 aus `e195-e2/` und Rahmen und gläsernen Piloten aus `gemeinsam/`. Passt eine Stelle dort nicht mehr, bricht der Bau ab. Zur Laufzeit lädt die Seite `../anflugkarte/bern-data.js` und `bern-*.webp`. `pruefen.js` prüft ohne Browser die Tabelle, die Kontrollzone, die Zahlen der Lektionen und alle Flüge. Für Tests: `window.VMC`; `window.VMC_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach SERA.5001 (Tabelle S5-1), SERA.5005, SERA.5010 mit GM1 SERA.5010(c) und SERA.8005(b) der EU (923/2012, geändert durch 2016/1185 und 2024/404). Das Vereinigte Königreich hat andere Werte, und die Behörde jedes Landes kann Ausnahmen festlegen: es gilt die AIP. Die Kontrollzone ist auf einen Zylinder von 6 km Radius bis 3,500 ft vereinfacht. Wetter, Platzrunde und Flug sind Beispiele. 12.5 s zum Reagieren stammen aus FAA AC 90-48D. Von weitem sind die Flugzeuge vergrössert, und die Aussenansichten zeigen weniger Dunst, als der Pilot sieht. Luftbilder: SWISSIMAGE, © swisstopo.
