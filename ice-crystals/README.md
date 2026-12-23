# Eiskristalle in grosser Höhe (High-Altitude Ice Crystals)

`ice-crystals/` (Seitentitel «High-Altitude Ice Crystals», auf Englisch) zeigt, warum ein heisses Triebwerk weit weg vom Gewitterkern vereisen kann (050 Meteorology, dazu 021 und 070; Dejan, 23.12.2026). Reiter Lessons · Storm · Engine · Signs · Avoid. Vereisung durch unterkühlte Tropfen steht in `vereisung/`, Niederschlag in `niederschlag/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ice-crystals](https://djsunji.github.io/3dshizzl/ice-crystals/)

- Storm: tropisches Gewittersystem von aussen, im Schnitt (Wolke, Eisgehalt oder Radarecho), von oben als Karte und aus der Wolke heraus; dazu drei Streifen, die Eis und Echo auf derselben Strecke vergleichen
- Engine: aufgeschnittenes LEAP-1A. Kristalle prallen am Fan ab, schmelzen im Verdichter, Eis wächst an warmen Leitschaufeln und löst sich. Folgen: Surge, Flameout, Rollback, Schaufelschaden, je mit N1, EGT und Vibration; Nahaufnahme kalte und warme Schaufel
- Signs: Bug der A321neo, Blick des Kapitäns («Regen» auf der Scheibe, Elmsfeuer in der Nacht), aufgeschnittene Temperatursonde, die bei 0 °C stehen bleibt
- Avoid: sechs Wege am System vorbei, Bordradar mit Neigung und Verstärkung, Zeit im Eis und Umweg
- 24 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Die Wolken sind ein einziges echtes Volumen: Ein Strahl läuft im Shader durch die Dichte. Schnitt, Karten, Bordradar und Wege rechnen mit denselben Formeln.

## Bauen

Die Quellen liegen in `ice-crystals/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-meer.js`; `30-flugzeug.js` A321neo, Cockpitbildschirme, Kristalle, Scheibe; `40-volumen.js` Gewitter; `45-flammen.js`; `45-sturm.js` Karten, Wege, Anzeigen; `50-triebwerk.js` Triebwerk und Leitschaufel; `55-sonde.js` Temperatursonde; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node ice-crystals/src/build.js
node ice-crystals/src/pruefen.js
```

`build.js` fügt alles zu `ice-crystals/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, Flugzeug, Cockpit und Triebwerk aus `a321neo/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ICX`; `window.ICX_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die A321neo mit LEAP-1A dient als Beispiel, die gezeigten Ereignisse stammen nicht von diesem Triebwerk.

Quellen: Boeing Aero, «Engine Power Loss in Ice Crystal Conditions» und «Avoiding Convective Weather Linked to Ice-Crystal Icing Engine Events» (Häufigkeit, Höhe, Temperatur, Anzeichen, Folgen, Neustart); SKYbrary (Reflexion, Rollback, Abstand); FAA-Lufttüchtigkeitsanweisungen zu GEnx und CF6 (50 NM, Enteisung vor dem Sinkflug); NASA NTRS 20205006658 (gemessener Eisgehalt); JTSB zum Airbus A320 JA04JJ vom 9. Juli 2016; 14 CFR Part 33, Appendix D.

Lehrwerte sind Form und Grösse des Systems, Verteilung von Eis und Echo, Temperaturen und Schmelzzone im Triebwerk, Wachstum des Eises, N1, EGT und Vibration, Aufbau der Sonde und die Umwege. Die Zeit läuft schneller, Kristalle und Eis sind vergrössert. Nur der Schnitt streckt die Höhen, und zwar fünfmal.
