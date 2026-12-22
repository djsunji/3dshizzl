/* ---- engines: Pratt & Whitney PW1900G in its nacelle (realism pass, 22.12.2026) ----
   Outer size after the APM side view: intake lip at station 13.5, lowest point 0.57 m at 15.7, fan nozzle at 17.19.
   Fan 1.85 m (73 in) with 18 wide-chord blades and the spinner, duct lines after the engine page pw1900g/ of this repository.
   Local frame of an engine: a = metres aft of the lip, r = radius, angle 0 = up. Inside: intake liner, fan, exit guide vanes,
   core cowl, core nozzle and plug. The intake is drooped (top lip forward) and the keel slightly flattened. */
{
const NS=72,nacLine=new T.LineBasicMaterial({color:0x05091a,transparent:true,opacity:0.55});
// outer cowl and bypass duct wall
const NO=[[0,0.965],[0.004,0.985],[0.015,1.003],[0.04,1.026],[0.09,1.052],[0.2,1.082],[0.4,1.102],[0.77,1.116],[1.36,1.12],[2.1,1.117],[2.6,1.092],[3.1,1.015],[3.47,0.905],[3.69,0.833]];
const NI=[[0,0.965],[0.004,0.948],[0.015,0.931],[0.04,0.914],[0.09,0.899],[0.16,0.893],[0.3,0.893],[0.5,0.905],[0.77,0.924],[1.05,0.929],[2.0,0.929],[2.6,0.944],[3.1,0.928],[3.47,0.878],[3.69,0.822]];
const sq=tb=>{const f=mono(tb.map(k=>Math.sqrt(k[0])),tb.map(k=>k[1]));return a=>f(Math.sqrt(Math.max(a,0)));};
const fNO=sq(NO),fNI=sq(NI);
// drooped intake: the lip plane leans 4.5 deg, top forward; keel 4 cm flatter between intake and nozzle
const bend=outer=>(a,r,th)=>{const c=Math.cos(th),dr=1-smooth(0,1.25,a),kb=outer?0.036*Math.pow(Math.max(0,-c),2)*smooth(0.1,1.0,a)*(1-smooth(2.7,3.69,a)):0;return revPt(a-0.076*c*dr,r*(1-kb),th);};
const samp=(f,a0,a1,n,pw=1)=>{const o=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,Math.pow(i/n,pw));o.push([a,f(a)]);}return o;};
const lipIn=samp(fNI,0,0.13,14,2).reverse(),lipOut=samp(fNO,0,0.09,14,2).slice(1);
const gLip=revG(lipIn.concat(lipOut),NS,{pos:bend(true),inner:true});
const gCowl=revG(samp(fNO,0.09,3.69,48),NS,{pos:bend(true)});
const gInl=revG(samp(fNI,0.13,1.06,16),NS,{pos:bend(false),inner:true});
const gDuct=revG(samp(fNI,1.06,3.69,24).concat([[3.69,0.833]]),NS,{pos:bend(false),inner:true});
// spinner and fan hub (fan hub front at a = 1.08)
const AF=1.08,SP=[[-0.419,0.001],[-0.413,0.018],[-0.39,0.046],[-0.34,0.085],[-0.26,0.135],[-0.17,0.181],[-0.08,0.219],[0,0.245],[0.08,0.268],[0.16,0.292],[0.24,0.316],[0.32,0.336],[0.40,0.348]];
const fHub=mono(SP.map(k=>k[0]),SP.map(k=>k[1]));
// spinner texture: dark cone with the white swirl that shows the fan turning
const spTex=canvasTex(256,256);{const g=spTex.image.getContext('2d');g.fillStyle='#3b4148';g.fillRect(0,0,256,256);g.fillStyle='#c9ced3';g.fillRect(0,170,256,86);
 g.strokeStyle='#f4f6f7';g.lineWidth=13;g.lineCap='round';for(const o of [-256,0,256]){g.beginPath();g.moveTo(o+20,150);g.bezierCurveTo(o+90,140,o+150,90,o+190,22);g.stroke();}spTex.needsUpdate=true;}
const mSpin=mat('#ffffff',{map:spTex,roughness:0.42,metalness:0.35});
// one fan blade: sections from hub to tip, staggered more and more towards the tip, swept leading edge
function bladeG(){const nv=12,nu=7,rings=[];
 for(let k=0;k<=nv;k++){const v=k/nv,r=lerp(0.262,0.921,v),ch=lerp(0.27,0.385,Math.pow(v,0.8)),sg=0.20+0.92*Math.pow(v,0.85),cam=lerp(0.10,0.012,Math.pow(v,0.7)),th=lerp(0.085,0.024,Math.pow(v,0.6));
  const sw=-0.045*Math.sin(Math.PI*Math.pow(v,1.25))+0.03*v*v*v,ln=0.028*Math.sin(Math.PI*v),cs=Math.cos(sg),sn=Math.sin(sg),ring=[];
  const pt=(u,side)=>{const e=1-4*u*u,off=cam*ch*e+side*0.5*th*ch*Math.pow(Math.max(e,0),0.62);const da=u*ch*cs+sw-off*sn,dt=u*ch*sn+ln+off*cs,ph=dt/r;return V(-(AF+0.16+da),r*Math.cos(ph),r*Math.sin(ph));};
  for(let i=0;i<=nu;i++)ring.push(pt(-0.5+i/nu,1));for(let i=nu-1;i>=1;i--)ring.push(pt(-0.5+i/nu,-1));rings.push(ring);}
 return skinG(rings,{capEnd:true});}
const gBlade=bladeG(),blades=[];for(let k=0;k<18;k++){const g=gBlade.clone();g.rotateX(k/18*TAU);blades.push(g);}
const gFan=mergeG(blades);
// exit guide vanes behind the fan (44, number approximated as on the engine page)
const gVane=(()=>{const rings=[];for(let k=0;k<=4;k++){const v=k/4,r=lerp(0.50,0.932,v),ch=lerp(0.15,0.19,v),ring=[];for(const q of [[-0.5,0],[-0.2,0.012],[0.2,0.012],[0.5,0],[0.2,-0.004],[-0.2,-0.004]]){const da=q[0]*ch+0.10*v,dt=q[0]*ch*0.22+q[1]-0.06*q[0]*q[0];ring.push(V(-(AF+0.86+da),r,dt));}rings.push(ring);}return skinG(rings,{});})();
const lat=(pts,seg=56)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(p[1],0.0005),p[0])),seg);g.rotateZ(Math.PI/2);return g;};
const ann=(a,r0,r1)=>{const g=new T.RingGeometry(r0,r1,56,1);g.rotateY(Math.PI/2);g.translate(-a,0,0);return g;};

for(const sd of [1,-1]){const z=ZE*sd;const grp=new T.Group();grp.position.copy(P(XL,YE,z));G.eng.add(grp);
 const put=(g,m,pid='eng',ud)=>{const me=new T.Mesh(g,m);me.castShadow=true;grp.add(me);tag(me,pid,ud);return me;};
 put(gCowl,M.nac,'eng',{skin:1});put(gLip,M.lip,'eng',{skin:1});put(gInl,M.inl,'eng',{skin:1}).castShadow=false;put(gDuct,M.duct,'eng',{skin:1}).castShadow=false;
 // fan rotor: turns on its own in flight (angle from the clock, so pages that cut the aircraft out get it too)
 const rot=new T.Group();grp.add(rot);
 const spn=new T.Mesh(lat(SP.map(k=>[AF+k[0],k[1]]),48),mSpin);rot.add(spn);tag(spn,'eng');
 const fb=new T.Mesh(gFan,M.blade);rot.add(fb);tag(fb,'eng');
 {let ang=sd*0.4,t0=0;spn.onBeforeRender=()=>{const now=performance.now();if(!reduce&&t0)ang+=Math.min(0.16,(now-t0)/1000*8.5);t0=now;rot.rotation.x=-ang;};}
 // guide vanes, core cowl inside the duct, back walls so that nobody sees through the engine
 const vn=new T.InstancedMesh(gVane,M.vane,44),m4=new T.Matrix4();for(let k=0;k<44;k++)vn.setMatrixAt(k,m4.makeRotationX((k+0.5)/44*TAU));vn.frustumCulled=false;grp.add(vn);tag(vn,'eng');
 put(lat([[AF+0.40,0.348],[AF+0.5,0.38],[AF+0.66,0.47],[AF+0.9,0.535],[2.4,0.575],[2.9,0.612],[3.3,0.63]],48),M.duct).castShadow=false;
 put(ann(2.42,0.55,0.94),M.duct).castShadow=false;put(ann(3.2,0.6,0.94),M.duct).castShadow=false;
 // core cowl, core nozzle and plug behind the fan nozzle
 put(lat([[3.25,0.632],[3.5,0.625],[3.69,0.608],[4.0,0.565],[4.35,0.495],[4.7,0.415],[4.95,0.358],[4.955,0.34],[4.9,0.332],[4.5,0.345]],56),M.hot);
 put(ann(4.52,0.02,0.35),M.duct).castShadow=false;
 put(lat([[4.4,0.25],[4.7,0.248],[4.95,0.22],[5.15,0.165],[5.3,0.105],[5.4,0.05],[5.44,0.001]],40),M.plug);
 // panel joints of the nacelle: intake / fan cowl / thrust reverser, and the split line of the cowl doors along the keel
 for(const a of [1.02,2.3]){const pts=[];for(let j=0;j<=NS;j++)pts.push(bend(true)(a,fNO(a)+0.004,j/NS*TAU));grp.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),nacLine));}
 {const pts=[];for(let a=1.02;a<=3.66;a+=0.12)pts.push(bend(true)(a,fNO(a)+0.004,Math.PI));grp.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),nacLine));}
 // nacelle strake on the inboard side: its vortex keeps the flow over the wing attached at high angle of attack
 {const s=new T.Shape();s.moveTo(-0.78,-0.03);s.lineTo(-1.72,-0.03);s.lineTo(-1.66,0.2);s.lineTo(-1.28,0.13);s.lineTo(-0.78,-0.03);
  const g=new T.ExtrudeGeometry(s,{depth:0.022,bevelEnabled:false});g.translate(0,0,-0.011);const th=-sd*(Math.PI/2-0.62);g.translate(0,1.12,0);g.rotateX(th);put(g,M.nac,'eng',{skin:1});}

 // pylon: from the nacelle crown up to the wing leading edge and along the lower wing surface, ending in a pointed fairing
 {const S=W[sd],sE=ZE,q=S.pl(sE),xLE=q.xle,low=X=>{const f=clamp((X-xLE)/q.c,0.004,0.95);return S.pt(sE,f,0).y;};
  const top=X=>X<xLE+0.05?lerp(YE+fNO(X-XL)*0.97,low(xLE+0.25)+0.10,smooth(XL+0.75,xLE+0.05,X)):low(Math.max(X,xLE+0.25))+0.10;
  // lower edge: sunk a little into the cowl, behind the fan nozzle down to the core cowl (it crosses the fan stream), then up to the wing
  const bot=X=>{const a=X-XL;return a<3.6?YE+fNO(a)*Math.cos(0.19)-0.05:a<4.55?YE+lerp(0.78,0.5,smooth(3.6,3.75,a)):lerp(YE+0.5,low(19.55)+0.02,smooth(XL+4.55,19.5,X));};
  const wid=X=>0.21*Math.pow(smooth(XL+0.72,XL+1.9,X),0.6)*(1-0.92*smooth(18.3,19.6,X))+0.012;
  const rings=[];for(let k=0;k<=44;k++){const X=lerp(XL+0.72,19.6,k/44),yt=top(X),yb=Math.min(bot(X),yt-0.02),hw=wid(X),ring=[];
   for(let j=0;j<20;j++){const t=j/20*TAU,cs=Math.cos(t),sn=Math.sin(t);ring.push(P(X,(yt+yb)/2+(yt-yb)/2*sp(cs,0.5),z+hw*sp(sn,0.7)));}rings.push(ring);}
  const pm=new T.Mesh(skinG(rings,{capStart:true,capEnd:true,out:p=>V(0,0,p.z-z)}),M.nac);pm.castShadow=true;G.eng.add(pm);tag(pm,'pylon',{skin:1});}

 // engine systems inside the nacelle
 const edp=boxAt(15.4,15.8,0.84,1.04,z-0.16,z+0.06,sd<0?S_.h1:S_.h2);G.hyd.add(edp);tag(edp,'edp');
 const idg=boxAt(15.9,16.4,0.84,1.08,z-0.05,z+0.2,S_.el);G.elec.add(idg);tag(idg,'idg');
 const eai=new T.Mesh(new T.TorusGeometry(0.985,0.03,8,48),S_.pn);eai.rotation.y=Math.PI/2;eai.position.copy(P(XL+0.06,YE,z));G.pneu.add(eai);tag(eai,'eai');
 const lp=new T.Mesh(new T.TorusGeometry(0.56,0.025,6,40),S_.fi);lp.rotation.y=Math.PI/2;lp.position.copy(P(XL+2.9,YE,z));G.fire.add(lp);tag(lp,'loop');
 const lp2=lp.clone();lp2.position.copy(P(XL+3.5,YE,z));G.fire.add(lp2);tag(lp2,'loop');
 const pc=boxAt(15.9,16.7,2.72,2.92,z-0.12,z+0.12,S_.pn);G.pneu.add(pc);tag(pc,'precool');
}
}
