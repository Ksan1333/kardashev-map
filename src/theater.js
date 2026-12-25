/* ---------- ⑤ 歴史シアター（宇宙→地球→人類を2Dアニメで再生） ---------- */
(function(){
  const host=document.getElementById("thstage"); if(!host) return;
  const THREE=window.THREE_M,hasThree=!!THREE&&!!window.FLAT;
  const T1=true;
  // ---- 出来事 ----
  // [表示年, 年, 題, 説明, 種類, 緯度, 経度]
  const COS=[
   ["138億年前",-13.8e9,"ビッグバン","宇宙が超高温・高密度の状態から膨張を始める。時間と空間もここから始まった。","bigbang"],
   ["138億年前（誕生38万年後）",-13.7996e9,"宇宙の晴れ上がり","温度が下がって原子ができ、光がまっすぐ進めるようになる。この光は今も「宇宙背景放射」として全天から届く。","cmb"],
   ["約136億年前",-13.6e9,"最初の星が輝く","「暗黒時代」が終わり、水素とヘリウムだけでできた巨大な星が生まれる。","stars"],
   ["約135億年前",-13.5e9,"最初の銀河","ジェイムズ・ウェッブ宇宙望遠鏡は、宇宙誕生から約3億年後の銀河まで観測している。","galaxies"],
   ["約100億年前",-10e9,"星づくりの最盛期","宇宙全体で星が最も盛んに生まれた時代（宇宙の正午）。","galaxies"],
   ["約88億年前",-8.8e9,"天の川銀河の円盤ができる","私たちの銀河が今のような渦巻きの円盤の形に育っていく。","milky"],
   ["約50億年前",-5e9,"宇宙の膨張が加速し始める","正体不明の「ダークエネルギー」が重力に勝ち、膨張のスピードが上がり始める。","milky"],
   ["約46億年前",-4.6e9,"太陽の誕生","天の川銀河の片隅で、ガスとちりの雲が縮んで太陽が生まれる。","sun"],
   ["約45.7億年前",-4.567e9,"惑星の誕生","太陽のまわりの円盤で、ちりが集まり微惑星になり、衝突と合体を繰り返して惑星が育つ。","disk"],
   ["約45.4億年前",-4.54e9,"地球の誕生","生まれたばかりの地球は、表面がどろどろに溶けたマグマの海だった。","molten"],
   ["約45億年前",-4.5e9,"ジャイアント・インパクトと月の誕生","火星ほどの天体が地球に衝突し、飛び散った破片が集まって月になったと考えられている。","moonimpact"],
   ["約44億年前",-4.4e9,"最初の海","地表が冷え、雨が降り続いて海ができる。","ocean"],
   ["約38億年前",-3.8e9,"生命の誕生","海の中で、自分を複製できる最初の単細胞生物が現れる（時期には諸説あり）。","life"],
   ["約35億年前",-3.5e9,"光合成をする細菌","シアノバクテリアがストロマトライトという岩の層を作り、酸素を出し始める。","life",-22,114],
   ["約24億年前",-2.4e9,"大酸化イベント","大気中の酸素が一気に増える。多くの嫌気性生物にとっては大災害だった。","oxygen"],
   ["約23億年前",-2.3e9,"最初の全球凍結","地球全体が氷に覆われる「スノーボールアース」。","snow"],
   ["約20億年前",-2.0e9,"真核生物の登場","細胞の中に核を持つ、複雑な細胞が生まれる（時期には諸説あり）。","life"],
   ["約12億年前",-1.2e9,"多細胞生物と有性生殖","紅藻の化石が、多細胞で有性生殖をする生物の古い証拠。","life"],
   ["約7億年前",-7.2e8,"ふたたび全球凍結","赤道まで凍る氷河時代が数千万年続く。","snow"],
   ["約5.4億年前",-5.41e8,"カンブリア爆発","目や殻を持つさまざまな動物が短い期間に一斉に現れる。","life"],
   ["約4.7億年前",-4.7e8,"植物の上陸","コケのような植物が陸に広がり、大地が緑になり始める。","land"],
   ["約3.75億年前",-3.75e8,"魚が陸へ","ひれが足に変わり、四足動物の祖先が陸に上がる。","land",78,-90],
   ["約3.35億年前",-3.35e8,"超大陸パンゲア","ほぼすべての大陸が一つにまとまる（このシアターの大陸は現在の形で簡略化）。","land"],
   ["約2.52億年前",-2.52e8,"史上最大の大量絶滅","ペルム紀末、海の生物種の9割以上が絶滅。シベリアの巨大な火山活動が原因とされる。","extinct",62,100],
   ["約2.3億年前",-2.3e8,"恐竜の登場","三畳紀に恐竜が現れ、その後1億6000万年以上、陸の主役になる。","dino",-30,-68],
   ["約2.25億年前",-2.25e8,"哺乳類の登場","小さな夜行性の哺乳類が、恐竜の陰で生き延びる。","dino"],
   ["約1.75億年前",-1.75e8,"パンゲアの分裂","大陸が分かれて大西洋ができ始める。","land",20,-40],
   ["約1.5億年前",-1.5e8,"鳥の登場","恐竜から鳥が進化する（始祖鳥）。","dino",49,11],
   ["約1.3億年前",-1.3e8,"花を咲かせる植物","被子植物が現れ、昆虫とともに広がる。","land"],
   ["約6600万年前",-6.6e7,"小惑星の衝突と恐竜の絶滅","直径約10kmの小惑星がメキシコ・ユカタン半島に衝突。鳥以外の恐竜が絶滅し、哺乳類の時代が始まる。","impact",21.3,-89.5],
   ["約5500万年前",-5.5e7,"霊長類の広がり","サルの仲間が森の中で多様化する。","dino"],
   ["約700万年前",-7e6,"人類の系統が分かれる","人類とチンパンジーの祖先が分かれる。最古の人類化石はアフリカのチャドで見つかった。","human",16,19],
   ["約320万年前",-3.2e6,"ルーシー（アウストラロピテクス）","二本足で歩いた人類の祖先。エチオピアで化石が見つかった。","human",11,40.5],
   ["約260万年前",-2.6e6,"最初の石器","石を割って刃物を作る。技術の始まり。","human",11,40.5],
   ["約190万年前",-1.9e6,"ホモ・エレクトスの出アフリカ","人類がアフリカを出て、ユーラシアに広がる。","human",41,44],
   ["約100万年前",-1e6,"火の使用","火で暖をとり、料理をし、獣から身を守る。","human",-27.6,23.6],
  ];
  // 地域の範囲（経度, 緯度）と地名の位置
  const RBOX={"ヨーロッパ":[-9,30,37,58],"中東・北アフリカ":[-8,58,16,38],"アフリカ":[-15,42,-30,12],"南・東南アジア・オセアニア":[70,150,-35,28],"東アジア":[100,142,22,45],"南北アメリカ":[-120,-45,-35,50],"世界":[-120,140,-30,55]};
  const PLACE=[["日本|縄文|江戸|明治|平安|奈良|鎌倉|室町|戦国|東京|大阪|京都|昭和|平成|令和|種子島",36,138],["朝鮮|韓国|高麗|新羅",37.5,127],["中国|秦|漢|唐|宋|元|明|清|殷|周|北京|上海|三国|隋|長安",34,112],["モンゴル|チンギス",47.9,106.9],["インド|ガンジス|ムガル|マウリヤ|仏教|ブッダ|ガンディー",23,79],["インダス",27,68],["ベトナム",16,107],["カンボジア|アンコール|クメール",13.4,103.9],["インドネシア|ジャワ|スマトラ",-6,107],["オーストラリア",-28,140],["ニュージーランド|マオリ",-40,175],["フィリピン",14.6,121],["タイ|アユタヤ",14.4,100.5],["メソポタミア|シュメール|バビロン|ウル|ハンムラビ|アッシリア",32.5,44.4],["エジプト|ピラミッド|ファラオ|ナイル",28,31],["ペルシア|イラン|アケメネス|ササン",30,53],["エルサレム|イスラエル|ユダヤ|パレスチナ",31.8,35.2],["メッカ|イスラーム|イスラム|ムハンマド|サウジ",21.4,39.8],["トルコ|オスマン|コンスタンティノープル|イスタンブール|ビザンツ|アナトリア|ヒッタイト",41,29],["ギリシャ|アテネ|スパルタ|アレクサンドロス|オリンピア",38,23.7],["ローマ|イタリア|ルネサンス|ヴェネツィア|フィレンツェ",41.9,12.5],["フランス|パリ|ナポレオン|ガリア",48.8,2.3],["イギリス|英国|ロンドン|イングランド|産業革命|スコットランド",51.5,-.1],["ドイツ|プロイセン|ベルリン|神聖ローマ",52.5,13.4],["スペイン|イベリア|コロンブス",40.4,-3.7],["ポルトガル|リスボン",38.7,-9.1],["オランダ",52.4,4.9],["ロシア|ソ連|モスクワ|ソビエト",55.7,37.6],["ポーランド",52.2,21],["スウェーデン|ノルウェー|ヴァイキング|北欧",59.3,18],["スイス|ジュネーヴ|CERN",46.2,6.1],["チュニジア|カルタゴ",36.8,10.2],["モロッコ",34,-6.8],["エチオピア|アクスム",14,39],["マリ|ガーナ|トンブクトゥ|ソンガイ",16.8,-3],["ジンバブエ",-20,30],["南アフリカ|マンデラ|アパルトヘイト",-26,28],["ケニア|東アフリカ",-1.3,36.8],["コンゴ",-4.3,15.3],["ナイジェリア",9,7.5],["メキシコ|アステカ|テノチティトラン|オルメカ",19.4,-99],["マヤ",17,-89.6],["インカ|ペルー|マチュピチュ|アンデス",-13.5,-72],["ブラジル",-15.8,-47.9],["アルゼンチン",-34.6,-58.4],["キューバ",23.1,-82.4],["ハイチ",18.5,-72.3],["カナダ",45.4,-75.7],["アメリカ|合衆国|ワシントン|ニューヨーク|独立宣言|南北戦争|NASA|アポロ|シリコンバレー|ハリウッド",39,-98],["パナマ",9,-79.5],["火星",0,-50],["月",0,0]];
  const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%1000003;return h;};
  let landCtx=null;
  function isLand(lon,lat){if(!landCtx){const c=document.createElement("canvas");c.width=1024;c.height=512;landCtx=c.getContext("2d");landCtx.fillStyle="#fff";landCtx.fill(new Path2D(EARTHPATH));}
    const x=Math.floor((lon+180)/360*1024),y=Math.floor((90-lat)/180*512);return landCtx.getImageData(x,y,1,1).data[3]>0;}
  function locate(title,desc,region){
    const txt=title+" "+desc;
    for(const [k,la,lo] of PLACE){if(new RegExp(k).test(title))return [la,lo];}
    for(const [k,la,lo] of PLACE){if(new RegExp(k).test(txt))return [la,lo];}
    const b=RBOX[region]||RBOX["世界"];let h=hash(title);
    for(let i=0;i<30;i++){h=(h*16807)%2147483647;const lo=b[0]+(h%1000)/1000*(b[1]-b[0]);h=(h*16807)%2147483647;const la=b[2]+(h%1000)/1000*(b[3]-b[2]);if(isLand(lo,la))return [la,lo];}
    return [(b[2]+b[3])/2,(b[0]+b[1])/2];
  }
  const EV=[];
  COS.forEach(e=>EV.push({lab:e[0],y:e[1],t:e[2],d:e[3],k:e[4],ll:e[5]!==undefined?[e[5],e[6]]:null,reg:e[4]==="human"?"アフリカ":"宇宙・地球",w:e[1]< -4.5e9?2.4:2}));
  (typeof WH!=="undefined"?WH:[]).slice().sort((a,b)=>a[1]-b[1]).forEach(e=>{EV.push({lab:e[0],y:e[1],t:e[3],d:e[4],k:"hist",reg:e[2],tags:e[5],ll:null,w:1});});
  EV.sort((a,b)=>a.y-b.y);
  let acc=0;EV.forEach(e=>{e.p=acc;acc+=e.w;});const TOTAL_ALL=acc;let TOTAL=acc;
  const calcLim=()=>{TOTAL=TOTAL_ALL;};calcLim();
  const yearAt=p=>{let i=EV.findIndex(e=>e.p>p)-1;if(i<-1)i=EV.length-1;if(i<0)return [EV[0].y,0];const a=EV[i],b=EV[i+1];if(!b)return [a.y,i];return [a.y+(b.y-a.y)*((p-a.p)/a.w),i];};
  const posOfYear=y=>{const i=EV.findIndex(e=>e.y>=y);return i<0?TOTAL-0.01:EV[i].p;};
  // ---- UI ----
  const cap=document.getElementById("thcap"),phaseEl=document.getElementById("thphase"),logEl=document.getElementById("thlog"),scr=document.getElementById("thscrub"),yr=document.getElementById("thyear"),play=document.getElementById("thplay"),ticks=document.getElementById("thticks"),jumps=document.getElementById("thjumps"),speedBox=document.getElementById("thspeed");
  scr.max=1000;
  const JUMP=[["宇宙の誕生",-13.8e9],["太陽系と地球",-4.6e9],["生命",-3.8e9],["恐竜",-2.3e8],["人類",-7e6],["文明",-3500],["近代",1760],["現代",1945]].concat(T1?[["未来（想定）",2026.6]]:[]);
  // ---- ズームできる出来事バー ----
  const bar=document.getElementById("thbar2");let v0=0,v1=TOTAL,follow=true,hov=-1;
  const RC={"ヨーロッパ":"#2f6fc4","中東・北アフリカ":"#c4691f","アフリカ":"#4a9a2a","南・東南アジア・オセアニア":"#c0508a","東アジア":"#d9412b","南北アメリカ":"#8a52c8","世界":"#a87800"};
  const evCol=e=>e.k!=="hist"?(e.y< -4.6e9?"#6b4ac0":e.y< -7e6?"#2a8a5a":"#c4691f"):(e.y>2026.5?"#1786a8":RC[e.reg]||"#a87800");
  const PH=[["宇宙",-1e12,-4.6e9,"#e6e0f6"],["太陽系・地球",-4.6e9,-5.4e8,"#d8efee"],["生命の進化",-5.4e8,-7e6,"#dff0d8"],["人類",-7e6,-3500,"#fbecd0"],["文明",-3500,1450,"#fbe0da"],["近世〜近代",1450,1945,"#e2e6f6"],["現代",1945,2026.5,"#dbeafa"],["未来（想定）",2026.5,1e10,"#d3eef5"]];
  function drawBar(){if(!bar)return;const W=bar.clientWidth||900,H=96;bar.setAttribute("viewBox",`0 0 ${W} ${H}`);bar.setAttribute("height",H);
    if(v1>TOTAL){v1=TOTAL;}if(v1-v0<3){v1=Math.min(TOTAL,v0+3);}const X=p=>(p-v0)/(v1-v0)*W;let g="";
    PH.forEach(([n,a,b,c])=>{const pa=posOfYear(a),pb=b>2026.5&&TOTAL<=posOfYear(2026.6)?TOTAL:posOfYear(b);const x1=Math.max(0,X(pa)),x2=Math.min(W,X(pb));if(x2<=x1)return;g+=`<rect x="${x1}" y="0" width="${x2-x1}" height="${H}" fill="${c}"/>`+(x2-x1>50?`<text x="${x1+5}" y="12" class="tbph">${n}</text>`:"");});
    let lastL=[-1e9,-1e9];const vis=EV.filter(e=>e.p>=v0-1&&e.p<=v1+1&&e.p<TOTAL);
    vis.forEach(e=>{const x=X(e.p),i=EV.indexOf(e);if(e.sp===undefined)e.sp=typeof EV3D!=="undefined"&&EV3D?EV3D.isSpecial({title:e.t,desc:e.d,y:e.y,kind:e.k,tags:e.tags}):false;
      const R=i===hov?9:7;g+=e.sp?`<polygon points="${[...Array(10)].map((_,k)=>{const a=k*Math.PI/5-Math.PI/2,q=k%2?R*.45:R;return (x+Math.cos(a)*q).toFixed(1)+","+(40+Math.sin(a)*q).toFixed(1);}).join(" ")}" fill="${evCol(e)}" stroke="#fff" stroke-width=".8" data-i="${i}" class="tbev"/>`:`<circle cx="${x}" cy="40" r="${i===hov?6:4}" fill="${evCol(e)}" stroke="#fff" stroke-width="1" data-i="${i}" class="tbev"/>`;
      const row=lastL[0]<=lastL[1]?0:1;if(x-lastL[row]>110){lastL[row]=x;g+=`<line x1="${x}" x2="${x}" y1="44" y2="${row?76:60}" stroke="#1b213040"/><text x="${x+3}" y="${row?86:70}" class="tbl">${e.t.length>12?e.t.slice(0,12)+"…":e.t}</text>`;}});
    const px=X(pos);g+=`<line x1="${px}" x2="${px}" y1="16" y2="${H}" stroke="#d9412b" stroke-width="2"/><polygon points="${px-6},16 ${px+6},16 ${px},24" fill="#d9412b"/>`;
    if(hov>=0&&EV[hov]){const e=EV[hov],x=Math.min(W-220,Math.max(4,X(e.p)-110));g+=`<rect x="${x}" y="18" width="216" height="20" rx="5" fill="#1b2130"/><text x="${x+6}" y="32" class="tbtip">${e.lab}　${e.t}</text>`;}
    bar.innerHTML=g;document.getElementById("thzoom").textContent=`表示中：${fmtYear(yearAt(v0)[0])} 〜 ${fmtYear(yearAt(Math.min(v1,TOTAL-.01))[0])}（${Math.round(v1-v0)}件分）`;}
  const zoomBar=(cx,f)=>{const W=bar.clientWidth,c=v0+(cx/W)*(v1-v0);let w=Math.min(TOTAL,Math.max(4,(v1-v0)*f));v0=Math.max(0,c-(cx/W)*w);v1=Math.min(TOTAL,v0+w);v0=Math.max(0,v1-w);follow=false;drawBar();};
  if(bar){bar.addEventListener("wheel",e=>{e.preventDefault();const r=bar.getBoundingClientRect();if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)){const d=(e.deltaX||e.deltaY)/r.width*(v1-v0);const w=v1-v0;v0=Math.max(0,Math.min(TOTAL-w,v0+d));v1=v0+w;follow=false;drawBar();return;}zoomBar(e.clientX-r.left,e.deltaY>0?1.25:.8);},{passive:false});
    let dr=null,mv=0;bar.addEventListener("pointerdown",e=>{dr={x:e.clientX,v0,v1};mv=0;bar.setPointerCapture(e.pointerId);});
    bar.addEventListener("pointermove",e=>{const r=bar.getBoundingClientRect();if(dr){const d=(e.clientX-dr.x)/r.width*(dr.v1-dr.v0);mv=Math.max(mv,Math.abs(e.clientX-dr.x));const w=dr.v1-dr.v0;v0=Math.max(0,Math.min(TOTAL-w,dr.v0-d));v1=v0+w;if(mv>3)follow=false;drawBar();return;}
      const t=e.target.closest(".tbev");const h=t?+t.dataset.i:-1;if(h!==hov){hov=h;drawBar();}});
    bar.addEventListener("pointerup",e=>{if(dr&&mv<4){const r=bar.getBoundingClientRect();const t=e.target.closest(".tbev");pos=t?EV[+t.dataset.i].p+.02:v0+(e.clientX-r.left)/r.width*(v1-v0);lastI=-1;clearMarks();update(true);}dr=null;});
    bar.addEventListener("pointerleave",()=>{if(hov>=0){hov=-1;drawBar();}});
    document.getElementById("thbz").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const W=bar.clientWidth;const px=(pos-v0)/(v1-v0)*W;
      if(b.dataset.z==="in")zoomBar(Math.max(0,Math.min(W,px)),.5);else if(b.dataset.z==="out")zoomBar(Math.max(0,Math.min(W,px)),2);else if(b.dataset.z==="all"){v0=0;v1=TOTAL;follow=false;drawBar();}else{follow=true;const w=Math.min(TOTAL,Math.max(20,v1-v0));v0=Math.max(0,pos-w/2);v1=Math.min(TOTAL,v0+w);drawBar();}});
    new ResizeObserver(drawBar).observe(bar);}
  function followBar(){if(!follow||!bar)return;const w=v1-v0;if(pos>v1-w*.15||pos<v0){v0=Math.max(0,Math.min(TOTAL-w,pos-w*.3));v1=v0+w;}}
  function renderTicks(){const J=JUMP.filter(([n,y])=>posOfYear(y)<TOTAL);ticks.innerHTML=J.map(([n,y])=>`<span style="left:${posOfYear(y)/TOTAL*100}%">${n}</span>`).join("");
  jumps.innerHTML=J.map(([n,y])=>`<button class="chip" data-y="${y}">${n}</button>`).join("");}renderTicks();
  window.addEventListener("k-year",()=>{calcLim();if(v1>TOTAL||v1===v0)v1=TOTAL;renderTicks();if(pos>TOTAL)pos=TOTAL-.01;update(true);});
  let speed=1;speedBox.innerHTML=[.5,1,2,4,8].map(s=>`<button class="chip" data-s="${s}" aria-pressed="${s===speed}">×${s}</button>`).join("");
  speedBox.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;speed=+b.dataset.s;speedBox.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));});
  let pos=0,playing=false,lastI=-1;
  const setPlay=v=>{playing=v;play.textContent=v?"❚❚ 一時停止":"▶ 再生";play.setAttribute("aria-pressed",v);};
  play.addEventListener("click",()=>{if(!playing&&pos>=TOTAL-0.02){pos=0;lastI=-1;clearMarks();}setPlay(!playing);});
  scr.addEventListener("input",()=>{pos=scr.value/1000*TOTAL;lastI=-1;clearMarks();update(true);});
  jumps.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;pos=posOfYear(+b.dataset.y);lastI=-1;clearMarks();update(true);});
  const fmtYear=y=>{if(y<-1e8)return `${(-y/1e8).toFixed(1)}億年前`;if(y<-1e4)return `${Math.round(-y/1e4).toLocaleString()}万年前`;if(y<0)return `紀元前${Math.round(-y).toLocaleString()}年`;return (y>=1e8?`約${(y/1e8).toLocaleString()}億年後`:y>=10000?`西暦約${Math.round(y/1e4).toLocaleString()}万年`:`${Math.floor(y)}年`)+(y>2026.5?"（"+TYP(y)+"）":"");};
  const phaseOf=y=>y< -4.6e9?["宇宙","宇宙の誕生と銀河"]:y< -4.54e9?["太陽系","太陽系の誕生"]:y< -7e6?["地球","地球と生命の歴史"]:y< -3500?["人類","人類の誕生と旅"]:y<2026.5?["文明","世界史"]:["未来",TYP(y)+"の時代（想定）"];

  // ---- 2Dアニメ（平らな図形で描く。地球儀と挿絵は flat2d.js） ----
  let cv,g,W=0,H=0,running=false,t0=performance.now(),last=0,inited=false,boom=-1e9;
  let marks=[],camK=0;
  const R=(()=>{let s=11;return ()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};})(),D=Math.PI/180;
  const disc=(x,y,r,c,a=1)=>{if(a<=0||r<=0)return;g.globalAlpha=Math.min(1,a);g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1;};
  function ball(x,y,r,c){disc(x,y,r,c);if(r<3)return;g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.fillStyle="rgba(30,20,60,.25)";g.beginPath();g.arc(x,y,r*1.05,0,7);g.arc(x-r*.36,y-r*.36,r*1.1,0,7,true);g.fill("evenodd");g.restore();}
  const BG=[...Array(220)].map(()=>[R(),R(),R()]);
  // 宇宙：均一な物質 → 銀河の集まり
  const CEN=[...Array(46)].map(()=>{const a=R()*6.283,r=Math.pow(R(),.5);return [Math.cos(a)*r,Math.sin(a)*r];});
  const UNI=[...Array(1500)].map((_,i)=>{const a=R()*6.283,r=Math.sqrt(R()),c=CEN[i%46],k=Math.pow(R(),.6)*.05,b=(i%3)*2.1+k*70;return [Math.cos(a)*r,Math.sin(a)*r,c[0]+Math.cos(b)*k,c[1]+Math.sin(b)*k*.6,["#ffe3a3","#ffc65c","#fff","#a9b8ff","#ff9e7a"][i%5],.8+R()*1.5];});
  const gal=document.createElement("canvas");gal.width=gal.height=700;{const q=gal.getContext("2d");q.translate(350,350);const d=q.createRadialGradient(0,0,0,0,0,330);d.addColorStop(0,"rgba(255,205,130,.6)");d.addColorStop(.5,"rgba(176,140,230,.3)");d.addColorStop(1,"rgba(140,120,230,0)");q.fillStyle=d;q.fillRect(-350,-350,700,700);
    for(let i=0;i<4200;i++){const r=Math.pow(R(),.62),a=(i%4)*1.5708+Math.log(1+r*9)*2.05+(R()-.5)*(.55-.25*r);q.fillStyle=["#ffe3a3","#ffc65c","#fff","#a9b8ff","#ff9e7a"][Math.floor(R()*5)];q.globalAlpha=.5+R()*.5;q.beginPath();q.arc(Math.cos(a)*r*330,Math.sin(a)*r*330,1+R()*2.4,0,7);q.fill();}q.globalAlpha=1;[[70,"#ffc65c"],[52,"#ffe3a3"],[30,"#fff6da"]].forEach(([r,c])=>{q.fillStyle=c;q.beginPath();q.arc(0,0,r,0,7);q.fill();});}
  const DUST=[...Array(900)].map(()=>[.12+Math.pow(R(),.8)*.88,R()*6.283,["#d8a070","#b9764c","#f0c795"][Math.floor(R()*3)],1+R()*2]);
  const PLN=[[.2,5,"#8d8378"],[.28,8,"#e9a94a"],[.37,9,"#2f86d6"],[.47,7,"#d0512b"],[.68,20,"#c98a55"],[.9,17,"#e2bd74"]].map(p=>[...p,R()*6.28]);
  // 地球の表面：平らな色の地図
  const TX={};function tex(draw){const c=document.createElement("canvas");c.width=720;c.height=360;const q=c.getContext("2d");draw(q,720,360);return {d:q.getImageData(0,0,720,360).data,w:720,h:360};}
  const blob=(q,w,h,n,col,a,b)=>{q.fillStyle=col;for(let i=0;i<n;i++){q.beginPath();q.ellipse(R()*w,R()*h,a+R()*(b-a),(a+R()*(b-a))*.6,R()*3,0,7);q.fill();}};
  const land=(q,w,h)=>{q.save();q.scale(w/1024,h/512);q.fill(new Path2D(EARTHPATH));q.restore();};
  function makeTex(){TX.molten=tex((q,w,h)=>{q.fillStyle="#d9412b";q.fillRect(0,0,w,h);blob(q,w,h,120,"#f5822e",8,34);blob(q,w,h,90,"#ffc23d",4,16);blob(q,w,h,80,"#7a1f12",6,26);});
    TX.ocean=tex((q,w,h)=>{q.fillStyle="#2f86c8";q.fillRect(0,0,w,h);blob(q,w,h,60,"#4b9fd8",12,44);blob(q,w,h,34,"#a5764c",2,7);});
    TX.barren=tex((q,w,h)=>{q.fillStyle="#2f86c8";q.fillRect(0,0,w,h);q.fillStyle="#b9855a";land(q,w,h);});
    TX.snow=tex((q,w,h)=>{q.fillStyle="#cfe6f4";q.fillRect(0,0,w,h);q.fillStyle="#fff";land(q,w,h);blob(q,w,h,50,"#e6f2fa",8,30);});
    TX.green=tex((q,w,h)=>{const c=document.createElement("canvas");if(typeof PALEO!=="undefined"){PALEO.render(0,c,undefined,null,null);q.drawImage(c,0,0,w,h);const im=q.getImageData(0,0,w,h);flatMap(im.data,"green");q.putImageData(im,0,0);}else{q.fillStyle="#2f86c8";q.fillRect(0,0,w,h);q.fillStyle="#5ca454";land(q,w,h);}});}
  // 古地図の色を、海・陸・氷の平らな色へ置き換える
  function flatMap(d,st){for(let p=0;p<d.length;p+=4){const r=d[p],gg=d[p+1],b=d[p+2],sea=b>r+18&&b>gg-6;let o;
    if(st==="snow")o=sea?[207,230,244]:[255,255,255];else if(sea)o=b>150?[86,170,220]:b>118?[62,150,208]:[47,134,200];else if(st==="barren")o=r>150?[208,158,112]:[185,133,90];else if(r>205&&gg>210)o=[247,251,253];else o=r>120?[226,184,104]:r>100?[150,180,88]:[92,164,84];d[p]=o[0];d[p+1]=o[1];d[p+2]=o[2];}}
  let pc=null,pT=null,pLast={ma:-1,st:"",t:0};
  function paleoTex(ma,st,now){if(!pc)pc=document.createElement("canvas");const need=!pT||st!==pLast.st||Math.abs(ma-pLast.ma)>Math.max(.8,ma*.012);
    if(need&&(!pT||now-pLast.t>140||st!==pLast.st)){PALEO.render(ma,pc,undefined,null,null);const im=pc.getContext("2d").getImageData(0,0,pc.width,pc.height);flatMap(im.data,st);pT={d:im.data,w:pc.width,h:pc.height};pLast={ma,st,t:now};
      const lab=document.getElementById("thpaleo");if(lab)lab.textContent="大陸の配置："+PALEO.label(ma)+"（"+(ma>=100?(ma/100).toFixed(1)+"億年前":Math.round(ma*100).toLocaleString()+"万年前")+(ma<=540?"・PALEOMAP）":"・推定）");}
    return pT;}
  let LIT=[];const CLD=[...Array(26)].map(()=>[(R()-.5)*2.2,R()*6.283,.05+R()*.09]);
  function init(){if(inited||!hasThree)return;inited=true;cv=document.createElement("canvas");cv.style.cssText="width:100%;height:100%";g=cv.getContext("2d");host.appendChild(cv);makeTex();
    let n=0;while(LIT.length<520&&n<30000){n++;const lo=R()*360-180,la=Math.asin(R()*2-1)/D;if(la>68||la<-48||!isLand(lo,la))continue;if(la>12&&la<32&&lo>-15&&lo<45&&R()<.85)continue;if(la<-18&&la>-32&&lo>118&&lo<145&&R()<.9)continue;if(la>-12&&la<3&&lo>-75&&lo<-50&&R()<.8)continue;if(la>55&&lo>60&&R()<.75)continue;LIT.push([la*D,lo*D,R()]);}
    resize();new ResizeObserver(resize).observe(host);
    let drag=null;host.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY};host.setPointerCapture(e.pointerId);});
    host.addEventListener("pointermove",e=>{if(!drag)return;camOff.x-=(e.clientX-drag.x)*.005;camOff.y=Math.max(-1.2,Math.min(1.2,camOff.y+(e.clientY-drag.y)*.005));drag={x:e.clientX,y:e.clientY};});
    host.addEventListener("pointerup",()=>drag=null);host.addEventListener("pointercancel",()=>drag=null);
    host.addEventListener("wheel",e=>{e.preventDefault();camOff.z=Math.max(.4,Math.min(2.5,camOff.z*(e.deltaY>0?1.1:.9)));},{passive:false});}
  const camOff={x:0,y:0,z:1};
  {const rb=document.getElementById("threset");if(rb)rb.onclick=()=>{camOff.x=0;camOff.y=0;camOff.z=1;if(pip)pip.t0=performance.now();};}
  function resize(){if(!cv)return;const w=host.clientWidth,h=host.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w||!h)return;W=w;H=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d);g.setTransform(d,0,0,d,0,0);}
  // 年ごとの人口（灯りの量の目安）
  const POP=[[-3500,1.5e7],[1,2.3e8],[1000,3e8],[1500,4.5e8],[1800,1e9],[1900,1.65e9],[1950,2.5e9],[2000,6.1e9],[2026,8.2e9],[2100,1.03e10],[2300,1e10]];
  const popAt=y=>{if(y<=POP[0][0])return y< -12000?0:POP[0][1]*Math.max(0,(y+12000)/8500);for(let i=1;i<POP.length;i++)if(y<=POP[i][0]){const[a,pa]=POP[i-1],[b,pb]=POP[i];return Math.exp(Math.log(pa)+(Math.log(pb)-Math.log(pa))*(y-a)/(b-a));}return POP[POP.length-1][1];};
  function clearMarks(){marks=[];}
  function addMark(ev){if(ev.y< -1e6&&ev.y>-5.45e8)return;if(!ev.ll)ev.ll=ev.k==="hist"?locate(ev.t,ev.d,ev.reg):null;if(!ev.ll)return;
    marks.push({la:ev.ll[0]*D,lo:ev.ll[1]*D,c:ev.y>2026.5?"#1786a8":"#d9412b",t:performance.now()});if(marks.length>14)marks.shift();}
  let target={lo:2.2,la:.3},cur={lo:2.2,la:.3};
  const phaseVis=y=>y< -4.6e9?0:y< -4.54e9?1:2;
  let prevPh=-1;
  function update(fromUser){
    const [y,i]=yearAt(pos);scr.value=Math.round(pos/TOTAL*1000);yr.textContent=fmtYear(y);drawBar();
    const [pk,pn]=phaseOf(y);phaseEl.innerHTML=`<b>${pk}</b>${pn}`;
    const ev=EV[Math.max(0,i)];
    if(i!==lastI){
      if(fromUser||i<lastI||lastI<0){logEl.innerHTML="";}
      const from=fromUser||lastI<0?i:lastI+1;
      for(let k=Math.max(from,i-5);k<=i;k++){const e=EV[k];if(!e)continue;addMark(e);if(e.k==="impact"||e.k==="moonimpact")boom=performance.now();
        const li=document.createElement("li");li.innerHTML=`<span class="num">${e.lab}</span>${e.t}`;if(e.y>2026.5)li.className="fut";logEl.prepend(li);while(logEl.children.length>6)logEl.lastChild.remove();}
      lastI=i;pipWant=i;
      cap.innerHTML=`<div class="thmeta"><span class="pill">${ev.reg}</span>${ev.tags&&ev.tags.some(ISFUT)?'<span class="pill fut">'+ev.tags.find(ISFUT)+'の想定</span>':ev.y>2026.5?'<span class="pill fut">予定・予測</span>':""}</div><div class="thy num">${ev.lab}</div><h3>${ev.t}</h3><p>${ev.d||""}</p><div class="thlinks">${ev.k==="hist"?`<button class="chip" data-tl="hist">📜 年表で詳しく</button>`:`<button class="chip" data-tl="${ev.y< -4.6e9?"cosmos":"earth"}">${ev.y< -4.6e9?"🌌 宇宙年表へ":"🌏 地球史年表へ"}</button>`}</div>`;
      const ll=ev.y< -1e6?(ev.y>-5.45e8?[ev.y< -4.2e8?-35:5,20]:ev.ll):ev.ll;if(ll){target.lo=ll[1]*D;target.la=ll[0]*D*.75;}
    }
  }
  function sky(c,stars){g.fillStyle=c;g.fillRect(0,0,W,H);if(stars)BG.forEach(([x,y,b])=>disc(x*W,y*H,.7+b*1.3,"#fff",(.3+b*.6)*stars));}
  function draw(now,t,dt){const [y]=yearAt(pos),ph=phaseVis(y);
    if(ph!==prevPh){host.classList.remove("thfade");void host.offsetWidth;host.classList.add("thfade");prevPh=ph;camK=0;}
    const m=Math.min(W,H),X=W/2,Y=H*.48,z=1/camOff.z;
    if(ph===0){const age=y+13.8e9,f=Math.min(1,age/9.2e9),cl=Math.min(1,Math.max(0,(age-.2e9)/3.5e9)),hot=age<4e5,dark=age>=4e5&&age<2e8,gf=Math.min(1,Math.max(0,(y+9.5e9)/4e9));
      sky(hot?"#7b2d86":dark?"#1c1740":"#2a2270",hot||dark?0:f);const fl=Math.max(0,1-age/2e7);
      if(fl>0)for(let q=6;q>0;q--)disc(X,Y,m*(.1+.002*Math.sin(t*2+q))*q*z*(hot?1:1.2),["#fff7dc","#ffe08a","#ffbd3f","#f5822e","#d9412b","#a03a6a"][q-1],fl);
      const s=m*(.12+.95*Math.pow(f,.45))*z*(1+gf*.8),ca=Math.cos(t*.02+camOff.x),sa=Math.sin(t*.02+camOff.x);
      UNI.forEach(u=>{const a=u[0]*(1-cl)+u[2]*cl,b=u[1]*(1-cl)+u[3]*cl;disc(X+(a*ca-b*sa)*s*1.35,Y+(a*sa+b*ca)*s*.9,u[5]*(hot?1.5:1),hot?"#ffe9b0":dark?"#8a5a6a":u[4],(dark?.5:.95)*(1-gf*.6));});
      if(gf>0){const r=m*.46*z;g.save();g.globalAlpha=gf;g.translate(X,Y);g.scale(1.25,.72+camOff.y*.2);g.rotate(t*.05+camOff.x);g.drawImage(gal,-r,-r,r*2,r*2);g.restore();}
    }else if(ph===1){const f=(y+4.6e9)/.06e9,r=m*.78*z,sq=.36+camOff.y*.2;sky("#33297f",.8);
      const D1=back=>DUST.forEach(([q,a,c,s])=>{const an=a+t*.12/Math.sqrt(q)+camOff.x,sy=Math.sin(an);if((sy<0)!==back)return;disc(X+Math.cos(an)*q*r,Y+sy*q*r*sq,s,c,.95*(1-f*.65));});
      const P1=back=>PLN.forEach(p=>{const an=p[3]+t*.35/Math.sqrt(p[0])+camOff.x,sy=Math.sin(an);if((sy<0)!==back)return;ball(X+Math.cos(an)*p[0]*r,Y+sy*p[0]*r*sq,p[1]*m/480*Math.max(.12,f),p[2]);});
      if(f>.25)PLN.forEach(p=>{g.strokeStyle=`rgba(255,220,170,${.45*f})`;g.lineWidth=1.4;g.beginPath();g.ellipse(X,Y,p[0]*r,p[0]*r*sq,0,0,7);g.stroke();});
      D1(true);P1(true);const sr=m*(.05+f*.035)*z*(1+.02*Math.sin(t*2));[[1.7,"#f5822e",.45],[1.3,"#ffbd3f",.8],[1,"#ffe08a",1],[.68,"#fff7dc",1]].forEach(([k,c,a])=>disc(X,Y,sr*k,c,a));D1(false);P1(false);
    }else{
      const st=y< -4.4e9?"molten":(y< -3.2e9?"ocean":((y>-2.4e9&&y< -2.1e9)||(y>-7.2e8&&y< -6.35e8))?"snow":y< -4.7e8?"barren":"green"),ma=-y/1e6,useP=typeof PALEO!=="undefined"&&ma>.5&&(st==="barren"||st==="green"||st==="snow"),T=useP?paleoTex(ma,st,now):TX[st];
      if(!useP){const lab=document.getElementById("thpaleo");if(lab&&lab.textContent)lab.textContent=y< -3.2e9&&y>=-4.4e9?"まだ大陸のない、海だけの惑星":"";}
      sky(st==="molten"?"#4a1f4f":"#33297f",.9);camK+=((y< -7e6?.32:.4)-camK)*Math.min(1,dt*2.5);const r=H*Math.min(camK,W/H*.42)*z;
      cur.lo+=(((target.lo-cur.lo+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*Math.min(1,dt*2.2);cur.la+=(target.la-cur.la)*Math.min(1,dt*2.2);const lo=cur.lo+camOff.x,la=Math.max(-1.4,Math.min(1.4,cur.la+camOff.y));
      const mx=X+Math.cos(t*.12+.8)*r*(y< -4e9?1.75:2.1),my=Y-r*.55+Math.sin(t*.12+.8)*r*.35,mb=Math.sin(t*.12+.8)<0,moon=()=>{if(y>=-4.5e9){ball(mx,my,r*.17,"#c9c4ba");disc(mx-r*.05,my-r*.03,r*.035,"#a9a498");disc(mx+r*.04,my+r*.05,r*.025,"#a9a498");}};
      if(mb)moon();disc(X,Y,r*1.06,st==="molten"?"#f5822e":"#bfe3f4",.55);FLAT.globe(g,T,X,Y,r,lo,la);
      const on=(a,b,k=1)=>{const p=FLAT.onGlobe(a,b,lo,la,X,Y,r*k);return p[2]>.05?p:null;};
      if(st!=="molten")CLD.forEach(([a,b,s])=>{const p=on(a,b+t*.012,1.01);if(!p)return;g.globalAlpha=.8;g.fillStyle="#fff";const w=r*s*(.35+.65*p[2]),h=r*s*.28;g.beginPath();g.ellipse(p[0],p[1],w,h,0,0,7);g.ellipse(p[0]-w*.3,p[1]-h*.7,w*.45,h*.8,0,0,7);g.fill();g.globalAlpha=1;});
      const pop=popAt(y),fr=pop<=0?0:Math.max(0,Math.min(1,(Math.log10(pop)-6.3)/(Math.log10(1.2e10)-6.3))),n=Math.floor(LIT.length*Math.pow(fr,2.2)),q=Math.max(1.3,r*.0085)*(y>1880?1.15:.9);
      for(let i=0;i<n;i++){const p=on(LIT[i][0],LIT[i][1]);if(!p)continue;disc(p[0],p[1],q+1,"#c2410c");disc(p[0],p[1],q,y>2026.5?"#dffaff":"#ffdf5e");}
      const fut=Math.max(0,Math.min(1,(y-2100)/150));if(fut>0){g.globalAlpha=fut;g.strokeStyle="#d9412b";g.lineWidth=Math.max(3,r*.03);g.beginPath();g.ellipse(X,Y,r*1.28,r*.24,-.14,.1,Math.PI-.1);g.stroke();[.6,1.4,2.3].forEach(b=>{const u=X+Math.cos(b)*r*1.27+Math.sin(.14)*Math.sin(b)*r*.24,w=Y+Math.sin(b)*r*.24-Math.sin(.14)*Math.cos(b)*r*1.27;disc(u,w,r*.04,"#fff",fut);});g.globalAlpha=1;}
      marks.forEach(k=>{const p=on(k.la,k.lo,1.005);if(!p)return;const a=(now-k.t)/1000,b=(a*.7)%1;g.globalAlpha=1-b;g.strokeStyle=k.c;g.lineWidth=2.5;g.beginPath();g.arc(p[0],p[1],r*(.03+b*.09),0,7);g.stroke();g.globalAlpha=1;disc(p[0],p[1],r*.028,"#fff",Math.max(.5,1-a/8));disc(p[0],p[1],r*.018,k.c,Math.max(.5,1-a/8));});
      const bt=(now-boom)/1000,e=EV[lastI];if(bt<2.8&&e){if(e.ll&&e.k==="impact"){const p=on(e.ll[0]*D,e.ll[1]*D);if(p){const k=Math.max(0,bt-.7);if(bt<.7){const u=1-bt/.7;g.strokeStyle="#ffbd3f";g.lineWidth=r*.05;g.lineCap="round";g.beginPath();g.moveTo(p[0]-u*r*1.3,p[1]-u*r*1.1);g.lineTo(p[0]-u*r*1.3-r*.3,p[1]-u*r*1.1-r*.26);g.stroke();disc(p[0]-u*r*1.3,p[1]-u*r*1.1,r*.06,"#fff1b8");}else[[.5,"#d9412b"],[.36,"#f5822e"],[.2,"#fff1b8"]].forEach(([w,c])=>disc(p[0],p[1],r*w*Math.min(1,k*1.4),c,1-k/2.1));}}
        else if(e.k==="moonimpact"){const u=Math.min(1,bt/1.1),px=X+r*(2.3-1.45*u),py=Y-r*(1.2-.75*u);if(bt<1.1)ball(px,py,r*.42,"#b8703f");else{const k=bt-1.1;[[.75,"#d9412b"],[.55,"#f5822e"],[.32,"#fff1b8"]].forEach(([w,c])=>disc(X+r*.8,Y-r*.42,r*w*Math.min(1,k*2),c,1-k/1.7));for(let i=0;i<34;i++){const a=i*2.4,d=r*(.6+k*(.5+i%5*.18));disc(X+Math.cos(a)*d*1.2,Y+Math.sin(a)*d*.6,r*(.015+i%4*.01),i%2?"#f5822e":"#b8703f",1-k/1.7);}}}}
      if(!mb)moon();}
  }
  const calm=matchMedia("(prefers-reduced-motion: reduce)");
  function frame(now){
    if(!running)return;requestAnimationFrame(frame);if(now-last<30)return;
    const dt=Math.min(.1,(now-last)/1000||0);last=now;const t=calm.matches&&!playing?0:(now-t0)/1000;
    if(playing){followBar();pos+=dt*speed/1.5;if(pos>=TOTAL-0.01){pos=TOTAL-0.01;setPlay(false);}update(false);}
    if(!inited||!W)return;if(pip===null&&lastI>=0)pipBuild(lastI);const has=renderPip(now),human=has&&pipMode==="human",w=Math.round(W*(human?.3:.34)),h=Math.round(w*.62),x=W-w-14,y=H-h-14;
    const box=(X,Y,w,h,f)=>{g.save();g.fillStyle="#fff";g.fillRect(X-3,Y-3,w+6,h+6);g.beginPath();g.rect(X,Y,w,h);g.clip();g.translate(X,Y);f();g.restore();};
    const scene=()=>FLAT.paint(g,pip.sc,pip.cam,human?W:w,human?H:h,(now-pip.t0)/1000);
    if(human){scene();const w0=W,h0=H;W=w;H=h;box(x,y,w,h,()=>draw(now,t,dt));W=w0;H=h0;}else{draw(now,t,dt);if(has)box(x,y,w,h,scene);}
    const lab=document.getElementById("thpiplab");if(lab){lab.style.width=w+"px";lab.style.bottom=(h+16)+"px";const tx=human?"地球全体":(lab.dataset.t||"人の目線");if(lab.textContent!==tx)lab.textContent=tx;}
  }
  // ---- 人の目線 ----
  let pip=null,pipMode="both",pipT=0,pipWant=-1,pipHas=-1;
  function pipBuild(i){if(!hasThree||typeof EV3D==="undefined"||!EV3D)return;const e=EV[i];if(!e)return;const sc=new THREE.Scene();const r=EV3D.build(sc,{title:e.t,desc:e.d,y:e.y,kind:e.k,tags:e.tags,region:e.reg});
    pip={sc,r,cam:pip?pip.cam:new THREE.PerspectiveCamera(60,1,.1,600),t0:performance.now()};pipHas=i;
    const lab=document.getElementById("thpiplab");if(lab)lab.dataset.t="人の目線："+(r.note||"その場にいた人から見た想像図");}
  const vb=document.getElementById("thview");if(vb){vb.innerHTML=[["both","地球＋人の目線"],["earth","地球のみ"],["human","人の目線を大きく"]].map(([k,t])=>`<button class="chip" data-v="${k}" aria-pressed="${k===pipMode}">${t}</button>`).join("");
    vb.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;pipMode=b.dataset.v;vb.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));document.getElementById("thpiplab").hidden=pipMode==="earth";});}
  function renderPip(now){if(pipMode==="earth"||!pip)return false;if(pipWant!==pipHas&&now-pipT>700){pipT=now;pipBuild(pipWant);}
    const t=(now-pip.t0)/1000;pip.r.anims.forEach(f=>f(t));EV3D.look(pip.cam,pip.r,t,0);return true;}
  function start(){if(!hasThree){cap.innerHTML="<p>アニメーションの部品を読み込めませんでした。</p>";return;}init();if(running)return;running=true;last=performance.now();requestAnimationFrame(frame);update(true);}
  function stop(){running=false;}
  function sync(){(location.hash==="#timeline"||location.hash==="#theater")&&document.getElementById("thdock").open?start():stop();}
  document.getElementById("thdock").addEventListener("toggle",sync);
  window.addEventListener("hashchange",sync);sync();
  setPlay(false);update(true);
  cap.addEventListener("click",e=>{const b=e.target.closest("[data-tl]");if(!b)return;const ev=EV[lastI];const m=b.dataset.tl;document.getElementById("tlswitch").scrollIntoView({behavior:"smooth"});setTimeout(()=>{window.TL_SET&&window.TL_SET(m);if(m==="hist"&&window.WH_DETAIL){const id=WH.findIndex(w=>w[3]===ev.t&&w[1]===ev.y);if(id>=0)window.WH_DETAIL(id);}},120);});
  function seek(y,title){let i=EV.findIndex(e=>e.y===y&&(!title||e.t===title));if(i<0)i=Math.max(0,EV.findIndex(e=>e.y>=y));pos=EV[i].p+.02;lastI=-1;clearMarks();update(true);}
  document.addEventListener("click",e=>{const b=e.target.closest(".thgo");if(!b)return;const y=+b.dataset.th,t=b.dataset.tt;if(location.hash!=="#timeline")location.hash="timeline";const dk=document.getElementById("thdock");dk.open=true;dk.scrollIntoView({behavior:"smooth",block:"start"});setTimeout(()=>{start();seek(y,t);setPlay(true);},150);});
  window.THX={start,stop,EV,locate,seek,quiet(y,t){if(document.getElementById("thdock").open)start();seek(y,t);},get pos(){return pos;},set pos(v){pos=v;lastI=-1;update(true);},play:()=>setPlay(true)};
})();
