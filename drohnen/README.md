# Drohnen und U-space (Drones & U-space)

`drohnen/` (Seitentitel «Drones & U-space», auf Englisch) zeigt unbemannte Luftfahrzeuge neben dem Flughafenverkehr (010 Air Law): fünf echte Drohnenmuster fliegen über Stadt, Wiese und Hügel, daneben landet eine A321neo auf Piste 27 und eine H145 fliegt das Spital an (Dejan, 22.12.2026). Reiter Lessons · May I fly? · U-space · Practice. Funkphrasen kommen nicht vor. Luftraumklassen stehen in `luftraum/`, die Flugsicherungsdienste in `flugsicherung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/drohnen](https://djsunji.github.io/3dshizzl/drohnen/)

- DJI Mini 4 Pro, Air 3, Mavic 3 Enterprise, Matrice 350 RTK und Matternet M2, aus den Hauptmassen der echten Muster gebaut
- Offene Kategorie: A1, A2, A3 mit Abstandsringen, 120 m über dem Gelände am Hügel, Mast über 105 m, Sichtweite mit scheinbarer Grösse in Bogenminuten, Ausweichen vor dem Helikopter
- Flughafen: 5 km um die Piste und CTR nach Schweizer Regeln, Drohne unter und auf dem 3°-Gleitweg, Blick aus dem Cockpit, Aufprallenergie, Drohnenalarm mit Durchstart
- U-space: Netzidentifikation, geografische Zonen, Flugbewilligung als Volumen in Raum und Zeit, Verkehrsinformation, Konformitätsüberwachung, dynamische Luftraumänderung durch die Flugsicherung, SERA.6005(c), Ausfall der C2-Verbindung mit Ausweichplatz oder Fallschirm
- «May I fly?»: Drohne, Höhe und Ort wählen oder auf den Boden tippen, die Tabelle prüft den Flug. «U-space»: eigenen Antrag stellen, mit Startzeit, Höhe und Vorrang
- 24 Lektionen in drei Gruppen, je mit Watch, Try it, «Exam tip» und Frage; Übung mit 22 Regelfragen, zufälligen Orten und Rechenaufgaben

## Bauen

Die Quellen liegen in `drohnen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Gelände, Orte, Regeln, Flugwege aller Szenen, Bewilligungen und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25` bis `29` Landschaft, Stadt, Bäume, Flughafen; `30-drohnen.js` die fünf Drohnen; `31-flieger.js` Flugzeug, Helikopter, Personen; `32-zonen.js` Lufträume, Volumen, Linien; `35-wolken.js`; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node drohnen/src/build.js
node drohnen/src/pruefen.js
```

`build.js` fügt alles zu `drohnen/index.html` zusammen und nimmt Rahmen, Volumenwolken und die H145 aus `gemeinsam/`, die A321neo aus `a321neo/` und das Ackerland aus `circling/`. Für automatische Prüfungen gibt es `window.UAS`; `window.UAS_STOP = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für die Flugplanung: vor jedem Flug gilt die amtliche Drohnenkarte. Stadt, Flughafen, Zonen, Flüge und der U-space-Luftraum sind erfunden, die CTR ist ein Rechteck, Zeiten sind gekürzt. Breite, Höhe und Zeitpuffer der bewilligten Volumen (35 m, 15 m, 20 s) sind Lehrwerte. Aus der Ferne sind Drohnen und Flugzeuge vergrössert gezeichnet, in den Ansichten «Remote pilot», «Cockpit» und «Drone» stimmt die Grösse.

Regeln: (EU) 2019/947 und 2021/664 bis 666, SERA.6005(c), Angaben von EASA und BAZL. Aus Allgemeinwissen, nicht auf einer Seite bestätigt: Einzelheiten zu den Mitteln der elektronischen Sichtbarkeit (ADS-B 1090, Mobilfunk), Ablauf der dynamischen Luftraumänderung im Detail, ICAO-Begriffe RPA und RPAS. Zürich plant den ersten Schweizer U-space-Luftraum; Stand der Angaben März 2026.
