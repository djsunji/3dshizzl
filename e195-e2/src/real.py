# Realism pass (22.12.2026), run by assemble.py as its last step on the finished page text `s`.
# The files real_*.js replace whole sections of the built page, so the base model (base_v2.html) stays as it was.
# Every marker must be found exactly once; otherwise the build stops.

def _one(mark):
    if s.count(mark) != 1:
        raise SystemExit('real.py: marker not unique (%d): %r' % (s.count(mark), mark[:80]))
    return s.index(mark)

def swap(a, b, new):
    """replace the text from marker a up to (not including) marker b"""
    global s
    i = _one(a); j = s.index(b, i + len(a))
    s = s[:i] + new + s[j:]

def before(mark, new):
    global s
    i = _one(mark)
    s = s[:i] + new + s[i:]

def rep1(old, new):
    global s
    _one(old)
    s = s.replace(old, new)

# materials and helpers (inside the regions that flugprofil/src/e195-auszug.js cuts out, so extracts get them too)
before('const skinMats=[', rd('real_mats.js') + '\n')
rep1('const skinMats=[M.paint,M.radome,M.fair,M.wing,M.le,M.tail,M.nac,M.lip,M.glass,M.win,M.stripe,M.hole];',
     'const skinMats=[M.paint,M.radome,M.fair,M.wing,M.le,M.tail,M.nac,M.lip,M.glass,M.win,M.stripe,M.hole,M.inl,M.duct,M.seal,M.trim];')
before('/* ================= PRINCIPLES OF FLIGHT (EASA ATPL 081) =================', rd('real_helpers.js') + '\n')

# wing: gull dihedral, thicker root, washout
rep1('const WY0=2.27,WDH=0.1007;\n', rd('real_wingdef.js') + '\n')
rep1("const WT=[[0,13.70,6.60,0.135],[1.5,14.35,5.95,0.13],[5.5,16.42,3.95,0.12],[16.3,21.62,1.30,0.105],[17.56,22.85,0.40,0.10]];\n", '')
rep1("const mkW=sd=>mkS(WT,(s,X,v)=>P(X,WY0+s*WDH+v,sd*s),{inc:s=>2.5-3.5*s/17.56});\n", '')
rep1('ym:WY0+FS*WDH,', 'ym:WY0+WDIH(FS),')

# sections of build()
swap('/* ---- wings ---- */', '/* ---- tail ---- */', rd('real_wing.js') + '\n')
swap('/* ---- engines (placeholder) ---- */', '/* ---- landing gear ---- */', rd('real_engine.js') + '\n')
swap('/* ---- landing gear ---- */', '/* ---- lights ---- */', rd('real_gear.js') + '\n')
before('/* livery «Horizont»: navy nacelles', rd('real_details.js') + '\n')

# the engine is no placeholder any more
rep1("n:'Engines (placeholder)'", "n:'Engines'")
rep1("L('PW1900G (placeholder)'", "L('PW1900G'")

# retracted main gear: the leg stays at wing height (it used to sink 0.3 m below the wing root)
rep1('m.pv.y-(1-g)*0.3,', 'm.pv.y-(1-g)*0.04,')
# texts
rep1("n:'Engine PW1900G (placeholder)'", "n:'Engine PW1900G'")
rep1("d:'Pratt & Whitney geared turbofan. The detailed model will follow; here only nacelle, fan and core as a placeholder.'",
     "d:'Pratt & Whitney geared turbofan in its nacelle: drooped intake with bare metal lip, fan with 18 wide-chord blades, exit guide vanes, core nozzle and plug. Inside, the engine is shown on its own page.'")
rep1("For now a placeholder in the model; the detailed model will follow.", "The model shows nacelle, fan, guide vanes, core nozzle, plug and pylon; the inside of the engine has its own page.")
rep1("The engine is a placeholder.", "Wing dihedral, nacelle width, flap track fairings, gear details and wheel-well doors are approximated from photos and the side view.")
# own camera view for the engine; its explanation card flies there (it used to show the wing from above)
rep1("['gear','Landing gear',()=>[P(14,1.3,-8.5),P(20,1.2,-1.5)]],", "['gear','Landing gear',()=>[P(14,1.3,-8.5),P(20,1.2,-1.5)]],['eng','Engine',()=>[P(8.6,2.9,-10.8),P(15.4,1.9,-5.0)]],")
_i = _one("eng:{t:'Engines PW1900G"); _j = s.index("v:'wing'", _i)
if _j - _i > 4000: raise SystemExit('real.py: view of the engine card not found')
s = s[:_j] + "v:'eng'" + s[_j + len("v:'wing'"):]

# cockpit lining: cut the window openings a little larger than the glass, so that the stepped edge
# of the grid lies behind the inner window surrounds (real_details.js) and never inside the glass
rep1("skip:(i,j)=>{const X=(xsK[i]+xsK[i+1])/2,t=(j+0.5)/NK*TAU;return inCk(X,t);}",
     "skip:(i,j)=>{const X=(xsK[i]+xsK[i+1])/2,t=(j+0.5)/NK*TAU,tr=t>Math.PI?TAU-t:t;for(const dX of [-0.03,0,0.03])for(const dt of [-0.03,0,0.03]){const H=fpt(X+dX,Math.max(tr+dt,0.001)).y;if(ckwin.some(w=>tr>=w.tmin&&ptIn(X+dX,H,w.hole)))return true;}return false;}")
