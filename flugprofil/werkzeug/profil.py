"""Flugprofil Zürich -> Lissabon (seit 14.12.2026 Airbus A321neo, vorher Embraer E195-E2; typische gerundete Werte, keine Flughandbuch-Daten).
Dejan 12.12.2026: «nimm aber das 3d model vom embraer» -> Flugzeug und Werte E195-E2 statt A320.
Embraer-Angaben (E195-E2 Spec): MTOW 62 500 kg, MLW 54 000 kg, max. Nutzlast 16 150 kg, Treibstoff 13 690 kg, M0.82 max., FL410.
Leermasse (OEW) 35 700 kg nach Embraer-Broschüre (Wikipedia-Tabelle).
Schreibt ../fp-data.js mit Gelände (Int16, 2 km), Profilpunkten und Orten."""
import os, json, math, base64, numpy as np
NM = 1.852
from scipy.ndimage import gaussian_filter
HERE = os.path.dirname(os.path.abspath(__file__))
S = np.load(HERE + '/out/strip.npy'); meta = json.load(open(HERE + '/out/strip.json'))
H = gaussian_filter(S, 1.6)[::4, ::4]  # 0.5 km -> 2 km, vorher geglättet
L_km = meta['length_km']; L_nm = L_km / NM

# ---- ISA ----
def isa_T(ft):  # Kelvin
    return 288.15 - 0.0019812 * ft if ft < 36089 else 216.65
def isa_p(ft):  # Druckverhältnis delta
    if ft < 36089: return (isa_T(ft) / 288.15) ** 5.25588
    return 0.22336 * math.exp(-(ft - 36089) / 20806)
def a_kt(ft): return 38.967854 * math.sqrt(isa_T(ft))
def mach_from_cas(cas, ft):
    a0 = 661.4786; qc = (1 + 0.2 * (cas / a0) ** 2) ** 3.5 - 1
    return math.sqrt(5 * ((qc / isa_p(ft) + 1) ** (2 / 7) - 1))
def cas_from_mach(m, ft):
    a0 = 661.4786; qc = isa_p(ft) * ((1 + 0.2 * m * m) ** 3.5 - 1)
    return a0 * math.sqrt(5 * ((qc + 1) ** (2 / 7) - 1))
# Steigflug 250 kt bis FL100, dann CLB_CAS, oben CLB_M; Reiseflug CRZ_M; Sinkflug DES_M, DES_CAS, 250 kt
CLB_CAS, CLB_M, CRZ_M, DES_M, DES_CAS = 290, 0.76, 0.78, 0.78, 290
# Crossover im Steigflug CLB_CAS / CLB_M
lo, hi = 20000, 40000
for _ in range(60):
    mid = (lo + hi) / 2
    if mach_from_cas(CLB_CAS, mid) < CLB_M: lo = mid
    else: hi = mid
XOVER = round((lo + hi) / 2)
# Crossover im Sinkflug DES_CAS / DES_M
lo, hi = 20000, 40000
for _ in range(60):
    mid = (lo + hi) / 2
    if mach_from_cas(DES_CAS, mid) < DES_M: lo = mid
    else: hi = mid
XOVER_D = round((lo + hi) / 2)

ELEV_DEP, ELEV_ARR = 1416, 355
CRZ1, CRZ2 = 36000, 38000
WIND = -25  # Gegenwind (kt) im Reiseflug, westwärts
# Schlüsselstellen in NM ab Startlauf (entlang Grosskreis)
TOC = 120; STEP0 = 470; STEP1 = 484; TOD = round(L_nm - 3 * CRZ2 / 1000 - 10)  # 3:1 + 10 NM Verzögern
FL100_CLB = 18; FL100_DES = round(L_nm - 35); GS_INT = round(L_nm - 10)

def alt_at(d):
    if d <= 0: return ELEV_DEP
    if d <= 3: return ELEV_DEP + (2900 - ELEV_DEP) * d / 3
    if d <= FL100_CLB: return 2900 + (10000 - 2900) * (d - 3) / (FL100_CLB - 3)
    if d <= FL100_CLB + 5: return 10000 + 1000 * (d - FL100_CLB) / 5     # Beschleunigen auf 300 kt, flacher
    if d <= TOC:
        t = (d - FL100_CLB - 5) / (TOC - FL100_CLB - 5)
        return 11000 + (CRZ1 - 11000) * (1 - (1 - t) ** 1.6)           # Steigrate nimmt mit der Höhe ab
    if d <= STEP0: return CRZ1
    if d <= STEP1: return CRZ1 + (CRZ2 - CRZ1) * (d - STEP0) / (STEP1 - STEP0)
    if d <= TOD: return CRZ2
    if d <= FL100_DES: return CRZ2 + (10000 - CRZ2) * (d - TOD) / (FL100_DES - TOD)
    if d <= GS_INT: return 10000 + (3000 + ELEV_ARR - 10000) * (d - FL100_DES) / (GS_INT - FL100_DES)
    return ELEV_ARR + (3000) * (L_nm - d) / 10

def phase_at(d):
    if d < 3: return 'to'
    if d <= TOC: return 'clb'
    if d < TOD: return 'crz'
    if d < GS_INT: return 'des'
    return 'app'

def speeds(d, ft, ph):
    if ph == 'to': cas = 150 + 30 * d / 3
    elif ph == 'clb':
        if ft < 10000: cas = 250
        elif ft < XOVER: cas = min(CLB_CAS, 250 + (CLB_CAS - 250) * (d - FL100_CLB) / 5)
        else: cas = cas_from_mach(CLB_M, ft)
    elif ph == 'crz': cas = cas_from_mach(CRZ_M, ft)
    elif ph == 'des':
        if ft > XOVER_D: cas = cas_from_mach(DES_M, ft)
        elif ft > 10000: cas = DES_CAS if ft > 11000 else 250 + (DES_CAS - 250) * (ft - 10000) / 1000
        else: cas = 250 - 70 * (FL100_DES - d) / max(1, FL100_DES - GS_INT) if d > FL100_DES else 250
        if d > FL100_DES: cas = 250 - 70 * (d - FL100_DES) / (GS_INT - FL100_DES)
    else: cas = 140
    m = mach_from_cas(cas, ft); tas = m * a_kt(ft)
    return cas, m, tas

# Treibstoff (kg): typische Werte A321neo (Reiseflug etwa 2365 kg/h bei rund 74 t, zwei LEAP-1A); gleiche Werte in a321-werte.js
FF = {'to': 7200, 'clb': 4600, 'crz': 2365, 'des': 600, 'app': 1300}  # kg/h (Mittelwerte)
TAXI, ALTN, FRES = 200, 1500, 1100
# Leermasse 50,1 t + 180 Fluggäste mit Gepäck (je etwa 97 kg) + 0,4 t Fracht
ZFM = 68000
pts = []; t = 0.0; fuel_used = 0.0
step = 2.0
d = 0.0
prev = None
while d <= L_nm + 1e-6:
    ft = alt_at(d); ph = phase_at(d); cas, m, tas = speeds(d, ft, ph)
    wind = WIND if ph in ('crz',) or (ph in ('clb', 'des') and ft > 20000) else WIND * max(0, ft - 3000) / 17000
    gs = max(120, tas + wind)
    if prev is not None:
        dt = step / gs  # h
        t += dt; fuel_used += FF[ph] * (1 - 0.06 * (fuel_used / 8500)) * dt
    pts.append(dict(d=round(d, 1), ft=round(ft), ph=ph, cas=round(cas), m=round(m, 3), tas=round(tas), gs=round(gs), t=round(t * 60, 1), fu=round(fuel_used)))
    prev = d; d += step
TRIP = round(fuel_used / 10) * 10
CONT = round(TRIP * 0.05 / 10) * 10  # 5 % der Trip-Menge
BLOCK = TAXI + TRIP + CONT + ALTN + FRES
TOF = BLOCK - TAXI
TOM = ZFM + TOF
for p in pts:
    p['fob'] = round(TOF - p['fu']); p['mass'] = round(TOM - p['fu'])
fp = dict(L_nm=round(L_nm, 1), TOC=TOC, STEP=[STEP0, STEP1], TOD=TOD, FL100=[FL100_CLB, FL100_DES], GS_INT=GS_INT,
          CRZ=[CRZ1, CRZ2], XOVER=XOVER, XOVER_D=XOVER_D, WIND=WIND, fuel=dict(taxi=TAXI, trip=TRIP, cont=CONT, altn=ALTN, fres=FRES, block=BLOCK, tof=TOF),
          ZFM=ZFM, TOM=TOM, LM=TOM - TRIP, time_min=round(t * 60), elev=[ELEV_DEP, ELEV_ARR], TA=[7000, 4000],
          AC='A321neo', SPD=dict(clb_cas=CLB_CAS, clb_m=CLB_M, crz_m=CRZ_M, des_m=DES_M, des_cas=DES_CAS),
          LIM=dict(mtom=97000, mlm=79200, oew=50100, pax=180))
print(json.dumps({k: v for k, v in fp.items()}, indent=0)[:900])
# Gelände als Int16 (m), along x across
h16 = np.clip(np.round(H), -32000, 32000).astype('<i2')
terrain = dict(nx=H.shape[0], nz=H.shape[1], cell_km=2.0, half_km=meta['half_km'], a0_km=-meta['before_km'], length_km=round(L_km, 2), b64=base64.b64encode(h16.tobytes()).decode())
places = {  # along km, cross km (+ = rechts = NNW)
 'Zurich': (5, -9), 'Basel': (59, 43), 'Bern': (100, -11), 'Lausanne': (178, -23), 'Geneva': (228, -36), 'Mont Blanc': (200, -99), 'Lyon': (340, -28), 'Clermont-Ferrand': (456, 44),
 'Toulouse': (694, -93), 'Bordeaux': (753, 111), 'Pau': (835, -40), 'Biarritz': (903, 31), 'Bilbao': (1007, 75), 'Burgos': (1118, 29), 'Valladolid': (1232, 18), 'Madrid': (1245, -143),
 'Salamanca': (1340, 5), 'Porto': (1519, 186), 'Coimbra': (1576, 85), 'Lisbon': (1728, -4)}
data = dict(terrain=terrain, profile=pts, fp=fp, places=places,
            airports=[dict(icao='LSZH', name='Zurich', at=0, xt=0), dict(icao='LPPT', name='Lisbon', at=round(L_km, 1), xt=0), dict(icao='LPPR', name='Porto', at=1519, xt=186, altn=True)])
open(HERE + '/../fp-data.js', 'w').write('window.FP=' + json.dumps(data, separators=(',', ':')) + ';')
print('points', len(pts), 'trip', TRIP, 'block', BLOCK, 'TOM', TOM, 'time', round(t * 60), 'min', 'xover', XOVER, XOVER_D)
