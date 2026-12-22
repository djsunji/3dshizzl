# Turbolader und Dieselmotor (Turbocharger & Diesel Engine)

`turbolader/` (Seitentitel «Turbocharger & Diesel Engine», auf Englisch) zeigt den aufgeladenen Kolbenmotor und den Flugdiesel für das Fach 021 (Dejan, 22.12.2026). Vorbilder sind der Continental TSIO-360-RB der Piper Seneca V und der Austro Engine AE300 der Diamond DA42. Das Modell ergänzt `cessna-172/` (Saugmotor, Vergaser, Zündung) und wiederholt dessen Inhalt nicht. Reiter Lessons · Turbo · Cycle · Diesel.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/turbolader](https://djsunji.github.io/3dshizzl/turbolader/)

- Reiter Turbo: Turbolader im Schnitt mit Turbine, Verdichter, Welle und Öl im Lager. Wastegate mit Öldruck-Steller, Regler mit Balg, Ladeluftkühler, Überdruckventil. Steigflug bis 25,000 ft, kritische Höhe bei 19,500 ft. Zum Vergleich festes Wastegate, Motor ohne Lader und mechanischer Lader. Wastegate klemmt offen oder zu, Abstellen mit und ohne Leerlauf
- Reiter Cycle: Benzin- und Dieselzylinder im gleichen Massstab über den gleichen Kurbelwinkel, mit Flammenfront, Einspritzstrahlen, Klopfen, Last und Druckverlauf
- Reiter Diesel: AE300 aufgeschnitten mit Common Rail, Glühkerzen, Wasserkühlung, Drehschwingungsdämpfer, Getriebe 1.69 : 1 und ECU A/B. Ausfall von Strom und Ladedruckregelung
- 25 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `turbolader/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-formen.js` und `28-bauteile.js` Gussteile im Schnitt, Rohre, Zahnräder, Strömung; `30-turbo.js` Turbolader; `35-benzin.js` Seneca-Motor und mechanischer Lader; `40-diesel.js` AE300; `45-zylinder.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung).

```sh
node turbolader/src/build.js
node turbolader/src/pruefen.js
```

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Aus Unterlagen der Hersteller, dem EASA-Kennblatt und dem Flughandbuch der DA42 NG: Leistung, Drehzahl, Hubraum, Verdichtung, Gewicht, 19,500 ft der Seneca V, Ladedruck, Getriebe, Verbrauch und Temperaturgrenzen des AE300, 30 Minuten Pufferbatterie. Der Zwischenfall vom März 2007 stammt aus AVweb. Lehrwerte sind 38 inHg, Drehzahl und Temperaturen des Laders, Abkühlkurve, Zylinderdrücke, Raildruck und die kritische Höhe des AE300 (10,000 ft). Der Lader der Seneca ist vergrössert, Leitungen und Nebenteile sind zum Zeigen auseinandergezogen, der AE300 steht aufrecht statt geneigt. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
