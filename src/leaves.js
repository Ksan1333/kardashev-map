/* ---------- 系統樹の「葉」（記事1つ＝葉1枚） ----------
   data/leaf-<分野>.js（題名と年）を必要なときに読む。data/note-<分野>.js は、詳細を開いたときに読む短い説明。
   題名と年は、日本語版ウィキペディア（2023年4月3日時点）から機械で取り出した（作り方は tools/leaf-data/）。 */
window.LEAF=(()=>{
  const INFO=__LEAFINFO__,VER="__LEAFVER__"; // INFO＝{分野:[葉の数, 落ち葉の数]}
  const B64="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_",FL={},NT={},W={},WN={};
  // 枝の色：[明るい, ふつう, 中くらい, 濃い, 文字の下に敷く色]
  const PAL=[["#fbd3df","#f5aec3","#ea86a4","#cf5f83","#fdeaf0"],["#d3ecab","#aed877","#85bd4c","#5f9632","#edf7dd"],["#ffe9a6","#fbd260","#eab32b","#c08c12","#fff6da"],["#ddcff6","#bfa6ec","#9c7fdb","#775bbb","#f1ebfc"],["#fccfae","#f6a673","#e77f45","#c05c26","#feeddf"],["#bfe8dd","#86d0be","#51b099","#328470","#e2f6f1"],["#c6def9","#92c0f1","#5f9be2","#3f75bd","#e6f1fd"],["#f8bcb7","#ee8c86","#db605b","#b1413d","#fde5e3"],["#e9ebab","#d2d76a","#aeb63a","#868d22","#f6f7dc"],["#efcdec","#dea2da","#c475c0","#9d529a","#f8e9f7"],["#b5dcaf","#7fc07b","#4f9f50","#357838","#e0f1de"],["#f7deba","#ecc18a","#d49c57","#a97534","#fbf0df"]];
  const DRY=[["#e9b87a","#d98c3f","#b96a2b","#8f4d20","#faead6"],["#e3a07c","#c8662e","#a84e22","#7f3a19","#f9e2d6"],["#ecca82","#d9a53a","#b98426","#8c611a","#faf0d8"],["#cfa98a","#a9713a","#875629","#663f1c","#f3e6da"]];
  // 年の意味（枝ごとに違う）
  const YT={w:"世に出た年（公開・発売・発表）",f:"作られた・始まった年",d:"見つかった・名づけられた年",e:"起きた年",n:"学名がついた年",o:"起こりが書かれている年"};
  const script=u=>new Promise((ok,ng)=>{const s=document.createElement("script");s.src=u;s.async=true;s.onload=()=>{s.remove();ok();};s.onerror=()=>{s.remove();ng(new Error(u));};document.head.appendChild(s);});
  // 「19世紀」「1980年代」のようなおおよその年は、その幅（±50年・±5年）に広げて置く
  const span=y=>Math.abs(y)%100===50?50:5;
  function make(fk,a,i){
    const[id,name,host,s,t,yt]=a,A=s?s.split("\n"):[],B=t?t.split("\n"):[],n=A.length,m=B.length;
    const c={fk,id,name,host,n,m,yt,nm:new Array(n+m),yr:new Int32Array(n),ap:new Uint8Array(n),q:new Uint8Array(n+m),pal:PAL[i%PAL.length],dry:DRY[i%DRY.length]};
    for(let j=0;j<n;j++){const x=A[j],p=x.indexOf("\t"),ap=x.charCodeAt(p-1)===126;c.yr[j]=+x.slice(0,ap?p-1:p);c.ap[j]=ap?1:0;c.q[j]=B64.indexOf(x[p+1]);c.nm[j]=x.slice(p+2);}
    for(let j=0;j<m;j++){const x=B[j];c.q[n+j]=B64.indexOf(x[1]);c.nm[n+j]=x.slice(2);}
    const H=new Map(),add=(y,v)=>H.set(y,(H.get(y)||0)+v);
    for(let j=0;j<n;j++){const y=c.yr[j];if(!c.ap[j]){add(y,1);continue;}const w=span(y),d=w>9?5:1;for(let u=-w;u<w;u+=d)add(y+u,d/(2*w));}
    c.hist=[...H].sort((p,q)=>p[0]-q[0]);c.ys=Int32Array.from(c.yr).sort();
    c.b0=Math.max(-300000,c.ys[Math.min(4,Math.floor(n*.01))]??2000);c.b1=c.ys[n-1]??2000;return c;}
  window.LEAFD=(k,a)=>{FL[k]=a.map((x,i)=>make(k,x,i));};
  window.LEAFN=(k,o)=>{NT[k]=o;for(const c in o)o[c]=o[c].split("\n");};
  const load=k=>INFO[k]?W[k]||(W[k]=script(`data/leaf-${k}.js?v=${VER}`).then(()=>FL[k]).catch(e=>{delete W[k];throw e;})):Promise.resolve([]);
  const name=t=>{const m=t.match(/^(.+?) \((.+)\)$/);return m?[m[1],m[2]]:[t,""];};
  const norm=s=>s.normalize("NFKC").toLowerCase().replace(/[\s・=＝'’"”.,!！?？☆★♪〜~\-‐―ー]/g,"").replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
  return{INFO,PAL,YT,span,name,norm,load,
    get:k=>FL[k],
    keys:()=>Object.keys(INFO),
    count:(k,j)=>k?INFO[k]?INFO[k][j||0]:0:Object.values(INFO).reduce((a,v)=>a+v[j||0],0),
    loadAll(f){let d=0;const K=Object.keys(INFO);return Promise.all(K.map(k=>load(k).then(()=>f&&f(++d,K.length))));},
    note(c,i){return(WN[c.fk]||(WN[c.fk]=script(`data/note-${c.fk}.js?v=${VER}`).catch(e=>{delete WN[c.fk];throw e;}))).then(()=>(NT[c.fk][c.id]||[])[i]||"");},
    year:(c,i)=>i>=c.n?"年は読み取れず":(c.ap[i]?"およそ":"")+(c.yr[i]<=-10000?`${(-c.yr[i]/10000).toFixed(-c.yr[i]%10000?1:0)}万年前`:c.yr[i]<0?`前${-c.yr[i]}年`:`${c.yr[i]}年`),
    url:t=>"https://ja.wikipedia.org/wiki/"+encodeURIComponent(t.replace(/ /g,"_")),
    // 読み込み済みの葉から題名で探す（完全一致 → 前方一致 → 部分一致、同じなら重要な順）。空白で区切った2語目からは、種類の名前か年で絞る
    find(q,max){const T=String(q).split(/\s+/).map(norm).filter(Boolean),z=T[0],o=[];if(!z)return o;
      for(const k in FL)for(const c of FL[k]){if(!c.nz){c.nz=c.nm.map(norm);c.nn=norm(c.name);}for(let i=0;i<c.nz.length;i++){const p=c.nz[i].indexOf(z);if(p<0)continue;if(T.length>1&&!T.slice(1).every(t=>c.nz[i].includes(t)||c.nn.includes(t)||i<c.n&&(c.yr[i]+"年").startsWith(t)))continue;
        const L=c.nz[i].length,m=norm(name(c.nm[i])[0]).length;o.push([(m===z.length&&!p?112:p===0?64-Math.min(18,L-z.length):40-Math.min(12,L-z.length))+c.q[i]*.24,c,i]);}}
      return o.sort((a,b)=>b[0]-a[0]).slice(0,max||40).map(x=>({s:x[0],c:x[1],i:x[2]}));}};
})();
