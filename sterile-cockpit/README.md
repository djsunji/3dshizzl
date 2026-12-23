# Stilles Cockpit und Checklisten (Sterile Cockpit & Checklists)

`sterile-cockpit/` (Seitentitel «Sterile Cockpit & Checklists», auf Englisch) zeigt, wie eine kleine Ablenkung einen Punkt der Checkliste überspringen lässt, wann das Cockpit still sein muss und welche Gewohnheiten schützen. Für die Fächer 040 Human Performance und 070 Operational Procedures (Dejan, 23.12.2026). Das Modell ergänzt `crm-tem/` (Fehlerketten), `situational-awareness/` (Lagebild) und `learning-skill/` (Gewohnheit und falscher Hebel) und wiederholt deren Inhalt nicht. Reiter Lessons · Sterile · List · Interrupt · Cases.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sterile-cockpit](https://djsunji.github.io/3dshizzl/sterile-cockpit/)

- Ein A321neo rollt zum Start. Jeder Punkt der Liste ist ein Tor über dem Rollweg: grün erledigt, rot ausgelassen. Ein Funkruf stört bei einem wählbaren Punkt, danach macht die Besatzung einfach weiter, hält den Platz oder beginnt von vorn. Mit oder ohne Startwarnung, bis zum Startlauf
- Dieselben Abläufe im Cockpit mit durchsichtigen Piloten (nur Hülle, ohne Innenleben): Hände, Blicke, Hebel und Ringe an den Bedienteilen
- Drei Arten, eine Liste zu brauchen: Ablauf und dann prüfen, lesen und tun, Feuer mit Punkten aus dem Gedächtnis
- Der Flug als Profil mit steriler Zeit (rot) und Reiseflug (grün), auch als kurzer Flug auf 8000 ft
- Drei Versuche mit dem Lernenden als Versuchsperson: eine Liste mit Funkstörungen abarbeiten, hinsehen oder nur antworten, und als Kabine entscheiden, ob ein Anruf jetzt sein muss
- Vier echte Flüge: Charlotte 1974, Detroit 1987, Dallas 1988, Madrid 2008
- Drei Studien als 3D-Säulen und drei Checklisten im Vergleich
- 21 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `sterile-cockpit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `40-griffe.js` Hebel, Knöpfe, Ziele, Checkliste; `42-ablauf.js` Rollen, Tore, Hände; `50-studio.js` Profil, Listen, Studien; `55-versuche.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node sterile-cockpit/src/build.js
node sterile-cockpit/src/pruefen.js
```

`build.js` fügt alles zu `sterile-cockpit/index.html` zusammen. Bühne, Volumenwolken, Cockpit, Landschaft und Bildschirme kommen aus `learning-skill/src/js/`, das Flugzeug aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`, die durchsichtigen Menschen aus `gemeinsam/glasmensch.js`, der Rahmen aus `gemeinsam/`. Nach Änderungen dort auch dieses Modell neu bauen.

## Quellen

- Begriff und Umfang: Verordnung (EU) Nr. 965/2012, Anhang I (sterile flight crew compartment) und ORO.GEN.110(f), dazu die EASA-FAQ 19132 (kritische Phasen) und 19134 (sterile Zeit); FAA 14 CFR 121.542
- Checklisten im Alltag: Dismukes und Berman 2010, NASA/TM-2010-216396 (60 Flüge, 194 Abweichungen, 28 bemerkt)
- Rückkehr nach einer Unterbrechung: Dodhia und Dismukes, zitiert bei Dismukes (HFES)
- Störungen in der sterilen Zeit: Sumwalt 1993, [ASRS Directline 4](https://asrs.arc.nasa.gov/publications/directline/dl4_sterile.htm) (63 Meldungen)
- Aufbau von Checklisten: [Degani und Wiener 1990, NASA CR-177549](https://ntrs.nasa.gov/citations/19910017830)
- Kabine und Cockpit: [Dunbar, Chute und Jordan](https://ntrs.nasa.gov/citations/20060054442)
- Eastern 212: NTSB AAR-75-09 · Northwest 255: NTSB AAR-88-05 · Delta 1141: NTSB AAR-89-04 · Spanair 5022: Bericht der CIAIAC

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Zahlen der Studien und die Angaben zu den vier Flügen sind echt, die Abläufe aber stark gekürzt. Alle Fälle werden mit dem A321neo gezeigt, beteiligt waren DC-9, MD-82 und Boeing 727. Die Checkliste mit sechs Punkten ist erfunden und kein Verfahren von Airbus. Rollweg, Sprechzeiten und Startlauf sind Lehrwerte. Die Startwarnung prüft im Modell nur die Klappen. Die Lernziele der EASA und die Texte der AMC konnten beim Bau nicht im Wortlaut abgerufen werden. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
