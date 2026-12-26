// カルダシェフ文明マップ：src/ の部品を1つの index.html にまとめる
// 使い方: node build.js          → index.html（three.js は CDN から読み込む。GitHub Pages で公開するのはこれ）と earth.html
//        node build.js --local  → index.local.html と earth.local.html（three.js を node_modules から読む。オフライン確認用）
// 「地球大全」は index.html の6番目のページ。章は src/eb_p*.js（部ごと）に書く。
// earth.html は、前の地球大全の URL（earth.html#章、?q=語）を index.html の同じ場所へ送るだけのページ。
const fs=require("fs"),path=require("path"),vm=require("vm");
const SRC=path.join(__dirname,"src");
const read=f=>fs.readFileSync(path.join(SRC,f),"utf8");
let t=read("guide.template.html");
// プレースホルダー → ファイル（この順に差し込む）
const r={
  "__MAPDATA__":"mapdata.json",
  "__TREEDATA__":"treedata.js",
  "__TREEADD__":"treeadd.js",
  "__TREEADD2__":"treeadd2.js",
  "__TREEADD3__":"treeadd3.js",
  "__FUTMAP__":"futmap.js",
  "__LAYOUT__":"layout.js",
  "__PLATE__":"plate.js",
  "__PLATELIFE__":"plate_life.js",
  "__PLATEBODY__":"plate_body.js",
  "__PLATETIME__":"plate_time.js",
  "__PLATESCI__":"plate_sci.js","__PLATESCIB__":"plate_sci_b.js","__PLATESCIC__":"plate_sci_c.js","__PLATESCID__":"plate_sci_d.js","__PLATESCIE__":"plate_sci_e.js",
  "__TLSTORY__":"tlstory.js",
  "__LEAVES__":"leaves.js",
  "__GRAPHTREE__":"graphtree.js",
  "__GRAPHJS__":"graph.js",
  "__PALEO__":"paleo.js",
  "__GLOBE__":"globe.js",
  "__GLOBEDATA__":"globedata.json",
  "__PLATES__":"plates.json",
  "__PALEODEM__":"paleodem.json",
  "__EVPARTS__":"ev_parts.js","__EVPARTS2__":"ev_parts2.js","__EVSCENE__":"ev_scene.js","__EVLANE__":"ev_lane.js","__PLATEBOOK__":"plate_book.js","__PLATEFIELD__":"plate_field.js",
  "__THEATER__":"theater.js",
  "__LAWS__":"laws.js",
  "__LVINFO__":"levelinfo.js",
  "__SEARCH__":"search.js",
  "__MICRO__":"micro.js",
  "__MICRODATA__":"microdata.js",
  "__NEWVIEWS__":"newviews.js",
  "__BRANCHDATA__":"branchdata.js",
  "__HISTBRANCH__":"histbranch.js",
  "__BRANCH__":"branch.js",
  "__WHDATA__":"worldhist.js",
  "__WHDATA2__":"worldhist2.js",
  "__PLACES__":"places.js",
  "__SPACE3D__":"space3d.js",
  "__SPACEFX__":"spacefx.js",
  "__SPACEPLANET__":"spaceplanet.js",
  "__SPACEBR__":"spacebr.js",
  "__WORLDMAP__":"worldmap.js",
  "__GITNAV__":"gitnav.js",
  "__SPACEVIEW__":"spaceview.js",
  "__PLANETMAP__":"planetmap.js",
  "__TYPE1__":"type1data.js",
  "__TYPE2__":"t2data.js",
  "__TYPE3__":"t3data.js",
  "__FUTACAD__":"futacad.js",
  "__FUTTREE__":"futtree.js",
  "__T1PINS__":"t1pins.json",
  "__ERA__":"era.js",
  "__WHC__":"whc.js",
  "__KSLIDER__":"kslider.js",
  "__JOURNEY__":"journey.js",
  "__FLAT2D__":"flat2d.js",
  "__TOON__":"toon.js",
  "__UI3CSS__":"ui3.css",
  "__SHELL__":"shell.js",
  "__TGUIDE__":"typeguide.js",
  "__ERADATA__":"eradata.js",
  "__COUNTRIES__":"countries.json",
  "__COUNTRYJA__":"countryja.js",
  "__EARTHPATH__":"earthpath.json"
};
// 国の形（countries.json の shapes。圧縮しても 310KB）は data/shapes.js に分けて、世界地図を開いたときに読む
const CO=JSON.parse(read("countries.json"));
const shapeJs=`window.KSHAPES=${JSON.stringify(CO.shapes)};`;fs.writeFileSync(path.join(__dirname,"data","shapes.js"),shapeJs);
const part={"countries.json":JSON.stringify({W:CO.W,H:CO.H,list:CO.list})};
for(const [k,f] of Object.entries(r)){if(!t.includes(k))console.warn("missing placeholder",k);t=t.split(k).join(part[f]||read(f));}
t=t.split("__SHAPEVER__").join(require("crypto").createHash("sha1").update(shapeJs).digest("hex").slice(0,8));
// ---- 系統樹の葉（data/leaf-*.js）：分野ごとの枚数と、更新を見分ける印 ----
{const D=path.join(__dirname,"data"),info={},h=require("crypto").createHash("sha1");
  for(const f of fs.readdirSync(D).filter(f=>/^(leaf|note)-\w+\.js$/.test(f)).sort()){const s=fs.readFileSync(path.join(D,f),"utf8");h.update(s);const m=f.match(/^leaf-(\w+)/);if(!m)continue;const c={LEAFD:(k,a)=>{const n=t=>t?t.split("\n").length:0;info[k]=[a.reduce((s,x)=>s+n(x[3]),0),a.reduce((s,x)=>s+n(x[4]),0)];}};vm.runInNewContext(s,c);}
  t=t.split("__LEAFINFO__").join(JSON.stringify(info)).split("__LEAFVER__").join(h.digest("hex").slice(0,8));}
// ---- 世界地図の風景（land_*.js）：重いので land.js に分けて、世界地図の3Dが見えたときに読み込む ----
{const crypto=require("crypto"),D=path.join(__dirname,"data"),dem=crypto.createHash("sha1");for(const f of fs.readdirSync(D).filter(f=>/^dem-\w+\.js$/.test(f)).sort())dem.update(fs.readFileSync(path.join(D,f)));
  const src=["land_core.js","land_kit.js","land_a.js","land_b.js","land_c.js","land_d.js","land_biome.js"].map(read).join("\n").split("__DEMVER__").join(dem.digest("hex").slice(0,8));
  fs.writeFileSync(path.join(__dirname,"land.js"),src);t=t.split("__LANDVER__").join(crypto.createHash("sha1").update(src).digest("hex").slice(0,8));console.log("built land.js",(Buffer.byteLength(src)/1e6).toFixed(2)+" MB");}
// ---- 入口：現在の文字とボタンを、はじめから HTML に入れておく（スクリプトの読み込みを待たずに読める。中身は kslider.js・journey.js が同じ形で描き直す） ----
{const k=read("kslider.js").match(/^\s*(\[\.73,.*"now"\]),\s*$/m);if(!k)throw new Error("現在の行が見つからない");const s=vm.runInNewContext(k[1]),e=Math.floor(Math.log10(s[3])),sup=n=>String(n).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
  const lead=read("kslider.js").match(/s\[8\]==="now"\?"(惑星に届く[^"]+)"/)[1];
  t=t.split("__NOWCARD__").join(`<p class="jr-when">${s[1]}</p><h2>人類はいま、Type 0.73</h2><p class="jr-lead">${lead}</p><dl class="jr-st"><div><dt>文明全体の消費電力</dt><dd>${(s[3]/10**e).toFixed(1)}×10${sup(e)} W</dd></div><div><dt>人口</dt><dd>${s[4]}</dd></div><div><dt>主な動力</dt><dd>${s[5]}</dd></div><div><dt>活動範囲</dt><dd>${s[6]}</dd></div></dl>`);
  t=t.split("__NOWTABS__").join([["0.73","いまの地球"],["I","惑星文明"],["II","恒星文明"],["III","銀河文明"],["IV","超銀河団"]].map(([a,b],i)=>`<button type="button" aria-pressed="${i===0}"><b>${a}</b><span>${b}</span></button>`).join(""));}
const local=process.argv.includes("--local");
const CDN3="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",LOCAL3="node_modules/three/build/three.min.js";
const URLS={"__MAP_URL__":local?"index.local.html":"index.html"};
const fill=s=>{for(const [k,v] of Object.entries(URLS))s=s.split(k).join(v);return s;};

// ---- 地球大全（章のファイルを順に読み、部・章・見出しを取り出す） ----
const ebFiles=fs.readdirSync(SRC).filter(f=>/^eb_p\d+\.js$/.test(f)).sort();
const ebSrc=ebFiles.map(read).join("\n");
const ctx={console};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(read("eb_core.js")+"\n"+ebSrc,ctx,{filename:"eb"});
const EB=ctx.EB;
const strip=h=>h.replace(/<[^>]+>/g," ").replace(/&[a-z]+;/g," ").replace(/\s+/g," ").trim();
const ids=new Set();EB.chapters.forEach(c=>{if(ids.has(c.id)||/[.\s]/.test(c.id))throw new Error("章のidが重複または不正: "+c.id);ids.add(c.id);});
// 章どうしのリンク（EB.see）が、ある章を指しているか確かめる
{const bad=[];EB.chapters.forEach(c=>{for(const m of c.h.matchAll(/class="ebsee" href="#eb-([^".]+)/g))if(!ids.has(m[1]))bad.push(c.id+"→"+m[1]);});if(bad.length)console.warn("地球大全：行き先のない章リンク",bad.join(", "));}
// 扉絵（plate_book.js）のない章を知らせる
{const pb=read("plate_book.js"),no=EB.chapters.filter(c=>!pb.includes(`add("${c.id}",`)).map(c=>c.id);if(no.length)console.warn("地球大全：扉絵のない章",no.join(", "));}
// 文明マップの検索に渡す目次（部・章・見出し）
const EBIDX={p:EB.parts.map(p=>[p.id,p.t]),c:EB.chapters.map(c=>[c.id,c.t,EB.parts.findIndex(p=>p.id===c.part),[...c.h.matchAll(/<h4[^>]*>([\s\S]*?)<\/h4>/g)].map(m=>strip(m[1])),c.k||""])};
t=t.split("__EBINDEX__").join(JSON.stringify(EBIDX));
// 地球大全の部品・章・読む画面（⑥のページ）
for(const [k,v] of Object.entries({"__EBCORE__":read("eb_core.js"),"__EBCH__":ebSrc,"__EBVIEW__":read("ebview.js")})){if(!t.includes(k))console.warn("missing placeholder",k);t=t.split(k).join(v);}

const html=fill(local?t.replace(CDN3,LOCAL3):t);
const name=local?"index.local.html":"index.html";
fs.writeFileSync(path.join(__dirname,name),html);
console.log("built",name,(Buffer.byteLength(html)/1e6).toFixed(2)+" MB");

// ---- earth.html（前の URL から index.html の地球大全へ送る） ----
{const e=fill(read("earth.redirect.html"));const en=local?"earth.local.html":"earth.html";fs.writeFileSync(path.join(__dirname,en),e);
 const tabs=(EB.chapters.map(c=>c.h).join("").match(/<table/g)||[]).length;
 console.log("built",en,"（転送）／地球大全",EB.parts.length+"部",EB.chapters.length+"章",tabs+"表");}
