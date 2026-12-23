# Health & Toxic Hazards: Tauchen, Essen, Tropen, Giftstoffe

[`gesundheit/`](./): interaktives 3D-Lernmodell zu Gesundheit und giftigen Stoffen für ATPL 040. Oberfläche auf Englisch mit den EASA-Begriffen. Herz, Blut, Gehör und G-Kräfte sind in [`koerper/`](koerper/), Hypoxie in [`druckkabine/`](druckkabine/), Alkohol und Medikamente in [`muedigkeit/`](muedigkeit/), Rauch und Evakuierung in [`notfall/`](notfall/).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gesundheit](https://djsunji.github.io/3dshizzl/gesundheit/)

- Reiter Diving: ein Block Meer mit Taucher, Boot und Cessna 172. Tiefe, Tauchzeit, Wartezeit und Flughöhe sind einstellbar, derselbe Lauf ist im Blutgefäss und im durchsichtigen Piloten zu sehen (Bends, Creeps, Chokes, Staggers). Auch ohne Tauchen bis 43 000 ft, mit Sauerstoff vor dem Steigen. Dazu eine Flasche zum Gesetz von Henry
- Reiter Food: Staphylokokken auf dem Crew-Essen unter der Lupe, nach Temperatur und Zeit, mit hitzefestem Gift. Danach ein achtstündiger Flug im Cockpit der A321neo mit gleichem oder verschiedenem Essen und vier Erregern
- Reiter Tropics: Anopheles und Aedes nach Tageszeit, Malaria in den roten Blutkörperchen über drei Wochen, Weltkugel mit Malaria und Gelbfieber, Tabelle mit sieben Krankheiten
- Reiter Toxic: neun Stoffe an der durchsichtigen A321neo zum Antippen, vier Wege in den Körper, Quecksilber auf Aluminium bis zum Riss, Dämpfe im Cockpit mit und ohne Masken
- 25 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `gesundheit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Stickstoff, Keime, Mücken, Malaria, Quecksilber, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `42-tauchen.js`; `44-keime.js`; `46-flugzeug.js` Besatzung und Gefahrenstellen; `48-tropen.js`; `49-laender.js` Ländergrenzen, erzeugt mit `laender-bauen.js`; `50-globus.js`; `52-gift.js`; `60-lektionen.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node gesundheit/src/build.js
node gesundheit/src/pruefen.js
```

Die Menschen im Cockpit sind durchsichtig, mit Gehirn, Herz, Lunge und Adern. Sie kommen aus `gemeinsam/glasmensch.js`; nach Änderungen dort neu bauen.

`build.js` fügt alles zu `gesundheit/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, den Piloten und das Blutgefäss aus `koerper/`, die A321neo aus `a321neo/` und die Cessna 172 aus `cessna-172/`. Für automatische Prüfungen gibt es `window.HEALTH3D`: `hold(true)` hält die Schleife an, `step(dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, keine medizinische Beratung, **keine Tauchtabelle** und nicht für den Flugbetrieb. Nachgeschlagen: Wartezeiten nach dem Tauchen (EASA zu CAT.GEN.MPA.100, FAA AIM, Divers Alert Network), Dekompressionskrankheit (FAA-Broschüre), Beginn von Lebensmittelvergiftungen (CDC), Malaria, Gelbfieber, Dengue und Hepatitis A (WHO), Länder mit Malaria und Gelbfieber (WHO, Stand 2021), Ozon (CS-25.832), Lithiumbrand (FAA AC 120-80A), Quecksilber (ATSDR und US-Bericht ADA043160), Hydraulikflüssigkeit (Sicherheitsdatenblatt Skydrol PE-5). Lehrwerte sind: Menge und Ort der Blasen, Wachstum und Gift der Keime, Stechlust nach Uhrzeit, Fieberkurve, Zeiten bei Quecksilber und bei den Dämpfen im Cockpit. Aus Allgemeinwissen und nicht auf einer Quelle bestätigt: Cholera, Typhus, Hepatitis B, Tollwut, Mefloquin, Blausäure und Chlorwasserstoff aus brennendem Kunststoff, Regeln zum Crew-Essen im Betriebshandbuch. Der Stickstoff folgt sieben Gewebegruppen nach Bühlmann ZH-L16C. Ländergrenzen: Natural Earth.
