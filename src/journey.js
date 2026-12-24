/* ---------- ① 入口：Type 0〜III のズームの旅（10のべき乗で引いていく1枚の図） ----------
   視野の大きさ（画面の半分の高さ・m）を文明の値 K から決め、地球・月・惑星・恒星・銀河を実際の距離の比で置く。
   天体の大きさだけは、見えるように最小の大きさを決めて誇張している。時代は kslider.js の KSTAGES／KSET と連動する。 */
(()=>{
  const $=id=>document.getElementById(id),box=$("jr"),cv=$("jrcv"),S=window.KSTAGES;if(!box||!cv||!S)return;
  const g=cv.getContext("2d"),NOWI=S.findIndex(s=>s[8]==="now"),still=matchMedia("(prefers-reduced-motion: reduce)");
  // K → 視野（m）
  const VIEW=[[.29,8.4e6],[.73,9.2e6],[.8,1.05e7],[1,1.35e7],[1.5,9e11],[2,5.6e12],[2.5,1.2e17],[3,6.6e20],[4,1.3e24]];
  const GROUND=[[.29,"#d6ecf6"],[.73,"#bfe3f4"],[1,"#8fd0ea"],[1.5,"#ffe08a"],[2,"#fbb92e"],[2.35,"#8a5cc0"],[2.7,"#33297f"],[3,"#2a2270"],[4,"#1c1950"]];
  const kmin=VIEW[0][0],kmax=4;
  const seg=(T,k)=>{k=Math.max(T[0][0],Math.min(T[T.length-1][0],k));for(let i=1;i<T.length;i++)if(k<=T[i][0])return [T[i-1][1],T[i][1],(k-T[i-1][0])/(T[i][0]-T[i-1][0])];};
  const span=k=>{const [a,b,f]=seg(VIEW,k);return Math.exp(Math.log(a)+(Math.log(b)-Math.log(a))*f);};
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const ground=k=>{const [a,b,f]=seg(GROUND,k),p=hex(a),q=hex(b);return p.map((v,i)=>Math.round(v+(q[i]-v)*f));};
  const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
  const L10=Math.log10;
  // 乱数は種を決めて、いつも同じ絵にする
  let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  const bg=[...Array(170)].map(()=>[R(),R(),R()]);
  const STARS=[...Array(70)].map(()=>{const a=R()*6.283,r=2e16+Math.pow(R(),.6)*2.6e17;return {x:Math.cos(a)*r,y:Math.sin(a)*r*.8,c:["#ffd98a","#ffb36b","#fff1cf","#bcd4ff","#ff8f6b"][Math.floor(R()*5)],r:2.4+R()*3.6};});
  const NEAR=[...STARS].sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y)).slice(0,26);
  const SWARM=[...Array(520)].map(()=>[R()*6.283,(R()-.5)*2,1.25+R()*.75]);
  const GALS=[...Array(34)].map(()=>{const a=R()*6.283,r=2.6e23+Math.pow(R(),.7)*1.7e24;return {x:Math.cos(a)*r,y:Math.sin(a)*r*.62,s:.5+R()*.7,t:R()*6.28};});
  // それぞれを、より内側でいちばん近い銀河とつなぐ
  GALS.forEach((o,i)=>{let b=Math.hypot(o.x,o.y);o.p=-1;GALS.forEach((q,j)=>{if(j!==i&&Math.hypot(q.x,q.y)<Math.hypot(o.x,o.y)){const d=Math.hypot(q.x-o.x,q.y-o.y);if(d<b){b=d;o.p=j;}}});});
  const AU=1.496e11,SQ=.4,PL=[["水星",.39,3,"#8d8378",1.1],["金星",.72,5,"#e9a94a",3.6],["地球",1,6,"#2f86d6",5.7],["火星",1.52,4.5,"#d0512b",2.5],["木星",5.2,13,"#c98a55",.5],["土星",9.5,11,"#e2bd74",3.9],["天王星",19.2,8,"#5fb9c4",5.6],["海王星",30,8,"#3f62c9",2.3]];
  const pp=i=>{const p=PL[i];return [Math.cos(p[4])*p[1]*AU,Math.sin(p[4])*p[1]*AU*SQ];};
  const SUN=[0,0],EARTH=pp(2),GAL=[-2.1e20,-1.0e20];
  const phone=matchMedia("(max-width: 767px)");let wide=true,W=0,H=0,dpr=1,cx=0,cy=0,K=.73,idx=NOWI,tw=null,vis=true,on=false,raf=0;
  // ---- 地球（正射投影）。地図は PALEOMAP の格子を明るい色に塗り直す ----
  const ER=130,ED=ER*2,ec=document.createElement("canvas");ec.width=ec.height=ED;const eg=ec.getContext("2d"),eimg=eg.createImageData(ED,ED);
  const maps={};let lonlat=null;
  function tex(ma){if(maps[ma])return maps[ma];if(typeof PALEO==="undefined")return null;const c=document.createElement("canvas");
    PALEO.render(ma,c,undefined,null,null);const x=c.getContext("2d").getImageData(0,0,c.width,c.height),d=x.data;const land=[];let h=0;
    for(let p=0;p<d.length;p+=4){const [r,gg,b]=[d[p],d[p+1],d[p+2]],sea=b>r+18&&b>gg-6;let o;
      if(sea){const f=Math.min(1,Math.max(0,(b-90)/110));o=[30+f*70,120+f*62,196+f*28];}
      else if(r>205&&gg>210)o=[247,251,253];else {const dry=Math.min(1,Math.max(0,(r-88)/50));o=[88+dry*140,164+dry*22,84+dry*22];if(ma>3000)o=[176,140,110];}
      d[p]=o[0];d[p+1]=o[1];d[p+2]=o[2];if(!sea&&r<200&&((h=Math.sin(p*12.9898)*43758.5453,h-Math.floor(h))<.021)){const la=1.5708-Math.floor(p/4/c.width)/c.height*3.1416;if(la>-1.05&&la<1.13&&(la<.95||p%3===0))land.push([((p/4)%c.width)/c.width*6.283-3.1416,la,(p*7919%997)/997]);}}
    return maps[ma]={d,w:c.width,h:c.height,land};}
  function sphere(T,rot){if(!lonlat){lonlat=new Float32Array(ED*ED*3).fill(9);for(let y=0;y<ED;y++)for(let x=0;x<ED;x++){const X=(x+.5-ER)/ER,Y=(y+.5-ER)/ER,r2=X*X+Y*Y;if(r2>1)continue;const Z=Math.sqrt(1-r2),t=.32,Y2=Y*Math.cos(t)-Z*Math.sin(t),Z2=Y*Math.sin(t)+Z*Math.cos(t);const q=(y*ED+x)*3;
      lonlat[q]=Math.atan2(X,Z2);lonlat[q+1]=(Math.asin(Math.max(-1,Math.min(1,Y2)))/Math.PI+.5);const l=X*-.5+Y*-.55+Z*.67;lonlat[q+2]=l>.12?1.04:l>-.18?.84:.62;}}
    const o=eimg.data;for(let i=0;i<ED*ED;i++){const a=lonlat[i*3];if(a===9){o[i*4+3]=0;continue;}let u=((a+rot)/6.28318+.5)%1;if(u<0)u++;const s=lonlat[i*3+2],p=(Math.min(T.h-1,lonlat[i*3+1]*T.h|0)*T.w+(u*T.w|0))*4;
      o[i*4]=T.d[p]*s;o[i*4+1]=T.d[p+1]*s;o[i*4+2]=T.d[p+2]*(s<1?s+.05:s);o[i*4+3]=255;}
    eg.putImageData(eimg,0,0);}
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
  function ball(x,y,r,c){disc(x,y,r,c);if(r<4)return;g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.fillStyle="rgba(30,20,60,.22)";g.beginPath();g.arc(x,y,r*1.02,0,7);g.arc(x-r*.42,y-r*.42,r*1.18,0,7,true);g.fill("evenodd");g.restore();}
  let boxes=[];
  function tag(t,x,y,al,big){if(al<=.03)return;g.font=`700 ${big?15:13}px "Zen Kaku Gothic New","Noto Sans JP",sans-serif`;const w=g.measureText(t).width,b=[x-w/2-3,y-14,x+w/2+3,y+5];
    if(b[0]<4||b[2]>W-4||b[1]<4||b[3]>H-52||boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]))return;boxes.push(b);
    const nt=night(K);g.globalAlpha=al;g.textAlign="center";g.lineWidth=4;g.lineJoin="round";g.strokeStyle=nt?"rgba(36,28,96,.85)":"rgba(255,255,255,.8)";g.strokeText(t,x,y);g.fillStyle=nt?"#fff":"#1b2130";g.fillText(t,x,y);g.globalAlpha=1;}
  const night=k=>k>2.3||S[idx][8]==="pre"&&!tw;
  // ---- 銀河（1度だけ描いて使い回す） ----
  const gs=document.createElement("canvas");gs.width=gs.height=720;{const q=gs.getContext("2d");q.translate(360,360);
    for(let i=0;i<5200;i++){const arm=i%4,r=Math.pow(R(),.62),a=arm*1.5708+Math.log(1+r*9)*2.05+(R()-.5)*(.55-.25*r);const x=Math.cos(a)*r*340,y=Math.sin(a)*r*340,z=1+R()*2.4;
      q.fillStyle=["#ffe3a3","#ffc65c","#ffffff","#a9b8ff","#ff9e7a"][Math.floor(R()*5)];q.globalAlpha=.45+R()*.5;q.beginPath();q.arc(x,y,z,0,7);q.fill();}
    q.globalAlpha=1;const d=q.createRadialGradient(0,0,0,0,0,340);d.addColorStop(0,"rgba(255,205,130,.55)");d.addColorStop(.5,"rgba(176,140,230,.26)");d.addColorStop(1,"rgba(140,120,230,0)");q.fillStyle=d;q.beginPath();q.arc(0,0,340,0,7);q.fill();const c=q.createRadialGradient(0,0,0,0,0,120);c.addColorStop(0,"#fff6da");c.addColorStop(.35,"#ffd98a");c.addColorStop(1,"rgba(255,190,90,0)");q.fillStyle=c;q.beginPath();q.arc(0,0,120,0,7);q.fill();}
  function galaxy(x,y,r,rot,al){g.save();g.globalAlpha=al;g.translate(x,y);g.scale(1,.58);g.rotate(rot);g.drawImage(gs,-r,-r,r*2,r*2);g.restore();g.globalAlpha=1;}

  function drawEarth(x,y,r,t,k,ma){if(x+r*2<0||x-r*2>W||y+r*2<0||y-r*2>H)return;if(r<14){ball(x,y,r,"#2f86d6");return;}
    const T=tex(ma||0),rot=1.75-t*.045;disc(x,y,r*1.05,"rgba(255,255,255,.55)");
    if(T){sphere(T,rot);g.imageSmoothingQuality="high";g.drawImage(ec,x-r,y-r,r*2,r*2);}else ball(x,y,r,"#2f86d6");
    if(ma||!T)return;
    // 人のエネルギー：街の灯り → 惑星全体の電力網
    const lit=k<.35?.02:k<.73?.05+sm(.35,.73,k)*.33:.38+sm(.73,1,k)*.62,n=Math.floor(T.land.length*lit),pts=[];
    for(let i=0;i<T.land.length&&pts.length<n;i++){const [lo,la,b]=T.land[(i*37)%T.land.length],a=lo-rot,cl=Math.cos(la);const X=cl*Math.sin(a),Z0=cl*Math.cos(a),Y0=-Math.sin(la),Y=Y0*Math.cos(.32)+Z0*Math.sin(.32),Z=-Y0*Math.sin(.32)+Z0*Math.cos(.32);pts.push(Z>.08?[x+X*r,y+Y*r,b]:null);}
    if(k>.82){g.strokeStyle=`rgba(226,92,20,${sm(.82,1,k)*.55})`;g.lineWidth=1.2;g.beginPath();let pv=null;pts.forEach(p=>{if(p&&pv&&Math.hypot(p[0]-pv[0],p[1]-pv[1])<r*.5){g.moveTo(pv[0],pv[1]);g.lineTo(p[0],p[1]);}if(p)pv=p;});g.stroke();}
    pts.forEach(p=>{if(!p)return;const q=1.3+p[2]*1.5;disc(p[0],p[1],q+1,"#d9480f");disc(p[0],p[1],q,"#ffdf5e");});
    if(k>=.65){const ns=Math.floor(8+sm(.65,1,k)*46);for(let i=0;i<ns;i++){const a=i*2.4+t*.18*(1+i%3*.3),o=r*(1.13+(i%4)*.05),inc=.32+(i%5)*.13,X=Math.cos(a)*o,Y=Math.sin(a)*o*inc;if(Math.sin(a)<0&&Math.hypot(X,Y)<r)continue;g.fillStyle="#1b2130";g.fillRect(x+X-5,y+Y-1.5,10,3);g.fillStyle="#fff";g.fillRect(x+X-2.2,y+Y-2.6,4.4,5.2);g.strokeStyle="#1b2130";g.lineWidth=1;g.strokeRect(x+X-2.2,y+Y-2.6,4.4,5.2);}}
    if(k>=.84){const a=sm(.84,1,k),rx=r*1.42,ry=r*.3;g.globalAlpha=a;g.lineWidth=Math.max(3,r*.035);g.strokeStyle="#d9412b";g.beginPath();g.ellipse(x,y,rx,ry,-.16,0.12,Math.PI-.12);g.stroke();
      [.6,1.35,2.2].forEach(b=>{const px=x+Math.cos(-.16)*Math.cos(b)*rx-Math.sin(-.16)*Math.sin(b)*ry,py=y+Math.sin(-.16)*Math.cos(b)*rx+Math.cos(-.16)*Math.sin(b)*ry;disc(px,py,r*.045,"#fff");g.lineWidth=2;g.strokeStyle="#1b2130";g.stroke();});g.globalAlpha=1;tag("軌道リング",x-r*1.12,y+r*.62,a);}
  }
  function drawPre(i,t){const m=(wide?Math.min(W*.5,H*.84):Math.min(W,H)),r=m*.36;
    if(i===0){for(let q=6;q>0;q--)disc(cx,cy,m*.09*q*(1+.03*Math.sin(t+q)),["#fff7dc","#ffe08a","#ffbd3f","#f5822e","#d9412b","#7b2d86"][q-1]+(q>4?"cc":""));bg.forEach(([x,y,b],j)=>{const d=(t*.1+b)%1,a=x*6.283;disc(cx+Math.cos(a)*d*m*.75,cy+Math.sin(a)*d*m*.75,1.5+y*2.5,"#ffe9b0");});}
    else if(i===1){[[0,0,.62],[-.5,-.42,.26],[.55,-.4,.3],[-.52,.44,.3],[.5,.46,.22]].forEach(([x,y,s],j)=>galaxy(cx+x*m,cy+y*m*.9,s*m*.6,t*.03+j,1));}
    else if(i===2){for(let q=1;q<6;q++){g.strokeStyle="rgba(255,200,130,.35)";g.lineWidth=5;g.beginPath();g.ellipse(cx-r*.7,cy,r*.55*q,r*.16*q,0,0,7);g.stroke();}disc(cx-r*.7,cy,r*.5,"#ffbd3f");disc(cx-r*.7,cy,r*.38,"#fff1b8");ball(cx+r*.75,cy+r*.1,r*.6,"#b8371a");for(let j=0;j<22;j++){const [x,y,b]=bg[j],a=x*6.28;disc(cx+r*.75+Math.cos(a)*y*r*.5,cy+r*.1+Math.sin(a)*y*r*.5,2+b*6,"#ff9a3d");}}
    else drawEarth(cx,cy,r,t,.2,i===3?3600:i===4?200:3);}
  function draw(t){if(!W)return;const k=K,s=S[idx],pre=s[8]==="pre"&&!tw;boxes=[];const c=pre?[42,34,112]:ground(k),nt=night(k);
    g.fillStyle=`rgb(${c})`;g.fillRect(0,0,W,H);
    if(nt)bg.forEach(([x,y,b])=>{if(wide&&x<.42||wide&&y>.78&&x<.64)return;g.globalAlpha=.3+b*.6;disc(x*W,y*H,.7+b*1.3,"#fff");});g.globalAlpha=1;
    if(pre){drawPre(idx,t);return;}
    const V=span(k),lv=L10(V),half=(wide?Math.min(H*.86,W*.6):Math.min(H,W))/2,p=half/V;
    // カメラ：地球 → 太陽 → 銀河の中心
    const w1=sm(10.2,11.5,lv),w2=sm(17.6,20.4,lv),X=EARTH[0]*(1-w1)+GAL[0]*w2,Y=EARTH[1]*(1-w1)+GAL[1]*w2;
    const P=(x,y)=>[cx+(x-X)*p,cy+(y-Y)*p];
    // 超銀河団：銀河とワームホール網
    if(lv>21.6){const a=sm(21.8,23.4,lv),m=P(...GAL),q=GALS.map(o=>[...P(GAL[0]+o.x,GAL[1]+o.y),o]);const net=sm(3.4,4,k);
      if(net>0){g.lineWidth=2;q.forEach(([x,y,o],i)=>{const [x0,y0]=o.p<0?m:q[o.p];g.strokeStyle=`rgba(125,220,235,${.6*net})`;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x+x0)/2,(y+y0)/2-34,x,y);g.stroke();const f=(t*.2+i*.13)%1,u=1-f;disc(u*u*x0+2*u*f*(x+x0)/2+f*f*x,u*u*y0+2*u*f*((y+y0)/2-34)+f*f*y,2.6,"#fff");});}
      q.forEach(([x,y,o])=>galaxy(x,y,Math.max(9,34*o.s),o.t+t*.02,a));galaxy(m[0],m[1],34,t*.02,a*(1-sm(20.6,22,0)));tag("天の川銀河",m[0],m[1]+42,a,1);}
    // 天の川銀河
    if(lv>18){const [x,y]=P(...GAL),r=5.2e20*p;if(r>6&&r<W*40){const a=sm(18.2,20,lv)*(r<40?sm(6,40,r):1);galaxy(x,y,r,t*.012,a);
        const col=sm(2.7,3,k)*(1-sm(3.3,3.8,k));if(col>0){NEAR.concat(STARS).forEach((o,i)=>{const an=i*2.4,d=Math.sqrt((i+1)/97)*r*.93,q=[x+Math.cos(an)*d,y+Math.sin(an)*d*.58];g.globalAlpha=col;disc(q[0],q[1],4.2,"#d9412b");disc(q[0],q[1],2.4,"#ffdf5e");});g.globalAlpha=1;tag("文明が使う恒星（イメージ）",x+r*.1,y-r*.62,col);}
        const [sx,sy]=P(0,0);if(lv>19.4&&lv<21.6){g.strokeStyle="#fff";g.lineWidth=2.5;g.beginPath();g.arc(sx,sy,9,0,7);g.stroke();disc(sx,sy,3,"#fff");tag("太陽系はここ",sx,sy+27,1,1);}}}
    // 近くの恒星（位置はイメージ）
    if(lv>14.6&&lv<20.3){const a=sm(14.8,16.4,lv)*(1-sm(19,20.2,lv)),z=Math.min(1,1.2-sm(17.4,19.6,lv));const [x0,y0]=P(0,0);
      const net=sm(2.2,2.5,k);if(net>0){g.globalAlpha=a*net;g.lineWidth=2;g.strokeStyle="#ffc65c";NEAR.forEach((o,i)=>{const [x,y]=P(o.x,o.y),b=i%3?P(NEAR[Math.floor(i/3)].x,NEAR[Math.floor(i/3)].y):[x0,y0];g.beginPath();g.moveTo(...b);g.lineTo(x,y);g.stroke();});}
      g.globalAlpha=a;STARS.forEach(o=>{const [x,y]=P(o.x,o.y);if(x<-20||x>W+20||y<-20||y>H+20)return;if(net>0&&NEAR.includes(o)){g.strokeStyle="#ffdf5e";g.lineWidth=2;g.beginPath();g.arc(x,y,(o.r+6)*z,0,7);g.stroke();}disc(x,y,o.r*z+1,o.c);});g.globalAlpha=1;
      if(lv<18.4){disc(x0,y0,7,"#ffbd3f");tag("太陽",x0,y0+26,a,1);}}
    // オールトの雲
    if(lv>14&&lv<17.2){const [x,y]=P(0,0),r=7.5e15*p,a=sm(14.2,15,lv)*(1-sm(16.4,17,lv));if(r>10){g.globalAlpha=a*.7;for(let i=0;i<220;i++){const an=i*2.4,q=r*(.8+(i%7)*.05);disc(x+Math.cos(an)*q,y+Math.sin(an)*q,1.5,"#fff");}g.globalAlpha=1;tag("オールトの雲（推定）",x,y-r-8,a);}}
    // 太陽系
    if(lv>10&&lv<16){const [x,y]=P(0,0),a=1-sm(14.2,15.6,lv),t0=Math.max(6.96e8*p,(k<1.7?26:40)*(lv>12?1-sm(13,14.6,lv)*.75:1)*Math.min(1,half/230));g.globalAlpha=a;
      PL.forEach((q,i)=>{const o=q[1]*AU*p;if(o<t0*2.05&&k>1.62||o<t0+7||o>W*3)return;g.strokeStyle="rgba(120,66,0,.42)";g.lineWidth=1.4;g.beginPath();g.ellipse(x,y,o,o*SQ,0,0,7);g.stroke();});
      if(x>-t0*3&&x<W+t0*3){disc(x,y,t0*1.35,"rgba(255,246,205,.55)");disc(x,y,t0*1.15,"#ffe58a");disc(x,y,t0,k>1.9?"#f58a1f":"#ff9d1f");disc(x-t0*.12,y-t0*.14,t0*.74,"#ffc23d");}
      const sw=sm(1.62,2.02,k);if(sw>0){const n=Math.floor(SWARM.length*sw);for(let i=0;i<n;i++){const [an,v,d]=SWARM[i],aa=an+t*.16/d,X2=x+Math.cos(aa)*t0*d,Y2=y+Math.sin(aa)*t0*d*.38+v*t0*.78*Math.cos(v*1.1),z=2+t0*.035;if(Math.sin(aa)<0&&Math.hypot(X2-x,Y2-y)<t0)continue;g.fillStyle=i%4?"#7a1f12":"#d9412b";g.beginPath();g.moveTo(X2-z,Y2);g.lineTo(X2-z*.2,Y2-z*.8);g.lineTo(X2+z,Y2-z*.1);g.lineTo(X2+z*.2,Y2+z*.8);g.fill();}}
      if(k>1.05&&lv<14)tag(sw>.3?"太陽とダイソン・スウォーム":"太陽",x,y+t0*(sw>.3?2:1.35)+20,a,1);
      PL.forEach((q,i)=>{const o=q[1]*AU*p;if(o<t0*2.05&&k>1.62||o<t0+7||o>W*3||i===2&&lv<11)return;const [x2,y2]=P(...pp(i)),r=q[2]*Math.min(1,half/260);if(i===5){g.strokeStyle="#a8783a";g.lineWidth=3;g.beginPath();g.ellipse(x2,y2,r*1.9,r*.6,-.3,0,7);g.stroke();}g.globalAlpha=a;ball(x2,y2,r,q[3]);
        if(k>1.3&&k<2.1&&i>0){disc(x2+r+5,y2-r,2,"#7a1f12");disc(x2-r-4,y2+3,1.6,"#7a1f12");}tag(q[0],x2,y2-r-8,o>34?a:0);g.globalAlpha=a;});g.globalAlpha=1;}
    // 地球と月
    if(lv<11.2){const [x,y]=P(...EARTH),r=6.37e6*p;const mo=3.84e8*p;if(lv>7.9){const a=sm(7.9,8.5,lv)*(1-sm(9.8,10.6,lv));g.globalAlpha=a;g.strokeStyle="rgba(27,33,48,.5)";g.lineWidth=1.5;g.setLineDash([5,5]);g.beginPath();g.ellipse(x,y,mo,mo*.5,0,0,7);g.stroke();g.setLineDash([]);const mx=x+Math.cos(-.6)*mo,my=y+Math.sin(-.6)*mo*.5;ball(mx,my,Math.max(5,1.74e6*p),"#b9b4aa");tag("月",mx,my-12,a);g.globalAlpha=1;}
      drawEarth(x,y,Math.max(r,5),t,k);if(lv>8.2)tag("地球",x,y+Math.max(r,5)+20,1-sm(10.4,11,lv),1);}
    ruler(V/half,nt);}
  // ものさし：1・2・5 のきりのよい長さ
  const len=m=>{const f=(v,u)=>v>=1e8?`${+(v/1e8).toPrecision(2)}億${u}`:v>=1e4?`${+(v/1e4).toPrecision(2)}万${u}`:`${+v.toPrecision(2)}${u}`;return m<9.46e14?f(m/1000,"km"):f(m/9.46e15,"光年");};
  function ruler(mpp,nt){const unit=mpp*90<9.46e14?1000:9.46e15;const want=mpp*Math.min(150,W*.32)/unit,e=10**Math.floor(L10(want)),n=[5,2,1].find(v=>v*e<=want)||1,w=n*e*unit/mpp;const x=wide?W-w-28:W-w-16,y=H-20;
    g.strokeStyle=g.fillStyle=nt?"#fff":"#1b2130";g.lineWidth=2.5;g.beginPath();g.moveTo(x,y-6);g.lineTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y-6);g.stroke();g.font='700 13px "Zen Kaku Gothic New","Noto Sans JP",sans-serif';g.textAlign="right";g.fillText(len(n*e*unit),x+w,y-12);}
  // ---- 動き：視野の桁数に合わせた時間で、一定の速さに見えるように引いていく ----
  const U=k=>L10(span(k))+k*1.6;const inv=u=>{let a=kmin,b=kmax;for(let i=0;i<32;i++){const m=(a+b)/2;U(m)<u?a=m:b=m;}return (a+b)/2;};
  function fly(k){k=Math.max(kmin,Math.min(kmax,k));if(still.matches||!on){K=k;tw=null;paint();return;}const a=U(K),b=U(k);if(Math.abs(a-b)<.001){K=k;return;}tw={a,b,k,t0:performance.now(),d:Math.min(4200,900+Math.abs(b-a)*300)};}
  let last=0;function loop(now){raf=0;if(!on)return;if(tw){const f=Math.min(1,(now-tw.t0)/tw.d),e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;K=inv(tw.a+(tw.b-tw.a)*e);if(f>=1){K=tw.k;tw=null;}range.value=K;theme();}
    if(tw||now-last>42){last=now;draw(now/1000);}if(!still.matches||tw)raf=requestAnimationFrame(loop);}
  const paint=()=>{if(on)draw(still.matches?4:performance.now()/1000);};
  const sync=()=>{const v=(!location.hash||location.hash==="#overview")&&vis&&!document.hidden;if(v&&!on){on=true;if(!raf)raf=requestAnimationFrame(loop);}else if(!v)on=false;if(!v&&(location.hash&&location.hash!=="#overview"))stop();};
  function theme(){box.classList.toggle("night",night(K));box.style.setProperty("--jg",`rgb(${S[idx][8]==="pre"&&!tw?"42,34,112":ground(K)})`);}
  new ResizeObserver(()=>{const r=cv.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);wide=!phone.matches;cx=wide?W*.7:W/2;cy=wide?H*.44:H*.49;paint();}).observe(cv);
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;sync();}).observe(cv);
  document.addEventListener("visibilitychange",sync);window.addEventListener("hashchange",sync);
  // ---- 操作 ----
  const range=$("jrk"),tabs=$("jrtabs"),tour=$("jrtour");let tm=0;
  const IX=[NOWI,...[1,2,3,4].map(k=>S.findIndex(s=>s[0]===k))];
  tabs.innerHTML=[["0.73","いまの地球"],["I","惑星文明"],["II","恒星文明"],["III","銀河文明"],["IV","超銀河団"]].map(([a,b],i)=>`<button type="button" data-i="${IX[i]}"><b>${a}</b><span>${b}</span></button>`).join("");
  tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(b){stop();KSET(+b.dataset.i,{from:"journey"});}});
  range.min=kmin;range.max=kmax;range.value=.73;
  range.addEventListener("input",()=>{stop();tw=null;K=+range.value;theme();paint();});
  range.addEventListener("change",()=>{let b=0;S.forEach((s,i)=>{if(s[8]!=="pre"&&(S[b][8]==="pre"||Math.abs(s[0]-K)<Math.abs(S[b][0]-K)))b=i;});if(b===idx)fly(S[b][0]);else KSET(b,{from:"journey"});});
  function stop(){if(!tm)return;clearTimeout(tm);tm=0;tour.textContent="Type IIIまで旅する";tour.setAttribute("aria-pressed","false");}
  tour.addEventListener("click",()=>{if(tm){stop();return;}const last=S.findIndex(s=>s[0]===3);let i=NOWI;tour.textContent="旅を止める";tour.setAttribute("aria-pressed","true");KSET(i,{from:"journey"});
    const next=()=>{i++;if(i>last){stop();return;}KSET(i,{from:"journey"});tm=setTimeout(next,6200);};tm=setTimeout(next,1200);});
  function pick(i){const was=S[idx][8]==="pre";idx=i;const s=S[i];tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.i===i)));
    if(s[8]==="pre"){tw=null;K=kmin;}else if(was){K=s[0];tw=null;}else fly(s[0]);range.value=K;theme();paint();}
  window.addEventListener("k-stage",e=>pick(e.detail));window.addEventListener("k-picked",e=>{if(e.detail.from!=="journey")stop();});
  window.JOURNEY={at:(k,t)=>{K=k;tw=null;theme();draw(t||4);}};
  pick(window.KERA?KERA.i:NOWI);sync();
})();
