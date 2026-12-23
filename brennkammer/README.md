# In der Brennkammer (Inside the Combustion Chamber)

`brennkammer/` (Seitentitel «Inside the Combustion Chamber», auf Englisch) zeigt, wohin die Luft in der Brennkammer geht, was die Wand kühlt und wann die Flamme ausgeht, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Chamber · Wall · Fuel · Types. Anlassen und Wiederanlassen stehen in `triebwerksstart/`, die Treibstoffregelung in `fadec/`, die Wasserstoff-Brennkammer in `elektroantrieb/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/brennkammer](https://djsunji.github.io/3dshizzl/brennkammer/)

- Der Regler unten rechts im Bild ändert je nach Teil den Schub, den Treibstoff oder den Durchfluss der Düse
- Reiter Chamber: ein Stück der Ringkammer aufgeschnitten, mit Flamme, Tropfen und Luft nach Weg oder Temperatur gefärbt; Kurven für Temperatur, Tempo, Aufteilung der Luft, Gemisch, Grenzen der Flamme und Abgase; dazu die magere Bauart mit Pilotflamme
- Reiter Wall: ein Stück Wand mit Kühlspalten oder feinen Löchern, Keramikschicht, verstopftem Spalt und Durchbrennen
- Reiter Fuel: Düse mit einem Loch, mit zwei Wegen oder mit Luftzerstäubung; der ganze Ring mit 20 Düsen zum Zünden, mit einer schlechten Düse und Temperaturkarte
- Reiter Types: Einzelkammern, Flammrohre in einem Gehäuse (JT8D, auch mit dem Riss von Manchester 1985), Ringkammer, Umkehrkammer und das LEAP-1A
- 26 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `brennkammer/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Gemisch, Temperatur, Grenzen der Flamme, Wand, Tropfen und Ring, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `28-bauteile.js`, `29-optik.js`, `35-flammen.js` Licht, Formen und Flammen aus `verdichter/`; `36-gas.js` Punkte und Flamme als Volumen; `40-kammer.js`; `45-wand.js`; `50-duese.js`; `55-ring.js`; `58-bauarten.js`; `59-triebwerk.js` LEAP-1A; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Anzeigen, Bedienung).

```sh
node brennkammer/src/build.js
node brennkammer/src/pruefen.js
```

`build.js` fügt alles zu `brennkammer/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und das Triebwerk aus `a321neo/leap1a-geo.js`. Für automatische Prüfungen gibt es `window.BURN3D`: `BURN3D.hold(true)` hält die Schleife an, `BURN3D.step(dt, n)` rechnet weiter, `BURN3D.act('case:slam')` drückt einen Knopf.

## Quellen

- Lehrfolien zu Gasturbinen-Brennkammern (SlideShare 6361818 und 49602317): Luft 150 m/s und 25 m/s, Aufteilung der Luft, 15:1 und 45:1 bis 130:1, 1800 bis 2000 °C, Druckverlust 3 bis 8 %
- Wikipedia «Combustor»: Druckverlust je Bauart, Filmkühlung, CO und NOx
- FAA, Schlussbericht TAPS II: rund 70 % der Luft durch die Mischer, im Leerlauf nur die Pilotflamme
- FAA Lessons Learned, G-BGJL, Manchester 22.8.1985: Flammrohr 9 des linken Triebwerks, Schweissreparatur, Loch im Tankdeckel, 55 Tote
- CFM-Lehrunterlage CTC-045: zwei Zündkerzen in der unteren Hälfte

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Alles läuft in Zeitlupe. Die Bahnen der Punkte sind nach der bekannten Strömung gezeichnet, nicht simuliert. Lehrwerte sind: alle Zahlen je Schubstufe, die Grenzen der Flamme, Metalltemperaturen (Schmelzen bei 1300 °C, lange Lebensdauer unter 1100 °C), Tropfengrössen und Treibstoffdruck, CO und NOx, das Tempo der Zündung im Ring sowie 20 Düsen. Die Umkehrkammer im PT6 ist nicht mit einer Quelle belegt.
