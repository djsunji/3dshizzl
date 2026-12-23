# Überschallknall und Flächenregel (Sonic Boom & Area Rule)

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sonic-boom](https://djsunji.github.io/3dshizzl/sonic-boom/)

`sonic-boom/index.html`, Fach 081. 23 Lektionen in vier Gruppen (Where the boom comes from, How far the boom reaches, The pressure wave and its shape, The area rule), dazu die Reiter **Boom** (Concorde, F/A-18C oder X-59, Machzahl, Höhe, gleichmässig, beschleunigen, bremsen, Knall anhören), **Shape** (Druckwelle vom Flugzeug bis zum Boden), **Area rule** (YF-102 stufenlos zur F-102A, Schnittebene, Drehkörper gleicher Fläche, Widerstand, 747-8) und **Tasks** (fünf Aufgaben, die sich selbst abhaken).

- **Abgrenzung:** `hochgeschwindigkeit/` erklärt die Stösse am Profil und die kritische Machzahl, `concorde/` das Flugzeug. Hier geht es um den Weg des Knalls zum Boden und um die Querschnittsfläche.
- **Orte:** Land und Küste von oben (Bild in Kilometern), Druckblatt unter dem Flugzeug, Halle mit Schnittebene.
- **Rechnung** (`src/js/05-rechnen.js`, ohne Browser prüfbar): Schallstrahlen durch die Normatmosphäre ohne Wind. Daraus folgen Kegel, Rand des Knallteppichs, Grenzmachzahl, Verzögerung und Brennlinie. Überdruck und Dauer nach dem vereinfachten Verfahren von NASA TP-1122, geeicht an 1.94 psf der Concorde. Das Verschmelzen der Stösse löst die reibungsfreie Burgers-Gleichung. Flächenverteilung und Widerstand der YF-102 und F-102A sind aus den Kurven der NACA abgelesen.
- **Flugzeuge aus dem Repo:** Concorde, F/A-18C, 747-8.
- **Neu gebaut** (`30-flugzeuge.js`): YF-102 und F-102A nach den Zeichnungen im NACA-Bericht, der Rumpf folgt in jedem Schnitt der gemessenen Fläche. X-59 nach dem Vierseitenriss der NASA.
- **Nicht massstäblich:** Höhen über Land doppelt, Zeit 20-fach schneller, Flugzeuge und Häuser stark vergrössert. Der Abstand im Druckblatt ist gestaucht.
- **Lehrwerte, keine Messung:** Druckverlauf dicht am Flugzeug, Formbeiwert der F/A-18C, Flächenkurve der 747-8 (am Modell geschätzt), Ton. Für die X-59 steht kein Überdruck da, nur das Ziel der NASA von 75 PLdB.
- **Quellen Knall:** [NASA FS-016, Sonic Booms](https://www.nasa.gov/centers/dryden/pdf/120274main_FS-016-DFRC.pdf), [NASA TP-1122, vereinfachte Berechnung](https://ntrs.nasa.gov/citations/19780012135), [AIAA, X-59 bei Mach 1.4](https://aiaa.org/2026/06/15/nasa-x-59-reaches-mach-1-4-at-mission-altitude/), [14 CFR 91.817](https://www.ecfr.gov/current/title-14/section-91.817). Der Vorschlag der FAA vom Juli 2026 (91 FR 40470) ist kein geltendes Recht.
- **Quellen Flächenregel:** [NACA RM SL54J25, YF-102 und F-102A](https://ntrs.nasa.gov/citations/20090022754), [NACA RM H56E08, YF-102](https://ntrs.nasa.gov/citations/19930089423), [NACA RM L52H08, Whitcomb](https://ntrs.nasa.gov/citations/19930087283), NASA SP-4219, Kapitel 5.

Bauen: `node sonic-boom/src/build.js`, prüfen: `node sonic-boom/src/pruefen.js` (450 Prüfungen). Nach Änderungen an `concorde/`, `fa-18c/`, `b747-8/`, `steuerung/src/js/20-szene.js`, `25-welt.js` oder `gemeinsam/` neu bauen. Für Tests steht `window.BOOM` bereit: `BOOM.stop = true` hält die Bildschleife an, `BOOM.frame(jetzt, dt)` zeichnet ein Bild, `BOOM.openLesson(k, schritt)` öffnet eine Lektion, `BOOM.act('set:ac=conc;M=2;ft=52')` stellt den Zustand ein.
