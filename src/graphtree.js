/* ---------- 系統樹を「木」の形で描く（下から上へ時代が進む） ----------
   1分野＝1本の木（「すべて」は16分野を1本にまとめた木）。縦＝時代、点と名前＝節目の要素、葉＝調べた・発明した・楽しんだことの1つ1つ。
   葉は種類ごとの枝（映画・本・乗り物…）に、年の高さで付ける。重要なものほど枝の近く、同じ年の数が多いほど横に茂る。年が分からないものは地面の落ち葉。
   同じ時代は、ゆるい山なりの線（年輪）でそろえる。上ほど横に広がるので、枝が斜め上へ開く。
   描く所は3枚：cb＝空・地面・枝（canvas）、cl＝葉（canvas）、svg＝名前と年の目盛り。動かしている間は canvas を画像のまま動かし、止まったら描き直す。 */
window.GTREE=(()=>{
  const BIN=8,INK="#3b2a20",AXW=52,TY0=-3000,TY1=2031;
  let CW=5,CH=2.9,KMAX=27; // 葉1枚の広さ（葉の少ない木では大きくする）と、拡大の限度
  const KL={alive:["#cfe8b8","#8fbf6a","#4f9a45","#79b84f"],fade:["#f7e3a6","#dcb556","#d99a2b","#e8bd4f"],fut:["#dff3ee","#8fcfc0","#5fb8a6","#9ad9cb"]};
  const FONT='"Zen Kaku Gothic New","Noto Sans JP",sans-serif';
  let S=null,home=true,F0=null,k=1,tx=0,ty=0,vw=0,vh=0,fitK=1,g0=1e9,raf=0,labK=0,anim=0,flyId=0,svg=null,cb,cl,xb,xl,O=null,sel=null,pk=null,HB=[],LB=[];
  let C=null,mx=0,my=0,dpr=1,cost=99,idle=0; // C＝canvas に描いたときの表示位置
  const tw=s=>{let n=0;for(let i=0;i<s.length;i++)n+=s.charCodeAt(i)>255?14:8;return n;};
  let thin=1;const wid=c=>(1.8+2.3*Math.pow(c,.56))*thin,clampv=(a,b,v)=>v<a?a:v>b?b:v,rnd=(i,s)=>{const x=Math.sin(i*12.9898+s*78.233)*43758.5453;return x-Math.floor(x);};
  const num=n=>n.toLocaleString("ja-JP");
  /* 時代→高さ（0〜1）。年の目盛り・節目の数・葉の数を混ぜて、混む時代を広げる */
  function clock(ns,cats,seg){
    const cdf=L=>{const n=L.length,Y=new Float64Array(n+1),Q=new Float64Array(n+1);let c=0;L.forEach(([y,v],i)=>{Y[i]=y;Q[i]=c;c+=v;});Y[n]=L[n-1][0]+1;Q[n]=c;
      return y=>{if(y<=Y[0])return 0;if(y>=Y[n])return 1;let a=0,b=n;while(b-a>1){const m=(a+b)>>1;Y[m]<=y?a=m:b=m;}return(Q[a]+(Q[b]-Q[a])*(y-Y[a])/(Y[b]-Y[a]))/c;};};
    const cn={},hs=new Map();ns.forEach(n=>cn[n.b]=(cn[n.b]||0)+1);cats.forEach(c=>c.hist.forEach(([y,v])=>hs.set(y,(hs.get(y)||0)+v)));
    const N=cdf(Object.entries(cn).map(([y,v])=>[+y,v]).sort((a,b)=>a[0]-b[0])),L=hs.size?cdf([...hs].sort((a,b)=>a[0]-b[0])):()=>0,w=hs.size?[.15,.33,.52]:[.22,.78,0];
    const lo=Math.min(...ns.map(n=>n.b)),lin=seg(lo),sp=Math.max(1e-6,seg(1e9)-lin),g=y=>w[0]*Math.max(0,seg(y)-lin)/sp+w[1]*N(y)+w[2]*L(y);
    const T=new Float64Array(TY1-TY0+1);for(let y=TY0;y<=TY1;y++)T[y-TY0]=g(y);
    return y=>y>=TY0&&y<=TY1&&Number.isInteger(y)?T[y-TY0]:g(y);}
  const box=(a,i0,i1,r)=>{const P=new Float64Array(i1-i0+2),s=new Float32Array(a.length);for(let i=i0;i<=i1;i++)P[i-i0+1]=P[i-i0]+a[i];for(let i=i0;i<=i1;i++){const p=Math.max(i0,i-r),q=Math.min(i1,i+r);s[i]=(P[q-i0+1]-P[p-i0])/(q-p+1);}return s;};
  // 行ごとの葉の枚数の見積もり（1年に集まりすぎる所は上下へならす）
  function rowsOf(c,U,y0,y1){const i0=Math.floor(y0/CH),i1=Math.max(i0+1,Math.floor(y1/CH)),a=new Float32Array(i1+2);
    for(const[y,v]of c.hist){const p=clampv(y0,y1-.1,U(y)),q=clampv(p+.05,y1,U(y+1)),i=Math.floor(p/CH),j=Math.floor(q/CH);if(i===j){a[i]+=v;continue;}const d=v/(q-p);for(let r=i;r<=j;r++)a[r]+=d*Math.max(0,Math.min(q,(r+1)*CH)-Math.max(p,r*CH));}
    // 茂みの幅の上限（平均の何倍か）。超える所は、上下の行へ広げる（年は少しずれるが、葉には正しい年を書く）
    const z=CW/5,lim=2*Math.max(15*z,2.6*c.n*CW*CH/Math.max(40,y1-y0)/2+12*z)/CW;let w=8,s=box(a,i0,i1,w);const mx=()=>{let m=0;for(let i=i0;i<=i1;i++)if(s[i]>m)m=s[i];return m;};while(mx()*1.15>lim&&w<400){w=Math.ceil(w*1.5);s=box(a,i0,i1,w);}
    const cap=new Float32Array(a.length);for(let i=i0;i<=i1;i++)cap[i]=Math.min(s[i]*1.3+2,Math.max(lim,s[i]*1.08+1));return{i0,i1,a,s,cap};}
  
  const twig=(o,y)=>{const t=clampv(0,1,(y-o.y)/Math.max(1,o.end-o.y));return 1.2+Math.max(0,wid(o.c)/thin*Math.min(1,thin*1.6)*.8-1.2)*Math.pow(1-t,.8);};
  /* 配置：子の枝は、生まれたときは親のすぐ隣。あとから生まれた枝がその間に割り込むので、古い枝ほど外へ押し出されて広がる。
     高さ（時代）ごとに、そのとき生きている枝を左から順にすき間なく並べ、上下にならして、なめらかに曲がる枝にする（枝どうしは交わらない） */
  function layout(f,ns,cats,H,g){
    const lv=cats.length>0,all=!!f.all,BASE=lv?Math.max(120,.13*H):150,U=y=>BASE+H*g(y),ids=new Map(ns.map(n=>[n.id,n]));
    const V=new Map(ns.map(n=>[n.id,{n,kids:[],w:Math.max(tw(n.name),44)}])),root={n:null,kids:[],y:0,w:0,s:1};
    cats.forEach(c=>V.set(c.key,{n:{id:c.key,name:c.name,b:c.b0,p:c.hk},cat:c,kids:[],w:0}));
    const upN=p=>{while(p&&!ids.has(p.id))p=p.p&&f.map[p.p];return p||null;};
    V.forEach(o=>{let q=null;if(o.cat){q=o.cat.hk?V.get(o.cat.hk)||(f.map[o.cat.hk]?V.get(upN(f.map[o.cat.hk])?.id):null):null; // 葉の始まりより若い枝からは生えない：先祖へさかのぼる
        while(q&&q.n.b>o.n.b&&!q.n.field){const p=q.cat?(q.cat.hk&&V.get(q.cat.hk)):(q.n.p&&upN(f.map[q.n.p])&&V.get(upN(f.map[q.n.p]).id));q=p||null;}
        if(!q&&all)q=V.get("@"+o.cat.fk);}
      else{const p=o.n.p&&upN(f.map[o.n.p]);q=p&&p!==o.n?V.get(p.id):null;}
      o.par=q&&q!==o?q:root;o.par.kids.push(o);});
    const count=o=>o.c=(o.cat?1+o.cat.n/900:o.n?1:0)+o.kids.reduce((s,c)=>s+count(c),0);count(root);
    let top=0;const gap=all?9:lv?20:34,setY=(o,py)=>{if(o.n)o.y=Math.max(U(o.n.b),py+(o.par===root?(all?6:34):gap));o.end=o.cat?Math.max(U(o.cat.b1+1)+4,o.y+20):o.y;top=Math.max(top,o.end);o.kids.forEach(c=>setY(c,o.y));o.kids.forEach(c=>{o.end=Math.max(o.end,c.y-8);});};setY(root,0);
    const NB=Math.ceil((top+60)/BIN)+1,bi=y=>clampv(0,NB-1,Math.floor(y/BIN)),z=lv&&!all?1.12:1;
    const all_=[root,...V.values()];
    all_.forEach(o=>{const a=o.a=new Float32Array(NB),b=o.b=new Float32Array(NB);
      if(o.cat){const R=o.R=rowsOf(o.cat,U,o.y,o.end),h=o.hw=new Float32Array(NB);for(let r=R.i0;r<=R.i1;r++){const v=Math.min(Math.max(R.a[r],R.s[r]),R.cap[r]),i=bi(r*CH);h[i]=Math.max(h[i],(v/2+Math.min(1,v)*.9)*CW+twig(o,r*CH)/2);}
        for(let i=bi(o.y);i<=bi(o.end+4);i++)a[i]=b[i]=Math.max(h[i],2.4)+(all?1.2:4);}
      else{const t=wid(o.c)/2+(all?1.1:5);for(let i=bi(o.y);i<=bi(o.end);i++)a[i]=b[i]=t;
        if(o.n&&!all){const L=(o.w+14)*z;for(let i=bi(o.y-34);i<=bi(o.y+38);i++){a[i]=Math.max(a[i],12);b[i]=Math.max(b[i],12);}o.lab=[bi(o.y-34),bi(o.y+38),L];}
        else if(o.n)for(let i=bi(o.y-8);i<=bi(o.y+8);i++){a[i]=Math.max(a[i],2.6);b[i]=Math.max(b[i],2.6);}}
      o.own=0;for(let i=0;i<NB;i++)o.own+=a[i]+b[i];});
    const mass=o=>o.mass=o.own+(o.lab?o.lab[2]*9:0)+o.kids.reduce((s,c)=>s+mass(c),0);mass(root);
    const seq=[],walk=o=>{let l=0,r=0;const L=[],R=[];[...o.kids].sort((p,q)=>q.y-p.y||p.c-q.c).forEach(c=>{const left=l===r?o.s<0:l<r;c.s=left?-1:1;(left?L:R).push(c);if(left)l+=c.mass;else r+=c.mass;});L.reverse().forEach(walk);seq.push(o);R.forEach(walk);};walk(root);
    seq.forEach(o=>{if(o.lab){const[p,q,L]=o.lab,t=o.s<0?o.a:o.b;for(let i=p;i<=q;i++)t[i]=Math.max(t[i],L);}});
    // 名前の分の幅は、上下へゆっくり細らせる（枝が左右に揺れないように）
    if(!all)seq.forEach(o=>{if(o.cat)return;for(const t of[o.a,o.b]){for(let i=1;i<NB;i++)t[i]=Math.max(t[i],t[i-1]*.93-.2);for(let i=NB-2;i>=0;i--)t[i]=Math.max(t[i],t[i+1]*.8-.5);}});
    // 高さごとに左から詰めて並べる
    const E=seq.length,x=new Float32Array(NB);let xa=0,xz=0;const wd=new Float32Array(NB);seq.forEach(o=>{for(let i=0;i<NB;i++)wd[i]+=o.a[i]+o.b[i];});for(let i=0;i<NB;i++)x[i]=-wd[i]/2;
    const sm=(v,r)=>{const P=new Float64Array(NB+1);for(let i=0;i<NB;i++)P[i+1]=P[i]+v[i];const o=new Float32Array(NB);for(let i=0;i<NB;i++){const p=Math.max(0,i-r),q=Math.min(NB-1,i+r);o[i]=(P[q+1]-P[p])/(q-p+1);}return o;},SR=all?5:6;
    seq.forEach(o=>{const v=new Float32Array(NB);for(let i=0;i<NB;i++){x[i]+=o.a[i];v[i]=x[i];x[i]+=o.b[i];}o.xs=sm(sm(v,SR),SR);});
    const px=(o,y)=>{const t=clampv(0,NB-1.001,y/BIN-.5),i=Math.floor(t),u=t-i;return o.xs[i]*(1-u)+o.xs[i+1]*u;};
    const we=sm(sm(wd,SR),SR);let hW=0;for(let i=0;i<NB;i++)hW=Math.max(hW,we[i]/2);
    // 年輪は Y=-高さ+cv·X²（端が下がる山なりの線）。どの時代も同じ形で、上へずらしただけ
    const cv=Math.min(.2*top/(hW*hW),.26/hW),sway=all?2:5,W=(x,y)=>{const X=x+sway*Math.sin(y/120+x/420)*Math.min(1,y/200);return[X,-y+cv*X*X];},at=(o,y)=>W(px(o,y),y);
    seq.forEach(o=>{if(!o.n)return;const p=o.par,d=Math.abs(px(o,o.y)-px(p,o.y));o.fy=Math.max(p.y+4,o.y-14-Math.min(110,d*.55));o.x=px(o,o.y);[o.X,o.Y]=W(o.x,o.y);});root.x=px(root,0);
    const nodes=[],crowns=[];let x0=-60,x1=60,yt=0,low=0;V.forEach(o=>(o.cat?crowns:nodes).push(o));
    for(let i=0;i<NB;i++)if(we[i]>1){const h=we[i]/2;for(const s of[-1,1]){const p=W(s*h,i*BIN);x0=Math.min(x0,p[0]-4);x1=Math.max(x1,p[0]+4);if(i*BIN>90&&p[1]>-30)low=1;}}
    all_.forEach(o=>{if(o.n&&!o.cat)yt=Math.min(yt,o.Y-20);else if(o.cat)yt=Math.min(yt,at(o,o.end)[1]);});
    const nm=cats.reduce((a,c)=>a+c.m,0),fz=Math.min(1,5/CW),fa=nm*CW*CH*fz*fz,fw=nm?Math.min(.9*(x1-x0),Math.sqrt(fa*15)):0,fh=fw?Math.max(14,fa/fw):0; // 落ち葉の層の高さと幅
    if(fw){x0=Math.min(x0,-fw/2-8);x1=Math.max(x1,fw/2+8);}
    // 「すべて」の木で、分野の茂みの真ん中（札を置く所）
    const mid=(o,y)=>{let a=1e9,b=-1e9;const j=bi(y);o.kids.forEach(c=>{if(!c.cat||y<c.y||y>c.end)return;const v=px(c,y);a=Math.min(a,v-c.hw[j]);b=Math.max(b,v+c.hw[j]);});return a>b?at(o,y):W((a+b)/2,y);};
    return{f,all,U,root,nodes,crowns,V,top,W,at,mid,cv,low,fh,fw,fz,gd:fh?fh+40:58,x0:x0-10,x1:x1+10,y0:yt-(lv?16:62)};
  }
  /* 葉を1枚ずつ置く。重要なものから、その年の高さの行のうち空いている所へ、枝の左右交互に */
  function leavesAt(L){
    L.crowns.forEach((o,ci)=>{const c=o.cat,n=c.n,N=n+c.m,U=L.U,R=o.R,i0=R.i0,i1=R.i1,occ=new Uint16Array(i1-i0+1),X=o.LX=new Float32Array(N),Y=o.LY=new Float32Array(N),SH=o.sh=new Uint8Array(N),RY=o.ly=new Float32Array(n);
      const cr=y=>clampv(i0,i1,Math.floor(y/CH));let a=1e9,b=-1e9,p=1e9,q=-1e9;
      for(let i=0;i<n;i++){const y=c.yr[i];let r0,r1;if(c.ap[i]){const s=LEAF.span(y);r0=cr(U(y-s));r1=cr(U(y+s)-.01);}else{r0=cr(U(y));r1=cr(U(y+1)-.01);}
        const w=r1-r0+1,st=w>40?Math.ceil(w/40):1,of=(i*7)%w;let br=r0,bo=1e9;for(let j=0;j<w;j+=st){const r=r0+(j+of)%w,v=occ[r-i0];if(v<bo){bo=v;br=r;if(!v)break;}}
        const cap=R.cap;if(bo>=cap[br])for(let e=1;e<2000;e++){let r=r0-e;if(r>=i0&&occ[r-i0]<cap[r]){br=r;break;}r=r1+e;if(r<=i1&&occ[r-i0]<cap[r]){br=r;break;}if(r0-e<i0&&r>i1)break;}
        const col=occ[br-i0]++,sd=(col^br)&1?1:-1,yy=(br+.5+(rnd(i,3)-.5)*.3)*CH,d=twig(o,yy)/2+.5+((col>>1)+.5+rnd(br,sd+5)*.7+(rnd(i,4)-.5)*.16)*CW,p2=L.at(o,yy),X2=p2[0]+sd*d,w2=[X2,-yy+L.cv*X2*X2];
        X[i]=w2[0];Y[i]=w2[1];RY[i]=yy;const z=Math.sin(br*.33+(col>>1)*.9*sd+ci)*.5+Math.sin(br*.11-(col>>1)*.37+ci*2)*.6+(sd>0?.35:-.25)+(rnd(i,1)-.5)*1.1;SH[i]=z<-.55?0:z<.1?1:z<.75?2:3;
        if(w2[0]<a)a=w2[0];if(w2[0]>b)b=w2[0];if(w2[1]<p)p=w2[1];if(w2[1]>q)q=w2[1];}
      o.bb=[a-CW,b+CW,p-CH,q+CH];});
    // 落ち葉：種類ごとにまとめて、地面に積もった層として置く
    if(L.fw){let x=-L.fw/2;L.crowns.forEach((o,ci)=>{const c=o.cat,CW_=CW*L.fz,CH_=CH*L.fz;if(!c.m)return;const rw=Math.max(1,Math.round(L.fh/CH_)),cs=Math.ceil(c.m/rw),w=cs*CW_;for(let i=0;i<c.m;i++){const r=Math.floor(i/cs),q=i%cs,j=c.n+i,xx=x+(q+.5+(rnd(i,2)-.5)*.3+(r%2)*.4)*CW_;o.LX[j]=xx;o.LY[j]=30+(r+.5+(rnd(i,6)-.5)*.3)*CH_+5*Math.sin(xx/90);o.sh[j]=rnd(i,ci)*4;}
      o.fb=[x-CW,x+w+CW,24,40+L.fh];o.fx=x+w/2;x+=w;});}
  }
  // 中心線と太さから、先細りの枝の形を作る（点の間は曲線でつなぐ）
  function limb(p,w){const n=p.length,A=new Array(n),B=new Array(n),P=new Path2D();
    for(let i=0;i<n;i++){const q=p[i?i-1:0],r=p[i<n-1?i+1:i];let dx=r[0]-q[0],dy=r[1]-q[1];const l=Math.hypot(dx,dy)||1,h=w[i]/2/l;dx*=h;dy*=h;A[i]=[p[i][0]-dy,p[i][1]+dx];B[n-1-i]=[p[i][0]+dy,p[i][1]-dx];}
    const go=(Q,st)=>{st?P.moveTo(Q[0][0],Q[0][1]):P.lineTo(Q[0][0],Q[0][1]);if(n>2){P.lineTo((Q[0][0]+Q[1][0])/2,(Q[0][1]+Q[1][1])/2);for(let i=1;i<n-1;i++)P.quadraticCurveTo(Q[i][0],Q[i][1],(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2);}P.lineTo(Q[n-1][0],Q[n-1][1]);};
    go(A,1);go(B);P.closePath();return P;}
  function geom(L){
    const lim=[],all=L.all;L.live=o=>o.lv??=(!o.n||!!o.cat||O.status(o.n)!=="dead"||o.kids.some(L.live));
    const walk=o=>{
      if(o.end>o.y+1||!o.n){const p=[],w=[],e=Math.max(o.end,o.y+6),st=Math.max(2,Math.ceil((e-o.y)/(o.cat?9:12)));
        for(let i=0;i<=st;i++){const y=o.y+(e-o.y)*i/st;let c=0;o.kids.forEach(q=>{c+=q.c*Math.max(0,Math.min(1,(q.fy-y)/16+.5));});p.push(L.at(o,y));w.push(o.cat?twig(o,y):Math.max(wid(Math.max(1,c)),all?1:2)*(o.n?1:1+1.1*Math.exp(-y/26)));}
        lim.push([limb(p,w),o,o]);}
      o.kids.forEach(c=>{const p=[],w=[],a=c.fy,b=c.y,x0=L.at(o,a)[0],x1=L.at(c,b)[0],q1=L.at(c,b+20)[0]-x1,q0=L.at(o,a+20)[0]-x0,h=b-a,YY=(X,y)=>[X,-y+L.cv*X*X],wa=wid(c.c),wb=c.cat?twig(c,c.y):c.kids.length?wid(Math.max(1,c.c-1)):all?.8:2,N=all?9:14;
        for(let i=0;i<=N;i++){const t=i/N,u=1-t,B=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];p.push(YY(B[0]*x0+B[1]*(x0+(x1-x0)*.42+q0*h*.01)+B[2]*(x1-(c.cat||c.end>c.y+9?q1*h*.02:0))+B[3]*x1,B[0]*a+B[1]*(a+h*.16)+B[2]*(b-h*.5)+B[3]*b));w.push(wa*1.15+(wb-wa*1.15)*t);}
        const sp=[];for(let i=0;i<=8;i++)sp.push(L.at(o,o.y+(a-o.y)*i/8));c.line=sp.concat(p);lim.push([limb(p,w),c,o]);walk(c);});};
    walk(L.root);return lim;}
  const kind=o=>{if(o.cat)return"alive";const s=O.status(o.n);return s==="dead"?"dead":o.n.b>2026.5?"fut":s==="fade"?"fade":"alive";};
  const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
  // 飾りの葉（節のまわり）
  function deco(P,x,y,deg,s){const a=deg*Math.PI/180,c=Math.cos(a)*s,d=Math.sin(a)*s,q=(u,v)=>[x+u*c-v*d,y+u*d+v*c];P.moveTo(x,y);P.bezierCurveTo(...q(4,-7),...q(14,-7),...q(19,0));P.bezierCurveTo(...q(14,6),...q(4,6),x,y);}
  /* 描く形を先に作っておく（Path2D） */
  function shapes(){
    const L=S,lim=geom(L),A=L.art={out:new Path2D(),fill:[],crown:[],leaf:[],twigs:new Path2D(),sil:[]},F={},K={},D={};
    lim.forEach(([d,o,p])=>{const c=!L.live(o)&&!L.all?"#b3aca6":L.all&&o.n&&!o.n.field?L.f.limb(o.cat?o.cat.fk:o.n.fk):o.n&&!o.cat&&o.n.b>2026.5?"#c9a483":"#96643f";(F[c]??=new Path2D()).addPath(d);A.out.addPath(d);});A.fill=Object.entries(F);
    L.nodes.forEach((o,i)=>{const kd=kind(o),x=o.X,y=o.Y;if(L.all)return;const r=o.kids.length?40:58;
      if(kd!=="dead"){const a=(i*37)%360*Math.PI/180,P=K[kd]??=new Path2D();[[0,-6,r],[Math.cos(a)*r*.6,-8+Math.sin(a)*r*.45,r*.72],[-Math.cos(a)*r*.6,-10-Math.sin(a)*r*.4,r*.66]].forEach(([dx,dy,q])=>{P.moveTo(x+dx+q,y+dy);P.arc(x+dx,y+dy,q,0,7);});
        (o.kids.length?[-165,-115,-65,-15]:[-190,-155,-122,-90,-58,-25,10]).forEach((d,j)=>deco(D[KL[kd][2+j%2]]??=new Path2D(),x,y,d+(i*13+j*7)%22-11,j%3?1.75:1.45));}
      else{A.twigs.moveTo(x,y);A.twigs.lineTo(x-7,y-11);A.twigs.moveTo(x,y);A.twigs.lineTo(x+6,y-13);}
      // 細い枝に小さな葉を付ける（生きている枝だけ）
      if(L.live(o)&&o.c<=4&&o.line){let acc=0,q=o.line[8],side=1;for(let j=9;j<o.line.length;j++){const p=o.line[j],dx=p[0]-q[0],dy=p[1]-q[1];acc+=Math.hypot(dx,dy);q=p;if(acc<30||Math.hypot(p[0]-x,p[1]-y)<20)continue;acc=0;side=-side;deco(D[KL[kd==="dead"?"alive":kd][2+(j&1)]]??=new Path2D(),p[0],p[1],Math.atan2(dy,dx)*180/Math.PI+side*48,.95);}}});
    A.crown=Object.entries(K).map(([q,P])=>[KL[q][0],KL[q][1],P]);A.leaf=Object.entries(D);
    // 葉の茂みの下地（すき間から空が見えすぎないように）
    L.crowns.forEach(o=>{const p=[],q=[];for(let y=o.y-2;y<=o.end+4;y+=6){const h=Math.max(0,(o.hw[Math.min(o.hw.length-1,Math.floor(y/BIN))]-CW*.9))*.93,v=L.at(o,y)[0];p.push([v-h,-y+L.cv*(v-h)*(v-h)]);q.push([v+h,-y+L.cv*(v+h)*(v+h)]);}
      const P=new Path2D();p.concat(q.reverse()).forEach((v,i)=>i?P.lineTo(v[0],v[1]):P.moveTo(v[0],v[1]));P.closePath();A.sil.push([o,P]);});
    const w=wid(L.root.c)*1.2+16;A.mound=new Path2D(`M${-w},8Q0,-10 ${w},8Q0,22 ${-w},8Z`);}
  const colOf=(o,s)=>S.all?S.f.pal(o.cat)[s]:o.cat.pal[s];
  /* ---- canvas ---- */
  function sizeCv(){mx=Math.round(vw*.18);my=Math.round(vh*.18);const w=vw+2*mx,h=vh+2*my;dpr=Math.min(2,window.devicePixelRatio||1);if(w*h*dpr*dpr>9e6)dpr=Math.sqrt(9e6/(w*h));[cb,cl].forEach(c=>{const W=Math.round(w*dpr),H=Math.round(h*dpr);if(c.width!==W||c.height!==H){c.width=W;c.height=H;c.style.width=w+"px";c.style.height=h+"px";}});}
  const world=x=>x.setTransform(dpr*k,0,0,dpr*k,dpr*(tx+mx),dpr*(ty+my)),screen=x=>x.setTransform(dpr,0,0,dpr,dpr*mx,dpr*my);
  // 年輪（高さ u の山なりの線）を、画面に入る所だけ折れ線で取る
  const ring=(u,x)=>{const X=(x-tx)/k;return(-u+S.cv*X*X)*k+ty;},edge=()=>[Math.max(-mx,(S.x0-6)*k+tx-52),Math.min(vw+mx,(S.x1+6)*k+tx+30)];
  function arc(u){const[a,b]=edge(),o=[];if(b<=a)return o;for(let i=0;i<=30;i++){const x=a+(b-a)*i/30;o.push([x,ring(u,x)]);}return o;}
  const poly=(x,p)=>p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));
  const yr0=()=>S.nodes.reduce((m,o)=>Math.min(m,o.n.b),1e9);
  function drawBase(){
    const x=xb,L=S,A=L.art;x.setTransform(1,0,0,1,0,0);x.fillStyle="#f3f9fd";x.fillRect(0,0,cb.width,cb.height);
    const T=S.tk||ticks(),big=Math.max(L.x1-L.x0,vw/fitK)*1.6;screen(x);
    T.band.forEach(([c,p,q])=>{x.fillStyle=c;x.beginPath();poly(x,p.concat([...q].reverse()));x.fill();});
    x.strokeStyle="#9fbccd";x.lineWidth=1;x.setLineDash([2,5]);x.beginPath();T.line.forEach(p=>poly(x,p));x.stroke();x.setLineDash([]);
    world(x);const gy=L.fh?L.fh+44:0;x.fillStyle="#a9d08a";x.beginPath();x.moveTo(-big,3000);x.lineTo(-big,16);x.quadraticCurveTo(0,-22,big,16);x.lineTo(big,3000);x.fill();x.fillStyle="#8fbe6f";x.beginPath();x.moveTo(-big,3000);x.lineTo(-big,34);x.quadraticCurveTo(0,-2,big,34);x.lineTo(big,3000);x.fill();
    if(gy){x.fillStyle="#b98d5e";x.beginPath();const a=-L.fw/2-22,b=-a;x.moveTo(a,30);x.quadraticCurveTo(0,14,b,30);x.quadraticCurveTo(b+16,gy*.6,b-14,gy+4);x.lineTo(a+14,gy+4);x.quadraticCurveTo(a-16,gy*.6,a,30);x.fill();}
    x.save();if(g0<1e8){x.beginPath();const a=L.x0-60,b=L.x1+60;x.moveTo(a,3000);for(let i=0;i<=40;i++){const X=a+(b-a)*i/40;x.lineTo(X,-g0+L.cv*X*X);}x.lineTo(b,3000);x.clip();}
    const fa=clampv(0,1,(4.6-k)/1.8); // 節のまわりの飾りは、大きく拡大したら消す
    if(fa>0){x.globalAlpha=fa;x.lineWidth=3.4;A.crown.forEach(([a,b,P])=>{x.fillStyle=x.strokeStyle=b;x.fill(P);x.stroke(P);});A.crown.forEach(([a,,P])=>{x.fillStyle=a;x.fill(P);});x.globalAlpha=1;}
    x.globalAlpha=.62;A.sil.forEach(([o,P])=>{x.fillStyle=colOf(o,k*CW>26?0:1);x.fill(P);});x.globalAlpha=1;
    x.strokeStyle=INK;x.lineJoin="round";x.lineWidth=S.all?Math.min(.9,3/k):Math.min(2.6,5/k);if(S.all)x.globalAlpha=.55;x.stroke(A.out);x.globalAlpha=1;A.fill.forEach(([c,P])=>{x.fillStyle=c;x.fill(P);});
    x.strokeStyle="#8b8580";x.lineWidth=2;x.lineCap="round";x.stroke(A.twigs);x.lineCap="butt";
    if(fa>0){x.globalAlpha=fa;A.leaf.forEach(([c,P])=>{x.fillStyle=c;x.fill(P);});x.globalAlpha=1;}
    x.restore();x.fillStyle="#7fae5f";x.fill(A.mound);
    if(sel){x.setTransform(1,0,0,1,0,0);x.fillStyle="#f3f9fdaa";x.fillRect(0,0,cb.width,cb.height);}}
  /* 葉：遠くでは色の粒、近づくと葉の形、もっと近づくと葉の上に名前 */
  function drawLeaves(lab){
    const x=xl,W=vw+2*mx,H=vh+2*my,ox=tx+mx,oy=ty+my,w0=CW*k,h0=CH*k;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cl.width,cl.height);x.setTransform(dpr,0,0,dpr,0,0);LB=[];S.vis=0;
    const parts=[];let any=0;
    S.crowns.forEach(o=>{const v=b=>b&&b[0]*k+ox<W&&b[1]*k+ox>0&&b[2]*k+oy<H&&b[3]*k+oy>0;if(o.cat.n&&v(o.bb))parts.push([o,0,o.cat.n,[0,1,2,3,4].map(i=>colOf(o,i))]);if(o.cat.m&&v(o.fb))parts.push([o,o.cat.n,o.cat.n+o.cat.m,o.cat.dry]);});
    const seen=[];
    for(const[o,a,b,col]of parts){const fz=a?S.fz:1,w=w0*fz,h=h0*fz,text=w>=58,shape=w>=3.4,amp=text?.05:.1+.5*clampv(0,1,(40-w)/30);any|=!text;const X=o.LX,Y=o.LY,SH=o.sh,cv2=2*S.cv;
      if(!shape){const d=Math.max(w*1.12,1.5),e=Math.max(h*1.2,1.2),st=Math.max(1,Math.floor(d*e*.62/(w*h)));for(let s=0;s<4;s++){x.fillStyle=col[s];for(let i=a+(s*7)%st;i<b;i+=st){if(SH[i]!==s)continue;const px=X[i]*k+ox,py=Y[i]*k+oy;if(px>-4&&px<W+4&&py>-4&&py<H+4)x.fillRect(px-d/2,py-e/2,d,e);}}S.vis+=b-a;continue;}
      const vis=[];for(let i=a;i<b;i++){const px=X[i]*k+ox,py=Y[i]*k+oy;if(px>-w&&px<W+w&&py>-h*2&&py<H+h*2)vis.push(i);}S.vis+=vis.length;
      const L=w*(text?.52:.6),B=h*(text?.59:.6);
      for(let s=0;s<4;s++){x.fillStyle=text?col[4]:col[s];x.beginPath();for(const i of vis){if(SH[i]!==s)continue;const px=X[i]*k+ox,py=Y[i]*k+oy,fl=i>=o.cat.n,t=(fl?0:Math.atan(cv2*X[i])*(text?.0:1))+(rnd(i,9)-.5)*2*amp*(fl?1.6:1),c=Math.cos(t),d=Math.sin(t),z=.86+rnd(i,8)*.28*(text?0:1),l=L*z,g=B*z*1.9;
          x.moveTo(px-l*c,py-l*d);x.quadraticCurveTo(px+g*d,py-g*c,px+l*c,py+l*d);x.quadraticCurveTo(px-g*d,py+g*c,px-l*c,py-l*d);}
        x.fill();if(w>16){x.strokeStyle=col[text?1+(s>1):Math.min(3,s+1)];x.lineWidth=text?1.4:.8;x.stroke();}}
      if(w>16&&!text){x.strokeStyle=col[3];x.globalAlpha=.45;x.lineWidth=.8;x.beginPath();for(const i of vis){const px=X[i]*k+ox,py=Y[i]*k+oy,t=(i>=o.cat.n?0:Math.atan(cv2*X[i]))+(rnd(i,9)-.5)*2*amp,c=Math.cos(t)*L*.8,d=Math.sin(t)*L*.8;x.moveTo(px-c,py-d);x.lineTo(px+c,py+d);}x.stroke();x.globalAlpha=1;}
      if(text)inLeaf(x,o,vis,ox,oy,w,h,col);else seen.push([o,vis,col]);}
    dots(x,ox,oy);
    if(lab&&any)names(x,seen,parts.filter(p=>w0*(p[1]?S.fz:1)<58),ox,oy,w0);}
  function wrap(s,max,lines){const o=[];let c="",u=0;const T=s.match(/[A-Za-z0-9'’.,&:+/-]+ ?|./gu)||[];for(const t of T){const n=tw(t)/14;if(u+n>max&&c){o.push(c.trim());c="";u=0;if(o.length===lines)break;}if(n>max){for(const q of t){const e=tw(q)/14;if(u+e>max){o.push(c);c="";u=0;if(o.length===lines)break;}c+=q;u+=e;}if(o.length===lines)break;}else{c+=t;u+=n;}}
    if(o.length<lines&&c.trim())o.push(c.trim());else if(o.length===lines&&o.join("").replace(/\s/g,"").length<s.replace(/\s/g,"").length)o[lines-1]=[...o[lines-1]].slice(0,-1).join("")+"…";return o;}
  function inLeaf(x,o,vis,ox,oy,w,h,col){const fs=clampv(9.2,13.5,w*.1),lh=fs*1.15,yr=w>78,ln=Math.max(1,Math.floor((h*.94-(yr?fs*.9:0))/lh)),mw=w*.76/fs;x.textAlign="center";x.textBaseline="middle";
    for(const i of vis){const px=o.LX[i]*k+ox,py=o.LY[i]*k+oy;if(px<mx-w/2||px>vw+mx+w/2||py<my-h/2||py>vh+my+h/2)continue;const A=wrap(LEAF.name(o.cat.nm[i])[0],mw,ln),y0=py-(A.length-1+(yr?.85:0))*lh/2;x.fillStyle="#1b2130";x.font=`700 ${fs}px ${FONT}`;A.forEach((s,j)=>x.fillText(s,px,y0+j*lh));
      if(yr&&i<o.cat.n){x.fillStyle=col[3];x.font=`700 ${fs*.8}px ${FONT}`;x.fillText((o.cat.ap[i]?"およそ":"")+O.short(o.cat.yr[i]),px,y0+A.length*lh-fs*.04);}}}
  // 節目の点
  function dots(x,ox,oy){const r=clampv(S.all?1.6:3.4,9,7*k);S.nodes.forEach(o=>{if(o.y>g0)return;const px=o.X*k+ox,py=o.Y*k+oy;if(px<-20||py<-20||px>vw+2*mx+20||py>vh+2*my+20)return;const inv=O.inv(o.n),kd=kind(o);x.beginPath();
      if(o.n.field){x.arc(px,py,r*1.5,0,7);x.fillStyle=o.n.color;x.fill();return;}
      if(inv){const q=clampv(S.all?2.6:5,13,13*k);x.arc(px,py,q,0,7);x.fillStyle="#f2b51d";x.fill();x.lineWidth=Math.min(1.6,q*.16);x.strokeStyle=INK;x.stroke();if(q>5){x.beginPath();x.arc(px-q*.3,py-q*.33,q*.23,0,7);x.fillStyle="#fff";x.fill();}return;}
      x.arc(px,py,r,0,7);x.fillStyle=kd==="dead"?"#a19b96":S.all?o.n.color:S.f.color;x.fill();x.lineWidth=Math.min(2,r*.34);x.strokeStyle="#fff";x.stroke();});}
  // 名前の札（重要なものから、重ならない所だけ）
  function names(x,seen,parts,ox,oy,w){const fs=11.5,bx=HB.map(b=>[b[0]*k+ox,b[1]*k+ox,b[2]*k+oy,b[3]*k+oy]),max=Math.round(vw*vh/(w>14?5200:8200)),Q=[];
    parts.forEach(([o,a,b])=>{const v=seen.find(s=>s[0]===o&&s[1].length&&(s[1][0]>=o.cat.n)===(a>=o.cat.n));let c=0;const it=i=>{const px=o.LX[i]*k+ox,py=o.LY[i]*k+oy;if(px<mx+4||px>vw+mx-4||py<my+8||py>vh+my-8)return;Q.push([++c-(a?-6:Math.min(3,o.cat.n/3000)),o,i,px,py]);};if(v)for(const i of v[1]){it(i);if(c>160)break;}else for(let i=a;i<b&&c<30;i++)it(i);});
    Q.sort((a,b)=>a[0]-b[0]);let cnt=0;x.textAlign="left";x.textBaseline="middle";x.lineJoin="round";const G=new Map(),key=(i,j)=>i*999+j,put=b=>{for(let i=Math.floor(b[0]/80);i<=Math.floor(b[1]/80);i++)for(let j=Math.floor(b[2]/40);j<=Math.floor(b[3]/40);j++){const q=key(i,j);(G.get(q)||G.set(q,[]).get(q)).push(b);}},hit=b=>{for(let i=Math.floor(b[0]/80);i<=Math.floor(b[1]/80);i++)for(let j=Math.floor(b[2]/40);j<=Math.floor(b[3]/40);j++)for(const q of G.get(key(i,j))||[])if(b[0]<q[1]&&b[1]>q[0]&&b[2]<q[3]&&b[3]>q[2])return true;return false;};
    bx.forEach(put);const pad=w>14?2:5;
    for(const[,o,i,px,py]of Q){if(cnt>=max)break;let s=LEAF.name(o.cat.nm[i])[0];if(s.length>15)s=s.slice(0,14)+"…";const y=i<o.cat.n?O.short(o.cat.yr[i]):"",sw=tw(s)/14*fs,yw=y?tw(y)/14*9.5+4:0,W=sw+yw,l=px-W/2,b=[l-pad,l+W+pad,py-7-pad,py+7+pad];if(l<mx+AXW+2||l+W>vw+mx-2||hit(b))continue;put(b);cnt++;
      x.font=`700 ${fs}px ${FONT}`;x.strokeStyle="#fffffff0";x.lineWidth=3.6;x.strokeText(s,l,py);x.fillStyle="#1b2130";x.fillText(s,l,py);if(y){x.font=`500 9.5px ${FONT}`;x.strokeText(y,l+sw+3,py+.5);x.fillStyle="#4c5265";x.fillText(y,l+sw+3,py+.5);}
      LB.push([(b[0]-ox)/k,(b[1]-ox)/k,(b[2]-oy)/k,(b[3]-oy)/k,o,i]);}
    S.nl=cnt;}
  /* ---- svg：名前・札・目盛り ---- */
  function frame(){svg.innerHTML=`<g id="gt-w"><g id="gt-sel"></g><g id="gt-sign"></g><g id="gt-lab"></g></g><g id="gt-ax"></g>`;const bw=tw(S.f.name)*1.15+34;svg.querySelector("#gt-sign").innerHTML=`<rect x="${-bw/2}" y="0" width="${bw}" height="26" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="0" y="19" text-anchor="middle" font-size="16" font-weight="900" fill="#1b2130" font-family="Zen Kaku Gothic New,Noto Sans JP,sans-serif">${esc(S.f.name)}</text>`;labK=0;}
  function drawSel(){const g=svg.querySelector("#gt-sel");if(!g||!S)return;let h="";const o=sel&&S.V.get(sel),z=1/k;
    cl.style.opacity=o&&!o.cat?.42:"";
    if(o&&!o.cat){for(let q=o;q&&q.n;q=q.par)if(q.line)h+=`<path d="M${q.line.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join("L")}" fill="none" stroke="var(--accent)" stroke-width="${Math.min(5,8*z)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const link=(a,b)=>{const m=(a.X+b.X)/2,n=Math.min(a.Y,b.Y)-50;h+=`<path d="M${a.X},${a.Y}Q${m},${n} ${b.X},${b.Y}" fill="none" stroke="#4b5063" stroke-width="${2.5*z}" stroke-dasharray="${7*z} ${5*z}"/>`;};
      if(o.n.to&&S.V.get(o.n.to))link(o,S.V.get(o.n.to));S.nodes.forEach(q=>{if(q.n.to===sel)link(q,o);});
      h+=`<circle cx="${o.X}" cy="${o.Y}" r="${13*z}" fill="none" stroke="#1b2130" stroke-width="${3*z}"/>`;}
    if(pk){const[p,i]=pk,x=p.LX[i],y=p.LY[i],f=i>=p.cat.n?S.fz:1,a=Math.max(CW*f*.56,9*z),b=Math.max(CH*f*.6,9*z);h+=`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none" stroke="#fff" stroke-width="${6*z}"/><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none" stroke="#d9412b" stroke-width="${3*z}"/>`;}
    g.innerHTML=h;}
  // 名前：画面で読める大きさを保ち、重なるものは先の要素が多い方を残す（拡大すると全部出る）
  function labels(){const fs=clampv(12,17,14*k),r=fs/14/k,box=[],an=new Set();if(sel)for(let q=S.V.get(sel);q&&q.n;q=q.par)an.add(q);let h="",cnt=0;HB=[];const ax=(AXW-tx)/k;{const q=clampv(.95,1.2,k)/k,w=(tw(S.f.name)*1.15+34)*q/2;box.push([-w,w,9/k,9/k+26*q]);}
    const xa=(-mx-tx)/k,xz=(vw+mx-tx)/k,ya=(-my-ty)/k,yz=(vh+my-ty)/k,over=(a,b,c,d)=>box.some(q=>a<q[1]+4*r&&b>q[0]-4*r&&c<q[3]&&d>q[2]),keep=(a,b,c,d,o)=>{box.push([a,b,c,d]);HB.push([a,b,c,d,o]);cnt++;};
    const node=o=>{if(o.n.field){tag(o,o.n.name.replace(/（.*?）/,""),"",o.n.color,vw<600?1:1.16);return;}if(o.X<xa-60*r||o.X>xz+60*r||o.Y<ya||o.Y>yz)return;const yr=O.years(o.n),w=Math.max(tw(o.n.name),tw(yr)*.8)*r,hh=30*r,x=o.X+o.s*Math.min(10,13*r),a=o.s>0?x:x-w,b=o.Y-11*r,y0=b-4*r,y1=b+hh;if(!an.has(o)&&(a<ax||over(a,a+w,y0,y1)))return;keep(a,a+w,y0,y1,o);const dead=kind(o)==="dead",on=an.has(o),e=o.s>0?"":' text-anchor="end"';
      h+=`<g data-y="${o.y}"${sel&&!on?' opacity=".55"':""} stroke="#fff" stroke-width="${3.6*r}" stroke-linejoin="round" paint-order="stroke"><text x="${x}" y="${b+11*r}"${e} font-size="${14*r}" font-weight="700" fill="${dead?"#6a655f":"#1b2130"}">${esc(o.n.name)}</text><text x="${x}" y="${b+24*r}"${e} font-size="${11*r}" fill="#4c5265">${yr}</text></g>`;};
    // 枝の札（樹名板）：茂みの中心に沿って、画面に入っていて重ならない所へ
    function tag(o,name,sub,col,big){const q=r*big*(S.all&&o.cat?.88:1),w=(tw(name)*.96+(sub?tw(sub)*.78+7:0)+18)*q,hh=22*q,tr=o.cat?[1.02,.9,.78,.66,.54,.42,.3,.16,0]:[.72,.6,.82,.5,.92,.4,.3,.2,.1];
      for(const t of tr){const y=o.y+(o.end-o.y)*t,p=o.cat?S.at(o,y):S.mid(o,y),a=p[0]-w/2,b=p[1]-hh/2-(t>1?10*q:0);if(a<ax||(a+w)*k+tx>vw-2||b*k+ty<2||(b+hh)*k+ty>vh-4||over(a,a+w,b,b+hh))continue;keep(a,a+w,b,b+hh,o);
        h+=`<g data-y="${y}"${sel&&!an.has(o)?' opacity=".6"':""}><rect x="${a}" y="${b}" width="${w}" height="${hh}" rx="${hh/2}" fill="${o.cat?"#fff":col}" fill-opacity=".95" stroke="${o.cat?col:"#fff"}" stroke-width="${1.8*q}"/><text x="${a+9*q}" y="${b+15.6*q}" font-size="${13.4*q}" font-weight="900" fill="${o.cat?"#1b2130":"#fff"}">${esc(name)}${sub?`<tspan dx="${5*q}" font-size="${11*q}" font-weight="700" fill="${col}">${sub}</tspan>`:""}</text></g>`;return;}}
    const cat=o=>tag(o,o.n.name,num(o.cat.n),S.all?S.f.pal(o.cat)[3]:o.cat.pal[3],1);
    an.forEach(o=>o.cat?cat(o):node(o));const cs=S.crowns.filter(o=>!an.has(o)).sort((a,b)=>b.cat.n-a.cat.n),nd=S.nodes.filter(o=>!an.has(o)).sort((a,b)=>!!b.n.field-!!a.n.field||b.c-a.c||O.inv(b.n)-O.inv(a.n)||a.y-b.y);
    if(S.all){const big=cs.filter(o=>o.cat.n*CW*CH*k*k>2600+vw);nd.filter(o=>o.n.field).forEach(node);big.forEach(cat);if(k*CW>1.6){cs.filter(o=>!big.includes(o)).forEach(cat);nd.filter(o=>!o.n.field).forEach(node);}else nd.filter(o=>!o.n.field&&O.inv(o.n)).forEach(node);}else{cs.forEach(cat);nd.forEach(node);}
    if(S.fw)S.crowns.forEach(o=>{if(!o.cat.m)return;const s=`落ち葉：${o.cat.name}`,u=num(o.cat.m),q=r*.86,w=(tw(s)*.9+tw(u)*.8+20)*q,a=o.fx-w/2,b=S.fh+36;if(a<ax||over(a,a+w,b,b+20*q))return;keep(a,a+w,b,b+20*q,o);h+=`<g><rect x="${a}" y="${b}" width="${w}" height="${20*q}" rx="${5*q}" fill="#fff6e6" stroke="#8f4d20" stroke-width="${1.4*q}"/><text x="${a+8*q}" y="${b+14.4*q}" font-size="${12.6*q}" font-weight="700" fill="#5b3214">${esc(s)}<tspan dx="${4*q}" font-size="${11*q}">${u}</tspan></text></g>`;});
    svg.querySelector("#gt-lab").innerHTML=h;labK=k;S.lx=tx;S.lyy=ty;S.shown=cnt;}
  const inv=u=>{let a=yr0(),b=O.end();for(let i=0;i<60;i++){const m=(a+b)/2;S.U(m)<u?a=m:b=m;}return(a+b)/2;};
  /* 年輪：時代の帯、年の点線、左端の年の文字 */
  function ticks(){const gy=Math.min(vh,8*k+ty),band=[],line=[],ylo=yr0(),yhi=O.end(),used=[],lx=Math.max(8,Math.min((S.x0-6)*k+tx-46,vw-60));let ax="";
    // 線の左の端（画面の外なら、画面の左端）に年を書く
    const at=u=>{const y=ring(u,lx);return y>10&&y<gy-6?[lx,y]:null;},hit=y=>used.some(u=>Math.abs(u-y)<17);
    // いま画面に入っている年の範囲
    const E=edge(),um=(x,y)=>{const X=(x-tx)/k;return S.cv*X*X-(y-ty)/k;},c0=clampv(E[0],E[1],tx),lo=Math.min(um(c0,vh+my),um(E[0],vh+my),um(E[1],vh+my)),hi=Math.max(um(E[0],-my),um(E[1],-my),um(c0,-my)),va=inv(lo),vb=inv(hi);
    O.era.forEach(([nm,a,b],i)=>{if(b<=ylo||a>=yhi)return;const u1=S.U(Math.max(a,ylo)),u2=b>=yhi?S.U(yhi)+34*Math.min(1,2/k):S.U(b);if(u2<lo||u1>hi)return;band.push([i%2?"#d6e8f4":"#e8f3fa",arc(u2),arc(u1)]);
      if((u2-u1)*k>20){const p=ring(u1,lx),q=ring(u2,lx),y=(Math.max(q,12)+Math.min(p,gy-8))/2,t=nm.replace(/^Type (I+V?)へ$/,"Type $1へ");if(y>10&&y<gy-6&&p>16&&q<gy-12){used.push(y);ax+=`<text x="${lx}" y="${y+5}" font-size="13.5" font-weight="900" fill="#1b2130" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;}}});
    const put=y=>{const u=S.U(y),p=at(u);if(!p||hit(p[1]))return;used.push(p[1]);line.push(arc(u));ax+=`<text x="${p[0]}" y="${p[1]+4}" font-size="11.5" fill="#3c4356" stroke="#fff" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">${O.short(y)}</text>`;};
    const ys=[];if(ylo>=va)ys.push(ylo);O.era.forEach(([,a,b])=>{if(b>ylo&&b<yhi&&b>=va&&b<=vb)ys.push(b);});
    [1e5,1e4,1000,500,100,50,10,5,1].forEach(s=>O.era.forEach(([,a,b])=>{const p=Math.max(a,ylo,va),q=Math.min(b,yhi,vb);if(q<=p||(q-p)/s>60)return;for(let y=Math.ceil(p/s)*s;y<q;y+=s)ys.push(y);}));[...new Set(ys)].forEach(put);
    if(g0<1e8){const t=O.short(Math.round(inv(g0))),y=Math.max(30,ring(g0,tx)),w=tw(t)*1.15+20,A=arc(g0);if(A.length)ax+=`<path d="M${A.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join("L")}" fill="none" stroke="#d9412b" stroke-width="2.5" stroke-dasharray="7 6"/>`;ax+=`<rect x="${tx-w/2}" y="${y-27}" width="${w}" height="24" rx="6" fill="#d9412b"/><text x="${tx}" y="${y-10}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${t}</text>`;}
    return{band,line,ax:`<rect width="${AXW}" height="${Math.max(0,gy)}" fill="#fff" opacity=".82"/>`+ax};}
  /* ---- 表示 ---- */
  const GR=q=>Math.max(44,S.gd*q+(S.fh?24:0));
  function ext(q){if(S.all)return[S.x0*q-4,S.x1*q+4];const z=clampv(12,17,14*q)/14;let a=S.x0*q,b=S.x1*q;if(!S.crowns.length){a=1e9;b=-1e9;}S.nodes.forEach(o=>{const w=(S.crowns.length?Math.min(o.w*z,60):o.w*z)+12;a=Math.min(a,o.X*q-(o.s<0?w:50*q));b=Math.max(b,o.X*q+(o.s>0?w:50*q));});return[a-6,b+6];}
  function fitk(){let q=1.3;for(;q>.02;q*=.985){const[a,b]=ext(q);if(b-a<=vw-AXW&&-S.y0*q+GR(q)+(S.crowns.length?16:0)<=vh)break;}return q;}
  function clamp(){k=clampv(fitK*.85,KMAX,k);const w=vw-AXW,c=(lo,hi,v)=>lo>hi?(lo+hi)/2:clampv(lo,hi,v);
    // 画面より小さいときは中央（縦は地面を下に）、大きいときは端まで動かせる
    const[ea,eb]=ext(k),W=eb-ea;tx=W<=w+1?AXW+(w-W)/2-ea:c(vw-S.x1*k-w*.3,AXW-S.x0*k+w*.3,tx);const H=-S.y0*k+GR(k);ty=H<=vh+1?vh-GR(k):c(vh-GR(k),-S.y0*k+vh*.2,ty);}
  const sh=()=>{const s=k/C.k,t=`translate(${(tx-s*(C.tx+mx)).toFixed(2)}px,${(ty-s*(C.ty+my)).toFixed(2)}px) scale(${s.toFixed(5)})`;cb.style.transform=cl.style.transform=t;};
  function full(lab){const t=performance.now();clearTimeout(idle);idle=0;C={k,tx,ty};S.tk=ticks();drawBase();drawLeaves(lab);sh();cost=cost*.5+(performance.now()-t)*.5;}
  function render(){if(!S||vw<50||!svg.querySelector("#gt-w"))return;const moving=anim||flyId,z=Math.abs(labK/k-1);
    if(g0>1e8&&(z>.02||Math.abs(S.lx-tx)>mx*.6||Math.abs(S.lyy-ty)>my*.6))labels();
    svg.setAttribute("viewBox",`0 0 ${vw} ${vh}`);svg.querySelector("#gt-w").setAttribute("transform",`translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${k.toFixed(5)})`);
    svg.querySelector("#gt-sign").setAttribute("transform",`translate(0,${9/k}) scale(${clampv(.95,1.2,k)/k})`);if(sel||pk)drawSel();
    if(!anim){const s=C?k/C.k:0,out=!C||s>1.75||s<.6||Math.abs(tx-(C.tx+mx)*s+mx*s-tx*0)>1e9||tx-s*(C.tx+mx)>1||ty-s*(C.ty+my)>1||tx-s*(C.tx+mx)+(vw+2*mx)*s<vw-1||ty-s*(C.ty+my)+(vh+2*my)*s<vh-1;
      if(cost<11&&!flyId)full(true);else if(out)full(false),settle();else{sh();settle();}}
    const T=anim&&S.tk||ticks();S.tk=T;svg.querySelector("#gt-ax").innerHTML=T.ax;O.zoomed(k/fitK,S);}
  function settle(){clearTimeout(idle);idle=setTimeout(()=>{idle=0;if(!S||anim||flyId)return;labels();full(true);svg.querySelector("#gt-w").setAttribute("transform",`translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${k.toFixed(5)})`);O.zoomed(k/fitK,S);},110);}
  const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render();});};
  function set(f,ns,cats,seg){F0=[f,ns,cats,seg,vw,vh];S=null;pk=null;cancelAnimationFrame(anim);anim=0;cancelAnimationFrame(flyId);flyId=0;g0=1e9;C=null;sizeCv();
    const N=cats.reduce((a,c)=>a+c.n,0),z=N?clampv(1,2.6,Math.sqrt(ns.length*(f.all?200:3600)/(N*14.5))):1;CW=5*z;CH=2.9*z;KMAX=N?27/z:3;thin=f.all?.36:1;
    const g=clock(ns,cats,seg),A=Math.sqrt(N*CW*CH+ns.length*(f.all?600:5600));let best=-1,bm=1;
    // 画面にいちばん大きく入る縦横の比を探す（横が余れば低く、縦が余れば高くして、4〜5回で決める）
    let m=vw>vh?1.3:2.1;for(let i=0;i<6;i++){const L=layout(f,ns,cats,Math.max(N?380:420,A*m),g),a=(vw-AXW)/(L.x1-L.x0),b=(vh-(L.fh?40:16))/(L.gd-L.y0),q=Math.min(a,b)*(L.low?.8:1);if(q>best){best=q;S=L;bm=m;}const r=Math.pow(b/a,.72);if(Math.abs(r-1)<.03||m*r<.4||m*r>6)break;m*=r;}
    leavesAt(S);shapes();fitK=fitk();frame();cost=99;}
  function grow(ms){cancelAnimationFrame(anim);if(matchMedia("(prefers-reduced-motion: reduce)").matches){g0=1e9;draw();return;}
    const H=S.top+60,me=S,x=xl;let t0=0,n=0;S.crowns.forEach(o=>{const i=new Uint32Array(o.cat.n);for(let j=0;j<i.length;j++)i[j]=j;o.ord=i.sort((a,b)=>o.ly[a]-o.ly[b]);o.pt=0;});
    svg.querySelector("#gt-lab").innerHTML="";HB=[];C={k,tx,ty};sh();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cl.width,cl.height);
    const w=Math.max(CW*k*1.12,1.5),h=Math.max(CH*k*1.2,1.2),st=Math.max(1,Math.floor(w*h*.62/(CW*CH*k*k)));
    // 落ち葉は先に置いておく
    if(S.fw){x.setTransform(dpr,0,0,dpr,dpr*(tx+mx),dpr*(ty+my));const a=Math.max(w*S.fz,1.5),b=Math.max(h*S.fz,1.2),q=Math.max(1,Math.floor(a*b*.62/(CW*CH*S.fz*S.fz*k*k)));S.crowns.forEach(o=>{for(let i=o.cat.n;i<o.cat.n+o.cat.m;i+=q){x.fillStyle=o.cat.dry[o.sh[i]];x.fillRect(o.LX[i]*k-a/2,o.LY[i]*k-b/2,a,b);}});}
    const step=t=>{if(S!==me)return;if(!t0){t0=t;}const u=Math.min(1,Math.max(0,(t-t0)/ms));if(u>=1){anim=0;g0=1e9;labels();full(true);render();return;}
      g0=30+(H-30)*(ms>3000?u:1-Math.pow(1-u,2));S.tk=ticks();if(!(n++%(cost>30?3:1)))drawBase();x.setTransform(dpr,0,0,dpr,dpr*(tx+mx),dpr*(ty+my));
      S.crowns.forEach(o=>{const c=[0,1,2,3].map(i=>colOf(o,i)),O_=o.ord;while(o.pt<O_.length&&o.ly[O_[o.pt]]<=g0){const i=O_[o.pt++];if(i%st)continue;x.fillStyle=c[o.sh[i]];x.fillRect(o.LX[i]*k-w/2,o.LY[i]*k-h/2,w,h);}});
      render();anim=requestAnimationFrame(step);};g0=30;anim=requestAnimationFrame(step);}
  function fly(k1,wx,wy,ms,cx,cy){cancelAnimationFrame(flyId);cancelAnimationFrame(anim);anim=0;g0=1e9;home=false;const k0=k,x0=wx*k+tx,y0=wy*k+ty;cx??=AXW+(vw-AXW)/2;cy??=vh*.5;k1=clampv(fitK*.85,KMAX,k1);let t0=0;if(matchMedia("(prefers-reduced-motion: reduce)").matches)ms=1;
    const st=t=>{t0||=t;const u=Math.min(1,(t-t0)/ms),e=u*u*(3-2*u);k=k0*Math.pow(k1/k0,e);tx=x0+(cx-x0)*e-wx*k;ty=y0+(cy-y0)*e-wy*k;clamp();if(u<1){render();flyId=requestAnimationFrame(st);}else{flyId=0;labels();full(true);render();}};flyId=requestAnimationFrame(st);}
  // 画面の点にあるもの：名前・札 → 点 → 葉
  function hit(px,py,touch){if(!S)return null;const wx=(px-tx)/k,wy=(py-ty)/k,z=(touch?7:3)/k;
    for(const b of HB)if(wx>b[0]-z&&wx<b[1]+z&&wy>b[2]-z&&wy<b[3]+z)return b[4].cat?{t:"cat",o:b[4],c:b[4].cat}:{t:"node",n:b[4].n};
    const R=(touch?18:12)/k;let bn=null,bd=R;S.nodes.forEach(o=>{const d=Math.hypot(o.X-wx,o.Y-wy);if(d<bd){bd=d;bn=o;}});if(bn&&(!S.all||k>.5))return{t:"node",n:bn.n};
    for(const b of LB)if(wx>b[0]&&wx<b[1]&&wy>b[2]&&wy<b[3])return{t:"leaf",o:b[4],c:b[4].cat,i:b[5]};
    let bo=null,bi=-1,bq=1;S.crowns.forEach(o=>{const t=(B,a,b,z)=>{if(!B||wx<B[0]||wx>B[1]||wy<B[2]||wy>B[3])return;for(let i=a;i<b;i++){const dx=(o.LX[i]-wx)/(CW*z*.62),dy=(o.LY[i]-wy)/(CH*z*.75),q=dx*dx+dy*dy;if(q<bq){bq=q;bo=o;bi=i;}}};t(o.bb,0,o.cat.n,1);t(o.fb,o.cat.n,o.cat.n+o.cat.m,S.fz);});
    return bo?{t:"leaf",o:bo,c:bo.cat,i:bi,small:CW*k<(touch?26:11)}:null;}
  return{
    init(o){O=o;svg=o.svg;cb=o.base;cl=o.leaf;xb=cb.getContext("2d");xl=cl.getContext("2d");},size(w,h){vw=w;vh=h;},set,draw,grow,hit,
    has:()=>!!S,cats:()=>S?S.crowns.map(o=>o.cat):[],scale:()=>[k,fitK,CW*k],
    refit(){if(S&&home){if(Math.abs(vw/F0[4]-1)>.08||Math.abs(vh/F0[5]-1)>.12)set(...F0.slice(0,4));else{sizeCv();C=null;fitK=fitk();}this.home();return;}if(S){sizeCv();C=null;fitK=fitk();}},
    stop(){if(anim){cancelAnimationFrame(anim);anim=0;g0=1e9;C=null;labK=0;}if(flyId){cancelAnimationFrame(flyId);flyId=0;}},
    fit(){this.stop();if(!S)return;fly(fitK,(S.x0+S.x1)/2,(S.y0+S.gd)/2,500);home=true;},
    home(){this.stop();home=true;k=fitK;tx=AXW+(vw-AXW)/2;ty=vh-GR(k);clamp();labK=0;draw();},
    zoomAt(cx,cy,f){home=false;const wx=(cx-tx)/k,wy=(cy-ty)/k;k*=f;k=clampv(fitK*.85,KMAX,k);tx=cx-wx*k;ty=cy-wy*k;clamp();draw();},
    zoomTo(px,py,f){fly(k*f,(px-tx)/k,(py-ty)/k,450);},
    read(){const f=Math.max(1,(S.crowns.length?(vw<600?88:96)/CW:1)/k);let p=[0,-S.top*.6];if(S.crowns.length&&f>1.2){const o=S.crowns.reduce((a,b)=>b.cat.n>a.cat.n?b:a);p=[o.LX[0],o.LY[0]];fly(k*f,p[0],p[1],900);}else if(f>1)this.zoomAt(AXW+(vw-AXW)/2,vh*.5,f);},
    pos:()=>[tx,ty],moveTo(x,y){home=false;this.stop();tx=x;ty=y;clamp();draw();},
    select(id,center){const ch=sel!==id;sel=id;if(id)pk=null;if(!S)return;const o=id&&S.V.get(id);if(ch){labK=0;C=null;}drawSel();if(o&&center){this.stop();const q=clampv(S.all?1.6:.95,3,k);fly(q,o.X,o.Y,700,AXW+(vw-AXW)*.45);return;}clamp();draw();},
    leaf(c,i,center){const o=c&&S&&S.crowns.find(q=>q.cat===c);pk=o?[o,i]:null;if(sel){sel=null;labK=0;C=null;}drawSel();if(o&&center)fly(Math.max(k,(vw<600?92:104)/CW/(i>=o.cat.n?S.fz:1)),o.LX[i],o.LY[i],900);else draw();},
    toCat(c){const o=S&&S.crowns.find(q=>q.cat===c);if(!o)return;const b=o.bb,q=Math.min((vw-AXW)*.86/(b[1]-b[0]),vh*.8/(b[3]-b[2]));fly(clampv(fitK,8,Math.max(q,fitK*1.15)),(b[0]+b[1])/2,(b[2]+b[3])/2,800);}
  };
})();
