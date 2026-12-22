# Der Körper im Flug: Herz, Blut, Gehör und G-Kräfte (The Body in Flight)

`koerper/` (Seitentitel «The Body in Flight: Heart, Blood, Hearing & G-Forces», auf Englisch) zeigt Kreislauf, Herzgesundheit, Blut, Gehör und Beschleunigungen für das Fach 040 Human Performance (Dejan, 22.12.2026). Das Modell ergänzt `druckkabine/` (Höhenhypoxie, Hyperventilation), `orientierung/` (Gleichgewicht, Sehen) und `muedigkeit/` und wiederholt deren Inhalt nicht. Reiter Lessons · Heart · Blood · Hearing · G-force.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/koerper](https://djsunji.github.io/3dshizzl/koerper/)

- Reiter Heart: gläserner Pilot mit allen grossen Gefässen, daneben das schlagende Herz aufgeschnitten, mit Klappen und fliessendem Blut. Puls, Schlagvolumen und Gefässwiderstand regeln, Blutdruck und EKG laufen mit. Herzkranzgefässe mit einstellbarer Verengung bis zu Angina und Infarkt, dazu der BMI
- Reiter Blood: aufgeschnittenes Gefäss mit roten und weissen Blutkörperchen und Blutplättchen. Weisse Punkte sind Sauerstoff, schwarze sind Kohlenmonoxid. Höhe, CO und Hämoglobin regeln; undichter Auspuff an der Kabinenheizung, Rauchen, Blutspende und die vier Arten der Hypoxie
- Reiter Hearing: Ohr im Schnitt vom Gehörgang bis zur Schnecke, Tonhöhe als Ort auf der Basilarmembran, Ton auf Wunsch hörbar. Lärmdosis (3 dB mehr halbiert die Zeit), Hörverlust im Audiogramm mit den Grenzen nach MED.B.080, Druckausgleich im Steigen und Sinken mit Valsalva
- Reiter G-force: Cessna 172 in der Kurve mit 60° Querlage (2 G) und Zentrifuge mit langsamem und schnellem Anstieg, negativen G und eigenem Verlauf. Blutsäule im Körper, Greyout, Tunnelblick, Blackout und G-LOC auch aus der Sicht des Piloten; Pressatmung, Anti-G-Hose, zurückgelehnter Sitz und schlechte Tagesform
- 28 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `koerper/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-formen.js` weiche Körper aus Abstandsfunktionen; `30-herz.js`; `35-koerper.js` Pilot und Gefässe; `40-blut.js`; `45-ohr.js`; `50-gkraft.js` Zentrifuge, Gelände, Cessna; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Grafiken, Bedienung).

```sh
node koerper/src/build.js
node koerper/src/pruefen.js
```

`build.js` fügt alles zu `koerper/index.html` zusammen, die Cessna kommt aus `instrumente/src/c172-auszug.js`, der Rahmen aus `gemeinsam/`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und keine medizinische Beratung. Grenzen für Blutdruck und Gehör nach MED.B.010 und MED.B.080, Lärm am Arbeitsplatz nach Richtlinie 2003/10/EG. G-Grenzen, CO-Verlauf, Sauerstoffsättigung, Druck im Mittelohr und der Durchfluss der Herzkranzgefässe sind vereinfachte Lehrwerte und je nach Person verschieden. Die Lektionen ersetzen den Unterricht einer Flugschule und den Rat eines Fliegerarztes nicht.
