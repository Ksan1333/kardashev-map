/* ---------- 地球の絵（正射投影の2D）。入口・昔の世界地図で使う ----------
   海岸線は点の列（球の上の単位ベクトル）で持ち、毎回その向きに回して、地球のふちで切ってから塗る。だから、どの大きさでも線がぼやけない。
   いまの海岸線・陸の色・街は globedata.json（作り方は tools/globe）。昔の海岸線は PALEO の2°格子から、なめらかな等高線を引いて作る。 */
const GLOBE=(()=>{
  const D=__GLOBEDATA__,AB="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_",AI={};[...AB].forEach((c,i)=>AI[c]=i);
  const dec=s=>{const o=[];let v=0,b=0;for(const c of s){const d=AI[c];v|=(d&31)<<b;if(d&32)b+=5;else{o.push(v&1?-((v+1)>>1):v>>1);v=b=0;}}return o;};
  const R=Math.PI/180,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
  // 経度・緯度の列 → [cosφ·sinλ, sinφ, cosφ·cosλ, …]
  const vec=p=>{const o=new Float32Array(p.length*3);p.forEach(([lo,la],i)=>{const c=Math.cos(la*R);o[i*3]=c*Math.sin(lo*R);o[i*3+1]=Math.sin(la*R);o[i*3+2]=c*Math.cos(lo*R);});return o;};
  const LL={},VV={};
  const now=()=>LL[0]||(LL[0]=D.coast.split(" ").map(s=>{const a=dec(s.replace("!","")),o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/20,y/20]);}return o;}));
  // 昔の陸：格子の「陸か海か」をぼかし、0.5 の等高線を、陸が左に来る向きでつなぐ
  function old(ma){const a=Math.round(ma/5)*5,g=PALEO.grid&&PALEO.grid(String(a*1e6));if(!g)return early();const W=180,H=91,f=new Float32Array(W*H),at=(x,y)=>g[Math.min(H-1,Math.max(0,y))*W+(x+W)%W]>=3?1:0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)f[y*W+x]=(at(x,y)*4+(at(x-1,y)+at(x+1,y)+at(x,y-1)+at(x,y+1))*2+at(x-1,y-1)+at(x+1,y-1)+at(x-1,y+1)+at(x+1,y+1))/16;
    const F=(x,y)=>f[y*W+(x+W)%W]-.499,nx={},P={};
    // 点は格子の辺の上。h:x,y＝(x,y)-(x+1,y)、v:x,y＝(x,y)-(x,y+1)
    const h=(x,y)=>{x=(x+W)%W;const k="h"+x+","+y;if(!P[k]){const p=F(x,y),q=F(x+1,y);P[k]=[(x+p/(p-q))*2-180,90-y*2];}return k;},v=(x,y)=>{x=(x+W)%W;const k="v"+x+","+y;if(!P[k]){const p=F(x,y),q=F(x,y+1);P[k]=[x*2-180,90-(y+p/(p-q))*2];}return k;};
    for(let y=0;y<H-1;y++)for(let x=0;x<W;x++){const c=(F(x,y)>0?8:0)|(F(x+1,y)>0?4:0)|(F(x+1,y+1)>0?2:0)|(F(x,y+1)>0?1:0),T=()=>h(x,y),B=()=>h(x,y+1),L=()=>v(x,y),E=()=>v(x+1,y);
      const add=(p,q)=>{nx[p]=q;};
      if(c===1)add(B(),L());else if(c===2)add(E(),B());else if(c===3)add(E(),L());else if(c===4)add(T(),E());else if(c===5){add(T(),L());add(B(),E());}else if(c===6)add(T(),B());else if(c===7)add(T(),L());
      else if(c===8)add(L(),T());else if(c===9)add(B(),T());else if(c===10){add(L(),B());add(E(),T());}else if(c===11)add(E(),T());else if(c===12)add(L(),E());else if(c===13)add(B(),E());else if(c===14)add(L(),B());}
    const out=[],seen={};for(const s in nx){if(seen[s])continue;let k=s,r=[];while(k&&!seen[k]){seen[k]=1;r.push(P[k]);k=nx[k];}if(r.length<7)continue;
      for(let it=0;it<2;it++){const n=[];r.forEach((p,i)=>{let q=r[(i+1)%r.length],dx=q[0]-p[0];if(dx>180)dx-=360;if(dx<-180)dx+=360;n.push([p[0]+dx*.25,p[1]+(q[1]-p[1])*.25],[p[0]+dx*.75,p[1]+(q[1]-p[1])*.75]);});r=n;}
      out.push(r);}
    return out;}
  // 大陸がまだ小さかった頃：火山の島だけ
  function early(){let s=11;const q=()=>{s=(s*16807)%2147483647;return s/2147483647;};return [...Array(15)].map((_,i)=>{const lo=i*137.5%360-180,la=(q()-.5)*110,z=3+q()*7,n=26,ph=q()*6;return [...Array(n)].map((_,k)=>{const a=k/n*6.283,d=z*(1+.28*Math.sin(a*2+ph)+.16*Math.sin(a*5+ph*2));return [lo+Math.cos(a)*d/Math.cos(la*R),la+Math.sin(a)*d*.8];});});}
  const rings=ma=>LL[ma]||(LL[ma]=ma<4?now():ma>540?early():old(ma)),vecs=ma=>VV[ma]||(VV[ma]=ma&&ma<4?vecs(0):rings(ma).map(vec));

  // ---- 地球のふちで切った、陸の形 ----
  const X=new Float32Array(4096),Y=new Float32Array(4096),Z=new Float32Array(4096);
  function outline(ma,rot,tilt,x,y,r){const P=new Path2D(),cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(tilt),st=Math.sin(tilt),segs=[];
    for(const V of vecs(ma)){const n=V.length/3;let vis=0;
      for(let i=0;i<n;i++){const a=V[i*3],b=V[i*3+1],c=V[i*3+2],z0=c*cr+a*sr;X[i]=a*cr-c*sr;Y[i]=-b*ct+z0*st;Z[i]=b*st+z0*ct;if(Z[i]>0)vis++;}
      if(!vis)continue;
      if(vis===n){let lx=1e9,ly=0;for(let i=0;i<n;i++){const px=X[i]*r,py=Y[i]*r;if(i&&Math.abs(px-lx)+Math.abs(py-ly)<.6)continue;i?P.lineTo(x+px,y+py):P.moveTo(x+px,y+py);lx=px;ly=py;}P.closePath();continue;}
      let s=0;while(!(Z[s]>0&&Z[(s+n-1)%n]<=0))s++;
      const cut=(i,j)=>{const t=Z[i]/(Z[i]-Z[j]),a=X[i]+(X[j]-X[i])*t,b=Y[i]+(Y[j]-Y[i])*t;return Math.atan2(b,a);};
      let cur=null;for(let k=0;k<=n;k++){const i=(s+k)%n,p=(i+n-1)%n;if(Z[i]>0){if(k===n)break;if(!cur)cur={a:cut(p,i),p:[]};cur.p.push(x+X[i]*r,y+Y[i]*r);}else if(cur){cur.b=cut(p,i);segs.push(cur);cur=null;}}
      if(cur){cur.b=cut((s+n-1)%n,s);segs.push(cur);}}
    // 出ていった所から、左回りにいちばん近い「入ってくる所」へ、ふちに沿ってつなぐ
    const T=2*Math.PI,back=(a,b)=>((a-b)%T+T)%T;
    for(const s0 of segs){if(s0.u)continue;let s=s0,first=1;for(;;){s.u=1;const ax=x+Math.cos(s.a)*r,ay=y+Math.sin(s.a)*r;first?P.moveTo(ax,ay):0;first=0;for(let i=0;i<s.p.length;i+=2)P.lineTo(s.p[i],s.p[i+1]);P.lineTo(x+Math.cos(s.b)*r,y+Math.sin(s.b)*r);
        let best=null,bd=9;for(const q of segs){const d=back(s.b,q.a);if(d<bd&&(q===s0||!q.u)){bd=d;best=q;}}if(!best)best=s0;P.arc(x,y,r,s.b,s.b-back(s.b,best.a),true);if(best===s0)break;s=best;}P.closePath();}
    return P;}

  // ---- 陸の色（粗い絵を球にはりつけて、陸の形で切り抜く） ----
  const TX={},SX={};let px=null;[[TX,D.tex],[SX,D.sea]].forEach(([o,u])=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);o[0]={d:g.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height};if(px&&TX[0]&&SX[0])px();};im.src=u;});
    // 昔の陸：緯度の帯（赤道の森・乾いた帯・温帯の森・寒い帯）を、むらで崩して塗る。植物が陸に上がる前（4.3億年より前）は岩の色
  const vn=(()=>{let s=5;const q=()=>{s=(s*16807)%2147483647;return s/2147483647;},T=[...Array(4096)].map(q);return (x,y,w)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(p,q)=>T[(((p%w)+w)%w*57+q*131+w*7)&4095];return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b;};})();
  function make(ma){const W=180,H=91,U=3,w=W*U,h=H*U,g=ma<=540&&PALEO.grid&&PALEO.grid(String(Math.round(ma/5)*5*1e6)),d=new Uint8ClampedArray(w*h*4),e=new Uint8ClampedArray(w*h*4),at=(x,y)=>g?g[Math.min(H-1,Math.max(0,y))*W+((x%W)+W)%W]:0;
    const mean=(x,y,r,f)=>{let s=0,n=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=1/(1+i*i+j*j);n+=k;if(f(at(x+i,y+j)))s+=k;}return s/n;},hi=new Float32Array(W*H),ic=new Float32Array(W*H),ld=new Float32Array(W*H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;hi[p]=mean(x,y,1,v=>v===4);ic[p]=mean(x,y,1,v=>v===5);ld[p]=mean(x,y,2,v=>v>=3);}
    const L=(F,x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,q=(a,b)=>F[Math.min(H-1,Math.max(0,b))*W+((a%W)+W)%W];return (q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v;};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x+.5)/U-.5,Y=(y+.5)/U-.5,n=vn(X/15,Y/9,12)*.62+vn(X/6,Y/4,30)*.38-.5,la=Math.abs(90-Y*2)+n*34;let c=la<8?[92,168,90]:la<15?[156,192,100]:la<31?[241,212,144]:la<38?[200,198,112]:la<62?[112,176,94]:[170,184,132];
      if(ma>430)c=n>.1?[226,188,140]:n>-.12?[214,170,122]:[198,150,106];if(ma>540)c=n>0?[170,112,82]:[146,92,72];const H2=L(hi,X,Y)+n*.25;if(H2>.46)c=ma>430?[186,138,100]:[208,168,112];if(L(ic,X,Y)>.45)c=[246,251,253];d.set([...c,255],(y*w+x)*4);
      const s=L(ld,X,Y);e.set([...(s>.2?[122,194,238]:s>.055?[86,168,228]:[47,138,214]),255],(y*w+x)*4);}
    TX[ma]={d,w,h};if(g)SX[ma]={d:e,w,h};}
  const tex=ma=>{if(ma<4)return TX[0];if(!TX[ma])make(ma);return TX[ma];},sea=ma=>ma<4?SX[0]:SX[ma];
  // 画素ごとの「絵の行」と「経度のずれ」を先に計算しておき、回転は列をずらすだけにする（海と陸を1回の走査で作る）
  const ED=256,ER=ED/2,mk=()=>{const c=document.createElement("canvas");c.width=c.height=ED;const g=c.getContext("2d"),i=g.createImageData(ED,ED);return {c,g,i,u:new Uint32Array(i.data.buffer)};},BL=mk(),BS=mk();let LK="",ix=null,ry=null,uo=null;
  function balls(T,S,rot,tilt){const W=T.w,H=T.h,key=tilt+","+W+","+H;if(!T.u)T.u=new Uint32Array(T.d.buffer,T.d.byteOffset,W*H);if(S&&!S.u)S.u=new Uint32Array(S.d.buffer,S.d.byteOffset,W*H);
    if(LK!==key){LK=key;const a=[],b=[],c=[],ct=Math.cos(tilt),st=Math.sin(tilt);for(let y=0;y<ED;y++)for(let x=0;x<ED;x++){let X=(x+.5-ER)/(ER-2),Y=(y+.5-ER)/(ER-2);const q=Math.hypot(X,Y);if(q>1.03)continue;if(q>.9995){X*=.9995/q;Y*=.9995/q;}const Z=Math.sqrt(Math.max(0,1-X*X-Y*Y)),v=-Y*ct+Z*st,z0=Y*st+Z*ct;
      a.push(y*ED+x);b.push(Math.min(H-1,(.5-Math.asin(Math.max(-1,Math.min(1,v)))/Math.PI)*H|0)*W);c.push((Math.atan2(X,z0)/6.283185+1.5)*W);}ix=Uint32Array.from(a);ry=Uint32Array.from(b);uo=Float32Array.from(c);}
    const off=((rot/6.283185)%1+1)%1*W,n=ix.length,tu=T.u,su=S&&S.u,lo=BL.u,so=BS.u;for(let k=0;k<n;k++){const p=ry[k]+((uo[k]+off|0)%W),i=ix[k];lo[i]=tu[p];if(su)so[i]=su[p];}
    BL.g.putImageData(BL.i,0,0);if(S)BS.g.putImageData(BS.i,0,0);}

  // ---- 影：光の向きと面の角度が一定になる線で区切った、平らな2段の影 ----
  const LD=(()=>{const l=Math.hypot(.5,.55,.67);return [-.5/l,-.55/l,.67/l];})();
  const band=c=>{const [a,b,z]=LD,u0=[z,0,-a],m=Math.hypot(...u0),u=u0.map(q=>q/m),v=[b*u[2]-z*u[1],z*u[0]-a*u[2],a*u[1]-b*u[0]],s=Math.sqrt(1-c*c),p=[];for(let i=0;i<180;i++){const t=i/180*6.28318;p.push([0,1,2].map(k=>LD[k]*c+s*(u[k]*Math.cos(t)+v[k]*Math.sin(t))));}
    let i=0;while(!(p[i][2]>0&&p[(i+179)%180][2]<=0))i++;const q=[];for(let k=0;k<180&&p[(i+k)%180][2]>0;k++)q.push(p[(i+k)%180]);const P=new Path2D();q.forEach((o,k)=>k?P.lineTo(o[0],o[1]):P.moveTo(o[0],o[1]));
    const a1=Math.atan2(q[q.length-1][1],q[q.length-1][0]),a0=Math.atan2(q[0][1],q[0][0]),mid=Math.atan2(.55,.5),T=2*Math.PI,cw=((mid-a1)%T+T)%T<((a0-a1)%T+T)%T;P.arc(0,0,1.002,a1,a0,!cw);P.closePath();return P;};
  const B1=band(.14),B2=band(-.2);

  // ---- 街（人口の多い順） ----
  const city=(()=>{const a=dec(D.city),o=[];for(let i=0;i<a.length;i+=2)o.push([a[i]/10,a[i+1]/10]);return o;})(),CV=vec(city);
  function lights(n,rot,tilt,x,y,r){const cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(tilt),st=Math.sin(tilt),o=[];for(let i=0;i<Math.min(n,city.length);i++){const a=CV[i*3],b=CV[i*3+1],c=CV[i*3+2],z0=c*cr+a*sr,X=a*cr-c*sr,Y=-b*ct+z0*st,Z=b*st+z0*ct;o.push(Z>.06?[x+X*r,y+Y*r,X*LD[0]+Y*LD[1]+Z*LD[2],i]:null);}return o;}

  // 海・陸・影までを描く。o: {rot, tilt, ma}
  function draw(g,x,y,r,o){const ma=o.ma||0,rot=o.rot,tilt=o.tilt,P=outline(ma,rot,tilt,x,y,r),T=tex(ma),S=sea(ma),q=r*ER/(ER-2),im=c=>{g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(c,x-q,y-q,q*2,q*2);};if(T)balls(T,S,rot,tilt);
    g.save();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=ma>540?"#2c6f96":"#2f8ad6";g.fill();g.clip();
    if(T&&S)im(BS.c);   // 浅い海は、岸に近いほど明るい3段
    g.fillStyle=ma>540?"#a67054":"#7ab86a";g.fill(P);if(T){g.save();g.clip(P);im(BL.c);g.restore();}
    g.lineJoin="round";g.strokeStyle="rgba(24,58,74,.6)";g.lineWidth=Math.max(.6,r*.004);g.stroke(P);
    g.translate(x,y);g.scale(r,r);g.fillStyle="rgba(18,28,92,.2)";g.fill(B1);g.fillStyle="rgba(14,20,72,.3)";g.fill(B2);g.restore();}
  // ---- 平らな世界地図（世界地図のページと同じナチュラルアース図法、1000×520） ----
  const NK=177.1665,ne=(lo,la)=>{const l=lo*R,p=la*R,a=p*p,b=a*a;return [500+NK*l*(.8707-.131979*a+b*(-.013791+b*(.003971*a-.001529*b))),260-NK*p*(1.007226+a*(.015085+b*(-.044475+.028874*a-.005916*b)))];};
  const NAMES={200:[["パンゲア",-8,24,1],["テチス海",72,2],["パンサラッサ海",-138,4]],3:[["約330万年前の石器",35.8,3.9,2],["約320万年前のルーシー",40.6,11.1,2],["約366万年前の足跡",35.2,-3.2,2]]};
  // 海岸線を平面に広げる（日付変更線と極をまたぐ形は、つながるように直す）
  const unroll=(ma,to)=>{const P=new Path2D();rings(ma).forEach(r=>{let q=[r[0]];for(let i=1;i<r.length;i++){let x=r[i][0];const p=q[i-1][0];while(x-p>180)x-=360;while(x-p<-180)x+=360;q.push([x,r[i][1]]);}
      const n=q.length,dx=q[0][0]-q[n-1][0];if(Math.abs(dx)>180){const s=q[n-1][0]>q[0][0]?1:-1,pole=s>0?90:-90;q=q.concat([[q[0][0]+360*s,q[0][1]],[q[0][0]+360*s,pole],[q[0][0],pole]]);}
      [-360,0,360].forEach(o=>{let any=q.some(p=>Math.abs(p[0]+o)<186);if(!any)return;q.forEach((p,i)=>{const a=to(p[0]+o,p[1]);i?P.lineTo(a[0],a[1]):P.moveTo(a[0],a[1]);});P.closePath();});});return P;};
  const cvOf=t=>{const c=document.createElement("canvas");c.width=t.w;c.height=t.h;const h=c.getContext("2d");h.putImageData(new ImageData(new Uint8ClampedArray(t.d),t.w,t.h),0,0);return c;};
  // 球に貼るための長方形の地図（宇宙のページの地球）
  function sheet(cv){const w=cv.width,h=cv.height,g=cv.getContext("2d"),T=tex(0),S=sea(0),P=unroll(0,(lo,la)=>[(lo+180)/360*w,(90-la)/180*h]);g.fillStyle="#2f8ad6";g.fillRect(0,0,w,h);if(S)g.drawImage(cvOf(S),0,0,w,h);g.save();g.clip(P);g.fillStyle="#7ab86a";g.fillRect(0,0,w,h);if(T)g.drawImage(cvOf(T),0,0,w,h);g.restore();g.strokeStyle="rgba(24,58,74,.6)";g.lineWidth=w/1400;g.lineJoin="round";g.stroke(P);}
  function flat(cv,ma,vis){const S=2,F=1000/(vis||1000),g=cv.getContext("2d");cv.width=1000*S;cv.height=520*S;g.scale(S,S);
    const T=tex(ma),Q=sea(ma),edge=new Path2D();for(let i=0;i<=90;i++)edge.lineTo(...ne(-180,90-i*2));for(let i=0;i<=90;i++)edge.lineTo(...ne(180,-90+i*2));edge.closePath();
    const P=unroll(ma,ne);
    // 同じ緯度では経度と x が比例するので、絵を1行ずつ横に伸ばして置く
    const rows=t=>{const c=cvOf(t);g.imageSmoothingEnabled=true;let la=90;for(let y=8;y<512;y+=.5){while(la>-90&&ne(0,la)[1]<y)la-=.05;const a=ne(-180,la)[0],b=ne(180,la)[0],sy=Math.min(t.h-1,Math.max(0,(90-la)/180*t.h|0));g.drawImage(c,0,sy,t.w,1,a,y-.25,b-a,1);}};
    g.save();g.fillStyle=ma>540?"#2c6f96":"#2f8ad6";g.fill(edge);g.clip(edge);if(Q)rows(Q);
    g.strokeStyle="rgba(255,255,255,.22)";g.lineWidth=.8;for(let lo=-150;lo<180;lo+=30){g.beginPath();for(let la=90;la>=-90;la-=3)g.lineTo(...ne(lo,la));g.stroke();}for(let la=-60;la<=60;la+=30){g.beginPath();g.moveTo(...ne(-180,la));g.lineTo(...ne(180,la));g.stroke();}
    g.save();g.clip(P);g.fillStyle="#7ab86a";g.fillRect(0,0,1000,520);if(T)rows(T);g.restore();g.strokeStyle="rgba(24,58,74,.7)";g.lineWidth=1.1;g.lineJoin="round";g.stroke(P);g.restore();
    g.strokeStyle="#1b2130";g.lineWidth=1.6;g.stroke(edge);
    const nm=NAMES[ma<4?3:Math.round(ma/5)*5]||[];nm.forEach(([t,lo,la,k],i)=>{const [x,y]=ne(lo,la);let tx=x,ty=y;g.font=`${k===1?900:700} ${(k===1?17:12.5)*F}px "Zen Kaku Gothic New","Noto Sans JP",sans-serif`;g.textAlign=k===2?"left":"center";
      if(k===2){ty=y+[6,-22,30][i]*F;tx=x+24*F;g.strokeStyle="#1b2130";g.lineWidth=1.3*F;g.beginPath();g.moveTo(x,y);g.lineTo(tx-3*F,ty-4*F);g.stroke();g.fillStyle="#d9412b";g.beginPath();g.arc(x,y,3.6*F,0,7);g.fill();g.stroke();}
      {const w=g.measureText(t).width;if(k!==2)tx=Math.max(w/2+8,Math.min(992-w/2,tx));}g.lineWidth=4*F;g.lineJoin="round";g.strokeStyle=k?"rgba(255,255,255,.92)":"rgba(20,70,130,.55)";g.strokeText(t,tx,ty);g.fillStyle=k?"#1b2130":"#fff";g.fillText(t,tx,ty);});}
  return {rings,draw,flat,sheet,lights,outline,ready:f=>{TX[0]&&SX[0]?f():(px=px?(a=>()=>{a();f();})(px):f);}};
})();
