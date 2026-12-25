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
  const A={f,e,l,tb,pt,fl,eye,clip,mir,an,rep,mv,land,col,path};
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const add=(id,bg,fn,lab)=>{DEF[id]={bg,fn,lab};};
  // 切手のふち（目打ち）
  const EDGE=(()=>{const r=4.6,g=13.33;let d="M0,0";for(let i=0;i<30;i++)d+=`h${(g-2*r)/2}a${r},${r} 0 0 0 ${2*r},0h${(g-2*r)/2}`;for(let i=0;i<24;i++)d+=`v${(g-2*r)/2}a${r},${r} 0 0 0 0,${2*r}v${(g-2*r)/2}`;for(let i=0;i<30;i++)d+=`h${-(g-2*r)/2}a${r},${r} 0 0 0 ${-2*r},0h${-(g-2*r)/2}`;for(let i=0;i<24;i++)d+=`v${-(g-2*r)/2}a${r},${r} 0 0 0 0,${-2*r}v${-(g-2*r)/2}`;return d+"Z";})();
  // 網点と切り抜きの id は1枚ごとに変える（隠れている図の定義を参照すると、影が消えるため）
  const own=h=>{const u=++uid;return h.replace(/id="(ht|pa)"/g,`id="$1${u}"`).replace(/url\(#(ht|pa)\)/g,`url(#$1${u})`);};
  const HT=`<pattern id="ht" width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="2.3" cy="2.3" r="1.25" fill="#1d2340" opacity=".5"/></pattern>`;
  const art=id=>{const D=DEF[id];return`<rect width="400" height="320" fill="${col(D.bg)}"/>${D.fn(A)}`;};
  // 部位の名前：切手の中に収め、額面・消印・名前とぶつからない位置へ少し動かす
  const wd=(t,fs)=>[...t].reduce((q,c)=>q+(c.charCodeAt(0)>255?fs:fs*.6),0);
  function place(D,fs,nmW){const B=[[16,268,28+nmW,304]];return(D.lab||[]).map(([t,x,y,px,py])=>{const end=x<px,w=wd(t,fs);let x0=end?x-w:x;x0=Math.max(21,Math.min(379-w,x0));if(y<48&&x0+w>255)y=52;for(let i=0;i<8;i++){const h=B.find(b=>x0<b[2]&&x0+w>b[0]&&y-fs<b[3]&&y+3>b[1]);if(!h)break;y=h[1]>200?h[1]-4:h[3]+fs+2;}B.push([x0-3,y-fs-1,x0+w+3,y+4]);return{t,x:x0,y,w,px,py};});}
  const labels=(L,fs)=>L.map(q=>{const cx=q.px<q.x?q.x-3:q.px>q.x+q.w?q.x+q.w+3:q.px,cy=q.px<q.x||q.px>q.x+q.w?q.y-fs*.35:q.py>q.y?q.y+4:q.y-fs-1;return`<path d="M${cx},${cy}L${q.px},${q.py}" stroke="#fffdf6" stroke-width="3.2"/><path d="M${cx},${cy}L${q.px},${q.py}" stroke="#1d2340" stroke-width="1.3"/><circle cx="${q.px}" cy="${q.py}" r="2.6" fill="#1d2340" stroke="#fffdf6" stroke-width="1"/><text x="${q.x}" y="${q.y}" class="pl-lb" font-size="${fs}">${esc(q.t)}</text>`;}).join("");
  // 消印：名前や部位名のない角に押す
  const mark=(L,nmW)=>[[54,52,0],[330,262,1]].find(([x,y])=>!L.some(q=>q.x<x+(x<200?84:40)&&q.x+q.w>x-(x<200?38:84)&&q.y-11<y+36&&q.y+3>y-36)&&!(x<200&&y>200&&nmW>0&&y>250));
  // 切手1枚。o={name,size,kind,fs}
  function stamp(id,o){const D=DEF[id];if(!D)return"";const fs=o.fs||10.5,nm=o.name.replace(/（.*?）/g,""),ns=Math.min(22,250/Math.max(6,[...nm].length)*1.3),sz=o.size||"",nmW=wd(nm,ns),L=place(D,fs,nmW),mk=o.kind?mark(L,nmW):null;
    return own(`<svg viewBox="-8 -8 416 336" class="pl" role="img" aria-label="${esc(o.name)}の図"><defs>${HT}<clipPath id="pa"><rect x="15" y="15" width="370" height="290"/></clipPath></defs><path d="${EDGE}" fill="#fffef9" class="pl-paper"/>
     <g clip-path="url(#pa)">${art(id)}</g>${labels(L,fs)}
     <text x="26" y="295" class="pl-nm" font-size="${ns}">${esc(nm)}</text><text x="376" y="38" text-anchor="end" class="pl-sz" font-size="${Math.min(19,190/Math.max(5,[...sz].length))}">${esc(sz)}</text>
     ${mk?`<g class="pl-mk" transform="translate(${mk[0]},${mk[1]}) rotate(-14)"><circle r="33"/><circle r="26"/><path ${mk[2]?'transform="translate(-124,0)"':""} d="M34,-14q9,-7 18,0t18,0t18,0M36,-3q9,-7 18,0t18,0t18,0M36,8q9,-7 18,0t18,0t18,0M34,19q9,-7 18,0t18,0t18,0"/><text y="4.5" text-anchor="middle" font-size="${Math.min(15,46/Math.max(3,[...o.kind].length))}">${esc(o.kind)}</text></g>`:""}</svg>`);}
  // 1枚絵（切手のふちなし・動きあり）。出来事の詳細で使う
  const pic=id=>DEF[id]?own(`<svg viewBox="0 35 400 250" class="pl pl-pic" role="img" preserveAspectRatio="xMidYMid slice"><defs>${HT}</defs>${art(id)}</svg>`):"";
  const thumb=(id,cut)=>DEF[id]?own(`<svg viewBox="15 15 370 290" class="pl-th" aria-hidden="true"${cut?' preserveAspectRatio="xMidYMid slice"':""}><defs>${HT}</defs>${art(id)}</svg>`):"";
  // 小さい画像（表の中など、数が多い所で使う。1枚の絵として扱うので軽い）
  const IMG={},img=id=>DEF[id]?IMG[id]??=("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="15 45 370 222" font-family="sans-serif"><defs>${HT}</defs>${art(id)}</svg>`)):"";
  const alias=(id,from)=>{if(DEF[from]&&!DEF[id])DEF[id]=DEF[from];};
  return{A,add,alias,img,stamp,thumb,pic,has:id=>!!DEF[id],ids:()=>Object.keys(DEF)};
})();
