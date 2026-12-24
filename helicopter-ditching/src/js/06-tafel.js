// Kenterwahrscheinlichkeit in 5 Minuten nach Wellenhöhe Hs (m), gerechnet mit src/tafel.js (240 Versuche je Punkt): Schwimmer ganz oder eine Kammer geplatzt, Winkel zu den Wellen in Grad.
const PCT = {"all90":[[0,0],[2,0],[3,0],[4,0],[5,0.013],[6,0.05],[7,0.075],[8,0.188],[9,0.35]],"fail90":[[0,0],[2,0],[3,0],[4,0],[5,0.054],[6,0.292],[7,0.608],[8,0.892],[9,0.988]],"all45":[[0,0],[2,0],[3,0],[4,0],[5,0],[6,0.029],[7,0.054],[8,0.1],[9,0.188]],"all20":[[0,0],[2,0],[3,0],[4,0],[5,0],[6,0.004],[7,0.021],[8,0.033],[9,0.067]]};
if (typeof module !== 'undefined') module.exports = { PCT };
