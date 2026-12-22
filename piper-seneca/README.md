# Piper Seneca V: zweimotoriges Kolbenflugzeug

`piper-seneca/` (auf Englisch) zeigt die Piper PA-34-220T Seneca V von aussen bis zum Kolben und lässt sie mit zwei und mit einem Motor fliegen (021 Flugzeugkunde, 022 Instrumente, 032 Flugleistung, 081 Aerodynamik; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/piper-seneca](https://djsunji.github.io/3dshizzl/piper-seneca/)

- 124 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; der linke Motor lässt sich aufschneiden und auseinanderziehen
- Beide Motoren anlassen, abbremsen, fliegen, landen. Hebel, Magnete, Kraftstoffhähne, Alternatoren und Vakuumpumpen für links und rechts getrennt
- Motorausfall: Windmilling, Segelstellung, Ruder und Querneigung ohne Schieben, Steigrate, VMCA mit ihren Einflüssen, Verlust der Kontrolle und Ausleiten
- Turbolader mit Wastegate und Ladeluftkühler, Verstellpropeller mit Segelstellung, Crossfeed, hydraulisches Fahrwerk mit Notausfahren, Enteisung
- 21 Lektionen in vier Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage
- Aussen nach dem Vorbild (22.12.2026 überarbeitet): Frontscheibe aus einem Stück, vier getönte Seitenfenster, Ledersitze in Klubbestuhlung, Rückenflosse mit Lufteinlass, Trittfläche und Tritt rechts, Tankdeckel, Blechstösse, Ruderlager, Statikableiter, Erkennungslichter in den Randbögen, Profilreifen und Fahrwerksklappen am Bein

## Bauen

Die Quellen liegen in `piper-seneca/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `20-motor.js`; `30-systeme.js`; `32-details.js` Aussendetails; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `60-bedienung.js`; `70-start.js` und weitere).

```sh
node piper-seneca/src/build.js
node piper-seneca/src/pruefen.js
```

`build.js` fügt alles zu `piper-seneca/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Motoren, Propeller, Grenzgeschwindigkeiten, Massen und Tankinhalt nach dem [EASA-Kennblatt IM.A.090](https://www.easa.europa.eu/nl/downloads/7346/en), Verfahren, Bögen und Leistung mit einem Motor nach dem [Flughandbuch der Seneca V](https://www.flyace.at/media/Handbuch_senecaV_FMW.pdf), Hauptmasse und Steigraten nach dem [Datenblatt PA-34-220T](https://www.airportal.go.kr/file/htmlOpen/upload/aircraft/PA-34-220T%20Seneca.pdf). Die Frontscheibe aus einem Stück (seit der Seneca III), die runden Lufteinlässe und getönten Scheiben (seit der Seneca IV), die Erkennungslichter in den Randbögen, die Schalter an der Decke und die Zweiblattpropeller von Hartzell (Seneca V) folgen den Berichten der AOPA von [1994](https://www.aopa.org/news-and-media/all-news/1994/march/pilot/piper-seneca-iv) und [1997](https://www.aopa.org/news-and-media/all-news/1997/march/pilot/high-five). Angenommen sind das Flügelprofil (Reihe 65), die Konturen zwischen den Hauptmassen, Lage und Form der Fenster, der Gepäckklappe, des Tritts, der Tankdeckel, Antennen und Statikableiter, die Lackierung, Lufteinlässe und Sitzplätze, das Innere der Motoren, Rohre, Leitungen und die Drehpunkte des Fahrwerks. Kräfte, VMCA, Temperaturen und Lasten sind vereinfacht; Kraftstoff wird zwanzigmal schneller verbraucht. Es gilt das Flughandbuch des einzelnen Flugzeugs.
