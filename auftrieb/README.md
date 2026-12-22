# Woher der Auftrieb kommt (Where Lift Comes From)

`auftrieb/` (Seitentitel «Where Lift Comes From», auf Englisch) erklärt Kontinuität, Bernoulli, Druckverteilung und Zirkulation für das Fach 081 Principles of Flight (Dejan, 22.12.2026). Reiter Lessons · Tube · Wing · Vortex · Flight. Grenzschicht und Strömungsabriss stehen in `grenzschicht/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/auftrieb](https://djsunji.github.io/3dshizzl/auftrieb/)

- Reiter Tube: Venturirohr aus Glas mit Luftpaketen gleichen Volumens, Wassersäulen für den statischen Druck, Pitotrohr und den Druckkräften auf ein Paket
- Reiter Wing: Profil im Windkanal (Cessna 172, symmetrisch, stärker gewölbt, auf dem Rücken) mit gerechneten Stromlinien, Rauchwölkchen, Druckpfeilen und Druckfarben, Druckpunkt und Neutralpunkt, Druckverlauf und Auftriebskurve
- Reiter Vortex: drehender Zylinder, Flügel mit einstellbarer Zirkulation und Kutta-Bedingung, Schleppversuch im Wasser mit Anfahr- und Stoppwirbel
- Reiter Flight: Cessna 172 über einer Nebelschicht, erfasste Luft, Abwind und Graben im Nebel, Anstellwinkel nach Geschwindigkeit, Höhe und Masse
- 26 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `auftrieb/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `30-kanal.js` Windkanal; `35-rohr.js` Venturirohr; `40-profil.js` Profil und Zylinder; `45-schlepp.js` Schleppversuch; `50-flug.js` Cessna und Nebel; `60-lektionen.js`; `65-tafeln.js` Grafiken; `70-start.js` Kameras und Bedienung).

```sh
node auftrieb/src/build.js
node auftrieb/src/pruefen.js
```

`build.js` fügt alles zu `auftrieb/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und die Cessna 172 aus dem Repo. Für automatische Prüfungen gibt es `window.LIFT`: `LIFT.HOLD.on = true` hält die Schleife an, `LIFT.frame(dt, n)` zeichnet n Schritte.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Rohr, Profil und Zylinder rechnen mit Luft ohne Reibung (Panelverfahren), deshalb gibt es dort keinen Strömungsabriss und etwas mehr Auftrieb als in Wirklichkeit. Alles läuft in Zeitlupe. Lehrwerte sind die Auftriebskurve der Cessna 172 (Anstieg 4,6 je Radiant, Nullauftrieb bei −2,1°, grösster Beiwert 1,53), der Durchmesser der erfassten Luft und die Tiefe des Grabens im Nebel.
