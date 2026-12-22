# Piste 09/27, Befeuerung, Markierungen und Funknavigation

`piste/` (Seitentitel «Runway 09/27», auf Englisch, mit 9 Lektionen) ist ein interaktives 3D-Modell einer Instrumentenpiste von 3000 × 45 m mit Markierungen, Pisten-, Rollweg- und Anflugbefeuerung nach ICAO Annex 14 und FAA, dazu ILS, DVOR/DME und NDB nach ICAO Annex 10, mitten in einer Landschaft.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/piste](https://djsunji.github.io/3dshizzl/piste/)

- Kategorie wählen: Nicht-Präzisionsanflug, CAT I, CAT II oder CAT III. Pisten- und Rollwegbefeuerung folgen der Kategorie: Mittellinien- und Aufsetzzonenfeuer, Haltebalken, Rollweg-Mittellinienfeuer und Abstand des Rollhalts
- Anflugbefeuerung je Kategorie in mehreren Bauarten: ICAO-Barretten, ICAO-Distanzcode (Calvert), FAA ALSF-2, ALSF-1, MALSR, MALSF, ODALS und einfache Anflugbefeuerung, dazu Lead-in-Feuer (RLLS) auf einem gekrümmten Anflugweg und REIL
- Leuchten als Feuerkörper: Unterflur- und Überflurfeuer, Masten mit Scheinwerfern, PAPI, Blitzfeuer und Runway Guard Lights; die Blitzfeuer laufen im Takt
- «Gerichtete Abstrahlung»: Feuer sind nur in ihrer Strahlrichtung hell, und beidseitige Feuer zeigen je nach Landerichtung 09 oder 27 andere Farben
- Funknavigation in echten Massen: Localizer mit 20 LPDA-Antennen (51 m breit, 300 m hinter dem Pistenende), Gleitweg als Null-Referenz-Antenne am 12-m-Mast 120 m neben der Achse mit DME, DVOR/DME mit 48 Seitenbandantennen auf dem Gegengewicht und NDB mit T-Antenne zwischen zwei Masten, je mit Technikgebäude, Monitorantenne und Zaun. Beim Start ausgeschaltet, weil es vor allem um Piste und Befeuerung geht; die Gruppe «Funknavigation» schaltet sie ein, «Ansehen» fährt zu jeder Anlage, ein Klick auf ein Bauteil erklärt es
- Abstrahlung als Animation: Localizer mit 90-Hz- und 150-Hz-Seite und Kurssektor, Gleitweg aus direkter und am Boden gespiegelter Welle mit Nullstellen bei 6° und 12° und falschen Gleitwegen bei 9° (Anzeige verkehrt) und 15°; nah an den Antennen laufen die Wellen in echter Wellenlänge (2,74 m und 0,90 m). VOR mit Bezugssignal und umlaufendem Signal, NDB-Bodenwelle mit 800 m Wellenlänge
- CAT III im ILS: ILS-Punkte A bis E (D und E nur bei CAT III), Entscheidungshöhen 200, 100 und 50 ft als Tore im Gleitweg, ILS-Schutzbereiche je Kategorie; beim Nicht-Präzisionsanflug nur Localizer
- 9 Lektionen (Lessons): Markierungen, Pistenbefeuerung bei Nacht, Anflugbefeuerung CAT I und CAT III, PAPI, ILS-Localizer, ILS-Gleitweg, VOR, NDB, Rollweg-Befeuerung und Haltebalken; jede stellt das Modell passend ein
- Menü (Parts) mit sechs aufklappbaren Gruppen (Pistenbefeuerung, Anflugbefeuerung, Rollwege, Markierungen, Umgebung, Funknavigation), je mit einem Schalter für die ganze Gruppe; darin 40 Ebenen einzeln, auch RVR-Messstellen, Windsack, Pistenstreifen mit RESA und Schilder, bei der Befeuerung mit Anzahl der Feuer. Kurze Erklärungen auf Wunsch, Schnellwahl «Standard», «Befeuerung», «Markierungen» und «Alle aus»
- Drei Ansichten (Übersicht, Pilotensicht, Draufsicht), Tag, Dämmerung und Nacht, Piste 45 m oder 60 m breit
- Landschaft mit Feldern, Hecken, Wäldern, Einzelbäumen, Weilern, Fluss und Hügeln; Anflugsektoren und der Weg der Lead-in-Feuer bleiben hindernisfrei
- PAPI-Anzeige für den Standort der Kamera, Bedienung mit Maus oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick oder Shift verschiebt. Ein Klick auf eine Leuchte zeigt Bauart, Farbe, Abstrahlrichtung und Lage, ein Klick auf ein Bauteil einer Funkanlage seine Aufgabe.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `piste/index.html` im Browser zu öffnen. Die Seite lädt three.js (r128) und die Schriften Inter und Barlow aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

## Bauen

Die Quellen liegen in `piste/src/`: `page.html` (Seite, Layout und Stil) und `js/` mit dem Code in Teilen (Grundlagen und Anflugbefeuerungen, Szene und Materialien, Bauteile, Landschaft, Funknavigation, Piste, Bedienung).

```sh
node piste/src/build.js
```

fügt alles zu `piste/index.html` zusammen. Mit `DEBUG=1` entsteht stattdessen `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository.

## Hinweis

Schematisches Lernmodell, nicht für operative Zwecke. Grundlage sind ICAO Annex 14, Band I, und die FAA-Normen für Anflugbefeuerungen. Abstände und Anzahl der Feuer folgen diesen Vorgaben, Bauformen und Helligkeiten der Leuchten sind angenähert. Anflugbefeuerung, Aufsetzzonenfeuer, Lead-in-Feuer, PAPI und ILS gibt es nur für Piste 09. Die Aufsetzzonenmarkierung folgt Muster A. Die Funkanlagen folgen ICAO Annex 10, die Schutzbereiche dem Beispiel in Anhang C (B747). Die Abstrahlung ist stark verlangsamt und weiter weg als gestreckte Pulse gezeichnet. Flugplatz, Landschaft, Frequenzen und Kennungen sind erfunden.
