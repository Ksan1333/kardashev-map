/* ---------- 世界地図の風景：実景に近い3D（土台） ----------
   単位はメートル、x=東・z=南・y=上。太陽は緯度と時刻から求めた本当の向きから照らす。
   ここには、描画（空・日差し・影・かすみ・水・雪・雨・夜の明かり）とカメラを置く。形の部品は land_kit.js、各地点は land_*.js。 */
const LAND=(()=>{
  if(typeof THREE==="undefined"||!THREE.RAW)return null;
  const RAW=THREE.RAW,PI=Math.PI,TAU=PI*2,DEG=PI/180;
  const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
  const LIN=new Float32Array(256);for(let i=0;i<256;i++){const c=i/255;LIN[i]=c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);}
  const lc={};const lin=c=>typeof c!=="string"?c:(lc[c]||(lc[c]=[1,3,5].map(i=>LIN[parseInt(c.substr(i,2),16)])));
  let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;},rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)%a.length];
  const setSeed=s=>{seed=[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483646,7)+1;};
  // ---- 雑音（地形・模様のもと） ----
  const N=256;
  function octave(out,p,amp,s){const L=new Float32Array(p*p);let q=s;for(let i=0;i<L.length;i++){q=(q*16807)%2147483647;L[i]=q/2147483647;}
    for(let y=0;y<N;y++){const fy=y/N*p,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),a=y0*p,b=((y0+1)%p)*p;for(let x=0;x<N;x++){const fx=x/N*p,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%p;
      out[y*N+x]+=amp*((L[a+x0]*(1-sx)+L[a+x1]*sx)*(1-sy)+(L[b+x0]*(1-sx)+L[b+x1]*sx)*sy);}}}
  const norm=a=>{let lo=1e9,hi=-1e9;for(const v of a){if(v<lo)lo=v;if(v>hi)hi=v;}for(let i=0;i<a.length;i++)a[i]=(a[i]-lo)/(hi-lo);return a;};
  const NZ={};
  function noises(){if(NZ.f)return NZ;const F=()=>new Float32Array(N*N);
    const f=F();[4,8,16,32,64,128].forEach((p,i)=>octave(f,p,Math.pow(.5,i),101+i));NZ.f=norm(f);
    const b=F();[32,64,128,256].forEach((p,i)=>octave(b,p,Math.pow(.72,i),211+i));NZ.b=norm(b);
    const r=F();[5,10,20,40,80].forEach((p,i)=>{const o=F();octave(o,p,1,307+i);for(let k=0;k<r.length;k++)r[k]+=(1-Math.abs(o[k]*2-1))*Math.pow(.5,i);});NZ.r=norm(r);
    // 石ころ・ひび割れ用の細胞
    const g=F(),pts=[];let q=77;const rn=()=>{q=(q*16807)%2147483647;return q/2147483647;};const G=14;for(let i=0;i<G*G;i++)pts.push([rn(),rn()]);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const cx=x/N*G,cy=y/N*G,ix=cx|0,iy=cy|0;let d1=9,d2=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pts[((iy+j+G)%G)*G+(ix+i+G)%G],dx=ix+i+p[0]-cx,dy=iy+j+p[1]-cy,d=Math.sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}g[y*N+x]=Math.min(1,(d2-d1)*1.6);}
    NZ.c=g;
    // 葉むら：小さな丸いかたまりを奥から手前へ重ねる
    const l=F().fill(.12),K=3800;for(let k=0;k<K;k++){const t=k/K,X=rn()*N,Y=rn()*N,r=mix(8.5,3.2,Math.sqrt(t))*(.7+rn()*.7),b=.20+.62*t+rn()*.26,a=1+rn()*.5;for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r*a);i<=r*a;i++){const d=(i/a)*(i/a)+j*j;if(d>r*r)continue;const q=Math.sqrt(d)/r;l[(((Y+j)|0)+N)%N*N+(((X+i)|0)+N)%N]=b*(1-.55*q*q)+.10*(-(i+j)/r)*.6;}}NZ.l=norm(l);return NZ;}
  // 0〜1の座標で繰り返す雑音を読む（形・模様を作るとき用）
  const nz=(a,u,v)=>{u-=Math.floor(u);v-=Math.floor(v);const x=u*N,y=v*N,x0=x|0,y0=y|0,tx=x-x0,ty=y-y0,x1=(x0+1)&255,y1=(y0+1)&255;const A=a[y0*N+x0],B=a[y0*N+x1],C=a[y1*N+x0],D=a[y1*N+x1];return (A+(B-A)*tx)*(1-ty)+(C+(D-C)*tx)*ty;};
  // 地形用：繰り返さない雑音
  const P=new Uint8Array(512);{let q=4243;const a=[...Array(256).keys()];for(let i=255;i>0;i--){q=(q*16807)%2147483647;const j=q%(i+1);[a[i],a[j]]=[a[j],a[i]];}for(let i=0;i<512;i++)P[i]=a[i&255];}
  const vn=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,sx=fx*fx*fx*(fx*(fx*6-15)+10),sy=fy*fy*fy*(fy*(fy*6-15)+10),i=X&255,j=Y&255;
    const g=(h,a,b)=>{h&=7;return h<4?((h&1?-a:a)+(h&2?-b:b)):h<6?(h&1?-1.414*a:1.414*a):(h&1?-1.414*b:1.414*b);};
    const a=g(P[P[i]+j],fx,fy),b=g(P[P[i+1]+j],fx-1,fy),c=g(P[P[i]+j+1],fx,fy-1),d=g(P[P[i+1]+j+1],fx-1,fy-1);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;};
  const fbm=(x,y,o=5,g=.5)=>{let s=0,a=1,t=0;for(let i=0;i<o;i++){s+=vn(x,y)*a;t+=a;a*=g;const nx=x*1.6+y*1.2;y=-x*1.2+y*1.6;x=nx+3.1;}return s/t;};
  const ridge=(x,y,o=5,g=.5)=>{let s=0,a=1,t=0,w=1;for(let i=0;i<o;i++){let v=1-Math.abs(vn(x,y))*1.7;v=v<0?0:v*v;s+=v*a*w;t+=a;w=clamp(v*1.6);a*=g;const nx=x*1.6+y*1.2;y=-x*1.2+y*1.6;x=nx+7.7;}return s/t;};

  // ---- 共通の光・空 ----
  const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const U={uT:{value:0},uSunD:{value:V3(0,1,0)},uSunC:{value:V3()},uZen:{value:V3()},uHor:{value:V3()},uGlow:{value:V3()},uSkyK:{value:4},uAmbS:{value:V3()},uAmbG:{value:V3()},
    uFog:{value:new THREE.Vector4(1e-4,0,0,1)},uNight:{value:0},uSnow:{value:0},uWet:{value:0},uCloud:{value:new THREE.Vector4(.5,1,0,0)},uCl0:{value:V3()},uCl1:{value:V3()},
    uNoise:{value:null},uNrm:{value:null},uH:{value:null},uHP:{value:new THREE.Vector4(0,0,1,1)},uAR:{value:V3(4,16,60)},uUpC:{value:V3()},uUpP:{value:new THREE.Vector4(0,30,1,0)},uUpB:{value:new THREE.Vector4(0,0,300,0)},uAur:{value:0},uDetN:{value:1},uMW:{value:1}};
  const SKYF=`uniform vec3 uSunD,uSunC,uZen,uHor,uGlow;uniform float uSkyK,uNight,uT;
vec3 sky(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSunD),0.);vec3 c=mix(uHor,uZen,pow(1.-exp(-h*uSkyK),.75));return c+uGlow*(.16*pow(s,4.)+.5*pow(s,28.))*exp(-h*2.4);}
uniform vec4 uFog;
vec3 fogged(vec3 c,vec3 p){vec3 v=p-cameraPosition;float d=length(v);v/=max(d,1e-3);float a=uFog.y>0.?exp(-max(min(p.y,cameraPosition.y)-uFog.z,0.)*uFog.y):1.;float f=(1.-exp(-pow(d*uFog.x,1.25)*a))*uFog.w;vec3 fc=sky(normalize(vec3(v.x,max(v.y,0.)*.5+.015,v.z)));return mix(c,fc,f);}
`;
  const OUT=`gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(24.));
#include <tonemapping_fragment>
#include <encodings_fragment>
`;
  // ---- 地面・建物・木に使う1つの材質（機能は define で切り替える） ----
  const VS=`varying vec3 vP,vN,vC;varying vec2 vU;varying float vS;
#ifdef TERRAIN
attribute vec4 aK;attribute float aSh;varying vec4 vK;
#endif
#ifdef PEOPLE
attribute vec3 aL;attribute float aPart;attribute vec3 iA,iB;attribute float iPh;
#endif
uniform float uT;uniform float uSway;
#include <common>
#include <shadowmap_pars_vertex>
void main(){vec3 p=position,n=normal;vU=uv;vS=1.;vC=vec3(1.);
#ifdef USE_COLOR
vC=color;
#endif
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
#ifdef PEOPLE
if(aL.x!=0.){float a=sin(uT*iPh+iPh*37.)*aL.x*step(.01,iPh);p.y-=aL.y;float c=cos(a),s=sin(a);p.yz=mat2(c,s,-s,c)*p.yz;p.y+=aL.y;n.yz=mat2(c,s,-s,c)*n.yz;}
vC*=aPart<.5?vec3(1.):aPart<1.5?iA:iB;
#endif
#ifdef TERRAIN
vK=aK;vS=aSh;
#endif
mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
vec4 worldPosition=M*vec4(p,1.);
if(uSway>0.){float k=uSway*max(p.y,0.);worldPosition.xz+=k*vec2(sin(uT*1.1+worldPosition.x*.13+p.y*.3),cos(uT*.9+worldPosition.z*.11+p.x*.4));}
vP=worldPosition.xyz;vN=mat3(M)*n;vec3 transformedNormal=mat3(viewMatrix)*normalize(vN);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`;
  const FS=`varying vec3 vP,vN,vC;varying vec2 vU;varying float vS;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
`+SKYF+`uniform vec3 uAmbS,uAmbG,uUpC,uAR;uniform vec4 uHP,uUpP,uUpB;uniform float uSnow,uWet;uniform sampler2D uNoise,uNrm,uH;uniform vec4 uMS;uniform vec3 uEm;
#ifdef MAP
uniform sampler2D uMap;uniform vec4 uMP;uniform vec3 uMean;
#endif
#ifdef FACADE
uniform vec4 uCell;
#endif
#ifdef TERRAIN
varying vec4 vK;uniform vec4 uDet;
#ifdef PAINT
uniform sampler2D uPaint;uniform vec4 uPP;
#endif
#ifdef STRATA
uniform sampler2D uStr;uniform vec4 uSP;uniform vec2 uTilt;
#endif
#ifdef RIPPLE
uniform vec4 uRip;
#endif
#endif
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float occ(vec3 p,vec3 n){vec2 q=(p.xz+n.xz*uAR.x*.9-uHP.xy)*uHP.z+.5;vec2 e=min(q,1.-q);float w=smoothstep(0.,.04,min(e.x,e.y));if(w<=0.)return 1.;
vec4 a=texture2D(uH,q),b=texture2D(uH,(p.xz+n.xz*uAR.z*.4-uHP.xy)*uHP.z+.5);float y=p.y+n.y*.4;
float o=.42*clamp((a.r-y)/uAR.x,0.,1.)+.36*clamp((a.g-y)/uAR.y,0.,1.)+.5*clamp((b.b-y)/uAR.z,0.,1.);return 1.-w*.82*min(o,1.);}
vec3 bump(vec3 n,vec3 p,vec2 h){vec3 sx=dFdx(p),sy=dFdy(p);vec3 r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);vec3 g=sign(d)*(h.x*r1+h.y*r2);return normalize(abs(d)*n-g);}
void main(){vec3 N=normalize(vN),al=vC;float al1=1.,gl=uMS.y,f0=uMS.x,win=0.;vec3 V=normalize(cameraPosition-vP);float dist=length(cameraPosition-vP);vec3 em=uEm*vC;
#ifdef LEAF
vec4 lt=texture2D(uMap,vU);vec2 dx=fwidth(vU)*256.;float mp=max(0.,log2(max(max(dx.x,dx.y),1e-4)));float a=lt.a*(1.+mp*.28);if(a<.32)discard;al*=lt.rgb*lt.rgb*2.15;al=mix(al,vec3(dot(al,vec3(.35,.55,.1))),.2);al1=clamp((a-.5)/max(fwidth(a),.0001)+.5,0.,1.);
#ifndef COVER
if(a<.5)discard;al1=1.;
#endif
#else
if(!gl_FrontFacing)N=-N;
#endif
vec3 Ng=N;
#ifdef CLUMP
{vec3 an=abs(N);vec2 q=an.y>.55?vP.xz:(an.x>an.z?vP.zy:vP.xy);float nd=1./(1.+dist*dist*3e-6);vec4 t=texture2D(uNoise,q*.052),t2=texture2D(uNoise,q*.012+.4),t3=texture2D(uNoise,q*.021+.3);float leaf=t.g*.42+t3.g*.58;al=mix(al,vec3(dot(al,vec3(.35,.55,.1))),.22);al*=mix(.92,.06+1.95*leaf,sqrt(nd))*(.80+.40*t2.r);vec2 e=vec2(.004,0.);vec2 g=vec2(t.g-texture2D(uNoise,q*.052+e.xy).g,t.g-texture2D(uNoise,q*.052+e.yx).g)*1.6*nd+vec2(t3.g-texture2D(uNoise,q*.021+.3+e.xy).g,t3.g-texture2D(uNoise,q*.021+.3+e.yx).g)*3.2*sqrt(nd);N=normalize(N+(an.y>.55?vec3(g.x,0.,g.y):(an.x>an.z?vec3(0.,g.y,g.x):vec3(g.x,g.y,0.))));}
#endif
#ifdef TERRAIN
{vec3 an=abs(N);bool st=an.y<.7;vec2 q=!st?vP.xz:(an.x>an.z?vP.zy:vP.xy);float s=uDet.x;vec4 a1=texture2D(uNoise,q/s),a2=texture2D(uNoise,q/(s*7.3)+.37),a3=texture2D(uNoise,vP.xz/(s*53.)+.11);float nd=1./(1.+dist*dist*uDet.w);a2=mix(texture2D(uNoise,q/(s*67.)+.21),a2,1./(1.+dist*dist*uDet.w*.03));
vec4 k=vK;float rk=smoothstep(.35,.65,k.x+(a2.r-.5)*.7+(a1.r-.5)*.25),gr=smoothstep(.3,.7,k.y+(a2.b-.5)*.5+(a1.b-.5)*.4)*(1.-rk),sn=smoothstep(.42,.58,k.w+(a2.r-.5)*.55+(a1.r-.5)*.2);
float dr=mix(.62,1.18,smoothstep(.12,.75,a1.a*.55+a2.a*.45)),dg=mix(.66,1.3,mix(a1.b,a2.b,.45)),ds=mix(.9,1.09,mix(a1.r,a2.r,.5));
al*=mix(mix(ds,dg,gr),dr,rk)*(.84+.32*a3.r);al=mix(al,al*vec3(1.16,1.04,.72),gr*smoothstep(.45,.85,a3.a)*.5);
{float fo=clamp(k.y-1.,0.,1.)*(1.-rk);if(fo>0.){vec2 f=vP.xz/uDet.z;vec2 sd=normalize(uSunD.xz+1e-4)*.0125;float c0=texture2D(uNoise,f).g,c1=texture2D(uNoise,f+sd).g,c2=texture2D(uNoise,f*.37+.2).b;float w=fo/(1.+dist*dist*2.5e-7);al*=mix(1.,(.30+1.25*c0)*clamp(1.+(c0-c1)*1.5*(1.-uSunD.y),.4,1.6)*(.75+.5*c2),w);}}
#ifdef STRATA
{float yy=vP.y+uTilt.x*(vP.z-uTilt.y)+(a3.r-.5)*uSP.z+(a2.r-.5)*uSP.w;vec4 sc=texture2D(uStr,vec2(.5,(yy-uSP.x)/uSP.y));vec3 c=sc.rgb*sc.rgb;float w=(1.-gr)*k.z*smoothstep(.985,.8,Ng.y+(a2.r-.5)*.12);al=mix(al,c*mix(.72,1.2,dr*.7+.1),w);}
#endif
#ifdef PAINT
{vec2 u=(vP.xz-uPP.xy)*uPP.z+.5;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 pt=texture2D(uPaint,u);vec3 pc=pt.rgb*pt.rgb*mix(1.,mix(.86,1.12,mix(a1.b,a2.r,.5)),.9);al=mix(al,pc,pt.a);rk*=1.-pt.a;sn*=1.-pt.a*.7;}}
#endif
al=mix(al,vec3(.86,.9,.96)*(.93+.1*a1.r),sn);
vec2 nn=(texture2D(uNrm,q/(s*2.1)).xy-.5)*nd+(texture2D(uNrm,q/(s*9.7)+.2).xy-.5)*1.3*min(1.,nd*6.)+(texture2D(uNrm,q/(s*41.)).xy-.5)*.9;nn*=uDet.y*mix(mix(.30,.8,gr),1.9,rk)*mix(1.,.35,sn);
#ifdef RIPPLE
{float w=dot(vP.xz,uRip.xy)+(a2.r*1.6+a3.r*5.)*5.;nn+=normalize(uRip.xy)*cos(w)*uRip.z*(1.-rk)*(1.-gr)/(1.+dist*dist*uRip.w);}
#endif
N=normalize(st?(an.x>an.z?N+vec3(0.,nn.y,nn.x):N+vec3(nn.x,nn.y,0.)):N+vec3(nn.x,0.,nn.y));gl=mix(gl,.35,sn*.5);}
#endif
#ifdef MAP
#ifndef LEAF
{vec4 tx=texture2D(uMap,vU*uMP.xy);vec3 t=tx.rgb*tx.rgb;
#ifdef CUT
{float fw=max(fwidth(tx.a),.0001);float a=mix(clamp((tx.a-.5)/fw+.5,0.,1.),tx.a,smoothstep(.25,1.,fw));if(a<.08)discard;al1=a;
#ifndef COVER
if(a<.45)discard;al1=1.;
#endif
tx.a=.5;}
#endif
#ifdef FACADE
win=tx.a;al*=t;vec2 ce=floor(vU*uMP.xy*uCell.xy);float r=h21(ce+.5);al=mix(al,al*(.7+.5*h21(ce+7.)),win);{vec2 fc=fwidth(vU*uMP.xy*uCell.xy);float fm=max(fc.x,fc.y),q=smoothstep(.45,1.3,fm);float rc=h21(floor(ce*.25)+3.),q2=smoothstep(1.6,4.6,fm);float on=mix(step(r,uCell.z),uCell.z*mix(rc*rc*2.1,.48,q2),q);em+=win*on*mix(vec3(1.,.55,.22),vec3(1.,.80,.52),mix(h21(ce+3.),.5,q))*mix(.25+.8*h21(ce+1.),.62,q)*uNight*uCell.w*.62;}gl=mix(gl,.9,win);f0=mix(f0,.09,win);
#else
al*=t/uMean;
#ifdef EMAP
em*=t*2.2;
#endif
#ifndef NOBUMP
{vec2 uu=vU*uMP.xy,dx=dFdx(uu),dy=dFdy(uu);N=bump(N,vP,(vec2(texture2D(uMap,uu+dx).a,texture2D(uMap,uu+dy).a)-tx.a)*uMP.z);}
#endif
gl*=.6+.8*tx.a;
#endif
al*=.86+.28*texture2D(uNoise,vP.xz*.0061+vP.y*.0083).r;}
#endif
#endif
float up=smoothstep(.45,.75,Ng.y);
#ifndef LEAF
if(uSnow>0.){float s=texture2D(uNoise,vP.xz*.021).r;float c=smoothstep(.2,.55,uSnow*up+(s-.5)*.5)*step(.001,uSnow);
#ifdef CLUMP
c=uSnow*smoothstep(.25,.8,N.y+(texture2D(uNoise,vP.xz*.17).b-.5)*.9)*.85;
#endif
al=mix(al,vec3(.82,.86,.92),c);win*=1.-c;}
#else
if(uSnow>0.)al=mix(al,vec3(.8,.84,.9),uSnow*smoothstep(-.1,.7,N.y)*.75);
#endif
if(uWet>0.){al*=mix(1.,.62,uWet);gl=max(gl,uWet*up*.75);f0=max(f0,.03*uWet);}
float ao=occ(vP,Ng),nl=dot(N,uSunD),sh=getShadowMask()*vS;
#ifdef LEAF
ao*=.55+.45*clamp(N.y*.5+.7,0.,1.);float tr=.38*pow(max(dot(-V,uSunD),0.),3.);nl=max(nl*.72+.28,0.)+tr;
#else
nl=max(nl,0.);
#endif
vec3 am=mix(uAmbG,uAmbS,N.y*.5+.5)*ao;vec3 col=al*(uSunC*nl*sh+am);
#ifndef LEAF
if(gl>0.){vec3 H=normalize(V+uSunD);float e=exp2(gl*9.+1.);float fr=f0+(1.-f0)*pow(1.-max(dot(N,V),0.),5.);float mt=uMS.z;vec3 sc=mix(vec3(1.),al,mt);
col=mix(col,al*am*.25,mt);col+=sc*uSunC*sh*step(0.,dot(Ng,uSunD))*pow(max(dot(N,H),0.),e)*(e+8.)*.04*(f0+(1.-f0)*pow(1.-max(dot(V,H),0.),5.));vec3 R=reflect(-V,N);vec3 rf=R.y>0.?sky(R):mix(uAmbG*1.6,uHor*.6,.4);
col+=(mix(rf*fr,rf*sc*mix(f0,1.,mt),mt))*gl*(.25+.75*ao);}
#endif
if(uUpP.w>0.){float y=vP.y-uUpP.x;float s=uUpP.z*exp(-max(y,0.)/uUpP.y)*uMS.w*smoothstep(-22.,-6.,y)*smoothstep(uUpB.z,uUpB.z*.7,length(vP.xz-uUpB.xy));col+=al*uUpC*s*(.35+.65*(1.-abs(Ng.y)));}
col+=em;gl_FragColor=vec4(fogged(col,vP),al1);
`+OUT+`}`;
  // ---- 空 ----
  const SKYFS=`varying vec3 vD;`+SKYF+`uniform sampler2D uNoise;uniform vec4 uCloud;uniform vec3 uCl0,uCl1;uniform float uAur,uMW;
float h31(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float cl(vec2 p){return texture2D(uNoise,p).r*.5+texture2D(uNoise,p*2.7+.3).r*.28+texture2D(uNoise,p*7.1+.7).r*.15+texture2D(uNoise,p*19.).r*.07;}
void main(){vec3 d=normalize(vD);vec3 c=sky(d);float s=dot(d,uSunD);
if(uNight>.5){vec3 g=d*320.,i=floor(g);float h=h31(i);if(h>.9955){float r=length(fract(g)-.5);float b=h31(i+7.);c+=smoothstep(.42,.0,r)*mix(vec3(.7,.8,1.),vec3(1.,.9,.75),b)*(.25+1.4*b*b*b)*smoothstep(0.,.25,d.y)*(1.-uCloud.x*.6);}
vec3 bn=normalize(vec3(.55,.32,-.77));float mw=exp(-pow(dot(d,bn)*3.6,2.));{float mn=texture2D(uNoise,d.xz*.9+d.y*.4).r*.7+texture2D(uNoise,d.xz*2.7+.2).r*.5;c+=mw*uMW*mix(vec3(.026,.030,.050),vec3(.050,.040,.034),exp(-pow(dot(d,bn)*9.,2.)))*(.15+1.5*mn*mn)*smoothstep(0.,.3,d.y);}
c+=vec3(1.7,1.75,1.9)*smoothstep(.99985,.9999,s);
if(uAur>0.){float y=d.y;vec2 q=d.xz/(y+.22);float w=texture2D(uNoise,vec2(q.x*.16+uT*.004,q.y*.05-uT*.002)).r;float b=exp(-pow((q.y*.35+.55+(w-.5)*2.2)*2.6,2.));float r=.45+.55*texture2D(uNoise,vec2(q.x*1.7+uT*.02,.3)).r;c+=uAur*b*r*mix(vec3(.05,.75,.32),vec3(.35,.12,.5),smoothstep(.25,.75,y))*smoothstep(.02,.16,y)*.5;}}
else c+=uSunC*(smoothstep(.99988,.99996,s)*6.+pow(max(s,0.),900.)*.8);
if(d.y>0.&&uCloud.y>0.){vec2 p=d.xz/(d.y+.16)*.115*uCloud.z+uT*.00035;float n=cl(p),n2=cl(p+uSunD.xz*.018);float a=smoothstep(1.-uCloud.x,1.-uCloud.x+.24,n+.115);float l=clamp(.62+(n-n2)*5.5,0.,1.);vec3 cc=mix(uCl0,uCl1,l)+uGlow*pow(max(s,0.),6.)*.35;c=mix(c,cc,a*smoothstep(.0,.2,d.y)*uCloud.y);}
gl_FragColor=vec4(c,1.);`+OUT+`}`;
  // ---- 水面 ----
  const WFS=`varying vec3 vP;varying vec4 vR;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
`+SKYF+`uniform sampler2D uNrm,uNoise,uH,uRef;uniform vec4 uHP,uW,uW2;uniform vec3 uShal,uDeep,uFoam;uniform float uY,uHasRef;uniform vec3 uAmbS;uniform vec2 uFl;
void main(){vec2 p=vP.xz;vec3 V=cameraPosition-vP;float D=length(V);V/=D;float t=uT*uW.z;vec2 fl=uFl*uT;
vec2 n=(texture2D(uNrm,(p-fl)/uW.x+t*vec2(.031,.022)).xy+texture2D(uNrm,(p-fl)/(uW.x*3.7)-t*vec2(.011,.017)).xy+texture2D(uNrm,(p-fl*.6)/(uW.x*17.)+t*vec2(.004,-.003)).xy*1.2-1.6)*uW.y;n/=1.+D*uW.w;
vec3 N=normalize(vec3(n.x,1.,n.y));vec2 q=(p-uHP.xy)*uHP.z+.5;float dep=uW2.x;vec2 e=min(q,1.-q);if(min(e.x,e.y)>0.)dep=mix(dep,max(uY-texture2D(uH,q).a,0.),smoothstep(0.,.10,min(e.x,e.y)));
float k=1.-exp(-dep*uW2.y);vec3 body=mix(uShal,uDeep,k);float sh=getShadowMask();float ls=max(uSunD.y,0.);vec3 lit=uAmbS*.9+uSunC*(.25+.75*ls)*mix(.35,1.,sh)*.55;
float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 rf=sky(normalize(R));
if(uHasRef>.5){vec2 s=vR.xy/vR.w*.5+.5;s+=n*.09*vec2(1.,1.4);vec4 r=texture2D(uRef,clamp(s,.002,.998));rf=mix(rf,r.rgb*r.rgb*4.,r.a);}
vec3 c=body*lit*(1.-F)+rf*F;float g=max(dot(R,uSunD),0.);c+=uSunC*sh*(pow(g,900.)*22.+pow(g,120.)*.5)*F*8.*step(uNight,.5);
float fm=0.;if(uW2.z>0.){float w=texture2D(uNoise,p/ (uW.x*2.3)+t*.01).b,w2=texture2D(uNoise,p/(uW.x*9.)-t*.006).r;float sw=.5+.5*sin(dep*2.2/uW2.z*3.+uT*.8+w2*9.);fm=smoothstep(uW2.z,0.,dep)*smoothstep(.42,.72,w+.25*sw);c=mix(c,uFoam*(lit+uAmbS*.3),fm*.9);}
float al=mix(1.,clamp(k*1.35+F+fm+.06,0.,1.),uW2.w);gl_FragColor=vec4(fogged(c,vP),al);
`+OUT+`}`;
  const WVS=`varying vec3 vP;varying vec4 vR;uniform mat4 uRM;
#include <common>
#include <shadowmap_pars_vertex>
void main(){vec4 worldPosition=modelMatrix*vec4(position,1.);vP=worldPosition.xyz;vR=uRM*worldPosition;vec3 transformedNormal=mat3(viewMatrix)*vec3(0.,1.,0.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`;
  // ---- もや・煙・水煙（やわらかい板） ----
  const PVS=`attribute vec3 iP;attribute vec4 iS;varying vec2 vU;varying vec3 vP;varying float vA;uniform float uT;uniform vec4 uMv;
void main(){vU=uv;float k=fract(iS.w+uT*uMv.w);vec3 c=iP+uMv.xyz*k;float s=iS.x*(uMv.w>0.?.55+k*.9:1.);vA=iS.y*(uMv.w>0.?smoothstep(0.,.15,k)*(1.-smoothstep(.55,1.,k)):1.);vP=c;vec4 v=viewMatrix*vec4(c,1.);float a=iS.z;v.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*s*vec2(1.,uMv.w<0.?.45:1.);gl_Position=projectionMatrix*v;}`;
  const PFS=`varying vec2 vU;varying vec3 vP;varying float vA;`+SKYF+`uniform sampler2D uNoise;uniform vec3 uCol,uAmbS;uniform float uEmi;
void main(){vec2 q=vU*2.-1.;float r=dot(q,q);if(r>1.)discard;float n=texture2D(uNoise,vU*.55+vP.xz*.0007+uT*.004).r;float a=vA*pow(1.-r,1.4)*smoothstep(.18,.75,n+.22*(1.-r));vec3 c=uCol*(uAmbS*1.1+uSunC*.5+uEmi);gl_FragColor=vec4(fogged(c,vP),a);`+OUT+`}`;
  // ---- 時間帯と天気（色は線形。太陽の向きは緯度・日付・時刻から計算） ----
  const TOD={
    m:{h:7.4,sun:[3.0,2.12,1.32],zen:[.105,.235,.56],hor:[.88,.76,.62],glow:[1.15,.66,.28],k:4.2,amb:[.42,.49,.68],exp:.50,cl:[[.62,.6,.66],[1.7,1.36,1.05]]},
    n:{h:13.9,sun:[3.15,2.92,2.55],zen:[.075,.205,.60],hor:[.50,.68,.90],glow:[.42,.36,.26],k:3.6,amb:[.47,.60,.86],exp:.43,cl:[[.62,.68,.78],[1.75,1.75,1.72]]},
    e:{h:17.5,sun:[2.9,1.42,.58],zen:[.10,.16,.40],hor:[.98,.52,.30],glow:[1.7,.68,.2],k:3.8,amb:[.37,.36,.50],exp:.58,cl:[[.42,.30,.36],[1.75,.92,.55]]},
    x:{h:0,sun:[.115,.15,.25],zen:[.0035,.0075,.021],hor:[.016,.027,.055],glow:[.02,.03,.05],k:4.5,amb:[.034,.048,.092],exp:1.15,cl:[[.012,.016,.03],[.05,.062,.1]]}};
  function sunPos(lat,day,hour){const d=-23.44*DEG*Math.cos(TAU*(day+10)/365),H=(hour-12)*15*DEG,p=lat*DEG,alt=Math.asin(Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H)),az=Math.atan2(-Math.sin(H)*Math.cos(d),Math.cos(p)*Math.sin(d)-Math.sin(p)*Math.cos(d)*Math.cos(H));return [az,alt];}
  let renderer=null,scene=null,camera=null,el=null,sunL=null,sky=null,S=null,cur=null,running=false,last=0,clock=0,precip=null,tod="n",wx="clear",lowq=false,labBox=null,showLab=true,fcount=0,refRT=null,slowN=0;
  const cam={},ptr=new Map();
  const unis=()=>({...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),...U});
  const v4=(a,b,c,d)=>new THREE.Vector4(a,b,c,d),v3a=a=>V3(a[0],a[1],a[2]);
  const setV=(u,a,k=1)=>u.value.set(a[0]*k,a[1]*k,a[2]*k);
  let coverage=false;
  function std(o){const D={},u=unis();u.uMS={value:v4(o.f0===undefined?.04:o.f0,o.gloss||0,o.metal||0,o.up===undefined?1:o.up)};u.uEm={value:v3a(o.em||[0,0,0])};u.uSway={value:o.sway||0};
    if(o.map){D.MAP=1;u.uMap={value:o.map};const r=o.rep||[1,1];u.uMP={value:v4(1/r[0],1/r[1],o.bump===undefined?.05:o.bump,0)};u.uMean={value:v3a(o.map.mean||[.5,.5,.5])};if(o.bump===0)D.NOBUMP=1;}
    if(o.facade){D.FACADE=1;const f=o.facade;u.uCell={value:v4(f[0],f[1],f[2]===undefined?.5:f[2],f[3]===undefined?1:f[3])};}
    if(o.leaf){D.LEAF=1;if(coverage)D.COVER=1;}if(o.people)D.PEOPLE=1;if(o.clump)D.CLUMP=1;if(o.emap)D.EMAP=1;if(o.cut){D.CUT=1;if(coverage)D.COVER=1;}if(o.terrain){D.TERRAIN=1;Object.assign(u,o.uni);if(o.paint)D.PAINT=1;if(o.strata)D.STRATA=1;if(o.ripple)D.RIPPLE=1;}
    const m=new RAW.Shader({uniforms:u,defines:D,vertexShader:VS,fragmentShader:FS,lights:true,vertexColors:o.vc!==false,side:o.side===undefined?THREE.FrontSide:o.side});m.extensions.derivatives=true;
    if((o.leaf||o.cut)&&coverage)m.alphaToCoverage=true;if(o.leaf||o.cut)m.side=THREE.DoubleSide;return m;}
  function texOf(data,w,h,o={}){const t=new THREE.DataTexture(data,w,h,THREE.RGBAFormat,o.type||THREE.UnsignedByteType);t.wrapS=t.wrapT=o.clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=o.nomip?THREE.LinearFilter:THREE.LinearMipmapLinearFilter;t.generateMipmaps=!o.nomip;t.anisotropy=o.aniso||4;t.needsUpdate=true;return t;}
  // ---- 初期化 ----
  function init(container){el=container;renderer=new RAW.Renderer({antialias:true,powerPreference:"high-performance"});lowq=Math.min(innerWidth,innerHeight)<560||/Mobi|Android/i.test(navigator.userAgent);
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,lowq?1.75:2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=lowq?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
    renderer.outputEncoding=RAW.sRGB;renderer.toneMapping=THREE.ACESFilmicToneMapping;coverage=renderer.capabilities.isWebGL2;
    const cv=renderer.domElement;el.appendChild(cv);cv.style.touchAction="none";camera=new THREE.PerspectiveCamera(38,1,.5,12000);
    const n=noises(),A=new Uint8Array(N*N*4),B=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,x1=(x+1)&255,y1=(y+1)&255;A[i*4]=n.f[i]*255;A[i*4+1]=n.l[i]*255;A[i*4+2]=n.b[i]*255;A[i*4+3]=n.r[i]*255;
      const h=(X,Y)=>n.f[Y*N+X]+.16*n.b[Y*N+X];B[i*4]=clamp(127+(h(x,y)-h(x1,y))*1500,0,255);B[i*4+1]=clamp(127+(h(x,y)-h(x,y1))*1500,0,255);B[i*4+2]=n.f[i]*255;B[i*4+3]=255;}
    U.uNoise.value=texOf(A,N,N);U.uNrm.value=texOf(B,N,N);
    labBox=document.createElement("div");labBox.className="landlab";el.appendChild(labBox);
    const dist=()=>{const p=[...ptr.values()];return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);};
    cv.addEventListener("pointerdown",e=>{ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});cam.auto=false;try{cv.setPointerCapture(e.pointerId);}catch(_){}if(ptr.size===2)cam.pd=dist();});
    cv.addEventListener("pointermove",e=>{const p=ptr.get(e.pointerId);if(!p||!S)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
      if(ptr.size===1){cam.gth-=dx*.0052;cam.gph=clamp(cam.gph-dy*.0042,.12,S.cam.phMax);}else if(ptr.size===2){const d=dist();if(cam.pd)zoom(cam.pd/d);cam.pd=d;}});
    const up=e=>{ptr.delete(e.pointerId);cam.pd=0;};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
    cv.addEventListener("wheel",e=>{e.preventDefault();cam.auto=false;zoom(Math.exp(e.deltaY*.001));},{passive:false});
    cv.addEventListener("webglcontextlost",e=>{e.preventDefault();running=false;});
    new ResizeObserver(resize).observe(el);resize();}
  const zoom=k=>{cam.gr=clamp(cam.gr*k,S.cam.min,S.cam.max);};
  function resize(){if(!el||!renderer)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);renderer.domElement.style.width=w+"px";renderer.domElement.style.height=h+"px";camera.aspect=w/h;camera.fov=w/h<1?48:w/h<1.35?43:38;camera.updateProjectionMatrix();if(!running&&S)step(clock,0);}
  // ---- 高さの地図（建物のすき間・木の下を暗くする／水の深さ） ----
  function toHalf(v){if(v<=0)return v===0?0:0x8000|toHalf(-v);if(v>=65504)return 31743;if(v<6.1e-5)return Math.round(v*16777216);const e=Math.floor(Math.log2(v)),m=v/Math.pow(2,e);let r=((e+15)<<10)+Math.round((m-1)*1024);return r;}
  function bakeH(list,blobs){const n=S.hn||(lowq?256:384),R=S.r,cx=S.c[0],cz=S.c[1],H=new Float32Array(n*n),G=new Float32Array(n*n),sc=n/(2*R);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)G[j*n+i]=H[j*n+i]=S.h(cx+(i+.5)/sc-R,cz+(j+.5)/sc-R);
    for(const g of list){const p=g.p,ix=g.i;for(let k=0;k<ix.length;k+=3){const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3;let ax=(p[a]-cx+R)*sc-.5,az=(p[a+2]-cz+R)*sc-.5,bx=(p[b]-cx+R)*sc-.5,bz=(p[b+2]-cz+R)*sc-.5,qx=(p[c]-cx+R)*sc-.5,qz=(p[c+2]-cz+R)*sc-.5;
        const x0=Math.max(0,Math.ceil(Math.min(ax,bx,qx))),x1=Math.min(n-1,Math.floor(Math.max(ax,bx,qx))),z0=Math.max(0,Math.ceil(Math.min(az,bz,qz))),z1=Math.min(n-1,Math.floor(Math.max(az,bz,qz)));if(x1<x0||z1<z0)continue;
        const d=(bz-qz)*(ax-qx)+(qx-bx)*(az-qz);if(Math.abs(d)<1e-6)continue;const ya=p[a+1],yb=p[b+1],yc=p[c+1];
        for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const u=((bz-qz)*(x-qx)+(qx-bx)*(z-qz))/d,v=((qz-az)*(x-qx)+(ax-qx)*(z-qz))/d,w=1-u-v;if(u<-.001||v<-.001||w<-.001)continue;const y=u*ya+v*yb+w*yc,o=z*n+x;if(y>H[o])H[o]=y;}}}
    for(const [x,z,r,y] of blobs){const X=(x-cx+R)*sc-.5,Z=(z-cz+R)*sc-.5,q=r*sc;const x0=Math.max(0,Math.ceil(X-q)),x1=Math.min(n-1,Math.floor(X+q)),z0=Math.max(0,Math.ceil(Z-q)),z1=Math.min(n-1,Math.floor(Z+q));for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)if((i-X)**2+(j-Z)**2<=q*q){const o=j*n+i;if(y>H[o])H[o]=y;}}
    const blur=(src,rad)=>{const r=Math.max(1,Math.round(rad*sc)),t=new Float32Array(n*n);let a=Float32Array.from(src);for(let pass=0;pass<2;pass++){for(let j=0;j<n;j++){let s=0;for(let i=-r;i<=r;i++)s+=a[j*n+clamp(i,0,n-1)];for(let i=0;i<n;i++){t[j*n+i]=s/(2*r+1);s+=a[j*n+Math.min(n-1,i+r+1)]-a[j*n+Math.max(0,i-r)];}}
        for(let i=0;i<n;i++){let s=0;for(let j=-r;j<=r;j++)s+=t[clamp(j,0,n-1)*n+i];for(let j=0;j<n;j++){a[j*n+i]=s/(2*r+1);s+=t[Math.min(n-1,j+r+1)*n+i]-t[Math.max(0,j-r)*n+i];}}}return a;};
    const [r1,r2,r3]=S.ar,a=blur(H,r1*.55),b=blur(H,r2*.55),c=blur(H,r3*.55),D=new Uint16Array(n*n*4),half=renderer.capabilities.isWebGL2;const gb=S.waterFrom==="h"?H:G;
    for(let i=0;i<n*n;i++){D[i*4]=toHalf(a[i]);D[i*4+1]=toHalf(b[i]);D[i*4+2]=toHalf(c[i]);D[i*4+3]=toHalf(gb[i]);}
    if(U.uH.value)U.uH.value.dispose();U.uH.value=texOf(D,n,n,{type:THREE.HalfFloatType,nomip:true,clamp:true,aniso:1});U.uHP.value.set(cx,cz,1/(2*R),R);U.uAR.value.set(r1,r2,r3);}
  // ---- 地形の影（山が落とす影は、高さから直接求める） ----
  function bakeShade(){for(const T of S.terr){if(!T.shade)continue;const g=T.mesh.geometry,p=g.attributes.position.array,s=g.attributes.aSh,d=U.uSunD.value,n=p.length/3;const L=Math.hypot(d.x,d.z)||1e-4,dx=d.x/L,dz=d.z/L,tn=d.y/L,mx=T.shade;
      for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];let v=1;const k0=Math.max(mx*.004,Math.hypot(x-S.c[0],z-S.c[1])*.034);for(let k=k0,q=0;k<mx+k0&&q<34;q++){const h=S.h(x+dx*k,z+dz*k),m=(y+tn*k-h)/(k*.075+k0*.05+2);if(m<v){v=m;if(v<-.0)break;}if(y+tn*k>T.top)break;k*=1.17;k+=mx*.002;}s.array[i]=clamp(v*.5+.5);}s.needsUpdate=true;}}
  // ---- 天気・時刻を画面に反映する ----
  function applyLook(){if(!S)return;const T=TOD[tod],night=tod==="x",grey=wx==="rain"?1:wx==="snow"?.85:0;const gr=(a,l,k)=>{const v=(a[0]*.3+a[1]*.55+a[2]*.15);return a.map((x,i)=>mix(x,l*[.94,1,1.07][i]*(night?v*1.4:Math.max(v,.35)),k));};
    let [az,alt]=night?(S.moon||[150*DEG,38*DEG]):sunPos(S.lat,S.day,(S.hr&&S.hr[tod])||T.h);if(!night)alt=Math.max(alt,(S.minAlt||6)*DEG);if(S.sun&&S.sun[tod])[az,alt]=S.sun[tod].map(a=>a*DEG);az-=(S.rot||0)*DEG;
    U.uSunD.value.set(Math.sin(az)*Math.cos(alt),Math.sin(alt),-Math.cos(az)*Math.cos(alt));
    const sk=S.sky||{};setV(U.uSunC,T.sun,1-grey*.88);setV(U.uZen,gr((sk.zen&&sk.zen[tod])||T.zen,.62,grey*.92));setV(U.uHor,gr((sk.hor&&sk.hor[tod])||T.hor,.95,grey*.92));setV(U.uGlow,T.glow,1-grey*.93);U.uSkyK.value=T.k*(sk.k||1);
    const am=gr(T.amb,1.05,grey);setV(U.uAmbS,am,grey?1.0:1);const sy=Math.max(U.uSunD.value.y,0),gd=S.gnd;U.uAmbG.value.set(...[0,1,2].map(i=>gd[i]*(T.sun[i]*(1-grey*.88)*(sy*.55+.1)+am[i]*.55)));
    const vis=S.vis*(wx==="clear"?1:wx==="rain"?.28:.22);U.uFog.value.set(1/vis,S.fogH?1/S.fogH:0,S.fogY||0,1);U.uNight.value=night?1:tod==="e"?.28:0;U.uSnow.value=wx==="snow"?1:(S.snow||0);U.uWet.value=wx==="rain"?1:0;
    const cc=S.cloud===undefined?.42:S.cloud;U.uCloud.value.set(wx==="clear"?cc:.98,wx==="clear"?1:.8,S.cloudS||1,0);setV(U.uCl0,gr(T.cl[0],.55,grey));setV(U.uCl1,gr(T.cl[1],.95,grey));U.uAur.value=S.aurora&&night&&wx==="clear"?1:0;
    const up=S.up;U.uUpP.value.set(up?up.y||0:0,up?up.h||25:25,up?(up.k===undefined?1:up.k):0,up&&(night||tod==="e")?1:0);U.uUpB.value.set(...(up&&up.c2||S.c),up&&up.r||S.r*.7,0);setV(U.uUpC,up?lin(up.c||"#ffcf8f"):[0,0,0],night?1:.35);
    renderer.toneMappingExposure=T.exp*(grey&&!night?1.08:1)*(typeof S.exp==="object"?S.exp[tod]||1:S.exp||1);
    const c=S.sh.c,R=S.sh.r,cy=S.h(c[0],c[1]),d=U.uSunD.value,D=R*3+(S.sh.h||0);sunL.position.set(c[0]+d.x*D,cy+d.y*D,c[1]+d.z*D);sunL.target.position.set(c[0],cy,c[1]);sunL.target.updateMatrixWorld();
    const q=sunL.shadow.camera;q.left=q.bottom=-R;q.right=q.top=R;q.near=1;q.far=D*2;q.updateProjectionMatrix();const tx=2*R/sunL.shadow.mapSize.x;sunL.shadow.bias=-Math.min(.004,tx*.6/(D*2)+.00025);sunL.shadow.normalBias=tx*1.1;
    bakeShade();renderer.shadowMap.needsUpdate=true;if(precip)precip.visible=wx!=="clear";if(precip)precip.material.uniforms.uKind.value=wx==="snow"?1:0;S.tod.forEach(f=>f(tod,wx));if(!running)step(clock,0);}
  // ---- 雨・雪 ----
  function makePrecip(){const n=lowq?1400:3000,p=new Float32Array(n*6),k=new Float32Array(n*2);for(let i=0;i<n;i++){const a=[rnd(),rnd(),rnd()];p.set(a,i*6);p.set(a,i*6+3);k[i*2+1]=1;}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("aK",new THREE.BufferAttribute(k,1));
    const m=new RAW.Shader({uniforms:{uT:U.uT,uKind:{value:0},uB:{value:S.rainBox||46},uAmbS:U.uAmbS},transparent:true,depthWrite:false,vertexShader:`attribute float aK;uniform float uT,uKind,uB;varying float vA;void main(){vec3 v=uKind>.5?vec3(.8,-2.2,.5):vec3(1.6,-24.,.8);vec3 s=position*uB+v*uT*(.8+.4*position.x);if(uKind>.5)s.xz+=vec2(sin(uT*.9+position.y*40.),cos(uT*.7+position.x*40.))*.6;vec3 c=cameraPosition;vec3 w=mod(s-c,uB)-uB*.5+c;w+=aK*(uKind>.5?vec3(.05,.05,0.):-v*.032);vec4 q=viewMatrix*vec4(w,1.);vA=smoothstep(uB*.5,uB*.3,-q.z)*smoothstep(.6,3.,-q.z);gl_Position=projectionMatrix*q;}`,
      fragmentShader:`uniform vec3 uAmbS;uniform float uKind;varying float vA;void main(){gl_FragColor=vec4((uAmbS+.06)*(uKind>.5?1.7:1.2),vA*(uKind>.5?.95:.34));${OUT}}`});
    const l=new THREE.LineSegments(g,m);l.frustumCulled=false;l.renderOrder=20;l.visible=false;scene.add(l);return l;}
  // ---- 水面 ----
  function water(o){const u=unis(),L=o.L||6;Object.assign(u,{uW:{value:v4(L,o.wave===undefined?.34:o.wave,o.speed||1,o.far||.004)},uW2:{value:v4(o.dep||6,o.k||.35,o.foam||0,o.clear?1:0)},uShal:{value:v3a(lin(o.shal||"#4f8f8a"))},uDeep:{value:v3a(lin(o.deep||"#12384a"))},uFoam:{value:v3a(lin("#f2f6f8"))},uY:{value:o.y||0},uHasRef:{value:0},uRef:{value:null},uRM:{value:new THREE.Matrix4()},uFl:{value:new THREE.Vector2(...(o.flow||[0,0]))}});
    let g;if(o.pts){const s=new THREE.Shape(o.pts.map(p=>new THREE.Vector2(p[0],-p[1])));g=new THREE.ShapeGeometry(s);g.rotateX(-PI/2);}else{const w=o.w||S.far*1.6,d=o.d||S.far*1.6;g=new THREE.PlaneGeometry(w,d,1,1);g.rotateX(-PI/2);g.translate(o.x||0,0,o.z||0);}
    const m=new RAW.Shader({uniforms:u,vertexShader:WVS,fragmentShader:WFS,lights:true,transparent:!!o.clear,depthWrite:true});m.extensions.derivatives=true;const w=new THREE.Mesh(g,m);w.position.y=o.y||0;w.receiveShadow=true;w.renderOrder=o.clear?5:1;w.userData.water=1;scene.add(w);if(o.mirror)S.mirror={mesh:w,y:o.y||0,u};S.waters.push(w);return w;}
  // 水鏡：建物が水に映る場面だけ、上下を返したカメラでもう一度描く
  const mcam=new THREE.PerspectiveCamera(),biasM=new THREE.Matrix4();
  function mirror(){const M=S.mirror;if(!M||lowq&&slowN>2){if(M)M.u.uHasRef.value=0;return;}const sz=lowq?384:768;if(!refRT){refRT=new THREE.WebGLRenderTarget(sz,sz,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});}
    const p=camera.position,y=M.y;mcam.copy(camera);const t=camT.clone();mcam.position.set(p.x,2*y-p.y,p.z);mcam.up.set(0,-1,0);mcam.lookAt(t.x,2*y-t.y,t.z);mcam.updateMatrixWorld();mcam.projectionMatrix.copy(camera.projectionMatrix);mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert();
    const pl=new THREE.Plane(V3(0,1,0),-y+.02).applyMatrix4(mcam.matrixWorldInverse),c=v4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),q=v4(0,0,0,0),e=mcam.projectionMatrix.elements;q.x=(Math.sign(c.x)+e[8])/e[0];q.y=(Math.sign(c.y)+e[9])/e[5];q.z=-1;q.w=(1+e[10])/e[14];c.multiplyScalar(2/c.dot(q));e[2]=c.x;e[6]=c.y;e[10]=c.z+1;e[14]=c.w;
    S.waters.forEach(w=>w.visible=false);const tm=renderer.toneMapping,pv=precip&&precip.visible;if(precip)precip.visible=false;renderer.toneMapping=THREE.CustomToneMapping;const su=renderer.shadowMap.needsUpdate;renderer.setRenderTarget(refRT);renderer.setClearColor(0,0);renderer.clear();const fc=[];scene.traverse(o=>{if(o.isMesh&&o.visible&&o.material.side===THREE.FrontSide&&!o.userData.water){fc.push(o.material);}});
    renderer.render(scene,mcam);renderer.setRenderTarget(null);renderer.toneMapping=tm;if(precip)precip.visible=pv;S.waters.forEach(w=>w.visible=true);M.u.uRef.value=refRT.texture;M.u.uHasRef.value=1;M.u.uRM.value.multiplyMatrices(mcam.projectionMatrix.copy(camera.projectionMatrix),mcam.matrixWorldInverse);}
  // ---- カメラ ----
  const camT=V3();
  function resetCam(){const c=S.cam;cam.gth=cam.th=c.th;cam.gph=cam.ph=c.ph;cam.gr=cam.r=c.r*(camera.aspect<1.25?(c.tall||1.12):1);cam.t0=clock;cam.auto=true;camT.set(...c.t);if(!running)step(clock,0);}
  function moveCam(dt){const k=1-Math.exp(-dt*9);if(cam.auto)cam.gth=S.cam.th+(S.cam.spin?(clock-cam.t0)*S.cam.spin:Math.sin((clock-cam.t0)*.11)*S.cam.sway);cam.th+=(cam.gth-cam.th)*k;cam.ph+=(cam.gph-cam.ph)*k;cam.r+=(cam.gr-cam.r)*k;
    const s=Math.sin(cam.ph);camera.position.set(camT.x+Math.sin(cam.th)*s*cam.r,camT.y+Math.cos(cam.ph)*cam.r,camT.z+Math.cos(cam.th)*s*cam.r);const g=S.h(camera.position.x,camera.position.z)+(S.cam.clear||2.2);if(camera.position.y<g)camera.position.y=g;camera.lookAt(camT);camera.updateMatrixWorld();}
  // ---- 名前の札 ----
  const lp=V3();
  function labels(){if(!S||!labBox)return;const w=el.clientWidth,h=el.clientHeight,used=[];for(const l of S.labels){lp.set(l.x,l.y,l.z).project(camera);let on=showLab&&lp.z<1&&Math.abs(lp.x)<.97&&Math.abs(lp.y)<.95;const x=(lp.x*.5+.5)*w,y=(-lp.y*.5+.5)*h;if(on)for(const u of used)if(Math.abs(u[0]-x)<(u[2]+l.w)/2+4&&Math.abs(u[1]-y)<l.hh+3){on=false;break;}
      if(on){used.push([x,y,l.w]);l.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;}if(l.on!==on){l.on=on;l.el.style.opacity=on?1:0;}}}
  // ---- 1コマ描く ----
  function step(t,dt){if(!S||!renderer)return;clock=t;U.uT.value=t%3600;moveCam(dt);for(const f of S.anims)f(t,dt);sky.position.copy(camera.position);fcount++;if(S.dyn&&!lowq&&fcount%3===0)renderer.shadowMap.needsUpdate=true;if(S.mirror)mirror();renderer.render(scene,camera);labels();}
  function frame(now){if(!running)return;requestAnimationFrame(frame);const d=now-last;if(d<21)return;last=now;const dt=Math.min(.06,d/1000);if(d>60&&d<600){const mn=lowq?.7:.8,pr=renderer.getPixelRatio();if(++slowN>=30&&pr>mn){renderer.setPixelRatio(Math.max(mn,pr*.72));resize();slowN=3;}}else if(slowN>0)slowN-=.25;step(clock+dt,dt);}
  // ---- 場面の読み込み ----
  const SCN={},NEED={},DEM={},scene_=(id,f,dem)=>{SCN[id]=f;if(dem)NEED[id]=dem;};
  window.LANDDEM=(k,m,b)=>{const q=atob(b),n=m.w*m.h,A=new Int32Array(n);let i=0;for(let j=0;j<n;j++){let v=0,s=0,c;do{c=q.charCodeAt(i++);v|=(c&127)<<s;s+=7;}while(c&128);const x=j%m.w,y=(j/m.w)|0,p=x&&y?A[j-1]+A[j-m.w]-A[j-m.w-1]:x?A[j-1]:y?A[j-m.w]:0;A[j]=p+((v&1)?-((v+1)>>1):v>>1);}DEM[k]={...m,A};};
  // なめらかな3次補間で高さを読む
  const demH=k=>{const D=DEM[k];if(!D)return null;const {A,w,h,s}=D,cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));return (x,z)=>{const u=clamp((x-D.x0)/D.dx,0,w-1.001),v=clamp((z-D.z0)/D.dz,0,h-1.001),i=u|0,j=v|0,f=u-i,g=v-j,at=(a,b)=>A[clamp(b,0,h-1)*w+clamp(a,0,w-1)],row=b=>cr(at(i-1,b),at(i,b),at(i+1,b),at(i+2,b),f);return cr(row(j-1),row(j),row(j+1),row(j+2),g)*s;};};
  const DEF=()=>({c:[0,0],r:200,h:()=>0,hn:0,ar:[3,11,38],sh:null,lat:35,day:100,vis:9000,near:.6,far:14000,gnd:[.3,.27,.2],cam:null,labels:[],anims:[],tod:[],terr:[],waters:[],spin:0});
  function dispose(){if(!scene)return;scene.traverse(o=>{if(o.geometry)o.geometry.dispose();const ms=o.material?[].concat(o.material):[];ms.forEach(m=>{if(m.userData&&m.userData.own)m.userData.own.forEach(t=>t.dispose());m.dispose();});if(o.customDepthMaterial)o.customDepthMaterial.dispose();});if(sunL&&sunL.shadow.map){sunL.shadow.map.dispose();}scene=null;}
  function load(place,t){if(!renderer)return;cur=place;const nd=NEED[place.id];if(nd&&DEM[nd]===undefined){DEM[nd]=null;const e=document.createElement("script");e.src="data/dem-"+nd+".js?v=__DEMVER__";const go=()=>{if(cur===place)load(place,t);};e.onload=e.onerror=go;document.head.appendChild(e);if(scene)return;}
    dispose();setSeed(place.country?place.country.c3:place.id||"x");scene=new THREE.Scene();S=DEF();slowN=0;labBox.innerHTML="";precip=null;
    sunL=new THREE.DirectionalLight(0xffffff,1);sunL.castShadow=true;const ms=lowq?1536:3072;sunL.shadow.mapSize.set(ms,ms);sunL.shadow.radius=1.6;scene.add(sunL,sunL.target);
    const K=LAND.kit.begin(S,scene);try{(SCN[t]||SCN[place.id]||SCN.biome)(K,place);}catch(e){console.error("風景",place.id,e);}
    S.sh=S.sh||{c:S.c,r:S.r};S.cam=Object.assign({t:[0,5,0],r:S.r,th:.6,ph:1.25,sway:.32,spin:0,phMax:1.5,min:S.r*.12,max:S.r*2.2},S.cam);const out=LAND.kit.finish();
    U.uMW.value=S.milky||1;sky=new THREE.Mesh(new THREE.SphereGeometry(S.far*.96,48,24),new RAW.Shader({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{...U},vertexShader:"varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:SKYFS}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
    camera.near=S.near;camera.far=S.far;camera.updateProjectionMatrix();bakeH(out.solids,out.blobs);precip=makePrecip();
    for(const l of S.labels){const d=document.createElement("div");d.className="ll";d.innerHTML=`<b>${l.t}</b>${l.s?`<i>${l.s}</i>`:""}`;labBox.appendChild(d);l.el=d;l.w=d.offsetWidth||90;l.hh=d.offsetHeight||30;l.on=null;}
    resetCam();applyLook();}
  {const k="vec3 CustomToneMapping( vec3 color ) { return color; }",c=THREE.ShaderChunk.tonemapping_pars_fragment;THREE.ShaderChunk.tonemapping_pars_fragment=c.replace(k,"vec3 CustomToneMapping( vec3 color ) { return sqrt(clamp(color*.25,0.,1.)); }");}
  return {init,load,resetCam,scene:scene_,demH,has:id=>!!SCN[id],get:id=>SCN[id],SKYF,OUT,PVS,PFS,U,RAW,std,texOf,water,unis,
    m:{PI,TAU,DEG,clamp,mix,sst,lin,rnd,rr,pick,setSeed,noises,nz,vn,fbm,ridge,V3,v4},
    setTod(v){tod=v;applyLook();},setWeather(v){wx=v;applyLook();},get tod(){return tod;},get wx(){return wx;},get low(){return lowq;},set low(v){lowq=v;},get names(){return showLab;},setNames(v){showLab=v;labels();},
    start(){if(running||!renderer)return;running=true;last=performance.now();requestAnimationFrame(frame);},stop(){running=false;},step,cam,get S(){return S;},get scene3(){return scene;},get camera(){return camera;},get renderer(){return renderer;}};
})();
