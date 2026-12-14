/* ---- livery «Horizont» (chosen by Dejan, 14.12.2026): white above a navy belly; the blue line between them is the horizon of the attitude
   indicator: thin at the nose, wider towards the tail, where it climbs into the navy fin. Painted in the shader of M.paint from the rest
   position of every vertex (station X, height y; attribute hz, baked by hzBake after the build), so doors keep their paint when they move. ---- */
const HZ={navy:'#0b1a47',sky:'#0868e2',N:96,x0:1.7};
{const k=[[1.9,0.03],[3.8,0.11],[6.7,0.17],[10.5,0.205],[16.2,0.22],[22.9,0.23],[27.2,0.27],[30.0,0.39],[32.0,0.56],[33.4,0.75],[34.5,1.02],[35.3,1.25],[41.62,1.3]],f=mono(k.map(q=>q[0]),k.map(q=>q[1]));
 HZ.line=X=>fBot(X)+f(clamp(X,1.9,FLEN))*(fTop(X)-fBot(X));HZ.arr=new Float32Array(HZ.N);for(let i=0;i<HZ.N;i++)HZ.arr[i]=HZ.line(i/(HZ.N-1)*FLEN);}
function hzPaint(m){m.onBeforeCompile=sh=>{sh.uniforms.uHz={value:HZ.arr};sh.uniforms.uHzNavy={value:col(HZ.navy)};sh.uniforms.uHzSky={value:col(HZ.sky)};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 hz;varying vec2 vHz;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHz=hz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vHz;uniform float uHz['+HZ.N+'];uniform vec3 uHzNavy;uniform vec3 uHzSky;')
   .replace('#include <color_fragment>','#include <color_fragment>\n{float fx=clamp(vHz.x/'+FLEN.toFixed(2)+',0.0,1.0)*'+(HZ.N-1)+'.0;int i0=int(floor(fx));int i1=i0+1;if(i1>'+(HZ.N-1)+')i1='+(HZ.N-1)+';float yl=mix(uHz[i0],uHz[i1],fract(fx));'
    +'float w=0.07+0.37*smoothstep(17.8,33.2,vHz.x);float aa=fwidth(vHz.y)*0.75+0.0005;float on=step('+HZ.x0.toFixed(2)+',vHz.x);'
    +'diffuseColor.rgb=mix(diffuseColor.rgb,uHzSky,on*smoothstep(-aa,aa,yl+w-vHz.y));diffuseColor.rgb=mix(diffuseColor.rgb,uHzNavy,on*smoothstep(-aa,aa,yl-0.05-vHz.y));}');};
 m.customProgramCacheKey=()=>'hz';m.needsUpdate=true;}
function hzBake(){ROOT.updateMatrixWorld(true);const inv=ROOT.matrixWorld.clone().invert(),v=new T.Vector3();
 ROOT.traverse(o=>{if(!o.isMesh||o.material!==M.paint||o.geometry.getAttribute('hz'))return;const p=o.geometry.getAttribute('position'),a=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);a[2*i]=OX-v.x;a[2*i+1]=v.y;}o.geometry.setAttribute('hz',new T.BufferAttribute(a,2));});}
hzPaint(M.paint);M.fair.color.copy(col(HZ.navy));M.tail.color.copy(col(HZ.navy));
/* ==== nach dem Bau ==== */

/* livery «Horizont»: navy nacelles (the pylons stay white), paint coordinates for the fuselage shader */
{const pyl=M.nac.clone();allMats.push(pyl);skinMats.push(pyl);ROOT.traverse(o=>{if(o.isMesh&&o.material===M.nac&&o.userData.pid==='pylon')o.material=pyl;});M.nac.color.copy(col(HZ.navy));}
hzBake();
