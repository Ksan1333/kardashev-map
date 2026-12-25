/* ---------- 系統樹を「木」の形で描く（下から上へ時代が進む） ----------
   1分野＝1本の木。縦＝時代（要素が多い時代ほど広く取る）、枝の太さ＝その先にある要素の数、葉＝今の状態。
   時代は根元を中心とした扇形の弧（年輪）で表す。上ほど横に広がるので、枝が斜め上へ開く。
   配置：子の枝を新しい順に幹の近くから左右へ置き、前に置いた枝とぶつからない所まで外へ逃がす（枝どうしは交わらない）。 */
window.GTREE=(()=>{
  const BASE=170,BIN=8,INK="#3b2a20",AXW=52,RHO=.28;
  const LEAF={alive:["#cfe8b8","#8fbf6a","#4f9a45","#79b84f"],fade:["#f7e3a6","#dcb556","#d99a2b","#e8bd4f"],fut:["#dff3ee","#8fcfc0","#5fb8a6","#9ad9cb"]};
  let S=null,home=true,F0=null,k=1,tx=0,ty=0,vw=0,vh=0,fitK=1,g0=1e9,raf=0,labK=0,anim=0,svg=null,O=null,sel=null;
  const tw=s=>[...s].reduce((n,c)=>n+(c.charCodeAt(0)>255?14:8),0);
  const wid=c=>1.8+2.3*Math.pow(c,.56);
  // 時代→高さ。年の目盛りと要素の数を混ぜて、混む時代を広げる
  function scale(ns,H,seg){const bs=[...new Set(ns.map(n=>n.b))].sort((a,b)=>a-b),N=ns.length,cum=[];let c=0;const cnt={};ns.forEach(n=>cnt[n.b]=(cnt[n.b]||0)+1);bs.forEach(b=>{cum.push(c+cnt[b]/2);c+=cnt[b];});
    const lin=seg(bs[0]),span=Math.max(1e-6,seg(1e9)-lin);
    const cdf=y=>{if(y<=bs[0])return 0;const L=bs.length-1;if(y>=bs[L])return 1;let a=0,b=L;while(b-a>1){const m=(a+b)>>1;bs[m]<=y?a=m:b=m;}const c0=cum[0],cs=cum[L]-c0||1;return((cum[a]+(cum[b]-cum[a])*(y-bs[a])/(bs[b]-bs[a]))-c0)/cs;};
    return y=>BASE+H*(.22*(seg(y)-lin)/span+.78*cdf(y));}
  function layout(f,ns,H,seg){
    const U=scale(ns,H,seg),ids=new Map(ns.map(n=>[n.id,n]));
    const V=new Map(ns.map(n=>[n.id,{n,kids:[],w:Math.max(tw(n.name),52)}])),root={n:null,kids:[],y:0,w:0};
    ns.forEach(n=>{let p=n.p&&f.map[n.p];while(p&&!ids.has(p.id))p=p.p&&f.map[p.p];const o=V.get(n.id);o.par=p&&p!==n?V.get(p.id):root;o.par.kids.push(o);});
    const count=o=>o.c=(o.n?1:0)+o.kids.reduce((s,c)=>s+count(c),0);count(root);
    let top=0;const setY=(o,py)=>{if(o.n)o.y=Math.max(U(o.n.b),py+(o.par===root?50:36));top=Math.max(top,o.y);o.kids.forEach(c=>setY(c,o.y));};setY(root,0);
    const sc=y=>(RHO+Math.min(1,y/top))/(RHO+1),NB=Math.ceil((top+80)/BIN),bi=y=>Math.max(0,Math.min(NB-1,Math.floor(y/BIN)));
    const mark=(m,M,y0,y1,a,b)=>{for(let i=bi(y0);i<=bi(y1);i++){if(a<m[i])m[i]=a;if(b>M[i])M[i]=b;}};
    function place(o,s){const m=new Float32Array(NB).fill(1e9),M=new Float32Array(NB).fill(-1e9);o.s=s;
      if(o.n){const L=(16+o.w)/sc(o.y),e=24/sc(o.y);mark(m,M,o.y-24,o.y+24,s>0?-e:-L,s>0?L:e);}
      const ks=[...o.kids].sort((a,b)=>b.y-a.y||a.c-b.c);const lf={1:1e9,[-1]:1e9};
      ks.forEach((c,i)=>{let el=0,er=0;for(let j=0;j<NB;j++)if(m[j]<1e8){el=Math.max(el,-m[j]);er=Math.max(er,M[j]);}const cs=!i?s:el<er?-1:1,q=place(c,cs);let x=i?40:8;
        for(let j=0;j<NB;j++){if(q.m[j]>1e8||m[j]>1e8)continue;const d=cs>0?M[j]-q.m[j]:q.M[j]-m[j];const g=12/sc(j*BIN);if(d+g>x)x=d+g;}
        c.rx=cs*x;c.fy=Math.max(o.y+5,Math.min(c.y-16-Math.min(130,x*.42),lf[cs]-7));lf[cs]=c.fy;
        for(let j=0;j<NB;j++){if(q.m[j]>1e8)continue;m[j]=Math.min(m[j],q.m[j]+c.rx);M[j]=Math.max(M[j],q.M[j]+c.rx);}
        mark(m,M,c.fy,c.y,Math.min(0,c.rx),Math.max(0,c.rx));});
      const lk=ks.length?Math.max(...ks.map(c=>c.fy)):o.y;o.end=lk;mark(m,M,o.y,lk,-4,4);return{m,M};}
    place(root,1);
    const abs=(o,x)=>{o.x=x;o.kids.forEach(c=>abs(c,x+c.rx));};abs(root,0);
    let xa=0,xb=0;const R0=RHO*top,RT=R0+top;[...V.values()].forEach(o=>{xa=Math.min(xa,o.x);xb=Math.max(xb,o.x);});const mid=(xa+xb)/2; // 左右の広がりが違うときは、幹ごとゆるく傾けて釣り合わせる
    const W=(x,y)=>{const u=Math.min(1,y/top/.6),th=(x-mid*u*u*(3-2*u))/RT,q=R0+y;const f=70*Math.min(1,Math.abs(x)/220);let h=q*Math.cos(th)-R0;if(f>1&&h<f)h=f*Math.exp((h-f)/f); // 低い枝が地面に潜らないようにする
      return[q*Math.sin(th)+7*Math.sin(y/120+x/420)*Math.min(1,y/200),-h];};
    const nodes=[...V.values()];let x0=-150,x1=150,yt=0,tm=0,low=0;nodes.forEach(o=>{[o.X,o.Y]=W(o.x,o.y);tm=Math.max(tm,Math.abs(Math.atan2(o.X,R0-o.Y)));if(o.Y>-34)low=1;const L=(16+o.w)*1.25;x0=Math.min(x0,o.X-(o.s<0?L:46));x1=Math.max(x1,o.X+(o.s>0?L:46));yt=Math.min(yt,o.Y);});
    return{f,U,root,nodes,V,top,W,R0,tm,low,x0:x0-14,x1:x1+14,y0:yt-62,y1:58};
  }
  // 中心線と太さから、先細りの枝の形を作る
  function limb(p,w){let a="",b="";const n=p.length;for(let i=0;i<n;i++){const q=p[Math.max(0,i-1)],r=p[Math.min(n-1,i+1)];let dx=r[0]-q[0],dy=r[1]-q[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const h=w[i]/2;a+=`${i?"L":"M"}${(p[i][0]-dy*h).toFixed(1)},${(p[i][1]+dx*h).toFixed(1)}`;b=`L${(p[i][0]+dy*h).toFixed(1)},${(p[i][1]-dx*h).toFixed(1)}`+b;}return a+b+"Z";}
  function geom(L){
    const lim=[];L.live=o=>o.lv??=(!o.n||O.status(o.n)!=="dead"||o.kids.some(L.live));
    const walk=o=>{
      if(o.end>o.y+1||!o.n){const p=[],w=[],e=Math.max(o.end,o.y+6),st=Math.max(2,Math.ceil((e-o.y)/12));
        for(let i=0;i<=st;i++){const y=o.y+(e-o.y)*i/st;let c=0;o.kids.forEach(q=>{c+=q.c*Math.max(0,Math.min(1,(q.fy-y)/16+.5));});p.push(L.W(o.x,y));w.push(Math.max(wid(Math.max(1,c)),2)*(o.n?1:1+1.1*Math.exp(-y/26)));}
        lim.push([limb(p,w),o,o]);}
      o.kids.forEach(c=>{const p=[],w=[],x0=o.x,x1=c.x,a=c.fy,b=c.y,wa=wid(c.c),wb=c.kids.length?wid(Math.max(1,c.c-1)):2;
        for(let i=0;i<=14;i++){const t=i/14,u=1-t,B=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];p.push(L.W(B[0]*x0+B[1]*(x0+(x1-x0)*.5)+B[2]*x1+B[3]*x1,B[0]*a+B[1]*(a+(b-a)*.12)+B[2]*(b-(b-a)*.6)+B[3]*b));w.push(wa*1.15+(wb-wa*1.15)*t);}
        const sp=[];for(let i=0;i<=8;i++)sp.push(L.W(o.x,o.y+(a-o.y)*i/8));c.line=sp.concat(p);lim.push([limb(p,w),c,o]);walk(c);});};
    walk(L.root);return lim;}
  const kind=o=>{const s=O.status(o.n);return s==="dead"?"dead":o.n.b>2026.5?"fut":s==="fade"?"fade":"alive";};
  const leafP="M0,0C4,-7 14,-7 19,0C14,6 4,6 0,0Z";
  const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
  function paint(){
    const L=S,lim=geom(L),crown={alive:"",fade:"",fut:""};let lv="",dots="",hit="";
    L.nodes.forEach((o,i)=>{const kd=kind(o),x=o.X,y=o.Y,r=o.kids.length?40:58;
      if(kd!=="dead"){const a=(i*37)%360*Math.PI/180;[[0,-6,r],[Math.cos(a)*r*.6,-8+Math.sin(a)*r*.45,r*.72],[-Math.cos(a)*r*.6,-10-Math.sin(a)*r*.4,r*.66]].forEach(([dx,dy,q])=>crown[kd]+=`<circle cx="${(x+dx).toFixed(1)}" cy="${(y+dy).toFixed(1)}" r="${q.toFixed(1)}"/>`);
        const c=LEAF[kd];(o.kids.length?[-165,-115,-65,-15]:[-190,-155,-122,-90,-58,-25,10]).forEach((d,j)=>lv+=`<path data-y="${o.y}" d="${leafP}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${d+(i*13+j*7)%22-11}) scale(${j%3?1.75:1.45})" fill="${c[2+j%2]}"/>`);}
      else lv+=`<path d="M${x},${y}l-7,-11M${x},${y}l6,-13" stroke="#8b8580" stroke-width="2" stroke-linecap="round" fill="none"/>`;
      // 細い枝に小さな葉を付ける（生きている枝だけ）
      if(L.live(o)&&o.c<=4&&o.line){let acc=0,q=o.line[8],side=1;for(let j=9;j<o.line.length;j++){const p=o.line[j],dx=p[0]-q[0],dy=p[1]-q[1];acc+=Math.hypot(dx,dy);q=p;if(acc<30||Math.hypot(p[0]-x,p[1]-y)<20)continue;acc=0;side=-side;const c=LEAF[kd==="dead"?"alive":kd],an=Math.atan2(dy,dx)*180/Math.PI+side*48;lv+=`<path d="${leafP}" transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) rotate(${an.toFixed(0)}) scale(.95)" fill="${c[2+(j&1)]}"/>`;}}
      const inv=O.inv(o.n);
      dots+=inv?`<circle cx="${x}" cy="${y}" r="13" fill="#f2b51d" stroke="${INK}" stroke-width="1.6"/><circle cx="${x-4}" cy="${y-4.3}" r="3" fill="#fff"/>`:`<circle cx="${x}" cy="${y}" r="7" fill="${kd==="dead"?"#a19b96":L.f.color}" stroke="#fff" stroke-width="2"/>`;
      hit+=`<circle class="g-hit" data-f="${L.f.key}" data-id="${o.n.id}" cx="${x}" cy="${y}" r="22" fill="transparent"/>`;});
    const col=([,o])=>!L.live(o)?"#b3aca6":o.n&&o.n.b>2026.5?"#c9a483":"#96643f";
    const cr=Object.entries(crown).filter(e=>e[1]).map(([q,h])=>[`<g fill="${LEAF[q][1]}" stroke="${LEAF[q][1]}" stroke-width="3.4">${h}</g>`,`<g fill="${LEAF[q][0]}">${h}</g>`]);
    const nm=L.f.name,bw=tw(nm)*1.15+34,gx=Math.max(L.x1-L.x0,vw/fitK)*1.5;
    svg.innerHTML=`<defs><clipPath id="gt-clip"><circle id="gt-cr" cx="0" cy="${L.R0}" r="9e4"/></clipPath></defs><rect width="100%" height="100%" fill="#f3f9fd"/><g id="gt-band"></g>
      <g id="gt-w"><path d="M${-gx},3000V16Q0,-22 ${gx},16V3000Z" fill="#a9d08a"/><path d="M${-gx},3000V34Q0,-2 ${gx},34V3000Z" fill="#8fbe6f"/>
      <g clip-path="url(#gt-clip)"><g id="gt-dim">${cr.map(c=>c[0]).join("")}${cr.map(c=>c[1]).join("")}
      <g fill="${INK}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round">${lim.map(l=>`<path d="${l[0]}"/>`).join("")}</g>${lim.map(l=>`<path d="${l[0]}" fill="${col(l)}"/>`).join("")}${lv}</g><g id="gt-sel"></g>${dots}</g>
      <path d="M-${wid(L.root.c)*1.2+16},8Q0,-10 ${wid(L.root.c)*1.2+16},8Q0,22 -${wid(L.root.c)*1.2+16},8Z" fill="#7fae5f"/>
      <g id="gt-sign" class="g-hit" data-field="${L.f.key}"><rect x="${-bw/2}" y="0" width="${bw}" height="26" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="0" y="19" text-anchor="middle" font-size="16" font-weight="900" fill="#1b2130" font-family="Zen Kaku Gothic New,Noto Sans JP,sans-serif">${esc(nm)}</text></g>
      ${hit}<g id="gt-lab"></g></g><g id="gt-ax"></g>`;
    labK=0;drawSel();}
  function drawSel(){const g=svg.querySelector("#gt-sel"),d=svg.querySelector("#gt-dim");if(!g)return;let h="";const o=sel&&S.V.get(sel);
    d.setAttribute("opacity",o?.5:1);
    if(o){for(let q=o;q&&q.n;q=q.par)h+=`<path d="M${q.line.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join("L")}" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      const link=(a,b)=>{const mx=(a.X+b.X)/2,my=Math.min(a.Y,b.Y)-50;h+=`<path d="M${a.X},${a.Y}Q${mx},${my} ${b.X},${b.Y}" fill="none" stroke="#4b5063" stroke-width="2.5" stroke-dasharray="7 5"/>`;};
      if(o.n.to&&S.V.get(o.n.to))link(o,S.V.get(o.n.to));S.nodes.forEach(q=>{if(q.n.to===sel)link(q,o);});
      h+=`<circle cx="${o.X}" cy="${o.Y}" r="13" fill="none" stroke="#1b2130" stroke-width="3"/>`;}
    g.innerHTML=h;labK=0;}
  // 名前：画面で読める大きさを保ち、重なるものは先の要素が多い方を残す（拡大すると全部出る）
  function labels(){const fs=Math.max(12,Math.min(17,14*k)),r=fs/14/k,box=[],an=new Set();if(sel)for(let q=S.V.get(sel);q&&q.n;q=q.par)an.add(q);let h="",cnt=0;
    [...S.nodes].sort((a,b)=>an.has(b)-an.has(a)||b.c-a.c||O.inv(b.n)-O.inv(a.n)||a.y-b.y).forEach(o=>{const yr=O.years(o.n),w=Math.max(tw(o.n.name),tw(yr)*.8)*r,hh=30*r,x=o.X+o.s*10,a=o.s>0?x:x-w,b=o.Y-11*r;
      const y0=b-4*r,y1=b+hh;if(!an.has(o)&&box.some(q=>a<q[1]+4*r&&a+w>q[0]-4*r&&y0<q[3]&&y1>q[2]))return;box.push([a,a+w,y0,y1]);cnt++;const dead=kind(o)==="dead",on=an.has(o),an2=o.s>0?"":' text-anchor="end"';
      h+=`<g class="g-hit" data-f="${S.f.key}" data-id="${o.n.id}" data-y="${o.y}"${sel&&!on?' opacity=".55"':""}><rect x="${a}" y="${y0}" width="${w}" height="${hh+4*r}" fill="transparent"/><g stroke="#fff" stroke-width="${3.6*r}" stroke-linejoin="round" paint-order="stroke"><text x="${x}" y="${b+11*r}"${an2} font-size="${14*r}" font-weight="700" fill="${dead?"#6a655f":"#1b2130"}">${esc(o.n.name)}</text><text x="${x}" y="${b+24*r}"${an2} font-size="${11*r}" fill="#4c5265">${yr}</text></g></g>`;});
    svg.querySelector("#gt-lab").innerHTML=h;labK=k;S.shown=cnt;}
  function axis(){const cx=tx,cy=S.R0*k+ty,RR=y=>(S.R0+S.U(y))*k,TH=Math.min(1.25,S.tm+.32),gy=Math.min(vh,8*k+ty);let bd="",ax="";const ylo=S.nodes.reduce((m,o)=>Math.min(m,o.n.b),1e9),yhi=O.end(),used=[];
    const arc=R=>`M${cx-R*Math.sin(TH)},${cy-R*Math.cos(TH)}A${R},${R} 0 0 1 ${cx+R*Math.sin(TH)},${cy-R*Math.cos(TH)}`;
    // 弧の左の端（画面の外なら、画面の左端と交わる所）に年を書く
    const at=(R,pad)=>{let x=cx-R*Math.sin(TH);if(x<pad)x=pad;const d=cx-x;if(d<0&&R<-d||d>R)return null;const y=cy-Math.sqrt(R*R-d*d);return y>10&&y<gy-6&&x<vw-40?[x,y]:null;};
    const hit=(x,y,w)=>used.some(u=>Math.abs(u[1]-y)<17&&Math.abs(u[0]-x)<w+44);
    O.era.forEach(([nm,a,b],i)=>{if(b<=ylo||a>=yhi)return;const r1=RR(Math.max(a,ylo)),r2=b>=yhi?RR(yhi)+34*k:RR(b);
      bd+=`<path d="${arc(r2)}L${cx+r1*Math.sin(TH)},${cy-r1*Math.cos(TH)}A${r1},${r1} 0 0 0 ${cx-r1*Math.sin(TH)},${cy-r1*Math.cos(TH)}Z" fill="${i%2?"#d6e8f4":"#e8f3fa"}"/>`;
      if(r2-r1>20){const p=at((r1+r2)/2,8),t=nm.replace(/^Type (I+V?)へ$/,"Type $1へ");if(p){used.push(p);ax+=`<text x="${p[0]}" y="${p[1]+5}" font-size="13.5" font-weight="900" fill="#1b2130" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;}}});
    const put=y=>{const R=RR(y),p=at(R,8);if(!p||hit(p[0],p[1],0))return;used.push(p);bd+=`<path d="${arc(R)}" fill="none" stroke="#9fbccd" stroke-width="1" stroke-dasharray="2 5"/>`;ax+=`<text x="${p[0]}" y="${p[1]+4}" font-size="11.5" fill="#3c4356" stroke="#fff" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">${O.short(y)}</text>`;};
    const ys=[ylo];O.era.forEach(([,a,b])=>{if(b>ylo&&b<yhi)ys.push(b);});[1e5,1e4,1000,500,100,50,10].forEach(s=>O.era.forEach(([,a,b])=>{if(b<=ylo||a>=yhi||(b-a)/s>60)return;for(let y=Math.ceil(Math.max(a,ylo)/s)*s;y<Math.min(b,yhi);y+=s)ys.push(y);}));[...new Set(ys)].forEach(put);
    if(g0<1e8){const R=(S.R0+g0)*k;let a=ylo,b=yhi;for(let i=0;i<50;i++){const m=(a+b)/2;S.U(m)<g0?a=m:b=m;}const t=O.short(Math.round(b-a<1e-3?b:a)),y=Math.max(30,cy-R),w=tw(t)*1.15+20;ax+=`<path d="${arc(R)}" fill="none" stroke="#d9412b" stroke-width="2.5" stroke-dasharray="7 6"/><rect x="${cx-w/2}" y="${y-27}" width="${w}" height="24" rx="6" fill="#d9412b"/><text x="${cx}" y="${y-10}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${t}</text>`;}
    svg.querySelector("#gt-band").innerHTML=bd;svg.querySelector("#gt-ax").innerHTML=`<rect width="${AXW}" height="${Math.max(0,gy)}" fill="#fff" opacity=".82"/>`+ax;}
  function ext(q){const z=Math.max(12,Math.min(17,14*q))/14;let a=1e9,b=-1e9;S.nodes.forEach(o=>{const w=o.w*z+12;a=Math.min(a,o.X*q-(o.s<0?w:50*q));b=Math.max(b,o.X*q+(o.s>0?w:50*q));});return[a-6,b+6];}
  function fitk(){let q=1.3;for(;q>.05;q*=.985){const[a,b]=ext(q);if(b-a<=vw-AXW&&-S.y0*q+GR(q)<=vh)break;}return q;}
  const GR=q=>Math.max(40,58*q);
  function clamp(){k=Math.max(fitK*.85,Math.min(2.6,k));const w=vw-AXW,c=(lo,hi,v)=>lo>hi?(lo+hi)/2:Math.max(lo,Math.min(hi,v));
    // 画面より小さいときは中央（縦は地面を下に）、大きいときは端まで動かせる
    const[ea,eb]=ext(k),W=eb-ea;tx=W<=w+1?AXW+(w-W)/2-ea:c(vw-S.x1*k-w*.3,AXW-S.x0*k+w*.3,tx);const H=-S.y0*k+GR(k);ty=H<=vh+1?vh-GR(k):c(vh-GR(k),-S.y0*k+vh*.2,ty);}
  function render(){if(!S||vw<50||!svg.querySelector("#gt-w"))return;if(Math.abs(labK/k-1)>.02)labels();svg.setAttribute("viewBox",`0 0 ${vw} ${vh}`);svg.querySelector("#gt-w").setAttribute("transform",`translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${k.toFixed(4)})`);
    svg.querySelector("#gt-sign").setAttribute("transform",`translate(0,${9/k}) scale(${Math.max(.95,Math.min(1.2,k))/k})`);const cr=svg.querySelector("#gt-cr");cr.setAttribute("r",g0<1e8?S.R0+g0:9e4);svg.querySelectorAll("#gt-lab>g").forEach(e=>e.style.visibility=+e.dataset.y>g0?"hidden":"");axis();O.zoomed(k/fitK,S.shown,S.nodes.length);}
  const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render();});};
  function set(f,ns,seg){F0=[f,ns,seg,vw];S=null;cancelAnimationFrame(anim);g0=1e9;let best=-1;const N=ns.length;[7,9,11,14,17,21,26,32,40].forEach(m=>{const H=Math.max(420,N*m+160),L=layout(f,ns,H,seg),q=Math.min((vw-AXW)/(L.x1-L.x0),vh/(L.y1-L.y0));if((L.low||L.tm>1.02)&&m<40)return;if(q>best){best=q;S=L;}});fitK=fitk();paint();}
  function grow(ms){cancelAnimationFrame(anim);if(matchMedia("(prefers-reduced-motion: reduce)").matches){g0=1e9;draw();return;}const t0=performance.now(),H=S.top+60,me=S;const st=t=>{if(S!==me){return;}const u=Math.min(1,Math.max(0,(t-t0)/ms));if(u>=1){g0=1e9;render();return;}g0=30+(H-30)*(ms>3000?u:1-Math.pow(1-u,2));render();anim=requestAnimationFrame(st);};g0=30;anim=requestAnimationFrame(st);}
  return{
    init(o){O=o;svg=o.svg;},size(w,h){vw=w;vh=h;},set,draw,grow,
    refit(){if(S&&home){if(Math.abs(vw/F0[3]-1)>.08)set(...F0);else fitK=fitk();this.home();return;}if(S)fitK=fitk();},
    stop(){cancelAnimationFrame(anim);g0=1e9;},
    fit(){home=true;k=fitK;clamp();draw();},
    // 最初の表示：全体が入る大きさ。狭い画面では、名前がいくつも読める大きさまで寄って根元から見せる
    home(){home=true;k=Math.max(fitK,vw<600?.42:fitK);tx=AXW+(vw-AXW)/2;ty=vh-GR(k);clamp();draw();},
    zoomAt(cx,cy,f){home=false;const wx=(cx-tx)/k,wy=(cy-ty)/k;k*=f;k=Math.max(fitK*.85,Math.min(2.6,k));tx=cx-wx*k;ty=cy-wy*k;clamp();draw();},
    read(){const f=1/k;if(f>1)this.zoomAt(AXW+(vw-AXW)/2,vh*.5,f);},
    pos:()=>[tx,ty],moveTo(x,y){home=false;tx=x;ty=y;clamp();draw();},
    select(id,center){sel=id;if(!S)return;drawSel();const o=id&&S.V.get(id);if(o&&center){home=false;this.stop();k=Math.max(k,.95);tx=AXW+(vw-AXW)*.45-o.X*k;ty=vh*.5-o.Y*k;}clamp();draw();}
  };
})();
