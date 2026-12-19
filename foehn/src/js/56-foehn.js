/* ---------- scene: south foehn over the central Alps, then north foehn behind the cold front ---------- */
/* 1 unit = 9.5 km, centre 8.55° E 46.57° N, real terrain (54-gelaende.js). 60 hours, from the first lenticulars to the end of the north foehn.
   Values after MeteoSwiss (foehn climatology of Altdorf 1864–2008: 483 foehn hours a year, most in spring, relative humidity mostly below 40 %,
   highest gust since 1967 157 km/h; foehn storm of 29 March 2024: Gütsch 190 km/h, Altdorf 130 km/h, Chur 104 km/h, up to 140 mm of rain in
   northern Ticino) and the rule of thumb for the pressure difference Lugano − Zürich: foehn from about 4 hPa, from about 8 hPa down to the
   Mittelland. The hours count from day 14, 18 UTC. */
{
Object.assign(LBL_EN,{'Alpenhauptkamm':'Main Alpine ridge','Föhnmauer':'Foehn wall','Föhnfenster':'Foehn gap','Stau und Dauerregen':'Upslope cloud and steady rain',
 'Lenticularis':'Lenticular clouds','Rotor':'Rotor','Rotorwolke':'Rotor cloud','Föhnsturm im Reusstal':'Foehn storm in the Reuss valley','Kaltluftsee':'Cold-air pool',
 'Föhn hebt ab':'Foehn lifts off','Kaltfront':'Cold front','Nordföhn':'North foehn','Nordstau mit Schnee':'Upslope cloud and snow in the north','Leewellen':'Lee waves',
 'Hochnebel':'Low stratus','Vereisung im Stau':'Icing in the upslope cloud','Schwere Turbulenz':'Severe turbulence','Windscherung':'Wind shear',
 'Vierwaldstättersee':'Lake Lucerne','Zürichsee':'Lake Zurich','Walensee':'Lake Walen','Lago Maggiore':'Lake Maggiore','Luganersee':'Lake Lugano','Comersee':'Lake Como',
 'Bodensee':'Lake Constance','Mittelland':'Swiss Plateau','Tessin':'Ticino','Reusstal':'Reuss valley','Haslital':'Hasli valley','Rheintal':'Rhine valley','Linthtal':'Linth valley',
 'Leventina':'Leventina','Engadin':'Engadine','Wallis':'Valais','Gotthard':'Gotthard','Säntis':'Säntis','Pilatus':'Pilatus','Tödi':'Tödi','Finsteraarhorn':'Finsteraarhorn',
 'Monte Rosa':'Monte Rosa','Piz Bernina':'Piz Bernina','Titlis':'Titlis','Zürich':'Zurich','Luzern':'Lucerne','Bern':'Bern','Altdorf':'Altdorf','Gütsch':'Gütsch',
 'Chur':'Chur','Glarus':'Glarus','Vaduz':'Vaduz','Bellinzona':'Bellinzona','Andermatt':'Andermatt','Föhndiagnose':'Foehn diagnosis'});
const geo=geoOf(DEM),M=demOf(DEM),gx=geo.x,gz=geo.z,KM=DEM.km,DEG=Math.PI/180,TAU=6.2832,LAM=18;
/* main Alpine ridge from west to east; the distance from it (km, positive to the north) on a coarse grid */
const DIV=[[6.2,45.86],[6.87,45.83],[7.17,45.87],[7.66,45.98],[7.87,45.94],[8.03,46.25],[8.39,46.48],[8.57,46.56],[8.80,46.56],[9.17,46.50],[9.33,46.51],[9.69,46.40],[10.02,46.41],[10.45,46.53],[10.9,46.62]].map(([lo,la])=>[gx(lo),gz(la)]);
const NG=[112,75],DNG=new Float32Array((NG[0]+1)*(NG[1]+1));
for(let k=0;k<=NG[1];k++)for(let i=0;i<=NG[0];i++){const x=-XW+2*XW*i/NG[0],z=-ZW+2*ZW*k/NG[1],q=pinfo(x,z,DIV);DNG[k*(NG[0]+1)+i]=q.d*q.side*KM;}
const dnAt=(x,z)=>{const fi=clamp((x+XW)/(2*XW)*NG[0],0,NG[0]-0.001),fk=clamp((z+ZW)/(2*ZW)*NG[1],0,NG[1]-0.001),i=Math.floor(fi),k=Math.floor(fk),o=k*(NG[0]+1)+i,u=fi-i,v=fk-k;
  return lerp(lerp(DNG[o],DNG[o+1],u),lerp(DNG[o+NG[0]+1],DNG[o+NG[0]+2],u),v);};
/* the mountains smoothed (±10 km) for the flow over them, and over ±25 km to find the valleys */
const Es=M.sm(5),Eb=M.sm(9),vly=(x,z)=>smooth(0.25,0.9,Eb(x,z)-M.gAt(x,z));
/* ---- the course of the event (hours) ---- */
const K_SF=[[0,0.3],[8,0.62],[14,0.92],[20,1],[26,0.86],[31,0.35],[35,0]],K_NF=[[34,0],[38,0.6],[42,1],[48,0.82],[54,0.4],[60,0.12]],
  K_BRK=[[0,12],[6,28],[10,62],[16,105],[20,125],[25,110],[29,55],[33,0]],K_BRN=[[35,0],[39,45],[42,75],[48,70],[54,40],[60,12]],
  K_U=[[0,14],[10,22],[20,30],[28,24],[34,12],[40,20],[48,15],[60,8]],K_DIR=[[0,205],[20,200],[27,212],[32,265],[37,330],[42,350],[60,345]],
  K_DP=[[0,3],[10,6],[20,10],[26,8],[31,2],[36,-3],[40,-6],[48,-5],[54,-3],[60,-1]],K_PM=[[0,1013.5],[10,1010],[20,1005],[28,1003],[34,1005],[40,1009],[50,1012],[60,1013.5]],
  K_ST=[[0,0.15],[6,0.45],[12,0.8],[20,1],[28,0.9],[33,0.4],[37,0]],K_NST=[[33,0],[37,0.6],[42,1],[48,0.75],[54,0.35],[60,0.1]],
  K_LW=[[0,0.6],[8,0.8],[18,1],[26,0.8],[32,0.2],[36,0],[40,0.6],[46,0.75],[54,0.3],[60,0.1]],K_FZ=[[0,2.6],[20,2.9],[30,2.4],[36,1.6],[44,1.2],[60,1.3]],
  K_SN=[[0,1.85],[30,1.9],[36,1.5],[42,1.05],[60,1.0]],K_CI=[[0,0.25],[10,0.6],[20,0.8],[28,0.95],[34,0.3],[40,0]],K_FOG=[[0,1],[6,0.75],[10,0.2],[14,0]],
  K_FR=[[25,-22],[38,22]];
/* the cold front: a line from south-south-west to north-north-east that moves east-south-east; q < 0 behind it */
const FRN=[0.94,0.34],frQ=(x,z)=>x*FRN[0]+z*FRN[1]-S.xf;
/* ---- state at one moment ---- */
const S={t:-1};
const pstate=t=>{const s=S;s.t=t;s.sf=kf(K_SF,t);s.nf=kf(K_NF,t);s.brk=kf(K_BRK,t);s.brn=kf(K_BRN,t);s.U=kf(K_U,t);s.dir=kf(K_DIR,t);s.dp=kf(K_DP,t);s.pm=kf(K_PM,t);
  s.stau=kf(K_ST,t);s.nst=kf(K_NST,t);s.lw=kf(K_LW,t);s.fzl=kf(K_FZ,t);s.sn=kf(K_SN,t);s.ci=kf(K_CI,t);s.fog=kf(K_FOG,t);s.xf=t<25||t>38?(t<25?-60:60):kl(K_FR,t);s.fr=t>24&&t<39;
  const a=(s.dir+180)*DEG;s.fx=Math.sin(a);s.fz=-Math.cos(a);s.sg=s.nf>s.sf?-1:1;s.amp=Math.max(s.sf,s.nf);return s;};
/* surface pressure (QNH, hPa): high on the windward side, the foehn trough on the lee side, a gradient towards the low in the north-west */
const pres=(x,z)=>{const s=S,dN=dnAt(x,z);return s.pm-0.5*s.dp*Math.tanh(dN/38)+0.08*(s.sf>0.2?1:0.3)*(x*0.5+z*-0.2)*s.sf;};
/* ---- wind ---- */
const gr=[0,0];
/* channelling: the part of the wind across a valley is turned along it, the speed stays */
const chan=(x,z,u,v,o)=>{M.grad(3,x,z,gr);const gl=Math.hypot(gr[0],gr[1]),s0=Math.hypot(u,v);if(gl<1e-4||s0<1e-3){o[0]=u;o[1]=v;return o;}
  const nx=gr[0]/gl,nz=gr[1]/gl,k=smooth(0.02,0.12,gl)*(0.35+0.65*vly(x,z)),dn=u*nx+v*nz;let a=u-k*dn*nx,b=v-k*dn*nz;const s1=Math.hypot(a,b);
  if(s1>1e-3){a*=s0/s1;b*=s0/s1;}o[0]=a;o[1]=b;return o;};
/* the foehn reaches the ground from the ridge down to dd km on the lee side, ahead of the cold front */
const frCut=(x,z)=>S.fr?smooth(-0.6,1.2,frQ(x,z)):1;
/* wind near the ground (m/s): o[0] to the east, o[1] to the south */
const vSurf=(x,z,o)=>{const s=S,dN=dnAt(x,z),g=M.gAt(x,z),va=vly(x,z);let u=0,v=0;
  if(s.sf>0.02){const fc=frCut(x,z);
    if(dN>-5){const r=smooth(-5,4,dN)*(1-smooth(s.brk-14,s.brk+14,dN))*fc,sp=s.U*0.72*s.sf*r*(0.45+0.55*va)*(1+0.35*smooth(0.8,1.8,g));u+=s.fx*sp;v+=s.fz*sp;}
    if(dN<5){const sp=(2+4*s.stau)*smooth(-130,-15,dN)*(1-smooth(-2,6,dN))*fc;u+=s.fx*sp;v+=s.fz*sp;}}
  if(s.nf>0.02){const dS=-dN;
    if(dS>-5){const r=smooth(-5,4,dS)*(1-smooth(s.brn-12,s.brn+12,dS)),sp=s.U*0.85*s.nf*r*(0.45+0.55*va)*(1+0.35*smooth(0.8,1.8,g));u+=s.fx*sp;v+=s.fz*sp;}
    if(dS<5){const sp=(2+4*s.nst)*smooth(-110,-12,dS)*(1-smooth(-2,6,dS));u+=s.fx*sp;v+=s.fz*sp;}}
  /* behind the cold front: west to north-west wind */
  if(s.fr){const q=frQ(x,z);if(q<0.5){const k=smooth(0.5,-1.5,q)*(dN>-10?1:0.3),a=(300+180)*DEG;u+=Math.sin(a)*9*k;v+=-Math.cos(a)*9*k;}}
  /* light drift elsewhere */
  u+=s.fx*1.2;v+=s.fz*1.2;
  return chan(x,z,u,v,o);};
/* height of a line of the flow (isentrope) that starts upstream at lv km: lifted over the mountains, plunging to the valley floors where the
   foehn reaches the ground, then lee waves; the foehn lifts off over the cold-air pool beyond the reach */
const yIs=(x,z,lv)=>{const s=S,g=M.gAt(x,z),dd=s.sg*dnAt(x,z),A=s.amp,E=Es(x,z);
  let y=lv+E*clamp(1.2-lv/4.2,0.12,1);
  const reach=s.sg>0?s.brk:s.brn,F=A*smooth(-3,5,dd)*(1-smooth(reach-10,reach+10,dd))*(1-smooth(2.1,3.7,lv))*(s.sg>0?frCut(x,z):1);
  if(F>0.001)y=lerp(y,g+0.12+0.42*Math.max(0,lv-0.8),F);
  if(dd>4){const w=A*s.lw*0.6*Math.exp(-(((lv-4.4)/2.4)**2))*smooth(4,10,dd)*Math.exp(-(dd-4)/95);y+=w*Math.sin(TAU*(dd-6)/LAM-0.6);}
  /* blocked air on the windward side stays in the valleys */
  return Math.max(y,g+0.07+0.03*lv);};
/* wind along a line of the flow at level lv: stronger with height, channelled near the ground */
const vLev=(x,z,lv,y,o)=>{const s=S,g=M.gAt(x,z),near=1-smooth(0.25,0.9,y-g),sp=s.U*(0.55+0.45*smooth(0.8,4.5,lv)+0.25*smooth(5,8,lv));
  if(near>0.05){vSurf(x,z,o);const a=s.fx*sp,b=s.fz*sp;o[0]=lerp(a,o[0],near);o[1]=lerp(b,o[1],near);return o;}
  o[0]=s.fx*sp;o[1]=s.fz*sp;return o;};
const LVS=[0.9,1.6,2.3,3.0,3.8,4.6,5.5,6.5,7.6,8.8];

/* ---- stations: METAR airports and automatic stations of MeteoSwiss ---- */
/* [code, name, lon, lat, m]; then per station the wind [t, from, kt, gust], temperature, dew point, visibility (m), weather and clouds at the hours of TT */
const TT=[0,10,20,30,40,50,60];
const STN=[['LSZH','Zürich',8.5492,47.4647,432],['LSME','Emmen',8.3052,47.0924,426],['LSZC','Buochs',8.3969,46.9744,450],['LSMM','Meiringen',8.11,46.7433,576],
  ['LSZR','Altenrhein',9.5607,47.485,398],['LSZS','Samedan',9.8841,46.5341,1707],['LSZL','Locarno',8.7786,46.1608,198],['LSZA','Lugano',8.9106,46.004,279],
  ['','Altdorf',8.6211,46.887,438],['','Gütsch',8.6164,46.6522,2283],['','Chur',9.5302,46.8703,556],['','Glarus',9.0669,47.0346,517],['','Vaduz',9.5172,47.1281,457]];
const SW={
 LSZH:{w:[[230,2,0],[230,8,0],[190,18,34],[260,15,28],[320,10,0],[360,6,0],[40,4,0]],T:[9,14,18,11,6,5,4],D:[5,4,3,8,4,2,1],V:[9999,9999,9999,6000,9999,9999,9999],
  X:['','','','-RA','-SHRA','',''],C:[[['FEW',12000],['SCT',25000]],[['SCT',15000],['BKN',25000]],[['FEW',12000],['SCT',20000]],[['BKN',3500],['OVC',7000]],[['SCT',2500],['BKN',4000]],[['FEW',3000],['SCT',6000]],[['FEW',4000]]]},
 LSME:{w:[[0,2,0],[40,5,0],[190,14,30],[270,12,25],[320,8,0],[340,5,0],[0,2,0]],T:[8,12,17,10,6,5,4],D:[6,5,3,8,4,2,1],V:[4000,9999,9999,7000,9999,9999,9999],
  X:['BR','','','-RA','-SHRA','',''],C:[[['BKN',800]],[['SCT',14000]],[['FEW',12000],['SCT',20000]],[['BKN',3000],['OVC',6000]],[['SCT',2500],['BKN',4000]],[['FEW',3500]],[]]},
 LSZC:{w:[[0,2,0],[170,15,28],[170,22,42],[260,12,24],[320,8,0],[340,5,0],[0,2,0]],T:[9,15,18,10,6,5,4],D:[6,3,2,8,4,2,1],V:[6000,9999,9999,7000,9999,9999,9999],
  X:['','','','-RA','-SHRA','',''],C:[[['SCT',1000],['SCT',12000]],[['FEW',13000]],[['FEW',11000],['SCT',18000]],[['BKN',3000],['OVC',6000]],[['SCT',2500],['BKN',4000]],[['FEW',3500]],[]]},
 LSMM:{w:[[90,3,0],[120,18,35],[130,26,52],[250,10,22],[300,8,0],[300,5,0],[0,2,0]],T:[8,15,19,9,5,4,3],D:[4,2,1,7,3,1,0],V:[9999,9999,9999,6000,5000,9999,9999],
  X:['','','','-RA','-SHSN','',''],C:[[['FEW',12000]],[['FEW',13000]],[['FEW',10000],['SCT',17000]],[['BKN',3000],['OVC',6000]],[['BKN',2500],['OVC',4500]],[['SCT',4000]],[]]},
 LSZR:{w:[[0,2,0],[180,10,0],[180,25,48],[250,15,30],[300,10,0],[330,6,0],[30,4,0]],T:[9,15,20,11,6,5,4],D:[6,5,3,8,4,2,1],V:[9999,9999,9999,6000,9999,9999,9999],
  X:['','','','-RA','-SHRA','',''],C:[[['FEW',12000],['SCT',25000]],[['SCT',14000]],[['FEW',11000],['SCT',19000]],[['BKN',3000],['OVC',7000]],[['SCT',2500],['BKN',4000]],[['FEW',3500]],[['FEW',4000]]]},
 LSZS:{w:[[240,8,0],[230,12,25],[230,22,40],[250,12,25],[40,10,0],[40,6,0],[0,2,0]],T:[2,5,7,3,-3,-4,-6],D:[-4,-3,-2,1,-6,-9,-10],V:[9999,9999,9999,5000,6000,9999,9999],
  X:['','','','-SN','-SHSN','',''],C:[[['FEW',12000]],[['SCT',13000]],[['FEW',11000],['BKN',16000]],[['BKN',3000],['OVC',6000]],[['SCT',2000],['BKN',5000]],[['FEW',8000]],[]]},
 LSZL:{w:[[0,3,0],[140,6,0],[140,8,0],[180,5,0],[350,22,40],[350,14,26],[330,6,0]],T:[12,10,9,9,15,13,11],D:[6,8,8.5,8.5,0,-1,2],V:[9999,5000,2000,4000,9999,9999,9999],
  X:['','RA','+RA','RA','','',''],C:[[['SCT',4000],['BKN',8000]],[['BKN',1200],['OVC',4000]],[['BKN',600],['OVC',1200]],[['BKN',1000],['OVC',3000]],[['FEW',7000]],[],[]]},
 LSZA:{w:[[0,3,0],[150,6,0],[150,8,0],[180,5,0],[360,25,45],[360,15,28],[330,6,0]],T:[12,10,9,9,15,13,11],D:[6,8,8.5,8.5,0,-1,2],V:[9999,6000,2500,4000,9999,9999,9999],
  X:['','RA','+RA','RA','','',''],C:[[['SCT',4000],['BKN',8000]],[['BKN',1500],['OVC',4000]],[['BKN',800],['OVC',1500]],[['BKN',1000],['OVC',3000]],[['FEW',8000]],[],[]]},
 Altdorf:{w:[[170,4,0],[170,28,55],[170,35,70],[260,15,30],[320,8,0],[340,5,0],[0,1,0]],T:[9,17,19,12,6,5,4],D:[6,1,0,8,4,2,1]},
 Gütsch:{w:[[210,25,40],[200,45,70],[190,60,100],[260,40,60],[350,40,65],[350,25,40],[320,10,0]],T:[-2,0,-1,-3,-9,-8,-7],D:[-4,-2,-1,-3,-10,-11,-12]},
 Chur:{w:[[180,5,0],[180,18,38],[180,25,50],[250,10,22],[300,6,0],[0,4,0],[0,2,0]],T:[8,15,18,10,6,5,4],D:[5,2,1,7,3,1,0]},
 Glarus:{w:[[180,3,0],[180,20,42],[180,28,55],[260,10,22],[320,6,0],[0,4,0],[0,2,0]],T:[8,15,18,10,6,5,4],D:[5,2,1,7,3,1,0]},
 Vaduz:{w:[[180,3,0],[180,15,30],[180,24,48],[250,12,25],[300,8,0],[0,4,0],[0,2,0]],T:[8,14,19,10,6,5,4],D:[5,3,2,7,3,1,0]}};
/* value of a station at time t: the values at the hours TT, eased in between; the wind as a vector */
const sv=(A,t)=>{let i=0;while(i<TT.length-2&&t>TT[i+1])i++;const u=clamp((t-TT[i])/(TT[i+1]-TT[i]),0,1),e=u*u*(3-2*u);return [A[i],A[i+1],e];};
const swind=(st,t)=>{const [a,b,e]=sv(st.w,t),ua=-Math.sin(a[0]*DEG)*a[1],va=Math.cos(a[0]*DEG)*a[1],ub=-Math.sin(b[0]*DEG)*b[1],vb=Math.cos(b[0]*DEG)*b[1],
  u=lerp(ua,ub,e),v=lerp(va,vb,e),kt=Math.hypot(u,v),dir=(Math.atan2(-u,v)/DEG+360)%360,g=lerp(a[2]||a[1],b[2]||b[1],e);return {dir,kt,g:g>kt+9?g:0};};
const snum=(A,t)=>{const [a,b,e]=sv(A,t);return lerp(a,b,e);};
const snear=(A,t)=>{let i=0;for(let k=0;k<TT.length;k++)if(Math.abs(TT[k]-t)<Math.abs(TT[i]-t))i=k;return A[i];};

let G=null,PS,PC,PL,PH,PR,isoL,cur,secL,STA=[],LB={},zones=[],lastSn=-1,lastF=-1,lastFT=0,ROT=[],CF=[];
const SRC=[];
/* ---------- clouds ---------- */
const clouds=s=>{
  PS.begin();PC.begin();PL.begin();PH.begin();PR.begin();SRC.length=0;
  /* upslope cloud (Stau) on the windward side, south in the south foehn, north in the north foehn */
  for(const q of CF){const x=q[0],z=q[1],dN=q[2],g=q[3];
    const st=s.sf>=s.nf?s.stau:s.nst,dw=s.sf>=s.nf?-dN:dN;if(st<0.03)continue;
    /* cover grows towards the ridge; beyond the ridge the foehn wall ends within a few km */
    const cov=st*(1-smooth(35,105,dw)*0.85)*(1-smooth(-2,8+4*q[6],-dw))*(s.sf>=s.nf?frCut(x,z)*0.7+0.3:1)*(1-smooth(ZW-1.6,ZW-0.3,Math.abs(z))*0.8);
    if(q[4]>cov)continue;
    const lee=dw<0,base=lee?Math.max(g+0.08,1.2+0.02*dw):Math.max(g+0.1,(s.sf>=s.nf?0.75:0.95)+0.35*q[5]),
      top=lee?Math.max(base+0.4,lerp(4.6,2.2,smooth(0,10,-dw))):(s.sf>=s.nf?3.3+2.3*st*(1-smooth(10,95,dw))+0.7*(q[7]-0.3):2.5+1.8*st*(1-smooth(10,80,dw))+0.5*(q[7]-0.3));
    if(top<=base+0.2)continue;const n=Math.max(1,Math.round((top-base)/1.4));
    for(let i=0;i<n;i++){const y=base+(top-base)*(i+0.5)/n,h=(top-base)/(2*n)+0.25;PS.add(x+0.08*(q[5]-0.5),y,z,0.5+0.08*q[6],h,0.5+0.08*q[7],0.72+0.28*(i+1)/n,q[6]*3);}
    if(!lee&&q[5]<0.55*st)SRC.push([x,z,0.38,Math.min(top,4)]);}
  /* foehn wall on the ridge: dense, steep cloud on the lee edge, sliding a little down the slope */
  if(s.amp>0.15)for(const q of ST.wall){const dw=(s.sf>=s.nf?1:-1)*q[2];if(dw<-4||dw>8)continue;const k=s.amp*(s.sf>=s.nf?s.stau*frCut(q[0],q[1]):s.nst);if(q[4]>k*(1-smooth(2,8,dw)))continue;
    const g=q[3],base=Math.max(g+0.05,1.6-0.08*dw),top=lerp(5.0,3.2,smooth(-2,8,dw))+0.4*q[5];if(top<base+0.3)continue;
    for(let y=base+0.25;y<top;y+=0.55)PC.add(q[0],y,q[1],0.3+0.06*q[5],0.36,0.3+0.06*q[6],0.86+0.14*(y-base)/(top-base),q[6]*3);}
  /* lenticulars over the crests of the lee waves, across the wind */
  const LW=s.amp*s.lw;
  if(LW>0.12)for(const q of ST.lens){const sg=s.sf>=s.nf?1:-1;if(q[5]!==sg)continue;const k=q[2];if(q[3]>LW*(1-0.18*k))continue;
    const y=(k===0?3.8:4.4)+1.4*q[4]+(s.t>36?-0.6:0);lkLens(PL,q[0],q[1],y,0.6+0.6*q[6],0.16+0.08*q[7],q[4]>0.5?3:2,q[8],0.26);}
  /* rotor clouds: ragged cumulus at the top of the rotors */
  for(const r of ROT){const k=r.side>0?s.sf*frCut(r.x,r.z)*smooth(0.4,0.8,s.sf):s.nf*smooth(0.4,0.8,s.nf);if(k<0.05)continue;
    for(let i=0;i<7;i++){const a=hsh(r.x+i,r.z)*TAU,d=0.25*hsh(i,r.x);if(hsh(i*3.1,r.z)>k)continue;PR.add(r.x+Math.cos(a)*d+r.ux*0.15,r.y+0.75+0.15*hsh(r.z,i),r.z+Math.sin(a)*d+r.uz*0.15,0.16,0.12,0.14,0.85,a);}}
  /* high cloud from the west ahead of the trough: cirrus and cirrostratus, thickening */
  if(s.ci>0.05)for(const q of ST.ci){if(q[3]>s.ci*smooth(-24,16,-q[0]+(s.ci-0.5)*30))continue;PH.add(q[0],7.8+0.9*q[4],q[1],1.5,0.07,0.32+0.2*q[5],1,0.35+0.25*q[5]);}
  /* low stratus in the cold-air pool of the Mittelland in the morning, eaten by the foehn */
  if(s.fog>0.03)for(const q of ST.fog){if(q[3]>s.fog||q[2]<s.brk*0.9)continue;PS.add(q[0],0.86,q[1],0.4,0.1,0.4,0.92,0);}
  /* the cold front: a band of nimbostratus; behind it showers */
  if(s.fr)for(const q of ST.fr){const qq=frQ(q[0],q[1]);if(qq<-6||qq>1.2)continue;const dN=q[2],k=qq>-2.8?1:0.35;if(q[3]>k*(dN<-25?0.35:1))continue;
    const band=qq>-2.8,base=Math.max(q[4]+0.1,band?1.0:1.3),top=band?(dN<-20?4.5:6.8)-0.6*q[5]:3.2+1.2*q[5];if(!band&&q[6]>0.45)continue;
    for(let y=base+0.4;y<top;y+=0.9)PS.add(q[0],y,q[1],0.45,0.5,0.45,0.75+0.25*(y-base)/(top-base),q[5]*3);if(q[6]<0.6)SRC.push([q[0],q[1],0.4,Math.min(top,3.5)]);}
  PS.end();PC.end();PL.end();PH.end();PR.end();
};
/* ---------- the scene ---------- */
const FOE={id:'foe',sky:['#0f4f9c','#4f97d6','#cfe4f2'],wave:[1,0.6],t:tt('Föhn','Foehn'),km:KM,top:10,fib:[6.5,9.5],exr:[0.15,0.85],ex:0.42,v0:'foe',keep:['fgel'],
 layers:[[tt('Föhn','Foehn'),[['fwolk',tt('Wolken','Clouds'),tt('Stau, Föhnmauer, Lenticularis, Rotorwolken, Front','Upslope cloud, foehn wall, lenticulars, rotor clouds, front'),'suedfoehn','#e4e9ee',true,true],
   ['fnied',tt('Niederschlag','Precipitation'),tt('Regen und Schnee, Schneefallgrenze','Rain and snow, snow line'),'suedfoehn','#9fc3f0'],
   ['fwind',tt('Wind am Boden','Surface wind'),tt('Farbe nach Stärke in Knoten, in den Tälern kanalisiert','Colour by speed in knots, channelled in the valleys'),'suedfoehn','#ffd23f'],
   ['fstrom',tt('Strömung über die Alpen','Flow over the Alps'),tt('Stromlinien in der Höhe, im Schnitt Isentropen','Streamlines aloft, isentropes in the cross-section'),'foehnwellen','#ffe9a8'],
   ['fturb',tt('Turbulenz und Rotoren','Turbulence and rotors'),tt('Zonen mit schwerer Turbulenz und Windscherung','Zones of severe turbulence and wind shear'),'foehnfliegen','#ff6b5a'],
   ['fiso',tt('Isobaren (1 hPa)','Isobars (1 hPa)'),tt('Druck auf Meereshöhe (QNH), Föhnknie','Pressure at sea level (QNH), foehn kink'),'foehndiagnose','#16223c',false]]],
  [tt('Grundlage','Basics'),[['fgel',tt('Gelände und Seen','Terrain and lakes'),tt('Echte Höhen (SRTM), Schneefallgrenze','Real heights (SRTM), snow line'),'suedfoehn','#7c9a5c'],
   ['fst',tt('Stationen und Wind','Stations and wind'),tt('Flugplätze und Messstationen, Pfeil zeigt den Wind','Airports and weather stations, the arrow shows the wind'),'foehndiagnose','#ffffff'],
   ['fmetar',tt('METAR-Meldungen','METAR reports'),tt('Die Flugplatzmeldungen zur gewählten Zeit','The airport reports at the chosen time'),'foehndiagnose','#ffd23f'],
   ['fsc',tt('Höhenskala FL und hPa','Altitude scale FL and hPa'),tt('ISA-Flugflächen bis FL300','ISA flight levels up to FL300'),'isa','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  foe:{t:tt('Übersicht','Overview'),c:[0,1.4,0.6],o:[-5,12,17],fit:6,topic:'suedfoehn',show:['fwolk','fnied','fwind','fstrom','fgel','fst','fmetar','fsc','labels']},
  'foe-nord':{t:tt('Föhnmauer von Norden','Foehn wall from the north'),ex:0.5,c:[gx(8.6),2.2,gz(46.78)],o:[2.4,3.6,-10.5],topic:'suedfoehn',show:['fwolk','fwind','fgel','fst','fmetar','labels']},
  'foe-schnitt':{t:tt('Schnitt Reusstal–Gotthard–Tessin','Section Reuss valley–Gotthard–Ticino'),ex:0.6,zoom:1.5,c:[gx(8.62),3,0],o:[13,1.4,0],sec:['we',gx(8.62)],topic:'foehnwellen',show:['fwolk','fnied','fstrom','fturb','fgel','fsc','labels']},
  'foe-tal':{t:tt('Reusstal und Urnersee','Reuss valley and Lake Uri'),ex:0.32,c:[gx(8.6),1.1,gz(46.8)],o:[2.6,3.3,-7.6],topic:'foehnfliegen',show:['fwolk','fwind','fturb','fgel','fst','labels']},
  'foe-karte':{t:tt('Bodenkarte','Surface chart'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,mb:'bl',topic:'foehndiagnose',show:['fiso','fwind','fgel','fst','fmetar','labels']},
  'foe-sat':{t:tt('Satellitenbild','Satellite view'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'suedfoehn',show:['fwolk','fgel','labels']},
  'foe-tessin':{t:tt('Tessin von Süden','Ticino from the south'),ex:0.5,c:[gx(8.85),1.4,gz(46.3)],o:[-3.5,4.6,10],topic:'nordfoehn',show:['fwolk','fnied','fwind','fgel','fst','fmetar','labels']}},
 vq:['foe','foe-nord','foe-schnitt','foe-tal','foe-karte','foe-sat','foe-tessin'],
 secs:[['we',tt('Nord–Süd-Schnitt, Blick nach Westen','North–south section, looking west')],['ns',tt('West–Ost-Schnitt, Blick nach Norden','West–east section, looking north')]],
 secC:m=>m==='we'?gx(8.62):gz(46.86),secD:m=>m==='we'?0.75:0.75,secLayers:['fstrom'],
 secDraw(){if(cur)cur.update();if(secL)secL.update();placeScale();},
 shadow:()=>G?[[G.land,G.lb],[G.sea,G.sb]]:[],
 tl:{t0:0,t1:60,def:20,rate:1.4,
  stages:[],
  apply(t){if(!PS)return;const s=pstate(t);clouds(s);lines(s);labs(s);stations(s);if(secL&&sec.mode!=='off')secL.update();
    const sn=Math.round(s.sn*20)/20;if(sn!==lastSn){lastSn=sn;G.recolour((c,h,sl,x,z,n)=>lkColAlp(c,h,sl,n,sn));}
    if(!anim)for(const p of FLW)p.update(0.0001);},
  cap(t,i){const s=S,dp=Math.round(s.dp);return `<b>${EN?'Hour':'Stunde'} ${Math.round(t)} · ${FOE.tl.stages[i].h}</b> Δp ${EN?'Lugano − Zurich':'Lugano − Zürich'} ${dp>0?'+':dp<0?'−':''}${Math.abs(dp)} hPa`;},
  when:t=>`${Math.round(t)} h`},
 build(){
  seed=2903;
  G=demGround(L.fgel.g,M,{topic:'suedfoehn',col:(c,h,sl,x,z,n)=>lkColAlp(c,h,sl,n,1.85)});lastSn=1.85;
  cur=lkCurtain(L.fgel.g,M,'suedfoehn');
  /* cloud sites, each with its own random numbers */
  CF.length=0;{const d=0.62;for(let z=-ZW+0.3;z<ZW;z+=d*0.87)for(let x=-XW+0.3;x<XW;x+=d){const px=x+rr(-0.2,0.2)+(Math.round(z/d)&1)*d/2,pz=z+rr(-0.18,0.18);if(Math.abs(px)>XW-0.2||Math.abs(pz)>ZW-0.2)continue;
    CF.push([px,pz,dnAt(px,pz),M.gAt(px,pz),rnd(),rnd(),rnd(),rnd()]);}}
  ST.wall=[];{const len=plen(DIV);for(let s=0;s<len;s+=0.22){const a=along(DIV,s);for(let o=-0.9;o<=0.9;o+=0.17){const px=a.x+a.tz*o+rr(-0.08,0.08),pz=a.z-a.tx*o+rr(-0.08,0.08);
      if(Math.abs(px)>XW-0.15||Math.abs(pz)>ZW-0.15)continue;ST.wall.push([px,pz,dnAt(px,pz),M.gAt(px,pz),rnd(),rnd(),rnd()]);}}}
  /* lenticular sites: along the ridge, shifted to the crests of the lee waves on either side */
  ST.lens=[];{const len=plen(DIV);for(const sg of [1,-1])for(let k=0;k<4;k++){const dd=6+LAM*(0.345+k);for(let s=0;s<len;s+=0.55){const a=along(DIV,s+rr(-0.15,0.15)),o=sg*dd/KM,px=a.x+a.tz*o,pz=a.z-a.tx*o;
      if(Math.abs(px)>XW-0.5||Math.abs(pz)>ZW-0.4)continue;const pres=vn(s*0.42+k*3.7+(sg>0?0:11),k*1.3+sg);if(pres<0.4)continue;ST.lens.push([px,pz,k,rnd(),rnd(),sg,rnd(),rnd(),Math.atan2(-a.tz,a.tx)]);}}}
  ST.ci=[];for(let i=0;i<260;i++)ST.ci.push([rr(-XW+0.5,XW-0.5),rr(-ZW+0.5,ZW-0.5),0,rnd(),rnd(),rnd()]);
  ST.fog=[];for(let x=-XW+0.3;x<XW;x+=0.5)for(let z=-ZW+0.3;z<ZW;z+=0.5){const px=x+rr(-0.15,0.15),pz=z+rr(-0.15,0.15),g=M.gAt(px,pz),dN=dnAt(px,pz);if(dN<55||g>0.62||M.kAt(px,pz)!==2)continue;ST.fog.push([px,pz,dN,rnd()]);}
  ST.fr=[];for(let x=-XW+0.3;x<XW;x+=0.62)for(let z=-ZW+0.3;z<ZW;z+=0.62){const px=x+rr(-0.2,0.2),pz=z+rr(-0.2,0.2);ST.fr.push([px,pz,dnAt(px,pz),rnd(),M.gAt(px,pz),rnd(),rnd()]);}
  const g=L.fwolk.g;
  PS=pool(4200,g,'suedfoehn',[0.32,0],1);PC=pool(2600,g,'suedfoehn',[0.75,0],1);PL=pool(700,g,'foehnwellen',[0.05,0],1);PH=pool(300,g,'suedfoehn',[0.1,0,0,0.3],0.45);PR=pool(260,g,'foehnwellen',[0.95,0],1);
  /* rotors in the valleys under the first wave crest: Reuss valley, Hasli valley, Rhine valley, Linth valley; on the south side Leventina and Lugano */
  ROT=[[8.62,46.84,1],[8.17,46.72,1],[9.5,46.82,1],[9.05,46.98,1],[8.92,46.36,-1],[8.95,46.1,-1]].map(([lo,la,side])=>{const x=gx(lo),z=gz(la),gg=M.gAt(x,z);return {x,z,side,y:gg+0.9,ux:0,uz:side>0?-1:1};});
  {const mat=mBasic('#ff5a4a',0.2,{depthWrite:false}),mat2=mBasic('#ffb03a',0.14,{depthWrite:false});
   for(const r of ROT){const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,14),mat);m.scale.set(0.75,0.75,0.55);m.position.set(r.x,r.y,r.z);L.fturb.g.add(m);tag(m,'foehnwellen',true);zones.push({m,r,k:'rot'});}
   const crest=new THREE.Mesh(new THREE.SphereGeometry(1,32,14),mat2);crest.scale.set(5.5,0.9,1.1);crest.position.set(gx(8.75),3.2,gz(46.6));crest.rotation.y=0.12;L.fturb.g.add(crest);tag(crest,'foehnwellen',true);zones.push({m:crest,k:'crest'});
   const ice=new THREE.Mesh(new THREE.SphereGeometry(0.5,40,16),mBasic('#6fd3ff',0.14,{depthWrite:false}));L.fturb.g.add(ice);tag(ice,'foehnfliegen',true);zones.push({m:ice,k:'ice'});}
  /* isobars */
  isoL=lkIso(L.fiso.g,[112,75],'#16223c',0.95);
  /* lines of the flow in a section */
  secL=lkSecLines(L.fstrom.g,LVS,yIs,'#ffe9a8',0.9);
  /* wind particles: near the ground, and along the flow at several levels */
  FLW.length=0;
  FLW.push(flowSys('fwind',1700,L.fwind.g,{s:'foe',k:1.1,slab:0.75,init:p=>{p.lv=0;},vel:(p,o)=>vSurf(p.x,p.z,o),y:p=>M.gAt(p.x,p.z)+0.12}));
  FLW.push(flowSys('fstrom',1300,L.fstrom.g,{s:'foe',k:1.1,slab:0.75,init:p=>{p.lv=sec.mode!=='off'?LVS[Math.floor(rnd()*LVS.length)]+rr(-0.25,0.25):rr(1.4,4.2);},
    vel:(p,o)=>vLev(p.x,p.z,p.lv,p.y||p.lv,o),y:p=>yIs(p.x,p.z,p.lv),a:p=>sec.mode!=='off'?1:0.75*(0.55+0.45*smooth(2,6,p.lv))}));
  /* rotor particles: loops round a horizontal axis across the wind */
  psys('fturb',360,L.fturb.g,p=>{p.r0=Math.floor(rnd()*ROT.length);p.ph=rnd()*TAU;p.rad=rr(0.25,1);},(p,dt)=>{const r=ROT[p.r0],s=S,k=r.side>0?s.sf*smooth(0.4,0.8,s.sf)*frCut(r.x,r.z):s.nf*smooth(0.4,0.8,s.nf);
    p.ph+=dt*2.2;const fx=s.fx,fz=s.fz,c=Math.cos(p.ph),sn=Math.sin(p.ph),R=0.55*p.rad,H=0.6*p.rad;
    p.x=r.x-fx*c*R;p.z=r.z-fz*c*R;p.y=r.y+sn*H*(r.side>0?1:1);const c2=Math.cos(p.ph-0.25),s2=Math.sin(p.ph-0.25);p.tx=r.x-fx*c2*R;p.tz=r.z-fz*c2*R;p.ty=r.y+s2*H;
    p.r=1;p.g=0.45;p.b=0.35;p.a=0.85*k;});
  /* precipitation */
  lkPrecip('fnied',1500,L.fnied.g,SRC,(x,z)=>M.gAt(x,z),()=>S.fzl-0.25,(x,z,o)=>{o[0]=S.fx*6;o[1]=S.fz*6;return o;});
  /* stations */
  STA=lkStations('fst','foehndiagnose',STN,geo,M);
  this.scaleObj=sceneScale('fsc',[50,100,150,200,300],10,-XW+0.6,-ZW+0.6);
  /* names */
  const nm=(t,lo,la,y,pri,lay,top)=>addLabel(t,[gx(lo),y,gz(la)],lay||'fgel',top||'suedfoehn',pri||2,'',null,60*K);
  nm('Vierwaldstättersee',8.48,47.0,0.7);nm('Zürichsee',8.72,47.23,0.6);nm('Walensee',9.2,47.12,0.7);nm('Lago Maggiore',8.66,45.98,0.45);nm('Luganersee',9.0,45.97,0.5);nm('Comersee',9.27,46.05,0.45);
  nm('Bodensee',9.45,47.52,0.6);nm('Mittelland',7.75,47.18,0.9,1);nm('Tessin',8.85,46.32,2.8,1);nm('Wallis',7.6,46.27,2.6);nm('Engadin',9.95,46.6,2.6);
  nm('Reusstal',8.66,46.77,1.5,2,'fgel','suedfoehn');nm('Haslital',8.22,46.69,1.7);nm('Rheintal',9.5,47.0,0.95);nm('Linthtal',9.0,46.92,1.3);nm('Leventina',8.78,46.44,1.6,2,'fgel','nordfoehn');
  nm('Gotthard',8.57,46.56,2.6,1);nm('Säntis',9.343,47.249,2.8);nm('Pilatus',8.254,46.979,2.4);nm('Tödi',8.914,46.811,3.9);nm('Finsteraarhorn',8.126,46.537,4.5);nm('Monte Rosa',7.867,45.937,4.8);
  nm('Piz Bernina',9.908,46.382,4.3);nm('Titlis',8.437,46.772,3.5);nm('Zürich',8.54,47.375,0.75);nm('Luzern',8.31,47.05,0.75);nm('Bern',7.447,46.948,0.8);nm('Bellinzona',9.02,46.19,0.6);
  nm('Andermatt',8.594,46.635,1.8);
  addLabel('Alpenhauptkamm',[gx(9.0),4.2,gz(46.53)],'fgel','suedfoehn',1,'',null,60*K);
  /* phenomena */
  const lab=(k,t,l,top,pri,vf)=>{const o=addLabel(t,[0,0,0],l,top,pri,'');o.vf=vf;LB[k]=o;return o;};
  lab('wall','Föhnmauer','fwolk','suedfoehn',1,()=>S.sf>0.45&&S.stau>0.4);lab('gap','Föhnfenster','fwolk','suedfoehn',1,()=>S.sf>0.6);lab('stau','Stau und Dauerregen','fwolk','suedfoehn',1,()=>S.stau>0.45&&S.sf>0.3);
  lab('lens','Lenticularis','fwolk','foehnwellen',1,()=>S.amp*S.lw>0.3);lab('rotc','Rotorwolke','fwolk','foehnwellen',2,()=>S.sf>0.6);
  lab('storm','Föhnsturm im Reusstal','fwind','suedfoehn',1,()=>S.sf>0.55&&S.brk>40);lab('pool','Kaltluftsee','fwind','suedfoehn',2,()=>S.sf>0.2&&S.brk<70);
  lab('lift','Föhn hebt ab','fstrom','foehnwellen',2,()=>S.sf>0.3&&S.brk<90&&sec.mode!=='off');lab('waves','Leewellen','fstrom','foehnwellen',1,()=>S.amp*S.lw>0.3);
  lab('front','Kaltfront','fwolk','suedfoehn',1,()=>S.fr&&S.xf>-XW&&S.xf<XW+4);lab('nord','Nordföhn','fwind','nordfoehn',1,()=>S.nf>0.45);lab('nstau','Nordstau mit Schnee','fwolk','nordfoehn',1,()=>S.nst>0.45);
  lab('fog','Hochnebel','fwolk','suedfoehn',2,()=>S.fog>0.3);
  lab('rot','Rotor','fturb','foehnwellen',1,()=>S.amp>0.5);lab('turb','Schwere Turbulenz','fturb','foehnfliegen',1,()=>S.amp>0.5);lab('ice','Vereisung im Stau','fturb','foehnfliegen',2,()=>S.amp>0.4);
  lab('shear','Windscherung','fturb','foehnfliegen',2,()=>S.sf>0.55);
  LB.gap.p.set(gx(8.5),4.6,gz(47.2));LB.pool.p.set(gx(7.9),0.9,gz(47.25));LB.fog.p.set(gx(7.6),1.1,gz(47.05));LB.lift.p.set(gx(8.62),2.2,gz(47.3));
  LB.shear.p.set(gx(8.43),1.55,gz(46.95));
  /* foehn calculator in the model: south side, condensation level, ridge, north side (values from F, see the topic) */
  LB.cs=addLabel('',[gx(8.78),0.75,gz(46.17)],'fstrom','suedfoehn',2,'',null,40*K);LB.cl=addLabel('',[gx(8.75),1.3,gz(46.38)],'fstrom','suedfoehn',2,'',null,40*K);
  LB.cc=addLabel('',[gx(8.57),3.4,gz(46.56)],'fstrom','suedfoehn',2,'',null,40*K);LB.cn=addLabel('',[gx(8.62),0.95,gz(46.88)],'fstrom','suedfoehn',2,'',null,40*K);
  for(const k of ['cs','cl','cc','cn'])LB[k].vf=()=>S.sf>0.55&&sec.mode==='we'&&Math.abs(sec.c-gx(8.62))<1.2;
  this.onCalc();
 },
 onCalc(){if(!LB.cs)return;const r=fcalc(),f=v=>fmt(v,1)+' °C';
  LB.cs.el.textContent=`${EN?'South':'Süd'} ${F.zs} m · ${f(F.t)} · ${EN?'dew point':'Taupunkt'} ${f(F.td)}`;
  LB.cl.el.textContent=r.cloud?`${EN?'Condensation level':'Kondensationsniveau'} ${Math.round(r.lcl)} m · ${f(r.tl)}`:(EN?'No cloud: dry adiabatic all the way':'Keine Wolke: trockenadiabatisch');
  LB.cc.el.textContent=`${EN?'Ridge':'Kamm'} ${F.zc} m · ${f(r.tc)}`;LB.cn.el.textContent=`${EN?'North':'Nord'} ${F.zl} m · ${f(r.tn)} (+${fmt(Math.max(0,r.tn-F.t),1)} °C)`;
  for(const k of ['cs','cl','cc','cn'])LB[k].w=0;},
 frame(dt,now){if(!G||S.t<0)return;isoUp();lkMBox.set(MET,L.fmetar.on&&SCN==='foe');}
};
/* stages of the timeline */
const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
FOE.tl.stages=[
 st(0,'Föhnlage baut sich auf','Foehn set-up','Ein Trog nähert sich von Westen, über den Alpen dreht der Wind auf Südwest. Südlich der Alpen ist der Druck höher: Δp Lugano − Zürich rund +3 hPa. Erste Lenticularis über der Alpennordseite, Föhn erst auf den Gipfeln. Im Mittelland liegt ein Kaltluftsee mit Dunst und Hochnebel.',
  'A trough approaches from the west and the wind over the Alps backs to south-west. The pressure is higher south of the Alps: Δp Lugano − Zurich about +3 hPa. First lenticular clouds over the north side, foehn only on the summits. A cold-air pool with haze and low stratus lies over the Swiss Plateau.'),
 st(10,'Föhndurchbruch','Foehn breakthrough','Δp rund +6 hPa: Der Föhn bricht in die Täler durch, zuerst ins Reusstal, Haslital, Linthtal und ins Rheintal. In Altdorf steigt die Temperatur in einer Stunde um 8 °C, die relative Feuchte fällt unter 40 %. Auf der Südseite beginnt der Stauregen, auf dem Kamm steht die Föhnmauer.',
  'Δp about +6 hPa: the foehn breaks through into the valleys, first the Reuss, Hasli, Linth and Rhine valleys. In Altdorf the temperature rises by 8 °C within an hour and the relative humidity drops below 40 %. Upslope rain starts on the south side and the foehn wall stands on the ridge.'),
 st(20,'Höhepunkt','Peak','Δp rund +10 hPa: Föhnsturm. Gütsch über Andermatt Böen um 190 km/h, Altdorf 130 km/h, Chur und Vaduz über 90 km/h; der Föhn erreicht Luzern, Zürich und den Bodensee. Ausgeprägte Leewellen mit Lenticularis und Rotoren, darunter das Föhnfenster. Im Tessin Dauerregen, Schneefall erst über 2600 m.',
  'Δp about +10 hPa: foehn storm. Gusts around 190 km/h on the Gütsch above Andermatt, 130 km/h in Altdorf, over 90 km/h in Chur and Vaduz; the foehn reaches Lucerne, Zurich and Lake Constance. Strong lee waves with lenticulars and rotors, the foehn gap beneath them. Steady rain in Ticino, snow only above 2600 m.'),
 st(28,'Kaltfront, Föhnzusammenbruch','Cold front, foehn collapse','Die Kaltfront erreicht die Schweiz von Westen. Hinter ihr dreht der Wind auf West bis Nordwest, der Föhn bricht von Westen her zusammen, oft mit einem kurzen Temperatursturz und Böen. Δp fällt gegen null, der Regen greift auf die Nordseite über.',
  'The cold front reaches Switzerland from the west. Behind it the wind veers to west or north-west and the foehn collapses from the west, often with a sudden drop in temperature and gusts. Δp falls towards zero and the rain spreads to the north side.'),
 st(38,'Nordföhn','North foehn','Nach der Front strömt kalte Luft von Norden gegen die Alpen: Δp Lugano − Zürich rund −6 hPa. Auf der Nordseite Stau mit Schnee bis gegen 1000 m, auf der Südseite Nordföhn: trocken, sonnig, Böen in Lugano und Locarno um 80 km/h, Lenticularis über dem Tessin.',
  'Behind the front cold air flows from the north against the Alps: Δp Lugano − Zurich about −6 hPa. Upslope cloud with snow down to about 1000 m on the north side, north foehn on the south side: dry and sunny, gusts around 80 km/h in Lugano and Locarno, lenticulars over Ticino.'),
 st(50,'Beruhigung','Calming down','Der Druckunterschied nimmt ab, Nordföhn und Nordstau lassen nach. Zurück bleibt frischer Schnee auf der Alpennordseite und eine sehr klare, kalte Luftmasse.',
  'The pressure difference decreases, north foehn and the upslope snow on the north side ease. Fresh snow on the north side of the Alps and a very clear, cold air mass remain.')];
const FLW=[],ST={},MET=[];
/* lines and labels that follow the time */
let isoT=-1;
const isoUp=()=>{if(L.fiso.on&&isoT!==S.t){isoT=S.t;isoL.update(pres,990,1025,1,(x,z)=>M.gAt(x,z)+0.06);}};
const lines=s=>{
  isoUp();
  for(const zo of zones){const m=zo.m;
    if(zo.k==='rot'){const r=zo.r,k=r.side>0?s.sf*smooth(0.4,0.8,s.sf)*frCut(r.x,r.z):s.nf*smooth(0.4,0.8,s.nf);m.visible=k>0.05;m.material.opacity=0.22;m.scale.set(0.75*Math.max(0.3,k),0.75*Math.max(0.3,k),0.6);}
    else if(zo.k==='crest'){m.visible=s.amp>0.3;}
    else if(zo.k==='ice'){const on=s.amp>0.3,sgn=s.sf>=s.nf?1:-1;m.visible=on;const y0=Math.max(s.fzl,1),y1=Math.min(s.fzl+2.2,6.2);m.scale.set(2*XW-3,y1-y0,4.6);m.position.set(0.6,(y0+y1)/2,sgn>0?gz(46.22):gz(46.95));}}
};
const labs=s=>{
  const set=(o,t)=>{if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}};
  const sg=s.sf>=s.nf?1:-1;
  LB.wall.p.set(gx(8.62),4.4,gz(46.64));LB.stau.p.set(gx(8.85),5.4,gz(46.22));
  {const q=ST.lens.find(l=>l[5]===sg&&l[2]===1&&Math.abs(l[0]-gx(8.6))<2.5)||ST.lens[0];if(q)LB.lens.p.set(q[0],5.6,q[1]);}
  {const r=ROT[0],q=ROT[sg>0?0:4];LB.rotc.p.set(r.x,r.y+1.2,r.z);LB.rot.p.set(q.x+0.6,q.y,q.z);LB.turb.p.set(gx(8.75),3.9,gz(46.6));}
  LB.storm.p.set(gx(8.67),1.5,gz(46.75));set(LB.storm,EN?`Foehn storm in the Reuss valley · gusts ${Math.round(swind(SW.Altdorf,s.t).g*1.852)||'–'} km/h`:`Föhnsturm im Reusstal · Böen ${Math.round(swind(SW.Altdorf,s.t).g*1.852)||'–'} km/h`);
  LB.waves.p.set(gx(8.6),6.6,gz(sg>0?47.05:46.15));
  LB.nord.p.set(gx(8.9),1.3,gz(46.15));LB.nstau.p.set(gx(8.5),3.6,gz(46.85));
  if(s.fr){const z=gz(46.95),x=(s.xf-z*FRN[1])/FRN[0];LB.front.p.set(x-0.4,5.2,z);}
  {const sgn=sg,y=Math.min(s.fzl+1.2,5.5);LB.ice.p.set(gx(sgn>0?8.4:8.4),y,sgn>0?gz(46.25):gz(46.95));}
};
/* stations: arrows, labels and METAR */
const stations=s=>{MET.length=0;
  STA.forEach((st,i)=>{const d=SW[st.id||st.n],w=swind(d,s.t);STA.wind(i,w.dir,w.kt);
    const T=snum(d.T,s.t),Td=snum(d.D,s.t),rh=Math.round(100*Math.exp(17.62*Td/(243.12+Td))/Math.exp(17.62*T/(243.12+T)));
    const wt=w.kt<2?(EN?'calm':'still'):`${String(Math.round(w.dir/10)*10||360).padStart(3,'0')}° ${Math.round(w.kt)} kt${w.g?' G'+Math.round(w.g):''}`;
    const tx=`${st.id?st.nm+' · '+st.id:st.nm} · ${wt} · ${fmt(T,0)} °C${st.id?'':' · '+rh+' %'}`;if(st.lab.el.textContent!==tx){st.lab.el.textContent=tx;st.lab.w=0;}
    if(st.id)MET.push(lkMetar({id:st.id,day:14,h:18+s.t,dir:w.dir,kt:w.kt,g:w.g,vis:snear(d.V,s.t),wx:snear(d.X,s.t),cl:snear(d.C,s.t).map(c=>[c[0],c[1]]),T,Td,Q:pres(st.x,st.z)}));});
  lkMBox.set(MET,L.fmetar.on&&SCN==='foe');
};
regScene(FOE);
}
