# Funkausbreitung: HF, VHF und SATCOM (Radio Propagation)

`funk/` (Seitentitel «Radio Propagation: HF, VHF & SATCOM», auf Englisch) zeigt, wie Funkwellen über den Nordatlantik kommen, für die Fächer 062 Radio Navigation und 090 Communications (Dejan, 15.12.2026). Reiter Lessons · HF · VHF · Data link · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/funk](https://djsunji.github.io/3dshizzl/funk/)

- Ansicht HF: eine senkrechte Wand auf dem Grosskreis von Shanwick Radio (Ballygreen, Irland) Richtung New York, darin die Schichten D, E, F1 und F2 als leuchtende Bänder. Tag und Nacht gleiten: D verschwindet, E wird schwach, F1 und F2 werden eine höhere F-Schicht. Strahlen der Raumwelle im Fächer (alle 6°) mit laufenden Strichen, gespiegelt an der scheinbaren Höhe auf der runden Erde; der steilste Strahl, der zurückkommt (weiss), bestimmt die Sprungdistanz. Bodenwelle (grün, über See oder Land), tote Zone (rot), in der D-Schicht geschluckte Strahlen (rot) und entweichende (grau). Frequenz von 200 kHz bis 30 MHz, Flugzeug auf dem Track mit Empfang, MUF und LUF
- Ansicht Globe: die Ionosphäre um die ganze Erde, auf der Tagseite dicht, auf der Nachtseite dünn
- Ansicht VHF: Sichtlinie zwischen der Station an der irischen Küste und dem Flugzeug über der 4/3-Erde (daher 1,23 × √h), Funkhorizont jeder Antenne, Reichweite in Flughöhe als Ring. Höhen in dieser Ansicht 15-fach, damit man die Wölbung der Erde sieht
- Ansicht SATCOM: geostationärer Satellit (bei 15° W, zur Veranschaulichung) mit Rand der Abdeckung, Iridium mit 66 Satelliten in 6 polaren Bahnen, Wege der Nachrichten Flugzeug – Satellit – Bodenstation – Shanwick OAC (Prestwick) oder Gander. Reiter Data link: CPDLC mit Logon EGGX/CZQX, Steigflug-Anfrage, ADS-C-Meldung und Übergabe bei 30° W
- 16 Lektionen in fünf Gruppen (Funkwellen, Ionosphäre, HF, VHF, über dem Ozean), je mit «Exam tip» und Frage

## Bauen

Die Quellen liegen in `funk/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Schichten, Strahlen, Sprungdistanz, tote Zone, MUF/LUF, Bodenwelle und VHF-Sicht, auch mit `node` prüfbar; `10-basis.js` Orte und der Schnitt; `20-szene.js` Erde und Weltraum wie in `gnss/`; `30-objekte.js` Wand, Strahlen, Stationen, Flugzeug, VHF, Satelliten; `40-rechnen.js`; `50-anzeige.js` Beschriftungen, Anzeigen, CPDLC; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node funk/src/build.js
node funk/src/pruefen.js
```

Die Erdbilder kommen zur Laufzeit aus `navigationsglobus/earth.webp` und `gnss/earth-night.webp`, `gnss/earth-water.webp`. `pruefen.js` prüft den Rechenkern und die Fälle, die die Lektionen versprechen (zum Beispiel: 13,3 MHz nachts, Flugzeug auf 500 NM in der toten Zone, auf 5,6 MHz wieder Empfang).

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Strahlen an der scheinbaren Höhe gespiegelt (Sekantengesetz), Lehrbuchwerte für einen Wintertag bei mittlerer Sonnenaktivität (E 2,6 MHz, F1 4 MHz, F2 9 MHz auf 300 km am Tag, F 5 MHz auf 350 km in der Nacht). Dämpfung in der D-Schicht und Reichweite der Bodenwelle sind einfache Lehrformeln, keine Vorhersage. Höhen von Schichten, Strahlen und Flugzeug 3-fach gestreckt (VHF 15-fach), Satelliten in wahrer Höhe. Erdbilder NASA Blue Marble und Black Marble. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
