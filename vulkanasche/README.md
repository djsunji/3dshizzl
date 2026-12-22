# Vulkanasche: Ausweichen und Begegnung (Volcanic Ash)

`vulkanasche/` (Seitentitel «Volcanic Ash: Avoidance & Encounter», auf Englisch) zeigt, wie eine Aschewolke über Europa zieht, was sie am Flugzeug anrichtet, was die Besatzung tut und welche Warnungen es gibt (050 Meteorologie und 070 Betriebsverfahren; Dejan, 21.12.2026). Reiter Lessons · Cloud · Flight · Damage · Alerts · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vulkanasche](https://djsunji.github.io/3dshizzl/vulkanasche/)

- Reiter Cloud: Die Katla bricht 48 Stunden lang aus, die Asche treibt je Höhe mit einem anderen Wind. Als echte Volumenwolke, als Konzentrationskarte (QVA 0.2, 2, 5 und 10 mg/m³) auf einer wählbaren Flugfläche oder als Warngebiete in drei Schichten. 110 Strecken schliessen und öffnen nach der Grenze des Betreibers, Zürich–Oslo bekommt einen Umweg
- Reiter Flight: Dejans A321neo fliegt in FL350 in die Wolke. Umkehren (Leerlauf, sinkende 180°-Kurve) oder darüber steigen (Pumpen, beide Triebwerke aus, Wiederanlassen unter FL220). Elmsfeuer, Glühen im Einlauf, Flammen, falsche Fahrtanzeige, Verlauf als Grafik
- Reiter Damage: Dejans LEAP-1A aufgeschnitten, die Asche schmilzt in der Brennkammer und erstarrt als Glas auf den Leitschaufeln der Hochdruckturbine; Staurohr mit Fahrtmesser und drei Arten der Verstopfung; zerkratzte Frontscheibe im Nachtanflug
- Reiter Alerts: VAG mit +6, +12 und +18 Stunden, VAA, SIGMET (WV), ASHTAM und Alarmfarben, alles aus derselben Rechnung und passend zur Zeit
- 18 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `vulkanasche/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wind, Ausbreitung, Warnungen, Umweg, Triebwerk, beide Flüge und Fahrtmesser, auch mit `node` prüfbar; `10-basis.js` Zustand und Kartenprojektion; `20-szene.js` Bild und Licht; `30-karte.js` Landkarte; `35-aschewolke.js` Aschewolke, QVA, Warngebiete, Verkehr; `40-flug.js` Flug durch die Wolke; `45-schaden.js` Triebwerk, Sonden, Scheibe; `50-anzeige.js` Grafiken; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node vulkanasche/src/build.js
node vulkanasche/src/pruefen.js
```

`build.js` fügt alles zu `vulkanasche/index.html` zusammen, nimmt die Küstenlinien aus `navigationsglobus/land.js`, die Volumenwolken aus `gemeinsam/volumenwolken.js`, das Triebwerk aus `a321neo/leap1a-geo.js` und schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus. Mit `?debug` gibt es `window.ASH` für automatische Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Der Ausbruch und alle Meldungen sind erfunden (sie tragen das Wort EXER). Die Ausbreitung ist vereinfacht und kommt nicht aus dem Modell eines VAAC; Temperaturen, Glasaufbau, Pumpabstand und Zeiten sind gerundete Lehrwerte, keine Angaben des Herstellers. Verfahren und Meldungen nach ICAO Doc 9691 und 9766, den ICAO-Notfallplänen, Annex 3 und 15 und den EASA-Unterlagen. In einer Begegnung gilt die Checkliste des Flugzeugs.
