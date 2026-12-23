# Druckkabine, Sauerstoff und Hypoxie

`druckkabine/` (Seitentitel «Pressurisation, Oxygen & Hypoxia», auf Englisch) zeigt die Druckkabine für die Fächer 021 Airframe, Systems & Power Plant und 040 Human Performance, dazu das Notabsinken aus 070. Gebaut in der Kabine des A321neo aus `a321neo/` (seit 15.12.2026, vorher in der E195-E2): Packs, Mischkammer, Steigleitungen und Deckenkanäle, Auslassventil hinten rechts, Sicherheitsventile in der hinteren Druckkalotte, Masken aus den Serviceeinheiten unter den Gepäckfächern, Schnellmasken im A321-Cockpit.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/druckkabine](https://djsunji.github.io/3dshizzl/druckkabine/)

- Reiter Pressure: ganzer Flug mit Packs, Steigleitungen, Ausströmventil (Outflow valve), Sicherheitsventilen und Unterdruckventil; Kabinenhöhe, Druckdifferenz und Kabinenrate wie auf dem Kabinendruck-Bildschirm. Störungen: Ausströmventil klemmt zu (Sicherheitsventile öffnen bei 8,8 psi), beide Packs aus
- Reiter Decompression: langsame (Türdichtung), schnelle (Fenster) und explosive Dekompression (Frachttür) aus FL370 mit Luftstrom, Nebel, Masken bei 14'000 ft, Warnung über 10'000 ft und Notabstieg
- Reiter Oxygen: chemischer Generator der Fluggäste (aufgeschnitten, Zündstift, 15 min) und Schnellmaske der Piloten mit Regler N/100 %/Emergency; Tabelle der Sauerstoffmengen nach CAT.IDE.A.235
- Reiter Hypoxia: Luftproben in der Höhe (Moleküle O₂ und N₂), Sauerstoff-Partialdruck in der Lunge, Sättigung, Stufen der Hypoxie, Time of useful consciousness, Gasausdehnung im Körper
- 18 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `druckkabine/src/`: `page.html`, `base.css`, und `js/`; das Flugzeug kommt beim Bauen aus `a321neo/src/a321-auszug.js` mit `{ kabine: true, auslassventil: false }` (`window.makeA321Kabine`, Schnittstelle in `a321neo/src/kabine-anim.js`). In `js/` liegen (`05-rechnen.js` Rechnungen: Normatmosphäre, Massenstrom durch Öffnungen, Druckregler, Dekompression, Alveolargas, Sättigung, TUC; auch mit node prüfbar; `10-basis.js`; `20-szene.js`; `30-flugzeug.js` Ventile, Luftstrom, Loch, Masken, Generator, Cockpit, Himmel; `40-hypoxie.js`; `60-lektionen.js`; `70-start.js`).

```sh
node druckkabine/src/build.js
```

Die Menschen im Cockpit sind durchsichtig, mit Gehirn, Herz, Lunge und Adern. Sie kommen aus `gemeinsam/glasmensch.js`; nach Änderungen dort neu bauen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Der Druckverlauf ist ein typischer Verlauf für ein Verkehrsflugzeug (etwa 7,8 psi bis FL370, 8,4 psi darüber, Kabine höchstens 8000 ft, CS 25.841), nicht die Werte von Airbus. Druck nach der Normatmosphäre, Luftmengen aus einer einfachen Massenbilanz (Druckkörper 310 m³, Packs 1,6 kg/s), Grössen der Löcher als Beispiele (Türdichtung 140 cm², Fenster 0,09 m², Frachttor 2,2 m²). Masken fallen bei 14'000 ft Kabinenhöhe, Warnung über 10'000 ft. Sauerstoffmengen nach EASA Air OPS CAT.IDE.A.235 und CAT.OP.MPA.285, TUC nach den EASA-Lernzielen 040. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
