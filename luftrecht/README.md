# ICAO und internationales Luftrecht (ICAO & International Air Law)

`luftrecht/` (Seitentitel «ICAO & International Air Law», auf Englisch) zeigt für das Fach 010 Air Law, wem der Himmel gehört und welches Abkommen wann gilt (Dejan, 22.12.2026). Reiter Lessons · World · Airspace · ICAO · Liability · Practice. Die neun Freiheiten der Luft stehen in `geschaeftsmodelle/`, die Signale beim Abfangen in `vorflug/`, die Unfalluntersuchung in `unfall/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/luftrecht](https://djsunji.github.io/3dshizzl/luftrecht/)

- Reiter World: Weltkugel mit antippbaren Staaten, eingefärbt nach ICAO, Rat, Transit- und Transportabkommen, Montréal 1999, EASA, EUROCONTROL und ECAC. Drei Flüge (Zürich–Boston und Zürich–Johannesburg mit A350-900, Sydney–Santiago mit 787-9) durch farbige Lufträume, die an den Grenzen als Wände stehen
- Reiter Airspace: massstäblicher Block mit zwei Staaten, 12 NM Küstenmeer und hoher See. Sechs Fälle: Grenzen, Linien- und Privatflug (Artikel 5 und 6), Staatsluftfahrzeug (F/A-18C), Abfangen (Artikel 3 bis), Straftat an Bord (Tokio 1963) mit den zwei Zeitbegriffen von «in flight», Schaden am Boden (Rom 1952)
- Reiter ICAO: Versammlung mit 193, Rat mit 40, Kommission mit 21 Plätzen. Ein Blatt Papier wandert in sieben Schritten vom Vorschlag zum Standard. Flugplatz mit 19 nummerierten Nadeln, eine je Annex
- Reiter Liability: gilt Montréal 1999 für dieses Ticket? Forderung und Zahlung als Münzstapel (1 Münze = 100 SZR), Grenzen von 1999, 2019 und 2024, Rechner für EG 261/2004
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen mit Bild

## Bauen

Die Quellen liegen in `luftrecht/src/`: `page.html`, `base.css` und `js/` (`02-laender.js` Grenzen, erzeugt mit `werkzeug/laender.js`; `05-rechnen.js` Mitgliederlisten, Flugstrecken und Haftung, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne, Linien, Schilder; `30-globus.js`; `35-luftraum.js`; `40-saal.js`; `45-annexe.js`; `50-muenzen.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Werte, Bedienung).

```sh
node luftrecht/src/build.js
node luftrecht/src/pruefen.js
```

`build.js` fügt alles zu `luftrecht/index.html` zusammen und nimmt Rahmen und Flugzeug-Auszüge aus `gemeinsam/`, die Flugzeuge aus `a350-900/`, `b787-9/`, `a321neo/`, `fa-18c/` und `h145/` und die Cessna 172 aus `instrumente/`. Beim Öffnen lädt die Seite `navigationsglobus/earth.webp` und `gnss/earth-water.webp`. Für automatische Prüfungen gibt es `window.LAW`: `LAW.hold(true)` hält die Schleife an, `LAW.step(dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, keine Rechtsberatung. Stand Dezember 2026. Nachgeschlagen: Chicagoer Abkommen, Rat mit 40 und Kommission mit 21 Mitgliedern seit 12. Juni 2026 und die vier neuen Ratsmitglieder vom 20. November 2026 (ICAO), Vertragsparteien des Transit- und Transportabkommens, Beträge von Montréal 1999 seit 28. Dezember 2024, Text von Tokio 1963 und Rom 1952, Reform der EG 261 (Verordnung (EU) 2026/2202, gilt ab 23. Oktober 2027). Viele Fragenkataloge nennen noch 36 Ratssitze, 19 Kommissionsmitglieder und die alten Beträge. Die Liste der Parteien von Montréal 1999 hat keinen Stichtag, einzelne neuere Beitritte können fehlen. Aus allgemeinem Lehrwissen ohne eigene Quelle: Wortlaut der Artikel 9, 16, 18, 29, 31, 33, 38, 84 und 90, Einzelheiten zu Den Haag, Montréal 1971 und Peking. Grenzen aus Natural Earth 1:50 Mio., vereinfacht, ohne Aussage zu strittigen Gebieten. Die Wände auf der Kugel sind stark überhöht, Flugzeuge vergrössert, die Strecken Grosskreise, der Block mit den Staaten A und B ist erfunden.
