/* ---------- 宇宙ズーム（three.js） ---------- */
const SPZ=(()=>{
  if(typeof THREE==="undefined") return null;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=c=>new THREE.Color(c);
  let renderer,scene,camera,root,el,lab,info,fade,running=false,t0=performance.now(),last=0;
  let LV=0, objs=[], anims=[], focus=null;
  const cam={th:.6,ph:1.1,dist:30,goal:30,target:V(0,0,0),goalT:V(0,0,0),min:1,max:100,drag:null,auto:true};
  let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
  const texCache={};
  function canvasTex(key,w,h,draw){if(texCache[key])return texCache[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;texCache[key]=t;return t;}
  function noise(g,w,h,n,col,rmin,rmax,a=.15){for(let i=0;i<n;i++){g.globalAlpha=a*R();g.fillStyle=col;g.beginPath();g.arc(R()*w,R()*h,rmin+R()*(rmax-rmin),0,7);g.fill();}g.globalAlpha=1;}
  const T={
    earth:()=>{const t=canvasTex("earth",2048,1024,(g,w,h)=>GLOBE.sheet(g.canvas));if(!t.userData_){t.userData_=1;GLOBE.ready(()=>{GLOBE.sheet(t.image);t.needsUpdate=true;});}return t;},
    clouds:()=>canvasTex("clouds",1024,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle="#fff";for(let i=0;i<46;i++){const x=R()*w,y=h*.12+R()*h*.72,a=14+R()*34;g.beginPath();g.ellipse(x,y,a,a*.24,0,0,7);g.ellipse(x-a*.3,y-a*.16,a*.45,a*.22,0,0,7);g.fill();}}),
    moon:()=>canvasTex("moon",512,256,(g,w,h)=>{g.fillStyle="#9a9a96";g.fillRect(0,0,w,h);noise(g,w,h,160,"#5f5f5c",6,40,.45);for(let i=0;i<300;i++){const x=R()*w,y=R()*h,r=1+R()*7;g.strokeStyle="#6e6e6a";g.globalAlpha=.6;g.beginPath();g.arc(x,y,r,0,7);g.stroke();}g.globalAlpha=1;}),
    mars:()=>canvasTex("mars",512,256,(g,w,h)=>{g.fillStyle="#b5562d";g.fillRect(0,0,w,h);noise(g,w,h,240,"#6e2e17",6,40,.4);noise(g,w,h,120,"#d98a5a",6,30,.3);g.fillStyle="#f3eee8";g.fillRect(0,0,w,10);g.fillRect(0,h-8,w,8);}),
    bands:(k,cols)=>canvasTex(k,512,256,(g,w,h)=>{for(let y=0;y<h;y+=2){const i=Math.floor((Math.sin(y*.09)+Math.sin(y*.23)+2)/4*cols.length);g.fillStyle=cols[Math.min(cols.length-1,i)];g.fillRect(0,y,w,2);}noise(g,w,h,200,"#ffffff",4,20,.08);
      if(k==="jupiter"){g.fillStyle="#b4573a";g.beginPath();g.ellipse(w*.6,h*.62,26,14,0,0,7);g.fill();}}),
    sun:()=>canvasTex("sun",512,256,(g,w,h)=>{g.fillStyle="#ffb13b";g.fillRect(0,0,w,h);noise(g,w,h,900,"#ff7a1a",2,10,.35);noise(g,w,h,400,"#fff1a8",2,8,.3);}),
    glow:(col)=>canvasTex("glow"+col,128,128,(g)=>{g.fillStyle=col;[[60,.16],[42,.3],[26,1]].forEach(([r,a])=>{g.globalAlpha=a;g.beginPath();g.arc(64,64,r,0,7);g.fill();});g.globalAlpha=1;}),
    // しゃぼん玉（ふちと光）
    bubble:()=>canvasTex("bubble",256,256,(g)=>{g.fillStyle="#fff";g.globalAlpha=.16;g.beginPath();g.arc(128,128,120,0,7);g.fill();g.globalAlpha=1;g.strokeStyle="#fff";g.lineWidth=7;g.beginPath();g.arc(128,128,119,0,7);g.stroke();g.lineCap="round";g.lineWidth=12;g.globalAlpha=.9;g.beginPath();g.arc(128,128,94,3.5,4.4);g.stroke();g.beginPath();g.arc(128,128,94,4.6,4.72);g.stroke();}),
    dot:()=>canvasTex("dot",64,64,(g)=>{g.fillStyle="#fff";g.beginPath();g.arc(32,32,19,0,7);g.fill();}),
    ring:()=>canvasTex("ring",256,8,(g,w,h)=>{for(let x=0;x<w;x++){g.globalAlpha=x<20?0:(.35+.5*Math.abs(Math.sin(x*.13))*(x>150&&x<170?.1:1));g.fillStyle=x%7<3?"#d8c7a0":"#b8a47c";g.fillRect(x,0,1,h);}}),
    night:()=>canvasTex("night",2048,1024,(g,w,h)=>{g.fillStyle="#000";g.fillRect(0,0,w,h);g.save();g.scale(w/1024,h/512);g.clip(new Path2D(EARTHPATH));g.setTransform(1,0,0,1,0,0);
      const P=(la,lo)=>[(lo+180)/360*w,(90-la)/180*h];const dot=(x,y,r,a)=>{g.globalAlpha=a;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
      const gs=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283*v);};
      g.fillStyle="#ffd9a0";try{(typeof COUNTRIES!=="undefined"?COUNTRIES.list:[]).forEach(c=>{if(!c.pop||!c.area||c.area>2.4e6||!c.ll)return;const n=Math.min(260,Math.round(Math.sqrt(c.pop[1])/70));const rd=Math.sqrt(c.area)/111*.42;for(let i=0;i<n;i++){const[x,y]=P(c.ll[0]+gs()*rd,c.ll[1]+gs()*rd/Math.max(.3,Math.cos(c.ll[0]*Math.PI/180)));dot(x,y,.7+R()*.8,.25+R()*.35);}});}catch(e){}
      CITIES.forEach(([la,lo,pm])=>{const n=Math.round(25+pm*22),sd=.25+Math.sqrt(pm)*.28;const[cx,cy]=P(la,lo);const r0=1.6+Math.sqrt(pm)*1.5;const gr=g.createRadialGradient(cx,cy,0,cx,cy,r0);gr.addColorStop(0,"rgba(255,226,170,.8)");gr.addColorStop(1,"rgba(255,180,90,0)");g.globalAlpha=1;g.fillStyle=gr;g.fillRect(cx-r0,cy-r0,r0*2,r0*2);
        g.fillStyle="#ffe2b0";for(let i=0;i<n;i++){const[x,y]=P(la+gs()*sd,lo+gs()*sd/Math.max(.3,Math.cos(la*Math.PI/180)));dot(x,y,.6+R()*.9,.35+R()*.5);}});
      g.restore();g.globalAlpha=1;}),
    ocean:()=>canvasTex("ocean",1024,512,(g,w,h)=>{g.fillStyle="#fff";g.fillRect(0,0,w,h);g.fillStyle="#000";g.fill(new Path2D(EARTHPATH));}),
    cmb:()=>canvasTex("cmb",512,256,(g,w,h)=>{g.fillStyle="#3a2a60";g.fillRect(0,0,w,h);noise(g,w,h,2500,"#ff8a3a",2,9,.25);noise(g,w,h,2500,"#3a8aff",2,9,.25);}),
  };
  const smat=(o)=>new THREE.MeshStandardMaterial({roughness:.9,metalness:0,...o});
  const CITIES=[[35.68,139.69,37],[28.61,77.21,33],[31.23,121.47,29],[23.81,90.41,23],[-23.55,-46.63,22],[19.43,-99.13,22],[30.04,31.24,22],[39.9,116.4,21],[19.08,72.88,21],[34.69,135.5,19],[29.56,106.55,17],[24.86,67.01,17],[-4.44,15.27,17],[6.52,3.38,16],[41.01,28.98,16],[-34.6,-58.38,15],[22.57,88.36,15],[14.6,120.98,15],[23.13,113.26,14],[39.34,117.36,14],[31.55,74.34,14],[-22.91,-43.17,14],[12.97,77.59,13],[22.54,114.06,13],[55.76,37.62,12.6],[13.08,80.27,12],[4.71,-74.07,11],[48.86,2.35,11],[-6.21,106.85,11],[-12.05,-77.04,11],[13.76,100.5,11],[17.39,78.49,10.5],[37.57,126.98,10],[35.18,136.91,9.5],[51.51,-.13,9.6],[30.57,104.07,9.5],[32.06,118.8,9.4],[35.69,51.39,9.4],[10.82,106.63,9.3],[-8.84,13.23,9],[30.59,114.31,8.9],[34.34,108.94,8.6],[23.02,72.57,8.6],[3.14,101.69,8.4],[40.71,-74.01,18.8],[34.05,-118.24,12.5],[41.88,-87.63,8.9],[29.76,-95.37,7],[32.78,-96.8,7.5],[38.91,-77.04,6.3],[25.76,-80.19,6.1],[33.75,-84.39,6],[39.95,-75.17,6],[42.36,-71.06,4.9],[37.77,-122.42,4.7],[33.45,-112.07,4.9],[47.61,-122.33,4],[43.65,-79.38,6.4],[45.5,-73.57,4.3],[49.28,-123.12,2.6],[40.42,-3.7,6.7],[41.39,2.17,5.6],[52.52,13.4,6],[41.9,12.5,4.3],[45.46,9.19,5],[51.45,7.01,5],[52.37,4.9,2.5],[50.85,4.35,2.1],[48.21,16.37,2],[52.23,21.01,1.8],[59.93,30.36,5.4],[50.45,30.52,3],[37.98,23.73,3.2],[24.71,46.68,7.5],[21.49,39.19,4.7],[33.31,44.36,7.5],[25.2,55.27,3.5],[39.93,32.86,5.5],[-26.2,28.05,10],[-33.92,18.42,4.8],[-1.29,36.82,5],[9.03,38.74,5],[15.5,32.56,6],[-6.79,39.21,7],[5.36,-4.01,5.5],[5.6,-.19,2.6],[33.57,-7.59,3.8],[36.75,3.06,3],[-33.45,-70.67,7],[10.48,-66.9,3],[-33.87,151.21,5.3],[-37.81,144.96,5.2],[-27.47,153.03,2.6],[-31.95,115.86,2.2],[-36.85,174.76,1.7],[1.35,103.82,6],[22.32,114.17,7.5],[25.03,121.57,7],[39.04,125.76,3],[21.03,105.85,8],[16.87,96.2,5.6],[34.56,69.21,4.6],[41.3,69.24,2.9],[43.24,76.89,2],[55.01,82.93,1.6],[56.84,60.61,1.5],[45.8,126.53,6],[41.8,123.43,7],[33.59,130.4,5.5],[43.06,141.35,2.6],[35.18,129.08,3.4],[27.72,85.32,1.5],[6.93,79.86,2.5],[6.24,-75.58,4],[20.66,-103.35,5.3],[25.69,-100.32,5.3],[23.11,-82.37,2.1],[-19.92,-43.94,6],[-15.79,-47.88,4.8],[-8.05,-34.88,4],[-30.03,-51.23,4.3],[-12.97,-38.5,3.9],[-.18,-78.47,2.8],[-16.5,-68.15,2],[53.48,-2.24,2.8],[55.95,-3.19,1],[53.35,-6.26,1.4],[59.33,18.07,1.6],[55.68,12.57,1.4],[59.91,10.75,1.1],[60.17,24.94,1.3],[47.5,19.04,1.8],[50.08,14.44,1.3],[44.43,26.1,1.8],[42.7,23.32,1.3],[44.79,20.45,1.4],[38.72,-9.14,2.9],[48.14,11.58,2.6],[53.55,9.99,1.9],[50.11,8.68,2.3],[45.76,4.84,2.3],[43.3,5.37,1.9],[40.85,14.27,3.1],[31.77,35.21,1.2],[32.08,34.78,4],[33.89,35.5,2.4],[36.2,37.13,2],[29.38,47.99,3],[25.29,51.53,2.4],[23.59,58.41,1.6],[12.01,8.52,4.3],[9.06,7.49,3.8],[14.72,-17.47,3.3],[12.64,-8,2.8],[-17.83,31.05,2.2],[-15.42,28.28,3],[-25.97,32.57,1.8],[-18.88,47.51,3.6],[0.35,32.58,3.9],[-1.95,30.06,1.3],[30.27,-97.74,2.4],[39.74,-104.99,3],[36.17,-115.14,2.3],[44.98,-93.27,3.7],[42.33,-83.05,4.3],[29.95,-90.07,1.3],[35.23,-80.84,2.7],[-34.9,-56.19,1.8],[-25.26,-57.58,2.4],[10.39,-75.51,1.1],[18.47,-69.9,3.5],[14.63,-90.51,3],[9.93,-84.08,1.4],[8.98,-79.52,1.9]];
  const VS=`varying vec2 vUv;varying vec3 vN;varying vec3 vW;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  function earthMesh(r,sun){const s=sun.clone().normalize();const m=new THREE.ShaderMaterial({uniforms:{day:{value:T.earth()},night:{value:T.night()},spec:{value:T.ocean()},sun:{value:s}},vertexShader:VS,
    fragmentShader:`uniform sampler2D day;uniform sampler2D night;uniform sampler2D spec;uniform vec3 sun;varying vec2 vUv;varying vec3 vN;varying vec3 vW;
    void main(){vec3 n=normalize(vN);float d=dot(n,sun);vec3 dc=texture2D(day,vUv).rgb;float nc=texture2D(night,vUv).r;vec3 col=dc*(d>.25?1.02:d>-.02?.82:.5);
      if(d<=-.02&&nc>.3)col=vec3(1.,.87,.37);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`});return sphere(r,m,96);}
  function cloudMesh(r,sun){const m=new THREE.ShaderMaterial({uniforms:{map:{value:T.clouds()},sun:{value:sun.clone().normalize()}},vertexShader:VS,transparent:true,depthWrite:false,
    fragmentShader:`uniform sampler2D map;uniform vec3 sun;varying vec2 vUv;varying vec3 vN;varying vec3 vW;void main(){vec4 c=texture2D(map,vUv);float d=dot(normalize(vN),sun);float k=smoothstep(-.12,.25,d);
      gl_FragColor=vec4(vec3(d>.1?1.:d>-.05?.86:.6),step(.4,c.a)*.92);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`});return sphere(r,m,64);}
  function atmoMesh(r,sun){const m=new THREE.ShaderMaterial({uniforms:{sun:{value:sun.clone().normalize()}},vertexShader:VS,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    fragmentShader:`uniform vec3 sun;varying vec2 vUv;varying vec3 vN;varying vec3 vW;void main(){vec3 n=normalize(vN);vec3 v=normalize(cameraPosition-vW);float f=1.-abs(dot(n,v));float a=pow(f,3.2);float k=smoothstep(-.3,.4,dot(n,sun));
      gl_FragColor=vec4(vec3(.32,.6,1.)*a*(.08+1.25*k),1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`});return sphere(r*1.04,m,64);}
  // 遠くから見ても点にならないように、画面での半径が px より小さくなる天体は拡大して描く（近づくと本来の大きさに戻る）
  let BIG=[];const keep=(node,r,px,max)=>{BIG.push({node,r,px,max});return node;};
  function enlarge(){const k=el.clientHeight/2/Math.tan(camera.fov*Math.PI/360),q=Math.min(1,.55+el.clientHeight/1000),p=new THREE.Vector3(),w=new THREE.Vector3();for(const b of BIG){if(b.max)b.node.visible=cam.dist<b.max;b.node.getWorldPosition(p);const ps=b.node.parent?b.node.parent.getWorldScale(w).x:1,a=b.r*ps/Math.max(1e-9,camera.position.distanceTo(p))*k,s=Math.max(1,b.px*q/a);b.node.scale.setScalar(s);b.scr=a*s;}}
  const near=(node,d)=>{anims.push(()=>{node.visible=cam.dist<d;});return node;},farther=(node,d)=>{anims.push(()=>{node.visible=cam.dist>d;});return node;};
  let EARTH0=null;
  function sphere(r,m,seg=48){return new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.round(seg/2)),m);}
  function sprite(col,size,op=1){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T.glow(col),color:"#ffffff",transparent:true,opacity:op,depthWrite:false}));s.scale.setScalar(size);return s;}
  function orbit(r,col="#5a6a90",op=.6,incl=0,seg=256,ecc=0,rot=0){const pts=[];for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;const rr=r*(1-ecc*ecc)/(1+ecc*Math.cos(a));pts.push(V(Math.cos(a+rot)*rr,0,Math.sin(a+rot)*rr));}
    const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op}));l.rotation.x=incl;return l;}
  function points(arr,col,size,op=1,attn=true,colors){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(arr),3));
    if(colors)g.setAttribute("color",new THREE.BufferAttribute(new Float32Array(colors),3));
    return new THREE.Points(g,new THREE.PointsMaterial({color:colors?"#ffffff":col,vertexColors:!!colors,size,sizeAttenuation:attn,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,map:T.dot()}));}
  function sph2(r,col){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),new THREE.MeshBasicMaterial({color:col}));scene.add(m);return m;}
  // Type I〜III の構造物は「（もしも）」の代わりにどのタイプの想定かを書く
  function obj(id,name,node,view,desc,dist){const tm=/^t([1234])/.exec(id);if(tm){const T="Type "+["I","II","III","IV"][tm[1]-1];name=name.replace(/（もしも）/g,"").replace(/・もしも）/g,"）").replace(/\s+$/,"")+"（"+T+"）";if(desc)desc=desc.replace(/（もしも）/g,"（"+T+"の想定）").replace(/「もしも」/g,T+"の想定");}const o={id,name,node,view,desc,dist};objs.push(o);(window.SPZ_ALL=window.SPZ_ALL||{})[id]=name;return o;}
  // 押せない小さな説明（目盛りや距離）
  function note(node,text){objs.push({id:"note"+objs.length,name:text,node,view:0,note:1});}
  function sunLight(pos=V(-1,0,0).multiplyScalar(1000)){const l=new THREE.DirectionalLight("#fff6e8",1.6);l.position.copy(pos);scene.add(l);scene.add(new THREE.AmbientLight("#334466",.35));}
  function planet(r,tex,opts={}){const m=sphere(r,smat({map:tex,...opts}));return m;}
  function iss(){const g=new THREE.Group();const tm=smat({color:"#c9ced6",metalness:.6,roughness:.4});
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1.1,.03,.03),tm));
    const pm=smat({color:"#c08a2e",metalness:.5,roughness:.35,emissive:"#3a2a08"});
    for(let i=0;i<4;i++){for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.06,.005,.42),pm);p.position.set(-.5+i*.33+(i>1?.02:0),0,s*.24);g.add(p);}}
    const mm=smat({color:"#e8e8e8",metalness:.3,roughness:.5});for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.2,12),mm);c.rotation.z=Math.PI/2;c.position.set(-.1+i*.18,-.05,0);g.add(c);}
    return g;}

__SPACEFX__
__SPACEPLANET__
  const gal=(l,b)=>{l*=Math.PI/180;b*=Math.PI/180;return V(Math.cos(b)*Math.cos(l),Math.sin(b),Math.cos(b)*Math.sin(l));};const gdir=gal;
  // 赤経・赤緯（度）→ 銀経・銀緯（度）。J2000の銀河北極（赤経192.859°・赤緯27.128°）を使う
  const eq2gal=(ra,dec)=>{const D=Math.PI/180,aG=192.85948*D,dG=27.12825*D,lN=122.93192*D;const a=ra*D,d=dec*D;const sb=Math.sin(d)*Math.sin(dG)+Math.cos(d)*Math.cos(dG)*Math.cos(a-aG);const b=Math.asin(sb);const y=Math.cos(d)*Math.sin(a-aG),x=Math.sin(d)*Math.cos(dG)-Math.cos(d)*Math.sin(dG)*Math.cos(a-aG);return [((lN-Math.atan2(y,x))/D+360)%360,b/D];};
  function diskTex(){return canvasTex("disk",256,256,(g,w,h)=>{const r=g.createRadialGradient(128,128,40,128,128,128);r.addColorStop(0,"rgba(0,0,0,0)");r.addColorStop(.32,"rgba(255,250,230,1)");r.addColorStop(.5,"rgba(255,170,60,.95)");r.addColorStop(.75,"rgba(200,70,20,.5)");r.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=r;g.fillRect(0,0,w,h);
    g.globalCompositeOperation="destination-out";for(let i=0;i<60;i++){g.globalAlpha=.25*R();g.beginPath();g.arc(128,128,50+R()*75,R()*6.3,R()*6.3+.6);g.lineWidth=1+R()*3;g.stroke();}});}
  function blackHole(r,name){return blackHoleFX(r*1.15);}
  function blackHoleOld(r,name){const g=new THREE.Group();g.add(sphere(r,new THREE.MeshBasicMaterial({color:"#000"}),32));
    const dm=new THREE.MeshBasicMaterial({map:diskTex(),transparent:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
    const d=new THREE.Mesh(new THREE.PlaneGeometry(r*10,r*10),dm);d.rotation.x=-Math.PI/2+.25;g.add(d);const d2=d.clone();d2.rotation.set(0,0,0);d2.scale.setScalar(.62);d2.material=dm.clone();d2.material.opacity=.55;g.add(d2);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(r*1.5,r*.05,8,64),new THREE.MeshBasicMaterial({color:"#ffe2a8"}));g.add(ring);
    g.add(sprite("#ff9a40",r*14,.35));anims.push(t=>{d.rotation.z=t*.3;d2.rotation.z=-t*.2;ring.lookAt(camera.position);d2.lookAt(camera.position);});return g;}
  function nebula(kind,cols,size,n=40){const g=new THREE.Group();
    for(let i=0;i<n;i++){const c=cols[i%cols.length];let x,y,z;
      if(kind==="ring"){const a=i/n*6.283;x=Math.cos(a)*size*.4;y=Math.sin(a)*size*.4;z=(R()-.5)*size*.1;}
      else if(kind==="pillars"){const k=i%3;x=(k-1)*size*.25+(R()-.5)*size*.08;y=(R()-.5)*size*(k===1?1:.7)-size*.1;z=(R()-.5)*size*.1;}
      else if(kind==="burst"){const a=R()*6.283,u=R()*2-1,r=size*.45*Math.sqrt(R());x=Math.cos(a)*Math.sqrt(1-u*u)*r;y=u*r*.7;z=Math.sin(a)*Math.sqrt(1-u*u)*r;}
      else {x=(R()-.5)*size;y=(R()-.5)*size*.7;z=(R()-.5)*size*.6;}
      const s=sprite(c,size*(.25+R()*.45),kind==="pillars"&&i%3!==1?.18:.32);s.position.set(x,y,z);if(kind==="pillars")s.scale.y*=2.2;g.add(s);}
    if(kind==="ring"){const c=sprite("#ffffff",size*.12,1);g.add(c);}
    if(kind==="pillars"){const pm=new THREE.MeshBasicMaterial({color:"#3a2418",transparent:true,opacity:.85});[[-.25,.7],[0,1],[.25,.55]].forEach(([x,h])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(size*.03,size*.06,size*h,8),pm);m.position.set(x*size,-size*.2,size*.05);g.add(m);});}
    if(kind==="burst"){const pts=[];for(let i=0;i<1500;i++){const a=R()*6.283,u=R()*2-1,r=size*.5*Math.pow(R(),.4);pts.push(Math.cos(a)*Math.sqrt(1-u*u)*r,u*r*.7,Math.sin(a)*Math.sqrt(1-u*u)*r);}g.add(points(pts,"#ffb070",size*.015,.8));g.add(sprite("#9fc8ff",size*.15,1));}
    return g;}
  function starlinkSat(){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.28,.03,.14),smat({color:"#d8dbe2",metalness:.7,roughness:.3})));
    const pn=new THREE.Mesh(new THREE.BoxGeometry(.9,.006,.18),smat({color:"#3a5ad0",metalness:.4,roughness:.3,emissive:"#1a2a70"}));pn.position.set(.6,.03,0);g.add(pn);return g;}
  function hubbleSat(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.5,20),smat({color:"#c9ced6",metalness:.8,roughness:.3}));b.rotation.z=Math.PI/2;g.add(b);
    for(const s of[-1,1]){const pn=new THREE.Mesh(new THREE.BoxGeometry(.05,.005,.5),smat({color:"#3a4a8a",emissive:"#0a1230"}));pn.position.set(0,0,s*.35);g.add(pn);}return g;}
  function jwstSat(){const g=new THREE.Group();const sh=new THREE.Mesh(new THREE.PlaneGeometry(2,1.2),new THREE.MeshStandardMaterial({color:"#c9a6e0",metalness:.6,roughness:.3,side:THREE.DoubleSide}));sh.rotation.x=-Math.PI/2;g.add(sh);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.04,6),smat({color:"#d4a63a",metalness:1,roughness:.15,emissive:"#3a2a08"}));m.rotation.x=Math.PI/2;m.position.set(0,.55,.1);g.add(m);return g;}
  function constellation(id,nm,lon,stars,lines,R0,info){const g=new THREE.Group();const L=lon*Math.PI/180;const c=V(Math.cos(L),0,Math.sin(L)).multiplyScalar(R0);const t=V(-Math.sin(L),0,Math.cos(L));
    const pos=stars.map(([u,v])=>c.clone().add(t.clone().multiplyScalar(u*R0*.022)).add(V(0,v*R0*.022,0)));
    pos.forEach((q,i)=>{const s=sprite(i===0?"#fff1c8":"#dfe8ff",R0*(i===0?.03:.02),1);s.position.copy(q);g.add(s);});
    const seg=[];lines.forEach(([a,b])=>seg.push(pos[a],pos[b]));g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg),new THREE.LineBasicMaterial({color:"#7fb2ff",transparent:true,opacity:.55})));
    scene.add(g);const n=new THREE.Object3D();n.position.copy(c).add(V(0,R0*.06,0));scene.add(n);obj(id,nm,n,R0*.35,info,"黄経 約"+lon+"°");}

  const ok=y=>typeof window.KYEAR!=="number"||window.KYEAR>=y;
  // ---- Type I（もしも）の宇宙構造物 ----
  const T1=()=>typeof window.KYEAR==="number"&&window.KYEAR>=2100;
  function t1Leo(e){
    const cm=new THREE.LineBasicMaterial({color:"#9fe8ff",transparent:true,opacity:.9});
    const cab=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(6.37,0,0),V(52,0,0)]),cm);e.add(cab);
    const cw=sphere(.6,new THREE.MeshStandardMaterial({color:"#dfe6ee",emissive:"#3a6080"}),12);cw.position.set(52,0,0);e.add(cw);
    const cl=sphere(.25,new THREE.MeshBasicMaterial({color:"#7ee0ff"}),8);e.add(cl);anims.push(t=>{const k=(t*.05)%1;cl.position.set(6.4+k*45,0,0);});
    const en=new THREE.Object3D();en.position.set(20,0,0);e.add(en);obj("t1elev","軌道エレベーター（もしも）",en,40,"赤道の海上基地から静止軌道（高度約3.6万km）の先までケーブルを伸ばし、反対側のおもりで張る。昇降機で物資を運び、ロケットより打ち上げ費用を大きく下げる。必要な強さの素材（カーボンナノチューブなど）はまだ作れない。","全長 約10万km");
    const rg=new THREE.Mesh(new THREE.TorusGeometry(6.75,.035,8,256),new THREE.MeshBasicMaterial({color:"#ffd27a",transparent:true,opacity:.9}));rg.rotation.x=Math.PI/2+.12;scene.add(rg);
    const rn=new THREE.Object3D();rn.position.set(0,.8,6.75);scene.add(rn);obj("t1ring","軌道リング（もしも）",rn,6,"地球を一周する環状の構造物。高速で回る内側のリングが遠心力で全体を支え、地上からのタワーやエレベーターで出入りする。宇宙への輸送を「電車並み」にする構想。","高度 約200〜400km");
    for(let j=0;j<8;j++){const a=j/8*6.283+.2;const g=new THREE.Group();const p=new THREE.Mesh(new THREE.BoxGeometry(2.4,.02,1.2),smat({color:"#2a4aa0",metalness:.6,roughness:.3,emissive:"#10226a"}));g.add(p);
      g.position.set(Math.cos(a)*42.16,0,Math.sin(a)*42.16);g.lookAt(0,0,0);scene.add(g);
      if(j%2===0){const bm=new THREE.Line(new THREE.BufferGeometry().setFromPoints([g.position.clone(),g.position.clone().normalize().multiplyScalar(6.4)]),new THREE.LineBasicMaterial({color:"#ff9f5a",transparent:true,opacity:.35}));scene.add(bm);}}
    const sn=new THREE.Object3D();sn.position.set(42.16*Math.cos(.2),2,42.16*Math.sin(.2));scene.add(sn);obj("t1sps","宇宙太陽光発電衛星（もしも）",sn,18,"静止軌道で一日中太陽光を受けて発電し、マイクロ波で地上の受電所に送る。雲や夜の影響を受けない。","高度35,786km");
    const hb=new THREE.Group();const cyl1=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,2.6,24),smat({color:"#e6ebf2",metalness:.5,roughness:.3}));cyl1.rotation.z=Math.PI/2;hb.add(cyl1);
    for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(2.4,.02,.6),smat({color:"#9fd8ff",emissive:"#3a7ab0",transparent:true,opacity:.8}));w.position.set(0,s*.55,0);hb.add(w);}
    hb.position.set(-14,4,10);scene.add(hb);anims.push(t=>hb.rotation.x=t*.4);obj("t1hab","宇宙居住地（オニール・シリンダー型）",hb,7,"回転する円筒の内側に、遠心力で重力をつくって数万人が暮らす（もしも）。","地球の近く");
    const sd=new THREE.Object3D();scene.add(sd);const sx=[];for(let i=0;i<40;i++){const s=sphere(.07,new THREE.MeshBasicMaterial({color:"#ff7a7a"}),6);sd.add(s);sx.push([s,R()*6.28,12+R()*14,R()-.5]);}
    anims.push(t=>sx.forEach(([s,a,r,i])=>{const b=a+t*.05;s.position.set(Math.cos(b)*r,Math.sin(b)*r*i*.6,Math.sin(b)*r);}));
    const dn=new THREE.Object3D();dn.position.set(0,6,18);scene.add(dn);obj("t1def","地球防衛・デブリ回収網（もしも）",dn,16,"宇宙ごみを回収し、危険な小惑星を早めに見つけて軌道を変える体制。2022年のDART実験がその第一歩。","高度 さまざま");
  }
  function t1Moon(m){
    const lights=[];for(let i=0;i<220;i++){const la=(R()-.5)*1.2,lo=R()*6.283*.5-1.2;const r=1.745;lights.push(Math.cos(la)*Math.cos(lo)*r,Math.sin(la)*r,-Math.cos(la)*Math.sin(lo)*r);}
    const pl=points(lights,"#ffd27a",.05,1);m.add(pl);
    const md=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,1.74,0),V(0,30,0)]),new THREE.LineBasicMaterial({color:"#7ee0ff",transparent:true,opacity:.5}));m.add(md);
    const cn=new THREE.Object3D();cn.position.set(0,1.9,0);m.add(cn);obj("t1mooncity","月面都市と質量投射機（もしも）",cn,8,"南極の氷を水と燃料に変えて数万人が暮らす。電磁レールで月の資源を宇宙へ打ち出し、建設材料にする。","約384,400km");
  }

  // ---- Type I（もしも）：地球と月のあいだ、太陽系、近くの恒星 ----
  function t1Cis(m){const SUN=V(-1,.1,.4).normalize();
    // 衛星の網（数十万基）
    const cs=[];for(let i=0;i<4000;i++){const u=R()*2-1,a=R()*6.283,r=6.371+.45+R()*.8;cs.push(Math.cos(a)*Math.sqrt(1-u*u)*r,u*r*.9,Math.sin(a)*Math.sqrt(1-u*u)*r);}const cp=points(cs,"#9fe8ff",.06,.75);scene.add(cp);anims.push(t=>cp.rotation.y=t*.08);
    const cn=new THREE.Object3D();cn.position.set(0,7.6,0);scene.add(cn);obj("t1const","地球を包む衛星の網（もしも）",cn,14,"通信・観測・測位の衛星が数十万基。2026年時点でも稼働中の衛星は1万基を超えている。ぶつかったときの破片が次の衝突を呼ぶ連鎖（ケスラー・シンドローム）を防ぐ管理が必須になる。","高度 約500〜1200km");
    // ラグランジュ点L4・L5の宇宙植民地
    if(window.KYEAR>=2250)[[1,"L4"],[-1,"L5"]].forEach(([sg,nm])=>{const g=new THREE.Group();g.position.set(384.4*Math.cos(Math.PI/3),0,sg*384.4*Math.sin(Math.PI/3));
      const c=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,9,24,1,true),smat({color:"#e6ebf2",metalness:.4,roughness:.35,side:THREE.DoubleSide}));c.rotation.z=Math.PI/2;g.add(c);g.add(sprite("#ffe9a8",14,.35));
      for(const k of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(9,.05,3),smat({color:"#9fd8ff",emissive:"#3a7ab0",transparent:true,opacity:.75}));w.position.y=k*3;g.add(w);}
      anims.push(t=>c.rotation.y=t*.5);scene.add(g);if(sg>0)obj("t1l45","L4・L5の宇宙植民地（もしも）",g,60,"地球と月の重力がつり合うラグランジュ点（月の軌道の60°前と後ろ）は、物が自然にとどまる安定した場所。1970年代にオニールが、ここに数万人が住む回転式の植民地を提案した。","地球から約38万km");});
    // 地球〜月の定期便
    const ships=[];for(let i=0;i<5;i++){const sh=sprite(i%2?"#ffd27a":"#7ee0ff",3,1);scene.add(sh);ships.push([sh,i/5,i%2]);}
    const route=(k,back)=>{const a=V(7.5,0,0),b=V(382,0,0),c=V(195,back?-55:55,back?-40:40);const u=1-k;return a.clone().multiplyScalar(u*u).add(c.clone().multiplyScalar(2*u*k)).add(b.clone().multiplyScalar(k*k));};
    anims.push(t=>ships.forEach(([sh,o,bk])=>{const k=(t*.03+o)%1;sh.position.copy(route(bk?1-k:k,bk));}));
    const rn=new THREE.Object3D();rn.position.copy(route(.5,0));scene.add(rn);obj("t1shuttle","地球と月を結ぶ定期便（もしも）",rn,60,"地球の低軌道の燃料補給基地と月を、再使用できる宇宙船が数日で往復する。月の氷から作った燃料を使えば、地球から重い燃料を打ち上げずにすむ。","片道 約3日");
    const dep=sphere(.6,smat({color:"#ffd27a",emissive:"#5a3a00"}),10);dep.position.set(8.2,1,2);scene.add(dep);obj("t1depot","低軌道の燃料補給基地（もしも）",dep,6,"宇宙で燃料を積み直す「ガソリンスタンド」。2020年代から軌道上での燃料移送の実験が始まっている。","高度 約400km");
    // 月周回ステーション
    const gw=new THREE.Group();const gb=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.8,12),smat({color:"#e6ebf2",metalness:.4}));gb.rotation.z=Math.PI/2;gw.add(gb);gw.add(sprite("#7ee0ff",4,.6));scene.add(gw);
    anims.push(t=>{const a=t*.4;gw.position.set(384.4+Math.cos(a)*4.5,Math.sin(a)*7,Math.sin(a)*2);});obj("t1gateway","月周回ステーション（もしも）",gw,12,"月を細長い楕円軌道で回る中継基地。月面と地球、さらに火星への出発点になる（NASAなどのゲートウェイ計画の発展形）。","月の上空 約3000〜7万km");
    // 月の裏側の電波望遠鏡
    const ft=new THREE.Group();const dish=new THREE.Mesh(new THREE.SphereGeometry(.45,24,8,0,Math.PI*2,0,.9),smat({color:"#dfe6ee",metalness:.5,side:THREE.DoubleSide}));dish.rotation.x=Math.PI;ft.add(dish);ft.position.set(-1.78,.3,0);m.add(ft);
    obj("t1farside","月の裏側の電波望遠鏡（もしも）",ft,4,"月の裏側は地球の電波がまったく届かない、太陽系で最も静かな場所。クレーターをそのまま巨大なお椀形のアンテナにする構想（NASAのLCRT）。宇宙の「暗黒時代」の弱い電波を聴く。","月の裏側");
    // L1の日よけ
    const sh=new THREE.Mesh(new THREE.CircleGeometry(30,48),new THREE.MeshBasicMaterial({color:"#c8d8ff",transparent:true,opacity:.35,side:THREE.DoubleSide}));sh.position.copy(SUN.clone().multiplyScalar(1500));sh.lookAt(0,0,0);scene.add(sh);
    const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),sh.position.clone()]),new THREE.LineDashedMaterial({color:"#c8d8ff",dashSize:20,gapSize:20,transparent:true,opacity:.4}));ln.computeLineDistances();scene.add(ln);
    obj("t1shade","L1の日よけ（気候工学・もしも）",sh,300,"太陽と地球の間のラグランジュ点L1に、薄い膜を大量に浮かべて日差しを約2%さえぎり、温暖化を打ち消す構想（2006年、ロジャー・エンジェルが提案）。止めると急に暑くなる危うさもある。","地球から約150万km（太陽の方向）");}
  function t1Inner(PL,ce){
    // 火星の都市
    const mc=[];for(let c=0;c<6;c++){const la0=(R()-.5)*1.2,lo0=c/6*6.283;for(let i=0;i<60;i++){const la=la0+(R()-.5)*.25,lo=lo0+(R()-.5)*.3;mc.push(Math.cos(la)*Math.cos(lo)*2.64,Math.sin(la)*2.64,Math.cos(la)*Math.sin(lo)*2.64);}}const mp=points(mc,"#ffc860",.3,1);PL.mars.children[0].add(mp);
    const mn=new THREE.Object3D();mn.position.set(0,3.2,0);PL.mars.add(mn);obj("t1mars","火星の都市（もしも）",mn,18,"人口100万人を目標とする構想。ドームや地下で暮らし、氷から水と酸素を、大気のCO₂からメタン燃料を作る。地球との行き来に適した時期は約2年2か月ごと。","火星");
    const fb=new THREE.Object3D();fb.position.set(-4.5,.8,0);PL.mars.add(fb);obj("t1phobos","フォボスの宇宙港（もしも）",fb,8,"火星の衛星フォボスは重力が小さく、着陸も出発も楽。火星に降りる前の中継基地の候補。日本のMMX計画がフォボスの砂を持ち帰る予定。","火星の上空 約6000km");
    if(window.KYEAR>=2250){
    // 金星の浮遊都市
    const vc=new THREE.Group();PL.venus.add(vc);for(let i=0;i<6;i++){const a=i/6*6.283;const b=sprite("#ffe9c0",1.6,.9);b.position.set(Math.cos(a)*4.6,.6,Math.sin(a)*4.6);vc.add(b);}anims.push(t=>vc.rotation.y=t*.6);
    const vn=new THREE.Object3D();vn.position.set(0,5,0);PL.venus.add(vn);obj("t1venus","金星の雲の上の浮遊都市（もしも）",vn,18,"地表は460℃でも、高度約50〜55kmの雲の上は気圧が約0.5〜1気圧、気温が約30〜70℃で、太陽系で最も地球に近い環境。呼吸できる空気は金星の大気より軽いので、空気そのものが浮き袋になる（NASAのHAVOC構想）。","金星の上空 約50km");
    }
    // 小惑星帯：ケレスの補給基地とプシケの採掘
    const cn=new THREE.Object3D();cn.position.copy(ce.position).add(V(0,3,0));scene.add(cn);ce.add(sprite("#7ee0ff",8,.6));obj("t1ceres","ケレスの補給基地（もしも）",cn,14,"ケレスは水の氷を多く含むので、水と燃料を作る小惑星帯の「港」の候補。","2.8天文単位");
    const ps=sphere(1,smat({color:"#a8a8b0",metalness:.7,roughness:.35}),10);ps.scale.set(1.3,.9,1);ps.position.set(-250,-2,150);scene.add(ps);
    const mi=[];for(let i=0;i<3;i++){const sh=sprite("#ffd27a",1.6,1);scene.add(sh);mi.push([sh,i]);}anims.push(t=>mi.forEach(([sh,i])=>{const a=t*.8+i*2.1;sh.position.set(-250+Math.cos(a)*5,-2+Math.sin(a*1.3)*2,150+Math.sin(a)*5);}));
    obj("t1psyche","金属の小惑星プシケの採掘（もしも）",ps,14,"鉄やニッケルが主成分とみられる、幅約220kmの金属の小惑星。NASAの探査機サイキが2029年に到着予定。宇宙で使う金属を、地球から打ち上げずに手に入れる。","約2.9天文単位");
    // 地球〜火星の航路（惑星の動きに合わせて毎フレーム更新）
    const N=60,rg=new THREE.BufferGeometry();rg.setAttribute("position",new THREE.BufferAttribute(new Float32Array(N*3),3));const rl=new THREE.Line(rg,new THREE.LineBasicMaterial({color:"#7ee0ff",transparent:true,opacity:.6}));scene.add(rl);
    const ship=sprite("#7ee0ff",3,1);scene.add(ship);const rn=new THREE.Object3D();scene.add(rn);const A=new THREE.Vector3(),B=new THREE.Vector3();
    const pt=(k)=>{const c=A.clone().add(B).multiplyScalar(.5);c.add(c.clone().normalize().multiplyScalar(40));const u=1-k;return A.clone().multiplyScalar(u*u).add(c.multiplyScalar(2*u*k)).add(B.clone().multiplyScalar(k*k));};
    anims.push(t=>{PL.earth.getWorldPosition(A);PL.mars.getWorldPosition(B);const par=rl.parent;if(par){par.worldToLocal(A);par.worldToLocal(B);}const P=rg.attributes.position;for(let i=0;i<N;i++){const q=pt(i/(N-1));P.setXYZ(i,q.x,q.y,q.z);}P.needsUpdate=true;ship.position.copy(pt((t*.06)%1));rn.position.copy(pt(.5));});
    obj("t1route","地球〜火星の定期航路（もしも）",rn,80,"今の化学ロケットで片道約7か月。核融合や原子力のロケットなら数週間〜数か月に縮む。航路は、惑星の位置が合う約2年2か月ごとに開く。","最短 約5600万km");}
  function t1Outer(g,id){
    if(id==="jupiter"){const eb=new THREE.Object3D();g.add(eb);eb.add(sprite("#9fe8ff",3,.9));anims.push(t=>eb.position.set(Math.cos(t*1.9+1)*14,.6,Math.sin(t*1.9+1)*14));obj("t1europa","エウロパの氷の下の探査ロボット（もしも）",eb,10,"厚さ十数kmの氷を溶かしながら掘り進み、その下の海で生命を探す。エウロパの海の水は地球の海の約2倍あるとされる。","木星の衛星");
      if(window.KYEAR>=2250){const cb=new THREE.Object3D();g.add(cb);cb.add(sprite("#ffd27a",3,.9));anims.push(t=>cb.position.set(Math.cos(t*.9+3)*23,.6,Math.sin(t*.9+3)*23));obj("t1callisto","カリストの有人基地（もしも）",cb,10,"木星の強い放射線帯の外側にあるので、人が滞在しやすい。木星系の有人探査の拠点として研究された（NASAのHOPE構想、2003年）。","木星の衛星");}}
    if(id==="saturn"&&window.KYEAR>=2250){const tb=new THREE.Object3D();g.add(tb);tb.add(sprite("#ffb070",3,.9));anims.push(t=>tb.position.set(Math.cos(t*.6)*20,1.2,Math.sin(t*.6)*20));obj("t1titan","タイタンの基地（もしも）",tb,10,"大気は地球の約1.5倍の濃さで、宇宙服なしでも防寒具と酸素マスクで歩けるといわれる。メタンの湖で船を浮かべ、重力が小さいので腕に翼をつければ飛べるという試算もある。","土星の衛星");}}
  function t1OuterEnd(){const dir=V(-.3,.35,.9).normalize(),end=dir.clone().multiplyScalar(2600);const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),end]),new THREE.LineDashedMaterial({color:"#ffd27a",dashSize:30,gapSize:20,transparent:true,opacity:.6}));l.computeLineDistances();scene.add(l);
    const pr=sprite("#ffd27a",14,1);scene.add(pr);anims.push(t=>pr.position.copy(end).multiplyScalar(.2+((t*.02)%1)*.8));const n=new THREE.Object3D();n.position.copy(end).multiplyScalar(.6);scene.add(n);
    obj("t1probe","恒星間探査機（もしも）",n,200,"ボイジャーの約10倍の速さで太陽圏の外へ出て、恒星間空間を本格的に調べる。光速の約20%で飛ぶ超小型機なら、ケンタウルス座α星まで約20年（ブレークスルー・スターショット構想）。","100天文単位〜");}
  function t1Helio(){const dir=V(.8,.15,-.55).normalize();const p=dir.clone().multiplyScalar(5.5);const tl=new THREE.Group();tl.position.copy(p);tl.add(sprite("#ffd27a",.6,1));const ring=new THREE.Mesh(new THREE.TorusGeometry(.35,.02,8,48),new THREE.MeshBasicMaterial({color:"#ffd27a"}));ring.lookAt(0,0,0);tl.add(ring);scene.add(tl);
    const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([dir.clone().multiplyScalar(-30),V(0,0,0),p]),new THREE.LineDashedMaterial({color:"#ffd27a",dashSize:.4,gapSize:.3,transparent:true,opacity:.5}));ln.computeLineDistances();scene.add(ln);
    obj("t1focal","太陽重力レンズ望遠鏡（もしも）",tl,6,"太陽の重力で曲がった遠い星の光は、約550天文単位より先で一点に集まる。そこに望遠鏡を置くと太陽そのものが巨大なレンズになり、近くの系外惑星の表面の模様まで撮れる可能性がある（NASAで研究された構想）。","約550天文単位〜");}
  function radioBubble(){const Y=typeof window.KYEAR==="number"?window.KYEAR:2026;if(Y<1905)return;const ly=Math.min(3000,Y-1900);const r=ly*10;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:T.bubble(),color:"#7ee0ff",transparent:true,opacity:.7,depthWrite:false}));sp.scale.setScalar(r*2.13);scene.add(farther(sp,1500));
    const n=new THREE.Object3D();n.position.set(0,r,0);scene.add(n);obj("radiobubble","人類の電波が届いている範囲",n,r*.9,"20世紀の初めから人類が出してきたラジオ・テレビ・レーダーの電波は、光の速さで広がり、今は約"+Math.round(ly)+"光年先まで届いている。この球の中には数万個の恒星がある。ただし遠くでは電波が弱すぎて、同じ程度の技術ではほとんど検出できない。","半径 約"+Math.round(ly)+"光年");}
  function t1Stars(){const [l,b]=eq2gal(14.66*15,-60.8);const ac=gal(l,b).multiplyScalar(43.7);const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),ac]),new THREE.LineDashedMaterial({color:"#ffd27a",dashSize:1.5,gapSize:1,transparent:true,opacity:.8}));ln.computeLineDistances();scene.add(ln);
    const pr=[];for(let i=0;i<4;i++){const s=sprite("#ffd27a",.8,1);scene.add(s);pr.push([s,i/4]);}anims.push(t=>pr.forEach(([s,o])=>s.position.copy(ac).multiplyScalar((t*.03+o)%1)));
    const n=new THREE.Object3D();n.position.copy(ac).multiplyScalar(.5);scene.add(n);obj("t1starshot","ケンタウルス座α星への探査機の群れ（もしも）",n,30,"地上の巨大なレーザーで、重さ数グラムの探査機を帆ごと押し、光速の約20%まで加速する。約20年で到着し、その4年後に写真が地球に届く（ブレークスルー・スターショット構想）。","約4.4光年");
    const se=new THREE.Object3D();se.position.set(0,-40,0);scene.add(se);obj("t1seti","地球外文明の探索（SETI）",se,60,"電波や光の信号を探し続けている。Type Iの文明なら、近くの数千個の恒星を一つずつ、もっと深く調べられる（もしも）。今のところ確かな信号は見つかっていない。","");}
  // ---- Type II（もしも）の構造物 ----
  const T2=y=>typeof window.KYEAR==="number"&&window.KYEAR>=y;
  function t2Inner(s){const k=Math.max(.05,Math.min(1,(window.KYEAR-2400)/1600));const n=Math.floor(300+2700*k);const pos=[];const D=[];for(let i=0;i<n;i++){const u=R()*2-1,a=R()*6.283,r=24+R()*4;D.push([a,Math.asin(u),r,.05+R()*.08]);pos.push(0,0,0);}
    const g=points(pos,"#f4b942",1.6,.9,true);scene.add(g);anims.push(t=>{const p=g.geometry.attributes.position;D.forEach(([a,b,r,w],i)=>{const q=a+t*w;p.setXYZ(i,Math.cos(b)*Math.cos(q)*r,Math.sin(b)*r,Math.cos(b)*Math.sin(q)*r);});p.needsUpdate=true;});
    const m=new THREE.Object3D();m.position.set(0,26,0);scene.add(m);obj("t2swarm","ダイソン・スウォーム（もしも）",m,70,`太陽のまわりを無数の発電衛星で取り囲み、太陽の光をほぼすべて集める。完成すれば利用できるエネルギーは約3.8×10²⁶W（今の人類の約20兆倍）。この時代の完成度：約${Math.round(k*100)}%。材料には水星を解体して使う案がある（水星の全質量で、地球軌道の球を厚さ約0.5mmの膜で覆える計算）。`,"太陽から約0.2〜0.4天文単位");
    if(T2(2350)){const v=new THREE.Object3D();v.position.set(72*Math.cos(1),3,72*Math.sin(1));scene.add(v);const sh=new THREE.Mesh(new THREE.CircleGeometry(5,24),new THREE.MeshBasicMaterial({color:"#cfe6ff",transparent:true,opacity:.5,side:THREE.DoubleSide}));sh.position.set(60*Math.cos(1),3,60*Math.sin(1));sh.lookAt(0,0,0);scene.add(sh);
      obj("t2venus","金星のテラフォーミング（もしも）",v,30,"太陽と金星の間に巨大な日よけを置いて金星を冷やし、厚い二酸化炭素の大気を固定して、人が住める星に変えていく。何百年もかかる計画。","太陽から0.72天文単位");}}
  const pct=(y0,y1)=>Math.max(0,Math.min(1,(window.KYEAR-y0)/(y1-y0)));
  // 内太陽系：水星の解体、火星のテラフォーミング、小惑星の居住地、送電ビーム、スター・リフティングなど
  function t2Planets(PL,ce,s){const Y=window.KYEAR;
    if(Y>=2500){const k=pct(2500,4000);const mp=PL.mercury.children[0];mp.scale.setScalar(1-.65*k);
      const db=[];for(let i=0;i<500;i++){const a=R()*6.283,r=3.2+R()*2.5;db.push(Math.cos(a)*r,(R()-.5)*.6,Math.sin(a)*r);}const dp=points(db,"#c8b8a0",.25,.85);PL.mercury.add(dp);anims.push(t=>dp.rotation.y=t*.5);
      const st=[];for(let i=0;i<40;i++){const q=sprite("#ffd27a",.5,1);scene.add(q);st.push([q,i/40]);}const A=new THREE.Vector3();
      anims.push(t=>{PL.mercury.getWorldPosition(A);const par=scene;const dir=A.clone().normalize();st.forEach(([q,o])=>{const f=(t*.15+o)%1;q.position.copy(A).addScaledVector(dir,-f*(A.length()-27)).add(V(0,Math.sin(f*3.14)*3,0));});});
      const mn=new THREE.Object3D();mn.position.set(0,3.5,0);PL.mercury.add(mn);obj("t2mercury","水星の解体工場（もしも）",mn,20,`ダイソン・スウォームの材料にするため、水星を少しずつ解体し、電磁レールで材料を太陽の近くへ打ち出す。自分で自分を複製するロボット工場なら、数十年〜数百年で可能という試算もある。この時代の解体の進み具合：約${Math.round(k*100)}%。`,"0.39天文単位");}
    if(Y>=2600){const k=pct(2600,4000);const mg=PL.mars;const at=sphere(2.95,new THREE.MeshBasicMaterial({color:"#7fb8ff",transparent:true,opacity:.08+.22*k,depthWrite:false}),32);mg.add(at);
      const oc=new THREE.Mesh(new THREE.SphereGeometry(2.64,48,24,0,Math.PI*2,0,Math.PI*.42),new THREE.MeshStandardMaterial({color:"#2a5a9a",roughness:.25,metalness:.1,transparent:true,opacity:.12+.5*k}));mg.children[0].add(oc);
      if(k>.3){const gr=new THREE.Mesh(new THREE.SphereGeometry(2.635,48,24,0,Math.PI*2,Math.PI*.42,Math.PI*.25),new THREE.MeshStandardMaterial({color:"#4a8a4a",roughness:.8,transparent:true,opacity:(k-.3)*.8}));mg.children[0].add(gr);}
      [[0,4.5,0],[0,-4.5,0]].forEach(([x,y,z])=>{const mi=new THREE.Mesh(new THREE.CircleGeometry(1.2,24),new THREE.MeshBasicMaterial({color:"#e0f0ff",transparent:true,opacity:.6,side:THREE.DoubleSide}));mi.position.set(x,y,z);mi.lookAt(0,0,0);mg.add(mi);});
      const tn=new THREE.Object3D();tn.position.set(3.4,0,0);mg.add(tn);obj("t2mars","火星のテラフォーミング（もしも）",tn,20,`軌道の鏡で極冠を温めて大気を厚くし、北半球の低地に海を作り、植物を広げる。今の火星の気圧は地球の約0.6%しかなく、地球並みにするには約170倍の大気が必要。完了まで数百〜数千年。この時代の進み具合：約${Math.round(k*100)}%。`,"火星");}
    if(Y>=2500){const en=new THREE.Object3D();en.position.set(0,5,0);PL.earth.add(en);obj("t2earth","自然に戻る地球（もしも）",en,18,"重工業や発電を宇宙へ移し、地球は人が暮らし訪れる「庭」として守る。森と海が回復していく。","1天文単位");}
    if(Y>=2400){const hb=[];for(let i=0;i<7;i++){const a=i/7*6.283+.3,r=245+R()*50;const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,4,16),smat({color:"#c8bfb0",roughness:.8}));c.rotation.z=Math.PI/2;g.add(c);g.add(sprite("#ffd27a",3,.7));g.position.set(Math.cos(a)*r,(R()-.5)*6,Math.sin(a)*r);scene.add(g);anims.push(t=>c.rotation.x=t*.6);hb.push(g);}
      obj("t2astro","小惑星をくりぬいた居住地（もしも）",hb[0],40,"数kmの小惑星の内部をくりぬいて回転させ、遠心力で重力を作る。小惑星帯の資源だけで、地球の陸地の何千倍もの居住空間を作れるという試算がある。","2.2〜3.2天文単位");}
    if(Y>=2600){const N=4,tg=[PL.earth,PL.mars,PL.venus,ce];const lines=tg.map(()=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:"#ffb347",transparent:true,opacity:.55}));scene.add(l);return l;});const W=new THREE.Vector3();
      anims.push(t=>lines.forEach((l,i)=>{const o=tg[i];o.getWorldPosition(W);const d=W.clone().normalize();const P=l.geometry.attributes.position;P.setXYZ(0,d.x*27,d.y*27,d.z*27);P.setXYZ(1,W.x,W.y,W.z);P.needsUpdate=true;}));
      const bn=new THREE.Object3D();bn.position.set(40,6,40);scene.add(bn);obj("t2beam","エネルギーの送電ビーム（もしも）",bn,40,"ダイソン・スウォームが集めた太陽のエネルギーを、レーザーやマイクロ波で惑星の都市や宇宙船、小惑星の工場へ送る。","太陽系の内側");}
    if(Y>=4000){const jets=new THREE.Group();s.add(jets);[1,-1].forEach(sg=>{const c=new THREE.Mesh(new THREE.ConeGeometry(4,40,24,1,true),new THREE.MeshBasicMaterial({color:"#ffb347",transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));c.position.y=sg*32;c.rotation.x=sg>0?Math.PI:0;jets.add(c);});anims.push(t=>jets.children.forEach((c,i)=>c.material.opacity=.25+.15*Math.sin(t*3+i)));
      const ln=new THREE.Object3D();ln.position.set(0,55,0);scene.add(ln);obj("t2lift","スター・リフティング（もしも）",ln,50,"太陽の磁場を操って、表面から水素やヘリウムを宇宙へくみ上げ、資源にする。太陽の質量を減らすと燃え方がゆっくりになり、寿命を延ばすことにもつながる。","太陽の両極");
      const sh=new THREE.Mesh(new THREE.SphereGeometry(42,48,24,0,Math.PI*2,0,Math.PI*.35),new THREE.MeshStandardMaterial({color:"#d8e8ff",metalness:.9,roughness:.15,transparent:true,opacity:.35,side:THREE.DoubleSide}));sh.rotation.z=Math.PI/2;scene.add(sh);
      const shn=new THREE.Object3D();shn.position.set(-44,10,0);scene.add(shn);obj("t2shkadov","シュカドフ推進器（もしも）",shn,50,"太陽の片側を巨大な鏡で覆い、光の圧力の差で太陽系ごと少しずつ動かす（1987年、シュカドフが提案）。何億年もかけて、危険な恒星を避けたり、別の場所へ移ったりできる。","太陽のそば");}}
  // 外太陽系：木星・土星の資源、カイパーベルトの町
  function t2Outer(g,id){const Y=window.KYEAR;
    if(id==="jupiter"&&Y>=2600){const sc=new THREE.Group();g.add(sc);for(let i=0;i<10;i++){const q=sprite("#9fe8ff",1.2,1);const a=i/10*6.283;q.position.set(Math.cos(a)*7.8,(R()-.5)*1.5,Math.sin(a)*7.8);sc.add(q);}anims.push(t=>sc.rotation.y=t*.7);
      obj("t2jupiter","木星の大気の採掘船（もしも）",sc,30,"木星の上層の大気に浮かぶ採掘船が、核融合の燃料になる水素やヘリウム3を集める。木星には地球の約300倍の質量のガスがある。","木星");
      const cl=new THREE.Object3D();g.add(cl);cl.add(sprite("#ffd27a",2.5,.9));anims.push(t=>cl.position.set(Math.cos(t*1.3+2)*18,1,Math.sin(t*1.3+2)*18));obj("t2galilean","木星の衛星の都市群（もしも）",cl,24,"ガニメデやカリストの氷の地下に都市が広がる。木星の強い放射線は氷や水の層でさえぎる。","木星の衛星");}
    if(id==="saturn"&&Y>=2700){const rg=new THREE.Group();g.add(rg);rg.rotation.z=26.7*Math.PI/180;for(let i=0;i<8;i++){const q=sprite("#ffe6a0",1.1,1);rg.add(q);const a=i/8*6.283;anims.push(t=>{const b=a+t*.3;q.position.set(Math.cos(b)*11,.2,Math.sin(b)*11);});}
      obj("t2rings","土星の環の氷の採掘（もしも）",rg,30,"土星の環は大部分が水の氷のかけら。外太陽系の水と燃料の倉庫になる。","土星");}
    if(id==="neptune"&&Y>=2700){const nb=new THREE.Object3D();g.add(nb);nb.add(sprite("#9fe8ff",2,.9));nb.position.set(0,6,0);obj("t2neptune","海王星の燃料基地（もしも）",nb,24,"天王星や海王星の大気から重水素やヘリウム3を集め、太陽系の外へ向かう船に補給する。","海王星");}}
  function t2Kuiper(){const n=[];for(let i=0;i<24;i++){const a=R()*6.283,r=320+R()*160;const q=sprite("#ffd27a",4,.8);q.position.set(Math.cos(a)*r,(R()-.5)*30,Math.sin(a)*r);scene.add(q);n.push(q);}
    obj("t2kuiper","カイパーベルトの氷の町（もしも）",n[0],120,"冥王星のような氷の天体の地下に、核融合の熱で暮らす町が点在する。太陽の光は地球の約1000分の1しか届かない。","30〜50天文単位");}
  function t2Helio(){const sh=sprite("#7ee0ff",6,1);scene.add(sh);const dir=V(.6,.15,-.78).normalize();anims.push(t=>{const k=(t*.02)%1;sh.position.copy(dir).multiplyScalar(80+k*3000);});
    const n=new THREE.Object3D();n.position.copy(dir).multiplyScalar(1500);scene.add(n);obj("t2ship","世代宇宙船（もしも）",n,600,"何世代もの人が船の中で生まれ育ちながら、数百年かけて近くの恒星系へ向かう巨大な宇宙船。人工の生態系をまるごと積み、数千人〜数万人が暮らす。","太陽から遠ざかる");
    if(window.KYEAR>=4000){const oc=[];for(let i=0;i<40;i++){const v=V(R()-.5,R()-.5,R()-.5).normalize().multiplyScalar(30+R()*600);const q=sprite("#cfe9ff",3,.8);q.position.copy(v);scene.add(q);oc.push(q);}
      obj("t2oort","オールトの雲の彗星の町（もしも）",oc[0],300,"数兆個あるとされる彗星の核に住む。氷を溶かして水と燃料にし、核融合で暮らす。太陽系の「いちばん外側の村」で、恒星間への出発点にもなる。","2000〜10万天文単位");}}
  // 近くの恒星：植民地と交易路
  function t2Stars(){const Y=window.KYEAR;const sp=(ra,dec,d)=>{const [l,b]=eq2gal(ra*15,dec);return gal(l,b).multiplyScalar(d*10);};
    const C=[["alphacen","ケンタウルス座α星",14.66,-60.8,4.37,3300,"太陽に最も近い恒星系。2つの太陽が空を回る。"],["barnard","バーナード星",17.96,4.7,5.96,3600,"小さく暗い赤色矮星。周りの小天体を資源にする。"],["epseri","エリダヌス座ε星",3.55,-9.5,10.5,3800,"若い恒星で、小惑星帯やちりの円盤がある。"],["tauceti","くじら座τ星",1.73,-15.9,11.9,3900,"太陽によく似た恒星。惑星の候補がいくつか見つかっている。"],["trappist","TRAPPIST-1",23.1,-5.0,40.7,4000,"7つの地球サイズの惑星を持つ赤色矮星。惑星どうしが近く、互いの空に大きく見える。"]];
    const col=C.filter(c=>Y>=c[5]);let rmax=0;
    col.forEach(([id,nm,ra,dec,d,y0,dsc])=>{const p=sp(ra,dec,d);rmax=Math.max(rmax,d);const c=sprite("#7ee0ff",d>20?6:3,1);c.position.copy(p).add(V(.8,.8,0));scene.add(c);
      const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),p]),new THREE.LineDashedMaterial({color:"#7ee0ff",dashSize:2,gapSize:1.5,transparent:true,opacity:.6}));ln.computeLineDistances();scene.add(ln);
      for(let k=0;k<2;k++){const q=sprite("#ffd27a",.7,1);scene.add(q);anims.push(t=>q.position.copy(p).multiplyScalar(((t*.02+k*.5)%1)));}
      obj("t2c_"+id,nm+"の植民地（もしも）",c,d>20?40:14,`${dsc} 西暦${y0}年ごろに最初の入植（もしも）。光の速さでも片道約${d}年かかるので、地球との会話は往復約${Math.round(d*2)}年。`,`約${d}光年`);});
    if(!col.length){const p=sp(14.66,-60.8,4.37);const c=sprite("#7ee0ff",3,1);c.position.copy(p);scene.add(c);obj("t2c_probe","ケンタウルス座α星へ向かう移民船（もしも）",c,14,"最初の移民船は、光速の数%〜10%で数十年〜百年かけて向かう。","約4.4光年");return;}
    const bub=new THREE.Mesh(new THREE.SphereGeometry(rmax*10+15,32,16),new THREE.MeshBasicMaterial({color:"#7ee0ff",transparent:true,opacity:.05,depthWrite:false,side:THREE.DoubleSide}));scene.add(bub);
    const bn=new THREE.Object3D();bn.position.set(0,-(rmax*10+15),0);scene.add(bn);obj("t2sphere","人類の植民圏（もしも）",bn,rmax*10,`人類が住む恒星系の広がり（この時代は半径約${Math.round(rmax+1.5)}光年）。光より速くは進めないので、文明は何百年もかけて少しずつ広がる。星ごとに言葉や文化が分かれていく。`,`半径 約${Math.round(rmax+1.5)}光年`);
    if(col.length>=3){const a=sp(14.66,-60.8,4.37),b=sp(17.96,4.7,5.96);const tl=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineDashedMaterial({color:"#ffd27a",dashSize:2,gapSize:1.5,transparent:true,opacity:.5}));tl.computeLineDistances();scene.add(tl);
      const rm=new THREE.Object3D();rm.position.copy(a).add(b).multiplyScalar(.5);scene.add(rm);obj("t2ram","恒星間ラムジェット船（もしも）",rm,20,"宇宙空間の薄い水素を大きな磁場ですくい集め、核融合の燃料にしながら加速する船（1960年、バサードが提案）。燃料を積まずに光速に近づける夢の推進法だが、実現できるかは疑問視されている。","恒星系どうしの航路");}}
  // ---- Type III（もしも） ----
  function t3Galaxy(g,sn){const Y=window.KYEAR;const rly=Math.min(60000,Math.max(30,(Y-6000)*.1));const r=rly/1000;
    const b=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.MeshBasicMaterial({color:"#7ee0ff",transparent:true,opacity:.1,depthWrite:false}));b.scale.set(r,Math.min(r,2.5),r);b.position.copy(sn.position);g.add(b);
    const n=Math.floor(Math.min(4000,40+rly*.08));const pos=[],col=[];const c1=C("#7ee0ff"),c2=C("#ff6a4a");for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*r;const p=sn.position.clone().add(V(Math.cos(a)*d,(R()-.5)*Math.min(.8,r),Math.sin(a)*d));if(p.length()>48)continue;pos.push(p.x,p.y,p.z);const cc=R()<Math.min(.8,(Y-6000)/600000+.15)?c2:c1;col.push(cc.r,cc.g,cc.b);}
    const pt=points(pos,null,1.1*(window.__SPZ_GALPS||1),.9,true,col);g.add(pt);const m=new THREE.Object3D();m.position.copy(sn.position).add(V(0,Math.min(r,2.5)+.5,0));g.add(m);
    obj("t3reach","人類の文明が広がった範囲（もしも）",m,Math.max(14,r*1.8),`この時代に人類が広がった範囲は半径約${Math.round(rly).toLocaleString()}光年。水色＝植民した恒星系、赤＝ダイソン構造に囲まれて赤外線で光る恒星。光速の10%前後で広がると考えると、銀河全体（直径約10万光年）に広がるには数十万〜100万年かかる。`,"太陽系を中心に");}
  // ---- Type III（もしも）：銀河をまるごと使う文明 ----
  const T3=()=>typeof window.KYEAR==="number"&&window.KYEAR>=6000;
  const R3=()=>Math.min(60000,Math.max(30,(window.KYEAR-6000)*.1));const reach=ly=>T3()&&R3()>=ly;const YR=()=>window.KYEAR;
  const lp=id=>{const o=objs.find(x=>x.id===id);if(!o)return null;scene.updateMatrixWorld(true);const v=new THREE.Vector3();o.node.getWorldPosition(v);return scene.worldToLocal(v);};
  const mk=(id,nm,pos,view,desc,dist,col="#ff8a5a",sz)=>{const n=new THREE.Object3D();n.position.copy(pos);scene.add(n);if(sz)n.add(sprite(col,sz,.9));obj(id,nm+"（もしも）",n,view,desc,dist);return n;};
  const red="#ff6a4a",cy="#7ee0ff";
  function t3Em(e,m){mk("t3earthpark","人類のふるさと・地球自然遺産",V(0,9,0),20,"銀河に広がった人類にとって、地球は「最初の故郷」。開発をやめて自然に戻し、星々から巡礼者が訪れる場所になる。","—",cy,1.5);
    const a=new THREE.Object3D();a.position.set(0,-2,0);m.add(a);obj("t3archive","月の記録保管庫（もしも）",a,6,"人類のすべての記録（言葉・遺伝情報・芸術）を、月の地下の安定した岩盤に保管する。何十億年も残る「人類の箱舟」。","月の地下");}
  function t3Inner(PL,s){const Y=YR();
    const ds=new THREE.Mesh(new THREE.IcosahedronGeometry(30,3),new THREE.MeshBasicMaterial({color:red,wireframe:true,transparent:true,opacity:.18,depthWrite:false}));scene.add(ds);anims.push(t=>ds.rotation.y=t*.01);
    mk("t3dyson","ダイソン球（完成形）",V(0,32,0),70,"太陽を無数の発電衛星でほぼ完全に取り囲んだ姿。太陽の光の大部分を使うので、遠くから見ると太陽は暗くなり、代わりに廃熱で赤外線を出して光る。Type IIIの文明は、これを銀河の何千億個の恒星で行う。","太陽のまわり");
    if(Y>=50000){[38,46].forEach((r,i)=>{const sh=sphere(r,new THREE.MeshBasicMaterial({color:i?"#ff9a6a":"#ffb08a",transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide}),32);scene.add(sh);});
      mk("t3mbrain","マトリョーシカ・ブレイン",V(46,10,0),80,"太陽を何重もの殻で包み、内側の殻の廃熱を外側の殻が使って計算する、恒星まるごとのコンピュータ。人類の全員の脳を合わせた計算量の何兆倍以上になるという試算もある。","太陽のまわり");
      mk("t3sunlife","寿命を延ばした太陽",V(0,-22,0),60,"太陽からくみ上げた物質で質量を少し減らすと、核融合がゆっくり進み、寿命が何十億年も延びる。","—");
      const mu=new THREE.Object3D();mu.position.set(0,6,0);PL.earth.add(mu);obj("t3museum","太陽系博物館（もしも）",mu,20,"人類が生まれた太陽系そのものを博物館として保存する。宇宙探査の最初の足あと（月面の足跡やボイジャーの航路）も記念物になる。","1天文単位");}
    if(Y>=1e6){const j=new THREE.Mesh(new THREE.ConeGeometry(8,300,24,1,true),new THREE.MeshBasicMaterial({color:"#ffd27a",transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));j.rotation.z=Math.PI/2;j.position.x=-165;scene.add(j);
      mk("t3caplan","恒星エンジン（カプラン推進器）",V(-180,14,0),120,"太陽から吸い上げた物質を核融合で噴射し、太陽そのものを動かすエンジン（2019年、カプランが提案）。100万年で約50光年動かせるという計算で、超新星などの危険から太陽系ごと逃げられる。","太陽のそば");}}
  function t3Helio(){mk("t3port","恒星間の港",V(-8,3,6),12,"オールトの雲に置かれた、太陽系と他の恒星系を結ぶ玄関口。ここで恒星間船が燃料を積み、乗客は冷凍睡眠や意識の転送で旅立つ。","数千天文単位",red,1);
    const cp=[];for(let i=0;i<=128;i++){const q=i/128*6.283;cp.push(V(Math.cos(q)*12,0,Math.sin(q)*12));}const r=new THREE.Line(new THREE.BufferGeometry().setFromPoints(cp),new THREE.LineBasicMaterial({color:red,transparent:true,opacity:.5}));r.rotation.x=1.2;scene.add(r);
    mk("t3guard","太陽系の防衛網",V(12,0,0),20,"近くを通る恒星や、遠くの超新星の衝撃から太陽系を守る見張りの網。危険な彗星の軌道も何万年も先まで計算して管理する。","約1200天文単位");}
  function t3Stars(){const sp=(ra,dec,d)=>{const [l,b]=eq2gal(ra*15,dec);return gal(l,b).multiplyScalar(d*10);};
    const L=[["t3sirius","シリウス系の工業の中心",6.75,-16.7,8.6,"明るいシリウスAの強い光と、相棒の白色矮星シリウスBの資源を使う巨大工場。"],["t3procyon","プロキオンの白色矮星発電所",7.65,5.2,11.5,"相棒の白色矮星プロキオンBの周りを回る発電所。白色矮星は何十億年も安定して光る。"],["t3vega","ベガのちり円盤の資源採掘",18.62,38.8,25,"ベガの周りには実際に、ちりや小天体の円盤が見つかっている。その材料で巨大構造物を作る。"],["t3altair","アルタイルの研究所",19.85,8.9,16.7,"アルタイルは約9時間で1回自転し、赤道がふくらんだ形をしている。極端な恒星を調べる研究所。"],["t3trappist","TRAPPIST-1の7つの惑星の都市圏",23.1,-5.0,40.7,"地球サイズの7つの惑星すべてに都市がある。惑星どうしが近く、隣の惑星へは数日で行ける。"]];
    const ps=L.map(([id,nm,ra,dec,d,ds])=>{const p=sp(ra,dec,d);const rg=new THREE.Mesh(new THREE.TorusGeometry(2.2,.12,8,40),new THREE.MeshBasicMaterial({color:red}));rg.position.copy(p);rg.lookAt(0,0,0);scene.add(rg);mk(id,nm,p.clone().add(V(0,2.5,0)),16,ds+" 恒星はダイソン構造に囲まれ、赤外線で光っている。",`約${d}光年`);return p;});
    const seg=[];ps.forEach((p,i)=>{seg.push(V(0,0,0),p);if(i)seg.push(ps[i-1],p);});const nl=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg),new THREE.LineBasicMaterial({color:red,transparent:true,opacity:.4}));scene.add(nl);
    mk("t3localnet","近くの恒星を結ぶ光の通信網",V(0,-30,0),60,"レーザーで恒星系どうしをつなぐ通信網。光でも隣の恒星まで数年かかるので、会話というより「手紙のやりとり」に近い。","太陽から約40光年以内");}
  function t3Neb(){const P=(l,b,d)=>gal(l,b).multiplyScalar(d);const L=[
     ["t3pleiades","プレアデスの若い恒星の植民地",167,-23,4.44,444,"生まれて約1億年の若く明るい恒星たち。強い光を使う工業植民地に。"],
     ["t3betel","ベテルギウスの超新星観測都市",200,-9,5.48,548,"いつ超新星爆発を起こしてもおかしくない赤色超巨星。安全な距離から、恒星の最期を観測する。"],
     ["t3helix","らせん星雲の白色矮星の展望台",36,-57,6.5,650,"太陽もいつかこうなる（約50億年後）。自分たちの太陽の未来を見せる展望台。"],
     ["t3orion","オリオン大星雲の星の工場",209,-19,13.44,1344,"恒星が生まれる場所。ガスの雲を操り、新しい恒星の誕生を手助けする「星の農場」。"],
     ["t3gaiabh","ブラックホール近くの時間の遅い都市",22,19,15.6,1560,"ブラックホールの近くでは時間がゆっくり進む（一般相対論）。外の世界の数万年を、数年で「早送り」して見られる。"],
     ["t3ring","環状星雲の観光地",63,14,25.7,2570,"死にゆく恒星が吐き出したガスの輪。銀河でもっとも美しい観光地の一つ。"],
     ["t3eagle","わし星雲の恒星誕生の研究所",17,1,57,5700,"「創造の柱」の中で生まれる星を、何万年もかけて観察する。"],
     ["t3crab","かに星雲のパルサー灯台",185,-6,65,6500,"中心のパルサーは1秒に約30回、正確に電波を点滅させる。複数のパルサーの点滅で自分の位置がわかる「銀河のGPS」（2018年にNASAが実験で実証）。"],
     ["t3cygx1","はくちょう座X-1のブラックホール発電所",71,3,72,7200,"ブラックホールに落ちていくガスの円盤（降着円盤）から、膨大なエネルギーを取り出す。"],
     ["t3carina","エータ・カリーナへの備え",287,-1,75,7500,"太陽の約100倍の質量の不安定な星。極超新星爆発に備えて、周りの植民地を避難させる計画。"]];
    L.forEach(([id,nm,l,b,d,ly,ds])=>{if(!reach(ly))return;const p=P(l,b,d);mk(id,nm,p.clone().add(V(0,1.2,0)),8,ds,`約${ly.toLocaleString()}光年`,red,.5);});}
  function t3GalX(){const Y=YR();const SW=lp("sunpos");const gp=(l,b,dly)=>SW.clone().add(gal(l,b).multiplyScalar(dly/1000));
    const ghz=new THREE.Mesh(new THREE.RingGeometry(23,29,96),new THREE.MeshBasicMaterial({color:"#7fe0a0",transparent:true,opacity:.08,side:THREE.DoubleSide,depthWrite:false}));ghz.rotation.x=-Math.PI/2;scene.add(ghz);
    mk("t3ghz","銀河の居住可能領域",V(0,1.5,-26),40,"中心に近すぎると超新星やガンマ線が多く、遠すぎると惑星を作る重い元素が少ない。その間の、生命に向いた帯（ギャラクティック・ハビタブルゾーン）。太陽はこの帯の中にいる。この考え自体は実際の天文学の仮説で、文明の広がり方は「もしも」。","銀河中心から約2.3万〜2.9万光年");
    if(Y>=50000){const P=[];for(let i=0;i<60;i++){const a=R()*6.283,d=Math.sqrt(R())*R3()/1000;P.push(SW.clone().add(V(Math.cos(a)*d,(R()-.5)*.3,Math.sin(a)*d)));}const seg=[];for(let i=1;i<P.length;i++){seg.push(P[i],P[Math.floor(R()*i)]);}scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg),new THREE.LineBasicMaterial({color:cy,transparent:true,opacity:.35})));
      mk("t3net","銀河の通信網",SW.clone().add(V(2,1,2)),20,"恒星系どうしをレーザーで網の目のようにつなぐ。光でも銀河の端から端まで約10万年かかるので、銀河全体で一つの会話をすることはできない。","人類の広がった範囲");
      mk("t3snshield","超新星・ガンマ線バーストからの防衛",SW.clone().add(V(-3,1.5,1)),20,"銀河では100年に1〜2回ほど超新星が起きる。近くの恒星の爆発を何千年も前に予測し、植民地を守ったり避難させたりする。","—");
      mk("t3fermi","フェルミのパラドックスの答え？",SW.clone().add(V(1,2.5,-3)),24,"「宇宙人がいるなら、なぜどこにも見当たらないのか」という問い（1950年、フェルミ）。銀河に広がる途中で、他の文明の痕跡が見つかるのか、誰もいないのかがわかる（もしも）。","—");}
    if(Y>=1e6){const BH=lp("sgra")||V(0,0,0);const ring=new THREE.Mesh(new THREE.TorusGeometry(.6,.03,8,64),new THREE.MeshBasicMaterial({color:"#ffd27a"}));ring.position.copy(BH);ring.rotation.x=Math.PI/2;scene.add(ring);
      mk("t3sgra","いて座A*のペンローズ発電所",BH.clone().add(V(0,1.2,0)),6,"回転するブラックホールの周りに物を投げ入れ、回転のエネルギーを取り出す（ペンローズ過程、1969年）。質量の最大約29%をエネルギーにできる。いて座A*は太陽の約400万倍の重さ。","約2万6000光年");
      mk("t3core","銀河中心の恒星密集都市",V(2,.8,0),12,"銀河の中心部（バルジ）は恒星がぎっしり詰まり、隣の恒星まで光で数週間〜数か月。恒星どうしが近いので、銀河でいちばんにぎやかな都市圏になる。","約2万5000光年");
      [["t3perseus","ペルセウス腕の文化圏",gp(140,0,8000)],["t3sagitt","いて腕の文化圏",gp(20,0,6000)],["t3scutum","たて・ケンタウルス腕の文化圏",gp(330,0,12000)]].forEach(([id,nm,p])=>mk(id,nm,p,30,"光の速さでも端から端まで何万年もかかるので、腕ごとに言葉や文化、体のつくりまで別々に進化していく。銀河の文明は一つの国ではなく、無数の文明の集まりになる。","渦巻きの腕"));
      mk("t3omega","オメガ星団の古い恒星の都市",gp(309,15,17000),14,"約1000万個の古い恒星が集まる、天の川銀河最大の球状星団。重い元素が少ないので、資源は外から運ぶ。","約1万7000光年");
      mk("t3halo","銀河ハローの観測所",V(0,30,0),40,"銀河の円盤の上空、星のまばらなハローに置いた観測所。銀河全体を外から見渡し、暗黒物質の分布を調べる。","銀河の上空 約3万光年");
      mk("t3interf","銀河規模の電波干渉計",gp(90,0,30000),40,"銀河の端と端に置いた望遠鏡を組み合わせると、直径10万光年の巨大な望遠鏡になる。遠い宇宙の惑星の表面まで見える分解能。","銀河の端どうし");
      mk("t3bhgrid","恒星ブラックホールの発電網",gp(240,0,15000),30,"天の川銀河には約1億個の恒星質量ブラックホールがあると推定されている。その一つ一つを発電所にする。","銀河全体");
      mk("t3starmove","恒星の配置換え",gp(200,5,20000),30,"恒星エンジンで恒星を少しずつ動かし、危険な領域から離したり、恒星どうしを近づけて交通を便利にしたりする。何百万年単位の都市計画。","銀河全体");
      const lmc=lp("lmc"),smc=lp("smc");if(lmc){mk("t3lmc","大マゼラン雲への遠征",lmc.clone().add(V(0,8,0)),40,"天の川銀河の隣の小さな銀河。約16万光年を何十万年もかけて渡る、最初の銀河の外への旅。","約16万光年");
        const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([SW,lmc]),new THREE.LineDashedMaterial({color:red,dashSize:3,gapSize:2,transparent:true,opacity:.6}));l.computeLineDistances();scene.add(l);}
      if(smc)mk("t3smc","小マゼラン雲の前哨基地",smc.clone().add(V(0,6,0)),30,"大マゼラン雲の先にある、さらに小さな銀河。","約20万光年");}}
  function t3Local(AP){const Y=YR();
    if(Y>=50000)mk("t3merger","アンドロメダとの衝突への備え",AP.clone().multiplyScalar(.35).add(V(0,25,0)),60,"天の川銀河とアンドロメダ銀河が100億年以内に合体する確率は五分五分（2025年の研究）。合体しても恒星どうしはほとんどぶつからないが、銀河の形は大きく変わる。","数十億年以上先");
    if(Y>=1e6){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),AP]),new THREE.LineDashedMaterial({color:red,dashSize:8,gapSize:6,transparent:true,opacity:.7}));l.computeLineDistances();scene.add(l);
      const sh=sprite("#ffd27a",4,1);scene.add(sh);anims.push(t=>sh.position.copy(AP).multiplyScalar((t*.01)%1));
      mk("t3andro","アンドロメダへの銀河間移民船",AP.clone().multiplyScalar(.5).add(V(0,8,0)),80,"約250万光年の旅。光速の10%でも約2500万年かかる。船の中で何十万世代も暮らすか、意識を情報にして送るか（もしも）。","約250万光年");
      mk("t3relay","矮小銀河の中継基地",V(-60,40,60),60,"二大銀河の周りの小さな銀河に、燃料と資源の補給基地を置く。銀河間の旅の「宿場町」。","—");
      const tr=lp("triangulum");if(tr)mk("t3m33","さんかく座銀河の調査",tr.clone().add(V(0,10,0)),30,"局部銀河群で3番目に大きい銀河。ここに別の文明がいるかどうかを確かめる。","約273万光年");}}
  function t3Lania(){if(YR()<1e6)return;const lg=lp("lg");if(!lg)return;mk("t3type4","Type IVへの道（超銀河団規模）",lg.clone().add(V(0,40,0)),120,"カルダシェフの元の分類はType IIIまで。その先に「超銀河団や宇宙全体のエネルギーを使う文明」を考える人もいる。ただし宇宙の膨張のせいで、遠い銀河団へは永遠にたどり着けない。","—",red,6);
    const vg=lp("virgo");if(vg)mk("t3virgo","おとめ座銀河団の他の文明？",vg.clone().add(V(0,30,0)),100,"約1500個以上の銀河が集まる巨大な銀河団。もし他のType III文明があれば、銀河全体が赤外線で光って見えるはず（もしも）。","約5400万光年");}
  function t3Web(){const us=lp("home");if(!us)return;const r=160;const sp=new THREE.Mesh(new THREE.SphereGeometry(r,48,24),new THREE.MeshBasicMaterial({color:"#ff9a6a",transparent:true,opacity:.06,side:THREE.DoubleSide,depthWrite:false}));sp.position.copy(us);scene.add(sp);
    const n=new THREE.Object3D();n.position.copy(us).add(V(0,r,0));scene.add(n);obj("t3horizon","永遠にたどり着ける宇宙の限界",n,300,"宇宙の膨張が加速しているので、今の時点で約160億光年より遠い銀河には、光の速さで出発しても永遠にたどり着けない（宇宙の事象の地平線）。どんな文明も、この球の外には手が届かない。これは実際の物理。","半径 約160億光年");
    const g=new THREE.Object3D();g.position.copy(us).add(V(r*.7,-20,0));scene.add(g);obj("t3ghat","Type III文明は見つかっていない",g,200,"もし銀河全体をダイソン構造で覆う文明があれば、その銀河は可視光で暗く、赤外線で明るく見えるはず。2015年に約10万個の銀河を調べた研究（G-HAT）では、そうした銀河は見つからなかった。これは実際の観測。","観測された約10万個の銀河");}
  // ---- Type IV（構想）：ワームホール網で銀河どうしを結ぶ超銀河団文明 ----
  const T4=()=>typeof window.KYEAR==="number"&&window.KYEAR>=1e8;
  const WH="#9fe8ff",WP="#c8a0ff";
  function gate4(pos,sz,col=WH){const g=new THREE.Group();g.position.copy(pos);g.rotation.set(R()*3,R()*3,0);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(sz,sz*.08,8,48),new THREE.MeshBasicMaterial({color:col}));g.add(ring);
    const disk=new THREE.Mesh(new THREE.CircleGeometry(sz*.92,40),new THREE.MeshBasicMaterial({color:WP,transparent:true,opacity:.45,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(disk);
    const ph=R()*6;anims.push(t=>{ring.rotation.z=t*.3+ph;disk.material.opacity=.3+.2*Math.sin(t*1.5+ph);});scene.add(g);return g;}
  function link4(a,b,col=WH){const d=a.distanceTo(b);const m=a.clone().add(b).multiplyScalar(.5).add(V(0,d*.22,0));const cu=new THREE.QuadraticBezierCurve3(a,m,b);
    const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(cu.getPoints(48)),new THREE.LineBasicMaterial({color:col,transparent:true,opacity:.45}));scene.add(l);
    const pu=sprite("#e8f8ff",d*.03,1);scene.add(pu);const o=R();anims.push(t=>pu.position.copy(cu.getPoint((t*.12+o)%1)));}
  function put4(list){const G={};list.forEach(([id,nm,pos,sz,desc,dist,col])=>{if(!pos)return;const g=gate4(pos,sz,col);obj(id,nm,g,sz*6,desc,dist||"");G[id]=pos;});return G;}
  const WHN="（ワームホールは一般相対論の方程式の解として存在しうるが、通り抜けられる形を保つには「負のエネルギー」をもつ特殊な物質が必要で、作り方はわかっていない）";
  function t4Em(){const G=put4([
    ["t4earthgate","地球軌道の玄関ゲート",V(0,6,-60),5,"地球から他の銀河へ向かう人と物は、まずここを通る。口の直径は数km。くぐると、数千万〜数億光年先の銀河のゲートから出てくる。"+WHN,"地球から約6万km"],
    ["t4moongate","月のゲート管制局",V(384.4,10,30),3,"何千本ものワームホールの行き先と通行の順番を管理する。月の裏側の静かな環境が、時空のゆがみを精密に測るのに向いている。","月の上空"],
    ["t4portal","都市間ポータル網",V(10,9,8),1.6,"直径数mの小さなワームホールで、地球の都市どうしを「ドア一枚」でつなぐ。乗り物という考え方そのものがなくなる。","地上と低軌道"]]);
    link4(G.t4earthgate,G.t4moongate);link4(G.t4earthgate,G.t4portal);}
  function t4Inner(){const G=put4([
    ["t4solgate","太陽系中央ゲート",V(0,10,-180),14,"太陽系と銀河中央ハブを結ぶ大型ゲート。入口と出口の距離は約2万6000光年でも、通り抜けるのは一瞬。","約1.8天文単位"],
    ["t4casimir","負のエネルギー工場（カシミール効果）",V(70,-18,50),6,"非常に近づけた2枚の金属板の間では、真空のエネルギーがまわりより低くなる（カシミール効果。1948年に予言、1997年に測定）。これを途方もない規模に拡大して、ワームホールを支える「負のエネルギー」を作る。","太陽のそば"],
    ["t4logi","太陽系物流ターミナル",V(130,12,-70),7,"他の銀河から届く資源や製品を、太陽系の各地に振り分ける。","約1.5天文単位"]]);link4(G.t4solgate,G.t4logi);link4(G.t4solgate,G.t4casimir);}
  function t4Outer(){const G=put4([
    ["t4jupgate","木星の重力アンカー・ゲート",V(0,8,72),6,"大質量の木星のそばにゲートを置き、重力で口の位置を安定させる。燃料の水素をゲート越しに他の星系へ送る。","約7天文単位"],
    ["t4chrono","時間順序保護の監視所",V(-160,20,110),8,"ワームホールの口を光速近くで動かすと、タイムマシンになりうる（1988年、ソーンら）。ホーキングは「自然が過去への旅を禁じるはず」と予想した（時間順序保護仮説、1992年）。ここではゲートがタイムマシンにならないよう監視する。","約20天文単位"]]);link4(G.t4jupgate,G.t4chrono);}
  function t4Helio(){put4([["t4oortgate","オールトの雲の外縁ゲート",V(220,30,-110),6,"太陽系の重力がほとんど届かない場所に置いた、大型の資材や宇宙船専用のゲート。","約2万天文単位"]]);}
  function t4Gal(){const SW=lp("sunpos");if(!SW)return;const BH=lp("sgra")||V(0,0,0);const gp=(l,b,dly)=>SW.clone().add(gal(l,b).multiplyScalar(dly/1000));const ar=id=>{const q=lp(id);return q?q.clone().add(V(0,1.2,0)):null;};
    const G=put4([
     ["t4hub","銀河中央ハブ（いて座A*ゲート）",BH.clone().add(V(0,2.5,0)),1.6,"天の川銀河のすべてのワームホールが集まる中心駅。いて座A*（太陽の約400万倍のブラックホール）の回転エネルギーでゲートを動かす。","約2万6000光年"],
     ["t4perseus","ペルセウス腕ゲート",ar("perseus"),.9,"渦巻きの腕ごとに置いた地域ゲート。腕の中の数十億の恒星系へ支線が伸びる。","ペルセウス腕"],
     ["t4sagitt","いて腕ゲート",ar("sagitt"),.9,"太陽系のすぐ内側の腕の中心駅。","いて腕"],
     ["t4scutum","たて・ケンタウルス腕ゲート",ar("scutum"),.9,"銀河の中心をぐるりと回る大きな腕のゲート。","たて・ケンタウルス腕"],
     ["t4norma","じょうぎ腕ゲート",ar("norma"),.9,"銀河中心に近い、恒星が密集した腕のゲート。","じょうぎ腕"],
     ["t4sol","太陽系への支線ゲート",SW.clone().add(V(0,.8,0)),.5,"太陽系中央ゲートにつながる支線。人類の故郷へ帰る巡礼者が多い路線。","太陽系"],
     ["t4omega","オメガ星団ゲート",gp(309,15,17000),.6,"約1000万個の恒星が集まる球状星団。星団の中は恒星どうしが近く、ゲート1本で多くの星系に行ける。","約1万7000光年"],
     ["t4m13","ヘルクレス座球状星団（M13）ゲート",gp(59,41,22000),.6,"1974年、アレシボ電波望遠鏡からメッセージが送られた星団。届くのは約2万5000年後だが、ゲートなら一瞬で行ける。","約2万2000光年"],
     ["t4m4","M4球状星団ゲート",gp(351,16,7200),.5,"地球に最も近い球状星団の一つ。年齢約120億歳の古い星々。","約7200光年"],
     ["t4tuc47","きょしちょう座47ゲート",gp(306,-44,13000),.6,"南天で2番目に明るい球状星団。中心部に数百個のパルサーがあり、時刻の基準局を置く。","約1万3000光年"],
     ["t4m22","M22球状星団ゲート",gp(9.9,-7.6,10600),.5,"銀河中心方向にある明るい球状星団。","約1万600光年"],
     ["t4halo","ハローの重力レンズ観測ゲート",V(0,-32,0),.9,"銀河の下側のハローに置いたゲート。ゲート越しに望遠鏡を何万光年も先へ「瞬間移動」させ、遠くの天体を間近で観測する。","銀河の下 約3万光年"],
     ["t4dock","ゲート保守ドック",V(10,0,10),.7,"ワームホールは放っておくとつぶれてしまう。負のエネルギーを補給し、口の大きさを保つ整備工場。","銀河中心から約1万4000光年"],
     ["t4lab","時空工学研究所",V(-12,1,5),.7,"新しいワームホールを生み出す研究所。量子もつれとワームホールが同じものだという理論（ER=EPR、2013年）も研究の手がかり。","銀河中心から約1万3000光年"],
     ["t4lmc","大マゼラン雲ゲート",(lp("lmc")||V(0,0,0)).clone().add(V(0,4,0)),1.2,"天の川銀河の伴銀河への路線。光で約16万年の距離が一瞬に。","約16万光年"],
     ["t4smc","小マゼラン雲ゲート",(lp("smc")||V(0,0,0)).clone().add(V(0,4,0)),1,"大マゼラン雲のさらに先の小さな銀河への路線。","約20万光年"],
     ["t4sgrdw","いて座矮小楕円銀河ゲート",gp(5.6,-14,70000),.9,"天の川銀河に今まさに飲み込まれつつある小さな銀河（実際に観測されている）。その恒星系を救い出す路線。","約7万光年"],
     ["t4cma","おおいぬ座矮小銀河ゲート",gp(240,-8,25000),.8,"天の川銀河の円盤のすぐそばにあるとされる小さな銀河（存在には議論がある）。","約2万5000光年"],
     ["t4edge","銀河円盤の外縁ゲート",gp(180,0,30000),.9,"銀河の外へ向かう銀河間ゲートの発着場。","銀河中心の反対側"],
     ["t4bhnet","恒星ブラックホール連結網",V(5,-1,-15),.8,"天の川銀河にあるとされる約1億個の恒星質量ブラックホールを、ゲート網でつなぎ、発電所と中継所に使う。","銀河全体"]]);
    ["t4perseus","t4sagitt","t4scutum","t4norma","t4omega","t4m13","t4m4","t4tuc47","t4m22","t4lmc","t4smc","t4sgrdw","t4cma","t4edge","t4halo"].forEach(k=>{if(G[k])link4(G.t4hub,G[k]);});if(G.t4sol&&G.t4sagitt)link4(G.t4sol,G.t4sagitt);}
  function t4Local(AP){const P=(l,b,d)=>gdir(l,b).multiplyScalar(d);const tr=lp("triangulum");const G=put4([
     ["t4mwgate","天の川銀河の銀河間ゲート",V(0,9,0),3,"天の川銀河と他の銀河を結ぶ大型ゲート。光で250万年かかるアンドロメダ銀河にも一瞬で着く。","天の川銀河"],
     ["t4m31gate","アンドロメダ中央ゲート",AP.clone().add(V(0,12,0)),3.5,"約1兆個の恒星をもつアンドロメダ銀河の中心駅。","約250万光年"],
     ["t4m33gate","さんかく座銀河ゲート",tr?tr.clone().add(V(0,6,0)):null,2,"局部銀河群で3番目に大きい銀河への路線。","約273万光年"],
     ["t4m32","M32ゲート",AP.clone().add(V(-6,-4,4)),1.2,"アンドロメダ銀河のすぐそばの小さな楕円銀河。","約250万光年"],
     ["t4ngc6822","バーナード銀河（NGC 6822）ゲート",P(25.3,-18.4,160),1.2,"不規則な形の小さな銀河。星が活発に生まれている。","約160万光年"],
     ["t4ic1613","IC 1613ゲート",P(129.7,-60.6,240),1.2,"静かな不規則銀河。古い星の研究に向いている。","約240万光年"],
     ["t4wlm","WLM銀河ゲート",P(75.9,-73.6,300),1.2,"局部銀河群の端にある孤立した小さな銀河。","約300万光年"],
     ["t4draco","りゅう座矮小銀河ゲート",P(86.4,34.7,26),.9,"ダークマターがとても多い（見えている星の質量の数十倍以上）とされる銀河。ダークマター研究の拠点。","約26万光年"],
     ["t4sculptor","ちょうこくしつ座矮小銀河ゲート",P(287.5,-83.2,29),.9,"天の川銀河を回る小さな楕円体銀河。","約29万光年"],
     ["t4fornax","ろ座矮小銀河ゲート",P(237.1,-65.7,46),.9,"6つの球状星団をもつ小さな銀河。","約46万光年"],
     ["t4council","局部銀河群の評議会",AP.clone().multiplyScalar(.5).add(V(0,-18,0)),2.2,"80以上の銀河の文明の代表が、ゲートを通って集まる。銀河ごとに何百万年も別々に進化した文明どうしの話し合い。","二大銀河の間"],
     ["t4milkomeda","銀河合体の準備（ミルコメダ計画）",AP.clone().multiplyScalar(.5),2.5,"天の川銀河とアンドロメダ銀河は、100億年以内に五分五分の確率で合体する（2025年の研究）。その日に備えて、恒星系の配置や通信網を何億年もかけて組み直す。","二大銀河の間"],
     ["t4trade","銀河間交易ハブ",AP.clone().multiplyScalar(.3).add(V(12,6,0)),2,"銀河ごとに違う資源や技術、文化をやりとりする市場。","二大銀河の間"],
     ["t4dark","ダークマター地図局",V(-40,-30,20),1.6,"見えないダークマターの分布を、ゲートで送り込んだ観測機で立体的に測る。宇宙の物質の約85%はまだ正体不明。","局部銀河群"],
     ["t4lgedge","局部銀河群の外縁ゲート",V(-120,20,-80),2.5,"局部銀河群から、おとめ座銀河団などラニアケアの他の場所へ向かう出口。","局部銀河群の外側"]]);
    ["t4m31gate","t4m33gate","t4ngc6822","t4ic1613","t4wlm","t4draco","t4sculptor","t4fornax","t4lgedge","t4council"].forEach(k=>{if(G[k])link4(G.t4mwgate,G[k]);});if(G.t4m32)link4(G.t4m31gate,G.t4m32);if(G.t4trade)link4(G.t4m31gate,G.t4trade);}
  function t4Lania(){const lg=lp("lg")||V(-60,0,40),vg=lp("virgo")||V(-30,20,10);const rp=(r,a,b)=>V(Math.cos(a)*Math.cos(b)*r,Math.sin(b)*r*.6,Math.sin(a)*Math.cos(b)*r);
    const CL=[["t4centaurus","ケンタウルス座銀河団",170,"数百個の銀河が集まる銀河団。中心に巨大な楕円銀河がある。"],["t4hydra","うみへび座銀河団",160,"約160個の明るい銀河をもつ銀河団。"],["t4norma2","じょうぎ座銀河団",220,"グレート・アトラクターの中心近くにある、とても重い銀河団。天の川の向こう側で見えにくい。"],["t4fornaxcl","ろ座銀河団",62,"南天にある、比較的近くの銀河団。"],["t4eridanus","エリダヌス座銀河群",75,"ろ座銀河団のそばの銀河群。"],["t4cena","ケンタウルス座A・M83銀河群",12,"電波を強く出す楕円銀河ケンタウルス座Aを含む、近くの銀河群。"],["t4m81","M81銀河群",12,"M81とM82（スターバースト銀河）を中心とした近くの銀河群。"],["t4sculptorg","ちょうこくしつ座銀河群",11,"局部銀河群に最も近い銀河群の一つ。"],["t4leo","しし座の三つ子銀河",35,"3つの渦巻銀河が重力で引き合っている。"],["t4m101","M101銀河群",21,"大きな渦巻銀河M101（回転花火銀河）を中心とした銀河群。"],["t4m51","子持ち銀河（M51）銀河群",31,"小さな銀河を伴った美しい渦巻銀河の銀河群。"],["t4uma","おおぐま座銀河団",55,"渦巻銀河が多い、まばらな銀河団。"],["t4antennae","アンテナ銀河（衝突銀河）",45,"2つの銀河が衝突中で、激しく星が生まれている（実際の天体）。"],["t4sombrero","ソンブレロ銀河（M104）",31,"帽子のような形の銀河。中心に太陽の約10億倍のブラックホール。"],["t4pavo","くじゃく座・インディアン座の銀河群",200,"ラニアケア超銀河団を作る大きな集まりの一つ。"]];
    const list=[["t4lania","ラニアケア中央ゲート（グレート・アトラクター）",V(0,14,0),16,"ラニアケア超銀河団（約10万個の銀河、直径約5億光年）のすべてのゲートが集まる中枢。銀河が流れ込んでいく重力の中心に置かれる。","グレート・アトラクター"],
      ["t4lgport","局部銀河群ポート",lg.clone().add(V(0,8,0)),6,"天の川銀河やアンドロメダ銀河からの路線が集まる、私たちの「最寄り駅」。","局部銀河群"],
      ["t4virgo","おとめ座銀河団ゲート",vg.clone().add(V(0,10,0)),9,"約1500個以上の銀河が集まる、近くで最大の銀河団の中心駅。","約5400万光年"],
      ["t4m87","M87ブラックホール発電所",vg.clone().add(V(6,-4,3)),5,"おとめ座銀河団の中心にある巨大楕円銀河M87のブラックホール（太陽の約65億倍。2019年に初めて撮影された）の回転エネルギーを使う。","約5500万光年"]];
    CL.forEach(([id,nm,d,ds],i)=>{const a=i*2.39+.4,b=((i*37)%13-6)*.06;const r=Math.min(240,30+d*.9);list.push([id,nm+"ゲート",rp(r,a,b),5,ds+" ゲートで結ばれ、ラニアケアの文明圏の一部になる（Type IVの想定）。",d>=100?"約"+(d/100).toFixed(1).replace(/\.0$/,"")+"億光年":"約"+(d*100).toLocaleString()+"万光年"]);});
    const S=[["t4council2","超銀河団評議会",rp(60,3.5,.3),7,"ラニアケアの何万もの銀河文明が集まる会議。ここで決めたことが銀河に伝わるのは、ゲート網があるから。"],
      ["t4flow","銀河の流れの観測所",rp(90,1.2,-.4),6,"天の川銀河を含む局部銀河群は、宇宙背景放射に対して秒速約600kmで動いている（実際の観測）。銀河団の流れを精密に測り、ゲートの位置を補正する。"],
      ["t4dark2","ダークエネルギー観測所",rp(150,4.6,.5),6,"宇宙の膨張を加速させているダークエネルギー（宇宙のエネルギーの約70%）の正体を調べる。"],
      ["t4bridge","宇宙の膨張を越える橋",rp(230,5.5,.1),8,"宇宙の膨張で遠い銀河はどんどん離れていくが、ワームホールでつながった2点は膨張に関係なくつながり続けるかもしれない（理論上の推測）。"],
      ["t4logi2","超銀河団物流ハブ",rp(70,.7,.1),6,"銀河団どうしの間で、恒星やガスまで運ぶ物流の拠点。"],
      ["t4library","銀河団図書館",rp(110,2.6,.6),6,"何十億年分の、数万の文明の記録を保存する。"],
      ["t4smbh","超大質量ブラックホール発電網",rp(130,3.0,-.5),6,"銀河の中心にある巨大ブラックホールを次々と発電所にし、ゲート網でエネルギーを分け合う。"],
      ["t4icm","銀河団ガスの採取",rp(180,1.9,.4),6,"銀河団の銀河の間には数千万〜1億度の高温ガスがあり、その質量は銀河の星の合計より多い（実際の観測）。これを資源にする。"],
      ["t4lens","銀河団レンズ望遠鏡",rp(200,.2,-.3),6,"銀河団の巨大な重力で曲がった光を使い、宇宙の果ての銀河を拡大して見る（重力レンズ。実際に使われている観測法）。"],
      ["t4forge","ゲート製造所",rp(100,5.0,-.2),7,"新しいワームホールを作り、宇宙船で数億年かけて口の片方を運ぶ。一度つなげば、その後は一瞬で行き来できる。"],
      ["t4void","局部ボイドの観測基地",lg.clone().add(V(-40,25,-20)),5,"局部銀河群のすぐ隣にある、銀河がほとんどない巨大な空洞（局部ボイド。実際の構造）。何もない宇宙を調べる。"]];
    S.forEach(x=>list.push([...x,""]));const G=put4(list);
    Object.keys(G).forEach(k=>{if(k!=="t4lania")link4(G.t4lania,G[k]);});link4(G.t4lgport,G.t4virgo);}
  function t4Web(){const us=lp("home");if(!us)return;const rp=(r,a,b)=>us.clone().add(V(Math.cos(a)*Math.cos(b)*r,Math.sin(b)*r,Math.sin(a)*Math.cos(b)*r));
    const L=[["t4perpisc","ペルセウス座・うお座超銀河団ゲート",2.5,.4,.2,"ラニアケアの隣にある、銀河が長くつながった超銀河団。"],["t4coma","かみのけ座超銀河団ゲート",3,1.5,.5,"巨大なかみのけ座銀河団を含む超銀河団。ダークマターが最初に指摘された場所（1933年）。"],["t4shapley","シャプレー超銀河団ゲート",6.5,3.6,-.2,"近くの宇宙で最も重い超銀河団。天の川銀河もわずかにこの方向へ引かれている。"],["t4hercules","ヘルクレス座超銀河団ゲート",5,2.2,.4,"北天の大きな超銀河団。"],["t4bootes","うしかい座ボイドの基地",7,1.0,.6,"直径約3億3000万光年の巨大な空洞。銀河がほとんどない宇宙の砂漠。"],["t4sloan","スローン・グレートウォールゲート",10,4.4,.1,"長さ約14億光年の、銀河がつながった巨大な壁。"],["t4sculptw","ちょうこくしつ座の壁ゲート",4,5.5,-.6,"南天に広がる銀河の壁。"],["t4eridvoid","エリダヌス座の超空洞の基地",30,2.9,-.5,"宇宙背景放射の「冷たい点（コールドスポット）」の方向にある大きな空洞の候補。"],["t4hcgw","ヘルクレス座・かんむり座グレートウォール基地",95,.8,.7,"知られている中で最大級の構造の候補（約100億光年の距離、長さ約100億光年）。"]];
    const list=L.map(([id,nm,r,a,b,ds])=>[id,nm,rp(Math.min(r*10,330),a,b),Math.min(r*10,330)>200?14:9,ds+" ゲートでラニアケアと結ばれる（Type IVの想定）。","約"+r+"億光年"]);
    [["t4laniaout","ラニアケアの外縁ゲート",rp(25,4.0,.2),7,"ラニアケア超銀河団から隣の超銀河団へ向かう出口。","約2.5億光年"],["t4atlas","宇宙網の地図局",rp(60,2.0,-.3),8,"銀河の網目（フィラメント）とボイドの地図を作り、ゲート網の路線計画を立てる。",""],["t4horizon","宇宙の地平線の向こうへ（理論上の可能性）",rp(160,.2,.3),12,"約160億光年より遠い銀河には、光の速さでも永遠に届かない（実際の物理）。ただし、地平線の外とすでにつながったワームホールがあれば…という推測。誰も方法を知らない。","約160億光年"],["t4cmb","宇宙背景放射の観測所",rp(120,5.2,.6),9,"ビッグバンから約38万年後の光（宇宙背景放射）を、宇宙のあちこちに置いた観測所から同時に測る。",""],["t4filament","フィラメント高速路",rp(45,3.0,.4),7,"銀河が糸のように連なるフィラメントに沿って、ゲートを数珠つなぎに並べた幹線。",""],["t4voidcity","ボイドの居住地",rp(55,5.9,-.5),7,"銀河のない空洞の中に、人工の恒星と居住地を置く。夜空にほとんど星がない世界。",""],["t4deexp","ダークエネルギーの実験場",rp(90,1.2,-.6),8,"宇宙の加速膨張の原因を調べ、もし操作できれば…という研究（Type IVの想定）。",""],["t4quasar","クエーサー発電所",rp(140,3.4,.7),10,"遠い宇宙の明るい活動銀河核（クエーサー）は、1つで銀河数百個分の明るさ。その中心のブラックホールに落ちるガスからエネルギーを取り出す。","数十億光年"],["t4firstgal","最初の銀河の観測ゲート",rp(250,4.8,-.2),12,"遠くを見ることは過去を見ること。最も遠い銀河の近くまでゲートで行けば、宇宙の若いころの姿を観測できる。","約130億年前の光"],["t4string","宇宙ひもの探査",rp(180,2.5,-.7),10,"宇宙の始まりにできたかもしれない、とても細く重い「宇宙ひも」（仮説）を探す。見つかればワームホール作りの材料になるかもしれない。",""],["t4lyman","銀河間ガスの採取",rp(80,.6,-.1),8,"銀河と銀河の間にも薄いガスが網のように広がっている（遠いクエーサーの光の吸収線「ライマンαの森」で実際に観測されている）。",""]].forEach(x=>list.push(x));
    const G=put4(list);Object.keys(G).forEach(k=>{if(k!=="t4laniaout")link4(G.t4laniaout,G[k],k==="t4horizon"?WP:WH);});}
  function t4Shape(){const rp=(r,a,b)=>V(Math.cos(a)*Math.cos(b)*r,Math.sin(b)*r,Math.sin(a)*Math.cos(b)*r);const G=put4([
    ["t4shapeobs","宇宙の形の測量網",rp(260,.5,.2),30,"宇宙のあちこちのゲートから同時に測り、宇宙全体が平らか、閉じているか、開いているかを確かめる。今の観測では、平らにとても近い。",""],
    ["t4bigbang","ビッグバン直後へのワームホール？",rp(380,2.2,.4),36,"時間をさかのぼる旅は、物理法則が許すかどうかわかっていない。ホーキングは「許されない」と予想した（時間順序保護仮説）。",""],
    ["t4end","宇宙の終わりへの備え",rp(420,3.6,-.3),36,"宇宙が膨張し続けると、何兆年も先には星が燃え尽き、すべてが冷えていく（熱的死）。そのときに備えて、エネルギーを蓄え、ブラックホールを使い続ける計画。",""],
    ["t4baby","赤ちゃん宇宙の工房（Type Vへの道）",rp(330,4.6,.5),34,"新しい宇宙を作れるかもしれない、という理論上の推測（インフレーション理論の研究者が議論）。成功すれば、宇宙の終わりから逃げられるかもしれない。",""],
    ["t4cosmicE","宇宙全体のエネルギー管理",rp(300,5.6,-.5),30,"観測できる宇宙にある約2兆個の銀河のエネルギーを使う段階を、Type Vとする考えもある。",""],
    ["t4multi","マルチバースへの窓",rp(460,1.3,-.6),40,"もし別の宇宙があり、そこへの道が作れたら…という究極の推測。この地図の「マルチバース」の層へつながる。",""]]);
    link4(G.t4shapeobs,G.t4bigbang,WP);link4(G.t4shapeobs,G.t4end);link4(G.t4shapeobs,G.t4baby,WP);link4(G.t4shapeobs,G.t4cosmicE);link4(G.t4baby,G.t4multi,WP);}
  // ---- スケール ----
  const SUB=[
   {id:"leo",name:"地球周回軌道",unit:"1目盛＝1000km",desc:"国際宇宙ステーション、衛星コンステレーション、GPS、静止衛星。人類が日常的に使っている宇宙。",dist:40,min:7.5,max:120,
    build(){sunLight(V(-60,10,30).multiplyScalar(20));
      const E0=keep(new THREE.Group(),6.371,30);scene.add(E0);const e=EARTH0=earthMesh(6.371,V(-60,10,30));E0.add(e);e.rotation.y=2.4;anims.push(t=>e.rotation.y=2.4+t*.02);E0.add(atmoMesh(6.371,V(-60,10,30)));
      const cl=cloudMesh(6.43,V(-60,10,30));E0.add(near(cl,60));anims.push(t=>cl.rotation.y=t*.026);
      const TOP=scene,LO=near(new THREE.Group(),95),HI=near(new THREE.Group(),300);TOP.add(LO,HI);scene=LO;
      obj("earth","地球",E0,20,"半径6371km。さらにズームインすると世界地図に降りられます。","—");
      const karn=new THREE.Object3D();karn.position.set(0,6.471,0);scene.add(karn);obj("karman","カーマン線（高度100km）",karn,3,"ここから上が宇宙とされる境界。大気はここでもまだ薄く残る。","高度100km");
      if(ok(1998)){const io=orbit(6.78,"#f4b942",.8,.9);scene.add(io);const ip=new THREE.Object3D();io.add(ip);const im=iss();im.scale.setScalar(.6);ip.add(im);
      anims.push(t=>{const a=t*.25;ip.position.set(Math.cos(a)*6.78,0,Math.sin(a)*6.78);im.rotation.y=-a;});obj("iss","国際宇宙ステーション（ISS）",ip,1.6,"高度約400km、約90分で地球を1周。2000年から人が絶えず滞在している（模型の大きさは誇張）。","高度約400km");}
      if(ok(2021)){const to=orbit(6.76,"#ff8f8f",.5,.72);scene.add(to);const tp=new THREE.Object3D();to.add(tp);const tm=iss();tm.scale.setScalar(.35);tp.add(tm);anims.push(t=>{const a=t*.25+2;tp.position.set(Math.cos(a)*6.76,0,Math.sin(a)*6.76);});
      obj("tiangong","天宮（中国の宇宙ステーション）",tp,1.4,"2021年から運用。高度約400km。","高度約400km");}
      if(ok(2019)){const sl=[];for(const inc of[.93,1.22,1.69,.5])for(let i=0;i<220;i++){sl.push({a:i/220*6.283+R(),inc,r:6.92+R()*.05,raan:R()*6.28});}
      const sg=new Float32Array(sl.length*3);const stl=points(sg,"#cfe6ff",.06,.9);scene.add(stl);
      anims.push(t=>{const p=stl.geometry.attributes.position;sl.forEach((s,i)=>{const a=s.a+t*.22;const x=Math.cos(a)*s.r,z=Math.sin(a)*s.r;const y=z*Math.sin(s.inc),z2=z*Math.cos(s.inc);
        p.setXYZ(i,x*Math.cos(s.raan)-z2*Math.sin(s.raan),y,x*Math.sin(s.raan)+z2*Math.cos(s.raan));});p.needsUpdate=true;});
      const so=orbit(6.92,"#cfe6ff",.25,.93);scene.add(so);const sp=new THREE.Object3D();so.add(sp);const sm=starlinkSat();sm.scale.setScalar(.9);sp.add(sm);anims.push(t=>{const a=t*.22+1;sp.position.set(Math.cos(a)*6.92,0,Math.sin(a)*6.92);sm.rotation.y=-a;});
      obj("starlinksat","Starlink衛星（1基）",sp,1.6,"平たい本体に大きな太陽電池パネル1枚。重さ約300〜800kg。数千基で地球を覆う（模型の大きさは誇張）。","高度約550km");}
      if(ok(1990)){const ho=orbit(6.91,"#9fc8ff",.3,.5);scene.add(ho);const hp=new THREE.Object3D();ho.add(hp);const hm=hubbleSat();hm.scale.setScalar(.7);hp.add(hm);anims.push(t=>{const a=t*.23+4;hp.position.set(Math.cos(a)*6.91,0,Math.sin(a)*6.91);});
      obj("hubble","ハッブル宇宙望遠鏡",hp,1.4,"1990年打ち上げ。大気の外から宇宙を観測し、宇宙の年齢の決定などに貢献した。","高度約530km");}
      if(ok(2019)){const sln=new THREE.Object3D();sln.position.set(5,5,0);scene.add(sln);obj("starlink","衛星コンステレーション",sln,9,"数千基の小型衛星で地球全体にインターネットを届ける。稼働中の衛星は約1万6,800機（2026年10月）で、その約3分の2がスターリンク。","高度約550km");}
      scene=HI;
      if(ok(1978)){for(let k=0;k<3;k++){const o=orbit(26.56,"#7fe0c0",.45,.96,256,0,k*2.09);o.rotation.y=k*2.09;scene.add(o);for(let j=0;j<4;j++){const s=sphere(.18,new THREE.MeshBasicMaterial({color:"#7fe0c0"}),8);o.add(s);const ph=j*1.57+k;anims.push(t=>{const a=ph+t*.04;s.position.set(Math.cos(a)*26.56,0,Math.sin(a)*26.56);});}}
      const gp=new THREE.Object3D();gp.position.set(26.56,0,0);scene.add(gp);obj("gps","GPS衛星（高度約2万km）",gp,22,"約30基の衛星が電波を送り、地球上のどこでも位置がわかる。","高度約20,200km");}
      if(ok(1963)){const go=orbit(42.16,"#c99cf2",.55);scene.add(go);for(let j=0;j<14;j++){const s=sphere(.22,new THREE.MeshBasicMaterial({color:"#c99cf2"}),8);const a=j/14*6.283;s.position.set(Math.cos(a)*42.16,0,Math.sin(a)*42.16);scene.add(s);}
      const gn=new THREE.Object3D();gn.position.set(0,0,42.16);scene.add(gn);obj("geo","静止軌道（高度35,786km）",gn,30,"地球の自転と同じ速さで回るので、地上からは止まって見える。気象衛星ひまわりや放送衛星の定位置。","高度35,786km");}
      scene=TOP;if(T1())t1Leo(e);
    }},
   {id:"moon",name:"地球と月",center:[0,0,0],unit:"1目盛＝1000km",desc:"月は約38万km先。2026年4月、アルテミスIIの4人が54年ぶりに月の近くまで行き、人類の最遠記録を更新した。",dist:1100,min:6,max:4000,
    build(){sunLight(V(-1,.1,.4).multiplyScalar(2000));
      const e=EARTH0;
      const mo=orbit(384.4,"#8fa6d8",.55);scene.add(mo);const m=keep(planetGPU(1.737,"moon",V(-1,.1,.4).multiplyScalar(2000),96),1.737,14);m.rotation.y=Math.PI;m.position.set(384.4,0,0);scene.add(m);
      const gl=farther(new THREE.Group(),150);scene.add(gl);const gm=new THREE.LineDashedMaterial({color:"#ffd27a",dashSize:7,gapSize:6}),ge=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(384.4,0,0)]),gm);ge.computeLineDistances();gl.add(ge);const gn=new THREE.Object3D();gn.position.set(196,0,0);gl.add(gn);note(gn,"約38万km（地球が30個並ぶ）");
      obj("moon","月",m,8,"直径3474km。1969〜72年に12人が月面を歩いた。次の月面着陸は、2028年のアルテミスIVの予定（2027年のアルテミスIIIは、地球を回る軌道でのドッキング試験）。","約384,400km");if(T1()){t1Moon(m);t1Cis(m);}if(T3())t3Em(e,m);if(T4())t4Em();
      if(ok(2026)){const pts=[V(6.8,0,0),V(120,30,-18),V(300,30,-30),V(390,8,-10),V(392,-4,6),V(380,-12,10),V(300,-30,30),V(120,-30,18),V(6.8,0,0)];
      const cu=new THREE.CatmullRomCurve3(pts);const tl=new THREE.Line(new THREE.BufferGeometry().setFromPoints(cu.getPoints(300)),new THREE.LineBasicMaterial({color:"#f4b942",transparent:true,opacity:.85}));scene.add(tl);
      const ori=sphere(1.2,new THREE.MeshBasicMaterial({color:"#ffd27a"}),12);scene.add(ori);anims.push(t=>ori.position.copy(cu.getPoint((t*.02)%1)));}
      const a11=new THREE.Object3D();const la=.67*Math.PI/180,lo=23.47*Math.PI/180;a11.position.set(Math.cos(la)*Math.cos(lo)*1.75,Math.sin(la)*1.75,-Math.cos(la)*Math.sin(lo)*1.75);m.add(a11);
      obj("apollo11","アポロ11号の着陸地点（静かの海）",a11,4,"1969年7月20日、アームストロングとオルドリンが人類で初めて月面に降り立った。","月面");
      const jw=new THREE.Object3D();jw.position.copy(V(-1,.1,.4).normalize().multiplyScalar(-1500));scene.add(jw);const jm=jwstSat();jm.scale.setScalar(4);jw.add(jm);jw.add(sprite("#ffd27a",14,.4));
      obj("jwst","ジェイムズ・ウェッブ宇宙望遠鏡（L2）",jw,30,"地球から約150万km、太陽と反対側のラグランジュ点L2を回る。赤外線で宇宙の最初の銀河を観測している（模型の大きさは誇張）。","約150万km");
      const far=new THREE.Object3D();far.position.copy(V(392,-4,6));scene.add(far);obj("artemis","アルテミスII（人類の最遠到達）",far,30,"2026年4月、月の裏側を回って地球から40万6771kmに達した。","40万6771km");
    }},
   {id:"inner",name:"内太陽系と黄道十二星座",unit:"1目盛＝1億5000万km（1天文単位）",desc:"太陽と、水星・金星・地球・火星。その外側に小惑星帯。遠くには、太陽が1年かけて通る道（黄道）に沿って十二星座が並ぶ（星座の距離は模式的）。惑星の大きさは誇張しています。",dist:900,min:12,max:3600,
    build(){scene.add(new THREE.PointLight("#fff3dc",2.2,0,0));scene.add(new THREE.AmbientLight("#334466",.25));
      const s=keep(starMesh(14,"#ffb52e",48,.6,96),14,23);scene.add(s);s.add(glowBB("#ffb347",120,1));anims.push(t=>s.rotation.y=t*.03);
      for(let i=0;i<6;i++){const pr=new THREE.Mesh(new THREE.TorusGeometry(3+R()*3,.35,6,24,Math.PI),new THREE.MeshBasicMaterial({color:"#ff7a2a",transparent:true,opacity:.8}));const a=R()*6.28,b=(R()-.5)*2;pr.position.set(Math.cos(a)*Math.cos(b)*13.5,Math.sin(b)*13.5,Math.sin(a)*Math.cos(b)*13.5);pr.lookAt(0,0,0);pr.rotateY(Math.PI/2);s.add(pr);}
      obj("sun","太陽",s,90,"直径139万km、地球の109倍。表面は約6000℃、中心は約1600万℃。核融合で輝き、太陽系の質量の99.8%を占める。プロミネンス（赤い炎のアーチ）が噴き出している。","約1億5000万km（地球から）");if(T2(2500))t2Inner(s);
      const P=[["mercury","水星",39,2,null,T.moon(),"太陽に最も近い。昼は430℃、夜は−180℃。",.24],["venus","金星",72,3.6,null,T.bands("venus",["#e8c98a","#d9b46e","#f0dcae"]),"厚い二酸化炭素の大気で表面は460℃。",.62],["earth","地球",100,3.8,null,T.earth(),"生命が確認されている唯一の星。",1],["mars","火星",152,2.6,null,T.mars(),"探査車が走り回る赤い惑星。将来の有人探査の目標。",1.88]];
      const PL={};P.forEach(([id,nm,a,r,col,tex,d,per],i)=>{scene.add(orbit(a,"#8fa0e0",.6));const p=keep(id==="earth"?planet(r,tex):planetGPU(r,id,V(0,0,0),64),r,[5,7.5,8,6.5][i],[150,190,230,300][i]);const g=new THREE.Group();g.add(p);const ph=[.15,2.75,.62,3.75][i];anims.push(t=>{const q=ph+t*.08/per;g.position.set(Math.cos(q)*a,0,Math.sin(q)*a);p.rotation.y=t*.3;});scene.add(g);PL[id]=g;obj(id,nm,g,r*9,d,(a/100).toFixed(2)+"天文単位");});
      const moon=planetGPU(.9,"moon",V(0,0,0),32);PL.earth.add(moon);anims.push(t=>moon.position.set(Math.cos(t*.8)*7,0,Math.sin(t*.8)*7));
      [[.35,4.5,1.6],[.25,6.5,.9]].forEach(([r,d,sp],i)=>{const m=sphere(r,smat({color:"#8a7a6a"}),8);PL.mars.add(m);anims.push(t=>m.position.set(Math.cos(t*sp+i)*d,0,Math.sin(t*sp+i)*d));});
      const om=new THREE.Object3D();om.position.set(0,1.2,2.3);PL.mars.add(om);obj("olympus","オリンポス山（火星）",om,10,"太陽系最大の火山。高さ約2万1900m、エベレストの約2.5倍。","火星");
      const ce=sphere(1.2,smat({color:"#8f8a84"}),12);ce.position.set(277,3,-40);scene.add(ce);obj("ceres","ケレス（準惑星）",ce,14,"小惑星帯で最大の天体。ドーンが探査した。","2.8天文単位");
      const ZR=window.__SPZ_ZR||1500, Z=[
       ["aries","おひつじ座",40,[[0,0],[3,1],[5,1.6],[6.5,1.2]],[[0,1],[1,2],[2,3]],"金の毛の羊。春分点は昔ここにあった。占いの期間は3/21〜4/19ごろ。"],
       ["taurus","おうし座",68,[[0,0],[-2,1.5],[-4,3],[2,1.5],[4,3],[-7,6],[6,6.5]],[[0,1],[1,2],[0,3],[3,4],[2,5],[4,6]],"赤い1等星アルデバランとすばる（プレアデス星団）。4/20〜5/20ごろ。"],
       ["gemini","ふたご座",102,[[0,0],[2,0],[0,-3],[2,-3],[-.5,-6],[2.5,-6]],[[0,2],[2,4],[1,3],[3,5],[0,1]],"兄弟星カストルとポルックス。5/21〜6/21ごろ。"],
       ["cancer","かに座",128,[[0,0],[-2,2],[2,2],[0,-3]],[[0,1],[0,2],[0,3]],"中心にプレセペ星団。6/22〜7/22ごろ。"],
       ["leo","しし座",150,[[0,0],[-1,2],[0,4],[2,4.5],[0,-1.5],[5,1],[6,-1.5]],[[0,1],[1,2],[2,3],[0,4],[4,6],[6,5],[5,1]],"1等星レグルス。頭部は「?」を裏返した形。7/23〜8/22ごろ。"],
       ["virgo","おとめ座",190,[[0,0],[-3,2],[-6,3],[2,3],[4,5],[1,-3]],[[0,1],[1,2],[0,3],[3,4],[0,5]],"1等星スピカ。全天で2番目に大きい星座。8/23〜9/22ごろ。"],
       ["libra","てんびん座",225,[[0,0],[3,1],[2,-3],[-1,-2.5]],[[0,1],[1,2],[2,3],[3,0]],"黄道で唯一の道具の星座。9/23〜10/23ごろ。"],
       ["scorpius","さそり座",245,[[0,0],[-1,2],[-2,4],[1,-2],[2,-4],[3,-6],[5,-7],[6,-5.5]],[[1,0],[2,1],[0,3],[3,4],[4,5],[5,6],[6,7]],"赤い1等星アンタレス（さそりの心臓）。10/24〜11/22ごろ。"],
       ["sagittarius","いて座",275,[[0,0],[2,0],[2,2.5],[0,2.5],[-1.5,1.2],[1,4],[3.5,1.2]],[[0,1],[1,2],[2,3],[3,0],[0,4],[3,5],[2,5],[1,6],[2,6]],"「南斗六星」とティーポットの形。この方向に銀河の中心がある。11/23〜12/21ごろ。"],
       ["capricornus","やぎ座",305,[[0,0],[4,1],[6,-1],[3,-3]],[[0,1],[1,2],[2,3],[3,0]],"上半身がヤギ、下半身が魚の怪物。12/22〜1/19ごろ。"],
       ["aquarius","みずがめ座",335,[[0,0],[2,1],[4,0],[5,-2],[3,-4],[6,-5]],[[0,1],[1,2],[2,3],[3,4],[3,5]],"水がめから水を注ぐ姿。1/20〜2/18ごろ。"],
       ["pisces","うお座",8,[[0,0],[-3,2],[-6,3],[-7,5],[3,3],[4,6],[3.5,7.5]],[[0,1],[1,2],[2,3],[0,4],[4,5],[5,6]],"リボンで結ばれた2匹の魚。現在の春分点はここにある。2/19〜3/20ごろ。"]];
      const S0=scene,ZG=new THREE.Group();S0.add(ZG);anims.push(()=>{ZG.visible=(cam.dist>1100&&cam.dist<9000)||!!(focus&&focus.zod);});scene=ZG;const zn=objs.length;const ec=orbit(ZR,"#f4b942",.18);scene.add(ec);Z.forEach(([id,nm,lon,st,ln,info])=>constellation(id,nm,lon,st,ln,ZR,info+"（星の並びは簡略化した模式図。占いの期間と、実際に太陽がその星座の方向にある期間は約1か月ずれている）"));
      const ophn=new THREE.Object3D();ophn.position.set(Math.cos(262*Math.PI/180)*ZR,ZR*.14,Math.sin(262*Math.PI/180)*ZR);scene.add(ophn);obj("ophiuchus","へびつかい座（13番目）",ophn,ZR*.35,"実際には太陽はへびつかい座も通る（11月末〜12月中旬）。占いの十二星座には含まれない。","黄経 約262°");for(let i=zn;i<objs.length;i++)objs[i].zod=1;scene=S0;
      const ab=[];for(let i=0;i<5000;i++){const a=R()*6.283,r=220+R()*100;ab.push(Math.cos(a)*r,(R()-.5)*8,Math.sin(a)*r);}const belt=points(ab,"#e0c79a",2.4,.85);scene.add(belt);anims.push(t=>belt.rotation.y=t*.02);
      const bn=new THREE.Object3D();bn.position.set(0,0,270);scene.add(bn);obj("belt","小惑星帯",bn,160,"火星と木星の間に数百万個の小天体。","2.2〜3.2天文単位");if(T1())t1Inner(PL,ce);if(T2(2400))t2Planets(PL,ce,s);if(T3())t3Inner(PL,s);if(T4())t4Inner();
    }},
   {id:"outer",name:"外太陽系",unit:"1目盛＝15億km（10天文単位）",desc:"木星・土星・天王星・海王星、冥王星とカイパーベルト。ボイジャー1号・2号は太陽系の外へ向かっている。",dist:1500,min:15,max:5000,
    build(){scene.add(new THREE.PointLight("#fff3dc",2.6,0,0));scene.add(new THREE.AmbientLight("#334466",.35));
      const s=starMesh(6,"#ffb52e",48,.5,64);scene.add(s);s.add(glowBB("#ffb347",70,1));obj("sun","太陽",s,60,"ここから見ると、明るい星の一つに見え始める。","—");
      const P=[["jupiter","木星",52,7,T.bands("jupiter",["#d8b48a","#c08a5a","#efe0c8","#a8724a","#e6caa2"]),"太陽系最大の惑星。地球の11倍の直径。大赤斑は地球より大きな嵐。",11.9],
        ["saturn","土星",95,6,T.bands("saturn",["#e8d6a8","#d4bd8a","#f2e6c4"]),"美しい環を持つ。環の多くは氷のかけら。",29.5],
        ["uranus","天王星",192,4,T.bands("uranus",["#9fe0e6","#8cd2dc"]),"横倒しで自転する氷の惑星。",84],["neptune","海王星",301,4,T.bands("neptune",["#3f6fe0","#5a86ee"]),"太陽系で最も強い風が吹く。",165]];
      P.forEach(([id,nm,a,r,tex,d,per],i)=>{scene.add(orbit(a,"#8fa0e0",.55));const p=planetGPU(r,id,V(0,0,0),72);const g=new THREE.Group();keep(p,r,[17,13,10,10][i],[1300,1500,2400,2600][i]);g.add(p);
        if(id==="saturn"||id==="uranus"){const tilt=new THREE.Group();g.add(tilt);g.remove(p);tilt.add(p);tilt.rotation.z=id==="saturn"?26.7*Math.PI/180:97.8*Math.PI/180;const rg=ringsFX(r,id==="uranus"?1:0,V(0,0,0));p.add(rg);anims.push(()=>g.getWorldPosition(rg.material.uniforms.uC.value));}
        if(id==="jupiter"){[["イオ",11,2.4],["エウロパ",14,1.9],["ガニメデ",18,1.3],["カリスト",23,.9]].forEach(([mn,d2,sp],k)=>{const m=planetGPU(.7,["io","europa","ganymede","callisto"][k],V(0,0,0),24);g.add(m);anims.push(t=>m.position.set(Math.cos(t*sp+k)*d2,0,Math.sin(t*sp+k)*d2));});
          const rs=new THREE.Object3D();rs.position.set(4,-2.6,5.2);p.add(rs);obj("grs","大赤斑（木星）",rs,22,"地球がすっぽり入る大きさの巨大な嵐。300年以上前から観測されている。","木星");
          const gm=new THREE.Object3D();g.add(gm);anims.push(t=>gm.position.set(Math.cos(t*1.3+2)*18,0,Math.sin(t*1.3+2)*18));obj("europa","木星の衛星（イオ・エウロパなど）",gm,30,"ガリレオが1610年に発見した4つの大きな衛星。エウロパの氷の下には海があり、生命の可能性が探られている。","木星");}
        if(id==="saturn"){const ti=planetGPU(.9,"titan",V(0,0,0),24);g.add(ti);anims.push(t=>ti.position.set(Math.cos(t*.6)*20,0,Math.sin(t*.6)*20));obj("titan","タイタン（土星の衛星）",ti,12,"厚い大気とメタンの湖を持つ。2028年にドローン探査機ドラゴンフライが打ち上げ予定。","土星");}
        if(T1())t1Outer(g,id);if(T2(2600))t2Outer(g,id);const ph=[-2.32,-.93,-1.95,-1.32][i];anims.push(t=>{const q=ph+t*.14/per;g.position.set(Math.cos(q)*a,0,Math.sin(q)*a);p.rotation.y=t*.4;});scene.add(g);obj(id,nm,g,r*8,d,(a/10).toFixed(1)+"天文単位");});
      // ハレー彗星（早回し）
      const ha=(350+5.9)/2,he=(350-5.9)/(350+5.9);const hor=orbit(ha,"#9fe0ff",.3,.3,512,he,Math.PI);hor.rotation.y=1.0;scene.add(hor);
      const hc=new THREE.Group();hor.add(hc);const nuc=sphere(1.2,smat({color:"#bfc8d6"}),10);hc.add(nuc);hc.add(sprite("#cfe9ff",8,.9));
      const tail=new THREE.Group();for(let k=0;k<14;k++){const s=sprite(k%2?"#9fd8ff":"#e8f6ff",10+k*3,.25);s.position.x=k*5;tail.add(s);}hc.add(tail);
      anims.push(t=>{let M=(t*.05)%6.283;let E=M;for(let k=0;k<6;k++)E=M+he*Math.sin(E);const nu=2*Math.atan2(Math.sqrt(1+he)*Math.sin(E/2),Math.sqrt(1-he)*Math.cos(E/2));
        const r=ha*(1-he*he)/(1+he*Math.cos(nu));hc.position.set(Math.cos(nu+Math.PI)*r,0,Math.sin(nu+Math.PI)*r);const w=new THREE.Vector3();hc.getWorldPosition(w);
        const k2=Math.max(0,1-r/120);tail.visible=k2>.05;tail.scale.setScalar(.3+k2*1.6);const dir=w.clone().normalize();const q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),dir);const pq=new THREE.Quaternion();hor.getWorldQuaternion(pq);tail.quaternion.copy(pq.invert().multiply(q));});
      obj("halley","ハレー彗星",hc,40,"約76年周期で太陽に近づく彗星。前回は1986年、次は2061年。太陽に近づくと、太陽と反対側に尾が伸びる（ここでは動きを早回し）。","0.6〜35天文単位");
      const pl=orbit(395,"#8a8ab8",.4,.3,256,.25);scene.add(pl);const pp=keep(planetGPU(1.6,"pluto",V(0,0,0),32,Math.PI),1.6,5,2600);pl.add(pp);pp.position.set(296,0,0);obj("pluto","冥王星",pp,25,"2006年に準惑星に分類された。2015年にニューホライズンズが接近観測。","約39天文単位");
      const kb=[];for(let i=0;i<6000;i++){const a=R()*6.283,r=300+R()*200;kb.push(Math.cos(a)*r,(R()-.5)*40,Math.sin(a)*r);}scene.add(farther(points(kb,"#8fa0c8",2.2,.5),170));
      if(T2(2700))t2Kuiper();const kbn=new THREE.Object3D();kbn.position.set(-420,0,0);scene.add(kbn);obj("kuiper","カイパーベルト",kbn,250,"海王星の外側に広がる氷の小天体の帯。","30〜50天文単位");
      const vo=(id,nm,dir,dist,d)=>{const end=dir.clone().normalize().multiplyScalar(dist);const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(52,0,0),end]),new THREE.LineBasicMaterial({color:"#7fb2ff",transparent:true,opacity:.7}));scene.add(farther(l,260));
        const m=sphere(4,new THREE.MeshBasicMaterial({color:"#7fb2ff"}),10);m.position.copy(end);scene.add(m);m.add(sprite("#7fb2ff",30,.6));obj(id,nm,m,120,d,(dist/10).toFixed(0)+"天文単位");};
      vo("voyager1","ボイジャー1号",V(.4,.6,.7),1690,"1977年打ち上げ。人工物で最も遠くにある。2026年11月18日に、地球から1光日（光で1日かかる距離）に達した。");
      vo("voyager2","ボイジャー2号",V(.5,-.55,-.65),1420,"天王星と海王星を訪れた唯一の探査機。");if(T2(2250))t1OuterEnd();if(T4())t4Outer();
    }},
   {id:"helio",name:"太陽圏とオールトの雲",unit:"1目盛＝1万5000億km（100天文単位）",desc:"太陽風が届く範囲（太陽圏）の外は恒星間空間。その外側を、彗星のふるさとオールトの雲が数万天文単位にわたって包む（存在は推定）。",dist:2400,min:3,max:5000,
    build(){scene.add(new THREE.AmbientLight("#ffffff",.6));const s=sprite("#ffd27a",6,1);scene.add(s);obj("sun","太陽",s,8,"","—");if(T2(2700))t2Helio();if(T2(2250))t1Helio();if(T3())t3Helio();if(T4())t4Helio();
      const hm=new THREE.MeshBasicMaterial({color:"#5aa0ff",transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false});const h=sphere(1.2,hm,48);h.scale.set(1,1,2.6);h.position.z=1.6;scene.add(farther(h,900));
      const ts=sphere(.9,new THREE.MeshBasicMaterial({color:"#7fd3ff",transparent:true,opacity:.1,wireframe:true}),24);ts.scale.set(1,1,1.8);ts.position.z=.7;scene.add(farther(ts,900));
      const hp=new THREE.Object3D();hp.position.set(0,0,-1.2);scene.add(hp);obj("heliopause","太陽圏の境界（ヘリオポーズ）",hp,5,"太陽風と恒星間の物質がぶつかる境界。ボイジャー1号は2012年、2号は2018年に越えた。","約120天文単位");
      [["voyager1","ボイジャー1号",V(.35,.55,-.76),1.69],["voyager2","ボイジャー2号",V(.45,-.55,-.7),1.42]].forEach(([id,nm,d,r])=>{const m=sprite("#9fc8ff",.35,1);m.position.copy(d.normalize().multiplyScalar(r));scene.add(m);
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),m.position]),new THREE.LineBasicMaterial({color:"#7fb2ff",transparent:true,opacity:.6})));obj(id,nm,m,3,"恒星間空間を飛び続けている。","");});
      const oc=[];for(let i=0;i<16000;i++){const u=R()*2-1,a=R()*6.283,r=20+Math.pow(R(),.6)*980;const q=Math.sqrt(1-u*u);oc.push(Math.cos(a)*q*r,u*r*(r<200?.35:1),Math.sin(a)*q*r);}
      const occ=points(oc,"#b8c8f4",7,.8);scene.add(farther(occ,30000));anims.push(t=>occ.rotation.y=t*.005);
      const on=new THREE.Object3D();on.position.set(600,0,0);scene.add(on);obj("oort","オールトの雲",on,1500,"太陽から2000〜10万天文単位に広がる、氷の天体の巨大な殻と考えられている。長周期彗星のふるさと。","約2000〜10万天文単位");
      const ly=orbit(632,"#f4b942",.4,0,256);scene.add(ly);const lyn=new THREE.Object3D();lyn.position.set(0,0,632);scene.add(lyn);obj("lightyear","1光年（約6.3万天文単位）",lyn,400,"光が1年かけて進む距離。約9.5兆km。","約9.5兆km");
    }},
   {id:"stars",name:"太陽の近くの恒星",unit:"1目盛＝1光年",desc:"太陽から約40光年以内の恒星。最も近いのはプロキシマ・ケンタウリ（4.24光年）。光の速さでも4年以上かかる。",dist:320,min:2,max:1200,
    build(){scene.add(new THREE.AmbientLight("#fff",1));
      const S=[["sun","太陽",0,0,0,"#ffe08a",1.2,"ここが私たちの恒星。"],["alphacen","ケンタウルス座α星A・B",14.66,-60.8,4.37,"#ffe9a8",1.2,"太陽に似た2つの恒星の連星。"],["proxima","プロキシマ・ケンタウリ",14.5,-62.7,4.24,"#ff7a5a",.6,"最も近い恒星。地球に似た大きさの惑星が見つかっている。"],
        ["barnard","バーナード星",17.96,4.7,5.96,"#ff7a5a",.6,"空を最も速く動いて見える恒星。"],["wolf359","ウルフ359",10.94,7.0,7.9,"#ff6a4a",.5,"小さく暗い赤色矮星。"],["lalande","ラランド21185",11.05,35.9,8.3,"#ff8a5a",.6,"北の空の赤色矮星。"],
        ["sirius","シリウス",6.75,-16.7,8.6,"#bfe0ff",1.6,"夜空で最も明るい恒星。白色矮星の伴星を持つ。"],["luyten","くじら座UV星",1.65,-17.9,8.7,"#ff6a4a",.5,"突然明るくなる閃光星の代表。"],["ross154","ロス154",18.83,-23.8,9.7,"#ff7a5a",.5,""],
        ["epseri","エリダヌス座ε星",3.55,-9.5,10.5,"#ffcf8a",1,"若い恒星で、ちりの円盤を持つ。"],["procyon","プロキオン",7.65,5.2,11.5,"#fff4d8",1.3,"冬の大三角の一つ。"],["tauceti","くじら座τ星",1.73,-15.9,11.9,"#ffe7a0",1,"太陽に似た恒星。SFの舞台にもよく登場する。"],
        ["altair","アルタイル（彦星）",19.85,8.9,16.7,"#f2f6ff",1.3,"夏の大三角の一つ。七夕の彦星。"],["vega","ベガ（織姫星）",18.62,38.8,25,"#cfe0ff",1.5,"夏の大三角の一つ。七夕の織姫星。約1万2000年後には北極星になる。"],
        ["trappist","TRAPPIST-1",23.1,-5.0,40.7,"#ff6a4a",.6,"地球サイズの惑星が7つ見つかった赤色矮星。そのうち3つは液体の水が存在しうる位置にある。"]];
      if(T2(2700))t2Stars();
      S.forEach(([id,nm,ra,dec,d,col,sz,ds])=>{const [gl0,gb0]=eq2gal(ra*15,dec);const p=gal(gl0,gb0).multiplyScalar(d*10);
        const c=star(sz*.5,col,9);c.position.copy(p);scene.add(c);keep(c,sz*.5,id==="sun"?9:3.4+sz*3,id==="sun"?0:4000);
        if(d>0){scene.add(near(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(p.x,0,p.z),p]),new THREE.LineBasicMaterial({color:"#7f90c8",transparent:true,opacity:.45})),4000));}
        obj(id,nm,c,14,ds,d?d+"光年":"—");});
      radioBubble();if(T1())t1Stars();if(T3())t3Stars();[50,100,200,400].forEach(r=>{scene.add(near(orbit(r,"#8fa0e0",.5),4000));const n=near(new THREE.Object3D(),4000);n.position.set(-r*.72,0,r*.69);scene.add(n);note(n,r/10+"光年");});
    }},
   {id:"nebula",iso:1,name:"星雲と近くの天体（〜1万光年）",unit:"1目盛＝100光年",desc:"太陽の周り数千光年。星が生まれる星雲、星が死んだあとの星雲、星団、恒星質量ブラックホールがある。方向はおおよそ（銀河座標）、大きさは誇張しています。",dist:180,min:2,max:420,
    build(){scene.add(new THREE.AmbientLight("#fff",1));const bg=[];for(let i=0;i<9000;i++){const r=Math.sqrt(R())*110,a=R()*6.283;bg.push(Math.cos(a)*r,(R()-.5)*6*(1-r/130),Math.sin(a)*r);}scene.add(points(bg,"#cfd8ff",.35,.55));
      const sun=sprite("#ffe08a",3,1);scene.add(sun);obj("sun","太陽",sun,10,"ここが私たち。","—");if(T3())t3Neb();
      const N=[
       ["orion","オリオン大星雲（M42）",209,-19,13.44,"cloud",["#ff6fa8","#7fd0ff","#ffd27a"],5,"肉眼でも見える星の誕生の現場。オリオン座の三つ星の下。"],
       ["horsehead","馬頭星雲",207,-17,13.75,"cloud",["#ff4a6a","#3a1a20"],4,"赤く光るガスの前に、馬の頭の形をした暗い雲が浮かぶ。"],
       ["pleiades","プレアデス星団（すばる）",167,-23,4.44,"cloud",["#9fc8ff","#cfe6ff"],3,"肉眼で6〜7個見える若い星の集まり。青い光は周りのちりの反射。"],
       ["betelgeuse","ベテルギウス",200,-9,5.48,"star",["#ff7a4a"],3,"オリオン座の赤い超巨星。いつ超新星爆発してもおかしくない（天文学的な時間で）。"],
       ["polaris","北極星（ポラリス）",123,27,4.33,"star",["#fff2c8"],2.5,"地球の自転軸の延長上にあり、ほとんど動かない。"],
       ["helix","らせん星雲",36,-57,6.5,"ring",["#7fd0ff","#ff7a5a","#ffd27a"],4,"太陽のような星が死ぬときに放ったガス。「神の目」とも呼ばれる。"],
       ["ring","環状星雲（M57）",63,14,25.7,"ring",["#9fe0a0","#ff8a5a","#7fb2ff"],3,"こと座のドーナツ形の惑星状星雲。"],
       ["catseye","キャッツアイ星雲",96,30,33,"ring",["#7fe0d0","#ff6fa8"],3,"複雑な殻が重なる惑星状星雲。"],
       ["crab","かに星雲（M1）",185,-6,65,"burst",["#ff8a5a","#7fb2ff","#ffd27a"],6,"1054年に日本や中国で記録された超新星の残骸。中心に高速で回る中性子星（パルサー）がある。"],
       ["eagle","わし星雲・創造の柱",17,1,57,"pillars",["#ffd27a","#7fd0a0","#ff8a5a"],8,"ハッブルが撮った「創造の柱」。ガスの柱の中で星が生まれている。"],
       ["carina","カリーナ星雲",287,-1,85,"cloud",["#ff7a8a","#ffd27a","#7fb2ff"],9,"巨大な星形成領域。超巨星エータ・カリーナがある。"]];
      const NEBC={orion:[2.2,"#ff4f7a","#7fe8d8","#ffffff"],horsehead:[2.4,"#ff3a4a","#8fb8ff"],pleiades:[2.2,"#5f8fff","#cfe0ff"],helix:[2,"#ff4a3a","#6fd8ff","#ffc070"],ring:[2,"#ff5a4a","#6fc8ff"],catseye:[2,"#ff5a6a","#7fffd0","#ff6a5a"],crab:[2,"#ff6a3a","#8fb0ff","#ffd27a"],eagle:[2.2,"#ffb070","#2f8f9a","#d8c070"],carina:[2.2,"#ff5a4a","#ffb070","#7fd0ff"]};
      N.forEach(([id,nm,l,b,d,kind,cols,sz,info])=>{sz*=window.__SPZ_NEBK||1;const p=gal(l,b).multiplyScalar(d);let o;
        if(kind==="star"){o=star(sz*(id==="betelgeuse"?.12:.06),id==="betelgeuse"?"M":"F",id==="betelgeuse"?7:10,id==="betelgeuse"?.6:0);}else{const F=NEBC[id];o=new THREE.Group();const VS2=sz*F[0]*1.15;const vol=nebVol(id,VS2,F[1],F[2],F[3]);const bb=nebFX(id,sz*F[0],F[1],F[2],F[3]);o.add(vol,bb);{const wp=new THREE.Vector3();anims.push(()=>{o.getWorldPosition(wp);const sc=o.getWorldScale(new THREE.Vector3()).x;const near=camera.position.distanceTo(wp)<VS2*sc*2.2;vol.visible=near;bb.visible=!near;});}
          if(id==="pleiades")[[.05,.02,0],[-.42,-.05,.1],[.38,.18,-.1],[.24,.34,.05],[.12,-.26,-.08],[.42,-.06,.12],[-.5,.02,-.05]].forEach(([x,y,z],k)=>{const st=star(VS2*(k?.012:.016),"B",9);st.position.set(x*VS2/2,y*VS2/2,z*VS2/2);o.add(st);});
          if(id==="orion")for(let k=0;k<4;k++){const st=star(VS2*.006,"O",10);st.position.set((-.05+(k%2)*.03)*VS2/2,(.02+(k>>1)*.03)*VS2/2,-.15*VS2/2);o.add(st);}
          if(id==="helix"||id==="ring"||id==="catseye"){const st=star(VS2*.006,"#cfe0ff",10);o.add(st);}if(id==="crab"){const st=star(VS2*.006,"#cfe0ff",14);o.add(st);}const pts=[];for(let k=0;k<160;k++){const a=R()*6.283,u=R()*2-1,rr=sz*.7*Math.cbrt(R());pts.push(Math.cos(a)*Math.sqrt(1-u*u)*rr,u*rr,Math.sin(a)*Math.sqrt(1-u*u)*rr);}o.add(points(pts.slice(0,240),"#e8f0ff",.035*sz,.85));}
        o.position.copy(p);scene.add(o);keep(o,kind==="star"?sz*(id==="betelgeuse"?.12:.06):sz*.7,kind==="star"?5:15,9e5);obj(id,nm,o,sz*3,info,(d*100).toLocaleString()+"光年");});
      [["gaiabh1","ブラックホール Gaia BH1",22,19,15.6,"知られている中で地球に最も近いブラックホール。太陽の約10倍の質量。"],["cygx1","はくちょう座X-1（ブラックホール）",71,3,72,"1971年に確認された、最初のブラックホール候補。青い超巨星からガスを吸い込んでいる。"]].forEach(([id,nm,l,b,d,info])=>{
        const bh=blackHole(.4);bh.position.copy(gal(l,b).multiplyScalar(d));scene.add(bh);obj(id,nm,bh,4,info+"（模型は誇張）",(d*100).toLocaleString()+"光年");});
      [10,30,60,100].forEach(r=>scene.add(orbit(r,"#2a3558",.6)));
    }},
   {id:"galaxy",name:"天の川銀河",unit:"1目盛＝1000光年",desc:"約1000億〜4000億個の恒星が直径約10万光年の円盤に集まる。太陽は中心から約2万6000光年、オリオン腕にある。",dist:150,min:4,max:500,
    build(){scene.add(new THREE.AmbientLight("#fff",1));const MW={type:"barred",size:110,arms:4,minor:1,pitch:.24,bulge:.11,dust:.9,c1:"#ffe0b0",c2:"#c8d6ff",c3:"#ff6a9a",seed:4};
      const SA=(Math.PI/2+.5*Math.PI/2)+Math.log((26/55)/.1)/MW.pitch,SUNP=V(Math.cos(SA)*26,0,-Math.sin(SA)*26),PHI=Math.atan2(-SUNP.z,-SUNP.x),YA=V(0,1,0),gl=(l,b)=>gal(l,b).applyAxisAngle(YA,-PHI),SUNW=SUNP.clone().applyAxisAngle(YA,PHI);
      const g=keep(new THREE.Group(),55,30);g.rotation.y=PHI;scene.add(g);g.add(galFX(MW));g.add(galStars({...MW,n:70000,ps:.32*(window.__SPZ_GALPS||1)}));
      const core=glowBB("#ffd9a0",22,0);scene.add(core);
      const armAt=(k,rn)=>{const th=k*Math.PI/2+Math.log(rn/.1)/MW.pitch;return V(Math.cos(th)*rn*55,0,-Math.sin(th)*rn*55);};
      [["perseus","ペルセウス腕",0,.62,"太陽系の外側を通る大きな腕。"],["scutum","たて・ケンタウルス腕",2,.55,"銀河の中心をはさんで反対側を回る、もう1本の大きな腕。"],["sagitt","いて腕",1,.5,"太陽系の内側にある細い腕。"],["norma","じょうぎ腕",3,.4,"中心の棒の先から伸びる腕。"]].forEach(([id,nm,k,rn,d])=>{const n=new THREE.Object3D();n.position.copy(armAt(k,rn));g.add(n);obj(id,nm,n,40,d,"渦巻きの腕");});
      const bh=blackHole(.35);scene.add(bh);obj("sgra","ブラックホール いて座A*（銀河の中心）",bh,5,"太陽の約400万倍の質量の超大質量ブラックホール。2022年に撮影された。周りを回る星の動きから存在が確かめられ、2020年ノーベル物理学賞（模型は誇張）。","約2万6000光年");
      const oc=[];const oc0=gl(309,15).multiplyScalar(17);for(let i=0;i<1500;i++){const r=Math.pow(R(),2)*.8,a=R()*6.28,u=R()*2-1;oc.push(oc0.x+Math.cos(a)*Math.sqrt(1-u*u)*r,oc0.y+u*r,oc0.z+Math.sin(a)*Math.sqrt(1-u*u)*r);}
      const sa=(Math.PI/2+.5*Math.PI/2)+Math.log((26/55)/.1)/MW.pitch;const sunP=V(Math.cos(sa)*26,0,-Math.sin(sa)*26);const ocg=points(oc,"#ffe9c4",.25,.9);ocg.position.copy(sunP);g.add(ocg);const ocn=new THREE.Object3D();ocn.position.copy(oc0).add(sunP);g.add(ocn);
      obj("omegacen","オメガ星団（球状星団）",ocn,6,"約1000万個の星が集まる、天の川銀河で最大の球状星団。","約1万7000光年");
      const sn=new THREE.Object3D();g.add(sn);sn.position.copy(sunP);const sm=sprite("#f4b942",3,1);sn.add(sm);obj("sunpos","太陽系の位置",sn,12,"オリオン腕の中。銀河を約2億3000万年かけて1周する。","中心から約2万6000光年");if(typeof window.KYEAR==="number"&&window.KYEAR>=6000){t3Galaxy(g,sn);}
      const mw=new THREE.Object3D();mw.position.set(0,30,0);scene.add(mw);obj("mw","天の川銀河",mw,150,"夜空の天の川は、この円盤を内側から見た姿。","直径約10万光年");
      [["lmc","大マゼラン雲",SUNW.clone().add(gal(280.5,-32.9).multiplyScalar(160)),6],["smc","小マゼラン雲",SUNW.clone().add(gal(302.8,-44.3).multiplyScalar(200)),4]].forEach(([id,nm,p,s])=>{const pts=[];for(let i=0;i<2500;i++)pts.push(p.x+(R()-.5)*s*2,p.y+(R()-.5)*s,p.z+(R()-.5)*s*2);scene.add(points(pts,"#cfe0ff",.6,.8));const n=new THREE.Object3D();n.position.copy(p);scene.add(n);obj(id,nm,n,40,"天の川銀河を回る小さな伴銀河。南半球で肉眼で見える。",id==="lmc"?"約16万光年":"約20万光年");});if(T3())t3GalX();if(T4())t4Gal();
    }},
   {id:"local",name:"局部銀河群",unit:"1目盛＝1万光年",desc:"天の川銀河とアンドロメダ銀河を中心とする、80以上の銀河の集まり。二つの銀河が100億年以内に合体する確率は五分五分（2025年の研究）。",dist:520,min:6,max:1200,
    build(){scene.add(new THREE.AmbientLight("#fff",1));const SPEC2={mw:{type:"barred",arms:4,minor:1,pitch:.24,bulge:.11,c1:"#ffe0b0",c2:"#c8d6ff",seed:4},an:{type:"spiral",arms:2,pitch:.22,bulge:.13,ring:.62,c1:"#ffe2b8",c2:"#c8d4ff",c3:"#ff7aa0"},tr:{type:"flocculent",arms:2,pitch:.35,bulge:.06,c1:"#ffe8d0",c2:"#bcd0ff"}};
      const gal=(cx,tilt,r,n,col,rot)=>{const sp=r===5?SPEC2.mw:r===11?SPEC2.an:SPEC2.tr;const g=new THREE.Group();g.add(galFX({...sp,size:r*2,gain:1.7,ring:0}));g.add(galStars({...sp,size:r*2,n:Math.round(n*.5),ps:r*.012}));g.position.copy(cx);g.rotation.set(tilt,0,rot);scene.add(g);return g;};
      const mw=gal(V(0,0,0),.2,5,8000,"#dfe8ff",0);obj("mw","天の川銀河",mw,30,"私たちの銀河。","—");
      const AP=gdir(121.2,-21.6).multiplyScalar(250);const an=gal(AP,1.1,11,16000,"#ffe7cf",.5);keep(an,11,40);obj("andromeda","アンドロメダ銀河",an,60,"約1兆個の恒星。肉眼で見える最も遠い天体の一つ。秒速約110kmで近づいている。","約250万光年");if(typeof window.KYEAR==="number"&&window.KYEAR>=1000000){const pr=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),AP]),new THREE.LineDashedMaterial({color:"#7ee0ff",dashSize:6,gapSize:4}));pr.computeLineDistances();scene.add(pr);const pd=sprite("#7ee0ff",6,1);scene.add(pd);anims.push(t=>pd.position.copy(AP.multiplyScalar((t*.01)%1)));const pm=new THREE.Object3D();pm.position.copy(AP).multiplyScalar(.5);scene.add(pm);obj("t3andro","アンドロメダへの探査（もしも）",pm,120,"Type III文明が隣の銀河へ送る探査機。約250万光年の旅で、光速に近くても数百万年かかる。","約250万光年");}
      const tr=gal(gdir(133.6,-31.3).multiplyScalar(273),.6,3,4000,"#cfe2ff",1);keep(tr,3,16);obj("triangulum","さんかく座銀河",tr,24,"局部銀河群で3番目に大きい渦巻銀河。","約273万光年");
      const dw=[];for(let i=0;i<70;i++){const c=R()<.5?V(0,0,0):AP;const a=R()*6.28,u=R()*2-1,r=10+R()*60;dw.push(c.x+Math.cos(a)*r*Math.sqrt(1-u*u),c.y+u*r,c.z+Math.sin(a)*r*Math.sqrt(1-u*u));}scene.add(points(dw,"#c9d6ff",2.4,.8));
      const n=new THREE.Object3D();n.position.set(-80,60,80);scene.add(n);obj("dwarfs","矮小銀河たち",n,200,"数十個の小さな銀河が二大銀河の周りを回る。","");if(T3())t3Local(AP);if(T4())t4Local(AP);
    }},
   {id:"lania",name:"ラニアケア超銀河団",unit:"1目盛＝100万光年",desc:"約10万個の銀河が、重力に引かれて「グレート・アトラクター」の方向へ流れていく、直径約5億光年の構造。2014年に名付けられた（ハワイ語で「広大な天」）。",dist:780,min:10,max:1800,
    build(){const ga=V(0,0,0);const pos=[],col=[];const cA=C("#ffd9a8"),cB=C("#a8c8ff");
      const fil=[];for(let i=0;i<28;i++){const a=R()*6.283,u=R()*2-1,r=180+R()*90;fil.push(V(Math.cos(a)*r*Math.sqrt(1-u*u),u*r*.6,Math.sin(a)*r*Math.sqrt(1-u*u)));}
      fil.forEach(st=>{const mid=st.clone().multiplyScalar(.5).add(V((R()-.5)*80,(R()-.5)*50,(R()-.5)*80));const cu=new THREE.QuadraticBezierCurve3(st,mid,ga);for(let k=0;k<1400;k++){const p=cu.getPoint(R());const j=8+p.length()*.05;pos.push(p.x+(R()-.5)*j,p.y+(R()-.5)*j,p.z+(R()-.5)*j);const cc=R()<.5?cA:cB;col.push(cc.r,cc.g,cc.b);}
        const fl=new THREE.Line(new THREE.BufferGeometry().setFromPoints(cu.getPoints(40)),new THREE.LineBasicMaterial({color:"#ffd27a",transparent:true,opacity:.5}));scene.add(fl);});
      for(let i=0;i<5000;i++){const r=Math.pow(R(),2)*40;const a=R()*6.283,u=R()*2-1;pos.push(Math.cos(a)*r*Math.sqrt(1-u*u),u*r,Math.sin(a)*r*Math.sqrt(1-u*u));col.push(1,.85,.65);}
      const g=points(pos,null,2.6,.85,true,col);scene.add(g);anims.push(t=>g.rotation.y=t*.005);
      const gac=sprite("#ffd27a",60,.7);scene.add(gac);obj("ga","グレート・アトラクター",gac,120,"ラニアケアの重力の中心。天の川の向こう側に隠れて見えにくい。","約2億5000万光年");
      const mw=fil[3].clone().multiplyScalar(.85);const mws=sprite("#f4b942",12,1);mws.position.copy(mw);g.add(mws);obj("lg","局部銀河群（私たちはここ）",mws,60,"天の川銀河は超銀河団の端の方にある。","—");
      const vg=mw.clone().lerp(ga,.22);const vs=sprite("#ffffff",26,.9);vs.position.copy(vg);g.add(vs);obj("virgo","おとめ座銀河団",vs,70,"1000個以上の銀河が集まる、近くで最大の銀河団。","約5400万光年");
      const ext=(id,nm,off,kind,info,dist)=>{const p=mw.clone().add(off);let o;if(kind==="bh"){o=new THREE.Group();o.add(galFX({type:"elliptical",size:40,bb:1,c1:"#ffe2b8"}));const b=blackHole(.35);o.add(b);}else if(kind==="cluster"){const pts=[];for(let i=0;i<800;i++){const r=Math.pow(R(),1.5)*14;const a=R()*6.28,u=R()*2-1;pts.push(Math.cos(a)*Math.sqrt(1-u*u)*r,u*r,Math.sin(a)*Math.sqrt(1-u*u)*r);}o=points(pts,"#ffe0c0",2.4,.9);}else{o=new THREE.Group();const ty=id==="sombrero"?"sombrero":id==="cena"?"elliptical":"spiral";const gx=galFX({type:ty,size:22,arms:2,pitch:.28,bulge:ty==="sombrero"?.3:.1,c1:"#ffe2b8",c2:"#c0d0ff",bb:ty==="elliptical"});if(ty!=="elliptical")gx.rotation.x=id==="sombrero"?.08:-1.2;o.add(gx);if(ty==="sombrero")o.add(glowBB("#ffe0b0",12,0));}
        o.position.copy(p);g.add(o);obj(id,nm,o,kind==="bh"?14:kind==="cluster"?90:40,info,dist);};
      ext("m87","M87とブラックホールM87*",mw.clone().lerp(ga,.22).sub(mw).add(V(4,2,0)),"bh","おとめ座銀河団の中心の巨大楕円銀河。2019年に人類が初めて撮影したブラックホールM87*（太陽の約65億倍）がある。","約5500万光年");
      ext("m51","子持ち銀河（M51）",V(-14,18,6),"#cfe0ff","渦巻銀河が小さな銀河を連れている姿。","約2300万光年");
      ext("sombrero","ソンブレロ銀河（M104）",V(10,-8,-28),"#ffe8c8","つばの広い帽子のような形の銀河。","約3100万光年");
      ext("cena","ケンタウルス座A",V(-8,-6,-10),"#ffcf9a","強い電波を出す銀河。中心に巨大ブラックホール。","約1200万光年");
      ext("coma","かみのけ座銀河団",mw.clone().multiplyScalar(-1.1).add(V(0,120,0)).sub(mw),"cluster","1000個以上の銀河の集まり。ここでダークマターの存在が初めて指摘された（1933年）。","約3億2000万光年");
      const lb=sphere(270,new THREE.MeshBasicMaterial({color:"#f4b942",transparent:true,opacity:.04,side:THREE.BackSide,depthWrite:false}),32);scene.add(lb);const ln=new THREE.Object3D();ln.position.set(0,260,0);scene.add(ln);obj("laniakea","ラニアケア超銀河団",ln,780,"約10万個の銀河を含む。","直径約5億光年");if(T3())t3Lania();if(T4())t4Lania();
    }},
   {id:"web",name:"宇宙の大規模構造",unit:"1目盛＝1億光年",desc:"銀河は泡のような網目（宇宙の大規模構造）に沿って並び、その間には銀河のほとんどない空洞（ボイド）が広がる。観測できる宇宙の半径は約465億光年。",dist:1100,min:10,max:2400,
    build(){const nodes=[];while(nodes.length<420){const p=V((R()-.5)*900,(R()-.5)*900,(R()-.5)*900);if(p.length()<450&&nodes.every(q=>q.distanceTo(p)>40))nodes.push(p);}
      const pos=[],col=[];const c1=C("#ffcf9a"),c2=C("#9ac2ff"),c3=C("#e0d2ff");
      nodes.forEach((a,i)=>{const near=nodes.map((b,j)=>[b.distanceTo(a),j]).filter(x=>x[1]!==i).sort((x,y)=>x[0]-y[0]).slice(0,3);
        near.forEach(([d,j])=>{if(j<i)return;const b=nodes[j];const n=Math.round(d*2.2);for(let k=0;k<n;k++){const t=R();const p=a.clone().lerp(b,t);const w=3+Math.sin(t*Math.PI)*6;pos.push(p.x+(R()-.5)*w,p.y+(R()-.5)*w,p.z+(R()-.5)*w);const cc=[c1,c2,c3][k%3];col.push(cc.r,cc.g,cc.b);}});
        for(let k=0;k<70;k++){const r=Math.pow(R(),2)*14;pos.push(a.x+(R()-.5)*r,a.y+(R()-.5)*r,a.z+(R()-.5)*r);col.push(1,.9,.75);}});
      const g=points(pos,null,2.2,.75,true,col);scene.add(g);anims.push(t=>g.rotation.y=t*.004);
      const cmb=sphere(465,new THREE.MeshBasicMaterial({map:T.cmb(),side:THREE.BackSide,transparent:true,opacity:.22,depthWrite:false}),64);scene.add(farther(cmb,30000));
      const ed=new THREE.Object3D();ed.position.set(0,0,465);scene.add(ed);obj("edge","観測可能な宇宙の果て（宇宙背景放射）",ed,700,"138億年前、宇宙が透明になった瞬間の光。宇宙の膨張により、今その場所は約465億光年先にある。","約465億光年");
      const us=sprite("#f4b942",14,1);scene.add(us);obj("home","ラニアケア（私たちはここ）",us,90,"この網目の中の、ほんの一点。","—");
      const vd=new THREE.Object3D();vd.position.set(120,60,-80);scene.add(vd);obj("void","ボイド（空洞）",vd,200,"直径数億光年にわたって銀河がほとんどない領域。","");
      const fn=new THREE.Object3D();fn.position.copy(nodes[5]);scene.add(fn);obj("filament","フィラメントと銀河団",fn,160,"銀河が糸のように連なり、交点に巨大な銀河団ができる。","");t3Web();if(T4())t4Web();
      const mk=(id,nm,pos,col,size,info,dist)=>{const s=sprite(col,size,.9);s.position.copy(pos);scene.add(s);obj(id,nm,s,size*6,info,dist);return s;};
      mk("shapley","シャプレー超銀河団",V(6.5,0,0),"#ffd27a",8,"近くの宇宙で最も重い銀河の集まり。","約6億5000万光年");
      const bv=sphere(1.4,new THREE.MeshBasicMaterial({color:"#000",transparent:true,opacity:.6}),16);bv.position.set(-5,4,3);scene.add(bv);obj("bootes","うしかい座ボイド",bv,14,"直径約3億光年、銀河がほとんどない巨大な空洞。","約7億光年");
      const sgw=[];for(let i=0;i<500;i++)sgw.push(-4+R()*14,-12+(R()-.5)*1.5,-6+(R()-.5)*1.5);scene.add(points(sgw,"#ffcfa0",1.2,.9));const sgn=new THREE.Object3D();sgn.position.set(3,-12,-6);scene.add(sgn);
      obj("sloan","スローン・グレートウォール",sgn,40,"長さ約14億光年の銀河の壁。","約10億光年");
      mk("herc","ヘルクレス座・かんむり座グレートウォール",V(70,60,-40),"#ffd8a8",30,"長さ約100億光年ともいわれる、知られている中で最大級の構造（存在をめぐって議論がある）。","約100億光年");
      const q=new THREE.Group();q.add(sprite("#cfe6ff",22,1));q.add(blackHole(1.2));q.position.set(-130,90,80);scene.add(q);obj("ton618","クエーサー TON 618",q,30,"太陽の約400億倍ともいわれる、知られている中で最大級のブラックホールが輝くクエーサー。","光が届くまで約108億年");
      mk("jades","最も遠い銀河（JADES-GS-z14-0）",V(250,-180,-160),"#ff8a8a",16,"ウェッブ望遠鏡が見つけた、ビッグバンから約3億年後の銀河。","光が届くまで約135億年");
    }},
   {id:"shape",name:"宇宙の形（説）",unit:"観測できる宇宙のさらに外側（想像図）",desc:"観測できる宇宙（直径約930億光年）の外側がどうなっているかは分からない。宇宙全体の形には複数の説がある。下のボタンで説を切り替えると、3Dの宇宙の形が変わります。",dist:1400,min:200,max:3000,
    build(){const TAU2=Math.PI*2,sh=window.UNI_SHAPE||"flat";const gp=(n,f,col,size=2.4)=>{const p=[],c=[];const cc=C(col);for(let i=0;i<n;i++){p.push(...f(i));const k=.6+R()*.4;c.push(cc.r*k,cc.g*k,cc.b*k);}const o=points(p,null,size,.85,true,c);scene.add(o);return o;};
      const line=(pts,col)=>{const c=new THREE.CurvePath();for(let i=1;i<pts.length;i++)if(pts[i].distanceTo(pts[i-1])>.01)c.add(new THREE.LineCurve3(pts[i-1],pts[i]));const l=new THREE.Mesh(new THREE.TubeGeometry(c,Math.min(400,pts.length*4),6,8),new THREE.MeshBasicMaterial({color:col}));scene.add(l);return l;};
      // 面と、その上のます目
      const surf=(f,nu,nv,K=4)=>{const g=new THREE.PlaneGeometry(1,1,nu*K,nv*K),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=f(p.getX(i)+.5,p.getY(i)+.5);p.setXYZ(i,q.x,q.y,q.z);}scene.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:"#2b3a86",side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})));
        const s=[];for(let i=0;i<=nu;i++)for(let j=0;j<nv*K;j++)s.push(f(i/nu,j/(nv*K)),f(i/nu,(j+1)/(nv*K)));for(let j=0;j<=nv;j++)for(let i=0;i<nu*K;i++)s.push(f(i/(nu*K),j/nv),f((i+1)/(nu*K),j/nv));scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(s),new THREE.LineBasicMaterial({color:"#8fa8f0",transparent:true,opacity:.8})));};
      const say=(v,t)=>{const n=new THREE.Object3D();n.position.copy(v);scene.add(n);note(n,t);};
      const here=new THREE.Object3D();scene.add(here);const obs=new THREE.Mesh(new THREE.SphereGeometry(90,32,16),new THREE.MeshBasicMaterial({color:"#f4b942",transparent:true,opacity:.12,depthWrite:false}));scene.add(obs);const me=sprite("#f4b942",40,.9);scene.add(me);
      let D="",onSurf=null;
      if(sh==="flat"){const gh=new THREE.GridHelper(2400,24,"#8fa8f0","#4d62b0");scene.add(gh);gp(900,()=>[(R()-.5)*2400,(R()-.5)*160,(R()-.5)*2400],"#cfe0ff");
        const T=[V(-300,4,-200),V(320,4,-150),V(0,4,330)];line([...T,T[0]],"#ffc928");{const tg=new THREE.BufferGeometry().setFromPoints(T);tg.setIndex([0,1,2]);scene.add(new THREE.Mesh(tg,new THREE.MeshBasicMaterial({color:"#ffc928",transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false})));}say(V(10,4,-60),"三角形の内角の和＝180°");D="平坦な宇宙：三角形の内角の和はちょうど180°。平行な光線はどこまでも平行のまま。無限に広がるか、とても大きい。今の観測（プランク衛星など）は、宇宙がほぼ完全に平坦（曲率は±0.2%程度以内）であることを示している。";}
      if(sh==="sphere"){const R0=520;surf((u,v)=>V(Math.cos(u*TAU2)*Math.sin(v*Math.PI)*R0,Math.cos(v*Math.PI)*R0,Math.sin(u*TAU2)*Math.sin(v*Math.PI)*R0),24,12);say(V(R0*.62,R0*.62,R0*.62),"直角が3つの三角形（270°）");
        gp(500,()=>{const a=R()*6.283,u=R()*2-1;return [Math.cos(a)*Math.sqrt(1-u*u)*R0,u*R0,Math.sin(a)*Math.sqrt(1-u*u)*R0];},"#cfe0ff");
        const P=[V(0,1,0),V(1,0,0),V(0,0,1)].map(v=>v.multiplyScalar(R0));const arc=(a,b)=>[...Array(41)].map((_,i)=>a.clone().lerp(b,i/40).normalize().multiplyScalar(R0+2));line([...arc(P[0],P[1]),...arc(P[1],P[2]),...arc(P[2],P[0])],"#f4d06a");
        here.position.set(0,R0,0);obs.position.copy(here.position);me.position.copy(here.position);
        const ray=sph2(8,"#7ee0ff");anims.push(t=>{const a=t*.4;ray.position.set(Math.sin(a)*R0,Math.cos(a)*R0,0);});
        D="閉じた宇宙（3次元球面）：三角形の内角の和が180°より大きい（図は3つの直角を持つ270°の三角形）。有限だが果てがなく、まっすぐ進み続けると元の場所に戻ってくる（水色の点）。図は1次元低い「球の表面」で表している。";}
      if(sh==="saddle"){
        const zf=(x,y)=>(x*x-y*y)/2200;surf((u,v)=>{const x=(u-.5)*1600,y=(v-.5)*1600;return V(x,zf(x,y),-y);},16,16);say(V(20,70,-60),"内角の和は180°より小さい");
        const T=[[-260,-180],[300,-150],[20,300]];const seg=(p,q)=>[...Array(41)].map((_,i)=>{const t=i/40,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,bend=Math.sin(t*Math.PI)*60;const cx=x-bend*Math.sign(x||1)*.2,cy=y-bend*Math.sign(y||1)*.2;return V(cx,zf(cx,cy)+4,-cy);});
        line([...seg(T[0],T[1]),...seg(T[1],T[2]),...seg(T[2],T[0])],"#ffc928");D="開いた宇宙（双曲空間）：三角形の内角の和が180°より小さい（辺が内側にへこむ）。無限に広がり、平行に出発した光線はだんだん離れていく。図は「鞍（くら）の形の面」で表している。";}
      if(sh==="torus"){surf((u,v)=>{const a=u*TAU2,b=v*TAU2;return V((480+200*Math.cos(b))*Math.cos(a),200*Math.sin(b),(480+200*Math.cos(b))*Math.sin(a));},30,12);
        gp(500,()=>{const u=R()*6.283,v=R()*6.283;return [(480+200*Math.cos(v))*Math.cos(u),200*Math.sin(v),(480+200*Math.cos(v))*Math.sin(u)];},"#cfe0ff");
        here.position.set(680,0,0);obs.position.copy(here.position);me.position.copy(here.position);const ray=sph2(8,"#7ee0ff");anims.push(t2=>{const u=t2*.3;ray.position.set(680*Math.cos(u),0,680*Math.sin(u));});
        for(let k=1;k<4;k++){const g2=sprite("#ff9ad0",30,.8);g2.position.set(680*Math.cos(k*2.09),0,680*Math.sin(k*2.09));scene.add(g2);}
        D="トーラス（ドーナツ型）の宇宙：平坦でも、端と端がつながっていれば有限になる。まっすぐ進むと一周して戻ってくるので、同じ銀河が空の別の方向に何度も見える（ピンクの点）。宇宙背景放射の模様から探されているが、そうした証拠は見つかっていない。";}
      if(sh==="multi"){const P=[[0,0,0,230]];for(let i=0;i<4000&&P.length<30;i++){const r=70+R()*210,q=[(R()-.5)*2500,(R()-.5)*1300,(R()-.5)*2300,r];if(P.every(a=>Math.hypot(a[0]-q[0],a[1]-q[1],a[2]-q[2])>a[3]+r+12))P.push(q);}
        P.forEach(([x,y,z,r],i)=>{const b=new THREE.Sprite(new THREE.SpriteMaterial({map:T.bubble(),color:i?["#7fb2ff","#c99cf2","#6fd2a0","#ff9ad0","#ffb070"][i%5]:"#ffc928",transparent:true,depthWrite:false}));b.position.set(x,y,z);scene.add(b);anims.push(t=>b.scale.setScalar(2*r*(1+Math.sin(t*.5+i)*.05)));});
        D="多元宇宙（永久インフレーション）：インフレーションが場所によっては終わらずに続き、私たちの宇宙（金色）のような「泡宇宙」を次々に生み出しているという仮説。泡ごとに物理定数が違うかもしれない。ほかの泡は原理的に観測できない。";}
      obj("uni_shape","宇宙の形",here,700,D,"説："+({flat:"平坦",sphere:"閉じた（球）",saddle:"開いた（双曲）",torus:"トーラス",multi:"多元宇宙"})[sh]).label="観測できる宇宙";if(T4())t4Shape();
      (LEVELS.find(l=>l.id==="shape")||{}).desc2=D;}},
  ];
  // ---- 画面遷移を減らすため、近いスケールをまとめた5段階（中身は元の各スケールを拡大縮小して1つの場面に重ねる） ----
  const SUBI=Object.fromEntries(SUB.map(L=>[L.id,L]));
  const MERGE=[
   {id:"em",name:"地球と月",short:"地球と月",parts:[["leo",1],["moon",1]],unit:"1目盛＝1000km",center:[190,0,0],th:.12,ph:1.2,dist:560,wide:1.15,min:7.5,max:4000,desc:"地球のまわりの人工衛星から、約38万km先の月まで。"+SUBI.leo.desc+" "+SUBI.moon.desc},
   {id:"solar",name:"太陽系",short:"太陽系",env:{__SPZ_ZR:40000},nearParts:{inner:1e12,outer:9000},parts:[["inner",.1],["outer",1],["helio",1000]],unit:"1目盛＝1500万km（0.1天文単位）",center:[0,0,-6],th:0,ph:1.16,dist:62,min:1.2,max:5e6,desc:"太陽と惑星、カイパーベルト、太陽圏、オールトの雲まで。"+SUBI.inner.desc+" "+SUBI.outer.desc+" ズームアウトを続けると太陽圏とオールトの雲（約1.6光年）まで広がる。惑星の大きさは誇張しています。"},
   {id:"galaxy",name:"近くの恒星から天の川銀河まで",short:"恒星と銀河",env:{__SPZ_NEBK:.3,__SPZ_GALPS:.45},shift:{anchor:"sunpos",parts:["galaxy","local"],minDist:1.6e5},nearParts:{stars:1.6e5,nebula:6e5},farParts:{nebula:1200},parts:[["stars",1],["nebula",1000],["galaxy",10000],["local",100000]],unit:"1目盛＝0.1光年",dist:320,min:2,max:1.2e8,iso:1,desc:SUBI.stars.desc+" ズームアウトすると数千光年先の星雲、さらに天の川銀河全体、局部銀河群まで続く。"+SUBI.nebula.desc+" "+SUBI.galaxy.desc+" "+SUBI.local.desc},
   {id:"lania",name:"超銀河団と大規模構造",short:"大規模構造",hide:["home"],parts:[["lania",1],["web",100]],farParts:{web:2200},nearParts:{web:1e12},center:[0,0,0],ph:1.05,unit:"1目盛＝100万光年",dist:700,min:10,max:240000,desc:SUBI.lania.desc+" ズームアウトすると宇宙の大規模構造へ。"+SUBI.web.desc},
   {id:"shape",name:SUBI.shape.name,short:"宇宙の形",parts:[["shape",1]],unit:SUBI.shape.unit,dist:SUBI.shape.dist,min:SUBI.shape.min,max:SUBI.shape.max,desc:SUBI.shape.desc}];
  const SUBMAP={};MERGE.forEach(M=>M.parts.forEach(([id])=>SUBMAP[id]=M.id));
  const LEVELS=MERGE.map(M=>({...M,build(){const root=scene;const seen=new Set(M.hide||[]);Object.assign(window,M.env||{});let sbox=null;if(M.shift){sbox=new THREE.Group();root.add(sbox);}M.parts.forEach(([id,k])=>{const g=new THREE.Group();g.scale.setScalar(k);(sbox&&M.shift.parts.includes(id)?sbox:root).add(g);if(M.nearParts&&M.nearParts[id]){const md=M.nearParts[id];anims.push(()=>{g.visible=cam.dist<md&&!(M.farParts&&cam.dist<(M.farParts[id]||0)&&!(focus&&focus.part===id));});}const n0=objs.length;scene=g;try{SUBI[id].build();}finally{scene=root;}
      g.traverse(o=>{const m=o.material;if(!m)return;if(m.isPointsMaterial&&m.sizeAttenuation!==false)m.size*=k;if(m.uniforms&&m.uniforms.uSize)m.uniforms.uSize.value*=k;});
      for(let i=n0;i<objs.length;i++){objs[i].view*=k;objs[i].part=id;}});
      if(sbox){root.updateMatrixWorld(true);const an=objs.find(o=>o.id===M.shift.anchor);if(an){const wp=new THREE.Vector3();an.node.getWorldPosition(wp);sbox.position.sub(wp);root.updateMatrixWorld(true);}}if(sbox&&M.shift.minDist){const bx=sbox,md=M.shift.minDist;anims.push(()=>{bx.visible=cam.dist>md;});}
      Object.keys(M.env||{}).forEach(k=>{delete window[k];});objs=objs.filter(o=>{if(seen.has(o.id)){o.node.visible=false;return false;}seen.add(o.id);return true;});}}));
__SPACEBR__
  // ---- 共通 ----
  function init(container,labels,infoEl,fadeEl){
    el=container;lab=labels;info=infoEl;fade=fadeEl;
    renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputEncoding=THREE.sRGBEncoding;
    el.insertBefore(renderer.domElement,el.firstChild);camera=new THREE.PerspectiveCamera(50,1,.01,1e6);
    const cv=renderer.domElement;const ptr=new Map();let pinch=null;
    cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptr.size===1)cam.drag={x:e.clientX,y:e.clientY,th:cam.th,ph:cam.ph,m:0};else{const [a,b]=[...ptr.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);cam.drag=null;}cam.auto=false;});
    cv.addEventListener("pointermove",e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pinch&&ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);zoom(pinch/d);pinch=d;return;}
      if(cam.drag){const dx=e.clientX-cam.drag.x,dy=e.clientY-cam.drag.y;cam.drag.m=Math.max(cam.drag.m,Math.abs(dx)+Math.abs(dy));cam.th=cam.drag.th-dx*.006;cam.ph=Math.min(3.0,Math.max(.12,cam.drag.ph-dy*.005));}});
    const up=e=>{ptr.delete(e.pointerId);if(ptr.size<2)pinch=null;cam.drag=null;};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
    el.addEventListener("wheel",e=>{e.preventDefault();const r=el.getBoundingClientRect();ptrW={x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()};zoom(Math.exp(e.deltaY*.0012));},{passive:false});
    lab.addEventListener("click",e=>{const b=e.target.closest("[data-o]");if(b)focusOn(b.dataset.o);});
    new ResizeObserver(resize).observe(el);resize();
  }
  let edge=0;
  function zoom(f){const L=ALL[LV];const ng=cam.goal*f;
    if(ng>L.max&&f>1){edge+=f-1;if(edge>.6){edge=0;outward();}cam.goal=L.max;return;}
    if(ng<cam.min&&f<1){edge+=1-f;if(edge>.6){edge=0;inward(true);}cam.goal=cam.min;return;}
    edge=0;cam.goal=ng;if(L.center&&!L.br&&!focus){if(f<1&&!anchor)anchor=pickNear()||objs.find(o=>o.id===GATE[L.id])||null;if(f>1&&ng>D0(L)*.9)anchor=null;}}
  // 縦に長い画面では、横がはみ出さないように少し離れて見る
  const D0=L=>L.dist*(camera?Math.max(1,(L.wide||1)/camera.aspect):1);
  const idx=id=>ALL.findIndex(x=>x.id===id);
  function outward(){const L=ALL[LV];if(L.up){const u=idx(L.up);if(u>=0)go(u,null,"out",ALL[u].downObj);return;}if(L.top)return;if(L.loop){window.dispatchEvent(new CustomEvent("spz-loop"));return;}
    if(L.br){const pi=idx(L.parent);if(pi>=0)go(pi,null,"out",L.pobj);return;}if(LV<LEVELS.length-1)go(LV+1,null,"out",GATE[LEVELS[LV+1].id]);else go(idx("mv"),null,"out","u_home");}
  // ズームインの行き先：注目中（またはカーソル付近）の天体を優先し、勝手に別の場所へ飛ばない
  const GATE={em:"earth",solar:"earth",galaxy:"sun",lania:"lg",shape:"uni_shape"};window.SPZ_SETDIST=d=>{cam.goal=d;cam.dist=d;};window.SPZ_DIRS=ids=>ids.map(id=>{const o=objs.find(x=>x.id===id);if(!o)return id+":-";const p=new THREE.Vector3();o.node.getWorldPosition(p);const l=(Math.atan2(p.z,p.x)*180/Math.PI+360)%360,b=Math.atan2(p.y,Math.hypot(p.x,p.z))*180/Math.PI;return `${id}: l=${l.toFixed(0)} b=${b.toFixed(0)} r=${p.length().toExponential(2)}`;}).join("\n");
  let ptrW=null;const PLMAP=new Set(["mercury","venus","mars","jupiter","saturn","uranus","neptune","pluto","moon"]);
  function pickNear(){const w=el.clientWidth,h=el.clientHeight;const fresh=ptrW&&performance.now()-ptrW.t<1500;const px=fresh?ptrW.x:w/2,py=fresh?ptrW.y:h/2;let best=null,bd=1e9;const p=new THREE.Vector3();
    objs.forEach(o=>{if(!o.node.visible||o.note)return;let vc=o.node;while(vc&&vc.visible)vc=vc.parent;if(vc)return;o.node.getWorldPosition(p);p.project(camera);if(p.z>1||p.z<-1)return;const d=Math.hypot((p.x*.5+.5)*w-px,(-p.y*.5+.5)*h-py);if(d<bd){bd=d;best=o;}});return bd<Math.min(w,h)*.3?best:null;}
  function inward(fromZoom){const L=ALL[LV];const tgt=focus||pickNear();
    if(LV===0){if(!tgt||tgt.id==="earth"){window.dispatchEvent(new CustomEvent("spz-earth"));return;}if(focus===tgt&&BRMAP[L.id+":"+tgt.id]){window.SPZ_MAP=false;go(idx(BRMAP[L.id+":"+tgt.id]),null,"in");return;}focusOn(tgt.id);return;}
    if(tgt){if(!L.br&&GATE[L.id]===tgt.id){go(LV-1,null,"in",GATE[LEVELS[LV-1].id]);return;}const k=BRMAP[L.id+":"+tgt.id];if(k&&focus===tgt){window.SPZ_MAP=false;{const K=ALL[idx(k)];go(idx(k),null,"in",K&&(K.downObj||(!K.br?GATE[K.id]:null)));}return;}if(focus===tgt&&L.br){const dn=idx(L.down||L.parent);if(dn>=0){go(dn,null,"in",L.down?ALL[dn].downObj:L.pobj);return;}}if(!focus||focus!==tgt)focusOn(tgt.id);return;}
    if(!L.br&&LV>0){go(LV-1,null,"in",GATE[LEVELS[LV-1].id]);return;}
    if(L.id==="mv"){go(idx("shape"),null,"in","uni_shape");return;}}
  function resize(){if(!el||!renderer)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);renderer.domElement.style.width=w+"px";renderer.domElement.style.height=h+"px";camera.aspect=w/h;camera.updateProjectionMatrix();}
  function stars(){const p=[],c=[];for(let i=0;i<5000;i++){const u=R()*2-1,a=R()*6.283,q=Math.sqrt(1-u*u);p.push(Math.cos(a)*q*9e4,u*9e4,Math.sin(a)*q*9e4);const t=R();const cc=t<.15?C("#ffb38a"):t<.35?C("#bcd2ff"):C("#ffffff");const b=.4+R()*.6;c.push(cc.r*b,cc.g*b,cc.b*b);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute("color",new THREE.BufferAttribute(new Float32Array(c),3));
    return new THREE.Points(g,new THREE.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false}));}
  // 近くを見ているときは名前を出さない、遠くの場所
  const FAR={radiobubble:1500,heliopause:700,voyager1:260,voyager2:260,oort:9e4,lightyear:9e4,kuiper:170,pluto:120,halley:90,jwst:700,artemis:240,moon:60,starlink:18};
  let starfield,hidN=0;
  let anchor=null;
  go.tok=0;function go(i,oid,dir,fromId){
    if(!renderer||!ALL[i])return; const first=!scene;
    fade.classList.add("on");const tok=go.tok=(go.tok||0)+1;
    setTimeout(()=>{if(tok!==go.tok)return;
      LV=i;seed=11+i*97;objs=[];anims=[];BIG=[];focus=null;
      if(scene)scene.traverse(o=>{o.geometry&&o.geometry.dispose();});
      scene=new THREE.Scene();scene.background=C(ALL[i].bg||"#1d2350");starfield=stars();scene.add(starfield);starfield.visible=!ALL[i].nostars;
      const L=ALL[i];L.build();hidN=0;
      if(typeof window.KYEAR==="number"&&window.SPZ_DISC){const Y=window.KYEAR,D=window.SPZ_DISC,A=window.SPZ_ART;objs=objs.filter(o=>{const d=D[o.id]??-1e12;const hide=Y< -300000?A.has(o.id):d>Y;if(hide){o.node.visible=false;hidN++;}return !hide;});}cam.min=L.min;cam.max=L.max;cam.goalT.set(...(L.center||[0,0,0]));cam.target.set(...(L.center||[0,0,0]));cam.goal=D0(L);
      cam.dist=dir==="in"?L.dist*3:dir==="out"?L.dist*.25:cam.goal;cam.auto=true;cam.ph=L.ph!=null?L.ph:1.1;if(L.th!=null){cam.th=L.th;cam.auto=false;}
      lab.innerHTML=objs.map(o=>o.note?`<span class="splab note" data-n="${o.id}">${o.name}</span>`:`<button class="splab" data-o="${o.id}"><i></i>${o.label||o.name}</button>`).join("");objs.forEach(o=>o.el=lab.querySelector(o.note?`[data-n="${o.id}"]`:`[data-o="${o.id}"]`));
      renderInfo(); window.dispatchEvent(new CustomEvent("spz-level",{detail:i}));
      anchor=null;const DEFA={galaxy:"sun",lania:"lg"};if(!fromId&&!L.br&&DEFA[L.id])fromId=DEFA[L.id];if(fromId&&!(L.center&&!L.br&&dir!=="out")){const fo=objs.find(x=>x.id===fromId);if(fo){anchor=fo;const p=new THREE.Vector3();fo.node.getWorldPosition(p);cam.target.copy(p);cam.goalT.copy(p);if(dir==="out")cam.dist=Math.max(fo.view*.6,L.min*1.5);}}
      if(oid)setTimeout(()=>focusOn(oid),dir?500:50);
      fade.classList.remove("on");
    },first?0:220);
  }
  function isolate(o){const L=ALL[LV];if(!L||!L.iso)return;const p=new THREE.Vector3(),q=new THREE.Vector3();if(o)o.node.getWorldPosition(p);objs.forEach(x=>{if(x.hid0===undefined)x.hid0=x.node.visible;if(!o){x.node.visible=x.hid0;return;}x.node.getWorldPosition(q);x.node.visible=x===o||q.distanceTo(p)>o.view*2.2?x.hid0:false;});}
  function focusOn(id){const o=objs.find(x=>x.id===id);if(!o)return;focus=o;isolate(o);cam.goal=o.view;cam.min=Math.min(ALL[LV].min,o.view*.25);cam.auto=true;renderInfo();window.dispatchEvent(new CustomEvent("spz-obj",{detail:id}));}
  function renderInfo(){const L=ALL[LV];const bk=focus&&BRMAP[L.id+":"+focus.id];const ln=L.br?(LANES.find(x=>x.id===L.lane)||{}).name:"";const par=L.br?ALL[idx(L.parent)]:null;const SHP=L.id==="shape"?`<div class="spshape">${[["flat","平坦"],["sphere","閉じた（球）"],["saddle","開いた（双曲）"],["torus","トーラス"],["multi","多元宇宙"]].map(([k,n])=>`<button class="chip" data-shape="${k}" aria-pressed="${(window.UNI_SHAPE||"flat")===k}">${n}</button>`).join("")}</div><p class="spshd">${L.desc2||""}</p>`:"";
    const mb=focus&&PLMAP.has(focus.id)?focus.id:L.id.startsWith("in_")&&PLMAP.has(L.id.slice(3))?L.id.slice(3):null; // 惑星・月・太陽は、地図をこの欄に出す
    info.innerHTML=(focus?`<div class="spobj"><h4>${focus.name}</h4>${focus.dist?`<div class="spdist num">${focus.dist}</div>`:""}<p>${focus.desc||""}</p>${mb?`<div class="pmini" data-body="${mb}"></div>`:""}<button class="chip" data-unfocus="1">全体に戻る</button></div>`:mb?`<div class="pmini" data-body="${mb}"></div>`:"")+(L.br?`<div class="splv">分岐：${ln}</div>`:`<div class="splv">スケール ${LV+1} / ${LEVELS.length}</div>`)+`<h3>${L.name}</h3><div class="spunit">${L.unit}</div><p>${L.desc}</p>`+(window.lvMore?(L.parts?L.parts.map(([id])=>window.lvMore(id,L.parts.length>1&&SUBI[id]?(SUBI[id].short||SUBI[id].name):"")).join(""):window.lvMore(L.id)):"")+SHP+(typeof window.KYEAR==="number"&&window.KYEAR< -300000?`<p class="sphid">この時代にはまだ人類がいません。自然の天体だけを表示しています。</p>`:hidN?`<p class="sphid">${window.KERA?window.KERA.when:""}の時点では、まだ知られていない天体・存在しない人工物 ${hidN}件を隠しています。</p>`:"")+
      (LV===0?`<button class="chip spearth" data-earth="1">地球に降りる（世界地図へ） →</button>`:"")+(L.br?`<button class="chip" data-back="1">◀ ${par?par.name:"戻る"}へ戻る</button>`:"")+((L.fic||L.id==="mv")?`<p class="sphid">ここから先は空想（SF）です。実在する天体ではありません。</p>`:"")+(bk?`<button class="chip spearth" data-map="0" data-br="${bk}">${focus.name}の中をのぞく →</button>`:"")+(focus?"":`<p class="sphint">名前を押すとそこへ近づきます。ズームアウトを続けると1つ外のスケールへ、ズームインを続けると1つ内側へ移ります。</p>`)+
      `<div class="spobjs">${objs.filter(o=>!o.note).map(o=>`<button class="chip" data-o2="${o.id}" aria-pressed="${focus&&focus.id===o.id}">${o.name}</button>`).join("")}</div>`;if(mb&&window.PMINI)PMINI(info.querySelector(".pmini"),mb);}
  function frame(now){if(!running)return;requestAnimationFrame(frame);const t=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000||0);last=now;if(!scene)return;
    anims.forEach(f=>f(t));
    if(focus||anchor){const p=new THREE.Vector3();(focus||anchor).node.getWorldPosition(p);cam.goalT.copy(p);}else cam.goalT.set(...(ALL[LV].center||[0,0,0]));
    if(window.SPZ_SNAP){cam.target.copy(cam.goalT);cam.dist=cam.goal;}cam.target.lerp(cam.goalT,cam.target.distanceTo(cam.goalT)<cam.dist*.5?.35:.08);cam.dist+=(cam.goal-cam.dist)*.08;if(cam.auto&&!cam.drag)cam.th+=dt*.05;
    const d=cam.dist;camera.position.set(cam.target.x+Math.sin(cam.th)*Math.sin(cam.ph)*d,cam.target.y+Math.cos(cam.ph)*d,cam.target.z+Math.cos(cam.th)*Math.sin(cam.ph)*d);camera.lookAt(cam.target);
    camera.near=Math.max(.001,d*.01);camera.far=d*400+2e5;camera.updateProjectionMatrix();camera.updateMatrixWorld();starfield.position.copy(camera.position);
    enlarge();renderer.render(scene,camera);
    const w=el.clientWidth,h=el.clientHeight,p=new THREE.Vector3();
    // 名前：大事なものから順に、天体の右（はみ出すなら左）に置く。重なる名前は隠す
    const cand=[];objs.forEach(o=>{if(!o.el)return;o.node.getWorldPosition(p);p.project(camera);let vc=o.node;while(vc&&vc.visible)vc=vc.parent;const vis=p.z<1&&p.z>-1&&Math.abs(p.x)<1.02&&Math.abs(p.y)<1.02&&!vc;o.el.classList.toggle("on",focus===o);
      if(!vis||(o!==focus&&cam.dist<(FAR[o.id]||0))){o.el.style.display="none";return;}cand.push([o,(p.x*.5+.5)*w,(-p.y*.5+.5)*h]);});
    const RK=o=>o===focus?1e9:o===anchor?1e8:o.note?1:(PLMAP.has(o.id)||o.id==="earth"||o.id==="sun"?1e7:0)+Math.min(9e6,o.view);
    cand.sort((A,B)=>RK(B[0])-RK(A[0]));const placed=[],bodies=[];for(let i=cand.length;i--;){const o=cand[i][0],b=BIG.find(q=>{let n=q.node;for(let k=0;k<4&&n;k++){if(n===o.node)return true;n=n.parent;}return false;});if(b?b.max&&!b.node.visible:o!==focus&&o.view&&o.view<cam.dist*.012){o.el.style.display="none";cand.splice(i,1);}}cand.forEach(([o,x,y])=>{const b=BIG.find(q=>{if(q.max&&!q.node.visible)return false;let n=q.node;for(let k=0;k<4&&n;k++){if(n===o.node)return true;n=n.parent;}return false;});o._r=b?Math.min(90,b.scr||0):0;if(o._r>4)bodies.push([x-o._r*.8,y-o._r*.8,x+o._r*.8,y+o._r*.8,o]);});
    const hitBox=(a,L2)=>L2.some(q=>a[0]<q[2]&&a[2]>q[0]&&a[1]<q[3]&&a[3]>q[1]);
    cand.forEach(([o,x,y])=>{if(!o._w||o._w<8)o._w=o.el.offsetWidth||(o.name.length*14+20);const W=o._w,H=11,g=o._r>4?o._r+3:o.note?-W/2:-7;let done=0;
      for(const [ax,ay] of o.note?[[x-W/2,y+14],[x-W/2,y-14],[x-W/2,y+27],[x-W/2,y-27]]:[[x+g,y],[x-g-W,y],[x-W/2,y+g+15],[x-W/2,y-g-15]]){const X=Math.max(4,Math.min(w-W-4,ax)),Y=Math.max(12,Math.min(h-12,ay)),bx=[X-2,Y-H,X+W+2,Y+H];if(Math.abs(X-ax)>(o._r>4||o===focus?40:14)&&o!==focus)continue;
        if(o!==focus&&(hitBox(bx,placed)||bodies.some(q=>q[4]!==o&&bx[0]<q[2]&&bx[2]>q[0]&&bx[1]<q[3]&&bx[3]>q[1])))continue;placed.push(bx);o.el.style.display="";o.el.classList.toggle("body",o._r>4);o.el.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;done=1;break;}
      if(!done)o.el.style.display="none";});
  }
  return {LEVELS,ALL,LANES,BRMAP,SUBMAP,BODY,planetMapURL,outward,inward,goBr(id){const i=idx(id);if(i>=0)go(i,null,"in",ALL[i].downObj||null);},get levelId(){return ALL[LV]&&ALL[LV].id;},get focusId(){return focus&&focus.id;},get anchorId(){return anchor&&anchor.id;},goFrom(id,from){const i=idx(id);if(i>=0)go(i,null,"out",from);},home(){go(0,null,"in","earth");},goId(id,o,dir){id=SUBMAP[id]||id;const i=ALL.findIndex(L=>L.id===id);if(i>=0){if(i===LV&&o)focusOn(o);else go(i,o,dir||(i<LV?"in":"out"));}},init,go,focusOn,unfocus(){focus=null;isolate(null);cam.goal=D0(ALL[LV]);cam.min=ALL[LV].min;renderInfo();},get level(){return LV;},
    start(){if(running||!renderer)return;running=true;last=performance.now();requestAnimationFrame(frame);},stop(){running=false;}};
})();
