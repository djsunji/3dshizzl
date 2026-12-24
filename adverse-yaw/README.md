# Negatives Wendemoment und Rollsteuerung (Adverse Yaw & Roll Control)

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/adverse-yaw](https://djsunji.github.io/3dshizzl/adverse-yaw/)

`adverse-yaw/index.html`, Fach 081. Du rollst nach rechts, und die Nase geht zuerst nach links. 22 Lektionen in fünf Gruppen (How an aircraft rolls, Adverse yaw, What helps, Close to the stall, Airliners), dazu drei freie Reiter: **Roll lab** (Flugzeug, Fahrt, Steuer und Seitenruder von Hand, Bauart der Querruder, Rollsteuerung der 777-9), **Compare** (dieselbe Rolle viermal als Kurven und Tabelle) und **Fly** (selbst von 30° links nach 30° rechts wechseln, mit Finger, Maus oder Tasten).

- **Orte:** ASK 21, Cessna 172 und Boeing 777-9 am Himmel, mit Flugbahn (weiss), Nase (pink) und dem Winkel dazwischen, und zwei Flügelschnitte in der Halle mit Strömung, Auftrieb und Widerstand. Die ASK 21 hat eine Pilotensicht mit Haubenfaden.
- **Rechnung** (`src/js/05-rechnen.js`, ohne Browser prüfbar): Traglinie mit 48 Streifen. Daraus folgen Auftrieb, induzierter Widerstand, die Neigung des Auftriebs beim Rollen, Rolldämpfung und örtlicher Strömungsabriss. Rollen, Gieren und Schieben werden mit Flosse, Seitenruder und V-Form über die Zeit gerechnet.
- **Zwei Ursachen:** Das gesenkte Querruder kostet induzierten Widerstand (wirkt sofort), und die Flügel treffen beim Rollen auf Luft von oben und von unten, der Auftrieb kippt nach hinten und nach vorn. Bei langen Flügeln ist der zweite Teil während der Rolle der grössere.
- **Gezeichnet:** Der Winkel zwischen Nase und Flugbahn hat die echte Grösse. Die Neigung der Auftriebspfeile ist am Flugzeug vierfach, in der Halle 2,5-fach.
- **Aus dem Repo:** Boeing 777-9 und Cessna 172, die ASK 21 aus `segelflug/`, Bühne, Himmel und Halle aus `steuerung/`, Volumenwolken und gläserne Piloten aus `gemeinsam/`.
- **Abgrenzung:** Rudermomente, Ausgleich und Flattern stehen in `steuerung/`, Kurven, Slip und Skid in `kurvenflug/`, die Verdrehung des Flügels und die Querruderumkehr in `aileron-reversal/`, das Trudeln in `spin-recovery/`.
- **Lehrwerte, keine Herstellerdaten:** Trägheitsmomente, Wirkung der Ruder, Querruderausschläge der ASK 21 (24° hoch, 11° runter) und der 777-9, Sperre der äusseren Querruder über 240 kt, Spoilerwiderstand. Gleiche Ausschläge und Frise-Querruder werden an diesen Flugzeugen nur zum Vergleich gezeigt.

Bauen: `node adverse-yaw/src/build.js`, prüfen: `node adverse-yaw/src/pruefen.js` (346 Prüfungen). Nach Änderungen an `b777-9/`, `cessna-172/`, `propeller/src/c172-auszug.js`, `steuerung/src/js/20-szene.js` und `25-welt.js`, `vorflug/src/js/30-flieger.js` oder an `gemeinsam/` neu bauen. Für Tests steht `window.ADY` bereit: `ADY.stop = true` hält die Bildschleife an, `ADY.frame(jetzt, dt)` zeichnet ein Bild, `ADY.openLesson(k, schritt)` öffnet eine Lektion, `ADY.act('kt:45')` drückt einen Knopf.
