/* ---------- 2D調の描画部品：場面（形・位置・動き）を、平らな図形として canvas 2D に描く（紙芝居のような見た目） ----------
   FLAT.paint(g,scene,cam,W,H) … three.js の「形と位置の計算」だけを借り、WebGL は使わない（3Dが使えない端末でも動く）
   FLAT.globe(...) … 平らな塗りの地球儀。歴史シアターで使う */
window.FLAT=(function(){
  const THREE=window.THREE_M;if(!THREE)return null;
  const v=new THREE.Vector3(),mv=new THREE.Matrix4(),cc=new THREE.Color();let g,W,H,fx,fy,fog,haze,near=.15;
  const css=(c,k=1,z=0,a=1)=>{let r=c.r,gg=c.g,b=c.b;if(k!==1){r=Math.min(1,r*k);gg=Math.min(1,gg*k);b=Math.min(1,b*k);}
    if(fog&&z>0){const f=fog.isFogExp2?1-Math.exp(-((z*fog.density)**2)):Math.min(1,Math.max(0,(z-fog.near)/(fog.far-fog.near)));r+=(fog.color.r-r)*f;gg+=(fog.color.g-gg)*f;b+=(fog.color.b-b)*f;}
    else if(haze&&z>8){const f=Math.min(.5,(z-8)/150);r+=(haze.r-r)*f;gg+=(haze.g-gg)*f;b+=(haze.b-b)*f;}
    return `rgba(${r*255|0},${gg*255|0},${b*255|0},${a})`;};
  const pr=p=>[W/2+p[0]*fx/-p[2],H/2-p[1]*fy/-p[2]];
  const view=(x,y,z,m)=>{v.set(x,y,z).applyMatrix4(m);return [v.x,v.y,v.z];};
  function clip(P){const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=a[2]<-near,ib=b[2]<-near;if(ia)o.push(a);if(ia!==ib){const f=(-near-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,-near-1e-4]);}}return o;}
  const path=P=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();};
  function hull(P){P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=[],cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    for(const p of P){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}const n=h.length+1;for(let i=P.length-2;i>=0;i--){const p=P[i];while(h.length>=n&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}h.pop();return h;}
  // 輪郭は、その色を暗くした細い線
  const edge=(c,z,a,w)=>{if(a<.6)return;const lw=w||Math.min(2.2,Math.max(.5,H/420*18/Math.max(6,z)));if(lw<.55)return;g.lineWidth=lw;g.lineJoin="round";g.strokeStyle=css(c,.5,z,.75*a);g.stroke();};
  // 円（球）：地色＋三日月の影
  function ball(x,y,rx,ry,rot,c,z,a,lit){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fillStyle=css(c,1,z,a);g.fill();
    if(!lit&&rx>2.5&&a>.5){g.save();g.clip();g.fillStyle=css(c,.74,z,a);g.beginPath();g.ellipse(x,y,rx*1.05,ry*1.05,rot,0,7);g.ellipse(x-rx*.34,y-ry*.36,rx*1.06,ry*1.06,rot,0,7,true);g.fill("evenodd");g.restore();g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);}
    if(!lit)edge(c,z,a);}
  function glow(x,y,r,col,a){[[1,.16],[.68,.24],[.4,.85]].forEach(([k,o])=>{g.globalAlpha=Math.max(0,Math.min(1,a*o));g.fillStyle=col;g.beginPath();g.arc(x,y,r*k*.62,0,7);g.fill();});g.globalAlpha=1;}
  const FACES=[[0,1,3,2,.82],[4,6,7,5,.82],[0,4,5,1,.7],[2,3,7,6,1.1],[0,2,6,4,.9],[1,5,7,3,1]];
  function mesh(o){const G=o.geometry,m=o.material,p=G.parameters||{},t=G.type.replace("Buffer",""),c=m.color||cc,a=m.transparent?m.opacity:1,lit=!!m.isMeshBasicMaterial,z=lit&&!fog?0:o._z;if(a<.02)return;const at=G.attributes.position;
    if(m.wireframe){g.strokeStyle=css(c,1.1,z,Math.min(1,a*1.1));g.lineWidth=Math.max(1,H/300);g.beginPath();
      const S=(i,j)=>{const A=view(at.getX(i),at.getY(i),at.getZ(i),mv),B=view(at.getX(j),at.getY(j),at.getZ(j),mv);if(A[2]>-near||B[2]>-near)return;const q=pr(A),r=pr(B);g.moveTo(q[0],q[1]);g.lineTo(r[0],r[1]);};
      if(t==="PlaneGeometry"){const nx=p.widthSegments+1,ny=p.heightSegments+1;for(let y=0;y<ny;y+=2)for(let x=0;x<nx-1;x++)S(y*nx+x,y*nx+x+1);for(let x=0;x<nx;x+=2)for(let y=0;y<ny-1;y++)S(y*nx+x,(y+1)*nx+x);}
      else if(G.index){const I=G.index;for(let i=0;i<I.count;i+=3){S(I.getX(i),I.getX(i+1));S(I.getX(i+1),I.getX(i+2));}}else for(let i=0;i<at.count;i+=3){S(i,i+1);S(i+1,i+2);}
      g.stroke();return;}
    if(t==="SphereGeometry"&&(p.phiLength===undefined||p.phiLength>6.2)&&(p.thetaLength===undefined||p.thetaLength>3)){
      if(m.side===THREE.BackSide)return;const C=view(0,0,0,mv);if(C[2]>-near)return;const e=mv.elements,k=fy/-C[2]*p.radius,q=pr(C);const sx=Math.hypot(e[0],e[1],e[2]),sy=Math.hypot(e[4],e[5],e[6]),sz=Math.hypot(e[8],e[9],e[10]);
      if(Math.abs(sx-sy)+Math.abs(sz-sy)<sx*.05){ball(q[0],q[1],k*sx,k*sy,0,c,z,a,lit);return;}
      const ex=Math.hypot(e[0],e[4],e[8]),ey=Math.hypot(e[1],e[5],e[9]);ball(q[0],q[1],k*ex,k*ey,0,c,z,a,lit);return;}
    if(t==="BoxGeometry"){const P=[];for(let i=0;i<8;i++)P.push(view((i&4?.5:-.5)*p.width,(i&2?.5:-.5)*p.height,(i&1?.5:-.5)*p.depth,mv));if(P.some(q=>q[2]>-near))return;const Q=P.map(pr);
      FACES.forEach(([i,j,k,l,s])=>{const A=Q[i],B=Q[j],D=Q[k];if((B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])>=0)return;path([Q[i],Q[j],Q[k],Q[l]]);g.fillStyle=css(c,lit?1:s,z,a);g.fill();edge(c,z,lit?0:a);});return;}
    if(t==="TorusGeometry"||t==="TorusKnotGeometry"){const n=t==="TorusGeometry"?48:140,arc=p.arc||6.28319,P=[];let zs=0,gap=0;
      for(let i=0;i<=n;i++){let x,y,q=0;if(n===48){const u=i/n*arc;x=Math.cos(u)*p.radius;y=Math.sin(u)*p.radius;}else{const u=i/n*2*6.28319,cs=Math.cos(1.5*u);x=p.radius*(2+cs)*.5*Math.cos(u);y=p.radius*(2+cs)*.5*Math.sin(u);q=p.radius*Math.sin(1.5*u)*.5;}const C=view(x,y,q,mv);if(C[2]>-near)continue;if(o._half&&(o._half>0?-C[2]<z-1e-6:-C[2]>z+1e-6))continue;const q2=[...pr(C),-C[2],i],L=P[P.length-1];if(L&&i-L[3]>1)gap=P.length;P.push(q2);zs+=C[2];}
      if(P.length<2)return;if(gap)P.push(...P.splice(0,gap));const e=mv.elements,w=2*p.tube*Math.hypot(e[8],e[9],e[10])*fy/(-zs/P.length);g.lineCap="round";g.lineJoin="round";
      const S=(Q,k,ww)=>{g.strokeStyle=k;g.lineWidth=ww;g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();};
      if(n===48){if(!lit&&w>4)S(P,css(c,.5,z,a),w+2);S(P,css(c,1,z,a),Math.max(1,w));if(!lit&&w>5)S(P.map(q=>[q[0]-w*.12,q[1]-w*.14]),css(c,1.18,z,a),w*.35);}
      else{const E=[];for(let i=0;i<P.length-3;i+=2)E.push(P.slice(i,i+4));E.sort((A,B)=>B[1][2]-A[1][2]).forEach(Q=>{S(Q,css(c,.5,z,a),w+3);S(Q,css(c,1,z,a),w);S(Q.map(q=>[q[0]-w*.14,q[1]-w*.16]),css(c,1.18,z,a),w*.3);});}g.lineCap="butt";return;}
    if(t==="PlaneGeometry"){
      if(m.map&&m.map.image){const A=view(-p.width/2,p.height/2,0,mv),B=view(p.width/2,p.height/2,0,mv),D=view(-p.width/2,-p.height/2,0,mv);if([A,B,D].some(q=>q[2]>-near))return;const a0=pr(A),b0=pr(B),d0=pr(D),iw=m.map.image.width,ih=m.map.image.height;g.save();g.globalAlpha=a;g.transform((b0[0]-a0[0])/iw,(b0[1]-a0[1])/iw,(d0[0]-a0[0])/ih,(d0[1]-a0[1])/ih,a0[0],a0[1]);g.drawImage(m.map.image,0,0);g.restore();return;}
      const nx=p.widthSegments+1,ny=p.heightSegments+1;
      if(p.width>=60||nx*ny<=4){const P=clip([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y])=>view(x*p.width,y*p.height,0,mv)));if(P.length<3)return;path(P.map(pr));g.fillStyle=css(c,1,p.width>=60?0:z,a);g.fill();
        if(p.width>=60&&nx>8){g.save();g.clip();g.lineCap="round";const T=o._t||0;for(let i=0;i<46;i++){const d=3+i*i*.055,x=((i*37.7)%60-30)*(d/22)+Math.sin(T*.7+i)*.5,q=view(x,-(4-d),0,mv);if(q[2]>-near)continue;const s=pr(q),w=fy/-q[2]*(.7+(i%3)*.5);g.strokeStyle=css(c,1.45,0,.55);g.lineWidth=Math.max(1,fy/-q[2]*.07);g.beginPath();g.moveTo(s[0]-w,s[1]);g.quadraticCurveTo(s[0]-w/2,s[1]-w*.16,s[0],s[1]);g.quadraticCurveTo(s[0]+w/2,s[1]+w*.16,s[0]+w,s[1]);g.stroke();}g.lineCap="butt";g.restore();}return;}
      const P=[];for(let i=0;i<at.count;i++){const q=view(at.getX(i),at.getY(i),at.getZ(i),mv);P.push(q[2]<-near?[...pr(q),q[2],at.getZ(i)]:null);}
      const E=[];for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const i=y*nx+x,Q=[P[i],P[i+1],P[i+nx+1],P[i+nx]];if(Q.every(Boolean))E.push(Q);}
      E.sort((A,B)=>A[0][2]-B[0][2]).forEach(Q=>{const s=Q[1][3]-Q[0][3]+Q[0][3]*.35;path(Q);g.fillStyle=g.strokeStyle=css(c,s>.09?1.22:s<-.07?.76:1,z,a);g.lineWidth=.8;g.fill();g.stroke();});return;}
    if(t==="RingGeometry"&&o._half){const n=60;g.beginPath();for(let i=0;i<n;i++){const u=i/n*6.28319,w=(i+1)/n*6.28319,Q=[[p.innerRadius,u],[p.outerRadius,u],[p.outerRadius,w],[p.innerRadius,w]].map(([r,k])=>view(Math.cos(k)*r,Math.sin(k)*r,0,mv)),d=-(Q[0][2]+Q[2][2])/2;if((o._half>0)!==(d>z)||Q.some(q=>q[2]>-near))continue;Q.map(pr).forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();}g.fillStyle=css(c,1,z,a);g.fill();return;}
    if(t==="CircleGeometry"||t==="RingGeometry"){const P=[],n=40;const R=(r)=>{const o=[];for(let i=0;i<n;i++){const u=i/n*6.28319;o.push(view(Math.cos(u)*r,Math.sin(u)*r,0,mv));}return clip(o).map(pr);};
      const A=R(p.radius||p.outerRadius);if(A.length<3)return;path(A);if(t==="RingGeometry"){const B=R(p.innerRadius);B.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();}g.fillStyle=css(c,1,p.radius>=30?0:z,a);g.fill("evenodd");return;}
    // そのほか（円柱・円すい・半球など）は影絵の形＋右側の影
    const P=[];const st=at.count>260?2:1;for(let i=0;i<at.count;i+=st){const q=view(at.getX(i),at.getY(i),at.getZ(i),mv);if(q[2]<-near)P.push(pr(q));}if(P.length<3)return;const h=hull(P);if(h.length<3)return;path(h);
    if(m.side===THREE.BackSide){g.fillStyle=css(c,.95,0,a);g.fill();return;}g.fillStyle=css(c,1,z,a);g.fill();
    if(!lit&&a>.4){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;h.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});if(x1-x0>3){g.save();g.clip();g.fillStyle=css(c,.76,z,a);const tp=/Cone/.test(t)?0:.0,mx=x0+(x1-x0)*.56;g.beginPath();g.moveTo(mx-(x1-x0)*tp,y0);g.lineTo(x1+1,y0);g.lineTo(x1+1,y1+1);g.lineTo(mx+(/Cone/.test(t)?(x1-x0)*.12:0),y1+1);g.fill();g.restore();path(h);}edge(c,z,a);}
  }
  function pts(o){const at=o.geometry.attributes.position,cl=o.geometry.attributes.color,m=o.material,n=at.count,st=Math.max(1,Math.ceil(n/900)),k=Math.min(1.9,Math.sqrt(st)),a=Math.min(1,m.opacity);if(a<.02)return;let last="";g.globalAlpha=a;
    for(let i=0;i<n;i+=st){const q=view(at.getX(i),at.getY(i),at.getZ(i),mv);if(q[2]>-near)continue;const s=pr(q);if(s[0]<-9||s[0]>W+9||s[1]<-9||s[1]>H+9)continue;const c=cl?`rgb(${cl.getX(i)*255|0},${cl.getY(i)*255|0},${cl.getZ(i)*255|0})`:(last||css(m.color));if(c!==last){g.fillStyle=c;last=c;}
      const r=m.sizeAttenuation===false?Math.max(.7,H/480*(.6+(i%5)*.25)):Math.min(9,Math.max(.8,m.size*fy/-q[2]*.42*k));g.beginPath();g.arc(s[0],s[1],r,0,7);g.fill();}g.globalAlpha=1;}
  const big0=o=>(o.geometry.parameters.outerRadius||o.geometry.parameters.radius||0)>=60;
  function paint(ctx,scene,cam,w,h,t){g=ctx;W=w;H=h;scene.updateMatrixWorld();cam.aspect=w/h;cam.updateMatrixWorld();const M=cam.matrixWorldInverse.copy(cam.matrixWorld).invert();fy=H/2/Math.tan(cam.fov*Math.PI/360);fx=fy;fog=scene.fog;haze=null;
    g.save();g.beginPath();g.rect(0,0,W,H);g.clip();if(scene.background){g.fillStyle=css(scene.background,1,-1);g.fillRect(0,0,W,H);}
    const L=[];let sky=null;scene.traverseVisible(o=>{if(o.isMesh&&o.material.uniforms&&o.material.uniforms.a){sky=o.material.uniforms;return;}if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;
      v.setFromMatrixPosition(o.matrixWorld).applyMatrix4(M);o._z=-v.z;const p=o.geometry&&o.geometry.parameters||{};const big=o.isMesh&&((p.radius>=30&&/Circle/.test(o.geometry.type))||p.width>=60||o.material.side===THREE.BackSide);L.push([o.isPoints&&o.material.sizeAttenuation===false?2e6:big?1e6-L.length:(o.isSprite&&!o.material.depthTest?-1e5:0)+o._z+(o.userData.back||0)+(o.isMesh&&p.width&&o.rotation.x<-1.5?3:0),o]);});
    if(sky){haze=sky.b.value;const q=Math.max(1,H*.62),gr=g.createLinearGradient(0,0,0,q);gr.addColorStop(0,css(sky.a.value,1,-1));gr.addColorStop(1,css(sky.b.value,1,-1));g.fillStyle=gr;g.fillRect(0,0,W,H);}if(scene.userData.back)scene.userData.back(g,W,H,t);
    L.sort((a,b)=>b[0]-a[0]);
    for(const e of [...L]){const o=e[1];if(o.isMesh&&!big0(o)&&/^(Torus|Ring)(Buffer)?Geometry$/.test(o.geometry.type)&&!o.material.wireframe){const p=o.geometry.parameters;if(p.arc&&p.arc<6.2)continue;const d=(p.outerRadius||p.radius)*.02;e[2]=1;e[0]+=d;L.push([e[0]-2*d,o,-1]);}}
    L.sort((a,b)=>b[0]-a[0]);
    for(const [,o,half] of L){o._half=half||0;mv.multiplyMatrices(M,o.matrixWorld);
      if(o.isMesh){o._t=t;mesh(o);}else if(o.isPoints)pts(o);
      else if(o.isSprite){const q=view(0,0,0,mv);if(q[2]>-near)continue;const s=pr(q),e=o.matrixWorld.elements,k=fy/-q[2],sw=Math.hypot(e[0],e[1],e[2])*k,sh=Math.hypot(e[4],e[5],e[6])*k;if(o.userData.c)glow(s[0],s[1],sw/2,o.userData.c,o.material.opacity);else if(o.material.map){g.globalAlpha=Math.max(0,o.material.opacity);g.drawImage(o.material.map.image,s[0]-sw/2,s[1]-sh/2,sw,sh);g.globalAlpha=1;}}
      else{const at=o.geometry.attributes.position,m=o.material;g.strokeStyle=css(m.color,1,-1,m.transparent?m.opacity:1);g.lineWidth=Math.max(1.6,H/130);g.lineJoin=g.lineCap="round";g.beginPath();let pen=false;for(let i=0;i<at.count;i++){const q=view(at.getX(i),at.getY(i),at.getZ(i),mv);if(q[2]>-near){pen=false;continue;}const s=pr(q);if(!pen||(o.isLineSegments&&i%2===0))g.moveTo(s[0],s[1]);else g.lineTo(s[0],s[1]);pen=true;}g.stroke();g.lineCap="butt";}}
    g.restore();}

  // ---- 平らな塗りの地球儀：T={d,w,h}（画素）、lon・lat＝正面の経度・緯度（ラジアン） ----
  const ER=150,ED=ER*2,ec=document.createElement("canvas");ec.width=ec.height=ED;let eg,im,tab=null,tl=9;
  function globe(ctx,T,x,y,r,lon,lat){if(!eg){eg=ec.getContext("2d");im=eg.createImageData(ED,ED);tab=new Float32Array(ED*ED*3).fill(9);}
    if(Math.abs(lat-tl)>.006){tl=lat;const c=Math.cos(lat),s=Math.sin(lat);for(let j=0;j<ED;j++)for(let i=0;i<ED;i++){const X=(i+.5-ER)/ER,Y=(j+.5-ER)/ER,q=X*X+Y*Y;if(q>1)continue;const Z=Math.sqrt(1-q),k=(j*ED+i)*3,l=X*-.5+Y*-.55+Z*.67;tab[k]=Math.atan2(X,Y*s+Z*c);tab[k+1]=Math.asin(Math.max(-1,Math.min(1,Y*c-Z*s)))/Math.PI+.5;tab[k+2]=l>.12?1.02:l>-.18?.84:.64;}}
    const o=im.data;for(let i=0;i<ED*ED;i++){const a=tab[i*3];if(a===9){o[i*4+3]=0;continue;}let u=((a+lon)/6.283185+.5)%1;if(u<0)u++;const s=tab[i*3+2],p=(Math.min(T.h-1,tab[i*3+1]*T.h|0)*T.w+(u*T.w|0))*4;o[i*4]=T.d[p]*s;o[i*4+1]=T.d[p+1]*s;o[i*4+2]=T.d[p+2]*(s<1?s+.05:s);o[i*4+3]=255;}
    eg.putImageData(im,0,0);ctx.imageSmoothingQuality="high";ctx.drawImage(ec,x-r,y-r,r*2,r*2);}
  // 地球の上の点 → 画面。見えない側は null
  const onGlobe=(la,lo,lon,lat,x,y,r)=>{const a=lo-lon,c=Math.cos(la),X=c*Math.sin(a),Z0=c*Math.cos(a),Y0=-Math.sin(la),Y=Y0*Math.cos(lat)+Z0*Math.sin(lat),Z=-Y0*Math.sin(lat)+Z0*Math.cos(lat);return [x+X*r,y+Y*r,Z];};
  return {paint,globe,onGlobe};
})();
