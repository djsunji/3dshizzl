/* ---------- scene: the Bise over the Swiss Plateau, from the cold front to the low stratus under the inversion ---------- */
/* 1 unit = 9 km, centre 7.6° E 46.85° N, real terrain (54-gelaende.js): from Geneva to Lake Constance and from Basel to the Bernese Alps.
   72 hours from day 10, 12 UTC. A cold front crosses Switzerland from the north-east, a high builds over northern Germany and the pressure is
   low over the Mediterranean. Cold air flows from the north-east into the Plateau and is channelled between the Jura and the Alps: the Bise.
   It is strongest at Lake Geneva, where the two ranges come closest. Values after SRF Meteo (gusts up to two to two and a half times the mean
   wind; often strongest around 1500 m; in the Plateau strongest in the afternoon and weakest at daybreak, on hills and mountains without this
   daily cycle), MeteoSwiss and J+S (low stratus under a thin but marked inversion, top often around 1000 m), the DHV (gusts over 50 kt in
   western Switzerland, gaps in the stratus can close very quickly), MeteoNews (17 January 2017: La Dôle 142 km/h, Chasseral 94, Nyon 93,
   Genève 87) and Wikipedia (Bise strength from the pressure difference Güttingen − Geneva). The wind is a kinematic model, not a forecast. */
{
Object.assign(LBL_EN,{'Bise':'Bise','Hoch':'High','Tief':'Low','Kaltfront':'Cold front','Bise noire':'Bise noire','Wolkenstrassen':'Cloud streets','Hochnebel':'Low stratus',
 'Inversion':'Inversion','Kalte Bisenschicht':'Cold Bise layer','Sonnig über dem Nebel':'Sunny above the fog','Düse am Genfersee':'Gap wind at Lake Geneva',
 'Windstill im Wallis':'Calm in the Valais','Burgundische Pforte':'Burgundian Gate','Turbulenz in Bodennähe':'Turbulence near the ground',
 'Windscherung an der Inversion':'Wind shear at the inversion','Vereisung im Hochnebel':'Icing in the stratus','Wellengang auf dem Genfersee':'Rough water on Lake Geneva',
 'Löcher im Hochnebel':'Gaps in the stratus','Nebel':'Fog','Bise am Jurafuss':'Bise along the foot of the Jura',
 'Genfersee':'Lake Geneva','Neuenburgersee':'Lake Neuchâtel','Bielersee':'Lake Biel','Bodensee':'Lake Constance','Zürichsee':'Lake Zurich','Vierwaldstättersee':'Lake Lucerne',
 'Thunersee':'Lake Thun','Mittelland':'Swiss Plateau','Jura':'Jura','Berner Alpen':'Bernese Alps','Wallis':'Valais','Schwarzwald':'Black Forest','Napf':'Napf',
 'Säntis':'Säntis','Salève':'Salève','Moléson':'Moléson','Genf':'Geneva','Zürich':'Zurich','Bern':'Bern','Payerne':'Payerne','Grenchen':'Grenchen',
 'Les Eplatures':'Les Eplatures','Sitten':'Sion','Basel-Mülhausen':'Basel-Mulhouse','La Dôle':'La Dôle','Chasseral':'Chasseral','Changins':'Changins',
 'Güttingen':'Güttingen','Pilatus':'Pilatus','Lausanne':'Lausanne','Neuenburg':'Neuchâtel','Luzern':'Lucerne','Freiburg':'Fribourg','Besançon':'Besançon','Belfort':'Belfort'});
const geo=geoOf(DEM),M=demOf(DEM),gx=geo.x,gz=geo.z,KM=DEM.km,DEG=Math.PI/180,TAU=6.2832;
const PL=a=>a.map(([lo,la])=>[gx(lo),gz(la)]);
/* ---- static fields on a coarse grid (one cell about 2.7 km) ---- */
const NG=[112,75],NW=NG[0]+1,NN=NW*(NG[1]+1);
const gridOf=f=>{const A=new Float32Array(NN);for(let k=0;k<=NG[1];k++)for(let i=0;i<=NG[0];i++)A[k*NW+i]=f(-XW+2*XW*i/NG[0],-ZW+2*ZW*k/NG[1]);return A;};
const grd=(A,x,z)=>{const fi=clamp((x+XW)/(2*XW)*NG[0],0,NG[0]-0.001),fk=clamp((z+ZW)/(2*ZW)*NG[1],0,NG[1]-0.001),i=Math.floor(fi),k=Math.floor(fk),o=k*NW+i,u=fi-i,v=fk-k;
  return lerp(lerp(A[o],A[o+1],u),lerp(A[o+NW],A[o+NW+1],u),v);};
/* the channel of the Plateau from Lake Constance to the way out south-west of Geneva, with the speed factor and the half width (km) along it (km from
   the first point); the branch north of the Jura: Hochrhein, Basel, Burgundian Gate, Doubs */
const AX=PL([[9.55,47.6],[9.1,47.53],[8.75,47.47],[8.5,47.42],[8.2,47.4],[7.9,47.33],[7.65,47.2],[7.4,47.08],[7.12,46.95],[6.9,46.83],[6.68,46.72],[6.52,46.6],[6.4,46.49],[6.25,46.38],[6.1,46.25],[5.97,46.13],[5.85,46.05],[5.79,45.95]]);
const SPA=[[0,0.5],[35,0.5],[63,0.52],[82,0.55],[105,0.6],[129,0.66],[153,0.72],[177,0.78],[202,0.84],[224,0.88],[244,0.93],[262,0.97],[278,1.0],[294,1.04],[312,1.0],[329,0.92],[342,0.82],[354,0.72]],
  WDA=[[0,40],[82,38],[129,32],[177,30],[224,26],[262,21],[294,17],[312,16],[342,12],[354,12]];
const AXB=PL([[9.2,47.7],[8.65,47.68],[8.2,47.6],[7.8,47.57],[7.5,47.57],[7.15,47.6],[6.86,47.6],[6.6,47.45],[6.25,47.32],[5.62,47.1]]),
  SPB=[[0,0.3],[42,0.34],[77,0.4],[108,0.45],[131,0.48],[158,0.55],[180,0.62],[206,0.6],[236,0.55],[290,0.45]],WDB=[[0,20],[108,18],[180,15],[290,22]];
/* the first chain of the Jura, from the south-west: south-east of it lies the Plateau, north-west of it the valleys of the Jura and the lowlands beyond */
const JC=PL([[5.85,46.05],[5.86,46.17],[5.94,46.27],[6.03,46.37],[6.1,46.42],[6.31,46.6],[6.35,46.69],[6.54,46.85],[6.73,46.93],[6.86,47.05],[7.06,47.13],[7.3,47.2],[7.51,47.25],[7.75,47.33],[7.86,47.38],[8.25,47.47],[8.45,47.49]]);
/* the Rhône valley in the Valais: the cold air of the Plateau does not get in */
const VSL=PL([[6.93,46.37],[7.0,46.21],[7.07,46.1],[7.36,46.23],[7.53,46.29],[7.88,46.29],[7.99,46.32],[8.2,46.42]]);
const F1=new Float32Array(NN),T1X=new Float32Array(NN),T1Z=new Float32Array(NN),D1=new Float32Array(NN),F2=new Float32Array(NN),T2X=new Float32Array(NN),T2Z=new Float32Array(NN),D2=new Float32Array(NN);
const chanF=(P,SP,WD,F,TX,TZ,DS)=>{for(let k=0;k<=NG[1];k++)for(let i=0;i<=NG[0];i++){const x=-XW+2*XW*i/NG[0],z=-ZW+2*ZW*k/NG[1],q=pinfo(x,z,P),s=q.s*KM,d=q.d*KM,o=k*NW+i,a=along(P,q.s);
  F[o]=kl(SP,s)*Math.exp(-((d/kl(WD,s))**4))*(1-smooth(0,30,q.over*KM));TX[o]=a.tx;TZ[o]=a.tz;DS[o]=q.d*q.side;}};
chanF(AX,SPA,WDA,F1,T1X,T1Z,D1);chanF(AXB,SPB,WDB,F2,T2X,T2Z,D2);
/* JW: 1 north-west of the first chain of the Jura (near its north-east end the two sides merge), VS: the shelter of the Valais */
const JW=gridOf((x,z)=>{const q=pinfo(x,z,JC);return smooth(-2,3,q.d*q.side*KM)*(1-smooth(0,14,q.over*KM));});
const VS=gridOf((x,z)=>{const q=pinfo(x,z,VSL);return Math.exp(-((q.d*KM/7)**2))*(1-smooth(0.9,1.4,M.gAt(x,z)));});
/* km along the channel: from about km 250 (Orbe, Cossonay) the cold air speeds up and sinks into the basin of Lake Geneva, the cumulus of
   the cloud streets dissolve there (Bise claire at Geneva) */
const SAX=gridOf((x,z)=>pinfo(x,z,AX).s*KM),DIS=(x,z)=>1-smooth(248,280,grd(SAX,x,z));
/* ridges stand above their surroundings (about ±10 km): there the wind above the cold air reaches the ground */
const Es=M.sm(2),E4=M.sm(4),RID=gridOf((x,z)=>smooth(0.05,0.3,M.gAt(x,z)-E4(x,z)));
/* ---- the course of the event (hours from day 10, 12 UTC) ---- */
const K_DP=[[0,-1.5],[4,-0.8],[6,0.8],[9,2.6],[12,3.6],[16,4.2],[20,4.2],[24,4.8],[27,5.5],[31,5.2],[38,4.8],[44,4.9],[48,5.6],[51,6],[55,5.6],[60,4.2],[64,2.8],[68,1.7],[72,1.1]],
  K_PM=[[0,1010],[6,1013],[12,1017],[24,1023],[36,1027],[48,1030],[72,1032]],K_NS=[[0,0.2],[6,0.6],[12,1.2],[20,1.0],[28,0.6],[40,0.5],[72,0.4]],
  K_FR=[[1,-18],[3,-12],[5,-5],[7,2],[9,9],[11,17]],K_SW=[[0,5],[3,5],[8,3],[12,0]],
  K_NO=[[8,0],[10,0.6],[12,0.9],[18,1],[22,0.7],[25,0.25],[28,0]],K_CS=[[21,0],[23,0.5],[26,1],[30,0.8],[32,0.35],[34,0]],
  K_ST=[[29,0],[31,0.4],[33,0.8],[35,1],[64,1],[72,0.95]],K_TH=[[29,0.25],[35,0.38],[44,0.48],[52,0.55],[72,0.55]],K_FOG=[[61,0],[64,0.4],[67,1],[72,0.9]],
  K_TOP=[[3,2.1],[10,1.9],[18,1.75],[24,1.6],[28,1.55],[33,1.4],[38,1.3],[44,1.25],[48,1.35],[51,1.42],[56,1.38],[60,1.25],[64,1.12],[68,1.0],[72,0.95]],
  K_DT=[[4,0],[12,1],[20,2.5],[28,4.5],[36,6.5],[48,7.5],[72,8.5]],
  K_T=[[3,4],[6,1.5],[9,0],[14,-1],[20,-1.5],[27,-1],[33,-2.5],[40,-3.5],[46,-3],[51,-2],[56,-3],[62,-3.5],[68,-4],[72,-3.5]],K_TW=[[0,8],[12,7]],
  K_UF=[[0,9],[5,6],[10,9],[20,11],[30,10],[45,9],[55,10],[64,7],[72,5]],K_DIRF=[[0,240],[4,300],[8,390],[14,410],[30,420],[72,430]],
  K_FZ=[[0,1.5],[5,1.2],[9,0.5],[12,0.2],[72,0.1]],K_SN=[[0,1.6],[8,1.4],[14,1.15],[72,1.1]];
/* the cold front: a line from west-north-west to east-south-east that moves south-south-west; q < 0 behind it */
const FN=[-0.331,0.944],frQ=(x,z)=>x*FN[0]+z*FN[1]-S.xf,post=(x,z)=>S.fr?smooth(0.4,-1.6,frQ(x,z)):(S.t<1?0:1);
/* how much the sun mixes the air near the ground, by local time: most at 15 h, least at daybreak */
const dmix=h=>h<8?0.35*(1-h/8):h<15?smooth(8,15,h):1-0.65*smooth(15,24,h);
/* ---- state at one moment ---- */
const S={t:-1};
const pstate=t=>{const s=S;s.t=t;s.hour=(12+t)%24;s.day=10+Math.floor((12+t)/24);s.lt=(s.hour+1)%24;
  s.DP=kf(K_DP,t);s.pm=kf(K_PM,t);s.ns=kf(K_NS,t);s.dp=s.DP-1.51*s.ns;s.fr=t>0.5&&t<12;s.xf=s.fr?kl(K_FR,t):(t<=0.5?-40:40);s.SW=kf(K_SW,t);
  s.NO=kf(K_NO,t);s.CS=kf(K_CS,t);s.ST=kf(K_ST,t);s.TH=kf(K_TH,t);s.FOG=kf(K_FOG,t);s.H=kf(K_TOP,t);s.DT=kf(K_DT,t);s.T0=kf(K_T,t);s.TW=kf(K_TW,t);
  s.UF=kf(K_UF,t);s.dirF=kf(K_DIRF,t)%360;s.fzl=kf(K_FZ,t);s.sn=kf(K_SN,t);
  /* the Bise in the cold layer (m/s, at the narrowest point): about 2.9 m/s per hPa of Güttingen − Geneva */
  s.UB=2.9*Math.max(0,s.DP);s.dm=dmix(s.lt);s.cl=Math.max(s.NO,s.ST,0.4*s.CS);s.sf=0.8*(1-0.36*(1-s.dm)*(1-0.55*s.cl));
  /* gaps in the stratus in the afternoon */
  s.HO=0.6*s.ST*smooth(11,14,s.lt)*(1-smooth(16,18.5,s.lt));return s;};
/* top of the cold layer (km): the inversion; higher where the Bise is strong, lower north-west of the Jura once the stratus has formed */
const topAt=(x,z)=>{const s=S,jw=grd(JW,x,z),f1=grd(F1,x,z),hse=s.H+0.3*(f1-0.6)*smooth(4,12,s.UB),hnw=Math.min(s.H-0.15,lerp(1.45,0.85,s.ST));return lerp(hse,hnw,jw);};
/* surface pressure (QNH, hPa): rising towards Güttingen along the Plateau and towards the north, a trough along the cold front */
const PGx=gx(6.1089),PGz=gz(46.2381),PTx=gx(9.2797),PTz=gz(47.6022),PL2=Math.hypot(PTx-PGx,PTz-PGz),PE=[(PTx-PGx)/PL2,(PTz-PGz)/PL2],PMx=(PGx+PTx)/2,PMz=(PGz+PTz)/2;
const pres=(x,z)=>{const s=S;return s.pm+s.dp*((x-PMx)*PE[0]+(z-PMz)*PE[1])/PL2-s.ns*(z-PMz)*KM/100-(s.fr?1.2*Math.exp(-((frQ(x,z)/1.4)**2)):0);};
/* ---- wind ---- */
const gr=[0,0];
/* channelling: the part of the wind across a valley is turned along it, the speed stays */
const chan=(x,z,u,v,o)=>{M.grad(2,x,z,gr);const gl=Math.hypot(gr[0],gr[1]),s0=Math.hypot(u,v);if(gl<1e-4||s0<1e-3){o[0]=u;o[1]=v;return o;}
  const nx=gr[0]/gl,nz=gr[1]/gl,k=0.7*smooth(0.015,0.08,gl),dn=u*nx+v*nz;let a=u-k*dn*nx,b=v-k*dn*nz;const s1=Math.hypot(a,b);
  if(s1>1e-3){a*=s0/s1;b*=s0/s1;}o[0]=a;o[1]=b;return o;};
/* wind near the ground (m/s): o[0] to the east, o[1] to the south; dn false leaves out the change between day and night */
const vSurf=(x,z,o,dn)=>{const s=S,g=M.gAt(x,z),jw=grd(JW,x,z),f1=grd(F1,x,z),f2=grd(F2,x,z),pf=post(x,z);
  let tx=lerp(grd(T1X,x,z),grd(T2X,x,z),jw),tz=lerp(grd(T1Z,x,z),grd(T2Z,x,z),jw);const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
  const f=lerp(f1,f2,jw),H=topAt(x,z),inL=1-smooth(H-0.3,H-0.02,g),vs=grd(VS,x,z),rid=grd(RID,x,z),lake=M.kAt(x,z)===1?1.15:1,sf=dn===false?0.8:s.sf;
  /* in the cold layer the Bise, on the crests just above it the jet at its top, sped up over the ridge, without the daily cycle */
  const crest=1.15*f1*smooth(H-0.25,H+0.05,g)*(1-smooth(H+0.5,H+1.1,g))*rid;
  const sp=s.UB*pf*(f*sf*inL*lake+crest)*(1-0.9*vs)+pf*(1-0.8*vs);
  let u=tx*sp,v=tz*sp;
  /* above the cold air on the mountains: the wind of the free atmosphere */
  {const a=(s.dirF+180)*DEG,k=s.UF*0.7*smooth(H+0.1,H+0.8,g)*(0.3+0.7*rid)*pf;u+=Math.sin(a)*k;v+=-Math.cos(a)*k;}
  /* ahead of the front: south-westerly */
  if(pf<0.99){const a=(225+180)*DEG,k=s.SW*(1-pf)*(0.5+0.5*(1-vs));u+=Math.sin(a)*k;v+=-Math.cos(a)*k;}
  return chan(x,z,u,v,o);};
/* the cold layer and the flow above it, for the lines of the flow in a cross-section */
const LVS=[0.55,0.95,1.3,1.5,1.62,1.75,2.2,2.8,3.6,4.6,5.8];
const yIs=(x,z,lv)=>{const s=S,g=M.gAt(x,z),H=Math.max(topAt(x,z),g+0.05),E=Es(x,z),pf=post(x,z);let y;
  if(lv<1.45)y=g+(lv/1.45)*(H-g);else if(lv<1.8)y=H+(lv-1.45)*0.55;else y=lv+(H-1.45)*Math.exp(-(lv-1.8)/1.4)+0.45*Math.max(0,E-0.4)*clamp(1.1-lv/6,0.1,1);
  if(pf<1)y=lerp(lv+0.6*Math.max(0,E-0.4)*clamp(1.1-lv/6,0.1,1),y,pf);
  return Math.max(y,g+0.04+0.02*lv);};
/* wind along a line of the flow: in the cold layer stronger with height (the jet at its top), above it the wind of the free atmosphere */
const vLev=(x,z,lv,y,o)=>{vSurf(x,z,o,false);const g=M.gAt(x,z),H=topAt(x,z),k=1.25*smooth(0,0.3,y-g),up=smooth(H-0.05,H+0.35,y),a=(S.dirF+180)*DEG,sp=S.UF*(0.8+0.1*Math.max(0,y-H));
  o[0]=lerp(o[0]*k,Math.sin(a)*sp,up);o[1]=lerp(o[1]*k,-Math.cos(a)*sp,up);return o;};
/* ---- temperature (°C) at height y (km): mixed cold layer, the inversion on top, dry and milder air above it; ahead of the front mild air ---- */
const tProf=(x,z,y)=>{const s=S,pf=post(x,z),H=topAt(x,z),amp=lerp(2.4,0.5,s.cl),dc=Math.cos(TAU*(s.lt-14.5)/24),
  Tw=s.TW+2.2*dc-6.5*(y-0.45),Ts=s.T0+amp*dc;
  /* the free air above the inversion: the same at a given height everywhere, warmer by DT than the top of the cold layer over the Plateau */
  let Tc;if(y<=H)Tc=Ts-8*(y-0.45);else{const Th=Ts-8*(H-0.45),Ti=Math.max(Th,s.T0-8*(s.H-0.45)+s.DT-4*(H-s.H)+1.2*dc);Tc=y<H+0.15?lerp(Th,Ti,smooth(H,H+0.15,y)):Ti-4*(y-H-0.15);}
  return lerp(Tw,Tc,pf);};
/* ---- clouds at a place: cover (0..1), base and top (km) of each kind ---- */
const cn=(x,z)=>0.62*vn(x*0.7+11.3,z*0.7-4.1)+0.38*vn(x*1.9-3.3,z*1.9+8.8),cn2=(x,z)=>0.6*vn(x*0.32+5.1,z*0.32-7.7)+0.4*vn(x*0.9+2.2,z*0.9+3.4);
const FW=[0,0];
const cloudAt=(x,z,g,o)=>{const s=S;o.kF=o.kC=o.kA=o.kN=o.kS=o.kT=0;o.fog=0;
  const pf=post(x,z),fq=s.fr?frQ(x,z):-99,H=topAt(x,z);
  /* the cold front: a band of cloud with rain turning to snow, snow showers behind it */
  if(s.fr&&fq>-2.4&&fq<0.9){o.kF=1.02*(1-smooth(-1.7,-2.4,fq))*(1-0.3*smooth(0.3,0.9,fq));o.bF=Math.max(g+0.12,0.75);o.tF=lerp(3.6,5.4,clamp(1-Math.abs(fq+0.7)/1.6,0,1));}
  else if(s.fr&&fq<=-2.4&&fq>-7){o.kC=0.45*smooth(-7,-3,fq);o.bC=Math.max(g+0.15,0.9);o.tC=o.bC+1.2+0.8*smooth(-7,-3,fq);}
  /* ahead of the front: altocumulus in the mild south-westerly */
  if(pf<0.4&&(!s.fr||fq>=0.9)){o.kA=0.5*(1-pf)*(s.t<1?1:smooth(9,3,fq));o.bA=Math.max(g+0.4,2.6);o.tA=o.bA+0.7;}
  if(pf<0.5)return o;
  /* Bise noire: an overcast deck from the low over northern Italy, thicker towards the south */
  if(s.NO>0.02){const la=geo.lat(z);o.kN=1.05*s.NO;o.bN=Math.max(g+0.12,lerp(1.5,1.0,s.NO));o.tN=Math.max(o.bN+0.4,2.3+1.4*s.NO+0.7*smooth(46.9,46.1,la));}
  /* cloud streets: in the channel under the inversion (the puffs come from streets(); here the cover for the reports) */
  if(s.CS>0.02){const jw=grd(JW,x,z),f=lerp(grd(F1,x,z),grd(F2,x,z),jw),k=s.CS*smooth(0.25,0.6,f)*DIS(x,z);if(k>0.01&&g<H-0.55){o.kS=0.75*k;o.bS=Math.max(g+0.25,H-0.6);o.tS=H-0.04;}}
  /* low stratus under the inversion, with gaps in the afternoon: the base is the condensation level of the mixed cold layer, about the same height
     everywhere, so the deck is thinner where the inversion is lower; in the morning without wind it sinks to the ground as fog */
  if(s.ST>0.02&&g<H-0.06){const vs=grd(VS,x,z),hole=s.HO*smooth(0.56,0.68,cn2(x,z));o.kT=s.ST*(1-0.95*vs)*(1-hole);o.tT=H;o.thT=Math.min(s.TH,0.5*(H-0.45));o.bT=Math.max(g+0.03,H-o.thT);
    if(s.FOG>0.02){vSurf(x,z,FW);const w=Math.hypot(FW[0],FW[1]),fk=s.FOG*(1-smooth(3,5.5,w));if(fk>0.05){o.bT=lerp(o.bT,g,fk);o.fog=fk;}}}
  return o;};
/* ---- stations: METAR airports and automatic weather stations ---- */
/* [code, name, lon, lat, m, exposure of the site, gust factor] */
const STN=[['LSGG','Genf',6.1089,46.2381,430,1.0,1.75],['LSZH','Zürich',8.5492,47.4647,432,0.95,1.8],['LSZB','Bern',7.4971,46.9141,510,0.9,1.9],
  ['LSMP','Payerne',6.9151,46.8432,447,1.0,1.8],['LSZG','Grenchen',7.4172,47.1816,430,1.0,1.8],['LSGC','Les Eplatures',6.7929,47.0838,1027,0.6,1.6],
  ['LSGS','Sitten',7.3267,46.2196,483,0.6,1.5],['LFSB','Basel-Mülhausen',7.5292,47.5896,270,1.0,1.7],
  ['','La Dôle',6.0994,46.4247,1670,1.0,1.45],['','Chasseral',7.0543,47.1318,1599,1.0,1.45],['','Changins',6.2275,46.4011,455,1.05,1.75],
  ['','Güttingen',9.2797,47.6022,440,1.0,1.7],['','Pilatus',8.2527,46.9787,2106,1.0,1.4]];
const stw=[0,0],SC={};
/* cover in eighths from a share of the sky */
const okt=k=>k<0.1?'':k<0.3?'FEW':k<0.55?'SCT':k<0.88?'BKN':'OVC';
const qv=v=>v>=9999?9999:v<800?Math.round(v/50)*50:v<5000?Math.round(v/100)*100:Math.round(v/1000)*1000;
/* weather at a station: wind from the model, temperature and humidity from the layers, clouds and weather from the scene */
const stWx=(st,s)=>{vSurf(st.x,st.z,stw);const u=stw[0]*st.ex,v=stw[1]*st.ex,kt=Math.hypot(u,v)*1.944,dir=(Math.atan2(-u,v)/DEG+360)%360;
  const y=st.el/1000,g=Math.max(M.gAt(st.x,st.z),0),H=topAt(st.x,st.z),pf=post(st.x,st.z),T=tProf(st.x,st.z,y),above=pf>0.5&&y>H+0.04;
  const gu=kt>=8?kt*st.gf:0;cloudAt(st.x,st.z,Math.min(g,y),SC);
  const ft=b=>Math.max(100,(b-y)*3281);let cl=[],wx='',vis=9999,Td=T-4;
  /* local share of the sky: the cover of a kind, a little less where the noise makes gaps */
  const sh=k=>clamp(k*(1.15-0.5*cn(st.x,st.z)),0,1);
  if(SC.kF>0.1){cl=[['BKN',ft(SC.bF)],['OVC',ft(SC.bF+1)]];const sn=T<1.5;wx=sn?'SN':'RA';vis=sn?2500:5000;Td=T-0.8;}
  else{
    if(SC.kC>0.12){cl.push([okt(sh(SC.kC)),ft(SC.bC),SC.kC>0.3?'TCU':'']);if(SC.kC>0.3){wx=T<1.5?'-SHSN':'-SHRA';vis=6000;}Td=T-2;}
    if(SC.kA>0.1){cl.push([okt(sh(SC.kA)),ft(SC.bA)]);Td=T-5;}
    if(SC.kN>0.1&&y<SC.tN){if(y>=SC.bN){cl=[['VV',100]];wx=T<0?'FZFG':'FG';vis=300;Td=T-0.2;}else{cl.push([okt(Math.min(1,1.1*SC.kN)),ft(SC.bN)]);if(SC.kN>0.6){wx='-SN';vis=qv(9000-6000*smooth(0.6,1,SC.kN));}Td=T-1.2;}}
    if(SC.kS>0.1&&y<SC.bS){cl.push([okt(SC.kS),ft(SC.bS)]);Td=T-4.5;}
    /* in the stratus or in fog: vertical visibility; a base just above the station: mist */
    if(SC.kT>0.1){if(SC.fog>0.75||(y>=SC.bT-0.02&&y<SC.tT)){cl=[['VV',100]];wx=T<0?'FZFG':'FG';vis=qv(SC.fog>0.75?lerp(500,150,smooth(0.75,1,SC.fog)):lerp(600,150,smooth(0.2,0.9,SC.kT)));Td=T-0.2;}
      else if(y<SC.bT){cl.push([okt(sh(SC.kT)),ft(SC.bT)]);Td=T-1.3;vis=7000;
        if(SC.bT-y<0.15){wx='BR';vis=qv(lerp(2000,5000,smooth(0.03,0.15,SC.bT-y)));Td=T-0.6;}
        else if(SC.thT>0.4&&SC.fog<0.3&&T<-1.5&&SC.kT>0.85&&!wx){wx='-SG';vis=5000;}}}
    else if(s.ST>0.5&&above){cl=[];Td=Math.min(T-11,-14);}
    if(above&&s.t>20&&!SC.kN&&!SC.kT)Td=Math.min(T-11,-14);
    if(!wx&&vis>=9999&&pf>0.5&&!above&&s.t>12)vis=s.ST>0.3?7000:9999;
  }
  cl=cl.filter(c=>c[0]).sort((a,b)=>a[1]-b[1]).slice(0,3);
  return {dir,kt,g:gu,T,Td:Math.min(Td,T),cl,wx,vis:qv(vis),Q:pres(st.x,st.z)};};

let G=null,PF,PN,PS,PT,PA,isoL,frontL,cur,secL,invL,fill,STA=[],LB={},zones={},lastSn=-1,lastLT=-9,lastCT=-9,lakeM=null;
const SRC=[],FLW=[],ST={},MET=[],CC={};
/* ---------- clouds ---------- */
const vv=[0,0];
/* layer cloud: flat puffs stacked about every 0.4 km, so that the top stays smooth */
const strat=(P,x,z,base,top,sh,rad,dz,ey)=>{const n=Math.max(1,Math.round((top-base)/(dz||0.45)));for(let i=0;i<n;i++){const y=base+(top-base)*(i+0.5)/n;P.add(x,y,z,rad||0.42,(top-base)/(2*n)+(ey==null?0.07:ey),rad||0.42,0.78+0.22*(i+1)/n,sh);}};
/* cloud streets: rows of cumulus that follow the Bise from the north-east, under the inversion; the rows draw together towards Lake Geneva and
   dissolve over the lake, where the cold air speeds up and sinks */
const streets=s=>{if(s.CS<0.05)return;
  for(const sd of ST.seeds){let x=sd[0],z=sd[1],f0=0;
    for(let k=0;k<130;k++){vSurf(x,z,vv,false);const sp=Math.hypot(vv[0],vv[1]);if(sp<2)break;const ux=vv[0]/sp,uz=vv[1]/sp;
      x+=ux*0.24;z+=uz*0.24;if(Math.abs(x)>XW-0.3||Math.abs(z)>ZW-0.3)break;const g=M.gAt(x,z),H=topAt(x,z),jw=grd(JW,x,z),f=lerp(grd(F1,x,z),grd(F2,x,z),jw);
      if(f<0.25||g>H-0.6)continue;f0+=0.24;const h=hsh(sd[2]*13.1+k*0.37,k*1.7+sd[2]);if(h>0.75*s.CS*smooth(0.25,0.55,f)*smooth(0.5,2.5,f0)*DIS(x,z))continue;
      const b=Math.max(g+0.25,H-0.6),t=H-0.04-0.12*hsh(k,sd[2]);PS.add(x,(b+t)/2,z,0.3,(t-b)/2+0.05,0.19,0.82+0.18*h,-Math.atan2(uz,ux));}}};
const clouds=s=>{
  PF.begin();PN.begin();PS.begin();PT.begin();PA.begin();SRC.length=0;
  for(const q of ST.cf){const x=q[0],z=q[1],g=q[2],r=q[3],c0=cn(x,z),cv=0.72*c0+0.28*r;cloudAt(x,z,g,CC);
    if(CC.kF>0.02&&cv<CC.kF){strat(PN,x,z,CC.bF,CC.tF,q[5]*3,0.5);if(q[4]<0.5)SRC.push([x,z,0.45,Math.min(CC.tF,3)]);continue;}
    if(CC.kC>0.02&&r<CC.kC){lkTower(PF,x,z,CC.bC,CC.tC,0.24,0,0);if(q[4]<0.5)SRC.push([x,z,0.3,Math.min(CC.tC,2.5)]);}
    if(CC.kA>0.02&&cv<CC.kA)PA.add(x+0.1*(q[4]-0.5),(CC.bA+CC.tA)/2,z,0.5,(CC.tA-CC.bA)/2,0.4,0.85+0.15*q[5],q[5]*3);
    /* the Bise noire covers the whole area: every other site, with larger puffs */
    if(CC.kN>0.02&&cv<CC.kN&&q[4]<0.55){strat(PN,x,z,CC.bN,CC.tN,q[5]*3,0.62,0.8);if(CC.kN>0.55&&q[4]<0.22)SRC.push([x,z,0.45,CC.bN+0.2]);}
    /* the puffs reach a little beyond their size: the top of the deck stays at the inversion */
    if(CC.kT>0.02&&cv<CC.kT*1.2){const tp=CC.tT-0.1-0.03*(q[4]-0.5),b=Math.min(CC.bT,tp-0.08);strat(PT,x,z,b,tp,q[5]*3,0.36,0.45,0.03);
      if(CC.thT>0.4&&CC.fog<0.3&&CC.kT>0.85&&q[4]<0.015)SRC.push([x,z,0.3,b+0.04]);}
  }
  streets(s);
  PF.end();PN.end();PS.end();PT.end();PA.end();
};
/* ---------- the scene ---------- */
const BIS={id:'bis',sky:['#3e5f82','#8ea7bd','#dfe5ea'],wave:[1,0.8],t:tt('Bise','Bise'),km:KM,
 dbg:{bisGx:gx,bisGz:gz,bisS:S,bisPres:pres,bisField:(f,lo,la)=>{const x=gx(lo),z=gz(la),o=[0,0];
   if(f==='sw'){vSurf(x,z,o);return Math.round((Math.atan2(-o[0],o[1])/DEG+360)%360/10)+'/'+Math.round(Math.hypot(o[0],o[1])*1.944);}
   if(f==='H')return Math.round(topAt(x,z)*1000);if(f==='g')return Math.round(M.gAt(x,z)*1000);if(f==='T')return Math.round(tProf(x,z,M.gAt(x,z))*10)/10;
   if(f==='f1')return Math.round(grd(F1,x,z)*100);if(f==='f2')return Math.round(grd(F2,x,z)*100);if(f==='jw')return Math.round(grd(JW,x,z)*100);if(f==='vs')return Math.round(grd(VS,x,z)*100);
   if(f==='rid')return Math.round(grd(RID,x,z)*100);if(f==='p')return Math.round(pres(x,z)*10)/10;return 0;},
  bisCloud:(lo,la)=>{const x=gx(lo),z=gz(la);return Object.assign({},cloudAt(x,z,M.gAt(x,z),{}));},bisStations:()=>STA.map(st=>Object.assign({n:st.n,id:st.id},stWx(st,S)))},
 top:7,fib:[5.5,6.8],exr:[0.2,1.4],ex:0.55,v0:'bis',keep:['bgel'],
 layers:[[tt('Bise','Bise'),[['bwolk',tt('Wolken','Clouds'),tt('Kaltfront, Bise noire, Wolkenstrassen, Hochnebel','Cold front, Bise noire, cloud streets, low stratus'),'bise','#e4e9ee',true,true],
   ['bnied',tt('Niederschlag','Precipitation'),tt('Regen und Schnee an der Front, leichter Schneefall bei Bise noire, Schneegriesel aus dem Hochnebel','Rain and snow at the front, light snow in the Bise noire, snow grains from the stratus'),'bise','#9fc3f0'],
   ['bwind',tt('Wind am Boden','Surface wind'),tt('Farbe nach Stärke in Knoten','Colour by speed in knots'),'bise','#ffd23f'],
   ['bstrom',tt('Strömung in der Höhe','Flow aloft'),tt('Die Bise an der Obergrenze der Kaltluft, darüber der Wind der freien Atmosphäre; im Schnitt Kaltluft, Inversion und Isentropen','The Bise at the top of the cold air, the wind of the free atmosphere above it; in the cross-section the cold air, the inversion and isentropes'),'bisekanal','#ffe9a8'],
   ['bflug',tt('Gefahren für die Fliegerei','Hazards to flying'),tt('Turbulenz in Bodennähe, Windscherung an der Inversion, Vereisung im Hochnebel','Turbulence near the ground, wind shear at the inversion, icing in the stratus'),'bisefliegen','#ff6b5a'],
   ['bsee',tt('Wellengang','Waves on the lakes'),tt('Schaumkronen auf den Seen ab rund 15 kt','Whitecaps on the lakes from about 15 kt'),'bise','#e6eef5',true],
   ['biso',tt('Isobaren und Kaltfront','Isobars and cold front'),tt('Druck auf Meereshöhe (QNH) alle 1 hPa, die Kaltfront mit Dreiecken in Zugrichtung','Pressure at sea level (QNH) every 1 hPa, the cold front with triangles pointing the way it moves'),'bisediagnose','#16223c',false]]],
  [tt('Grundlage','Basics'),[['bgel',tt('Gelände und Seen','Terrain and lakes'),tt('Echte Höhen (SRTM), Schneefallgrenze','Real heights (SRTM), snow line'),'bise','#7c9a5c'],
   ['bst',tt('Stationen und Wind','Stations and wind'),tt('Flugplätze und Messstationen, Pfeil zeigt den Wind','Airports and weather stations, the arrow shows the wind'),'bisediagnose','#ffffff'],
   ['bmetar',tt('METAR-Meldungen','METAR reports'),tt('Die Flugplatzmeldungen zur gewählten Zeit','The airport reports at the chosen time'),'bisediagnose','#ffd23f'],
   ['bsc',tt('Höhenskala FL und hPa','Altitude scale FL and hPa'),tt('ISA-Flugflächen bis FL200','ISA flight levels up to FL200'),'isa','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  bis:{t:tt('Übersicht','Overview'),c:[0,0.5,0.6],o:[-13,12,12],fit:6,topic:'bise',show:['bwolk','bnied','bwind','bsee','bgel','bst','bmetar','bsc','labels']},
  'bis-genf':{t:tt('Genfersee von Nordosten','Lake Geneva from the north-east'),ex:0.6,c:[gx(6.3),0.6,gz(46.36)],o:[4.6,3.4,-3.9],topic:'bisekanal',show:['bwolk','bwind','bsee','bflug','bgel','bst','labels']},
  'bis-jura':{t:tt('Jurasüdfuss und Neuenburgersee','Foot of the Jura and Lake Neuchâtel'),ex:0.6,c:[gx(7.0),0.7,gz(47.0)],o:[-1.6,3.6,7.2],topic:'bisekanal',show:['bwolk','bwind','bsee','bgel','bst','labels']},
  'bis-schnitt':{t:tt('Schnitt Jura–Mittelland–Alpen','Section Jura–Plateau–Alps'),ex:1.0,zoom:0.95,c:[gx(7.0),1.6,gz(46.85)],o:[13,1.4,0],sec:['we',gx(7.0)],topic:'hochnebel',show:['bwolk','bstrom','bflug','bgel','bsc','labels']},
  'bis-genfschnitt':{t:tt('Schnitt La Dôle–Genf–Salève','Section La Dôle–Geneva–Salève'),ex:1.1,zoom:0.6,c:[gx(6.15),1.2,gz(46.28)],o:[13,1.4,0],sec:['we',gx(6.15)],topic:'bisekanal',show:['bwolk','bstrom','bflug','bgel','bsc','labels']},
  'bis-karte':{t:tt('Bodenkarte','Surface chart'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,mb:'br',topic:'bisediagnose',show:['biso','bwind','bgel','bst','bmetar','labels']},
  'bis-sat':{t:tt('Satellitenbild','Satellite view'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'hochnebel',show:['bwolk','bgel','labels']},
  'bis-alpen':{t:tt('Nebelmeer von den Alpen','Sea of fog from the Alps'),ex:0.5,c:[gx(7.55),1.3,gz(47.05)],o:[0.6,1.5,7.4],topic:'hochnebel',show:['bwolk','bgel','bst','labels']}},
 vq:['bis','bis-genf','bis-jura','bis-schnitt','bis-genfschnitt','bis-karte','bis-sat','bis-alpen'],
 secs:[['we',tt('Nord–Süd-Schnitt Jura–Mittelland–Alpen, Blick nach Westen','North–south section Jura–Plateau–Alps, looking west')],['ns',tt('West–Ost-Schnitt, Blick nach Norden','West–east section, looking north')]],
 secC:m=>m==='we'?gx(7.0):gz(46.95),secD:()=>0.75,secLayers:['bstrom'],
 secDraw(){if(cur)cur.update();if(secL){secL.update();invL.update();fill.update();secLab();}if(PT)clouds(S);placeScale();},
 shadow:()=>G?[[G.land,G.lb],[G.sea,G.sb]]:[],
 tl:{t0:0,t1:72,def:51,rate:2.2,
  stages:[],
  apply(t){if(!PT)return;const s=pstate(t),full=!TL.play||Math.abs(t-lastCT)>=0.2;if(full){lastCT=t;clouds(s);labs(s);stations(s);}lines(s);
    if(secL&&sec.mode!=='off'){secL.update();invL.update();fill.update();secLab();}
    const sn=Math.round(s.sn*20)/20;if(sn!==lastSn){lastSn=sn;G.recolour((c,h,sl,x,z,n)=>lkColAlp(c,h,sl,n,sn));}
    if(Math.abs(t-lastLT)>=0.5){lastLT=t;lakeUp();}
    if(!anim)for(const p of FLW)p.update(0.0001);},
  cap(t,i){const s=S,hh=String(Math.floor(s.hour)).padStart(2,'0'),dp=pres(PTx,PTz)-pres(PGx,PGz);
   return `<b>${EN?'Hour':'Stunde'} ${Math.round(t)} · ${BIS.tl.stages[i].h}</b> ${EN?'Day':'Tag'} ${s.day}, ${hh} UTC · Δp ${EN?'Güttingen − Geneva':'Güttingen − Genf'} ${dp>0.05?'+':''}${fmt(dp,1)} hPa`;},
  when:t=>`${Math.round(t)} h`},
 build(){
  seed=5113;pstate(this.tlT!=null?this.tlT:51);
  G=demGround(L.bgel.g,M,{topic:'bise',col:(c,h,sl,x,z,n)=>lkColAlp(c,h,sl,n,0.8)});lastSn=0.8;
  cur=lkCurtain(L.bgel.g,M,'hochnebel');
  /* cloud sites, each with its own random numbers: x, z, ground, r and more */
  ST.cf=[];{const d=0.42;for(let z=-ZW+0.25;z<ZW;z+=d*0.87)for(let x=-XW+0.25;x<XW;x+=d){const px=x+rr(-0.12,0.12)+(Math.round(z/d)&1)*d/2,pz=z+rr(-0.1,0.1);
    if(Math.abs(px)>XW-0.2||Math.abs(pz)>ZW-0.2)continue;ST.cf.push([px,pz,M.gAt(px,pz),rnd(),rnd(),rnd()]);}}
  /* seeds of the cloud streets: across the channel north-east of Zürich and across the branch at the Hochrhein */
  ST.seeds=[];{const mk=(P,s0,d0,d1,st)=>{const a=along(P,s0/KM);for(let d=d0;d<=d1;d+=st){const o=d/KM;ST.seeds.push([a.x+a.tz*o,a.z-a.tx*o,rnd()*100]);}};
   mk(AX,45,-30,30,6.5);mk(AX,150,-22,22,6.5);mk(AXB,40,-12,12,6);}
  const g=L.bwolk.g;
  PF=pool(1500,g,'bise',[0.5,0],1);PN=pool(16000,g,'bise',[0.12,0],1);PS=pool(3200,g,'bise',[0.55,0],1);PT=pool(6000,g,'hochnebel',[0.05,0],1);PA=pool(1500,g,'bise',[0.3,0],1);
  /* hazards: turbulence near the ground at Lake Geneva and along the foot of the Jura, wind shear at the inversion, icing in the stratus */
  {const red=mBasic('#ff5a4a',0.2,{depthWrite:false}),ora=mBasic('#ffb03a',0.18,{depthWrite:false}),ice=mBasic('#6fd3ff',0.16,{depthWrite:false});
   const zone=(k,mat,lo,la,y,sx,sy,sz,rot,top)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,14),mat);m.scale.set(sx,sy,sz);m.position.set(gx(lo),y,gz(la));m.rotation.y=rot||0;L.bflug.g.add(m);tag(m,top||'bisefliegen',true);zones[k]=m;};
   /* turned about the vertical so that they lie along Lake Geneva, the foot of the Jura and the Plateau (north-east to south-west) */
   zone('turb',red,6.45,46.5,0.62,3.4,0.38,1.1,0.66);zone('turb2',red,7.3,47.12,0.55,2.6,0.32,0.9,0.45);
   zone('shear',ora,7.35,47.0,1.4,7.5,0.09,2.4,0.56);zone('ice',ice,7.9,47.2,1.1,8.5,0.2,2.6,0.5);}
  isoL=lkIso(L.biso.g,[112,75],'#16223c',0.95);frontL=mkFront();
  secL=lkSecLines(L.bstrom.g,LVS,yIs,'#ffe9a8',0.9);
  invL=lkSecLines(L.bstrom.g,[0],(x,z)=>{const g=M.gAt(x,z),H=topAt(x,z);return S.t>4&&H>g+0.03?H+0.012:g-0.4;},'#ff8c42',1);fill=mkFill();
  /* wind particles near the ground; aloft at the top of the cold air (lv 0) and in the free atmosphere (lv 1) */
  FLW.length=0;
  FLW.push(flowSys('bwind',2400,L.bwind.g,{s:'bis',k:1.2,slab:0.75,init:p=>{p.lv=0;},vel:(p,o)=>vSurf(p.x,p.z,o),y:p=>M.gAt(p.x,p.z)+0.1}));
  FLW.push(flowSys('bstrom',1500,L.bstrom.g,{s:'bis',k:1.2,slab:0.75,init:p=>{p.lv=sec.mode!=='off'?LVS[Math.floor(rnd()*LVS.length)]+rr(-0.05,0.05):(rnd()<0.65?0:1);},
    vel:(p,o)=>{if(sec.mode!=='off')return vLev(p.x,p.z,p.lv,p.y||p.lv,o);if(p.lv<0.5){vSurf(p.x,p.z,o,false);o[0]*=1.25;o[1]*=1.25;return o;}
      const a=(S.dirF+180)*DEG;o[0]=Math.sin(a)*S.UF;o[1]=-Math.cos(a)*S.UF;return o;},
    y:p=>sec.mode!=='off'?yIs(p.x,p.z,p.lv):p.lv<0.5?Math.max(topAt(p.x,p.z)-0.06,M.gAt(p.x,p.z)+0.1):Math.max(topAt(p.x,p.z)+0.7,2.3,M.gAt(p.x,p.z)+0.3),
    a:p=>{if(sec.mode!=='off')return 1;if(p.lv>0.5)return 0.5;const g=M.gAt(p.x,p.z),jw=grd(JW,p.x,p.z);return smooth(0.15,0.45,lerp(grd(F1,p.x,p.z),grd(F2,p.x,p.z),jw))*(g<topAt(p.x,p.z)-0.1?1:0.15);}}));
  lkPrecip('bnied',1600,L.bnied.g,SRC,(x,z)=>M.gAt(x,z),()=>S.fzl,(x,z,o)=>vSurf(x,z,o,false),0.9);
  /* whitecaps on the lakes: one streak per lake cell at most, along the wind */
  {const P=[];for(let o=0;o<M.nx*M.nz;o++)if(M.T[o]===1){const i=o%M.nx,k=(o-i)/M.nx;P.push([-XW+2*XW*i/(M.nx-1)+rr(-0.04,0.04),-ZW+2*ZW*k/(M.nz-1)+rr(-0.04,0.04),M.LK[M.lid[o]].lv,rnd(),rnd()]);}
   ST.lake=P;const gm=new THREE.CircleGeometry(1,10).rotateX(-Math.PI/2);lakeM=new THREE.InstancedMesh(gm,mBasic('#f2f6fa',0.62,{depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),P.length);
   lakeM.frustumCulled=false;lakeM.instanceMatrix.array.fill(0);L.bsee.g.add(lakeM);tag(lakeM,'bise',true);}
  STA=lkStations('bst','bisediagnose',STN,geo,M);STA.forEach((st,i)=>{st.ex=STN[i][5]||1;st.gf=STN[i][6]||1.7;});
  this.scaleObj=sceneScale('bsc',[50,100,150,200],7,-XW+0.6,-ZW+0.6);
  /* names */
  const nm=(t,lo,la,y,pri,top)=>addLabel(t,[gx(lo),y,gz(la)],'bgel',top||'bise',pri||2,'',null,60*K);
  nm('Genfersee',6.6,46.44,0.6,1);nm('Neuenburgersee',6.84,46.9,0.6);nm('Bielersee',7.17,47.08,0.6);nm('Bodensee',9.4,47.63,0.6);nm('Zürichsee',8.68,47.25,0.6);
  nm('Vierwaldstättersee',8.45,46.99,0.6);nm('Thunersee',7.73,46.69,0.7);nm('Mittelland',7.75,47.12,0.95,1);nm('Jura',6.5,46.78,1.8,1);nm('Berner Alpen',7.95,46.52,3.5,1);
  nm('Wallis',7.55,46.27,1.9);nm('Schwarzwald',8.15,47.72,1.4);nm('Napf',7.94,47.0,1.5);nm('Säntis',9.343,47.249,2.6);nm('Salève',6.2,46.12,1.5);nm('Moléson',7.02,46.55,2.0);
  nm('Lausanne',6.63,46.52,0.75);nm('Neuenburg',6.93,46.99,0.75);nm('Luzern',8.31,47.05,0.75);nm('Freiburg',7.16,46.8,0.85);nm('Besançon',6.02,47.24,0.55);nm('Belfort',6.86,47.64,0.65);
  /* in a section a label of the map shows only near the cut; the labels of the section itself (cs) always */
  const inSl=o=>{if(sec.mode==='off')return true;const d=o.p.x*sec.e[0]+o.p.z*sec.e[1];return d<=sec.c+0.05&&d>=sec.c-1.6;};
  const lab=(k,t,l,top,pri,vf,cs)=>{const o=addLabel(t,[0,0,0],l,top,pri,'');o.vf=cs?vf:()=>inSl(o)&&vf();LB[k]=o;return o;};
  lab('high','Hoch','labels','bise',1,()=>S.t>=5);lab('low','Tief','labels','bise',1,()=>S.ns>0.9);lab('front','Kaltfront','labels','bise',1,()=>S.fr&&S.xf>-15&&S.xf<15);
  lab('bise','Bise','bwind','bise',0.5,()=>S.UB>5&&S.t>8);lab('gap','Düse am Genfersee','bwind','bisekanal',1,()=>S.UB>8&&S.t>8);
  lab('foot','Bise am Jurafuss','bwind','bisekanal',2,()=>S.UB>8&&S.t>8);lab('burg','Burgundische Pforte','bwind','bisekanal',2,()=>S.UB>6&&S.t>8);
  lab('vs','Windstill im Wallis','bwind','bisekanal',2,()=>S.UB>6&&S.t>8);lab('waves','Wellengang auf dem Genfersee','bsee','bise',2,()=>S.UB>9&&S.t>8);
  lab('noire','Bise noire','bwolk','bise',0.5,()=>S.NO>0.5);lab('streets','Wolkenstrassen','bwolk','bise',0.5,()=>S.CS>0.5);
  lab('st','Hochnebel','bwolk','hochnebel',0.5,()=>S.ST>0.5);lab('sun','Sonnig über dem Nebel','bwolk','hochnebel',2,()=>S.ST>0.6);
  lab('holes','Löcher im Hochnebel','bwolk','hochnebel',2,()=>S.HO>0.25);lab('fog','Nebel','bwolk','hochnebel',0.5,()=>S.FOG>0.5);
  lab('turb','Turbulenz in Bodennähe','bflug','bisefliegen',1,()=>zones.turb.visible);lab('shear','Windscherung an der Inversion','bflug','bisefliegen',2,()=>zones.shear.visible);
  lab('ice','Vereisung im Hochnebel','bflug','bisefliegen',2,()=>zones.ice.visible);
  lab('inv','Inversion','bstrom','hochnebel',1,()=>sec.mode!=='off'&&S.t>12,1);lab('layer','Kalte Bisenschicht','bstrom','bisekanal',1,()=>sec.mode!=='off'&&S.t>8&&S.UB>4,1);
  LB.gap.p.set(gx(6.33),0.95,gz(46.4));LB.foot.p.set(gx(7.45),1.0,gz(47.2));LB.burg.p.set(gx(6.75),1.0,gz(47.5));LB.vs.p.set(gx(7.5),1.3,gz(46.27));
  LB.waves.p.set(gx(6.52),0.62,gz(46.42));LB.sun.p.set(gx(7.75),2.3,gz(47.12));LB.noire.p.set(gx(7.3),3.4,gz(46.78));LB.streets.p.set(gx(7.6),1.9,gz(47.1));
  /* a gap in the stratus: the place in the Plateau where the noise of the gaps is largest */
  {let best=-1,bx=0,bz=0;for(const q of ST.cf){const x=q[0],z=q[1];if(q[2]>0.62||grd(JW,x,z)>0.3||grd(VS,x,z)>0.2||grd(F1,x,z)<0.3)continue;const v=cn2(x,z);if(v>best){best=v;bx=x;bz=z;}}ST.hole=[bx,bz];}
 },
 frame(dt,now){if(!G||S.t<0)return;isoUp();lkMBox.set(MET,L.bmetar.on&&SCN==='bis');if(L.bsee.on!==lakeOn){lakeOn=L.bsee.on;lakeUp();}}
};
let lakeOn=true;
/* whitecaps where the wind over a lake is strong */
const lakeUp=()=>{if(!lakeM)return;const A=lakeM.instanceMatrix.array;A.fill(0);if(!L.bsee.on){lakeM.instanceMatrix.needsUpdate=true;return;}
  let i=0;for(const q of ST.lake){vSurf(q[0],q[1],vv,false);const w=Math.hypot(vv[0],vv[1])*S.sf/0.8;if(q[3]>0.85*smooth(6.5,13,w))continue;
    const a=Math.atan2(vv[1],vv[0]),cs=Math.cos(a),sn=Math.sin(a),l=0.11+0.09*q[4],c=0.028,o=i*16;i++;
    A[o]=l*cs;A[o+2]=l*sn;A[o+5]=1;A[o+8]=-c*sn;A[o+10]=c*cs;A[o+12]=q[0];A[o+13]=q[2]+0.004;A[o+14]=q[1];A[o+15]=1;}
  lakeM.instanceMatrix.needsUpdate=true;};
/* the cold layer on the cut: from the ground to the inversion, coloured by the wind speed */
const FC={};
const mkFill=()=>{const N=320,idx=[];for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
  const g=geoFrom(new Float32Array((N+1)*6),idx,new Float32Array((N+1)*6)),pos=g.attributes.position.array,col=g.attributes.color.array,
    m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.45,side:THREE.DoubleSide,depthWrite:false}));
  m.visible=false;m.frustumCulled=false;m.renderOrder=2;L.bstrom.g.add(m);tag(m,'bisekanal',true);const c=[0,0,0],o=[0,0];
  return {m,update(){if(sec.mode==='off'||S.t<4){m.visible=false;return;}const G=secSeg();m.visible=true;
    for(let i=0;i<=N;i++){const s=G.s0+(G.s1-G.s0)*i/N,x=G.ox+s*G.r[0]-G.e[0]*0.008,z=G.oz+s*G.r[1]-G.e[1]*0.008,g0=M.gAt(x,z),k=i*6;
      /* up to the inversion, or up to the base of the stratus, so that the deck itself stays white */
      cloudAt(x,z,g0,FC);const H=Math.max(Math.min(topAt(x,z),FC.kT>0.3?FC.bT:99),g0);
      pos[k]=x;pos[k+1]=g0;pos[k+2]=z;pos[k+3]=x;pos[k+4]=H;pos[k+5]=z;vSurf(x,z,o,false);ktCol(Math.hypot(o[0],o[1])*1.944*1.15,c);
      col[k]=c[0];col[k+1]=c[1];col[k+2]=c[2];col[k+3]=c[0]*0.85+0.15;col[k+4]=c[1]*0.85+0.15;col[k+5]=c[2]*0.85+0.15;}
    g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;g.computeBoundingSphere();}};};
/* the cold front on the chart: a blue line with triangles on the side it moves to, laid over the ground; the domain clips it */
const mkFront=()=>{const N=240,NP=40,b=(N+1)*2,pos=new Float32Array((b+NP*3)*3),idx=[];
  for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}for(let j=0;j<NP;j++)idx.push(b+j*3,b+j*3+1,b+j*3+2);
  const g=geoFrom(pos,idx),m=new THREE.Mesh(g,mBasic('#2f6fd6',1,{polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));
  m.frustumCulled=false;m.visible=false;L.biso.g.add(m);tag(m,'bisediagnose');
  const T=[-FN[1],FN[0]],W=0.07,L0=-40,L1=40,yAt=(x,z)=>M.gAt(x,z)+0.1;
  return {m,update(){if(!S.fr){m.visible=false;return;}m.visible=true;const p=g.attributes.position.array,ox=S.xf*FN[0],oz=S.xf*FN[1];
    for(let i=0;i<=N;i++){const s=L0+(L1-L0)*i/N,x=ox+T[0]*s,z=oz+T[1]*s,y=yAt(x,z),k=i*6;
      p[k]=x-FN[0]*W;p[k+1]=y;p[k+2]=z-FN[1]*W;p[k+3]=x+FN[0]*W;p[k+4]=y;p[k+5]=z+FN[1]*W;}
    for(let j=0;j<NP;j++){const s=L0+(j+0.5)*(L1-L0)/NP,x=ox+T[0]*s,z=oz+T[1]*s,y=yAt(x,z),k=(b+j*3)*3,hb=0.22,ah=0.34;
      p[k]=x-T[0]*hb;p[k+1]=y;p[k+2]=z-T[1]*hb;p[k+3]=x+T[0]*hb;p[k+4]=y;p[k+5]=z+T[1]*hb;p[k+6]=x+FN[0]*ah;p[k+7]=y;p[k+8]=z+FN[1]*ah;}
    g.attributes.position.needsUpdate=true;g.computeBoundingSphere();}};};
/* stages of the timeline */
const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
BIS.tl.stages=[
 st(0,'Vor der Kaltfront','Ahead of the cold front','Über der Schweiz weht schwacher Südwestwind, die Luft ist mild. Von Nordosten nähert sich eine Kaltfront. Über Norddeutschland baut sich ein Hoch auf, über dem Mittelmeer ist der Druck tief.',
  'A light south-westerly blows over Switzerland and the air is mild. A cold front approaches from the north-east. A high builds over northern Germany, and the pressure is low over the Mediterranean.'),
 st(4,'Kaltfront aus Nordosten','Cold front from the north-east','Die Kaltfront zieht von Nordosten nach Südwesten über das Mittelland. Hinter ihr dreht der Wind auf Nordost und frischt auf, die Temperatur fällt um mehrere Grad. An der Front geht der Regen in Schnee über.',
  'The cold front crosses the Swiss Plateau from north-east to south-west. Behind it the wind veers to north-east and freshens, and the temperature drops by several degrees. At the front the rain turns to snow.'),
 st(11,'Bise noire','Bise noire','Ein Tief über Norditalien bringt eine dichte Wolkendecke. Unter ihr weht die Bise kräftig, es schneit leicht bis in die Niederungen: Bise noire, die schwarze Bise.',
  'A low over northern Italy brings a thick cloud deck. Beneath it the Bise blows strongly and light snow falls down to low levels: the Bise noire, the black Bise.'),
 st(24,'Bisensturm am Nachmittag','Bise gale in the afternoon','Das Tief zieht ab, die Wolkendecke löst sich auf. Zwischen dem Hoch im Norden und dem tiefen Druck im Süden weht die Bise am Nachmittag am stärksten, am Genfersee mit Böen um 45 kt. Über dem Mittelland ziehen Wolkenstrassen.',
  'The low moves away and the cloud deck breaks up. Between the high to the north and the low pressure to the south the Bise is strongest in the afternoon, with gusts around 45 kt at Lake Geneva. Cloud streets drift over the Plateau.'),
 st(33,'Hochnebel unter der Inversion','Low stratus under the inversion','In der Nacht bildet sich unter der Inversion eine geschlossene Hochnebeldecke. Darüber ist es klar, trocken und milder. Unter dem Nebel weht die Bise weiter, in der Nacht etwas schwächer.',
  'During the night a closed deck of low stratus forms under the inversion. Above it the air is clear, dry and milder. Under the stratus the Bise keeps blowing, a little weaker at night.'),
 st(48,'Zweiter Höhepunkt','Second peak','Am Nachmittag frischt die Bise wieder auf. Je stärker sie weht, desto höher reicht der Hochnebel: am Genfersee bis über 1500 m. Jura und Alpen ragen in die Sonne. Am Nachmittag gibt es einzelne Löcher in der Decke.',
  'In the afternoon the Bise freshens again. The stronger it blows, the higher the stratus reaches: above 1500 m at Lake Geneva. The Jura and the Alps rise into the sunshine. A few gaps open in the deck in the afternoon.'),
 st(60,'Die Bise lässt nach','The Bise eases','Der Druckunterschied nimmt ab, die Bise wird schwächer. Die Obergrenze des Hochnebels sinkt.',
  'The pressure difference decreases and the Bise weakens. The top of the stratus sinks.'),
 st(66,'Nebel am Morgen','Fog in the morning','Der Wind lässt nach: Die Hochnebeldecke sinkt ab und liegt am Morgen vielerorts als Nebel auf, zuerst in Basel, Zürich und am Bodensee, dann auch in Bern und Grenchen. Nur am Genfersee hält die schwache Bise die Decke vom Boden fern. Über rund 1000 m ist es sonnig.',
  'The wind eases: the stratus sinks and lies on the ground as fog in many places in the morning, first at Basel, Zurich and Lake Constance, then also at Bern and Grenchen. Only at Lake Geneva does the weak Bise keep the deck off the ground. Above about 1000 m it is sunny.')];
/* lines and labels that follow the time */
let isoT=-1;
const isoUp=()=>{if(L.biso.on&&isoT!==S.t){isoT=S.t;isoL.update(pres,1000,1040,1,(x,z)=>M.gAt(x,z)+0.06);frontL.update();}};
const lines=s=>{
  isoUp();
  const on=s.UB>8&&s.t>8;zones.turb.visible=on;zones.turb2.visible=on;
  {const m=zones.shear,H=topAt(gx(7.35),gz(47.0));m.visible=s.DT>3&&s.UB>6;m.position.y=H+0.06;}
  {const m=zones.ice,x=gx(7.9),z=gz(47.2),H=topAt(x,z),b=H-s.TH;m.visible=s.ST>0.5;m.position.y=(H+b)/2;m.scale.y=Math.max(0.08,(H-b)/2);}
};
const MXP=[[6.25,46.38],[6.4,46.49],[6.13,46.24],[6.55,46.55]].map(([lo,la])=>[gx(lo),gz(la)]);
const labs=s=>{
  const set=(o,t)=>{if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}};
  {const x=gx(8.6),z=gz(47.66);LB.high.p.set(x,2.6,z);set(LB.high,`${EN?'High to the north':'Hoch im Norden'} · ${Math.round(pres(x,z))} hPa`);}
  {const x=gx(8.9),z=gz(46.03);LB.low.p.set(x,2.6,z);set(LB.low,`${EN?'Low over northern Italy':'Tief über Norditalien'} · ${Math.round(pres(x,z))} hPa`);}
  if(s.fr){const z=gz(46.95),x=(s.xf-z*FN[1])/FN[0];const xx=clamp(x,-XW+1,XW-1),zz=(s.xf-xx*FN[0])/FN[1];LB.front.p.set(xx,3.6,clamp(zz,-ZW+1,ZW-1));}
  /* the strongest wind on the north shore of Lake Geneva */
  {const o=[0,0];let mx=0;for(const [x,z] of MXP){vSurf(x,z,o);mx=Math.max(mx,Math.hypot(o[0],o[1]));}set(LB.bise,`Bise · ${Math.round(mx*1.944)} kt`);LB.bise.p.set(gx(6.5),1.35,gz(46.56));}
  {const x=gx(7.6),z=gz(47.15),H=topAt(x,z);LB.st.p.set(x,H+0.12,z);set(LB.st,`${EN?'Low stratus · top':'Hochnebel · Obergrenze'} ${Math.round(H*10)*100} m`);}
  {const [x,z]=ST.hole;LB.holes.p.set(x,topAt(x,z)+0.1,z);}
  {const x=gx(7.42),z=gz(46.96);LB.fog.p.set(x,M.gAt(x,z)+0.35,z);}
  {const x=gx(7.55),z=gz(47.18);LB.shear.p.set(x,topAt(x,z)+0.3,z);LB.ice.p.set(gx(8.25),topAt(gx(8.25),gz(47.3))-0.05,gz(47.3));LB.turb.p.set(gx(6.4),0.95,gz(46.53));}
};
/* labels on the cut: the inversion and the cold layer */
const secLab=()=>{if(sec.mode==='off'){if(PT)labs(S);return;}const we=sec.mode==='we',c=sec.c-0.06;
  const at=(o,a,b,dy)=>{const x=we?c:gx(a),z=we?gz(b):c,g=M.gAt(x,z);o.p.set(x,dy<0?g+0.3:Math.max(topAt(x,z),g)+dy,z);};
  const gf=Math.abs(sec.c-gx(6.15))<1;at(LB.inv,we?0:7.6,we?(gf?46.27:46.9):0,0.22);at(LB.layer,we?0:7.3,we?(gf?46.32:46.78):0,-1);
  /* the stratus and the hazards on the cut */
  at(LB.st,we?0:7.9,we?(gf?46.36:46.68):0,0.1);{const H=LB.st.p.y-0.1,t=`${EN?'Low stratus · top':'Hochnebel · Obergrenze'} ${Math.round(H*10)*100} m`;if(LB.st.el.textContent!==t){LB.st.el.textContent=t;LB.st.w=0;}}at(LB.shear,we?0:7.25,we?(gf?46.24:46.64):0,0.5);
  {const x=we?c:gx(8.1),z=we?gz(gf?46.3:46.92):c,H=topAt(x,z);LB.ice.p.set(x,H-0.5*Math.min(S.TH,0.5*(H-0.45)),z);}};
/* stations: arrows, labels and METAR */
const stations=s=>{MET.length=0;
  STA.forEach((st,i)=>{const w=stWx(st,s);STA.wind(i,w.dir,w.kt);
    const rh=Math.round(100*Math.exp(17.62*w.Td/(243.12+w.Td))/Math.exp(17.62*w.T/(243.12+w.T)));
    const wt=w.kt<2?(EN?'calm':'still'):`${String(Math.round(w.dir/10)*10||360).padStart(3,'0')}° ${Math.round(w.kt)} kt${w.g&&w.g-w.kt>=10?' G'+Math.round(w.g):''}`;
    const tx=`${st.id?st.nm+' · '+st.id:st.nm} · ${wt} · ${fmt(w.T,0)} °C${st.id?'':' · '+rh+' %'}`;if(st.lab.el.textContent!==tx){st.lab.el.textContent=tx;st.lab.w=0;}
    if(st.id)MET.push(lkMetar({id:st.id,day:10,h:12+s.t,dir:w.dir,kt:w.kt,g:w.g,vis:w.vis,wx:w.wx,cl:w.cl,T:w.T,Td:w.Td,Q:w.Q}));});
  lkMBox.set(MET,L.bmetar.on&&SCN==='bis');
};
regScene(BIS);
}
