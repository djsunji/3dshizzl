# Triebwerkskontrolle mit dem Boroskop (Engine Inspection & Borescope)

`borescope/` (Seitentitel «Engine Inspection & Borescope», auf Englisch) führt mit der Kamera durch ein LEAP-1A und lässt die Schäden selbst suchen, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Engine · Inside · Blade · Probe. Kühlung und Kriechen der Turbinenschaufeln stehen in `turbinenschaufeln/`, der Vogelschlag in `vogelschlag/`, Vulkanasche in `vulkanasche/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/borescope](https://djsunji.github.io/3dshizzl/borescope/)

- Reiter Engine: LEAP-1A aufgeschnitten mit allen Ports, Verlauf von EGT-Reserve und Schwingung, fünf Ereignisse und wo man danach nachsieht; Rundgang mit Kerbe im Fan, Ölspur und Metallspänen
- Reiter Inside: Bild der Kamera in Hochdruckverdichter, Brennkammer, Hochdruck- und Niederdruckturbine. Ziehen lenkt die Spitze, das Rad schiebt die Sonde, der Regler dreht den Läufer. «Mark damage» prüft, was man gefunden hat; ein kleines Bild zeigt, wo die Spitze steckt (antippen tauscht die Bilder). Elf Befunde, zwei davon harmlos
- Reiter Blade: eine Verdichterschaufel mit Kerbe, Delle, verbogener Spitze, Erosion oder Riss; Urteil, Spannung in Farbe, glätten, fliegen bis zum Bruch
- Reiter Probe: Kopf der Sonde aufgeschnitten, Gelenk mit vier Zugdrähten, drei Köpfe, Messen mit einer und mit zwei Linsen
- 29 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `borescope/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Kerbspannung, Risswachstum, Urteil, Messfehler, Verlauf, Lage der Befunde, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `28-bauteile.js`, `29-optik.js` Licht und Formen aus `turbinenschaufeln/`; `40-schaufel.js` Schaufelform, Schäden und Oberfläche; `45-innen.js` Innenräume und Kamera; `50-triebwerk.js` LEAP-1A mit Ports, Sonde und Rundgang; `52-pruefling.js` Schaufel auf dem Ständer; `54-sonde.js` Kopf der Sonde; `60-lektionen.js`; `70-start.js` Ansichten, Bild im Bild, Beschriftungen, Anzeigen, Bedienung).

```sh
node borescope/src/build.js
node borescope/src/pruefen.js
```

`build.js` fügt alles zu `borescope/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und das Triebwerk aus `a321neo/leap1a-geo.js`. Für automatische Prüfungen gibt es `window.SCOPE3D`: `SCOPE3D.hold(true)` hält die Schleife an, `SCOPE3D.step(dt, n)` rechnet weiter, `SCOPE3D.act('zone:hpt')` drückt einen Knopf.

## Quellen

- Baker Hughes (Waygate), Broschüre Mentor Visual iQ: Sonden mit 4,0, 6,1 und 8,4 mm, 2 bis 10 m lang, Spitze bis 160° beweglich, höchstens 100 °C, Messen mit zwei Bildern
- Waygate Technologies, Boroblending: Schäden am Flügel durch den Port glätten und danach messen
- TAIC, Bericht 12-002: A320 ZK-OJQ mit V2527-A5, Vogelschlag in Wellington am 20.6.2012, später Strömungsabriss und eine gebrochene Schaufel der 3. Verdichterstufe
- Aviation Maintenance Magazine: ein Port je Stufe bei PW1000G und LEAP, ausserplanmässige Kontrollen nach Vogelschlag, Schwingung und Abfall der EGT-Reserve
- Evident (Olympus): Läufer mit Drehwerkzeug über das Getriebe drehen, Schaufeln zählen
- aircraftsystemstech.com: Schäden an Verdichterschaufeln, aussen mehr erlaubt als innen, keine Risse

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Die echten Grenzwerte stehen im Handbuch des Triebwerks. Lehrwerte sind: erlaubte Tiefe der Schäden, Kerbspannung, Flüge bis zum Riss und zum Bruch, Messfehler, EGT-Reserve und Schwingung, Zahl und Form der Schaufeln im Innenraum. Die Ports liegen im Modell in einer Reihe, damit man sie im Schnitt sieht. Die verbogene Spitze ist verstärkt gezeichnet.
