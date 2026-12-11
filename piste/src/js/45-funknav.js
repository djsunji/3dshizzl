/* Funknavigation in echten Massen: ILS mit Localizer (Zweifrequenz-Gruppe aus 20 LPDA-Antennen) und Gleitweg (Null-Referenz-Antenne)
   mit DME, DVOR/DME mit 48 Seitenbandantennen und NDB mit T-Antenne. Dazu ihre Abstrahlung als Shader: Lage der 90- und 150-Hz-Signale,
   Gleitweg aus der Bodenreflexion mit Nullstellen und falschen Gleitwegen, umlaufendes VOR-Signal, Bodenwelle des NDB.
   Nahe an Localizer und Gleitweg laufen die Wellen in echter Wellenlänge, weiter weg als gestreckte Pulse; alles stark verlangsamt. */
const MORSE={I:'··',P:'·––·',S:'···',T:'–'},morse=s=>[...s].map(c=>MORSE[c]).join(' ');
const NID={ils:'IPS',vor:'PST',ndb:'PT'};
const f1=n=>n.toFixed(1);
const GSH1=LAMB.gs/(4*Math.sin(3*D2R)),GSH2=2*GSH1,RDH=NAV.gs.x*TAN3;
const LOCN=20,LOCD=2.7,LOCH=2.45,LOCW=(LOCN-1)*LOCD;
const VCP=15,VCH=3,VSR=6.76,VTV=8;   /* DVOR: Gegengewicht Radius und Höhe, Radius des Antennenkreises, Umlaufzeit in der Darstellung (echt 1/30 s) */
const NDBH=20,NDBS=50;               /* NDB: Masthöhe, Mastabstand */
const UT={value:0},UC={value:cam.position};   /* Zeit und Kamera für die Abstrahlungs-Shader */
const gyp=(x)=>TAN3*Math.hypot(x-NAV.gs.x,NAV.gs.z);   /* Höhe des ILS-Gleitwegs über der Pistenachse (Hyperbel, weil die Antenne seitlich steht) */

/* Werkstoffe */
const NM={cont:lam(0xd6d3c8,0),rad:lam(0xf2f0ea,0),frp:lam(0xece6d6,0),gal:lam(0xb3b8be,0),dk:lam(0x353a41,0),
 wire:new T.LineBasicMaterial({color:0x737b84}),gp:new T.LineBasicMaterial({color:0xff4fae}),
 gpd:new T.LineDashedMaterial({color:0xff8fcb,dashSize:14,gapSize:10,transparent:true,opacity:.75}),
 critL:new T.LineBasicMaterial({color:0xffb347,transparent:true,opacity:.9}),
 gate:new T.LineBasicMaterial({color:0xff6fbf,transparent:true,opacity:.3}),gateOn:new T.LineBasicMaterial({color:0xffd0ea}),
 gateF:new T.MeshBasicMaterial({color:0xff4fae,transparent:true,opacity:.08,side:T.DoubleSide,depthWrite:false})};
NM.cp=new T.MeshLambertMaterial({map:cnv(512,512,(x,w)=>{x.fillStyle='#727980';x.fillRect(0,0,w,w);x.strokeStyle='rgba(28,32,38,.5)';x.lineWidth=1;
 for(let i=0;i<=w;i+=8){x.beginPath();x.moveTo(i,0);x.lineTo(i,w);x.moveTo(0,i);x.lineTo(w,i);x.stroke()}
 x.strokeStyle='rgba(225,229,234,.55)';x.lineWidth=3;for(let k=0;k<16;k++){const a=k*Math.PI/8;x.beginPath();x.moveTo(w/2,w/2);x.lineTo(w/2+Math.cos(a)*w/2,w/2+Math.sin(a)*w/2);x.stroke()}
 for(const r of[.3,.62,.985]){x.beginPath();x.arc(w/2,w/2,r*w/2,0,6.2832);x.stroke()}})});
/* Schutzbereich: kaum getönte Fläche, schraffierter Rand wie auf der Karte */
NM.crit=(()=>{const t=cnv(64,64,x=>{x.strokeStyle='rgba(255,175,70,.95)';x.lineWidth=11;
 for(const o of[-64,0,64]){x.beginPath();x.moveTo(o,64);x.lineTo(o+64,0);x.stroke()}});t.wrapS=t.wrapT=T.RepeatWrapping;
 return new T.MeshBasicMaterial({map:t,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36})})();
NM.critF=new T.MeshBasicMaterial({color:0xff9d1a,transparent:true,opacity:.07,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36});
NM.fence=(()=>{const t=cnv(64,64,x=>{x.strokeStyle='#c3c8ce';x.lineWidth=3;x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke()});
 t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshLambertMaterial({map:t,transparent:true,alphaTest:.3,side:T.DoubleSide})})();

/* Formen */
const tubeG=(a,b,r,seg=5)=>{const va=new T.Vector3(...a),vb=new T.Vector3(...b),L=va.distanceTo(vb),g=new T.CylinderGeometry(r,r,L,seg,1,true).translate(0,L/2,0);
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),vb.sub(va).normalize())));return g.translate(...a)};
/* Dreieckiger Gittermast: drei Eckstiele, Riegel und Diagonalen */
function latticeG(h,w,step){const R=w/Math.sqrt(3),L=[0,1,2].map(i=>{const a=i*2.0944+.5236;return[R*Math.cos(a),R*Math.sin(a)]}),gs=[];
 for(const [x,z] of L)gs.push(tubeG([x,0,z],[x,h,z],.04,6));
 for(let y=step;y<=h+.01;y+=step)for(let i=0;i<3;i++){const p=L[i],q=L[(i+1)%3];gs.push(tubeG([p[0],y,p[1]],[q[0],y,q[1]],.016),tubeG([p[0],y-step,p[1]],[q[0],y,q[1]],.013))}
 return mergeIdx(gs)}
/* LPDA: zwei übereinanderliegende Träger, neun Dipole von 1,44 m (hinten) bis 0,7 m (vorne), Spitze zeigt zur Piste */
function lpdaG(){const gs=[new T.BoxGeometry(2.3,.035,.035).translate(-1.15,.035,0),new T.BoxGeometry(2.3,.035,.035).translate(-1.15,-.035,0),new T.BoxGeometry(.14,.2,.11).translate(-.02,0,0)];
 for(let i=0;i<9;i++)gs.push(new T.CylinderGeometry(.009,.009,1.44*Math.pow(.915,i),5,1,true).rotateX(Math.PI/2).translate(-.12-i*.255,i%2?.035:-.035,0));
 return mergeIdx(gs)}
/* Gleitwegantenne: drei waagrechte Dipole vor einem Reflektor */
function gsAntG(){const gs=[new T.BoxGeometry(.05,.92,1.32).translate(.03,0,0),new T.BoxGeometry(.2,.14,.14).translate(.15,0,0)];
 for(const y of[-.29,0,.29])gs.push(new T.CylinderGeometry(.011,.011,.47,6,1,true).rotateX(Math.PI/2).translate(-.24,y,0),new T.BoxGeometry(.24,.028,.028).translate(-.12,y,0));
 return mergeIdx(gs)}
Object.assign(PG,{
 loc_ant:[lpdaG(),NM.gal],loc_post:[cyl(.055,.065,LOCH-.1,10).translate(0,(LOCH-.1)/2,0),NM.frp],loc_foot:[bxg(.5,.12,.5).translate(0,.06,0),MAT.conc],
 vor_sb:[cyl(.3,.3,.38,16).translate(0,.19,0),NM.rad],vor_sbs:[cyl(.045,.06,.3,8).translate(0,.15,0),NM.gal],
 vor_col:[cyl(.11,.13,1,8).translate(0,.5,0),NM.gal],vor_beam:[bxg(1,.24,.16),NM.gal],
 fn_post:[cyl(.03,.035,2.1,6).translate(0,1.05,0),NM.gal],ndb_ins:[cyl(.06,.06,.5,8).rotateZ(Math.PI/2),NM.rad]});
const LATT={gs:latticeG(12,.62,1.5),ndb:latticeG(NDBH,.5,1.25)},GSANT=gsAntG();

/* Hilfen: Bauteil mit Info zum Antippen; unsichtbare Trefferkörper machen dünne Teile (Gittermast, Träger) antippbar */
const HIT=new T.MeshBasicMaterial({visible:false});
const hit=(id,geo,x,y,z,info)=>{const m=new T.Mesh(geo,HIT);m.position.set(x,y,z);m.userData.info=info;G[id].add(m)};
function mk(id,geo,mat,x,y,z,info,ry=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.userData.info=info;G[id].add(m);return m}
function shelter(id,x,z,ry,w,d,h,info){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;G[id].add(g);
 const a=(geo,mat,px,py,pz)=>{const m=new T.Mesh(geo,mat);m.position.set(px,py,pz);m.userData.info=info;g.add(m)};
 a(bxg(w+1.4,.2,d+1.4),MAT.conc,0,.1,0);a(bxg(w,h,d),NM.cont,0,.2+h/2,0);a(bxg(w+.14,.12,d+.14),MAT.grey,0,.2+h+.06,0);
 a(bxg(.06,2.05,.95),NM.dk,w/2+.03,1.23,-d/4);a(bxg(.5,.6,.95),MAT.alu,w/2+.26,1.7,d/4);a(cyl(.014,.014,1.6,5),NM.dk,-w/3,.2+h+.9,d/3);return g}
function fence(id,x0,z0,x1,z1){for(const [ax,az,bx,bz] of [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]]){const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/3));
 for(let i=0;i<n;i++)put(id,'fn_post',ax+(bx-ax)*i/n,0,az+(bz-az)*i/n);
 const g=new T.PlaneGeometry(L,1.9),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/.5,uv.getY(i)*1.9/.5);
 const m=new T.Mesh(g,NM.fence);m.position.set((ax+bx)/2,1.05,(az+bz)/2);m.rotation.y=-Math.atan2(bz-az,bx-ax);m.userData.info='fence';G[id].add(m)}}
const lineG=(id,P,mat,dash)=>{const g=new T.BufferGeometry().setFromPoints(P.map(p=>new T.Vector3(...p))),l=new T.Line(g,mat);if(dash)l.computeLineDistances();G[id].add(l);return l};
const segG=(id,P,mat)=>{const g=new T.BufferGeometry().setFromPoints(P.map(p=>new T.Vector3(...p)));G[id].add(new T.LineSegments(g,mat))};

/* Texte beim Antippen */
const PINFO={
 loc_ant:{n:'Localizer LPDA antenna',d:'One of 20 log-periodic dipole antennas, horizontally polarised. The array is 51 m wide and transmits two frequencies: course (narrow) and clearance (wide, up to ±35°).'},
 loc_post:{n:'Antenna support',d:'Frangible fibreglass support, 2.45 m high: it breaks away on impact.'},
 loc_foot:{n:'Foundation',d:'Concrete base of the antenna support.'},
 loc_duct:{n:'Cable duct',d:'Feeder cables from the transmitter: each antenna receives carrier plus sidebands (CSB) and sidebands only (SBO), each with its own amplitude and phase.'},
 loc_adu:{n:'Antenna distribution unit',d:'Splits CSB and SBO across the 20 antennas; this creates the 90 Hz and 150 Hz lobes.'},
 loc_sh:{n:'Localizer equipment shelter',d:'Main and standby transmitters, monitor, battery. If a value goes out of tolerance, the monitor switches to standby or shuts the system down.'},
 loc_nf:{n:'Near-field monitor',d:'Receiving antenna 70 m in front of the array on the course line: continuously checks course alignment and course sector.'},
 gs_mast:{n:'Glide path mast',d:'12 m lattice mast, 120 m from the runway centreline and 300 m after the threshold.'},
 gs_lo:{n:'Lower glide path antenna (CSB)',d:`Carrier with sidebands at ${f1(GSH1)} m, that is λ/(4·sin 3°). Together with its mirror image in the ground it radiates most strongly at 3°.`},
 gs_hi:{n:'Upper glide path antenna (SBO)',d:`Sidebands only, at ${f1(GSH2)} m. With its mirror image in the ground it has a null at 3°: there 90 Hz and 150 Hz are equally strong.`},
 gs_nf:{n:'Glide path near-field monitor',d:'Receiving antenna 80 m in front of the mast at 4.2 m, i.e. on the glide path.'},
 gs_sh:{n:'Glide path equipment shelter',d:'Transmitter, monitor and the ILS DME.'},
 dme:{n:'DME antenna (ILS/DME)',d:'Distance measuring, channel 32X, paired with 109.50 MHz. The display shows the slant range to this antenna.'},
 vor_dme:{n:'DME antenna (VOR/DME)',d:'Channel 100Y, paired with 115.35 MHz. The display shows the slant range.'},
 vor_cp:{n:'Counterpoise',d:'Metal mesh, 30 m in diameter, 3 m above the ground. It replaces the uneven ground as a reflector and makes the radiation even.'},
 vor_sb:{n:'Sideband antenna (DVOR)',d:'One of 48 Alford loops on a 13.5 m circle. The sidebands hop round the circle 30 times per second, anticlockwise; the Doppler effect turns this into the direction-dependent 30 Hz signal.'},
 vor_sbs:{n:'Sideband antenna (DVOR)',d:'Mount of one of the 48 antennas.'},
 vor_car:{n:'Carrier antenna (DVOR)',d:'In the centre: carrier with the reference signal (30 Hz AM), the same in all directions.'},
 vor_col:{n:'Steel structure',d:'Supports the counterpoise; the equipment shelter stands underneath.'},vor_beam:{n:'Steel structure',d:'Beam under the counterpoise.'},
 vor_sh:{n:'DVOR equipment shelter',d:'Transmitter, monitor and the switching of the 48 antennas.'},
 vor_mon:{n:'DVOR monitor antenna',d:'80 m away: continuously checks radial and signal strength.'},
 ndb_mast:{n:'NDB antenna mast',d:'20 m guyed lattice mast. The T antenna hangs between two masts.'},
 ndb_ins:{n:'Insulator',d:'Separates the antenna wire from the mast.'},
 ndb_atu:{n:'Antenna tuning unit (ATU)',d:'Matches the short antenna (20 m at 800 m wavelength) to the transmitter.'},
 ndb_sh:{n:'NDB transmitter',d:`375 kHz, ident ${NID.ndb} in Morse (${morse(NID.ndb)}).`},
 ndb_rad:{n:'Ground system',d:'36 buried wires, each 40 m: a good earth for the vertically polarised ground wave.'},
 fence:{n:'Fence',d:'Protects the installation.'},fn_post:{n:'Fence',d:'Protects the installation.'}};

/* Abstrahlung als Shader */
const WV=`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const glf=n=>Number.isInteger(n)?n+'.':String(n);
const WH=`uniform float uT,uA,uNear;uniform vec3 uC;varying vec3 vW;
float lnw(float d,float w){return 1.-smoothstep(w*.6,w*1.6,abs(d));}
vec3 c90=vec3(1.,.74,.16),c150=vec3(.3,.58,1.);`;
const afn=(()=>{let s=0;for(let i=0;i<10;i++)s+=Math.cos(Math.PI*(i+.5)*LOCD/(LOCD*21));return s})();
const WAVES=[];
function wmat(fs){const m=new T.ShaderMaterial({uniforms:{uT:UT,uC:UC,uA:{value:1},uNear:{value:0}},vertexShader:WV,fragmentShader:WH+fs,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 m.extensions.derivatives=true;WAVES.push(m);return m}
const MW={
/* Localizer: Kursantenne als echte Gruppe (20 Elemente, Abstand 2,7 m, λ 2,74 m), Clearance breit bis ±35°, schwache Rückkeule.
   Farbe: 90 Hz links, 150 Hz rechts der Kurslinie im Anflug; voll bei 0,155 DDM am Rand des Kurssektors */
loc:wmat(`
const float LX=${glf(NAV.loc.x)},KL=${(2*Math.PI/LAMB.loc).toFixed(5)},DD=${LOCD},SS=${Math.sin(Math.atan(105/NAV.loc.x)).toFixed(6)},AFN=${afn.toFixed(5)};
void main(){
 vec2 p=vec2(vW.x-LX,vW.z);float r=length(p);if(r<1.)discard;
 float th=atan(p.y,-p.x),at=abs(th),s=sin(th),af=0.;
 for(int i=0;i<10;i++){float x=(float(i)+.5)*DD;af+=cos(3.14159*x/(DD*21.))*cos(KL*x*s);}
 af/=AFN;
 float ep=pow(max(cos(th),0.),1.5),I=max(af*af*ep,.2*smoothstep(.68,.56,at))+.1*pow(max(-cos(th),0.),6.)*smoothstep(2600.,500.,r);
 float D=clamp(s/SS,-1.,1.);
 vec3 col=mix(vec3(.96),D<0.?c90:c150,smoothstep(0.,.85,abs(D)));
 float edge=smoothstep(12500.,9000.,r)*smoothstep(3.,25.,r),fall=1./(1.+r/2600.);
 float pu=pow(.5+.5*cos(6.28318*(r/150.-uT*.55)),8.);
 float a=I*fall*edge*(.12+.88*pu)*.8;
 float front=step(p.x,0.),dl=r*s,cl=lnw(dl,fwidth(dl)*1.3);
 float e1=r*sin(th-asin(SS)),e2=r*sin(th+asin(SS)),se=lnw(e1,fwidth(e1))+lnw(e2,fwidth(e2));
 a+=(cl*.8+se*.45*step(.5,fract(r/40.)))*front*edge*smoothstep(0.,60.,r)*smoothstep(60.,500.,length(vW-uC));
 /* Nahfeld: Summe der 20 Antennen als Zeiger (Betrag = Keule, Winkel = Phase). Wellenberge, solange sie mehrere Pixel breit sind, sonst nur die Keule */
 if(uNear>.01&&r<330.){float re=0.,im=0.;
  for(int i=0;i<20;i++){float zi=(float(i)-9.5)*DD;vec2 q=vec2(p.x-.4,p.y-zi);float ri=length(q)+.01,g=cos(3.14159*abs(zi)/(DD*21.))*max(-q.x/ri,0.)/sqrt(ri);re+=g*cos(KL*ri);im+=g*sin(KL*ri);}
  float amp=min(length(vec2(re,im))*sqrt(max(r,4.))/(2.*AFN),1.2),ph=atan(im,re)-uT*KL*3.;
  float aa=smoothstep(.9,2.2,fwidth(KL*r)),cr=mix(pow(.5+.5*cos(ph),3.),.31,aa);
  float nf=uNear*smoothstep(330.,200.,r);
  a=mix(a,amp*(.12+.88*cr)*.95,nf);col=mix(col,mix(col,vec3(1.),.3),nf*.6);}
 gl_FragColor=vec4(col,clamp(a,0.,1.)*uA);}`),
/* Gleitweg im Anflug (senkrechte Fläche über der Pistenachse): Null-Referenz-Antenne. Unten CSB auf h, oben SBO auf 2h, beide mit Spiegelbild im Boden.
   Trägerstärke |sin u|, DDM ~ cos u mit u = 90° · sin(Höhenwinkel) / sin 3°: Gleitweg 3°, Nullstellen 6° und 12°, falsche Gleitwege 9° (verkehrt) und 15° */
gs:wmat(`
const float GX=${glf(NAV.gs.x)},GZ2=${glf(NAV.gs.z*NAV.gs.z)},S3=${Math.sin(3*D2R).toFixed(6)};
void main(){
 float dx=GX-vW.x;if(dx<0.)discard;
 float d=sqrt(dx*dx+GZ2),y=max(vW.y,0.),el=atan(y,d);if(el>.29)discard;
 float r=length(vec2(d,y)),u=1.570796*sin(el)/S3,amp=abs(sin(u)),D=clamp(cos(u)/.37,-1.,1.);
 vec3 col=mix(vec3(.96),D>0.?c150:c90,smoothstep(0.,.85,abs(D)));
 float edge=smoothstep(11000.,8000.,dx)*smoothstep(.29,.25,el),fall=1./(1.+r/2600.);
 float pu=pow(.5+.5*cos(6.28318*(r/130.-uT*.55)),8.);
 float a=amp*amp*fall*edge*(.14+.86*pu)*.7;
 float fu=fwidth(u);
 a+=(lnw(u-1.570796,fu*1.4)*.9+(lnw(u-4.712389,fu*1.2)+lnw(u-7.853982,fu*1.2))*.55+(lnw(u-3.141593,fu)+lnw(u-6.283185,fu))*.35*step(.5,fract(r/50.)))*edge;
 a*=smoothstep(.1,.4,abs(normalize(vW-uC).z));   /* von der Kante gesehen ausblenden */
 gl_FragColor=vec4(col,clamp(a,0.,1.)*uA);}`),
/* Gleitweg in der Nähe des Masts: echte Wellen (λ 0,90 m) der unteren Antenne und ihres Spiegelbilds; ihre Überlagerung bildet die Keulen */
gsn:wmat(`
const float GX=${glf(NAV.gs.x)},H1=${GSH1.toFixed(4)},KG=${(2*Math.PI/LAMB.gs).toFixed(5)},S3=${Math.sin(3*D2R).toFixed(6)};
void main(){
 if(uNear<.01)discard;
 float dx=GX-vW.x;if(dx<.3)discard;
 float y=vW.y,r1=length(vec2(dx,y-H1)),r2=length(vec2(dx,y+H1));
 /* direkte Welle minus Spiegelwelle = Träger mal Keule: sin(Phase) · sin(k·Wegunterschied/2) */
 float s=sin(KG*(r2-r1)*.5),ph=KG*(r1+r2)*.5-uT*KG*1.6;
 float aa=smoothstep(.9,2.2,fwidth(ph)),cr=mix(pow(.5+.5*sin(ph)*sign(s),3.),.31,aa);
 float el=atan(y,dx);if(el>.3)discard;
 float u=1.570796*sin(el)/S3,D=clamp(cos(u)/.37,-1.,1.),fu=fwidth(u);
 vec3 col=mix(vec3(.96),D>0.?c150:c90,smoothstep(0.,.85,abs(D))*.85);
 float a=abs(s)*(.1+.9*cr)*.9+lnw(u-1.570796,fu*1.3)*.7+(lnw(u-3.141593,fu)+lnw(u-6.283185,fu))*.3*step(.5,fract(dx/4.));
 a*=uNear*smoothstep(170.,110.,dx)*smoothstep(34.,22.,y)*smoothstep(.3,.26,el)*smoothstep(.1,.4,abs(normalize(vW-uC).z));
 gl_FragColor=vec4(col,clamp(a,0.,1.)*uA);}`),
/* VOR: Bezugssignal rundum (Blitz, wenn das Umlaufsignal Norden passiert), Umlaufsignal im Uhrzeigersinn, Radiale alle 30° */
vor:wmat(`
const vec2 VC=vec2(${glf(NAV.vor.x)},${glf(NAV.vor.z)});const float TV=${glf(VTV)};
void main(){
 vec2 p=vW.xz-VC;float r=length(p);if(r<15.5)discard;
 float b=atan(p.x,-p.y);if(b<0.)b+=6.283185;
 float ph=fract(uT/TV),dl=mod(ph*6.283185-b,6.283185);
 float sweep=exp(-dl*2.4),core=exp(-pow(min(dl,6.283185-dl)/.035,2.)),flash=exp(-ph*TV/.25);
 float rings=pow(.5+.5*cos(6.283185*(r/240.-uT*.5)),10.);
 float a30=b/.5235988,d30=abs(a30-floor(a30+.5))*.5235988*r,rad=lnw(d30,fwidth(d30)*1.2)*smoothstep(6500.,2500.,r)*smoothstep(500.,700.,r);
 vec3 col=vec3(.25,1.,.72)*(sweep*.5+core)+vec3(.93,.97,1.)*flash*.8+vec3(.55,.82,1.)*(rings*.2+rad*.4);
 float a=max(max(col.r,col.g),col.b);col/=max(a,.001);
 gl_FragColor=vec4(col,clamp(a,0.,1.)/(1.+r/1700.)*smoothstep(7400.,5200.,r)*uA);}`),
/* NDB: Bodenwelle in echter Wellenlänge (375 kHz: 800 m), senkrecht polarisiert, rundum gleich */
ndb:wmat(`
const vec2 NC=vec2(${glf(NAV.ndb.x)},${glf(NAV.ndb.z)});const float LN=${LAMB.ndb.toFixed(1)};
void main(){
 vec2 p=vW.xz-NC;float r=length(p);if(r<3.)discard;
 float c=pow(.5+.5*cos(6.283185*(r/LN-uT*.3)),6.);
 gl_FragColor=vec4(.8,.52,1.,(.06+.8*c)/(1.+r/1800.)*smoothstep(9500.,6500.,r)*mix(.3,1.,smoothstep(20.,320.,r))*uA);}`)};
/* Kompassrose um das DVOR: Radiale wie auf der Karte, Norden oben */
const ROSE=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.85,map:cnv(1024,1024,(x,w)=>{const c=w/2,R=w*.46;x.strokeStyle=x.fillStyle='#8dffd6';
 x.lineWidth=4;x.beginPath();x.arc(c,c,R,0,6.2832);x.stroke();
 for(let d=0;d<360;d+=5){const a=d*D2R,l=d%30?d%10?14:28:46;x.lineWidth=d%30?2:5;x.beginPath();x.moveTo(c+Math.sin(a)*R,c-Math.cos(a)*R);x.lineTo(c+Math.sin(a)*(R-l),c-Math.cos(a)*(R-l));x.stroke()}
 x.font='700 52px Barlow,sans-serif';x.textAlign='center';x.textBaseline='middle';
 ['N','3','6','E','12','15','S','21','24','W','30','33'].forEach((s,i)=>{const a=i*30*D2R;x.save();x.translate(c+Math.sin(a)*(R-88),c-Math.cos(a)*(R-88));x.rotate(a);x.fillText(s,0,0);x.restore()})})});
let vorAct=null;
NM.cp.emissiveMap=NM.cp.map;NM.fence.emissiveMap=NM.fence.map;
function navMode(m){for(const w of WAVES){w.blending=m==='day'?T.NormalBlending:T.AdditiveBlending;w.uniforms.uA.value=m==='day'?.85:m==='dusk'?.95:1;w.needsUpdate=true}
 ROSE.color.setHex(m==='day'?0x2f6b58:0xffffff);
 /* Nachts heben sich die Anlagen leicht ab, damit man sie von nah erkennt */
 const e=m==='night'?.24:m==='dusk'?.1:0;for(const k of['cont','rad','frp','gal','dk','cp','fence'])NM[k].emissive.copy(NM[k].color).multiplyScalar(e)}
/* Pro Bild: Zeit, Nähe der Kamera zu Localizer und Gleitweg, umlaufende Seitenbandantennen des DVOR */
function navTick(){UT.value=t;const c=cam.position;
 MW.loc.uniforms.uNear.value=sstep(750,260,Math.hypot(c.x-NAV.loc.x,c.y,c.z-NAV.loc.z));
 MW.gsn.uniforms.uNear.value=sstep(650,200,Math.hypot(c.x-NAV.gs.x,c.y-6,c.z-NAV.gs.z));
 if(vorAct&&st.vis.w_vor){const a=t/VTV*6.2832,P=vorAct.geometry.attributes.position;
  for(let i=0;i<2;i++){const b=a+i*Math.PI,k=Math.round(b/(6.2832/48))*(6.2832/48);P.setXYZ(i,NAV.vor.x+Math.cos(k)*VSR,VCH+1.05,NAV.vor.z-Math.sin(k)*VSR)}P.needsUpdate=true}}
const wave=(id,geo,mat,ro=2)=>{const m=new T.Mesh(geo,mat);m.renderOrder=ro;m.frustumCulled=false;G[id].add(m);return m};

/* Aufbau aller Anlagen; die Kategorie bestimmt Gleitweg, ILS-Punkte und Schutzbereiche */
function buildNav(K){const c=st.cat,P=c!=='npa',L=NAV.loc,Gs=NAV.gs,V=NAV.vor,N=NAV.ndb,OBN={fx:'Obstacle light',dt:'shines in all directions'},LB=900;let ob;

 /* Localizer: 20 LPDA auf Glasfaserträgern quer zur Achse, Kabelkanal, Verteiler, Technikgebäude, Nahfeld-Monitor */
 for(let i=0;i<LOCN;i++){const z=-LOCW/2+i*LOCD;put('n_loc','loc_post',L.x,0,z);put('n_loc','loc_foot',L.x,0,z);put('n_loc','loc_ant',L.x+.6,LOCH,z)}
 mk('n_loc',bxg(.5,.3,LOCW+3),MAT.conc,L.x+.55,.15,0,'loc_duct');hit('n_loc',bxg(2.05,3.3,LOCW+2),L.x-.78,1.65,0,'loc_ant');
 for(const z of[-1.2,1.2])mk('n_loc',bxg(.7,1.4,.9),NM.cont,L.x+2.6,.7,z,'loc_adu');
 {const dx=47.4,dz=-44;mk('n_loc',bxg(Math.hypot(dx,dz),.12,.7),MAT.conc,L.x+.6+dx/2,.06,dz/2,'loc_duct',Math.atan2(-dz,dx))}
 shelter('n_loc',L.x+48,-44,0,6,2.6,2.8,'loc_sh');
 mk('n_loc',cyl(.04,.05,2.6,8).translate(0,1.3,0),NM.frp,L.x-70,0,0,'loc_nf');mk('n_loc',lpdaG().scale(.55,.55,.55),NM.gal,L.x-70.4,2.65,0,'loc_nf',Math.PI);
 ob=[[L.x,LOCH+.35,-LOCW/2-.1,C.r],[L.x,LOCH+.35,LOCW/2+.1,C.r]];ob.forEach(l=>put('n_loc','ob',l[0],l[1],l[2]));lights('n_loc',ob,OBN);
 label(`Localizer (LOC) ${NID.ils} · 109.50 MHz`,L.x,16,0,{lay:'n_loc'});
 label('20 LPDA antennas, 51 m wide',L.x,7,-LOCW/2-4,{max:LB,lay:'n_loc'});label('Equipment shelter',L.x+48,8,-44,{max:LB,lay:'n_loc'});label('Near-field monitor',L.x-70,6,0,{max:LB,lay:'n_loc'});

 /* Gleitweg (nicht bei Nicht-Präzisionsanflug): Gittermast, zwei Antennen auf der Pistenseite, DME, Technikgebäude, Nahfeld-Monitor */
 if(P){mk('n_gs',LATT.gs,NM.gal,Gs.x,0,Gs.z,'gs_mast');mk('n_gs',bxg(1.2,.3,1.2),MAT.conc,Gs.x,.15,Gs.z,'gs_mast');
  for(const [h,k] of[[GSH1,'gs_lo'],[GSH2,'gs_hi']]){mk('n_gs',GSANT,NM.gal,Gs.x-.15,h,Gs.z-1.05,k);mk('n_gs',bxg(.1,.1,1.05),NM.gal,Gs.x,h,Gs.z-.55,k)}
  shelter('n_gs',Gs.x+9,Gs.z+9,0,3.2,2.5,2.7,'gs_sh');hit('n_gs',cyl(.7,.7,12.4,8),Gs.x,6.2,Gs.z,'gs_mast');hit('n_gs',cyl(.6,.6,7.8,8),Gs.x+14,3.9,Gs.z+5,'dme');
  mk('n_gs',cyl(.07,.09,6,8).translate(0,3,0),NM.gal,Gs.x+14,0,Gs.z+5,'dme');mk('n_gs',cyl(.13,.13,1.7,14).translate(0,.85,0),NM.rad,Gs.x+14,6,Gs.z+5,'dme');
  mk('n_gs',cyl(.035,.04,4.2,8).translate(0,2.1,0),NM.frp,Gs.x-80,0,Gs.z-1,'gs_nf');mk('n_gs',GSANT,NM.gal,Gs.x-80,4.2,Gs.z-1,'gs_nf',Math.PI).scale.setScalar(.5);
  ob=[[Gs.x,12.25,Gs.z,C.r],[Gs.x+14,7.85,Gs.z+5,C.r]];ob.forEach(l=>put('n_gs','ob',l[0],l[1],l[2]));lights('n_gs',ob,OBN);
  label('Glide path (GS) 3° · 332.60 MHz',Gs.x,24,Gs.z,{lay:'n_gs'});
  label(`Upper antenna (SBO) ${f1(GSH2)} m`,Gs.x-1,GSH2+1.5,Gs.z-4,{max:LB,lay:'n_gs'});label(`Lower antenna (CSB) ${f1(GSH1)} m`,Gs.x-1,GSH1+1.2,Gs.z-4,{max:LB,lay:'n_gs'});
  label('DME 32X',Gs.x+14,10,Gs.z+5,{max:LB,lay:'n_gs'});label('Near-field monitor',Gs.x-80,7,Gs.z-1,{max:LB,lay:'n_gs'})}

 /* DVOR/DME: Gegengewicht auf Stahlbau, 48 Seitenbandantennen, Trägerantenne, DME, Technikgebäude darunter, Monitor, Zaun */
 mk('n_vor',cyl(VCP,VCP,.12,72),NM.cp,V.x,VCH,V.z,'vor_cp');
 for(let k=0;k<16;k++){const a=k*Math.PI/8;put('n_vor','vor_beam',V.x+Math.cos(a)*VCP/2,VCH-.2,V.z-Math.sin(a)*VCP/2,a,0,VCP,1,1);
  put('n_vor','vor_col',V.x+Math.cos(a)*(VCP-.8),0,V.z-Math.sin(a)*(VCP-.8),0,0,1,VCH-.06,1);if(k%2===0)put('n_vor','vor_col',V.x+Math.cos(a)*8,0,V.z-Math.sin(a)*8,0,0,1,VCH-.06,1)}
 for(let k=0;k<48;k++){const a=k*Math.PI/24,x=V.x+Math.cos(a)*VSR,z=V.z-Math.sin(a)*VSR;put('n_vor','vor_sbs',x,VCH+.06,z);put('n_vor','vor_sb',x,VCH+.36,z)}
 mk('n_vor',cyl(.42,.42,.5,20).translate(0,.25,0),NM.rad,V.x,VCH+.6,V.z,'vor_car');mk('n_vor',cyl(.2,.25,.55,12).translate(0,.27,0),NM.gal,V.x,VCH+.06,V.z,'vor_car');
 mk('n_vor',cyl(.07,.09,3.4,8).translate(0,1.7,0),NM.gal,V.x,VCH+1.1,V.z,'vor_dme');mk('n_vor',cyl(.13,.13,1.6,14).translate(0,.8,0),NM.rad,V.x,VCH+4.5,V.z,'vor_dme');
 shelter('n_vor',V.x,V.z,0,5.5,4,2.3,'vor_sh');mk('n_vor',bxg(.7,VCH,.12),NM.gal,V.x+VCP+.35,VCH/2,V.z,'vor_col');
 const mx=V.x-57,mz=V.z+57;mk('n_vor',cyl(.06,.08,7,8).translate(0,3.5,0),NM.gal,mx,0,mz,'vor_mon');mk('n_vor',cyl(.25,.25,.3,12).translate(0,.15,0),NM.rad,mx,7,mz,'vor_mon');
 fence('n_vor',V.x-30,V.z-30,V.x+30,V.z+30);
 ob=[[V.x,VCH+6.25,V.z,C.r]];put('n_vor','ob',...ob[0].slice(0,3));lights('n_vor',ob,OBN);
 label(`DVOR/DME ${NID.vor} · 115.35 MHz`,V.x,30,V.z,{lay:'n_vor'});
 label('48 sideband antennas',V.x+VSR,VCH+3,V.z+VSR,{max:LB,lay:'n_vor'});label('Carrier antenna',V.x-.5,VCH+2.2,V.z-1,{max:300,lay:'n_vor'});label('DME 100Y',V.x,VCH+8,V.z,{max:LB,lay:'n_vor'});
 label('Counterpoise 30 m',V.x-VCP,VCH+1.5,V.z,{max:LB,lay:'n_vor'});label('Monitor antenna',mx,10,mz,{max:LB,lay:'n_vor'});

 /* NDB: T-Antenne zwischen zwei abgespannten Gittermasten, Abstimmgerät, Sender, Erdnetz, Zaun */
 const wire=[];
 for(const s of[-1,1]){const z=N.z+s*NDBS/2;mk('n_ndb',LATT.ndb,NM.gal,N.x,0,z,'ndb_mast');hit('n_ndb',cyl(.8,.8,NDBH,8),N.x,NDBH/2,z,'ndb_mast');mk('n_ndb',bxg(1,.3,1),MAT.conc,N.x,.15,z,'ndb_mast');
  for(let k=0;k<3;k++){const a=s*Math.PI/2+(k-1)*2.0944,ax=N.x+Math.cos(a)*13,az=z+Math.sin(a)*13;for(const h of[NDBH*.55,NDBH-.3])wire.push([N.x,h,z],[ax,.2,az]);mk('n_ndb',bxg(.5,.25,.5),MAT.conc,ax,.12,az,'ndb_mast')}
  put('n_ndb','ndb_ins',N.x,NDBH-.5,z-s*1.2,Math.PI/2)}
 const sag=[];for(let i=0;i<=24;i++){const u=i/24;sag.push([N.x,NDBH-.5-.9*Math.sin(Math.PI*u),N.z-NDBS/2+1.5+(NDBS-3)*u])}
 lineG('n_ndb',sag,NM.wire);segG('n_ndb',[...wire,[N.x,NDBH-1.4,N.z],[N.x,1.9,N.z]],NM.wire);
 mk('n_ndb',bxg(1.6,1.9,1.3),NM.cont,N.x,.95,N.z,'ndb_atu');shelter('n_ndb',N.x+22,N.z+28,0,4,2.6,2.7,'ndb_sh');
 const q=[];for(let k=0;k<36;k++){const a=k*Math.PI/18;sg(q,N.x+Math.cos(a)*1.2,N.z+Math.sin(a)*1.2,N.x+Math.cos(a)*40,N.z+Math.sin(a)*40,.09)}
 const rm=mesh(q,NM.dk,.025,.02);rm.userData.info='ndb_rad';G.n_ndb.add(rm);
 fence('n_ndb',N.x-18,N.z-41,N.x+34,N.z+41);
 ob=[[N.x,NDBH+.25,N.z-NDBS/2,C.r],[N.x,NDBH+.25,N.z+NDBS/2,C.r]];ob.forEach(l=>put('n_ndb','ob',l[0],l[1],l[2]));lights('n_ndb',ob,OBN);
 label(`NDB ${NID.ndb} · 375 kHz`,N.x+8,34,N.z,{lay:'n_ndb'});
 label('T antenna',N.x,NDBH+3,N.z+8,{max:LB,lay:'n_ndb'});label('Tuning unit (ATU)',N.x,4,N.z,{max:500,lay:'n_ndb'});label('Transmitter',N.x+22,7,N.z+28,{max:LB,lay:'n_ndb'});label('Ground system 36 × 40 m',N.x-30,3,N.z-14,{max:LB,lay:'n_ndb'});

 /* Abstrahlung */
 wave('w_loc',new T.PlaneGeometry(L.x+12100,15000).rotateX(-Math.PI/2).translate((L.x-6900)/2,.4,0),MW.loc);
 label('90 Hz dominates (left on approach)',L.x-3800,40,-430,{lay:'w_loc',max:4500});label('150 Hz dominates (right on approach)',L.x-3800,40,430,{lay:'w_loc',max:4500});
 label('Course line: 90 Hz = 150 Hz',-2600,50,0,{lay:'w_loc',max:4500});label('Course sector 210 m wide at the threshold',-60,30,-105,{lay:'w_loc',max:5000});
 if(P){wave('w_gs',new T.PlaneGeometry(Gs.x+9500,3000).translate((Gs.x-9500)/2,1500,0),MW.gs);
  wave('w_gs',new T.PlaneGeometry(170,34).translate(Gs.x-84.7,17,Gs.z-1.05),MW.gsn,3);
  const dx=4000,X=Gs.x-dx,hd=a=>Math.hypot(dx,Gs.z)*Math.tan(a*D2R);
  label('Glide path 3°',X,hd(3)+8,0,{lay:'w_gs',max:7000});label('No indication at 6° (flag)',X,hd(6),0,{lay:'w_gs',max:7000});label('False glide path 9°, reversed indication',X,hd(9),0,{lay:'w_gs',max:7000});
  label('False glide path 15°',X,hd(15),0,{lay:'w_gs',max:7000});label('90 Hz dominates (above)',X-1800,hd(4.6)+90,0,{lay:'w_gs',max:7000});label('150 Hz dominates (below)',X-1800,hd(1.6),0,{lay:'w_gs',max:7000});
  label('Wave from the lower antenna + reflected wave from the ground',Gs.x-110,12,Gs.z-1,{lay:'w_gs',max:700})}
 wave('w_vor',new T.CircleGeometry(7600,160).rotateX(-Math.PI/2).translate(V.x,.5,V.z),MW.vor);
 const rose=new T.Mesh(new T.PlaneGeometry(1400,1400).rotateX(-Math.PI/2).translate(V.x,.55,V.z),ROSE);rose.renderOrder=2;G.w_vor.add(rose);
 vorAct=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([V.x,VCH+.55,V.z,V.x,VCH+.55,V.z],3)),
  own(new T.PointsMaterial({size:3.4,map:glow,color:0x8dffd6,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending})));vorAct.renderOrder=6;vorAct.frustumCulled=false;G.w_vor.add(vorAct);
 label('Reference signal in all directions: flash when the rotating signal passes north',V.x,60,V.z-2300,{lay:'w_vor',max:5000});label('Rotating signal clockwise: radial = phase difference',V.x+2300,60,V.z,{lay:'w_vor',max:5000});
 label('Sidebands hop anticlockwise',V.x+VSR+3,VCH+4.5,V.z-VSR,{lay:'w_vor',max:400});
 wave('w_ndb',new T.CircleGeometry(9600,160).rotateX(-Math.PI/2).translate(N.x,.45,N.z),MW.ndb);
 label('NDB ground wave: 800 m wavelength, to scale',N.x-1500,40,N.z-900,{lay:'w_ndb',max:4500});

 /* Gleitweg, ILS-Punkte A bis E und Entscheidungshöhen (nur Präzisionsanflug) */
 if(P){const gp=[];for(let x=-9000;x<=Gs.x;x+=x<-1500?250:25)gp.push([x,gyp(x),0]);lineG('n_ilsp',gp,NM.gp);
  lineG('n_ilsp',[[-1200,(Gs.x+1200)*TAN3,0],[Gs.x,0,0]],NM.gpd,1);
  const pts=[['Point A · 4 NM before the threshold',-7500,gyp(-7500)],['Point B · 1050 m',-1050,gyp(-1050)],['Point C · 30 m (100 ft)',Gs.x-30/TAN3,30],
   [`Point T · ILS reference datum height ${f1(RDH)} m`,0,RDH],...(c==='cat3'?[['Point D · 900 m after the threshold, 4 m',900,4],['Point E · 600 m before the end, 4 m',RL-600,4]]:[])];
  lights('n_ilsp',pts.map(([n,x,y])=>[x,y,0,0xff8fcb,n]),{fx:'ILS point per ICAO Annex 10',dt:'reference point for guidance accuracy'});
  pts.forEach(([n,x,y],i)=>label(n,x,y+(i>3?10:14),i===3?-24:0,{max:i?6000:30000,lay:'n_ilsp'}));
  if(c==='cat3')lineG('n_ilsp',[[0,RDH,0],[900,4,0],[RL-600,4,0]],NM.gpd,1);
  /* Entscheidungshöhen als Tore im Gleitweg; die gewählte Kategorie hell */
  for(const [k,ft,txt] of[['cat1',200,'DH 200 ft · CAT I · RVR from 550 m'],['cat2',100,'DH 100 ft · CAT II · RVR from 300 m'],['cat3',50,'CAT III: DH below 100 ft (here 50 ft) or none · RVR below 300 m']]){
   const h=ft*FT,x=Gs.x-h/TAN3,on=k===c,w=40,hh=10;
   lineG('n_ilsp',[[x,h-hh,-w],[x,h+hh,-w],[x,h+hh,w],[x,h-hh,w],[x,h-hh,-w]],on?NM.gateOn:NM.gate);
   if(on){const f=new T.Mesh(new T.PlaneGeometry(2*w,2*hh).rotateY(Math.PI/2).translate(x,h,0),NM.gateF);G.n_ilsp.add(f)}
   label(txt,x,h+hh+4,on?-w:w,{max:on?9000:2500,lay:'n_ilsp'})}}

 /* Schutzbereiche (Beispiel B747 nach ICAO Annex 10, Anhang C): Localizer X ab der Antenne zur Piste, ± Y; Gleitweg X vor dem Mast, Y zur Piste */
 const [lx,ly]=c==='cat3'?[2750,90]:c==='cat2'?[1220,90]:[600,60],[gx,gy]=c==='cat1'||c==='npa'?[915,60]:[975,90];
 const pl=(cx,cz,w,d,uw,ud,mat)=>{const g=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(cx,.03,cz),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*uw,uv.getY(i)*ud);const m=new T.Mesh(g,mat);m.renderOrder=1;G.n_crit.add(m)};
 const area=(x0,x1,z0,z1)=>{const b=8,w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;pl(cx,cz,w,d,1,1,NM.critF);
  pl(cx,z0+b/2,w,b,w/b,1,NM.crit);pl(cx,z1-b/2,w,b,w/b,1,NM.crit);pl(x0+b/2,cz,b,d-2*b,1,(d-2*b)/b,NM.crit);pl(x1-b/2,cz,b,d-2*b,1,(d-2*b)/b,NM.crit);
  lineG('n_crit',[[x0,.05,z0],[x1,.05,z0],[x1,.05,z1],[x0,.05,z1],[x0,.05,z0]],NM.critL)};
 area(L.x-lx,L.x+30,-ly,ly);label(`LOC critical area ${CATS[c].s}: ${fmt(lx)} m × ±${ly} m`,L.x-lx/2,14,-ly,{lay:'n_crit'});
 if(P){area(Gs.x-gx,Gs.x+30,Gs.z-gy,Gs.z+15);label(`GS critical area ${CATS[c].s}: ${fmt(gx)} m × ${gy} m`,Gs.x-gx/2,14,Gs.z+15,{lay:'n_crit'})}}
