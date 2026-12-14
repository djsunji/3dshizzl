/* ---------- volumetric clouds ---------- */
/* All puff clouds are splatted into one density grid over the whole area (y 0–14 km).
   Sun and sky light are precomputed per voxel. The GPU ray-marches the grid with detail noise
   and a short shadow ray, which shapes the billows. */
const VCL=['wfc','cfc','cb','foehn','high'];
const VX=Math.round(150*K),VY=88,VZ=Math.round(100*K),VN=VX*VY*VZ,VZS=VX*VY,vdx=2*XW/VX,vdz=2*ZW/VZ;
let vdy=14/VY;/* the grid reaches 14 km in Europe and higher in the tropics (see setScene) */
const VOL={on:false,ok:false,dirty:true,ldirty:false,lt:0,qs:0.75,ema:16,slow:0,tex:null,note:'',live:false,slice:9};
const vD=new Float32Array(VN),vB=new Float32Array(VN),vT=new Uint8Array(VN*4);
const sunD=sun.position.clone().normalize();
const layerOf=m=>{let o=m.parent;while(o){for(const k in L)if(L[k].g===o)return k;o=o.parent;}return null;};
function vSplat(cx,cy,cz,rx,ry,rz,cs,sn,s,kb){
  const sf=1-kb;rx*=1+0.2*sf;rz*=1+0.2*sf;ry*=1+0.35*sf;
  rx=Math.max(rx,vdx*0.9);rz=Math.max(rz,vdz*0.9);if(ry<vdy*0.9){s*=0.4+0.6*ry/(vdy*0.9);ry=vdy*0.9;}
  const fb=1+0.25*kb,R=Math.max(rx,rz)*1.25,Ry=ry*1.25,
    x0=Math.max(0,Math.floor((cx-R+XW)/vdx)),x1=Math.min(VX-1,Math.ceil((cx+R+XW)/vdx)),
    y0=Math.max(0,Math.floor((cy-Ry/fb)/vdy)),y1=Math.min(VY-1,Math.ceil((cy+Ry)/vdy)),
    z0=Math.max(0,Math.floor((cz-R+ZW)/vdz)),z1=Math.min(VZ-1,Math.ceil((cz+R+ZW)/vdz));
  for(let iz=z0;iz<=z1;iz++){const dz=(iz+0.5)*vdz-ZW-cz;
    for(let ix=x0;ix<=x1;ix++){const dx=(ix+0.5)*vdx-XW-cx,u=(cs*dx-sn*dz)/rx,w=(sn*dx+cs*dz)/rz,h2=u*u+w*w;if(h2>=1.5625)continue;
      for(let iy=y0;iy<=y1;iy++){let dy=((iy+0.5)*vdy-cy)/ry;if(dy<0)dy*=fb;const q=h2+dy*dy;if(q>=1.5625)continue;
        const c=s*(1-smooth(0.3,1.5625,q)),v=ix+iy*VX+iz*VZS,d=vD[v];vD[v]=d+c-d*c;if(c*kb>vB[v])vB[v]=c*kb;}}}
}
function vDensity(){
  vD.fill(0);vB.fill(0);
  for(const m of PUFF){const k=m.userData.layer||(m.userData.layer=layerOf(m));if(!k||!L[k].on||L[k].s!==SCN)continue;
    const b=m.userData.m0,kd=m.userData.kind||[0.5],op=m.userData.op*(kd[3]||1);
    for(let i=0;i<m.count;i++){const o=i*16,sx=Math.hypot(b[o],b[o+1],b[o+2]);if(!sx||slabOut(b[o+12],b[o+14]))continue;
      const sy=Math.hypot(b[o+4],b[o+5],b[o+6]),sz=Math.hypot(b[o+8],b[o+9],b[o+10]),cy=b[o+13];let kb=kd[0];
      if(kd[2])kb*=1-0.65*smooth(8.4,10.6,cy)*(1-smooth(10.9,11.4,cy));
      vSplat(b[o+12],cy,b[o+14],sx,sy,sz,b[o]/sx,-b[o+2]/sx,op,kb);}}
  if(SCN==='eu'&&L.foehn.on)for(const l of LENSM)vSplat(l.x,l.y,l.z,l.a,0.17,0.27,1,0,l.op,0);
}
/* sun and sky light, layer by layer from the top: T is the light from the sun, A the light from the sky above */
const NH=VX*VZ,LB={T0:new Float32Array(NH),T1:new Float32Array(NH),A0:new Float32Array(NH),A1:new Float32Array(NH)};let LP=null;
function vLightBegin(){const s=sunD,dyw=vdy*EX,len=dyw/s.y;LP={ox:(s.x/s.y)*dyw/vdx,oz:(s.z/s.y)*dyw/vdz,sg:4.0*len,sa:2.2*dyw};LB.T0.fill(1);LB.A0.fill(1);}
function vLightSlice(iy){
  const {ox,oz,sg,sa}=LP,T0=LB.T0,T1=LB.T1,A0=LB.A0,A1=LB.A1,yo=(iy+1)*VX,top=iy===VY-1;
  for(let iz=0;iz<VZ;iz++)for(let ix=0;ix<VX;ix++){const h=iz*VX+ix;let t=1,a=1;
    if(!top){a=A0[h]*Math.exp(-sa*Math.max(0,vD[ix+yo+iz*VZS]-0.22)/0.78);const px=ix+ox,pz=iz+oz;
      if(px>=0&&px<=VX-1&&pz>=0&&pz<=VZ-1){const xa=Math.floor(px),za=Math.floor(pz),xb=Math.min(VX-1,xa+1),zb=Math.min(VZ-1,za+1),fx=px-xa,fz=pz-za;
        const tp=lerp(lerp(T0[za*VX+xa],T0[za*VX+xb],fx),lerp(T0[zb*VX+xa],T0[zb*VX+xb],fx),fz),
          dp=lerp(lerp(vD[xa+yo+za*VZS],vD[xb+yo+za*VZS],fx),lerp(vD[xa+yo+zb*VZS],vD[xb+yo+zb*VZS],fx),fz);
        t=tp*Math.exp(-sg*Math.max(0,dp-0.22)/0.78);}}
    T1[h]=t;A1[h]=a;const v=ix+iy*VX+iz*VZS,q=v*4,d=vD[v];
    vT[q]=Math.round(Math.min(1,d)*255);vT[q+1]=Math.round(t*255);vT[q+2]=d>0.002?Math.round(Math.min(1,vB[v]/d)*255):0;vT[q+3]=Math.round(a*255);}
  LB.T0=T1;LB.T1=T0;LB.A0=A1;LB.A1=A0;
}
function vLight(){vLightBegin();for(let iy=VY-1;iy>=0;iy--)vLightSlice(iy);}
function vSun(x,y,z){const fx=clamp((x+XW)/vdx-0.5,0,VX-1.001),fz=clamp((z+ZW)/vdz-0.5,0,VZ-1.001),o=clamp(Math.floor(y/vdy),0,VY-1)*VX,xa=Math.floor(fx),za=Math.floor(fz),ax=fx-xa,az=fz-za,
  g=(i,k)=>vT[(i+o+k*VZS)*4+1];return lerp(lerp(g(xa,za),g(xa+1,za),ax),lerp(g(xa,za+1),g(xa+1,za+1),ax),az)/255;}
/* the shadow factor of each vertex is kept, so a special scene can repaint its ground between two volume updates (reshade) */
function vShadows(){
  for(const [M,B] of SCE[SCN].shadow()){if(!M)continue;const p=M.geometry.attributes.position,c=M.geometry.attributes.color;
    let S=M.userData.sh;if(!S||S.length!==p.count)S=M.userData.sh=new Float32Array(p.count);
    for(let i=0;i<p.count;i++){const s=S[i]=0.45+0.55*vSun(p.getX(i),Math.max(0,p.getY(i))+0.2,p.getZ(i));c.array[i*3]=B[i*3]*s;c.array[i*3+1]=B[i*3+1]*s;c.array[i*3+2]=B[i*3+2]*s;}
    c.needsUpdate=true;}
}
function vNoShadow(){for(const [M,B] of SCE[SCN].shadow()){if(!M)continue;const c=M.geometry.attributes.color;c.array.set(B);c.needsUpdate=true;}}
function vUpdate(full){if(full)vDensity();vLight();vShadows();if(VOL.tex)VOL.tex.needsUpdate=true;VOL.dirty=VOL.ldirty=false;}
/* the same in time slices while a timeline plays or its slider is dragged: the old volume stays visible until the new one is complete */
const VJ={on:false,ph:0,mi:0,ii:0,iy:0};
function vJobStep(ms){
  const t0=performance.now();
  if(!VJ.on){VJ.on=true;VJ.ph=0;VJ.mi=0;VJ.ii=0;vD.fill(0);vB.fill(0);VOL.dirty=false;}
  while(performance.now()-t0<ms){
    if(VJ.ph===0){
      const m=PUFF[VJ.mi];
      if(!m){if(SCN==='eu'&&L.foehn.on)for(const l of LENSM)vSplat(l.x,l.y,l.z,l.a,0.17,0.27,1,0,l.op,0);VJ.ph=1;vLightBegin();VJ.iy=VY-1;continue;}
      const k=m.userData.layer||(m.userData.layer=layerOf(m));
      if(!k||!L[k].on||L[k].s!==SCN){VJ.mi++;VJ.ii=0;continue;}
      const b=m.userData.m0,kd=m.userData.kind||[0.5],op=m.userData.op*(kd[3]||1),e=Math.min(m.count,VJ.ii+250);
      for(let i=VJ.ii;i<e;i++){const o=i*16,sx=Math.hypot(b[o],b[o+1],b[o+2]);if(!sx||slabOut(b[o+12],b[o+14]))continue;
        const sy=Math.hypot(b[o+4],b[o+5],b[o+6]),sz=Math.hypot(b[o+8],b[o+9],b[o+10]),cy=b[o+13];let kb=kd[0];
        if(kd[2])kb*=1-0.65*smooth(8.4,10.6,cy)*(1-smooth(10.9,11.4,cy));
        vSplat(b[o+12],cy,b[o+14],sx,sy,sz,b[o]/sx,-b[o+2]/sx,op,kb);}
      if(e>=m.count){VJ.mi++;VJ.ii=0;}else VJ.ii=e;
    }else if(VJ.ph===1){vLightSlice(VJ.iy);if(--VJ.iy<0)VJ.ph=2;}
    else{vShadows();if(VOL.tex)VOL.tex.needsUpdate=true;VOL.ldirty=false;VJ.on=false;return;}
  }
}
function vDetail(N){
  const out=new Uint8Array(N*N*N*2),lat=[4,8,16].map(n=>{const a=new Float32Array(n*n*n);for(let i=0;i<a.length;i++)a[i]=rnd();return {n,a};});
  const vn3=(L0,x,y,z)=>{const n=L0.n,a=L0.a,xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),u=x-xi,v=y-yi,w=z-zi,su=u*u*(3-2*u),sv=v*v*(3-2*v),sw=w*w*(3-2*w),
    g=(i,j,k)=>a[(i%n)+(j%n)*n+(k%n)*n*n];
    return lerp(lerp(lerp(g(xi,yi,zi),g(xi+1,yi,zi),su),lerp(g(xi,yi+1,zi),g(xi+1,yi+1,zi),su),sv),lerp(lerp(g(xi,yi,zi+1),g(xi+1,yi,zi+1),su),lerp(g(xi,yi+1,zi+1),g(xi+1,yi+1,zi+1),su),sv),sw);};
  const cells=[5,11].map(C=>{const p=new Float32Array(C*C*C*3);for(let i=0;i<p.length;i++)p[i]=rnd();return {C,p};});
  const wor=(W,x,y,z)=>{const C=W.C,p=W.p,X=x*C,Y=y*C,Z=z*C,xi=Math.floor(X),yi=Math.floor(Y),zi=Math.floor(Z);let md=9;
    for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=xi+i,cy=yi+j,cz=zi+k,o=(((cx%C)+C)%C+(((cy%C)+C)%C)*C+(((cz%C)+C)%C)*C*C)*3,
      dx=cx+p[o]-X,dy=cy+p[o+1]-Y,dz=cz+p[o+2]-Z,d=dx*dx+dy*dy+dz*dz;if(d<md)md=d;}
    return Math.sqrt(md);};
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,w=z/N,i=(x+y*N+z*N*N)*2;
    const f=vn3(lat[0],u*4,v*4,w*4)*0.55+vn3(lat[1],u*8,v*8,w*8)*0.3+vn3(lat[2],u*16,v*16,w*16)*0.15;
    const b=1-(wor(cells[0],u,v,w)*0.7+wor(cells[1],u,v,w)*0.3);
    out[i]=Math.round(clamp((f-0.22)*1.8,0,1)*255);out[i+1]=Math.round(clamp(b*1.25-0.12,0,1)*255);}
  return out;
}
const VS_Q='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
const GL_WP='vec3 wpos(vec2 uv,float d){vec4 v=uInvProj*vec4(uv*2.0-1.0,d*2.0-1.0,1.0);v/=v.w;return (uCamWorld*v).xyz;}';
const FS_MARCH=`precision highp sampler3D;
uniform sampler3D tVol;uniform sampler3D tDet;uniform sampler2D tDepth;
uniform mat4 uInvProj;uniform mat4 uCamWorld;uniform vec3 uCam;uniform vec3 uSun;uniform vec3 uFlashPos;uniform vec4 uSec;
uniform float uEX;uniform float uTime;uniform float uFlash;uniform float uK;uniform float uS;uniform float uTop;uniform vec2 uFib;
varying vec2 vUv;
${GL_WP}
float hg(float c,float g){float g2=g*g;return (1.0-g2)/pow(1.0+g2-2.0*g*c,1.5);}
vec4 vol(vec3 p){return texture(tVol,vec3((p.x+${XW.toFixed(3)})/${(2*XW).toFixed(3)},p.y/(uTop*uEX),(p.z+${ZW.toFixed(3)})/${(2*ZW).toFixed(3)}));}
float fibOf(vec4 v,vec3 p){return (1.0-v.b)*smoothstep(uFib.x,uFib.y,p.y/uEX);}
float dens(vec4 v,vec3 p,float fib,float fine){
  vec3 dr=vec3(uTime*0.0025,0.0,uTime*0.0012);
  vec3 dc=vec3(p.x,p.y*0.85,p.z)*0.95+dr;
  vec3 dcf=vec3(p.x*0.35+p.z*0.2,p.y*1.2,p.z*2.2-p.x*0.4)+dr;
  vec2 n1=texture(tDet,mix(dc,dcf,fib)).rg;
  float det=mix(n1.r,n1.g,v.b);
  if(fine>0.01)det=mix(det,det*0.7+texture(tDet,dc*2.7+vec3(0.37,0.11,0.59)).r*0.3,fine);
  float e=(mix(0.18,0.62,v.b)+0.22*fib)*(1.0-det);
  return clamp((v.r-e)/(1.0-e)*1.7,0.0,1.0);
}
void main(){
  float d=texture2D(tDepth,vUv).x;
  vec3 dir=normalize(wpos(vUv,1.0)-uCam);
  float tMax=d<0.999999?length(wpos(vUv,d)-uCam):1e5;
  vec3 inv=1.0/dir,ta=(vec3(-${XW.toFixed(3)},0.0,-${ZW.toFixed(3)})-uCam)*inv,tb=(vec3(${XW.toFixed(3)},(uTop-0.1)*uEX,${ZW.toFixed(3)})-uCam)*inv,t1=min(ta,tb),t2=max(ta,tb);
  float tn=max(max(max(t1.x,t1.y),t1.z),0.0),tf=min(min(min(t2.x,t2.y),t2.z),tMax);
  if(uSec.w>0.5){float a=dot(uCam.xz,uSec.xy)-uSec.z,b=dot(dir.xz,uSec.xy);if(abs(b)<1e-5){if(a>0.0)tf=-1.0;}else{float tc=-a/b;if(b>0.0)tf=min(tf,tc);else tn=max(tn,tc);}}
  if(tf<=tn){gl_FragColor=vec4(0.0);return;}
  float ct=dot(dir,uSun),ph=0.6*hg(ct,0.55)+0.4*hg(ct,-0.25),ph2=0.5*hg(ct,0.3)+0.5;
  float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  float t=tn+j*0.03,T=1.0,Ls=0.0,La=0.0,tF=-1.0;bool inC=false;int miss=0;
  for(int i=0;i<420;i++){
    if(t>tf||T<0.01)break;
    vec3 p=uCam+dir*t;
    float ds=0.028+t*0.0011;
    vec4 v=vol(p);
    if(!inC){if(v.r>0.004){inC=true;miss=0;t=max(tn,t-0.18);continue;}t+=0.15+t*0.002;continue;}
    vec2 wn=texture(tDet,p*vec3(0.23,0.5,0.23)+vec3(0.5,0.0,0.3)).rg-0.5;
    vec3 wp=vec3(wn.x,0.0,wn.y)*0.34;
    v=vol(p+wp);
    if(v.r<0.004){miss++;if(miss>6)inC=false;t+=ds;continue;}
    miss=0;
    float fib=fibOf(v,p),den=dens(v,p+wp,fib,1.0-smoothstep(14.0,30.0,t));
    if(den>0.001){
      float a=1.0-exp(-den*uK*(1.0-0.8*fib)*ds);
      float tau=0.0,gS=v.g;
      if(fib<0.6){
        vec3 p1=p+wp+uSun*0.05;vec4 v1=vol(p1);if(v1.r>0.004)tau+=dens(v1,p1,fibOf(v1,p1),0.0)*0.05;
        vec3 p2=p+wp+uSun*0.16;vec4 v2=vol(p2);if(v2.r>0.004)tau+=dens(v2,p2,fibOf(v2,p2),0.0)*0.11;
        tau*=uK*0.55;gS=max(v.g,v2.g);}
      float sunE=(gS*exp(-tau)*ph+0.35*sqrt(gS)*exp(-tau*0.2)*ph2)*mix(0.55,1.0,1.0-exp(-den*6.0));
      float ambE=mix(0.34,1.0,sqrt(v.a))*mix(0.8,1.05,clamp(p.y/uEX/(uTop*0.86),0.0,1.0));
      if(uFlash>0.0){vec3 fd=p-uFlashPos;sunE+=uFlash*3.0*exp(-dot(fd,fd)*1.2);}
      Ls+=T*a*sunE;La+=T*a*ambE;T*=1.0-a;
      if(tF<0.0&&T<0.5)tF=t;
    }
    t+=ds;
  }
  gl_FragColor=vec4(Ls*uS,La*uS,1.0-T,(tF<0.0?t:tF)/100.0);
}`;
const FS_COMP=`uniform sampler2D tC;uniform float uS;varying vec2 vUv;
void main(){vec4 c=texture2D(tC,vUv);float a=c.b;if(a<0.003)discard;
  vec3 col=(c.r*vec3(1.0,0.96,0.9)*1.45+c.g*vec3(0.55,0.65,0.83)*0.85)/(uS*a);
  col=1.0-exp(-col*1.3);gl_FragColor=vec4(col*a,a);}`;
const FS_DEP=`uniform sampler2D tC;uniform mat4 uViewProj;uniform mat4 uInvProj;uniform mat4 uCamWorld;uniform vec3 uCam;varying vec2 vUv;
${GL_WP}
void main(){vec4 c=texture2D(tC,vUv);if(c.b<0.6)discard;vec3 dir=normalize(wpos(vUv,1.0)-uCam);vec4 k=uViewProj*vec4(uCam+dir*c.a*100.0,1.0);
  gl_FragDepth=clamp(k.z/k.w*0.5+0.5,0.0,1.0);gl_FragColor=vec4(0.0);}`;
let rtC=null,rtD=null,sMarch=null,sComp=null,sDep=null,mU=null,dU=null;
const qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),ovM=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,clippingPlanes:DOMAIN});
VOL.ok=!!(renderer.capabilities.isWebGL2&&THREE.Data3DTexture);
if(VOL.ok){try{
  const hf=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float'),uS=hf?1:0.5;
  const tex=new THREE.Data3DTexture(vT,VX,VY,VZ);tex.format=THREE.RGBAFormat;tex.type=THREE.UnsignedByteType;tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.wrapS=tex.wrapT=tex.wrapR=THREE.ClampToEdgeWrapping;tex.unpackAlignment=1;tex.needsUpdate=true;VOL.tex=tex;
  const DN=48,det=new THREE.Data3DTexture(vDetail(DN),DN,DN,DN);det.format=THREE.RGFormat;det.type=THREE.UnsignedByteType;det.minFilter=det.magFilter=THREE.LinearFilter;det.wrapS=det.wrapT=det.wrapR=THREE.RepeatWrapping;det.unpackAlignment=1;det.needsUpdate=true;
  rtC=new THREE.WebGLRenderTarget(64,64,{type:hf?THREE.HalfFloatType:THREE.UnsignedByteType,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  rtD=new THREE.WebGLRenderTarget(64,64,{depthBuffer:true});rtD.depthTexture=new THREE.DepthTexture(64,64,THREE.UnsignedIntType);
  const qs=m=>{const s=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);return s;};
  mU={tVol:{value:tex},tDet:{value:det},tDepth:{value:rtD.depthTexture},uInvProj:{value:new THREE.Matrix4()},uCamWorld:{value:new THREE.Matrix4()},uCam:{value:V3(0,0,0)},uSun:{value:sunD},uFlashPos:{value:V3(0,0,0)},uSec:{value:new THREE.Vector4(0,0,0,0)},uEX:{value:EX},uTime:{value:0},uFlash:{value:0},uK:{value:28.0},uS:{value:uS},uTop:{value:14},uFib:{value:new THREE.Vector2(5.5,8.5)}};
  sMarch=qs(new THREE.ShaderMaterial({vertexShader:VS_Q,fragmentShader:FS_MARCH,uniforms:mU,depthTest:false,depthWrite:false,blending:THREE.NoBlending}));
  sComp=qs(new THREE.ShaderMaterial({vertexShader:VS_Q,fragmentShader:FS_COMP,uniforms:{tC:{value:rtC.texture},uS:{value:uS}},transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor}));
  dU={tC:{value:rtC.texture},uViewProj:{value:new THREE.Matrix4()},uInvProj:mU.uInvProj,uCamWorld:mU.uCamWorld,uCam:mU.uCam};
  sDep=qs(new THREE.ShaderMaterial({vertexShader:VS_Q,fragmentShader:FS_DEP,uniforms:dU,colorWrite:false,depthWrite:true,depthTest:true}));
}catch(e){console.warn('Volumenwolken nicht verfügbar',e);VOL.ok=false;}}
if(!VOL.ok)VOL.note=EN?'Your browser does not support volumetric clouds (WebGL 2 is missing). Simple clouds are shown instead.':'Dein Browser unterstützt keine Volumenwolken (WebGL 2 fehlt). Es werden einfache Wolken gezeigt.';
function vResize(){if(!rtC)return;const w=Math.max(64,Math.round(stage.clientWidth*VOL.qs)),h=Math.max(48,Math.round(stage.clientHeight*VOL.qs));rtC.setSize(w,h);rtD.setSize(w,h);}
/* layers: 0 opaque meshes (also in the depth pre-pass), 1 transparent, 2 puffs hidden behind the volume, 3 opaque lines and points */
function assignLayers(){scene.traverse(o=>{if(o.isLight){o.layers.enableAll();return;}if(!(o.isMesh||o.isLine||o.isPoints))return;const m=Array.isArray(o.material)?o.material[0]:o.material;o.layers.set(m&&m.transparent?1:o.isMesh?0:3);});}
function setVol(on){on=!!on&&VOL.ok;VOL.on=on;
  for(const m of PUFF)m.layers.set(on?2:(m.material.transparent?1:0));
  for(const l of LENSM)l.m.layers.set(on?2:(l.m.material.transparent?1:0));
  const cb=$('#vol');if(cb){cb.checked=on;cb.disabled=!VOL.ok;}const n=$('#vol-n');if(n&&VOL.note)n.textContent=VOL.note;
  if(on){vResize();VOL.dirty=true;}else vNoShadow();}
function renderVol(now){
  camera.updateMatrixWorld();
  mU.uInvProj.value.copy(camera.projectionMatrixInverse);mU.uCamWorld.value.copy(camera.matrixWorld);mU.uCam.value.copy(camera.position);mU.uEX.value=EX;
  if(anim)mU.uTime.value=now/1000;
  if(sec.mode!=='off')mU.uSec.value.set(sec.e[0],sec.e[1],sec.c-0.02,1);else mU.uSec.value.w=0;
  if(SCN==='eu'){mU.uFlash.value=cbLight&&L.cb.on?cbLight.intensity/2.4:0;if(cbLight)mU.uFlashPos.value.set(cbLight.position.x,cbLight.position.y*EX,cbLight.position.z);}
  else{const f=SCE[SCN].flash;mU.uFlash.value=f?f[3]:0;if(f)mU.uFlashPos.value.set(f[0],f[1]*EX,f[2]);}
  dU.uViewProj.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  renderer.autoClear=false;renderer.setRenderTarget(null);renderer.clear();
  camera.layers.set(0);renderer.render(scene,camera);
  renderer.setRenderTarget(rtD);renderer.clear();scene.overrideMaterial=ovM;renderer.render(scene,camera);scene.overrideMaterial=null;
  renderer.setRenderTarget(rtC);renderer.clear();renderer.render(sMarch,qCam);
  renderer.setRenderTarget(null);renderer.render(sComp,qCam);renderer.render(sDep,qCam);
  camera.layers.mask=10;renderer.render(scene,camera);camera.layers.set(0);
}
function renderAll(now){
  if(VOL.on){if(VOL.live||VJ.on){if(VJ.on||VOL.dirty)vJobStep(VOL.slice);}else if(VOL.dirty)vUpdate(true);else if(VOL.ldirty&&now>VOL.lt)vUpdate(false);renderVol(now);}
  else{renderer.autoClear=true;camera.layers.mask=11;renderer.render(scene,camera);}
}
function vPerf(ms){
  if(!VOL.on||navigator.webdriver||ms>250)return;VOL.ema=VOL.ema*0.94+ms*0.06;
  if(VOL.ema>42){if(++VOL.slow>90){VOL.slow=0;VOL.ema=30;if(VOL.qs>0.42){VOL.qs*=0.8;vResize();}else{VOL.note=EN?'Switched off automatically because the graphics were too slow. You can switch them on again.':'Automatisch ausgeschaltet, weil die Grafik zu langsam war. Du kannst sie wieder einschalten.';setVol(false);}}}
  else VOL.slow=Math.max(0,VOL.slow-1);
}

