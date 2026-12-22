// Zweites Flugzeug für den Vergleich: dieselbe A321neo mit eingefahrenem Fahrwerk und Klappen, zusammengebacken (JET.down steht auf dem Vorfeld).
try { if (A321) { setCfg(0, 0, 0); JET.up = bakeStatic(A321.ROOT); setCfg(1, 3, 0); JET.down = JET.down.clone(); } } catch (e) { console.warn('bake up', e); }
