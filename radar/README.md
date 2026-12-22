# Radar: Primär-, Sekundär- und Wetterradar

`radar/` (Seitentitel «Primary, Secondary & Weather Radar», auf Englisch) zeigt das Radar für das Fach 062 Radio Navigation: wie Puls und Echo die Entfernung geben, das Primär- und das Sekundärradar der Flugsicherung rund um Zürich und das Wetterradar im Bug des A321neo mit Tilt, Gain und Abschattung.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/radar](https://djsunji.github.io/3dshizzl/radar/)

- Gelände und Luftbild rund um Zürich aus dem Luftraum-Modell (swisstopo), Höhen zweifach überhöht (Regler im Reiter View). Eine Radarstation an einem Beispielort auf einem Hügel 10 km nördlich des Flughafens: Antenne mit 15 Umdrehungen pro Minute, der Fächer des Strahls dreht im Bild mit
- Verkehr: ein Airbus im Anflug und einer im Abflug (Mode S), eine Cessna über dem Zürichsee (Mode A/C, Squawk wählbar), ein Segelflugzeug ohne Transponder, ein Helikopter im Linthtal (Höhe über Grund wählbar) und die eigene A321neo auf dem Weg zu den Gewittern
- Reiter Ground: der Radarschirm der Flugsicherung (PPI) mit Nachleuchten, PSR und SSR einzeln schaltbar, MTI gegen Bodenechos, Pulsfrequenz 400 bis 3000 pro Sekunde mit der grössten eindeutigen Entfernung und Echos aus dem zweiten Durchgang (second-trace), Reichweite 20, 40 oder 60 NM, Squawk 7000, 7500, 7600, 7700 und Ident, Liste aller Ziele mit dem, was das Radar von ihnen sieht
- Sichtlinie: Linien von der Antenne zu jedem Flugzeug, rot, wo ein Hügel dazwischen liegt; rote Fläche auf dem Gelände, wo ein Flugzeug in 500 bis 5000 ft über Grund verdeckt ist; Erdkrümmung mit 4/3-Erdradius
- Reiter Weather: das Wetterradar im Navigation Display (WX und MAP), Tilt −15° bis +15°, Gain, Reichweite 10 bis 80 NM, Flughöhe, Abstand zum Gewitter und ein Kurs 10 km weiter nördlich; darunter ein senkrechter Schnitt mit Strahl, Gewitterkernen und Nullgradgrenze. Im Bild zeigt die Fläche in der Mitte des Strahls die Echos in den Radarfarben, ein senkrechter Keil zeigt den Strahl von der Seite
- Vier Gewitterzellen (A bis D) als Wolken mit Amboss, Regenschleier und zuschaltbaren Kernen (20, 30, 40 und 50 dBZ). Starker Regen schwächt den Strahl (Dämpfung im X-Band): Zelle B liegt im Radarschatten hinter Zelle A
- 12 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage: wie Radar funktioniert (Puls und Echo, Pulsfrequenz und Reichweite, Sichtlinie und Radarhorizont), Bodenradar (PSR, SSR, Mode S, Squawks) und Wetterradar (X-Band und Farben, Tilt, Dämpfung und Radarschatten, Bodenabbildung, Gewitter umfliegen)
- Ansichten: Overview, Ground radar, Behind the A321 und Storms from the side; am Handy kürzer, bei dunkler Seite Nacht mit Blitzen. In den Bodenradar-Lektionen sind die Gewitter blass, damit Station und Verkehr frei sind
- Aussehen (Fassung 2, 13.12.2026): Gewitterwolken aus Blumenkohl-Buckeln mit Sonnen- und Schattenseite (das Sonnenlicht wird für jedes Bällchen durch die Wolke gerechnet), flacher Basis und glattem Amboss, darunter fallender Regen als Vorhang. Der Strahl des Wetterradars leuchtet mit einem schwenkenden Abtaststreifen; Echos in einer Wolke sieht man halb durchsichtig. Das Gelände geht am Rand in den Himmel über, ohne Erdwände

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Tipp auf ein Flugzeug wählt es aus, ein Tipp auf die Station öffnet den Radarschirm.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie Gelände und Luftbild aus `luftraum/` lädt (`zh-data.js`, `zh-aerial.webp`, `zh-airport.webp`). three.js (r147) und die Schriften kommen aus dem Netz.

## Bauen

Die Quellen liegen in `radar/src/`: `page.html` (Seite und Stil), `base.css` (Bild und Beschriftungen) und `js/` mit dem Code in Teilen (`10-basis.js` Gelände, Station, Gewitter und Verkehr, `20-szene.js` Bild, Himmel und Gelände, `30-objekte.js` Station, Flugzeuge, Wolken und Strahlen, `40-radar.js` Sichtlinie, Radarschirm, Wetterradar, `50-anzeige.js` Beschriftungen und Anzeigen, `60-lektionen.js`, `70-start.js` Kamera und Bedienung).

```sh
node radar/src/build.js
```

fügt alles zu `radar/index.html` zusammen und schneidet dabei die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`).

## Hinweis

Lernmodell, nicht für die Flugvorbereitung. Ort der Radarstation, Verkehr und Gewitter sind Beispiele, keine echten Anlagen von Skyguide und kein echtes Wetter. Radarmeile 12,36 µs, grösste eindeutige Entfernung ≈ 81 000 / Pulsfrequenz NM, Radarhorizont 1,23 × (√h₁ + √h₂) NM, SSR auf 1030 und 1090 MHz, Mode C in 100-ft-Stufen bezogen auf 1013,25 hPa. Wetterradar im X-Band (9,3 GHz), Farben wie üblich auf dem Navigation Display (grün ab 20 dBZ, gelb ab 30, rot ab 40, magenta ab 50); Regenmenge aus Z = 200 R^1,6, Dämpfung vereinfacht. Ausweichregeln als Faustregeln (mindestens 20 NM, auf der Luvseite), massgebend sind die Vorgaben des Betreibers. Gelände und Luftbild © swisstopo. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
