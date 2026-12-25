/* ---------- 3Dの場面（宇宙・ミクロ）を2D調にする層 ----------
   影は3段の平らな色、細い輪郭線、質感（つや・金属・色の補正）はなし。three.js の材質と描画をここで差し替えるので、各場面のコードはそのまま。
   描画が重い端末では、輪郭線だけを自動でやめる。 */
(function(){
  if(typeof THREE==="undefined")return;
  // 世界地図の風景（land_*.js）は実景に近く描くので、差し替える前のものを残しておく
  THREE.RAW={Renderer:THREE.WebGLRenderer,Shader:THREE.ShaderMaterial,sRGB:THREE.sRGBEncoding};
  const gt=new THREE.DataTexture(new Uint8Array([168,214,255]),3,1,THREE.LuminanceFormat);gt.minFilter=gt.magFilter=THREE.NearestFilter;gt.needsUpdate=true;
  const DROP=new Set(["roughness","metalness","flatShading","clearcoat","clearcoatRoughness","transmission","reflectivity","sheen","ior","thickness","envMap","envMapIntensity","roughnessMap","metalnessMap","bumpMap","bumpScale","normalMap","normalScale"]);
  const Toon=class extends THREE.MeshToonMaterial{constructor(p){const q={};if(p)for(const k in p)if(!DROP.has(k)&&p[k]!==undefined)q[k]=p[k];super(q);this.gradientMap=gt;if(p&&p.flatShading)this.flatShading=true;}};
  THREE.MeshStandardMaterial=THREE.MeshPhysicalMaterial=THREE.MeshPhongMaterial=THREE.MeshLambertMaterial=Toon;
  // 色は指定した値のまま画面に出す（写真のような明暗の補正をしない）
  THREE.sRGBEncoding=THREE.LinearEncoding;THREE.Color.prototype.convertSRGBToLinear=function(){return this;};
  // 惑星などの自前の描画も、明るさを段にする
  const SM=THREE.ShaderMaterial;THREE.ShaderMaterial=class extends SM{constructor(p){if(p&&p.fragmentShader&&p.side!==THREE.BackSide&&p.blending!==THREE.AdditiveBlending&&p.uniforms&&p.uniforms.sun){const f=p.fragmentShader,i=f.lastIndexOf("}");p={...p,fragmentShader:f.slice(0,i)+";float tL=max(max(gl_FragColor.r,gl_FragColor.g),gl_FragColor.b);if(tL>.001)gl_FragColor.rgb*=(floor(tL*5.)+.7)/5./tL;}"};}super(p);}};
  const OL=new SM({side:THREE.BackSide,uniforms:{px:{value:new THREE.Vector2()},ink:{value:new THREE.Color("#1b2130")}},
    vertexShader:"uniform vec2 px;void main(){vec4 p=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\nvec4 c=projectionMatrix*modelViewMatrix*p;vec2 d=(projectionMatrix*vec4(normalMatrix*n,0.)).xy;float l=length(d);if(l>1e-6)c.xy+=d/l*px*c.w;gl_Position=c;}",
    fragmentShader:"uniform vec3 ink;void main(){gl_FragColor=vec4(ink,1.);}"});
  {const L=THREE.ShaderLib.toon,k="gl_FragColor = vec4( outgoingLight, diffuseColor.a );";if(L.fragmentShader.includes(k))L.fragmentShader=L.fragmentShader.replace(k,"float bM=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),eM=max(totalEmissiveRadiance.r,max(totalEmissiveRadiance.g,totalEmissiveRadiance.b)),oM=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(oM>1e-4&&eM<bM*.5+.02){float f=oM/max(bM,1e-3);f=f>1.2?1.:f>.75?.84:f>.4?.68:max(f*1.5,.36);outgoingLight*=f*bM/oM;}else outgoingLight*=min(1.,max(bM*1.03,eM)/max(oM,1e-4));\n\t"+k);}
  // 手前に来た点が大きな玉にならないように、点の大きさに上限をつける
  {const P=THREE.ShaderLib.points,k="#include <logdepthbuf_vertex>";P.vertexShader=P.vertexShader.replace(k,"gl_PointSize=min(gl_PointSize,13.);\n\t"+k);}
  // 面が裏返しに作られている形は、輪郭線が前に出て黒くなるので、面の向きを直す
  const face=g=>{if(g.userData.faced)return;g.userData.faced=1;if(g.type!=="LatheGeometry"&&g.type!=="LatheBufferGeometry")return;const p=g.attributes.position,x=g.index;if(!x)return;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let v=0;
    for(let i=0;i<x.count;i+=3){a.fromBufferAttribute(p,x.getX(i));b.fromBufferAttribute(p,x.getX(i+1));c.fromBufferAttribute(p,x.getX(i+2));v+=a.dot(b.cross(c));}
    if(v>=0)return;for(let i=0;i<x.count;i+=3){const t=x.getX(i);x.setX(i,x.getX(i+1));x.setX(i+1,t);}x.needsUpdate=true;const n=g.attributes.normal;for(let i=0;i<n.array.length;i++)n.array[i]*=-1;n.needsUpdate=true;};
  const R0=THREE.WebGLRenderer;let slow=false;
  THREE.WebGLRenderer=function(o){const r=new R0(o);if(o&&o.preserveDrawingBuffer)return r;const ren=r.render,sz=new THREE.Vector2();let n=0,last=0,acc=0,cnt=0;
    Object.defineProperty(r,"toneMapping",{get:()=>THREE.NoToneMapping,set(){}});
    r.render=function(s,c){ren.call(r,s,c);const now=performance.now(),d=now-last;last=now;if(d<200&&!window.TOON_KEEP){acc+=d;if(++cnt>=60){if(acc/cnt>34)slow=true;acc=cnt=0;}}if(slow)return;
      if(n++%15===0||s!==r._ls){r._ls=s;s.traverse(o=>{let ok=false;if(o.isMesh&&!Array.isArray(o.material)&&o.geometry.attributes.normal){const m=o.material,t=o.geometry.type;face(o.geometry);if(o.isInstancedMesh&&!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();ok=!(o.isInstancedMesh&&o.geometry.boundingSphere.radius<.3)&&!m.transparent&&!m.wireframe&&m.side===THREE.FrontSide&&!/Plane|Circle|Ring/.test(t)&&!(m.isMeshBasicMaterial&&!o.userData.edge);}ok?o.layers.enable(9):o.layers.disable(9);});}
      r.getDrawingBufferSize(sz);const w=Math.max(1.1,Math.min(2.4,sz.y/420));OL.uniforms.px.value.set(2*w/sz.x,2*w/sz.y);
      const bgc=s.background,m0=c.layers.mask,ac=r.autoClear,su=r.shadowMap.autoUpdate;s.background=null;s.overrideMaterial=OL;c.layers.set(9);r.autoClear=false;r.shadowMap.autoUpdate=false;ren.call(r,s,c);
      s.background=bgc;s.overrideMaterial=null;c.layers.mask=m0;r.autoClear=ac;r.shadowMap.autoUpdate=su;};
    return r;};
})();
