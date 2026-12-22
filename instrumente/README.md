# Fluginstrumente: Pitot-statisch, Kreisel, Kompass

`instrumente/` (Seitentitel «Flight Instruments: Pitot-Static, Gyros & Compass», auf Englisch) zeigt die Grundinstrumente für das Fach 022 Instrumentation, für ATPL und PPL. Eine Seite mit drei Teilen, je ein Reiter (Dejan, 13.12.2026).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/instrumente](https://djsunji.github.io/3dshizzl/instrumente/)

- Reiter Pitot-static: Rumpfspitze mit Pitotrohr, Wasserloch und statischer Öffnung; offene Leitungen (orange Staudruck, blau statisch) führen zu Fahrtmesser, Höhenmesser und Variometer, die vergrössert über dem Rumpf stehen. Die Dosen bewegen sich mit, Punkte in den Leitungen zeigen, wohin die Luft fliesst. Flug: Reiseflug, Steigflug, beschleunigen, Sinkflug, verzögern. Fehler ab 10 s: Pitotrohr vereist mit offenem oder verstopftem Wasserloch, statische Öffnung verstopft, alternative statische Quelle in der Kabine. Oben rechts wahre und angezeigte Werte, im Panel die Verläufe und die Ereignisse
- Reiter Gyros: Kreisel in zwei Rahmen auf einem Ständer (Starrheit, mit und ohne drehenden Läufer; Präzession: Kraft oben, Wirkung 90° weiter), Lagekreisel (Achse senkrecht) und Kurskreisel (Achse waagrecht) in einem Flugzeug, Wendezeiger (ein Rahmen, Federn, Rate eins und zwei) und das scheinbare Wandern mit der Erddrehung auf der Erdkugel (15° × sin Breite je Stunde, Breite einstellbar). Das Zifferblatt des Instruments steht oben rechts und im Panel
- Reiter Compass: Kompass mit Rose und Magneten, die wie ein Pendel in Flüssigkeit hängen; Erdfeld mit H und Z, freie Nadel mit der Inklination, kleine Erdkugel mit Feldlinien. Kurven durch Nord und Süd (UNOS), Beschleunigen und Verzögern auf Ost, West und Nord (ANDS), Nord- oder Südhalbkugel, magnetische Breite einstellbar; Verlauf von Kurs und Anzeige
- 17 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `instrumente/src/`: `page.html`, `base.css` und `js/` (`10-basis.js` Rechnungen: Normatmosphäre, Leitungen und Variometer, Kreisel, Kompass; `20-szene.js` Bild und Beschriftungen; `30-pitot.js`, `40-kreisel.js`, `50-kompass.js` die drei Teile; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Anzeigen, Bedienung).

```sh
node instrumente/src/build.js
```

Die Erdkugel lädt `navigationsglobus/earth.webp`, darum lokal mit einem kleinen Webserver öffnen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Drücke nach der Normatmosphäre (ISA), Variometer mit etwa 5 s Verzögerung, Kabinendruck etwa 1,6 hPa unter dem statischen Druck (typischer Wert). Scheinbares Wandern 15° × sin(Breite) je Stunde, im Norden liest der Kurskreisel mit der Zeit weniger (wie im Lehrbuch). Kompassfehler aus einem einfachen Pendelmodell (Fehler ∝ tan(Inklination) × Ostkomponente der Beschleunigung), Grösse typisch, Richtung stimmt immer. Inklination aus dem Dipolfeld (tan I = 2 tan magnetische Breite). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
