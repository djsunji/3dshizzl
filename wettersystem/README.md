# Wetter-Apps, Flugwetter in Lektionen

Zehn Apps für das Fach 050 Meteorologie zeigen Wetter in 3D. Die Grundlagen stehen in einer App, fünf europäische Lokalwinde auf echtem Gelände und vier grosse Wettersysteme haben je eine eigene, ausführlichere App. Lektionen führen Schritt für Schritt durchs Modell und enden mit Prüfungsfragen, zusammen 51 Lektionen mit 340 Schritten und 340 Fragen. Alle Apps teilen sich einen Wetterkern (`gemeinsam/wetter/`) und verlinken sich gegenseitig im Reiter «Info» unter «More weather models». Sie sind auf Englisch; die deutsche Fassung öffnet sich mit `#de` in der Adresse.

| App | Inhalt | Lektionen, Schritte, Fragen |
|---|---|---|
| [Grundlagen](https://djsunji.github.io/3dshizzl/wettersystem/) (`wettersystem/`) | Tief, Hoch, Fronten, Gewitter, Föhn, Jetstream, Vereisung, Briefing | 13, 58, 74 |
| [Föhn](https://djsunji.github.io/3dshizzl/foehn/) (`foehn/`) | Südföhn, Nordföhn, Leewellen und Rotoren über den Alpen | 4, 25, 21 |
| [Bise](https://djsunji.github.io/3dshizzl/bise/) (`bise/`) | Kalter Nordostwind zwischen Jura und Alpen, Hochnebel unter der Inversion | 4, 31, 32 |
| [Mistral & Tramontane](https://djsunji.github.io/3dshizzl/mistral/) (`mistral/`) | Kalter Nordwind durchs Rhonetal, Tramontane und Genuatief | 4, 26, 21 |
| [Bora](https://djsunji.github.io/3dshizzl/bora/) (`bora/`) | Kalter Fallwind an der Adria: Jugo, Bora scura und Bora chiara | 4, 28, 24 |
| [Scirocco](https://djsunji.github.io/3dshizzl/scirocco/) (`scirocco/`) | Heisser Wind aus der Sahara: Ghibli, Saharastaub und Föhn in Palermo | 4, 28, 25 |
| [Hurrikan](https://djsunji.github.io/3dshizzl/hurrikan/) (`hurrikan/`) | Tropische Wirbelstürme: Lebenslauf, Weltkarte, Fliegerei | 5, 40, 40 |
| [Monsun & ITCZ](https://djsunji.github.io/3dshizzl/monsun/) (`monsun/`) | ITCZ, Passate, Monsune der Welt und der Monsun in Südasien | 4, 34, 32 |
| [Superzelle](https://djsunji.github.io/3dshizzl/superzelle/) (`superzelle/`) | Superzelle, Hagel, Tornado, Microburst und Windscherung | 5, 39, 40 |
| [Polartief](https://djsunji.github.io/3dshizzl/polartief/) (`polartief/`) | Kaltluftausbruch, Polartief und Landfall in Nordnorwegen, Arktiskarte mit Meereis, Fliegen bei Polartiefen | 4, 31, 31 |

## Was alle Wetter-Apps können

- Lektionen: Jeder Schritt stellt das Modell passend ein, wählt den Zeitpunkt und hebt die besprochenen Stellen hervor. Ein Quiz ist ab 75 % bestanden, der Fortschritt bleibt im Browser gespeichert; die bestandenen Lektionen zeigt auch die Startseite (`ar-lessons:<app>`)
- Zeitleiste (ausser in den Grundlagen): abspielen, Schieber oder Stadium wählen; Leertaste spielt ab, die Pfeiltasten springen von Stadium zu Stadium
- «Info»: Themen zum Nachschlagen mit Gefahren, Faustregeln und Codes, ein Klick fliegt zur passenden Ansicht; darunter die Legende und die Links zu den anderen Wetter-Apps
- «Parts»: alle Teile des Modells einzeln ein- und ausblenden
- «View»: Ansichten, Höhe überhöhen, Querschnitte, realistische Wolken mit Licht und Schatten oder einfache Wolken für schwächere Geräte
- «Hide menu» (Taste M): Das Modell füllt das ganze Bild, in einer Lektion bleibt unten eine Leiste zum Blättern (Pfeiltasten). Vollbild mit Taste F, wo der Browser es erlaubt
- Englisch, mit `#de` in der Adresse Deutsch; hell oder dunkel nach der Einstellung des Geräts, eigenes Layout fürs Handy
- Die Adresse merkt sich Sprache und Stelle, Links führen also direkt zu einem Schritt, zum Beispiel `#de,l-foehn.2` zu Schritt 2 der Föhn-Lektion in den Grundlagen, `#en,t-jet` zum Thema Jetstream auf Englisch oder `#de,hur-auge` (in `hurrikan/`) zum Schnitt durchs Auge. Alte Links auf die Szenen, die früher in den Grundlagen lagen, führen in die neue App weiter

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf eine Wolke, eine Front oder eine Beschriftung öffnet die Erklärung dazu.

## Grundlagen

`wettersystem/` zeigt eine Wetterlage über Westeuropa und den Alpen: Tief mit Warm-, Kalt- und Okklusionsfront, zwei Hochdruckgebiete, eine Gewitterzelle, Südföhn, Jetstream mit CAT, Tropopause und Nullgradgrenze.

- 13 Lektionen: Das Modell lesen, Atmosphäre und Höhenmesser, Druck und Wind, Tief und Polarfront, Warmfront, Kaltfront, Okklusion, Hoch und Nebel, Gewitter, Föhn und Leewellen, Jetstream und CAT, Vereisung, Flugwetter-Briefing mit METAR und TAF
- Querschnitte durch die Kaltfront (West–Ost), senkrecht zur Warmfront und durch den Föhn (Nord–Süd)
- «Info»: 14 Themen, geordnet nach Grundlagen, Druckgebilden, Fronten, Gefahren und Höhenwetter, mit Föhn-Rechner. Die Legende zeigt Frontsymbole, Farben im Modell, Wolken, METAR- und TAF-Codes, SIGMET und Significant Weather Chart, GAFOR und ISA-Tabelle

## Europäische Lokalwinde

Föhn, Bise, Mistral & Tramontane, Bora und Scirocco spielen auf echtem Gelände aus Höhendaten. Eine Zeitleiste zeigt die Lage über 60 bis 72 Stunden. Wolken, Niederschlag, Strömung, Isobaren und Böen ändern sich mit der Zeit, ebenso die METAR der Flugplätze im Bild. Jede App hat Schnitte durchs Gelände, eine Bodenkarte, ein Satellitenbild und vier Lektionen, die letzte davon übers Fliegen in dieser Lage.

- Föhn (60 Stunden): Südföhn mit Stau im Tessin, Föhnmauer am Alpenkamm und Föhnsturm im Reusstal, Leewellen, Lenticularis und Rotoren, danach Nordföhn. Schnitt Reusstal–Gotthard–Tessin, METAR von Zürich, Emmen, Buochs, Meiringen, St. Gallen-Altenrhein, Lugano, Locarno und Samedan
- Bise (72 Stunden): Kaltfront, Bise noire mit Hochnebel, Bisensturm am Genfersee, Düse zwischen Jura und Alpen, Hochnebel unter der Inversion und Nebel am Schluss. Der Druckunterschied Güttingen–Genf in der Zeitleiste zeigt die Stärke der Bise. Schnitte Jura–Mittelland–Alpen und La Dôle–Genf–Salève
- Mistral & Tramontane (72 Stunden): Kaltluft aus Norden schiesst durchs Rhonetal, die Tramontane durch die Lücke bei Carcassonne, im Lee der Alpen entsteht das Genuatief. Schnitte Lyon–Rhonetal–Meer und quer bei Montélimar, dazu Korsika und Bonifacio
- Bora (60 Stunden): Jugo mit Bora scura, dann Bora chiara. Die kalte Luft stürzt über den Velebit, bei Senj mit Böen-Pulsationen. Kvarner mit Rijeka und Krk, Triest und Karst, Schnitte bei Senj und von der Lika nach Maslenica
- Scirocco (72 Stunden): Ein Tief im Lee des Atlas zieht über Tunesien zum Balkan. Ghibli in Libyen, Saharastaub mit schlechter Sicht, Föhn in Palermo, dazu Sizilien, Malta und die Salzseen der Wüste. Schnitte Tripolis–Palermo und an der Küste Libyens

## Grosse Wettersysteme

Hurrikan, Monsun, Superzelle und Polartief zeigen, wie ein Wettersystem entsteht, lebt und sich auflöst. Hurrikan und Monsun haben zusätzlich eine Weltkarte, das Polartief eine Arktiskarte; beide laufen durchs Jahr.

- Hurrikan: Weltkarte der Wirbelsturmgebiete mit Meerestemperatur, typischen Zugbahnen, Namen und Jahreszeiten. Ein Hurrikan über zehn Tage, von der tropischen Welle über Kategorie 5 mit Auge, Hot Towers und Augenwand-Ersatz bis zum Landfall mit Sturmflut. Schnitt durchs Auge, Windradien und gefährlicher Halbkreis, Meerestemperatur mit kalter Spur und die Gefahren fürs Fliegen im Schnitt
- Monsun & ITCZ: Weltkarte mit ITCZ, Passaten und den Monsunen der Welt durch das Jahr, mit Harmattan, Meiyu und Baiu, dem Monsun in Nordaustralien und in Nordamerika, dazu AF447 an der ITCZ. Der Monsun in Südasien vom 1. April bis 31. Dezember nach den Normaldaten des indischen Wetterdienstes, mit Hitzetief, Somali-Jet, Tropischem Ostjet, Onset in Kerala, Vorstoss, Monsuntief, Pause, Rückzug, Nordostmonsun und Winternebel. Schnitte über die Westghats und quer durch Indien
- Superzelle: zweieinhalb Stunden von Cumulus und Zellteilung über Mesozyklone, Wandwolke und Hakenecho bis zum Tornado mit Seilstadium, zweiter Mesozyklone und verwaistem Amboss. Radarbild, Schnitt durch den Aufwind und der Weg eines Hagelkorns. Dazu ein Microburst im Anflug: drei gleiche Flugzeuge fliegen hinein, eines ohne Reaktion, eines mit Durchstart bei der Windscherwarnung und eines mit frühem Durchstart bei der Vorwarnung des Wetterradars. Die Zeitleiste zeigt Fahrt, Höhe, Sinkrate, Gegen- oder Rückenwind und Abwind des Flugzeugs, das bei der Warnung durchstartet
- Polartief: 36 Stunden über der Barentssee, vom Kaltluftausbruch mit Seerauch, Wolkenstrassen und offenen Zellen über Komma-Wolke und Auge bis zum Landfall in Troms. METAR von sieben Flugplätzen in Nordnorwegen, aus dem Modell berechnet. Arktiskarte in polarstereografischer Projektion mit Meereis und mittlerer Eiskante (NOAA/NSIDC, 1991–2020), Meerestemperatur, Kaltluftausbrüchen, Meeresströmungen und den Gebieten der Polartiefe im Nordatlantik und Nordpazifik mit ihrer Saison nach der Klimatologie von Stoll et al. (2022); dazu typische Zugbahnen und Flugplätze rund um die Arktis

## Öffnen

Am einfachsten über GitHub Pages (Links oben). Lokal genügt es, `<app>/index.html` im Browser zu öffnen. Die Seiten laden three.js (r147) und die Schriften aus dem Netz, brauchen also eine Internetverbindung, aber keinen eigenen Server.

## Bauen

Der Wetterkern liegt in `gemeinsam/wetter/`: `page.html` (Seite, Layout und Stil), `boot.js` (Sprachwahl und englische Texte der Seite), `js/` mit dem Code in Teilen (Grundlagen, Renderer und Kamera, Volumenwolken, Szenen mit Zeitleiste, Bedienung) und `extra/` mit Bausteinen, die nur einige Apps brauchen (Lokalwinde, Weltkarte). Jede App hat in `<app>/src/` ihre `app.json` (Titel, Untertitel, Quellen, Link-Kachel), die Legende und in `js/` ihre Themen, Lektionen und Szenen. Die englischen Texte der Themen und Lektionen stehen in eigenen Dateien neben den deutschen.

```sh
node gemeinsam/wetter/build.js            # alle Wetter-Apps
node gemeinsam/wetter/build.js foehn bise # nur diese
```

fügt alles zu `<app>/index.html` zusammen. Mit `DEBUG=1` entsteht stattdessen `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository. Mit `OUT=<Ordner>` landen die Seiten in einem anderen Ordner. Eine neue App braucht ausser ihrem Ordner einen Eintrag in der Reihenfolge oben in `build.js`; danach alle Apps neu bauen, damit die Links stimmen.

Die Daten erzeugen vier Skripte in `gemeinsam/wetter/daten/`:

- `node gemeinsam/wetter/daten/gelaende.js [app …]`: Gelände der Lokalwinde aus den AWS Terrain Tiles (aus SRTM, GMTED und ETOPO) und Seen aus Natural Earth, nach `<app>/src/js/54-gelaende.js`
- `node gemeinsam/wetter/daten/kueste.js [app …]`: Küsten der Monsun- und der Polartief-Szene aus den Landflächen des Navigationsglobus (Natural Earth), nach `<app>/src/js/54-kueste.js`
- `python3 gemeinsam/wetter/daten/welt.py`: Weltkarte mit Meerestemperatur (NOAA OISST v2.1, 1991–2018), Niederschlag (GPCP v2.3, 1991–2020), Relief und Küsten, nach `gemeinsam/wetter/extra/57-weltdaten.js`; braucht numpy und h5py
- `python3 gemeinsam/wetter/daten/arktis.py`: Arktiskarte mit Meereis (NOAA/NSIDC Climate Data Record G02202 v4, 1991–2020), Meerestemperatur, Relief und Küsten in polarstereografischer Projektion, nach `polartief/src/js/57-arktisdaten.js`; nutzt die Hilfen und die Meerestemperatur von `welt.py` und braucht numpy und h5py

## Hinweis

Schematische Lernmodelle, nicht für Flugvorbereitung oder Flugwetterberatung. Die Wetterlagen sind erfunden oder idealisiert, Abstände und Höhen vereinfacht und die Höhe ist stark überhöht dargestellt. Werte und Faustregeln folgen der ICAO-Standardatmosphäre (Doc 7488), den Lernzielen der EASA für das Fach 050 und den Angaben der FAA (AC 00-24C zu Gewittern, AC 00-30C zur CAT, AC 00-54 zur Windscherung). Die Lokalwinde stützen sich auf MeteoSchweiz, Météo-France, EUMETrain und SKYbrary, der Hurrikan auf die Saffir-Simpson-Skala und die Klimatologie des NHC und der NOAA, der Monsun auf die Normaldaten des India Meteorological Department, die Superzelle auf das Modell von Lemon und Doswell, der Microburst auf Oseguera und Bowles (NASA TM-100632), das Polartief auf die European Polar Low Working Group, EUMETrain und die Klimatologie von Stoll et al. (2022), die Arktiskarte auf den Meereis-Datensatz von NOAA und NSIDC. Die Quellen jeder App stehen in ihrem Reiter «Info». Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
