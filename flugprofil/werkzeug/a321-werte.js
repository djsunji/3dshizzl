/* Setzt in fp-data.js die Treibstoff- und Massenwerte des A321neo ein, ohne das Gelände neu zu erzeugen
   (profil.py braucht dafür die Höhendaten in out/, die nicht im Repo liegen). Gleiche Rechnung wie profil.py.
   Aufruf: node flugprofil/werkzeug/a321-werte.js   Typische gerundete Werte, keine Flughandbuch-Daten. */
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', 'fp-data.js');
global.window = {}; require(file); const F = window.FP, p = F.profile, fp = F.fp;
const FF = { to: 7200, clb: 4600, crz: 2365, des: 600, app: 1300 }; // kg/h (Mittelwerte, zwei LEAP-1A)
const TAXI = 200, ALTN = 1500, FRES = 1100;
const ZFM = 68000; // Leermasse 50,1 t + 180 Fluggäste mit Gepäck (je etwa 97 kg) + 0,4 t Fracht
let fu = 0; p[0].fu = 0;
for (let i = 1; i < p.length; i++) { fu += FF[p[i].ph] * (1 - 0.06 * (fu / 8500)) * (p[i].d - p[i - 1].d) / p[i].gs; p[i].fu = Math.round(fu); }
const TRIP = Math.round(fu / 10) * 10, CONT = Math.round(TRIP * 0.05 / 10) * 10, BLOCK = TAXI + TRIP + CONT + ALTN + FRES, TOF = BLOCK - TAXI, TOM = ZFM + TOF;
for (const q of p) { q.fob = Math.round(TOF - q.fu); q.mass = Math.round(TOM - q.fu); }
fp.fuel = { taxi: TAXI, trip: TRIP, cont: CONT, altn: ALTN, fres: FRES, block: BLOCK, tof: TOF };
fp.ZFM = ZFM; fp.TOM = TOM; fp.LM = TOM - TRIP; fp.AC = 'A321neo';
fp.LIM = { mtom: 97000, mlm: 79200, oew: 50100, pax: 180 };
fs.writeFileSync(file, 'window.FP=' + JSON.stringify(F) + ';');
console.log(JSON.stringify(fp.fuel), ZFM, TOM, fp.LM);
