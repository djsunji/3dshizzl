# Türen, Scheiben und Regenschutz (Doors, Windows & Rain Protection)

`tueren/` (Seitentitel «Doors, Windows & Rain Protection», auf Englisch) zeigt Türen, Frachttüren, Cockpit- und Kabinenscheiben und den Regenschutz für das Fach 021 Airframe & Systems (Dejan, 22.12.2026). Reiter Lessons · Doors · Windows · Rain. Druckkabine, Notrutschen und Vereisung stehen in `druckkabine/`, `notfall/` und `vereisung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/tueren](https://djsunji.github.io/3dshizzl/tueren/)

- Reiter Doors: alle Türen der A321neo mit Türseite des ECAM, durchsichtige Kabinentür mit Anschlägen, Griff und Druckregler, Restdruck, Tür ohne Sicherung (Alaska 1282), Frachttür mit Haken, Riegel und Vent Door samt grossem Modell, DC-10 mit einbrechendem Kabinenboden, Cockpittür bei Druckverlust
- Reiter Windows: Frontscheibe in Schichten zum Auseinanderziehen, Heizung mit Regler und Temperaturkurve, Vogelschlagversuch warm und kalt, Risse, Lichtbogen an der Heizung (Sichuan 8633), Einbau von innen oder aussen (BA 5390), Kabinenfenster mit drei Scheiben
- Reiter Rain: Anflug auf Piste 28 aus dem Cockpit der A321neo. Tropfen und Wasserfilm brechen das Bild, dazu Wischer links und rechts, Regenabweiser, wasserabweisender Belag, Warmluft und Scheibenheizung
- 29 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `tueren/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Druckkräfte, Türweg, Frachttür, Heizung, Vogelschlag, Wischer, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Licht, Himmel, Vorfeld, Halle; `30-flugzeug.js` A321neo mit Türen und Scheibenebene; `35-tuer.js`; `40-fracht.js`; `45-scheiben.js`; `50-regen.js` Welt im Regen und Scheiben-Shader; `60-lektionen.js`; `65-tafeln.js` ECAM und Temperaturkurve; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node tueren/src/build.js
node tueren/src/pruefen.js
```

`build.js` fügt alles zu `tueren/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo mit Kabine und Cockpit aus `a321neo/`. Für automatische Prüfungen gibt es `window.DOORS3D`: `DOORS3D.stop = true` hält die Schleife an, `DOORS3D.frame(now, dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Türen nach CS 25.783 und AC 25.783-1A, Scheiben nach CS 25.775, Sicht im Regen nach CS 25.773, Restdruck und Druckwarnleuchte nach Airbus «Safety First», Regenschutz nach SKYbrary, Unfälle nach den Berichten von BEA, AAIB, NTSB und CAAC. Lehrwerte sind: Reibung an den Anschlägen und Kraft am Griff, Schichtdicken, Heiztemperaturen und Aufwärmzeit, Festigkeit der Zwischenschicht, klare Sicht in Prozent, Wischertempo und Verteilung des Regenabweisers. Das grosse Riegelmodell zeigt das Prinzip, nicht die Mechanik eines bestimmten Typs. Nicht auf einer Seite nachgeschlagen, sondern Allgemeinwissen: rund 700 ft beim Öffnen der Tür in Daegu.
