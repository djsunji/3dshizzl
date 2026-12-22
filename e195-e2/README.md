# Embraer E195-E2, Systeme und Principles of Flight

`e195-e2/` ist ein interaktives 3D-Modell der Embraer E195-E2 (ICAO-Typcode E295) in der Lackierung «Horizont» von ATPLReady (seit dem 14.12.2026). Die Seite ist auf Englisch. Das Flugzeug wird nur in der Luft gezeigt (Dejan, 11.12.2026: am Boden bringt es nichts): Systeme (021, 022) und Principles of Flight (081) am fliegenden Flugzeug. Die Lektionen der Principles of Flight stehen unter Lessons, die Systeme unter Parts.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/e195-e2](https://djsunji.github.io/3dshizzl/e195-e2/)

- Systeme: 19 Systeme nach ATA-Kapitel einzeln ein- und ausblenden, von Primärstruktur, Kabine und Frachträumen über Flugsteuerung, Kraftstoff, Hydraulik, Elektrik, Zapfluft, Klima und Kabinendruck, Sauerstoff, Wasser und Feuerschutz bis zu Fahrwerk, Lichtern, Sensoren und Antennen, APU und Türen
- Zu jedem System eine Karte in drei Teilen: Overview (Aufgabe und Daten), Function und ATPL exam (das Wichtigste für die Prüfung, EASA-Lernziele 021 und 022). Die offene Karte ist eine Vorführung: Das System steht allein, nur mit seinen Beschriftungen, und zeigt, was dazugehört (Ruder und Klappen ausgeschlagen, Fahrwerk ausgefahren, Türen offen, RAT draussen, APU läuft, Lichter bei Nacht). Schliessen stellt das Modell wieder her wie vorher, ausser es wurde inzwischen von Hand etwas geändert. «Explain systems» führt vom ersten System an der Reihe nach durch alle
- Aussenhaut stufenlos durchsichtig, Längs- und Querschnitt, Beschriftungen und Abmessungen, zehn Ansichten bis ins Cockpit und in die Kabine
- Bewegliche Teile: Fahrwerk, Türen, RAT, APU, Klappen und Vorflügel, Spoiler und Ruder.
- Principles of Flight: Das Flugzeug fliegt. Pfeile zeigen Auftrieb, Gewicht, Schub, Widerstand und Höhenleitwerkslast, Bögen zeigen Anstellwinkel, Längsneigung und Bahnwinkel, Marken zeigen Schwerpunkt, Druckpunkt, aerodynamischen Neutralpunkt und Neutralpunkt auf der MAC; Teilchen zeigen die Strömung um das Flügelprofil
- 13 Lektionen in fünf Kapiteln: Grundlagen (Kräfte und Gleichgewicht; Anstellwinkel, Längsneigung und Bahnwinkel), Auftrieb und Widerstand (Auftrieb, Druckpunkt, Widerstand), Langsamflug und Kurven (Überziehen, Hochauftrieb, Kurvenflug), Stabilität und Steuerung (Längsstabilität, Steuerung um die drei Achsen) und Hochgeschwindigkeit (Machzahl und Verdichtungsstoss, Mach Tuck, Buffet-Grenzen und Coffin Corner)
- Jede Lektion in Schritten (Dejan, 9.12.2026: «Infos nur anzeigen, wenn sie für die Übung oder Demonstration relevant sind»): Watch mit Erklärung und Formeln, Try it mit einer Vorführung in drei oder vier Knöpfen (jeder stellt einen Fall ein und sagt, was er zeigt), darunter die eigenen Regler und das Diagramm, zuletzt der Exam tip. Im Bild und in den Flugwerten steht nur, was die Lektion braucht: ihre Pfeile, Winkel, Punkte auf der MAC, Strömung, Teile des Profilschnitts und Werte. Warnungen für Stall, Buffet, Stick Shaker und MMO erscheinen immer, wenn sie eintreten; Hinweise zu Mach Tuck, Leerlauf und instabilem Schwerpunkt in ihrer Lektion
- Beschriftungen im Bild klappen am rechten Rand auf die andere Seite und weichen einander aus
- Oberfläche hell oder dunkel nach Einstellung des Systems, Bedienung mit Maus oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf ein Bauteil zeigt, wozu es gehört; von dort lässt sich heranzoomen, das System allein zeigen oder erklären.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `e195-e2/index.html` im Browser zu öffnen. Die Seite lädt three.js (r147) und die Schriften aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

## Bauen

Die Quellen liegen in `e195-e2/src/`: `base_v2.html` ist das Grundmodell (Rumpf, Flügel, Leitwerk, Fahrwerk, Systeme und Bedienung), `rahmen_en.py` setzt den gemeinsamen Rahmen ein und übersetzt die Seite mit `english.json` ins Englische, dazu kommen `sys.js` (Systemerklärungen), `horizont.js` (Lackierung «Horizont», von `assemble.py` nach dem Rahmen eingesetzt), `livery.js` (Bemalung), `env.js` (Standplatz und Bodengeräte), `pof_model.js` (Aerodynamik), `lessons.js` (Lektionen) und `pof.js` (Flugmodus mit Pfeilen, Profilschnitt und Diagrammen).

```sh
python3 e195-e2/src/assemble.py e195-e2/index.html
```

fügt alles zu `e195-e2/index.html` zusammen. Als letzten Schritt führt `assemble.py` den Realitätsdurchgang `real.py` aus (22.12.2026): Er ersetzt ganze Abschnitte der Seite durch die Dateien `real_*.js`, das Grundmodell `base_v2.html` bleibt unverändert. `real_wingdef.js` und `real_wing.js` bauen den Knickflügel mit stärkerer V-Stellung innen, Verwindung, Klappenschienen-Verkleidungen (das hintere Stück fährt mit der Klappe) und Entladern, `real_engine.js` das PW1900G mit abgesenktem Einlauf, blanker Lippe, 18 Fanschaufeln (sie drehen), Leitschaufeln, Kerndüse, Konus, Gondelfinne und Pylon, `real_gear.js` das Hauptfahrwerk mit Schwinge, Federbein, Bremsen, Beinklappe und Schachtklappe im Rumpfbauch sowie das Bugfahrwerk, `real_details.js` die Kabinenlichter, Fensterrahmen aussen und innen im Cockpit, Scheibenwischer, Türgriffe, Regenrinnen, Rumpfstösse und die Verkleidung des Fahrwerkschachts; `real_mats.js` und `real_helpers.js` liefern Werkstoffe und Geometrie-Helfer. Masse der Gondel und des Rumpfs nach dem APM; V-Stellung des Innenflügels, Gondelbreite, Lage der Klappenverkleidungen und Fahrwerksdetails sind nach Fotos geschätzt. Die Quellen sind wieder auf dem Stand der Seite (14.12.2026): Änderungen in `src/` machen und neu bauen, nicht in `index.html`; neue deutsche Texte brauchen ein Paar in `english.json` (der Bau meldet Paare, die er nicht findet). Ändert sich das Flugzeug selbst, auch die Modelle neu bauen, die es aus `e195-e2/index.html` ausschneiden (Flugprofil, Druckkabine, TCAS, Radar, Startstrecken, Hochgeschwindigkeit).

## Hinweis

Lehrmodell, kein offizielles Material von Embraer und nicht für operative Zwecke. Rumpfkontur, Leitwerk, Fahrwerk, Türlagen und die Standlage am Boden (60 t) folgen den Zeichnungen und Tabellen im Airport Planning Manual der E-Jets E2 von Embraer; Leitungsführung, Sensor-, Antennen- und Geräteorte sowie Klappenwinkel sind schematisch, das Triebwerk ist ein Platzhalter. Die Systemerklärungen sind vereinfacht. Der Flugmodus rechnet mit der ISA-Atmosphäre und vereinfachter Aerodynamik mit plausiblen Werten, nicht mit Daten aus dem Flughandbuch; der Profilschnitt ist eine Joukowski-Näherung, Pfeile für Schub, Widerstand und Höhenleitwerkslast sind vergrössert. Standplatz, Terminal, Tower, Alpen und Bodengeräte sind frei gestaltet und zeigen keine echte Standplatzgeometrie des Flughafens Zürich.
