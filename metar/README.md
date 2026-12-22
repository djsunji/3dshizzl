# METAR to Sky: Wetterberichte in 3D

`metar/` (Seitentitel «METAR to Sky», auf Englisch) baut aus einem METAR oder TAF den Himmel über Zürich (Fach 050 Meteorology, 15.12.2026). Man tippt einen Bericht ein oder nimmt ein Beispiel, und die Szene zeigt Wind am Windsack, Sicht und RVR, Wetter, Wolkenschichten mit Ceiling und Niederschlag. Ein A321neo fliegt dazu den ILS 14 und landet oder startet durch. Reiter Lessons · METAR · TAF · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/metar](https://djsunji.github.io/3dshizzl/metar/)

- Reiter METAR: Eingabe, Beispiele und Zufallswetter (Hochnebel, Nebel, Regen, Schauer, Gewitter, Schnee, Bise, Föhn …), jede Gruppe einzeln entschlüsselt, Trend (BECMG/TEMPO/NOSIG) zuschaltbar. Unten Wind auf den Pisten 14, 28 und 16, Ceiling, CAVOK-Bedingungen und VFR in der CTR (SERA.5005). Anflugkategorie CAT I, II oder IIIA mit RVR-Minimum und Anflugverbot, Tag, Nacht oder Zeit aus dem Bericht
- Reiter TAF: Gültigkeit als Zeitleiste mit BECMG, TEMPO, PROB und FM; mit dem Schieber die Stunde wählen, TEMPO ein- oder ausblenden, der Himmel folgt
- Reiter Practice: «Decode» fragt eine Gruppe ab (Wind, Sicht, RVR, Wetter, Wolken, Ceiling, Temperatur, QNH, Seitenwind, VFR), «Read the sky» zeigt Wetter in 3D und man wählt das passende METAR. Punkte bleiben im Browser
- Ansichten Overview, Runway, Cockpit, Side, Above. Sicht nach Koschmieder (Extinktion 3 ÷ Sicht) in der Dunst- oder Nebelschicht, Pistenlichter (Anflugbefeuerung, Mittellinie, TDZ, PAPI) bis zur RVR sichtbar, im Cockpit Weiss in der Wolke
- Wolken als Schichten aus Rauschen (FEW 1–2, SCT 3–4, BKN 5–7, OVC 8 Achtel), Stratus, Cumulus, Cirrus, CB mit Amboss und TCU, Regen- und Schneefall, Blitze, nasse oder verschneite Piste
- 18 Lektionen in vier Gruppen (Reading a METAR, On the approach, TAF, Weather at Zürich), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B

## Bauen

Die Quellen liegen in `metar/src/`: `page.html`, `base.css` und `js/` (`05-metar.js` Lesen und Schreiben von METAR und TAF, Zufallswetter, Ceiling, CAVOK, Seitenwind, auch mit `node` prüfbar; `10-basis.js` Pisten, Anflug, Zustand; `20-szene.js` Bild, Himmel, Gelände, Sichtmodell; `30-wolken.js` Wolkenschichten, Türme, Niederschlag, Blitz; `35-flughafen.js` Lichter, Windsack, RVR-Messgeräte, A321neo; `40-wetter.js` Bericht in die Szene, Anflugentscheid; `50-berichte.js` Beispiele; `60-lektionen.js`; `65-uebung.js` Übung; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node metar/src/build.js
node metar/src/pruefen.js
```

baut `metar/index.html` und prüft den Rechenkern (Gruppen, Trend, TAF-Änderungen, Ceiling, CAVOK, Seitenwind, 600 Zufallsberichte hin und zurück). Mit `DEBUG=1` entsteht `debug.html` (`window.MS`); diese Datei gehört nicht ins Repository. Gelände und Luftbild kommen zur Laufzeit aus `luftraum/` (`zh-data.js`, `zh-aerial.webp`, `zh-airport.webp`), der A321neo aus `a321neo/src/a321-auszug.js`.

## Hinweis

Lernmodell, nicht für die Flugvorbereitung. Alle Berichte sind erfunden. Gelände (250-m-Raster, nicht überhöht) und Luftbild SWISSIMAGE aus dem Luftraum-Modell, © swisstopo. Regeln nach ICAO Annex 3, EASA-Lernzielen 050.10 und Air OPS (Anflugverbot, CMV); Minima CAT I DA 200 ft/RVR 550 m, CAT II DH 100 ft/300 m, CAT IIIA DH 50 ft/200 m als Lehrwerte, keine Zürcher Verfahrensdaten. Wolkenformen und Sicht vereinfacht. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
