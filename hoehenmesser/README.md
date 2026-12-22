# Höhenmesser-Einstellung: QNH, QFE und Standard (Altimeter Setting)

`hoehenmesser/` zeigt mit Dejans A321neo (ATPLReady-Bemalung) bei Zürich und über den Alpen, was der Höhenmesser mit den drei Einstellungen anzeigt und wo das Flugzeug wirklich fliegt. Fächer 010 Air Law, 050 Meteorology, 022 Instrumentation. Seitentitel «Altimeter Setting: QNH, QFE & Standard» (am Handy «QNH, QFE & Standard»), 20.12.2026.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hoehenmesser](https://djsunji.github.io/3dshizzl/hoehenmesser/)

- Reiter **Settings**: der Block ist entlang der Strecke aufgeschnitten; auf der Schnittwand liegen Platz (QFE), Meereshöhe (QNH) und die Fläche 1013.25 hPa (Standard). Drei Stäbe vom Flugzeug zeigen Höhe, Höhe über Meer und Druckhöhe, im Menü drei Höhenmesser nebeneinander (Zählwerk, Zeiger, Fenster in hPa).
- Reiter **Transition**: Steigflug aus Zürich und Sinkflug nach Zürich durch Übergangshöhe (7,000 ft, Schweiz), Übergangsschicht und Übergangsfläche; die Einstellung wechselt nach Verfahren. Tiefes QNH hebt die Übergangsfläche. Im Modell ist die Übergangsfläche die tiefste Flugfläche rund 1,000 ft (mindestens 950 ft) über der Übergangshöhe, damit gilt FL80 in Zürich ab QNH 1012.
- Reiter **Errors**: Flug nach Süden über die Alpen mit Flugfläche, nicht nachgeführtem QNH Zürich oder lokalem QNH; QNH im Norden und Süden, Abweichung von der ISA. Die Druckfläche des Flugzeugs, die angezeigte und die wahre Höhe, das Profil im Menü; bei «Low and cold» fliegt die A321neo bei angezeigtem FL150 in einen Gipfel.
- 16 Lektionen mit Prüfungstipp und Frage. Höhen dreifach gezeichnet, in Transition sechsfach, in Errors 7,5-fach.

Rechnungen: Druckhöhe nach ISA, QNH = QFE mit der ISA auf Meereshöhe, Temperaturfehler 4 % je 10 °C (ICAO PANS-OPS), Gelände aus dem Modell «Driftdown». Prüfen: `node hoehenmesser/src/pruefen.js`. Bauen: `node hoehenmesser/src/build.js` (mit `DEBUG=1` entsteht `debug.html` mit `window.ALT`).
