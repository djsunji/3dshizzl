# Stabilität und Steuerbarkeit: statisch und dynamisch

`stabilitaet/` (Seitentitel «Stability & Control: Static & Dynamic Modes», am Handy «Static & Dynamic Modes», auf Englisch) zeigt die Stabilität des A321neo für das Fach 081 Principles of Flight (Dejan, 14.12.2026). Reiter Lessons · Static · Modes.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/stabilitaet](https://djsunji.github.io/3dshizzl/stabilitaet/)

- Reiter Static: Der A321neo ist im Schwerpunkt gelagert wie ein Modell im Windkanal und um eine Achse drehbar (Nicken, Gieren oder Rollen). «Disturb» lenkt ihn aus; Pfeile zeigen die zusätzliche Kraft und das Moment (grün zurück, rot weiter weg), Stromlinien den Wind. Nicken: Schwerpunkt und Neutralpunkt als Marken über dem Rumpf, Schwerpunkt und Grösse des Höhenleitwerks einstellbar, Diagramm Cm über α mit den Schwerpunktgrenzen. Gieren: Grösse des Seitenleitwerks (das Modell wächst mit), Pfeilung, Beiträge zu Cnβ. Rollen: V-Stellung (die Flügel drehen sich mit), Pfeilung, Hoch-, Mittel- oder Tiefdecker, Skizze von vorn und Beiträge zum dihedral effect. Dazu der Ausschlag über der Zeit
- Reiter Modes: Der A321neo fliegt frei, ohne Steuereingaben, mit Spur des Schwerpunkts, Spuren der Flügelspitzen (rechts grün, links rot), der getrimmten Bahn als gestrichelter Linie und Zeitmarken. Fünf Eigenformen mit der passenden Störung: Phygoide (15 kt zu langsam), Anstellwinkelschwingung (Nase 3° hoch), Rollbewegung (Querruder 3° für 3 s), Spiralbewegung (10° Querlage), Taumelschwingung (Seitenruder-Doublet). Einstellbar: FL 350 mit M 0.78 oder FL 100 mit 250 kt, Yaw damper, Schwerpunkt, Seitenleitwerk, V-Stellung. Verlauf der Grössen über der Zeit und eine Tabelle mit Periode, Dämpfungsgrad und Halbwertszeit aller fünf Eigenformen
- 17 Lektionen in drei Gruppen (statische Stabilität, Längsbewegung, Seitenbewegung), je mit Watch · Try it · Exam tip · Question

## Bauen

Die Quellen liegen in `stabilitaet/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugzustand, Beiwerte aus der Auslegung, Bewegungsgleichungen mit Runge-Kutta, Eigenwerte, statische Vorführung, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild, Himmel, Wolken, Linien wie beim Hochgeschwindigkeitsflug; `30-flugzeug.js` A321neo im Schwerpunkt, Leitwerke und V-Stellung verstellbar, Marken; `40-statisch.js`; `50-modi.js` Spuren; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Diagramme, Bedienung).

```sh
node stabilitaet/src/build.js
node stabilitaet/src/test.js
```

Der Bau schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`). `test.js` prüft, dass der Rechenkern tut, was die Lektionen sagen (Vorzeichen, Grössenordnungen, Yaw damper, Spirale gegen Taumelschwingung, Simulation gegen Eigenwerte).

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Flügelfläche, Spannweite und mittlere Flügeltiefe nach den öffentlichen Angaben von Airbus und Dejans Modell; Masse (75 t), Trägheitsmomente, Neutralpunkt (46 % MAC), Schwerpunktgrenzen (10 bis 37 % MAC) und alle Stabilitätsbeiwerte sind plausible Lehrwerte für ein Flugzeug dieser Grösse, keine Daten von Embraer. Die Eigenformen kommen aus den linearen Gleichungen für kleine Störungen (Schwerkraft und Lagewinkel nichtlinear); die statische Vorführung hält das Flugzeug im Schwerpunkt fest, beim Rollen mit einem Schiebewinkel wie im Schiebeflug. Die Spuren sind entlang der Bahn verkürzt und Abweichungen teils vergrössert; die Legende im Bild nennt den Massstab. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
