/* ---------- 図案（切手）：生き物〜生体分子を、横から見た正しい形の2Dで描く ----------
   額面＝実物の大きさ、消印＝分類。刷りは特色の平塗り＋網点の影＋少しずれた輪郭。
   座標は 400×320。点の列 "x,y x,y* …" はなめらかな曲線でつなぎ、* の点だけ角にする。 */
window.PLATE=(()=>{
  const INK={K:"#1d2340",B:"#2f6fdc",D:"#173f8f",R:"#ef4b4b",Y:"#ffc928",G:"#2f9e62",E:"#1c6b45",P:"#ff9db5",W:"#fffdf6",O:"#ff8431",N:"#8f5230",T:"#d9a066",S:"#97a4b8",L:"#a5d8f3",M:"#b5e6cf",V:"#8b6be0",U:"#c9b8f5",C:"#f7d9b0",H:"#5d6b85",A:"#c22f4a"};
  const col=c=>INK[c]||c;let uid=0;const DEF={},T={};
  const parse=s=>s.trim().split(/\s+/).map(t=>{const k=t.endsWith("*"),[x,y]=t.replace("*","").split(",").map(Number);return{x,y,k};});
  const n=v=>+v.toFixed(1);
  function path(s,open){const p=parse(s),N=p.length,at=i=>open?p[Math.max(0,Math.min(N-1,i))]:p[(i+N)%N];let d=`M${p[0].x},${p[0].y}`;const tan=i=>{const q=at(i);if(q.k)return[0,0];const a=at(i-1),b=at(i+1);return[(b.x-a.x)/6,(b.y-a.y)/6];};
    for(let i=0;i<(open?N-1:N);i++){const a=at(i),b=at(i+1),ta=tan(i),tb=tan(i+1);d+=`C${n(a.x+ta[0])},${n(a.y+ta[1])} ${n(b.x-tb[0])},${n(b.y-tb[1])} ${b.x},${b.y}`;}return d+(open?"":"Z");}
  // 塗り：平塗り（1.4ずらす）→網点の影（右下の三日月）→輪郭
  function body(c,el,o={}){const id="p"+(++uid),w=o.w??2.2,sh=o.s??9;return`<g><g transform="translate(1.4,1.1)">${el(`fill="${col(c)}"`)}</g>${sh?`<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="800" height="720">${el('fill="#fff"')}<g transform="translate(${-sh},${-sh*1.2})">${el('fill="#000"')}</g></mask><rect x="-200" y="-200" width="800" height="720" fill="url(#ht)" mask="url(#${id})"/>`:""}${w?el(`fill="none" stroke="${col(o.k||"K")}" stroke-width="${w}" stroke-linejoin="round"`):""}</g>`;}
  const f=(c,s,o)=>{const d=path(s);return body(c,a=>`<path d="${d}" ${a}/>`,o);};
  const e=(c,x,y,rx,ry=rx,r=0,o)=>body(c,a=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${r?` transform="rotate(${r} ${x} ${y})"`:""} ${a}/>`,o);
  const l=(c,s,w=2,x="")=>`<path d="${path(s,1)}" fill="none" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const tb=(c,s,w)=>l("K",s,w+4)+l(c,s,w); // 輪郭つきの管（あし・首・触手）
  const pt=(c,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col(c)}"/>`;
  const fl=(c,s)=>`<path d="${path(s)}" fill="${col(c)}"/>`;
  const eye=(x,y,r=3.4)=>pt("K",x,y,r)+pt("W",x+r*.3,y-r*.35,r*.36);
  const clip=(s,h)=>{const id="q"+(++uid);return`<clipPath id="${id}"><path d="${path(s)}"/></clipPath><g clip-path="url(#${id})">${h}</g>`;};
  const mir=(h,x=200)=>h+`<g transform="translate(${2*x},0) scale(-1,1)">${h}</g>`;
  const an=(k,h,x=200,y=160)=>`<g class="pl-${k}" style="transform-origin:${x}px ${y}px">${h}</g>`;
  const rep=(k,fn)=>Array.from({length:k},(_,i)=>fn(i)).join("");
  const mv=(x,y,h,r=0,s=1)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${h}</g>`;
  const land=(c,y=258)=>`<path d="M0,${y}Q200,${y-7} 400,${y}V320H0Z" fill="${col(c)}"/>`;
  // ---- 理科の絵の部品：玉・矢印・文字・線（網点を使わず軽い） ----
  let STILL=false; // 一覧の小さい見本では動かさず、途中の1コマを描く
  const G=(x,y,h)=>`<g transform="translate(${n(x)},${n(y)})">${h}</g>`;
  const tx=(t,x,y,s=14,c="K",o={})=>`<text x="${n(x)}" y="${n(y)}" font-size="${s}" font-weight="${o.b??900}" fill="${col(c)}" text-anchor="${o.a||"middle"}"${o.h?` stroke="${col(o.h)}" stroke-width="${o.hw??3.4}" paint-order="stroke" stroke-linejoin="round"`:""}${o.x||""}>${t}</text>`;
  // 式の文字（斜体）。o.c＝色、下付きは _ で区切る
  const sym=(t,x,y,s=22,c="K",o={})=>{const[a,b]=String(t).split("_");return tx(a+(b?`<tspan font-size="${n(s*.62)}" dy="${n(s*.22)}">${b}</tspan>`:""),x,y,s,c,{h:"W",hw:4.4,...o,x:` style="font-family:'Times New Roman',Times,serif;font-style:${o.up?"normal":"italic"}"`});};
  const ball=(c,x,y,r,t,o={})=>G(x,y,`<circle r="${n(r)}" fill="${col(c)}"/><path d="M${n(.613*r)},${n(-.79*r)}A${n(r)},${n(r)} 0 1 1 ${n(-.893*r)},${n(.451*r)}A${n(r)},${n(r)} 0 0 0 ${n(.613*r)},${n(-.79*r)}Z" fill="#1d2340" opacity=".17"/><circle r="${n(r)}" fill="none" stroke="#1d2340" stroke-width="${o.w??(r>16?2.2:1.7)}"/>${r>7?`<ellipse cx="${n(-r*.4)}" cy="${n(-r*.46)}" rx="${n(r*.2)}" ry="${n(r*.11)}" transform="rotate(-42 ${n(-r*.4)} ${n(-r*.46)})" fill="#fff" opacity=".8"/>`:""}${t?tx(t,0,(o.s||r)*.36,o.s||r,o.t||(["W","Y","L","M","C","P","U","T","S"].includes(c)?"K":"W")):""}`);
  const ln=(c,x1,y1,x2,y2,w=2,x="")=>`<path d="M${n(x1)},${n(y1)}L${n(x2)},${n(y2)}" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round" fill="none" ${x}/>`;
  const arr=(c,x1,y1,x2,y2,w=6)=>{const d=Math.hypot(x2-x1,y2-y1)||1,u=(x2-x1)/d,v=(y2-y1)/d,h=Math.min(d*.6,w*2.5),q=w*1.5,bx=x2-u*h,by=y2-v*h,a=w/2,P=[[x1-v*a,y1+u*a],[bx-v*a,by+u*a],[bx-v*q,by+u*q],[x2,y2],[bx+v*q,by-u*q],[bx+v*a,by-u*a],[x1+v*a,y1-u*a]];return`<path d="M${P.map(p=>n(p[0])+","+n(p[1])).join("L")}Z" fill="${col(c)}" stroke="#1d2340" stroke-width="1.6" stroke-linejoin="round"/>`;};
  const poly=(c,P,o={})=>`<path d="M${P.map(p=>n(p[0])+","+n(p[1])).join("L")}${o.open?"":"Z"}" fill="${o.open?"none":col(c)}" stroke="${o.open?col(c):col(o.k||"K")}" stroke-width="${o.w??1.8}" stroke-linejoin="round" stroke-linecap="round"${o.x||""}/>`;
  const circ=(c,x,y,r,w=2,x_="")=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${col(c)}" stroke-width="${w}" ${x_}/>`;
  const box=(c,x,y,w,h,o={})=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.r||0}" fill="${c?col(c):"none"}"${o.k===0?"":` stroke="${col(o.k||"K")}" stroke-width="${o.w??1.8}"`}${o.x||""}/>`;
  // ---- 動き（SMIL）。play() が、見えている絵だけを1秒30コマまでで進める ----
  const seg=p=>{const q=typeof p==="string"?parse(p).map(a=>[a.x,a.y]):p,L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));return{q,L};};
  const along=(p,k)=>{const{q,L}=seg(p),t=L[L.length-1]*k;let i=1;while(i<L.length-1&&L[i]<t)i++;const f=(t-L[i-1])/((L[i]-L[i-1])||1);return[q[i-1][0]+(q[i][0]-q[i-1][0])*f,q[i-1][1]+(q[i][1]-q[i-1][1])*f];};
  const inf=(dur,b)=>`dur="${dur}s" repeatCount="indefinite"${b?` begin="${-n(b)}s"`:""}`;
  const mo=(h,p,dur,o={})=>{const b=o.b||0;if(STILL){const q=along(p,o.at??((b/dur+.35)%1));return G(q[0],q[1],h);}const q=seg(p).q;return`<g>${h}<animateMotion path="M${q.map(a=>n(a[0])+","+n(a[1])).join("L")}" ${inf(dur,b)}${o.rot?` rotate="auto"`:""}${o.kp?` calcMode="linear" keyPoints="${o.kp[0]}" keyTimes="${o.kp[1]}"`:""}/></g>`;};
  const spin=(h,x,y,dur,o={})=>STILL?`<g>${h}</g>`:`<g>${h}<animateTransform attributeName="transform" type="rotate" from="0 ${n(x)} ${n(y)}" to="${o.r?-360:360} ${n(x)} ${n(y)}" ${inf(dur,o.b)}/></g>`;
  const EZ=k=>` calcMode="spline" keySplines="${Array(k).fill(".45 0 .55 1").join(";")}"`;
  const keys=(h,P,dur,o={})=>STILL?G(...P[o.at||0],h):`<g transform="translate(${n(P[0][0])},${n(P[0][1])})">${h}<animateTransform attributeName="transform" type="translate" values="${[...P,...(o.open?[]:[P[0]])].map(p=>n(p[0])+" "+n(p[1])).join(";")}"${o.kt?` keyTimes="${o.kt}"`:""}${o.d?` calcMode="discrete"`:""} ${inf(dur,o.b)}/></g>`;
  // たくさんの点（1本の線で描く）
  const dots=(c,P,r=1.3,o=1)=>`<path d="${P.map(p=>`M${n(p[0])},${n(p[1])}h.01`).join("")}" stroke="${col(c)}" stroke-width="${2*r}" stroke-linecap="round" fill="none"${o<1?` opacity="${o}"`:""}/>`;
  const ring=(c,x,y,r0,r1,dur,w=2,b=0)=>STILL?circ(c,x,y,(r0+r1)/2,w):`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r0)}" fill="none" stroke="${col(c)}" stroke-width="${w}"><animate attributeName="r" values="${n(r0)};${n(r1)}" ${inf(dur,b)}/><animate attributeName="opacity" values="1;1;0" ${inf(dur,b)}/></circle>`;
  const bob=(h,dx,dy,dur,b)=>STILL?`<g>${h}</g>`:`<g>${h}<animateTransform attributeName="transform" type="translate" values="0 0;${dx} ${dy};0 0"${EZ(2)} keyTimes="0;.5;1" ${inf(dur,b)}/></g>`;
  const rock=(h,x,y,a,dur,b)=>STILL?`<g>${h}</g>`:`<g>${h}<animateTransform attributeName="transform" type="rotate" values="${-a} ${x} ${y};${a} ${x} ${y};${-a} ${x} ${y}"${EZ(2)} keyTimes="0;.5;1" ${inf(dur,b)}/></g>`;
  const zoom=(h,x,y,v,dur,o={})=>{const s=v[o.at??0];return G(x,y,STILL?`<g transform="scale(${s})">${G(-x,-y,h)}</g>`:`<g>${G(-x,-y,h)}<animateTransform attributeName="transform" type="scale" values="${v.join(";")}"${o.kt?` keyTimes="${o.kt}"`:""} ${inf(dur,o.b)}/></g>`);};
  const fade=(h,v,dur,o={})=>STILL?(v[o.at??0]>0?`<g opacity="${v[o.at??0]}">${h}</g>`:""):`<g opacity="${v[0]}">${h}<animate attributeName="opacity" values="${v.join(";")}"${o.kt?` keyTimes="${o.kt}"`:""}${o.d?` calcMode="discrete"`:""} ${inf(dur,o.b)}/></g>`;
  const frames=(L,dur,at=0,b=0)=>STILL?L[at]:L.map((h,i)=>`<g opacity="0">${h}<animate attributeName="opacity" values="${L.map((_,j)=>j===i?1:0).join(";")}" calcMode="discrete" ${inf(dur,b)}/></g>`).join("");
  // 形が変わる線：ds＝同じ数の点でできた線の並び
  const D_=(P,z)=>"M"+P.map(p=>n(p[0])+","+n(p[1])).join("L")+(z?"Z":"");
  const morph=(Ps,dur,attr,o={})=>`<path d="${D_(Ps[o.at||0],o.z)}" ${attr}>${STILL?"":`<animate attributeName="d" values="${(o.open?Ps:[...Ps,Ps[0]]).map(P=>D_(P,o.z)).join(";")}" ${inf(dur,o.b)}/>`}</path>`;
  const morphD=(L,dur,attr,o={})=>`<path d="${L[o.at||0]}" ${attr}>${STILL?"":`<animate attributeName="d" values="${[...L,L[0]].join(";")}" ${inf(dur,o.b)}/>`}</path>`;
  // 進む波：1波長ずつずらして送る
  const wave=(c,x,y,len,amp,wl,dur,w=3,o={})=>{const id="w"+(++uid),N=Math.ceil((len+wl)/wl*16),P=[...Array(N+1)].map((_,i)=>{const u=i/16*wl;return[u-wl,-Math.sin(u/wl*2*Math.PI)*amp];});return G(x,y,`<clipPath id="${id}"><rect x="0" y="${-amp-12}" width="${len}" height="${2*amp+24}"/></clipPath><g clip-path="url(#${id})" ${o.r?`transform="rotate(${o.r})"`:""}><g>${o.k===0?"":poly("K",P,{open:1,w:w+3.4})}${poly(c,P,{open:1,w})}${STILL?"":`<animateTransform attributeName="transform" type="translate" from="0 0" to="${wl} 0" ${inf(dur)}/>`}</g></g>`);};
  // ばね（グルーオン）
  const coil=(x1,y1,x2,y2,k=7,a=7,N=46)=>{const d=Math.hypot(x2-x1,y2-y1)||1,u=(x2-x1)/d,v=(y2-y1)/d;return[...Array(N+1)].map((_,i)=>{const f=i/N,e=Math.min(1,f*8,(1-f)*8),q=f*k*2*Math.PI,s=f*d-Math.sin(q)*a*.75*e,w=(1-Math.cos(q))*a*.6*e-a*.6*e;return[x1+u*s-v*w,y1+v*s+u*w];});};
  const live=new Set(),still=matchMedia("(prefers-reduced-motion: reduce)");let runs=0,lastF=0,gap=32;const T0=performance.now();
  const seen=new IntersectionObserver(es=>{es.forEach(q=>q.isIntersecting?live.add(q.target):live.delete(q.target));if(!runs&&live.size){runs=1;requestAnimationFrame(tick);}},{rootMargin:"40px"});
  function tick(now){live.forEach(s=>{if(!s.isConnected){live.delete(s);seen.unobserve(s);}});if(!live.size){runs=0;return;}requestAnimationFrame(tick);if(now-lastF<gap)return;lastF=now;const a=performance.now(),t=still.matches?1.5:(now-T0)/1000;live.forEach(s=>s.setCurrentTime(t));const q=performance.now()-a;gap=q>14?90:q>7?56:32;}
  const play=root=>root&&root.querySelectorAll("svg.pl").forEach(s=>{if(s._pl||!s.querySelector("animate,animateMotion,animateTransform"))return;s._pl=1;s.pauseAnimations();s.setCurrentTime(1.5);seen.observe(s);});
  const A={f,e,l,tb,pt,fl,eye,clip,mir,an,rep,mv,land,col,path,G,tx,sym,ball,ln,arr,poly,circ,box,mo,keys,dots,ring,spin,bob,rock,zoom,fade,frames,morph,morphD,wave,coil,along,get still(){return STILL;}};
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const add=(id,bg,fn,lab,o)=>{DEF[id]={bg,fn,lab,...o};}; // o.mk＝消印の場所（0＝押さない、1＝左上、2＝右下）
  // 切手のふち（目打ち）
  const EDGE=(()=>{const r=4.6,g=13.33;let d="M0,0";for(let i=0;i<30;i++)d+=`h${(g-2*r)/2}a${r},${r} 0 0 0 ${2*r},0h${(g-2*r)/2}`;for(let i=0;i<24;i++)d+=`v${(g-2*r)/2}a${r},${r} 0 0 0 0,${2*r}v${(g-2*r)/2}`;for(let i=0;i<30;i++)d+=`h${-(g-2*r)/2}a${r},${r} 0 0 0 ${-2*r},0h${-(g-2*r)/2}`;for(let i=0;i<24;i++)d+=`v${-(g-2*r)/2}a${r},${r} 0 0 0 0,${-2*r}v${-(g-2*r)/2}`;return d+"Z";})();
  // 網点と切り抜きの id は1枚ごとに変える（隠れている図の定義を参照すると、影が消えるため）
  const own=h=>{const u=++uid;return h.replace(/id="(ht|pa)"/g,`id="$1${u}"`).replace(/url\(#(ht|pa)\)/g,`url(#$1${u})`);};
  const HT=`<pattern id="ht" width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="2.3" cy="2.3" r="1.25" fill="#1d2340" opacity=".5"/></pattern>`;
  const art=id=>{const D=DEF[id];return`<rect width="400" height="320" fill="${col(D.bg)}"/>${D.fn(A)}`;};
  // 部位の名前：切手の中に収め、額面・消印・名前とぶつからない位置へ少し動かす
  const wd=(t,fs)=>[...t].reduce((q,c)=>q+(c.charCodeAt(0)>255?fs:fs*.6),0);
  function place(D,fs,nmW){const B=nmW>0?[[16,268,28+nmW,304]]:[],lab=typeof D.lab==="function"?D.lab():D.lab;return(lab||[]).map(([t,x,y,px,py,an])=>{const end=an?an==="e":x<px,w=wd(t,fs);let x0=end?x-w:x;x0=Math.max(21,Math.min(379-w,x0));if(nmW>0&&y<48&&x0+w>255)y=52;for(let i=0;i<8;i++){const h=B.find(b=>x0<b[2]&&x0+w>b[0]&&y-fs<b[3]&&y+3>b[1]);if(!h)break;y=h[1]>200?h[1]-4:h[3]+fs+2;}B.push([x0-3,y-fs-1,x0+w+3,y+4]);return{t,x:x0,y,w,px,py};});}
  const labels=(L,fs)=>L.map(q=>{if(q.px==null||q.px==="")return`<text x="${q.x}" y="${q.y}" class="pl-lb" font-size="${fs}">${esc(q.t)}</text>`;const cx=q.px<q.x?q.x-3:q.px>q.x+q.w?q.x+q.w+3:q.px,cy=q.px<q.x||q.px>q.x+q.w?q.y-fs*.35:q.py>q.y?q.y+4:q.y-fs-1;return`<path d="M${cx},${cy}L${q.px},${q.py}" stroke="#fffdf6" stroke-width="3.2"/><path d="M${cx},${cy}L${q.px},${q.py}" stroke="#1d2340" stroke-width="1.3"/><circle cx="${q.px}" cy="${q.py}" r="2.6" fill="#1d2340" stroke="#fffdf6" stroke-width="1"/><text x="${q.x}" y="${q.y}" class="pl-lb" font-size="${fs}">${esc(q.t)}</text>`;}).join("");
  // 消印：名前や部位名のない角に押す
  const mark=(L,nmW)=>[[54,52,0],[330,262,1]].find(([x,y])=>!L.some(q=>q.x<x+(x<200?84:40)&&q.x+q.w>x-(x<200?38:84)&&q.y-11<y+36&&q.y+3>y-36)&&!(x<200&&y>200&&nmW>0&&y>250));
  // 切手1枚。o={name,size,kind,fs}
  function stamp(id,o){const D=DEF[id];if(!D)return"";const fs=o.fs||10.5,nm=o.name.replace(/（.*?）/g,""),ns=Math.min(22,250/Math.max(6,[...nm].length)*1.3),sz=o.size||"",nmW=wd(nm,ns),L=place(D,fs,nmW+(o.tag?wd(o.tag,11)+22:0)),mk=o.kind&&D.mk!==0?D.mk?[[54,52,0],[330,262,1]][D.mk-1]:mark(L,nmW):null;
    return own(`<svg viewBox="-8 -8 416 336" class="pl" role="img" aria-label="${esc(o.name)}の図"><defs>${HT}<clipPath id="pa"><rect x="15" y="15" width="370" height="290"/></clipPath></defs><path d="${EDGE}" fill="#fffef9" class="pl-paper"/>
     <g clip-path="url(#pa)">${art(id)}</g>${labels(L,fs)}
     <text x="26" y="295" class="pl-nm" font-size="${ns}">${esc(nm)}</text>${o.tag?`<g transform="translate(${n(36+nmW)},${295-ns*.36})"><rect x="0" y="-9" width="${wd(o.tag,11)+12}" height="18" rx="2" fill="#1d2340" stroke="#fffdf6" stroke-width="1.6"/><text x="6" y="4" font-size="11" font-weight="700" fill="#fffdf6">${esc(o.tag)}</text></g>`:""}<text x="376" y="38" text-anchor="end" class="pl-sz" font-size="${Math.min(19,190/Math.max(5,[...sz].length))}">${esc(sz)}</text>
     ${mk?`<g class="pl-mk" transform="translate(${mk[0]},${mk[1]}) rotate(-14)"><circle r="33"/><circle r="26"/><path ${mk[2]?'transform="translate(-124,0)"':""} d="M34,-14q9,-7 18,0t18,0t18,0M36,-3q9,-7 18,0t18,0t18,0M36,8q9,-7 18,0t18,0t18,0M34,19q9,-7 18,0t18,0t18,0"/><text y="4.5" text-anchor="middle" font-size="${Math.min(15,46/Math.max(3,[...o.kind].length))}">${esc(o.kind)}</text></g>`:""}</svg>`);}
  // 1枚絵（切手のふちなし・動きあり）。出来事の詳細で使う
  const pic=(id,o={})=>DEF[id]?own(`<svg viewBox="${o.vb||"0 35 400 250"}" class="pl pl-pic" role="img"${o.name?` aria-label="${esc(o.name)}の図"`:""} preserveAspectRatio="xMidYMid slice"><defs>${HT}</defs>${art(id)}${o.lab?labels(place(DEF[id],o.lab,-12,o.top),o.lab):""}</svg>`):"";
  const quiet=f=>{STILL=true;try{return f();}finally{STILL=false;}};
  const thumb=(id,cut)=>quiet(()=>DEF[id]?own(`<svg viewBox="15 15 370 290" class="pl-th" aria-hidden="true"${cut?' preserveAspectRatio="xMidYMid slice"':""}><defs>${HT}</defs>${art(id)}</svg>`):"");
  // 小さい画像（表の中など、数が多い所で使う。1枚の絵として扱うので軽い）
  const IMG={},img=(id,vb="15 45 370 222")=>DEF[id]?IMG[id+vb]??=quiet(()=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" font-family="sans-serif"><defs>${HT}</defs>${art(id)}</svg>`)):"";
  // ほかの絵を部品として入れる
  const raw=(id,x,y,s=1)=>DEF[id]?`<g transform="translate(${x},${y}) scale(${s})">${DEF[id].fn(A)}</g>`:"";
  const alias=(id,from)=>{if(DEF[from]&&!DEF[id])DEF[id]=DEF[from];};
  return{A,add,alias,raw,img,stamp,thumb,pic,play,has:id=>!!DEF[id],ids:()=>Object.keys(DEF)};
})();
