# Grenzschicht und Überziehen (Boundary Layer & Stall)

`grenzschicht/` (Seitentitel «Boundary Layer & Stall», auf Englisch) zeigt Grenzschicht, Ablösung, Flügelformen und Deep Stall für das Fach 081 Principles of Flight im Windkanal (Dejan, 21.12.2026). Reiter Lessons · Layer · Stall · Wings · Tail.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/grenzschicht](https://djsunji.github.io/3dshizzl/grenzschicht/)

- Reiter Layer: Flügelschnitt (1 m Sehne) mit Rauchlinien, Grenzschicht als farbiges Band (laminar blau, turbulent orange, abgelöst rot, 5-fach vergrössert) und Lupe mit dem Geschwindigkeitsprofil an einer wählbaren Stelle; Fahrt, Anstellwinkel, rauhe Nase, drei Profile (rund, dünn, laminar), Druckfarben, Reibung entlang der Sehne; dazu glatte Kugel und Golfball
- Reiter Stall: Anstellwinkel bis 24°, der Ablösepunkt wandert nach vorne; Auftriebs- und Widerstandskurve, Druck auf der Oberseite, Druckpunkt; Wirbelerzeuger, Vorflügel, Klappe
- Reiter Wings: Rechteck, Ellipse, starke Zuspitzung und Pfeilflügel mit gleicher Fläche und Spannweite; wo die Strömung zuerst abreisst, Querruder, Nickmoment; Schränkung, Stall Strips, Grenzschichtzäune, Vorflügel aussen
- Reiter Tail: A321neo (tiefes Leitwerk, aus `a321neo/src/a321-auszug.js`) und CRJ900 (T-Leitwerk, aus `crj900/src` über `gemeinsam/flugzeug-auszug.js`) frei drehbar im Windkanal; drei Versuche mit Zeitleiste (tiefes Leitwerk, Deep Stall, Stick Pusher) und Nickmomentkurve
- 21 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `grenzschicht/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `30-kanal.js` Windkanal, Rauch, Wollfäden; `40-profil.js` Profil, Grenzschicht, Lupe, Kugel; `50-fluegel.js` Flügelformen; `55-leitwerk.js` beide Flugzeuge auf dem Drehlager, Nachlauf; `60-lektionen.js`; `70-start.js`).

```sh
node grenzschicht/src/build.js
node grenzschicht/src/pruefen.js
```

`pruefen.js` prüft den Rechenkern ohne Browser. Mit `?debug` gibt es `window.__dbg` für automatische Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Strömung um das Profil kommt aus einem Panelverfahren, die Grenzschicht aus Thwaites (laminar), Michel (Umschlag) und Head (turbulent), die Flügelformen aus der Traglinientheorie. Ablösepunkt und Beiwerte nach dem Überziehen sind Lehrwerte (Kirchhoff), keine Messwerte. A321neo und CRJ900 haben ihre echten Proportionen; Überziehwinkel und Nickmomente sind Lehrwerte, so gewählt, dass ein typischer Deep Stall entsteht, keine Daten dieser Typen.
