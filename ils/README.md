# ILS von innen: Keulen, falsche Gleitwege, gestörte Schutzzone (ILS from the Inside)

`ils/` (Seitentitel «ILS from the Inside», auf Englisch) zeigt für das Fach 062 Radio Navigation das unsichtbare Signal eines ILS und was der Empfänger im A321neo daraus macht (Dejan, Vorschlagsliste vom 22.12.2026, Nummer 8). `piste/` zeigt, wo die Antennen stehen, `verfahren/` den Anflug; hier geht es um das Feld selbst und seine Störungen. Reiter Lessons · Signal · Areas · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ils](https://djsunji.github.io/3dshizzl/ils/)

- 90 Hz und 150 Hz als Farben im Raum, dazu die Anzeige im Cockpit mit beiden Tönen als Balken und der DDM.
- Antennenreihe des Localizers mit 2 bis 20 Antennen, CSB und SBO, Clearance-Signal, Kursbreite 105 m an der Schwelle, Rückkurs.
- Gleitweg: der Boden als Spiegel, Antennenhöhe und Winkel, falsche Gleitwege bei 6°, 9°, 12° und 15°. Der A321neo fängt den falschen Gleitweg bei 9° ein und zieht hoch.
- Störungen: Cessna 172, A321neo oder 747-8 vor dem Localizer oder dem Gleitwegmast, reflektierte Welle, Kursabweichung in µA gegen die Grenzen von CAT I und III. Start über den Localizer, Schnee vor dem Mast.
- Überwachung: Der Kurs verschiebt sich, der Monitor schaltet nach 10, 5 oder 2 Sekunden ab, die Flagge erscheint.
- Fly: selbst von Hand nach den Nadeln bis 200 ft fliegen, auf Wunsch mit der 747-8 im Signal.
- 23 Lektionen in vier Gruppen und Übungsfragen nach Thema. Wolken als Volumenwolken.
- Ansichten: All, Behind, Pilot, Side, Map, LOC, Mast, Jet.

## Bauen

Die Quellen liegen in `ils/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Antennenfeld, Empfänger, Störungen, Flüge und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz; `28-antennen.js` Antennen; `30-objekte.js` Flugzeuge und Schutzzonen; `32-felder.js` farbige Felder, Keulen und Wellen; `35-wolken.js`; `40-anzeige.js` Nadeln, Tonbalken und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen und Handflug; `70-start.js`). `build.js` hängt die Flugzeuge, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node ils/src/build.js
node ils/src/pruefen.js
```

baut `ils/index.html` und prüft den Rechenkern (rund 32,000 Einzelprüfungen: Kursmitte und Vollausschlag, Clearance bis 35°, falsche Gleitwege, Schnee, Störungen, Überwachung, alle Flüge, Übungsfragen). Im Browser steht `window.ILS` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Grenzwerte für Kursbreite, Bedeckung, Kursabweichungen und Überwachung nach ICAO Annex 10 Band I. Die Lektionen erwähnen zwei echte Ereignisse (Eindhoven, 31.05.2013, falscher Gleitweg; München, 03.11.2011, Start über den Localizer), stellen sie aber nicht nach. Vereinfacht: Antennenströme, ebener Boden als Spiegel, das störende Flugzeug als wenige reflektierende Flächen, Grösse der Schutzzonen. Die echten Zonen legt jeder Flugplatz selber fest. Mit nur zwei Antennen ist das Clearance-Signal des Modells erst bis rund 33° sauber. Flugplatz und Gelände sind erfunden.
