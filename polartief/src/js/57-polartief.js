/* ---------- special scene: polar low over the Barents Sea, from the cold-air outbreak to the landfall in Troms ---------- */
/* 1 unit = 32 km, map centred on 19.5° E 72.4° N (sinusoidal projection), real coastlines (54-kueste.js, KUESTE_N).
   Arctic air from the sea ice crosses a sea of +2 to +5 °C. Under a cold low aloft (500 hPa −42 °C) a small, intense low forms,
   gets an eye and reaches the coast of Troms after about a day, then fills over land. Values after the European Polar Low
   Working Group, Rasmussen and Turner (2003) and EUMETrain: 200–1000 km across, wind above 15 m/s, 5–20 hPa below the
   surroundings, life under two days, sea temperature minus 500 hPa temperature above about 40–43 K. The ice edge is that of
   a cold March, the hours count from the start of the cold-air outbreak. */
{
Object.assign(LBL_EN,{'Barentssee':'Barents Sea','Europäisches Nordmeer':'Norwegian Sea','Bjørnøya':'Bjørnøya (Bear Island)','Nordkap':'North Cape',
 'Lyngenalpen':'Lyngen Alps','Finnmarksvidda':'Finnmarksvidda','Meereis':'Sea ice','Eisrand':'Ice edge','Arktischer Seerauch':'Arctic sea smoke',
 'Wolkenstrassen':'Cloud streets','Offene Zellen':'Open cells','Kaltluftausbruch':'Cold-air outbreak','Wärmefluss aus dem Meer':'Heat flux from the sea',
 'Polartief':'Polar low','Auge':'Eye','Augenwand':'Eyewall','Spiralband':'Spiral band','Komma-Wolke':'Comma cloud','Schneeschauer an der Küste':'Snow showers on the coast',
 'Höhenkaltluft':'Cold air aloft','Landfall':'Landfall','Goliat (Ölfeld)':'Goliat (oil field)','Starker Schneefall':'Heavy snow','Meer':'Sea','Sturm':'Gale'});
const KM=32,LON0=19.5,LAT0=72.4,DEG=Math.PI/180,CZ=111.5/KM,TAU=6.2832;
const mz=la=>-(la-LAT0)*CZ,latOf=z=>LAT0-z/CZ,mx=(lo,la)=>(lo-LON0)*111.32*Math.cos(la*DEG)/KM,lonOf=(x,z)=>LON0+x*KM/(111.32*Math.cos(latOf(z)*DEG));
/* the cold air comes from 25° (north-north-east): downwind and across-wind directions (x east, z south), and the turn of a puff along the wind */
const WX=-Math.sin(25*DEG),WZ=Math.cos(25*DEG),PX=WZ,PZ=-WX,ROTW=Math.atan2(WX,WZ);
/* ice edge (latitude by longitude) of a cold March: the West Spitsbergen Current keeps the west open far to the north */
const ICE=[[0,76.7],[8,76.3],[14,75.85],[18,75.45],[22,75.15],[26,74.9],[30,74.62],[34,74.38],[38,74.12],[44,73.8]];
const iceLat=lo=>{let i=1;while(i<ICE.length-1&&lo>ICE[i][0])i++;const a=ICE[i-1],b=ICE[i];return a[1]+(b[1]-a[1])*(lo-a[0])/(b[0]-a[0])+0.1*Math.sin(lo*0.83+1.3)+0.06*Math.sin(lo*2.1);};
const onIce=(x,z)=>latOf(z)>iceLat(lonOf(x,z));
/* 1 on the pack ice, floes in the marginal ice zone south of the edge, 0 on open water */
const iceF=(x,z)=>{const d=latOf(z)-iceLat(lonOf(x,z));if(d>0)return 1;if(d<-0.38)return 0;return vn(x*6.5+3.1,z*6.5)>0.3+0.55*(-d/0.38)?0.8:0;};
/* ---- the life of the low (hours): track, strength, eye, organisation, comma stage, cloud tops, cold-air outbreak, coastal snow, size ---- */
const TRK=[[4,21.3,74.1],[8,20.8,73.5],[12,20.2,72.85],[16,19.7,72.1],[20,19.45,71.3],[24,19.75,70.3],[28,20.3,69.85],[32,20.95,69.5],[36,21.7,69.25]];
const trkAt=t=>{const T=TRK,n=T.length;t=clamp(t,T[0][0],T[n-1][0]);let i=0;while(i<n-2&&t>T[i+1][0])i++;
  const p0=T[Math.max(0,i-1)],p1=T[i],p2=T[i+1],p3=T[Math.min(n-1,i+2)],u=(t-p1[0])/(p2[0]-p1[0]),cr=(a,b,c,d)=>0.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);
  return [cr(p0[1],p1[1],p2[1],p3[1]),cr(p0[2],p1[2],p2[2],p3[2])];};
const STRK=[[3,0],[6,0.12],[10,0.42],[14,0.78],[18,1],[22,0.95],[24,0.82],[26,0.55],[29,0.3],[33,0.1],[36,0]],
  EYEK=[[13,0],[16,0.7],[18,1],[22,0.85],[24,0.35],[25.5,0]],ORGK=[[4,0],[8,0.3],[12,0.65],[16,1],[24,1],[27,0.6],[31,0.25],[36,0.05]],
  COMK=[[3,0],[5,0.6],[8,1],[11,0.75],[14,0.25],[16,0]],TOPK=[[0,3.3],[6,3.8],[12,4.6],[18,5.4],[24,5.1],[28,4.3],[36,3.2]],
  CAOK=[[0,1],[26,1],[32,0.8],[36,0.65]],CSTK=[[21,0],[24,1],[30,0.85],[36,0.55]],RADK=[[4,80],[10,130],[16,170],[22,185],[28,160],[36,110]];
const negT=v=>(v<0?'−':'+')+Math.abs(Math.round(v));
/* ---- state at one moment ---- */
const S={t:-1};
/* surface pressure (hPa): a gradient for the north-north-easterly flow and the low */
const pbg=(x,z)=>1007-0.45*(0.906*x+0.423*z);
const pres=(x,z)=>pbg(x,z)-S.dp*Math.exp(-((x-S.lx)**2+(z-S.lz)**2)/9.5);
const pstate=t=>{const s=S;s.t=t;s.str=kf(STRK,t);s.eye=kf(EYEK,t);s.org=kf(ORGK,t);s.com=kf(COMK,t);s.top=kf(TOPK,t);s.cao=kf(CAOK,t);s.cst=kf(CSTK,t);s.rs=kf(RADK,t)/KM;
  const p=trkAt(t);s.lo=p[0];s.la=p[1];s.lx=mx(p[0],p[1]);s.lz=mz(p[1]);
  s.vc=10*s.cao;s.vm=s.str>0.02?2+19*s.str:0;s.dp=21*s.str;s.pc=pbg(s.lx,s.lz)-s.dp;s.wmax=s.vm+0.75*s.vc;s.Re=0.7+0.3*(1-s.eye);
  /* the cold low aloft comes from the north-north-west and lies over the surface low once it is mature */
  const k=1-smooth(5,16,t),b=Math.max(0,4-t);s.ux=s.lx-1.6*k-0.25*b;s.uz=s.lz-2.4*k-0.55*b;s.t500=-42+4*smooth(26,36,t);
  return s;};

let G=null,MASK=null,MB=null,PS=null,PC,PA,PF,ST={},EW,BD,CM,FL,SH,CS,isoL,trkP,trkF,trkM,lens,ring,SB0=null,FN=null,ICEV=null,LB={},lastF=-99,lastFT=0;
const MW=672,MH=448,NE=24,SRC=[];let bandAt=null;
const samp=(A,x,z)=>{if(!A)return 0;const fx=clamp((x+XW)/(2*XW)*MW-0.5,0,MW-1.001),fz=clamp((z+ZW)/(2*ZW)*MH-0.5,0,MH-1.001),xa=Math.floor(fx),za=Math.floor(fz),ax=fx-xa,az=fz-za,o=za*MW+xa;
  return lerp(lerp(A[o],A[o+1],ax),lerp(A[o+MW],A[o+MW+1],ax),az);};
const landAt=(x,z)=>samp(MASK,x,z),inlandAt=(x,z)=>samp(MB,x,z);
/* relief (km): the alpine coast of Troms with the Lyngen Alps, glaciers on Øksfjordjøkelen and Seiland, the plateau of Finnmark */
const relief=(x,z)=>{const m=landAt(x,z);if(m<0.45)return 0;const lo=lonOf(x,z),la=latOf(z),il=inlandAt(x,z),inl=smooth(0.45,0.95,il);
  if(la>73.5)return 0.45*inl*(0.45+0.55*fbm(x*3+1,z*3));
  const A=lerp(1.2,0.38,smooth(21.6,24.2,lo))-0.08*smooth(27,30,lo)+0.85*Math.exp(-(((lo-20.25)/0.3)**2)-(((la-69.72)/0.2)**2))
    +0.4*Math.exp(-(((lo-22)/0.35)**2)-(((la-70.15)/0.12)**2))+0.35*Math.exp(-(((lo-23.2)/0.3)**2)-(((la-70.42)/0.1)**2));
  const rdg=1-Math.abs(2*fbm(x*1.5+11,z*1.5)-1),n=fbm(x*2.3+3,z*2.3),vid=0.32*smooth(22.4,23.4,lo)*(1-smooth(28,29.5,lo))*smooth(0.6,0.95,il)*(1-smooth(70,70.4,la));
  return Math.max(vid*(0.85+0.3*n),A*inl*(0.2+0.8*Math.pow(rdg,1.7))*(0.7+0.6*n));};
/* coarse grids: fetch over open water upwind to the ice edge (units, −1 on the ice), ground height */
const NXg=84,NZg=56,gx=i=>-XW+2*XW*i/NXg,gz=k=>-ZW+2*ZW*k/NZg,FG=new Float32Array((NXg+1)*(NZg+1)),HGG=new Float32Array((NXg+1)*(NZg+1));
const gI=(F,x,z)=>{const fi=clamp((x+XW)/(2*XW)*NXg,0,NXg-0.001),fk=clamp((z+ZW)/(2*ZW)*NZg,0,NZg-0.001),i=Math.floor(fi),k=Math.floor(fk),o=k*(NXg+1)+i,u=fi-i,v=fk-k;
  return lerp(lerp(F[o],F[o+1],u),lerp(F[o+NXg+1],F[o+NXg+2],u),v);};
const fetchAt=(x,z)=>gI(FG,x,z),gH=(x,z)=>gI(HGG,x,z);
/* top of the convective boundary layer (km): it grows from about 300 m at the ice edge to over 2 km after 400 km over open water */
const blTop=f=>0.3+2.0*(1-Math.exp(-f/7));
/* wind in 500 m (m/s), o[0] to the east, o[1] to the south: the cold-air outbreak and the cyclonic vortex with some inflow */
const wnd=(x,z,o)=>{const s=S;let k=1;if(fetchAt(x,z)<0)k=0.55;const m=landAt(x,z);if(m>0.5)k*=0.45;
  let u=WX*s.vc*k,v=WZ*s.vc*k;
  if(s.vm>0.1){const dx=x-s.lx,dz=z-s.lz,r=Math.hypot(dx,dz)+1e-3,Rm=1.15,vt=s.vm*(r<Rm?r/Rm:Math.pow(Rm/r,0.62))*Math.exp(-((r/(s.rs*1.5))**2))*(m>0.5?0.6:1);
    u+=vt*(dz/r)-0.3*vt*dx/r;v+=-vt*(dx/r)-0.3*vt*dz/r;}
  o[0]=u;o[1]=v;return o;};
/* contour lines of a field on the coarse grid (marching squares) */
const contour=(F,lev,out,n,yOf)=>{
  for(let k=0;k<NZg;k++)for(let i=0;i<NXg;i++){const o=k*(NXg+1)+i,a=F[o],b=F[o+1],c=F[o+NXg+2],d=F[o+NXg+1];
    const s=(a>lev?1:0)|(b>lev?2:0)|(c>lev?4:0)|(d>lev?8:0);if(s===0||s===15)continue;
    const P=[],e=(fp,fq,x0,z0,x1,z1)=>{const u=(lev-fp)/(fq-fp);P.push([lerp(x0,x1,u),lerp(z0,z1,u)]);};
    const x0=gx(i),x1=gx(i+1),z0=gz(k),z1=gz(k+1);
    if((s&1)!==((s>>1)&1))e(a,b,x0,z0,x1,z0);if(((s>>1)&1)!==((s>>2)&1))e(b,c,x1,z0,x1,z1);if(((s>>2)&1)!==((s>>3)&1))e(c,d,x1,z1,x0,z1);if(((s>>3)&1)!==(s&1))e(d,a,x0,z1,x0,z0);
    for(let j=0;j+1<P.length;j+=2){if(n+6>out.length)return n;out[n++]=P[j][0];out[n++]=yOf(P[j][0],P[j][1]);out[n++]=P[j][1];out[n++]=P[j+1][0];out[n++]=yOf(P[j+1][0],P[j+1][1]);out[n++]=P[j+1][1];}}
  return n;};

/* ---------- clouds ---------- */
/* a snow shower (cumulonimbus): a stack of puffs whose top spreads a little as it glaciates */
const tower=(x,z,b0,top,r)=>{const n=Math.max(2,Math.round((top-b0)/0.42));
  for(let i=0;i<=n;i++){const k=i/n,y=b0+0.18+(top-b0-0.4)*k,rk=r*(1.12-0.32*k)*(0.85+0.3*hsh(x*7.1+i,z*5.3));PC.add(x+0.06*k,y,z,rk,0.3,rk,0.62+0.38*k,0);}
  PC.add(x+0.1,top-0.12,z,r*1.45,0.2,r*1.25,1,0);};
/* streets and cells give way to the circulation of the low */
const supp=(x,z,s)=>{if(s.org<0.02&&s.com<0.02)return 1;const d=Math.hypot(x-s.lx,z-s.lz),R=s.rs;return 1-Math.max(s.org*0.95,s.com*0.8)*(1-smooth(R*0.55,R*1.05,d));};
const vortex=s=>{
  if(s.str<0.03&&s.com<0.03)return;
  const cx=s.lx,cz=s.lz,top=s.top,R=s.rs,org=s.org,jit=(1-org)*1.1,rB=0.35*s.t,rE=1.25*s.t,Re=s.Re,lf=(x,z)=>landAt(x,z)>0.5;
  /* eyewall: a ring of showers around the clear eye */
  const ew=smooth(0.3,0.75,org)*smooth(0.2,0.6,s.str);
  if(ew>0.03)for(const q of EW){if(q[0]>ew*1.05)continue;const a=q[1]*TAU+rE,r=Re+0.14+0.14*q[2],x=cx+Math.cos(a)*r,z=cz-Math.sin(a)*r;let tp=top*(0.86+0.14*q[3]);if(lf(x,z))tp*=0.8;
    tower(x,z,0.45,tp,0.19+0.05*q[4]);SRC.push([x,z,0.28,tp]);}
  /* before the eye clears, the centre is a dense cluster of showers */
  const fill=(1-s.eye)*smooth(0.15,0.5,s.str)*Math.max(org,0.5*s.com);
  for(const q of FL){if(q[0]>fill)continue;const r=Math.sqrt(q[1])*(0.75+0.5*(1-org)),a=q[2]*TAU,x=cx+Math.cos(a)*r,z=cz-Math.sin(a)*r;
    PC.add(x,0.9+q[3]*(top-1.6),z,0.24,0.42,0.24,0.75+0.25*q[3],0);if(q[3]>0.6)SRC.push([x,z,0.3,top*0.8]);}
  /* spiral bands of showers, the highest close to the centre */
  /* two main arms opposite each other and a short third one; a loose logarithmic spiral that turns inwards anticlockwise */
  for(let b=0;b<3;b++){const pb=[0,3.1416,1.7][b]+rB,wB=org*[1,0.9,0.6][b]*smooth(0.05,0.35,s.str),ul=[1,1,0.55][b];if(wB<0.02)continue;
    for(let e=0;e<NE;e++){const q=BD[b*NE+e],u=(e+0.5)/NE*ul,r0=Re+0.6,r=r0+(R*0.95-r0)*u;if(r<r0)continue;
      const ph=pb-Math.log(r/r0)/0.32,x=cx+Math.cos(ph)*r+(q[0]-0.5)*(0.18+0.8*jit),z=cz-Math.sin(ph)*r+(q[1]-0.5)*(0.18+0.8*jit);
      let f=wB*(1-0.4*u)*(0.7+0.3*Math.sin(u*7+b*2.1+s.t*0.45));if(lf(x,z))f*=0.55;if(q[2]>f)continue;
      const tp=lerp(top*0.95,Math.max(2.4,top*0.55),u)*(0.82+0.18*q[3]);tower(x,z,0.45,tp,0.17+0.06*q[4]);SRC.push([x,z,0.3,tp]);
      if(b===0&&!bandAt&&u>0.35)bandAt=[x,tp+0.4,z];}}
  /* comma cloud while the low forms: a head that wraps round the west and north of the centre, and a tail to the south-east */
  if(s.com>0.03)for(const q of CM){const u=q[0];let a,r,w,tp;
    if(u<0.6){const v=u/0.6;a=(230-210*v)*DEG;r=1.15+0.95*Math.sin(Math.PI*v);w=1;tp=top*(0.82+0.18*Math.sin(Math.PI*v));}
    else{const v=(u-0.6)/0.4;a=(12-82*v)*DEG;r=1.4+3.4*v;w=1-0.45*v;tp=top*(0.78-0.25*v);}
    if(q[3]>s.com*w)continue;const x=cx+Math.cos(a)*r+(q[1]-0.5)*0.55,z=cz-Math.sin(a)*r+(q[2]-0.5)*0.55;
    tower(x,z,0.5,tp*(0.86+0.14*q[4]),0.18+0.05*q[4]);PA.add(x+0.15,tp-0.2,z,0.42,0.2,0.36,1,q[4]*3);SRC.push([x,z,0.3,tp]);}
  /* ice cloud from the tops of the eyewall and the inner bands: a ring round the eye that trails into the bands */
  const sh=smooth(0.35,0.85,org)*smooth(0.3,0.7,s.str);
  if(sh>0.03)for(const q of SH){if(q[1]>sh*(1-0.4*q[0]))continue;const r=Re+0.22+q[0]*0.8,a=q[2]*TAU+rE*0.5-q[0]*1.2;
    const x=cx+Math.cos(a)*r,z=cz-Math.sin(a)*r;PA.add(x,top-0.3-0.3*q[0],z,0.26+0.1*q[3],0.18,0.17+0.08*q[4],1,-a-1.5708);}
  /* low cloud at the bottom of the clear eye */
  if(s.eye>0.3)for(let i=0;i<10;i++){const a=i/10*TAU+rE*0.3,r=0.24*Math.sqrt(hsh(i,3.3));PS.add(cx+Math.cos(a)*r,0.55,cz-Math.sin(a)*r,0.13,0.12,0.13,0.85,0);}
};
/* snow showers that the onshore wind drives against the coast, and caps on the first mountains */
const coastal=s=>{const k=Math.max(s.cst,0.25*s.cao);if(k<0.03)return;
  for(const q of CS){if(q[2]>k)continue;const top=1.6+(1.3+1.4*s.cst)*q[3],x=q[0],z=q[1];tower(x,z,0.45,top,0.16+0.05*q[4]);SRC.push([x,z,0.28,top]);
    if(q[5]<0.5*k){const xi=x+0.35*(q[6]-0.5),zi=z+0.5;PS.add(xi,Math.max(0.3,gH(xi,zi))+0.45,zi,0.32,0.32,0.28,0.9,0);}}};
const clouds=s=>{
  PS.begin();PC.begin();PA.begin();PF.begin();SRC.length=0;bandAt=null;
  /* Arctic sea smoke: steam fog where the cold air first meets open water */
  for(const q of ST.sm){if(q[3]>s.cao*0.95*(1-smooth(0.25,1.3,q[2])))continue;PF.add(q[0],0.1+0.06*q[4],q[1],0.3+0.1*q[5],0.08+0.03*q[4],0.5+0.15*q[5],0.97,ROTW);}
  /* cloud streets: rolls along the wind with gaps, their tops rising with the fetch; downstream every second roll fades and the others widen */
  for(const q of ST.st){const f=q[2],odd=q[6]&1,c=smooth(0.7,1.6,f)*(1-smooth(7.5,10.5,f))*s.cao*(odd?1-smooth(3.5,6.5,f):1)*supp(q[0],q[1],s);
    if(q[3]>c*0.9||q[7]<0.34)continue;const h=blTop(f),b0=0.25+0.12*h,w=odd?1:1+0.5*smooth(3.5,6.5,f),a=(0.075+0.035*q[4])*w*(0.85+0.3*smooth(0.7,4,f));
    PS.add(q[0],(b0+h)/2,q[1],a,(h-b0)/2+0.05,0.19+0.06*q[5],0.88+0.1*q[4],ROTW);}
  /* open cells farther south: a honeycomb of cloud walls round clear centres; under the cold air aloft more of the walls grow into snow showers */
  for(const q of ST.ed){const f=q[2],c=smooth(7.5,10.5,f)*s.cao*supp(q[0],q[1],s);if(q[6]>c*0.92)continue;
    const h=blTop(f),du=Math.hypot(q[0]-s.ux,q[1]-s.uz),cold=Math.exp(-((du/6.5)**2)),rot=Math.atan2(-q[4],q[3]);
    if(q[7]<0.05+0.2*cold){const top=h+0.8+(1.2+0.8*cold)*q[8],x=q[0]+q[3]*q[5]*0.5,z=q[1]+q[4]*q[5]*0.5;tower(x,z,0.45,top,0.17+0.05*q[8]);SRC.push([x,z,0.3,top]);}
    /* a wall is a row of cumulus lumps of different size, bowed a little and broken here and there, so the cells do not look like a drawn honeycomb */
    const bow=(hsh(q[0]*5.3,q[1]*9.1)-0.5)*0.5*q[5];
    for(let j=0;j<4;j++){const u=(j+0.5)/4*2-1;if(hsh(q[0]*13+j,q[1]*7)<0.16)continue;const hj=hsh(q[1]*3+j,q[0]),hh=h*(0.72+0.38*hj),o=u*q[5]*0.42,w=bow*(1-u*u)+(hsh(j*1.7,q[1]*2.3)-0.5)*0.08;
      PS.add(q[0]+q[3]*o-q[4]*w,(0.45+hh)/2+0.03,q[1]+q[4]*o+q[3]*w,0.15+0.07*hj,(hh-0.45)/2+0.1,0.11+0.05*hsh(q[1],j),0.88+0.1*hj,rot+(hj-0.5)*0.5);}}
  vortex(s);coastal(s);
  PS.end();PC.end();PA.end();PF.end();
};

/* ---------- sea, ice and land ---------- */
const C_SNOW=hexA('#eef3f8'),C_SNOW2=hexA('#d5dfea'),C_ROCK=hexA('#87929e'),C_FOR=hexA('#6c7869'),C_ICE=hexA('#e8eff5'),C_ICE2=hexA('#c3d1dd'),
  SEA0=hexA('#123049'),SEA1=hexA('#22506f'),FOAM=hexA('#dfe8f1'),cc=[0,0,0];
const seaCol=(x,z,c)=>{const f=iceF(x,z);if(f>0){mixC(c,C_ICE2,C_ICE,0.6);return true;}
  mixC(c,SEA0,SEA1,smooth(0.02,0.45,landAt(x,z))*0.85);const n=0.93+0.12*vn(x*1.7,z*1.7);c[0]*=n;c[1]*=n;c[2]*=n;return false;};
const groundCol=(x,z,c)=>{const m=landAt(x,z);
  if(m>0.5){const h=relief(x,z),lo=lonOf(x,z),la=latOf(z),n=vn(x*4.3,z*4.3);mixC(c,C_SNOW2,C_SNOW,0.55+0.45*n);
    const rdg=1-Math.abs(2*fbm(x*1.5+11,z*1.5)-1);mixC(c,c,C_ROCK,0.5*smooth(0.55,1.3,h)*smooth(0.55,0.9,rdg));
    mixC(c,c,C_FOR,0.42*(1-smooth(0.12,0.38,h))*smooth(0.55,0.9,inlandAt(x,z))*(1-smooth(69.9,70.3,la))*smooth(17,18.5,lo));
    return Math.max(-0.2,Math.min((m-0.5)*0.5,0.02))+h*smooth(0.5,0.6,m);}
  const f=iceF(x,z);if(f>0){const r=vn(x*2.6+7,z*2.6);mixC(c,C_ICE2,C_ICE,f>0.9?0.55+0.45*r:0.8);return 0.02;}
  c[0]=c[1]=c[2]=0.2;return Math.max(-0.2,(m-0.5)*0.5);};
/* spray and foam streaks where the wind blows a gale */
const foam=()=>{const p=G.sea.geometry.attributes.position,B=G.sb,w=[0,0];
  for(let i=0;i<p.count;i++){const o=i*3;B[o]=SB0[o];B[o+1]=SB0[o+1];B[o+2]=SB0[o+2];if(ICEV[i])continue;
    wnd(p.getX(i),p.getZ(i),w);const sp=Math.hypot(w[0],w[1]);if(sp<14)continue;const f=smooth(14,26,sp)*(0.25+0.6*FN[i])*0.9;
    B[o]+=(FOAM[0]-B[o])*f;B[o+1]+=(FOAM[1]-B[o+1])*f;B[o+2]+=(FOAM[2]-B[o+2])*f;}
  reshade(G.sea,B);};

const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
const Z18=mz(trkAt(18)[1]),X20=mx(20,LAT0);
const POL={id:'pol',sky:['#1d3a5c','#6f8eab','#e6d5cf'],t:tt('Polartief','Polar low'),km:KM,top:7,fib:[4.2,6.2],exr:[0.4,2.2],ex:0.7,v0:'pol',keep:['pgr'],dbg:{polS:S,polMET:()=>MET.slice()},
 layers:[[tt('Polartief','Polar low'),[['pcl',tt('Wolken','Clouds'),tt('Seerauch, Wolkenstrassen, offene Zellen, Spiralbänder, Auge','Sea smoke, cloud streets, open cells, spiral bands, eye'),'polartief','#e4e9ee',true,true],
   ['pschnee',tt('Schneefall','Snowfall'),tt('Schnee unter den Schauern','Snow under the showers'),'polartief','#ffffff'],
   ['pwind',tt('Wind in 500 m','Wind at 500 m'),tt('Farbe nach Stärke, Wärmefluss aus dem Meer','Colour by strength, heat flux from the sea'),'polartief','#8fd3ff'],
   ['pkalt',tt('Höhenkaltluft (500 hPa)','Cold air aloft (500 hPa)'),tt('Kaltlufttropfen über dem Tief','Cold pool above the low'),'polartief','#5b8ff9',false],
   ['piso',tt('Isobaren (2 hPa)','Isobars (2 hPa)'),tt('Bodendruck und Kerndruck','Surface pressure and central pressure'),'polartief','#f4f8ff',false]]],
  [tt('Grundlage','Basics'),[['ptrk',tt('Zugbahn','Track'),tt('Stunden seit Beginn des Kaltluftausbruchs','Hours since the start of the cold-air outbreak'),'polartief','#ffffff'],
   ['pgr',tt('Meer, Eis und Land','Sea, ice and land'),tt('Küsten nach Natural Earth, Meereis, Gischt im Sturm','Coasts after Natural Earth, sea ice, spray in the gale'),'polartief','#2f6f96'],
   ['pcity',tt('Flugplätze','Airports'),tt('Mit ICAO-Code','With ICAO code'),'polartief','#ffffff'],
   ['pmetar',tt('METAR Nordnorwegen','METAR northern Norway'),tt('Wetter an den Flugplätzen, aus dem Modell','Weather at the airports, from the model'),'polarfliegen','#ffd23f',false],
   ['psc',tt('Höhenskala FL und hPa','Altitude scale FL and hPa'),tt('ISA-Flugflächen bis FL200','ISA flight levels up to FL200'),'isa','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  pol:{t:tt('Übersicht','Overview'),c:[0,1.2,0.8],o:[-2.5*K,15*K,13*K],fit:5.5,topic:'polartief',show:['pcl','pschnee','pwind','ptrk','pgr','pcity','psc','pmetar','labels']},
  'pol-sat':{t:tt('Satellitenbild','Satellite view'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'polartief',show:['pcl','ptrk','pgr','labels']},
  'pol-karte':{t:tt('Bodenkarte','Surface chart'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'polartief',show:['piso','pwind','ptrk','pgr','pcity','labels']},
  'pol-schnitt':{t:tt('Schnitt durchs Auge','Section through the eye'),ex:1.3,c:[mx(19.5,71.7),3,Z18],o:[0,1.4,13],sec:['ns',Z18],topic:'polartief',show:['pcl','pschnee','pkalt','pgr','psc','labels']},
  'pol-strassen':{t:tt('Kaltluftausbruch im Schnitt','Cold-air outbreak in section'),ex:1.3,c:[X20,2,0],o:[13,1.4,0],sec:['we',X20],topic:'polartief',show:['pcl','pschnee','pkalt','pgr','psc','labels']},
  'pol-land':{t:tt('Landfall in Troms','Landfall in Troms'),ex:0.8,c:[mx(19.9,70.3),1,mz(70.3)],o:[-2.6,8.5,5.8],topic:'polartief',show:['pcl','pschnee','pwind','ptrk','pgr','pcity','pmetar','labels']}},
 secs:[['ns',tt('West–Ost-Schnitt durch das Polartief, Blick nach Norden','West–east section through the polar low, looking north')],['we',tt('Nord–Süd-Schnitt vom Eis zur Küste bei 20° O, Blick nach Westen','North–south section from the ice to the coast at 20° E, looking west')]],
 secC:m=>m==='ns'?Z18:X20,secD:m=>m==='ns'?0.6:2.4,
 shadow:()=>G?[[G.land,G.lb],[G.sea,G.sb]]:[],
 tl:{t0:0,t1:36,def:18,rate:1,
  stages:[
   st(0,'Kaltluftausbruch','Cold-air outbreak','Arktische Luft von −25 °C strömt vom Meereis über das +2 bis +5 °C warme Meer. Wärme und Feuchte aus dem Meer machen sie labil: Seerauch am Eisrand, dann Wolkenstrassen, weiter südlich offene Zellen mit Schneeschauern.','Arctic air at −25 °C flows from the sea ice over a sea of +2 to +5 °C. Heat and moisture from the sea make it unstable: sea smoke at the ice edge, then cloud streets and, farther south, open cells with snow showers.'),
   st(5,'Auslösung','Trigger','Ein Höhentrog mit sehr kalter Luft (500 hPa −42 °C) zieht heran. Das Meer ist über 40 K wärmer als die Luft in 500 hPa: Die Schauer wachsen bis 4 km, ein kleiner Wirbel entsteht, oft zuerst als Komma-Wolke.','An upper trough with very cold air (500 hPa −42 °C) moves in. The sea is more than 40 K warmer than the air at 500 hPa: the showers grow to 4 km and a small vortex forms, often first as a comma cloud.'),
   st(10,'Vertiefung','Deepening','Die Schauer ordnen sich in Spiralbändern um das Zentrum. Wärme und Feuchte aus dem Meer und die Kondensationswärme in den Schauern treiben den Wirbel an, ähnlich wie bei einem Hurrikan. Ab 15 m/s Wind gilt er als Polartief.','The showers line up in spiral bands around the centre. Heat and moisture from the sea and the latent heat released in the showers drive the vortex, much as in a hurricane. With winds above 15 m/s it counts as a polar low.'),
   st(16,'Reifestadium','Mature stage','Klares Auge, Wolkenring mit Schauern bis 5,5 km (FL180), Kerndruck um 986 hPa, Wind 25 bis 30 m/s, Böen über 35 m/s. Mit rund 350 km Durchmesser ist das Tief klein: Globale Modelle erfassen es oft schlecht.','Clear eye, a ring of showers up to 5.5 km (FL180), central pressure about 986 hPa, wind 25 to 30 m/s, gusts above 35 m/s. At about 350 km across the low is small: global models often handle it poorly.'),
   st(22,'Landfall','Landfall','Das Polartief erreicht die Küste von Troms. Heftige Schneeschauer, Sicht unter 500 m, starke Böen, Vereisung und Turbulenz: Flugplätze wie Tromsø schliessen oft für Stunden, Helikopterflüge zu den Ölfeldern fallen aus.','The polar low reaches the coast of Troms. Heavy snow showers, visibility below 500 m, strong gusts, icing and turbulence: airports such as Tromsø often close for hours and helicopter flights to the oil fields are cancelled.'),
   st(26,'Auflösung über Land','Decay over land','Über Land fehlt die Wärme aus dem Meer, Gebirge und Reibung bremsen den Wind. Der Kern füllt sich innert Stunden auf, an den Küstenbergen schneit es weiter.','Over land the heat from the sea is missing, and mountains and friction slow the wind. The core fills within hours, while snow keeps falling on the coastal mountains.'),
   st(32,'Ende','End','Übrig bleiben Schneeschauer an der Küste und die Wolkenstrassen des Kaltluftausbruchs. Ein Polartief lebt selten länger als einen bis zwei Tage.','Snow showers on the coast and the cloud streets of the cold-air outbreak remain. A polar low rarely lives longer than one to two days.')],
  apply(t){if(!PS)return;const s=pstate(t);clouds(s);lines(s);labs(s);metar(s);},
  cap(t,i){const s=S;return `<b>${EN?'Hour':'Stunde'} ${Math.round(t)} · ${POL.tl.stages[i].h}</b> `+(s.str>0.1?`${EN?'Wind':'Wind'} ${Math.round(s.wmax*1.944)} kt · ${Math.round(s.pc)} hPa`:`${EN?'Sea':'Meer'} +4 °C · 500 hPa ${negT(s.t500)} °C`);},
  when:t=>`${Math.round(t)} h`},
 build(){
  seed=5353;
  /* coastlines into a land mask, blurred a little; a strongly blurred copy says how far inland a point lies */
  {const cv=document.createElement('canvas');cv.width=MW;cv.height=MH;const c=cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,MW,MH);c.fillStyle='#fff';c.beginPath();
   const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';let p=0,x=0,y=0;const num=()=>{let v=0,s=0,b;do{b=A.indexOf(KUESTE_N[p++]);v|=(b&31)<<s;s+=5;}while(b&32);return v;},unz=v=>v&1?-((v+1)>>1):v>>1;
   while(p<KUESTE_N.length){const n=num();for(let i=0;i<n;i++){x+=unz(num());y+=unz(num());const lo=x/50,la=y/50,px=(mx(lo,la)+XW)/(2*XW)*MW,py=(mz(la)+ZW)/(2*ZW)*MH;if(i)c.lineTo(px,py);else c.moveTo(px,py);}c.closePath();}
   c.fill('evenodd');const d=c.getImageData(0,0,MW,MH).data;MASK=new Float32Array(MW*MH);for(let i=0;i<MW*MH;i++)MASK[i]=d[i*4]/255;
   const T=new Float32Array(MW*MH),bl=(A,B,dx,dy,r)=>{for(let k=0;k<MH;k++)for(let i=0;i<MW;i++){let s=0;for(let j=-r;j<=r;j++){const ii=clamp(i+j*dx,0,MW-1),kk=clamp(k+j*dy,0,MH-1);s+=A[kk*MW+ii];}B[k*MW+i]=s/(2*r+1);}};
   MB=MASK.slice();for(let r=0;r<4;r++){bl(MB,T,1,0,3);bl(T,MB,0,1,3);}
   bl(MASK,T,1,0,1);bl(T,MASK,0,1,1);}
  /* fetch: march upwind until the ice edge */
  for(let k=0;k<=NZg;k++)for(let i=0;i<=NXg;i++){const o=k*(NXg+1)+i,x=gx(i),z=gz(k);HGG[o]=landAt(x,z)>0.5?relief(x,z):0;
    if(onIce(x,z)){FG[o]=-1;continue;}let f=0,px=x,pz=z;while(f<20&&!onIce(px,pz)){px-=WX*0.2;pz-=WZ*0.2;f+=0.2;}FG[o]=f;}
  /* ground */
  G=sceneGround(L.pgr.g,256,170);sceneBase(L.pgr.g,'#0b2236');tag(G.sea,'polartief');tag(G.land,'polartief');
  G.paint((x,z,c)=>{seaCol(x,z,c);},groundCol);
  {const p=G.sea.geometry.attributes.position,n=p.count;SB0=G.sb.slice();FN=new Float32Array(n);ICEV=new Uint8Array(n);
   for(let i=0;i<n;i++){const x=p.getX(i),z=p.getZ(i);ICEV[i]=iceF(x,z)>0||landAt(x,z)>0.55?1:0;FN[i]=vn((x*WX+z*WZ)*1.4+5,(x*PX+z*PZ)*6.5);}}
  /* cloud sites, each with its own random numbers */
  ST.st=[];for(let n=-20,j=0;n<=20;n+=0.85,j++)for(let s=-17.5;s<=17.5;s+=0.3){const nn=n+0.16*Math.sin(s*0.45+n*3.1)+0.07*Math.sin(s*1.3+n*1.7),x=s*WX+nn*PX,z=s*WZ+nn*PZ;
    if(Math.abs(x)>XW-0.1||Math.abs(z)>ZW-0.1)continue;const f=fetchAt(x,z);if(f<0.5||f>11.5||landAt(x,z)>0.3)continue;ST.st.push([x,z,f,rnd(),rnd(),rnd(),j,vn(s*0.6+j*3.7,j*1.3)]);}
  /* open cells: walls on the edges of a jittered honeycomb, 67 km from centre to centre: [x, z, fetch, along x, along z, length, r, r, r] */
  ST.ed=[];{const d=2.1,h=d*0.866,nx=Math.ceil(2*XW/d)+3,nz=Math.ceil(2*ZW/h)+3,C=[];
   for(let k=0;k<nz;k++){C.push([]);for(let i=0;i<nx;i++)C[k].push([-XW-d+i*d+(k&1)*d/2+rr(-0.55,0.55),-ZW-h+k*h+rr(-0.5,0.5)]);}
   const edge=(a,b)=>{if(!a||!b)return;const ex=(a[0]+b[0])/2,ez=(a[1]+b[1])/2,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
     if(Math.abs(ex)>XW-0.3||Math.abs(ez)>ZW-0.3)return;const f=fetchAt(ex,ez);if(f<6.5||landAt(ex,ez)>0.35)return;ST.ed.push([ex,ez,f,-dz/l,dx/l,l*0.577,rnd(),rnd(),rnd()]);};
   for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const a=C[k][i],up=C[k+1];edge(a,C[k][i+1]);if(up){edge(a,up[i+(k&1)]);edge(a,up[i-1+(k&1)]);}}}
  ST.sm=[];for(let x=-XW+0.2;x<XW;x+=0.36)for(let z=-ZW+0.2;z<ZW;z+=0.36){const px=x+rr(-0.15,0.15),pz=z+rr(-0.15,0.15),f=fetchAt(px,pz);if(f>0.02&&f<1.3&&iceF(px,pz)<0.5)ST.sm.push([px,pz,f,rnd(),rnd(),rnd()]);}
  const R=(n,k)=>{const A=[];for(let i=0;i<n;i++){const q=[];for(let j=0;j<k;j++)q.push(rnd());A.push(q);}return A;};
  EW=R(26,5);EW.forEach((q,i)=>q[1]=(i+0.6*q[1])/26);BD=R(3*NE,5);CM=R(56,5);FL=R(50,4);SH=R(60,5);SH.sort((a,b)=>a[0]-b[0]);
  CS=[];for(let x=-XW+0.3;x<XW;x+=0.32)for(let z=0;z<ZW-0.4;z+=0.32){const px=x+rr(-0.12,0.12),pz=z+rr(-0.12,0.12),lo=lonOf(px,pz);
    if(lo<15.5||lo>31||landAt(px,pz)>0.2||landAt(px,pz+0.55)<0.6)continue;CS.push([px,pz,rnd(),rnd(),rnd(),rnd(),rnd()]);}
  const g=L.pcl.g;
  PS=pool(3600,g,'polartief',[0.55,0],1);PC=pool(2400,g,'polartief',[1,0],1);PA=pool(800,g,'polartief',[0.2,0,0,0.85],1);PF=pool(400,g,'polartief',[0.05,0,0,0.6],0.85);
  /* cold air aloft: a lens of air of −40 °C and colder at 500 hPa (about 5 km), with the −40 °C isotherm */
  lens=new THREE.Mesh(new THREE.SphereGeometry(1,40,16),mBasic('#5b8ff9',0.16,{depthWrite:false}));lens.scale.set(6.2,1,6.2);L.pkalt.g.add(lens);tag(lens,'polartief',true);
  {const P=[];for(let i=0;i<96;i++){const a=i/96*TAU;P.push(Math.cos(a),0,Math.sin(a));}ring=new THREE.LineLoop(geoFrom(P),mLine('#a9c8ff',0.95));ring.scale.set(4.2,1,4.2);L.pkalt.g.add(ring);}
  /* isobars, track */
  isoL=new THREE.LineSegments(geoFrom(new Float32Array(60000)),mLine('#f4f8ff',0.8));isoL.frustumCulled=false;L.piso.g.add(isoL);
  trkP=new THREE.Line(geoFrom(new Float32Array(129*3)),mLine('#ffffff',0.95));trkF=new THREE.Line(geoFrom(new Float32Array(129*3)),mLine('#ffffff',0.35));
  trkP.frustumCulled=trkF.frustumCulled=false;L.ptrk.g.add(trkP,trkF);
  trkM=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16,0.16,0.05,20),mLam(0xffffff),6);trkM.frustumCulled=false;L.ptrk.g.add(trkM);tag(trkM,'polartief');
  for(let i=0;i<6;i++)trkM.setColorAt(i,new THREE.Color(0xffffff));
  LB.hr=[6,12,18,24,30,36].map(h=>{const o=addLabel(`${h} h`,[0,0,0],'ptrk','polartief',2,'v');o.h0=h;return o;});
  /* winds: the cold-air outbreak and the vortex, coloured by speed; heat rising from the sea near the ice */
  const w=[0,0],SPC=[[0,[0.55,0.82,1]],[10,[0.55,0.82,1]],[17,[0.95,0.97,1]],[24,[1,0.85,0.3]],[30,[1,0.48,0.25]]],col=(v,o)=>{let i=1;while(i<SPC.length-1&&v>SPC[i][0])i++;const a=SPC[i-1],b=SPC[i];mixC(o,a[1],b[1],clamp((v-a[0])/(b[0]-a[0]),0,1));return o;},cw=[0,0,0];
  psys('pwind',1300,L.pwind.g,p=>{p.x=rr(-XW,XW);p.z=rr(-ZW,ZW);p.l=rr(1,6);},(p,dt)=>{if(S.t<0)return;
    p.l-=dt;if(p.l<0||Math.abs(p.x)>XW||Math.abs(p.z)>ZW){p.x=rr(-XW,XW);p.z=rr(-ZW,ZW);p.l=rr(3,7);}
    wnd(p.x,p.z,w);const sp=Math.hypot(w[0],w[1]),vx=w[0]*0.06,vz=w[1]*0.06;p.x+=vx*dt;p.z+=vz*dt;p.y=Math.max(0,gH(p.x,p.z))+0.45;
    p.tx=p.x-vx*0.5;p.ty=p.y;p.tz=p.z-vz*0.5;col(sp,cw);p.r=cw[0];p.g=cw[1];p.b=cw[2];p.a=Math.min(1,p.l)*(0.35+0.6*smooth(3,9,sp));});
  psys('pwind',240,L.pwind.g,p=>{p.x=0;p.z=0;p.y=rr(0,1.1);p.ok=0;},(p,dt)=>{if(S.t<0)return;
    p.y+=dt*0.45;if(p.y>1.1||!p.ok){let n=0;do{p.x=rr(-XW,XW);p.z=rr(-ZW,ZW);const f=fetchAt(p.x,p.z);p.ok=f>0.3&&f<6&&landAt(p.x,p.z)<0.3?1:0;n++;}while(!p.ok&&n<8);p.y=0.02;}
    p.tx=p.x;p.tz=p.z;p.ty=p.y-0.18;p.r=1;p.g=0.62;p.b=0.3;p.a=p.ok?0.6*S.cao*Math.sin(Math.PI*clamp(p.y/1.1,0,1)):0;});
  /* snow falls from the showers */
  psys('pschnee',1100,L.pschnee.g,p=>{p.k=-1;p.y=-1;p.gy=0;},(p,dt)=>{if(S.t<0)return;
    if(p.k<0||p.k>=SRC.length||p.y<p.gy){if(!SRC.length){p.a=0;return;}p.k=Math.floor(rnd()*SRC.length);const q=SRC[p.k],a=rnd()*TAU,r=Math.sqrt(rnd())*q[2];
      p.x=q[0]+Math.cos(a)*r;p.z=q[1]+Math.sin(a)*r;p.y=Math.min(q[3]*0.55,2.6)*rr(0.35,1);p.gy=Math.max(0,gH(p.x,p.z));}
    wnd(p.x,p.z,w);p.x+=w[0]*0.012*dt;p.z+=w[1]*0.012*dt;p.y-=dt*0.9;p.tx=p.x-w[0]*0.004;p.tz=p.z-w[1]*0.004;p.ty=p.y+0.14;p.r=p.g=p.b=0.97;p.a=0.85;});
  /* airports and the Goliat field */
  const AP=[['Tromsø · ENTC',18.918,69.683],['Alta · ENAT',23.372,69.976],['Hammerfest · ENHF',23.668,70.68],['Honningsvåg · ENHV',25.984,71.01],['Lakselv · ENNA',24.973,70.069],['Kirkenes · ENKR',29.891,69.726],['Andøya · ENAN',16.144,69.293]];
  const apm=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08,0.08,0.3,12),mLam('#ffffff'),AP.length+1),M4=new THREE.Matrix4();
  AP.forEach(([n,lo,la],i)=>{const x=mx(lo,la),z=mz(la),h=Math.max(0,gH(x,z));M4.makeTranslation(x,h+0.15,z);apm.setMatrixAt(i,M4);addLabel(n,[x,h+0.4,z],'pcity','polartief',2,'v');});
  {const x=mx(22.25,71.29),z=mz(71.29);M4.makeTranslation(x,0.15,z);apm.setMatrixAt(AP.length,M4);addLabel('Goliat (Ölfeld)',[x,0.4,z],'pcity','polartief',2,'v');}
  L.pcity.g.add(apm);tag(apm,'polartief');
  /* names */
  const nm=(t,lo,la,y,pri)=>addLabel(t,[mx(lo,la),y,mz(la)],'pgr','polartief',pri||2,'',null,60*K);
  nm('Barentssee',31,72.4,0.3);nm('Europäisches Nordmeer',8.5,71.2,0.3);nm('Bjørnøya',19,74.62,0.7);nm('Nordkap',25.8,71.25,0.6);nm('Lyngenalpen',20.25,69.62,2.2,1);nm('Finnmarksvidda',25.4,69.45,0.8);
  nm('Meereis',33.5,75.1,0.2,1);
  this.scaleObj=sceneScale('psc',[30,50,80,100,150,200],7,-XW+0.6,-ZW+0.6);
  /* phenomena */
  const lab=(k,t,l,pri,vf,cls,col)=>{const o=addLabel(t,[0,0,0],l,'polartief',pri,cls||'',col||null);o.vf=vf;LB[k]=o;return o;};
  lab('pl','Polartief','pcl',1,()=>S.str>0.25);lab('eye','Auge','pcl',1,()=>S.eye>0.5);lab('ew','Augenwand','pcl',2,()=>S.eye>0.5);lab('band','Spiralband','pcl',2,()=>!!bandAt&&S.org>0.45).an='l';
  lab('com','Komma-Wolke','pcl',1,()=>S.com>0.5);lab('str','Wolkenstrassen','pcl',1,()=>S.cao>0.3);lab('cell','Offene Zellen','pcl',1,()=>S.cao>0.3&&Math.hypot(LB.cell.p.x-S.lx,LB.cell.p.z-S.lz)>S.rs*1.1);
  lab('smoke','Arktischer Seerauch','pcl',2,()=>S.cao>0.3);lab('coast','Schneeschauer an der Küste','pcl',1,()=>S.cst>0.4);
  lab('cao','Kaltluftausbruch','pwind',1,()=>S.cao>0.3);lab('flux','Wärmefluss aus dem Meer','pwind',2,()=>S.cao>0.3);lab('gale','Sturm','pwind',1,()=>S.str>0.35);
  lab('cold','Höhenkaltluft','pkalt',1,()=>true);lab('iso40','−40 °C','pkalt',2,()=>true);lab('core',(EN?'L':'T')+'986','piso',1,()=>S.str>0.15,'big','#ff7b6e');
  lab('fall','Landfall','ptrk',1,()=>true);lab('snow','Starker Schneefall','pschnee',1,()=>S.cst>0.5);lab('sea','Meer','pgr',2,()=>true);lab('edge','Eisrand','pgr',1,()=>true);
  LB.str.p.set(mx(27,73.9),1.5,mz(73.9));LB.cell.p.set(mx(9.5,71.1),2.7,mz(71.1));LB.smoke.p.set(mx(25.5,74.72),0.35,mz(74.72));LB.coast.p.set(mx(18.6,70.25),3.4,mz(70.25));
  LB.cao.p.set(mx(13,73.6),0.9,mz(73.6));LB.flux.p.set(mx(30.5,73.95),1.2,mz(73.95));LB.snow.p.set(mx(18.95,69.75),1.6,mz(69.75));LB.sea.p.set(mx(12.5,72.2),0.15,mz(72.2));
  {const la=iceLat(23.5)-0.05;LB.edge.p.set(mx(23.5,la),0.25,mz(la));}
  {const p=trkAt(24.4);LB.fall.p.set(mx(p[0],p[1]),0.3,mz(p[1]));}
  {const t=EN?'Sea +4 °C · air −20 °C':'Meer +4 °C · Luft −20 °C';LB.sea.el.textContent=t;}
 },
 frame(dt,now){
  if(!G||S.t<0)return;
  if(S.t!==lastF&&(!TL.play||now-lastFT>120)){foam();lastF=S.t;lastFT=now;}
  lkMBox.set(MET,L.pmetar.on&&SCN==='pol');
 }};
/* lines and labels that follow the low */
const M4=new THREE.Matrix4(),C4=new THREE.Color();
const lines=s=>{
  /* isobars every 2 hPa */
  {const F=new Float32Array((NXg+1)*(NZg+1));for(let k=0;k<=NZg;k++)for(let i=0;i<=NXg;i++)F[k*(NXg+1)+i]=pres(gx(i),gz(k));
   const a=isoL.geometry.attributes.position.array;let n=0;for(let P=976;P<=1022;P+=2)n=contour(F,P,a,n,(x,z)=>Math.max(0,gH(x,z))+0.08);
   isoL.geometry.attributes.position.needsUpdate=true;isoL.geometry.setDrawRange(0,n/3);}
  /* track: the part behind solid, the part ahead faint, a marker every 6 hours */
  {const A=trkP.geometry.attributes.position.array,B=trkF.geometry.attributes.position.array;let na=0,nb=0;
   for(let i=0;i<=128;i++){const t=4+i*0.25,p=trkAt(t),x=mx(p[0],p[1]),z=mz(p[1]),y=Math.max(0,gH(x,z))+0.06;
     if(t<=s.t+0.13){A[na++]=x;A[na++]=y;A[na++]=z;}if(t>=s.t-0.13){B[nb++]=x;B[nb++]=y;B[nb++]=z;}}
   trkP.geometry.attributes.position.needsUpdate=true;trkP.geometry.setDrawRange(0,na/3);trkF.geometry.attributes.position.needsUpdate=true;trkF.geometry.setDrawRange(0,nb/3);
   LB.hr.forEach((o,i)=>{const p=trkAt(o.h0),x=mx(p[0],p[1]),z=mz(p[1]),y=Math.max(0,gH(x,z))+0.07;M4.makeTranslation(x,y,z);trkM.setMatrixAt(i,M4);
     C4.set(o.h0<=s.t+0.01?0xffffff:0x8a96a6);trkM.setColorAt(i,C4);o.p.set(x+0.35,y+0.1,z);});
   trkM.instanceMatrix.needsUpdate=true;trkM.instanceColor.needsUpdate=true;}
  /* cold air aloft over the low */
  lens.position.set(s.ux,5.1,s.uz);ring.position.set(s.ux,5.1,s.uz);
};
const labs=s=>{
  const set=(o,t)=>{if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}};
  LB.pl.p.set(s.lx,s.top+0.6,s.lz-Math.max(1.6,s.rs*0.55));set(LB.pl,`${EN?'Polar low':'Polartief'} · ${Math.round(s.pc)} hPa`);
  LB.eye.p.set(s.lx,s.top*0.55,s.lz);set(LB.eye,`${EN?'Eye':'Auge'} · ${Math.round(2*s.Re*KM/5)*5} km`);
  {const a=0.8,r=s.Re+0.35;LB.ew.p.set(s.lx+Math.cos(a)*r,s.top*0.8,s.lz-Math.sin(a)*r);}
  if(bandAt)LB.band.p.set(bandAt[0],bandAt[1],bandAt[2]);
  {const a=2.1,r=2.1;LB.com.p.set(s.lx+Math.cos(a)*r,s.top+0.4,s.lz-Math.sin(a)*r);}
  LB.gale.p.set(s.lx-1.6,0.9,s.lz+0.2);set(LB.gale,EN?`Gale · ${Math.round(s.wmax)} m/s, gusts ${Math.round(s.wmax*1.35)} m/s`:`Sturm · ${Math.round(s.wmax)} m/s, Böen ${Math.round(s.wmax*1.35)} m/s`);
  set(LB.cao,`${EN?'Cold-air outbreak':'Kaltluftausbruch'} · ${Math.round(s.vc*1.944)} kt`);
  LB.cold.p.set(s.ux,6.5,s.uz);set(LB.cold,`${EN?'Cold air aloft':'Höhenkaltluft'} · 500 hPa ${negT(s.t500)} °C`);LB.iso40.p.set(s.ux+4.2,5.3,s.uz);
  LB.core.p.set(s.lx,0.35,s.lz);{const e=LB.core.el.querySelector('small'),t=String(Math.round(s.pc));if(e&&e.textContent!==t){e.textContent=t;LB.core.w=0;}}
  set(LB.snow,EN?'Heavy snow · visibility below 500 m':'Starker Schneefall · Sicht unter 500 m');
};
/* ---------- METAR of the airports in northern Norway, from the model ---------- */
/* wind: the wind in 500 m over the open water in front of the airport (the mouth of its fjord), reduced for friction and shelter,
   backed 15°, gusts in showers; weather: the nearest snow shower (in it: SHSN, heavy under tall towers or in the coastal snow of the
   landfall; within 12 km of its edge: VCSH); QNH from the surface pressure; temperature from the cold air, milder near the core of
   the low. Day 14, hour 0 of the model = 00 UTC.
   [ICAO, lon, lat, lon and lat of the water in front, wind factor, temperature in the cold air (°C), on the outer coast] */
const MST=[['ENAN',16.144,69.293,16.0,69.5,0.75,-5,1],['ENTC',18.918,69.683,18.75,69.95,0.65,-7,1],['ENHF',23.668,70.68,23.5,70.85,0.75,-6,1],
  ['ENHV',25.984,71.01,25.9,71.2,0.75,-6,1],['ENAT',23.372,69.976,23.2,70.2,0.5,-11,0],['ENNA',24.973,70.069,24.9,70.35,0.5,-13,0],['ENKR',29.891,69.726,30.4,69.95,0.55,-14,0]];
const MET=[];
const metar=s=>{MET.length=0;const w=[0,0];
  for(const [id,lo,la,wlo,wla,fr,t0,coast] of MST){const x=mx(lo,la),z=mz(la);wnd(mx(wlo,wla),mz(wla),w);
    const kt=Math.hypot(w[0],w[1])*1.944*fr,dir=(Math.atan2(w[0],-w[1])/DEG+180-15+720)%360;
    let dk=99,top=0;for(const q of SRC){const d=(Math.hypot(x-q[0],z-q[1])-q[2])*KM;if(d<dk){dk=d;top=q[3];}}
    const near=s.str*Math.exp(-(((x-s.lx)**2+(z-s.lz)**2)/((s.rs*1.3)**2)));
    const heavy=dk<0&&(top>4.2||s.cst>0.6&&coast),sh=dk<0,vc=!sh&&dk<12;
    const T=t0+(coast?6:3)*near+(coast?2:1)*s.cst,wx=heavy?'+SHSN':sh?'SHSN':vc?'VCSH':'';
    const vis=heavy?(kt>=25?300:500):sh?(top>3.5?1200:2500):vc?9000:9999;
    const cl=heavy?[['VV',200,'']]:sh?[['BKN',top>3.5?900:1400,'CB'],['OVC',3500,'']]:vc?[['FEW',1500,'CB'],['BKN',3000,'']]:coast&&s.cao>0.4?[['FEW',2000,'TCU'],['SCT',3500,'']]:[['FEW',3500,'']];
    const g=kt>=12&&(sh||kt>=20)?kt*(sh?1.65:1.4):0;
    MET.push(lkMetar({id,day:14,h:s.t,dir,kt,g,vis,wx,cl,T,Td:T-(sh?1:3),Q:pres(x,z)}));}};
regScene(POL);
}
