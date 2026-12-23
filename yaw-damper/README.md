# Yaw Damper & Mach Trim: ein- und ausschalten und sehen, was das Flugzeug macht

`yaw-damper/` (Seitentitel «Yaw Damper & Mach Trim», auf Englisch) zeigt für 022 Instrumentation und 081 Principles of Flight, wozu ein Verkehrsflugzeug Gierdämpfer und Machtrimmung braucht (Dejan, 23.12.2026). Reiter Lessons · Yaw damper · Mach trim · Compare · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/yaw-damper](https://djsunji.github.io/3dshizzl/yaw-damper/)

- Boeing 747-8 in der Taumelschwingung (Dutch roll): zwei Schalter für oberen und unteren Gierdämpfer im Bild, dazu Seitenböen auf Knopfdruck. Farbige Spuren zeigen den Weg der Flügelspitzen
- Ansicht «Gyro and signal»: vergrösserter Wendekreisel mit Rahmen und Federn, Rechner mit laufenden Kurven, Leitungen und Stellmotoren an beiden Seitenrudern
- Kurve mit und ohne Washout, Drehhilfe im Anflug, pendelnder Dämpfer, Ruder am Anschlag, Pilot mit Pedalen oder Querruder
- Boeing 737-200 im Mach tuck: Flügelschnitt mit Überschallgebiet, Verdichtungsstoss und wanderndem Druckpunkt, Schalter für die Machtrimmung, Kraft am Horn über der Machzahl
- Selbst fliegen: Taumelschwingung mit dem Steuerrad beruhigen, Mach tuck mit Säule und Schub abfangen, mit Ansage und Auswertung
- Reiter Compare: zwei oder drei Flugzeuge mit derselben Störung (Dämpfer aus, einer, beide; drei Höhen; Hände, Querruder, Pedale; V-Wirkung; Machtrimmung aus und an; früh und spät reagieren)
- Reiter Practice: an der Bewegung erkennen, was los ist, dazu 16 Prüfungsfragen
- 21 Lektionen in vier Gruppen (Dutch roll, The yaw damper, Mach trim, Real cases), je mit Erklärung, «Exam tip» und Frage. Unfälle: KC-135 «Shell 77» (2013) und Boeing 707 (1959)

## Bauen

Die Quellen liegen in `yaw-damper/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugrechnung, Eigenwerte, Störungen und Piloten, auch mit `node` prüfbar; `10-basis.js` Zustand und Vergleiche; `30-flugzeug.js` beide Flugzeuge und ihre Ruder; `32-bild.js` Spuren, Pfeile, Kreisel, Flügelschnitt, Flugweg; `40-anzeigen.js` Instrumente und Diagramme; `50-ablauf.js` Ablauf und Auswertung; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Schilder, Bedienung).

```sh
node yaw-damper/src/build.js
node yaw-damper/src/pruefen.js
```

`build.js` fügt alles zu `yaw-damper/index.html` zusammen und holt die 747-8 aus `b747-8/`, die 737-200 aus `b737-200/`, Bühne und Welt aus `warnsysteme/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. Nach Änderungen dort neu bauen. `leitwerk.js` malt das Leitwerk beider Flugzeuge neu (gefalteter Pfeil statt Ring mit Monogramm), nur in diesem Modell. `window.YAW` steht für Tests immer zur Verfügung.

## Quellen

- NASA CR-2144 (Heffley und Jewell, 1972), «Aircraft Handling Qualities Data»: Ableitungen der Seitenbewegung und Aufbau des Gierdämpfers der Boeing 747-100. Periode und Dämpfungsgrad ohne Dämpfer stimmen in allen drei Flugzuständen mit den Tafeln überein
- Boeing 737-200: Machtrimmung über M 0.715, Gierdämpfer mit 2° Ausschlag (737b.blogspot.com, keine Herstellerquelle)
- Unfallbericht der US Air Force zu Shell 77 (KC-135R, 3. Mai 2013, Kirgisistan), über af.mil und code7700.com
- Boeing 707-227 N7071 (19. Oktober 1959): CAB-Bericht, nach Wikipedia

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Das 3D-Modell ist eine 747-8, gerechnet wird mit den NASA-Werten der 747-100. Der Ausschlag von 4° je Ruder, die Störungen, die Piloten, die Machwirkung der 737-200, die Handkräfte und die Höhenverluste sind Lehrwerte, keine Herstellerdaten. Ruderausschläge sind vierfach, Flughöhen in der Wegansicht dreifach und der Anströmwinkel bei den Pfeilen dreifach gezeichnet, der Kreisel ist stark vergrössert. In vielen Cockpits gibt es für die Machtrimmung keinen Schalter, nur eine Störungsleuchte. Beide Unfälle werden mit der 747 nachgestellt. Die EASA-Lernziele waren nicht lesbar und stammen aus dem allgemeinen Fachwissen. Auf einem echten Handy und auf einer echten Grafikkarte ist das Modell nicht geprüft. Es gelten Handbuch und Verfahren des Betreibers.
