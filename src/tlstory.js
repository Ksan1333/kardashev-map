/* ---------- 年表「読む」：時代ごとの章に分け、主な出来事だけを挿絵つきで古い順に並べる ----------
   項目：宇宙・地球史は [枝id, 出来事の番号（なければ枝の始まり）, 上書き]、世界史は WH の番号。全部の出来事は「枝分かれ図」「表」にある。 */
const STORY={
 cosmos:{total:13.8e9,note:"138億年を実際の長さで並べた帯。最初の1秒も38万年も、この太さでは見えない。",ch:[
  ["はじまりの1秒","0秒〜1秒","#e0564f",3e-8,"1秒もたたないうちに、宇宙は一瞬で膨らみ、4つの力と、物質のもとになる粒がそろった。",[["main",0],["main",1],["main",2],["f_w",null,{title:"4つの力がそろう",desc:"最後に電磁気力と弱い力が分かれて、重力・強い力・電磁気力・弱い力の4つになった。"}],["m_q"],["m_n"]]],
  ["光が走り出すまで","1秒〜38万年","#e8902f",3.8e5,"熱すぎて、光はまっすぐ進めなかった。冷えて原子ができたとき、霧が晴れるように宇宙が透明になった。",[["m_nuc"],["main",3]]],
  ["星がともる","38万年〜約92億年","#2f7fc4",9.2e9,"しばらく真っ暗だった宇宙に最初の星が生まれ、銀河になり、星の中で酸素や鉄が作られた。",[["main",4,{desc:"水素とヘリウムだけでできた、とても大きな星だった。"}],["m_star"],["main",5],["main",6],["main",7]]],
  ["太陽と地球の番","約92億年〜いま","#2a8a5a",4.6e9,"宇宙ができて92億年たってから、太陽と地球が生まれた。生命が出てくるのは、そのすぐあと。",[["main",8,{desc:"ガスとちりの円盤から、太陽と惑星ができた（46億年前）。"}],["m_life"],["main",9,{desc:"観測できる宇宙の直径は、約930億光年まで広がった。"}]]],
  ["これから","いま〜10¹⁰⁰年後（予測）","#6b52b5",0,"いちばん有力な予測。星が燃え尽き、最後はブラックホールも蒸発して、静かで冷たい宇宙になる。",[["heat",0,{y:"今から約45億年後",desc:"2つの銀河がぶつかり、1つの大きな銀河になる。"}],["heat",1,{y:"今から約50億年後",desc:"太陽がふくらみ、水星と金星をのみこむ。"}],["heat",2,{y:"約100兆年後",desc:"材料のガスがなくなり、新しい星が生まれなくなる。"}],["heat",3,{y:"10³⁴年より先"}],["heat",4,{y:"約10¹⁰⁰年後",desc:"いちばん大きなブラックホールも、光を出しながら消える。"}]]],
  ["まだ決着していない話","仮説","#767c8c",0,"「始まりの前に何があったか」と「別の終わり方」。どれも確かめられていないので、順番ではなく並べて見る。",[["ns"],["hh"],["cyc"],["bnc"],["ccc"],["multi"],["rip"],["crunch"],["bounce2"],["vac"]],1]]},
 earth:{total:4600e6,note:"46億年を実際の長さで並べた帯。恐竜の時代は全体の約4%、人類の時代は線より細い。",ch:[
  ["火の玉から海の星へ","46億〜40億年前（冥王代）","#d5533d",600e6,"ぶつかり合う岩が集まって地球になり、月ができ、冷えて雨が降り、海ができた。",[["planet",0],["planet",1],["planet",2,{desc:"冷えた地球に雨が降り続き、低い所に水がたまった。"}]]],
  ["最初の命","40億〜25億年前（太古代）","#b3702a",1500e6,"いまの生き物すべての共通祖先が現れる。やがて、光で栄養を作り酸素を出す細菌が登場した。",[["luca"],["bact",0]]],
  ["酸素と、氷の地球","25億〜5.4億年前（原生代）","#3487b8",1959e6,"空気に酸素がたまり、地球は何度か丸ごと凍った。細胞の中に核を持つ生き物が生まれた。",[["planet",3],["planet",4,{desc:"赤道のあたりまで氷に覆われた。"}],["euk"],["planet",5,{desc:"この氷が解けたあと、大きな生き物が増えはじめる。"}],["anim",0]]],
  ["生き物が一気に増える","5.4億〜2.5億年前（古生代）","#2a8a5a",289e6,"海で動物の形が出そろい、植物・昆虫・両生類が陸へ上がった。最後に、史上最大の大量絶滅が起きた。",[["planet",6,{desc:"今の動物のおもなグループが、ほぼ出そろった。"}],["fish"],["plant",0],["arth",0],["plant",1],["amph"],["c_pang"],["rept"],["trilo",null,{t:-252,title:"史上最大の大量絶滅",desc:"ペルム紀の終わり、海の種の約9割が消えたとされる。三葉虫もここで姿を消した。"}]]],
  ["恐竜の時代","2.5億〜6600万年前（中生代）","#7a8f1f",186e6,"恐竜が1億6000万年以上栄えた。そのかげで、哺乳類・鳥・花が生まれている。",[["dino"],["mamm"],["bird"],["plant",2,{desc:"虫に花粉を運んでもらう植物が広がる。"}],["ammo",null,{t:-66,title:"隕石の衝突と大量絶滅",desc:"直径約10kmの天体が今のメキシコに落ち、鳥以外の恐竜やアンモナイトが絶滅した。"}]]],
  ["哺乳類、そして人類","6600万年前〜いま（新生代）","#c2458a",66e6,"空いた場所に哺乳類が広がる。人類が現れるのは、46億年のうち最後の0.2%ほど。",[["prim"],["homin"],["homin",0,{desc:"2本足で歩いていた猿人の化石。"}],["homin",1,{desc:"石を割って、切る道具を作った。"}],["neand"],["homin",2,{desc:"私たちと同じ種が、アフリカに現れた。"}]]],
  ["これから","いま〜数十億年後（予測）","#6b52b5",0,"大陸はまた1つに集まると考えられている。太陽は少しずつ明るくなり、いずれ海が干上がる。",[["c_prox"],["planet",7],["e_eng"]]]]},
 hist:{total:302026,note:"30万年を実際の長さで並べた帯。文字のある歴史は、右端の約2%しかない。",ch:[
  ["歩いて世界へ","30万〜1万年前","#7a5cc0",290000,"アフリカで生まれた私たちは、狩りと採集をしながら、歩いて（ときに舟で）世界中へ広がった。",[0,2,5,7,6]],
  ["育てて、住む","1万年前〜前3500年","#6e8f2a",6500,"作物を育てて1か所に住みはじめる。世界の何か所かで、別々に始まった。",[8,9,11,12]],
  ["都市と文字","前3500〜前500年","#c07a1e",3000,"川のそばに都市ができ、記録のために文字が生まれた。王・法律・巨大な建物が現れる。",[14,15,18,20,23,25,30,35,39]],
  ["大きな帝国","前500〜500年","#c14a3a",1000,"民主政と哲学、仏教とキリスト教。ローマと漢が、道で東西をつないだ。",[42,43,48,52,55,58,59,62,65,73]],
  ["大陸がつながる","500〜1450年","#2f7fc4",950,"イスラーム世界が学問の中心になり、モンゴルが大陸をひとつなぎにした。病気も一緒に運ばれた。",[79,83,87,90,102,106,108,110,118,122]],
  ["海をこえる","1450〜1760年","#178a8a",310,"印刷で知識が広まり、船が大陸を結ぶ。征服と奴隷貿易の時代でもあった。",[128,134,139,141,148,155,165]],
  ["機械と革命","1760〜1914年","#2a8a5a",154,"石炭と蒸気が暮らしを一変させ、王ではなく国民が国を動かす考えが広まった。",[171,173,175,185,198,201,207,215,217]],
  ["2つの大戦","1914〜1945年","#4b5063",31,"世界中を巻き込む戦争が2度起きた。感染症と恐慌もはさみ、最後に原爆が使われた。",[221,225,226,232,238,241]],
  ["いま","1945年〜","#d9412b",81,"冷戦、独立、宇宙、インターネット。30万年のうちの81年で、人口は約3倍になった。",[242,254,257,266,275,279,287,292,302,305]],
  ["これから","計画・目標・想像","#6b52b5",0,"計画されていることと、もしもの想像。実際にそうなるとは限らない。",[315,324,332,360]]]}};
// 世界史の元データに説明がない出来事の一文
const STORYW={165:"物が落ちるのも月が回るのも、同じ重力で説明できると示した。",173:"13の植民地がイギリスからの独立を宣言した。",185:"イギリスで、蒸気機関車が人と荷物を運びはじめた。",198:"生き物は長い時間をかけて変わっていく、と論じた。",215:"エンジンの付いた飛行機が、初めて人を乗せて飛んだ。",232:"ニューヨークの株価暴落から、不況が世界に広がった。",241:"8月6日に広島、9日に長崎へ投下され、多くの市民が亡くなった。",242:"戦争をくり返さないため、51か国で始まった。",266:"人が初めて、地球以外の天体に立った。",279:"だれでも世界中の情報を見られる仕組みが公開された。",287:"旅客機が乗っ取られ、約3000人が亡くなった。",292:"電話・カメラ・インターネットが、手のひらの1台になった。",302:"世界中で移動や集まりが止まり、多くの命が失われた。",305:"文章や絵を作るAIを、だれもが使うようになった。"};
window.TLSTORY=(()=>{
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const first=s=>{const m=String(s||"").match(/^.*?。/);return m?m[0]:String(s||"");};
  const big=n=>n>=1e8?(n/1e8).toFixed(n<1e9?1:0).replace(/\.0$/,"")+"億年":n>=1e4?Math.round(n/1e4).toLocaleString()+"万年":Math.round(n).toLocaleString()+"年";
  const pct=p=>p>=1?Math.round(p)+"%":p>=.01?p.toFixed(2)+"%":"0.01%未満";
  let io=null;
  // 挿絵：見えたときに1枚だけ描く
  function paint(cv,spec){if(typeof EV3D==="undefined"||!EV3D||!window.FLAT||!window.THREE_M)return;const T=THREE_M,W=cv.clientWidth||240,H=Math.round(W*.6),q=Math.min(2,devicePixelRatio||1);cv.width=W*q;cv.height=H*q;const g=cv.getContext("2d");g.scale(q,q);
    try{const sc=new T.Scene(),cam=new T.PerspectiveCamera(60,W/H,.1,600),r=EV3D.build(sc,{...spec,nosign:1});[0,1,2,3,4].forEach(t=>r.anims.forEach(f=>f(t)));EV3D.look(cam,r,4,0);FLAT.paint(g,sc,cam,W,H,4);}catch(e){console.warn("story",e);}}
  function render(host,mode,G){const S=STORY[mode],D=mode==="hist"?null:G;if(!S)return;
    const item=it=>{if(mode==="hist"){const w=WH[it];return{y:w[0].replace(/（.*?）/,""),t:w[1],title:w[3],desc:w[4]||STORYW[it],tag:w[2]==="世界"?"":w[2],fut:w[1]>2026.4,key:"w"+it};}
      const[l,e,o]=it,L=G.lane(l),v=e!=null?L.ev[e]:null,t=o&&o.t!=null?o.t:v?v[0]:L.a;const pid=mode[0]+":"+l+(e!=null?"|"+e:o&&o.t!=null?"|":"");return{pl:window.PLATE&&PLATE.has(pid)?pid:null,y:o&&o.y||G.fmt(t),t,title:o&&o.title?o.title:v?v[1]:L.name,desc:o&&o.desc?o.desc:v?v[2]:L.desc,tag:"",fut:t>(mode==="cosmos"?17.65:0),key:l+"|"+(e??"")};};
    const gap=(a,b)=>{const d=mode==="hist"?b.t-a.t:mode==="earth"?(b.t-a.t)*1e6:0;return d>0&&!b.fut?`<span class="sy-gap">${big(d)}後</span>`:"";};
    const past=S.ch.filter(c=>c[3]);
    host.innerHTML=`<div class="sy-true"><div class="sy-bar" aria-hidden="true">${past.map(c=>`<i style="flex:${c[3]/S.total} 0 0;background:${c[2]}"></i>`).join("")}</div><p>${S.note}</p></div>
     <nav class="sy-nav" aria-label="時代へ移動">${S.ch.map((c,i)=>`<button type="button" data-c="${i}" style="--c:${c[2]}">${c[0]}</button>`).join("")}</nav>
     ${S.ch.map((c,i)=>{const its=c[5].map(item);return`<section class="sy-ch${c[6]?" hyp":""}" data-c="${i}" style="--c:${c[2]}"><header><h3>${c[0]}</h3><b>${c[1]}</b><p>${c[4]}</p>${c[3]>1?`<div class="sy-len"><span>長さ ${big(c[3])}</span><span>全体の${pct(c[3]/S.total*100)}</span></div>`:c[3]?`<div class="sy-len"><span>長さ 1秒</span></div>`:""}</header>
       <ol>${its.map((x,j)=>`<li><button type="button" class="sy-card" data-k="${x.key}"><span class="sy-y"><b>${esc(c[6]?"仮説":x.y)}</b>${j&&!c[6]?gap(its[j-1],x):""}</span>${x.pl?`<span class="sy-pl">${PLATE.thumb(x.pl,1)}</span>`:`<canvas data-i="${i}.${j}"></canvas>`}<span class="sy-t">${esc(x.title)}</span><span class="sy-d">${esc(first(x.desc))}</span>${x.tag?`<span class="sy-r">${esc(x.tag)}</span>`:""}</button></li>`).join("")}</ol></section>`;}).join("")}`;
    if(io)io.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const[a,b]=e.target.dataset.i.split("."),it=S.ch[a][5][b];
      requestAnimationFrame(()=>paint(e.target,mode==="hist"?{title:WH[it][3],desc:WH[it][4],y:WH[it][1],tags:WH[it][5],region:WH[it][2],kind:"hist"}:it[2]&&it[2].t!=null?{title:it[2].title,desc:it[2].desc,y:it[2].t*1e6,src:mode}:G.spec(it[0],it[1])));}),{rootMargin:"300px 0px"});
    host.querySelectorAll("canvas").forEach(c=>io.observe(c));
    const nav=host.querySelector(".sy-nav"),secs=[...host.querySelectorAll(".sy-ch")];
    const mark=()=>{if(!host.offsetParent)return;let k=0;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)k=i;});nav.querySelectorAll("button").forEach((b,i)=>{const on=i===k;if(on&&!b.classList.contains("on"))nav.scrollTo({left:b.offsetLeft-nav.clientWidth/2+b.offsetWidth/2});b.classList.toggle("on",on);});};
    if(host._mk)window.removeEventListener("scroll",host._mk);host._mk=mark;window.addEventListener("scroll",mark,{passive:true});mark();
    nav.onclick=e=>{const b=e.target.closest("button");if(!b)return;const r=secs[b.dataset.c].getBoundingClientRect();window.scrollTo({top:scrollY+r.top-nav.getBoundingClientRect().height-(document.getElementById("eradock").getBoundingClientRect().bottom>0?parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--stickyH"))||66:0)-10,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});};}
  return{render};
})();
