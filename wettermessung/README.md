# Wie das Wetter gemessen wird (How Weather Is Measured)

`wettermessung/` (Seitentitel «How Weather Is Measured», auf Englisch) zeigt die Messgeräte hinter dem METAR für das Fach 050 Meteorology: Windmast, Wetterhütte, Barometer, Wolkenhöhenmesser, Sichtweitenmessung (RVR), Wetterballon und Messungen aus dem Flugzeug (Dejan, 23.12.2026). Reiter Lessons · Station · Clouds · Visibility · Aloft. Das Lesen des METAR steht in `metar/`, Nebel und Betrieb bei schlechter Sicht in `nebel/`, Satellit und Radar in `satellitenbild/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/wettermessung](https://djsunji.github.io/3dshizzl/wettermessung/)

- Reiter Station: Messgarten neben der Piste. Ruhiger Wind, Böen, schwacher Wind oder eine Kaltfront. Das 2-Minuten-Mittel des Turms und das 10-Minuten-Mittel des METAR laufen nebeneinander, das METAR schreibt sich aus den Messwerten. Temperatur, Feuchte und Druck sind einstellbar
- Reiter Clouds: Der Laser des Wolkenhöhenmessers misst die gezeichneten Wolken. Höhe aus der Laufzeit, Menge aus den letzten 30 Minuten, zweite Schicht, Hauptwolkenuntergrenze (ceiling), Regen und Nebel mit Vertikalsicht
- Reiter Visibility: Blick des Piloten auf der Piste. Nebel, Pistenlichter und Tageslicht sind wählbar, dazu RVR an drei Stellen, Nebelbänke, Tendenz und die Kurve von der MOR zur RVR. Transmissometer und Vorwärtsstreugerät aus der Nähe
- Reiter Aloft: Wetterballon von Payerne vom Start über das Platzen in rund 35 km Höhe bis zur Landung am Fallschirm, mit Temperaturprofil, Wind aus der Drift und Strahlstrom. Dazu eine A321neo, die auf dem Steigflug über die Alpen meldet, mit Winddreieck
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `wettermessung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wind, Feuchte, Druck, Laser, RVR, Atmosphäre, Ballon, Flugzeugmeldungen und METAR, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Himmel, Volumen für Nebel und Wolken, Linien über dem Bild; `25-welt.js` Gelände, Flugplatz, Bäume; `30-geraete.js` Messgeräte; `40-ablauf.js` Laser, Pistenlichter, Ballon, Flugzeug; `60-lektionen.js`; `70-start.js` Kameras, Diagramme, Bedienung).

```sh
node wettermessung/src/build.js
node wettermessung/src/pruefen.js
```

`build.js` holt die A321neo aus `a321neo/` und Rahmen und Volumenwolken aus `gemeinsam/`. Das Gelände (`alpen-data.js`, `alpen-bild.webp`) lädt die Seite aus `mindesthoehen/`. `pruefen.js` prüft Rechnung und Lektionen ohne Browser. `window.WXOBS` dient automatischen Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Das Gelände ist echt und nicht überhöht, Flugplatz und Messgarten bei Payerne sind erfunden, ebenso die Kennung LSXX. Regeln zu Wind, RVR, Wolken und Druck nach ICAO PANS-MET (Doc 10157), RVR-Rechnung nach Koschmieder und Allard (ICAO Doc 9328), Ballon nach MeteoSchweiz und dem US-Wetterdienst, Flugzeugmeldungen nach WMO. Lehrwerte sind: Wetterabläufe, Böen, Nebelmuster, Profile der Atmosphäre, Strahlstrom, Sinkflug am Fallschirm und Steigflug des Flugzeugs. Laser und Lichtstrahl sind sichtbar gezeichnet und stark verlangsamt, der Nebel ist im Überblick dünner als in Wirklichkeit. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
