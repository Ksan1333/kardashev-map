/* ---------- ① 時代スライダー（カルダシェフスケール） ---------- */
(()=>{
  // K, 時代, 見出し, 消費電力W, 人口, 主な動力, 活動範囲, 説明, 種別（past/now/future）
  const S=[
   [.29,"約1万年前","狩猟採集の世界",8e8,"約400万人","人の筋肉・たき火","徒歩で行ける範囲","少人数の群れで移動しながら暮らす。夜の地球に人工の光はほとんどない。","past"],
   [.43,"前3000年ごろ","最初の文明",1.8e10,"約4500万人","人力・家畜・薪","川沿いの都市と周辺の農地","メソポタミアやエジプトで都市・文字・国家が生まれる。","past"],
   [.51,"西暦1年ごろ","古代の帝国",1.25e11,"約2.5億人","人力・家畜・薪・水車","ローマ帝国と漢が並び、シルクロードで結ばれる","道路網と大都市。それでもエネルギーの大半は食べ物と薪。","past"],
   [.54,"1500年ごろ","大航海時代",2.7e11,"約4.5億人","人力・家畜・薪・風（帆船・風車）","海路で地球全体がつながり始める","帆船が大洋を渡り、大陸どうしが結ばれる。","past"],
   [.58,"1800年ごろ","産業革命",6.3e11,"約10億人","石炭と蒸気機関","鉄道と蒸気船で移動が速くなる","化石燃料を使い始め、エネルギー消費が急増する。","past"],
   [.61,"1900年ごろ","電気と石油の時代",1.4e12,"約16億人","石炭・石油・電力","電信が地球を結ぶ","電灯・自動車・電話が登場。都市の夜が明るくなる。","past"],
   [.65,"1950年ごろ","戦後の高度成長",3.4e12,"約25億人","石油・石炭・水力、原子力の始まり","ジェット機で世界が1日圏に。まもなく宇宙へ","大量生産・大量消費の社会。人口が急増し始める。","past"],
   [.71,"2000年ごろ","情報化の時代",1.27e13,"約61億人","化石燃料が中心、原子力・水力","地球全体と低軌道","インターネットと携帯電話が普及。国際宇宙ステーションに人が常駐。","past"],
   [.73,"2026年（現在）","現在の地球",1.9e13,"約83億人","化石燃料86%、太陽光・風力が急成長","地球と地球周辺（月の近くまで有人）","エネルギー供給は年600EJ超。このガイドブックの他のビューで詳しく描いている世界。","now"],
   [.8,"近未来","惑星文明への途上",1e14,"100億人前後？","核融合・宇宙太陽光・再生可能エネルギー","月面基地、火星への有人飛行","エネルギーが今の約5倍に。気候を安定させつつ、宇宙での生産が始まる——という想像。","future"],
   [1,"Type I（想定）","惑星文明",1e16,"未知数","惑星に届く太陽光のかなりの部分","地球全体の管理、月と火星に定住","惑星規模の電力網、気象や地震の制御、軌道エレベーター——といった姿がよく想像される。","future"],
   [1.5,"Type I.5（想定）","太陽系文明",1e21,"未知数","宇宙空間の巨大太陽光発電、小惑星資源","太陽系の惑星と衛星","小惑星を資源として採掘し、太陽系のあちこちに居住地を持つ。","future"],
   [2,"Type II（想定）","恒星文明",1e26,"未知数","太陽の全出力（ダイソン・スウォーム）","太陽系全体、近くの恒星へ探査機","太陽を無数の発電衛星で取り囲み、その光をほぼすべて使う。","future"],
   [2.5,"Type II.5（想定）","恒星間文明",1e31,"未知数","多数の恒星のエネルギー","数百〜数千光年の範囲の恒星系","光速に近い宇宙船で、近くの恒星系に広がっていく。","future"],
   [3,"Type III（想定）","銀河文明",1e36,"未知数","銀河全体の恒星（約1000億個以上）","天の川銀河全体","銀河中の恒星のエネルギーを使う。外から見ると、銀河が赤外線でしか光らなく見えるかもしれない。","future"],
   [4,"Type IV（構想）","超銀河団文明",1e46,"未知数","ワームホール網でつないだ数万〜数十万の銀河","ラニアケア超銀河団（約10万個の銀河）から宇宙の大規模構造へ","ワームホールの「近道」で、光でも数億年かかる銀河どうしを行き来する。カルダシェフの元の分類にはない、後から考えられた段階。","future"]];
  const PRE=[
   [-.6,"138億年前","宇宙の誕生",null,"—","ビッグバンの熱","宇宙全体（まだ原子もない）","時間と空間が始まり、宇宙が急膨張する。38万年後に原子ができ、光がまっすぐ進めるようになる。","pre"],
   [-.5,"約130億年前","星と銀河の誕生",null,"—","星の核融合","できたばかりの銀河","最初の星が輝き、銀河が集まっていく。炭素や酸素など、生命の材料になる元素は星の中で作られる。","pre"],
   [-.4,"約46億年前","太陽と地球の誕生",null,"—","太陽の光","太陽系","ガスとちりの円盤から太陽と惑星が生まれる。若い地球はマグマの海で、まもなく巨大衝突で月ができる。","pre"],
   [-.3,"約38億年前","生命の誕生",null,"—","海底の熱水・太陽の光","海の中","海の中で最初の単細胞生物が生まれる。大陸はまだ小さく、空気に酸素はほとんどない。","pre"],
   [-.2,"約2億年前","恐竜の時代",null,"—","太陽の光（植物の光合成）","超大陸パンゲア","恐竜が陸の主役。大陸はひとつにまとまり、これから分かれていく。","pre"],
   [-.1,"約300万年前","道具を使う人類",null,"数万人？","人の筋肉","アフリカのサバンナ","二本足で歩く人類が石を割って道具を作り始める。まだ火も言葉も確かではない。","pre"]];
  S.unshift(...PRE);window.KSTAGES=S;
  const YEAR=[-13.8e9,-13e9,-4.54e9,-3.8e9,-2e8,-3e6,-10000,-3000,1,1500,1800,1900,1950,2000,2026,2100,2250,2700,4000,50000,1000000,1e9];
  const N=S.length,NOWI=S.findIndex(s=>s[8]==="now");
  const $=id=>document.getElementById(id);
  const track=$("track"), fill=$("fill"), knob=$("knob"), card=$("kcard"), list=$("edList");
  // 時代の止まる場所は等間隔に並べる（どの時代も同じ幅で選べるように）。K値は表示に使う
  const pos=i=>i/(N-1)*100;
  const KIND={pre:"宇宙・地球史",past:"人類の歴史",now:"現在",future:"未来（想定）"};
  const typeOf=s=>s[8]==="pre"?"文明以前":s[0]>=4?"Type IV":s[0]>=3?"Type III":s[0]>=2?"Type II":s[0]>=1?"Type I":"Type 0";
  const typeShort=s=>s[8]==="pre"?"文明以前":typeOf(s).replace("Type ","T");
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  // ---- つまみの通り道：区間（宇宙・地球史／人類の歴史／現在／未来）と、止まる点 ----
  const segs=Object.keys(KIND).map(kind=>{const is=S.map((s,i)=>s[8]===kind?i:-1).filter(i=>i>=0);return [kind,is[0],is[is.length-1]];});
  track.insertAdjacentHTML("beforeend",
    segs.map(([kind,a,b])=>`<div class="kseg k-${kind}" style="left:calc(${pos(a)}% - 7px);width:calc(${pos(b)-pos(a)}% + 14px)"></div><div class="kseglab k-${kind}" style="left:${pos((a+b)/2)}%">${KIND[kind]}</div>`).join("")+
    S.map((s,i)=>{const ty=s[8]!=="pre"&&s[0]>=1&&Number.isInteger(s[0]);return `<span class="kstop k-${s[8]}${ty?" kty":""}" style="left:${pos(i)}%" data-i="${i}" title="${esc(s[1]+"　"+s[2])}"></span>${ty?`<span class="ktylab" style="left:${pos(i)}%">${typeOf(s).replace("Type ","")}</span>`:""}`;}).join("")+
    `<div class="ktip" id="ktip" hidden></div>`);
  const tip=$("ktip");
  // ---- 時代の一覧（PCは読み出しを押すと開く／スマホはシートの中） ----
  list.innerHTML=Object.keys(KIND).map(kind=>`<div class="edg"><div class="edgh k-${kind}">${KIND[kind]}</div>${S.map((s,i)=>s[8]!==kind?"":`<button type="button" class="edi k-${kind}" role="option" data-i="${i}" aria-selected="false"><i></i><span class="w">${esc(s[1])}</span><b>${esc(s[2])}</b><span class="t">${typeOf(s)}</span></button>`).join("")}</div>`).join("");
  const sup=n=>String(n).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹⁻"["0123456789-".indexOf(c)]).join("");
  const fmtW=w=>{const e=Math.floor(Math.log10(w)),m=w/10**e;return `${m.toFixed(1).replace(/\.0$/,"")}×10${sup(e)} W`;};
  const ratio=w=>{const r=w/1.9e13;if(r>=1e4){const e=Math.floor(Math.log10(r)+1e-9);return `現在の約${+(r/10**e).toPrecision(1)}×10${sup(e)}倍`;}return r>=1?`現在の約${(+r.toPrecision(2)).toLocaleString()}倍`:r>.5?`現在の約${Math.round(r*10)}割`:`現在の約${(+(1/r).toPrecision(2)).toLocaleString()}分の1`;};
  let K=.73, idx=NOWI, lastIdx=-1;
  // 読み出し（PCの時代バー・スマホの上バーのボタン）を書き換える
  function readout(i,preview){const s=S[i];
    const dot=`k-${s[8]}`;
    document.querySelectorAll("[data-era-when]").forEach(el=>el.textContent=s[1]);
    document.querySelectorAll("[data-era-name]").forEach(el=>el.textContent=s[2]);
    document.querySelectorAll("[data-era-type]").forEach(el=>{el.textContent=el.dataset.eraType==="short"?typeShort(s):typeOf(s);});
    document.querySelectorAll("[data-era-dot]").forEach(el=>el.className="edot "+dot);
    const note=$("edNote");if(note&&!preview)note.textContent=s[8]==="now"?"いまは「現在の地球（2026年）」を表示中。数字は、わかっている中でいちばん新しい年のものです。スライダーを動かすと、すべてのページがその時代の姿に変わります。":s[8]==="future"?"2026年より先は、予測・目標と想像（もしもの世界）です。":s[8]==="pre"?"人類が登場する前の宇宙・地球です。":"その時代までに起きたこと・知られていたことだけを表示します。";
    track.classList.toggle("previewing",!!preview);
  }
  function place(p){fill.style.width=p+"%";knob.style.left=p+"%";}
  function set(i,o){i=Math.max(0,Math.min(N-1,Math.round(i)));idx=i;K=S[i][0];place(pos(i));readout(i);
    track.setAttribute("aria-valuenow",i);track.setAttribute("aria-valuetext",`${S[i][1]}　${S[i][2]}（${typeOf(S[i])}）`);
    track.querySelectorAll(".kstop").forEach((b,j)=>b.classList.toggle("on",j===i));
    list.querySelectorAll(".edi").forEach(b=>{const on=+b.dataset.i===i;b.classList.toggle("on",on);b.setAttribute("aria-selected",on);});
    updateMap();window.dispatchEvent(new CustomEvent("k-stage",{detail:idx}));
    if(idx!==lastIdx){lastIdx=idx;window.KYEAR=YEAR[idx];window.KERA={i:idx,name:S[idx][2],when:S[idx][1],kind:S[idx][8],now:idx===NOWI,k:S[idx][0],type:typeOf(S[idx])};window.dispatchEvent(new CustomEvent("k-year",{detail:YEAR[idx]}));}
    const s=S[idx], fut=s[8]==="future", pre=s[8]==="pre";
    const ty=typeOf(s);
    card.innerHTML=`<p class="jr-when">${s[1]}${fut?'<span class="kif">想定の世界</span>':""}</p>
      <h2>${s[8]==="now"?"人類はいま、Type 0.73":pre?s[2]:Number.isInteger(s[0])?`${ty}　${s[2]}`:`K ${s[0]}　${s[2]}`}</h2>
      <p class="jr-lead">${s[8]==="now"?"惑星に届くエネルギーを使いきるType Iまで、あと約500倍。地球の夜を照らす灯りから、銀河をまるごと使う文明まで、ズームで旅します。":s[7]}</p>
      <dl class="jr-st"><div><dt>文明全体の消費電力</dt><dd>${pre?"文明はまだない":fmtW(s[3])}${s[8]==="past"?`<small>${ratio(s[3])}</small>`:""}</dd></div><div><dt>${fut?"現在と比べて":"人口"}</dt><dd>${fut?ratio(s[3]).replace("現在の",""):s[4]==="—"?"人類はまだいない":s[4]}</dd></div><div><dt>主な動力</dt><dd>${s[5]}</dd></div><div><dt>活動範囲</dt><dd>${s[6]}</dd></div></dl>`;
    if(o&&o.from)window.dispatchEvent(new CustomEvent("k-picked",{detail:{i:idx,from:o.from}}));
  }
  // 12分野の絵（plate_field.js）は、近くまで来てから作る
  let mapNear=false;function mapPics(){if(!mapNear||!window.FIELDPIC)return;document.querySelectorAll("#mm .mnode").forEach((n,i)=>{const id=window.FIELDPIC(idx,i),m=n.querySelector(".mp");if(!n.hidden&&id&&m.dataset.p!==id){m.dataset.p=id;m.src=PLATE.img(id,"0 35 400 250");}});}
  {const mo=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){mapNear=true;mo.disconnect();mapPics();}},{rootMargin:"700px"});mo.observe($("mm"));}
  function updateMap(){const s=S[idx],data=ERA_FIELDS[idx];const nodes=document.querySelectorAll("#mm .mnode");
    nodes.forEach((n,i)=>{const [v,l]=data?data[i]:[FIELDS[i].v,FIELDS[i].l];n.querySelector(".v").textContent=v;n.querySelector(".l").textContent=l;
      // その時代にまだない分野・何もわからない分野は出さない
      n.hidden=!!data&&(v==="—"||l==="未知"&&/^(未知|想像の外)$/.test(v));});mapPics();
    const all=![...nodes].some(n=>n.hidden);document.getElementById("mmtitle").textContent=all?"この時代の12分野":"この時代のようす";
    document.getElementById("mmnote").textContent=s[8]==="now"?"押すと、その分野が枝分かれしてきた歴史（系統樹）へ移ります。":s[8]==="pre"?`${s[1]}。人類の文明はまだありません。`:s[8]==="past"?`${s[1]}の大まかな姿。時代を「現在」に戻すと、いまの地球に戻ります。`:`${s[1]}の姿。ここから先は推測と想像です。`;}
  // ---- 操作：ドラッグ（離したところで決定）・クリック・キーボード ----
  const fromX=x=>{const r=track.getBoundingClientRect();return Math.max(0,Math.min(N-1,(x-r.left)/r.width*(N-1)));};
  let drag=null;
  function showTip(i){const s=S[i];tip.hidden=false;tip.innerHTML=`<b>${esc(s[1])}</b>${esc(s[2])}`;tip.style.left=pos(i)+"%";}
  track.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();track.setPointerCapture(e.pointerId);drag={id:e.pointerId,f:fromX(e.clientX)};place(pos(drag.f));readout(Math.round(drag.f),true);showTip(Math.round(drag.f));track.focus({preventScroll:true});});
  track.addEventListener("pointermove",e=>{const f=fromX(e.clientX);if(drag&&e.pointerId===drag.id){drag.f=f;place(pos(f));readout(Math.round(f),true);showTip(Math.round(f));return;}if(e.pointerType==="mouse")showTip(Math.round(f));});
  const end=e=>{if(!drag||e.pointerId!==drag.id)return;const i=Math.round(drag.f);drag=null;tip.hidden=true;set(i,{from:"track"});};
  track.addEventListener("pointerup",end);track.addEventListener("pointercancel",e=>{if(drag&&e.pointerId===drag.id){drag=null;tip.hidden=true;set(idx);}});
  track.addEventListener("pointerleave",e=>{if(!drag)tip.hidden=true;});
  track.addEventListener("keydown",e=>{const m={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-3,PageUp:3}[e.key];
    if(m!==undefined){e.preventDefault();set(idx+m,{from:"key"});}else if(e.key==="Home"){e.preventDefault();set(0,{from:"key"});}else if(e.key==="End"){e.preventDefault();set(N-1,{from:"key"});}});
  list.addEventListener("click",e=>{const b=e.target.closest(".edi");if(b)set(+b.dataset.i,{from:"list"});});
  $("kprev").onclick=()=>set(idx-1,{from:"btn"});
  $("knext").onclick=()=>set(idx+1,{from:"btn"});
  $("know").onclick=()=>set(NOWI,{from:"btn"});
  track.setAttribute("aria-valuemin",0);track.setAttribute("aria-valuemax",N-1);
  // 目盛りの文字が重なるときは、重なった方を隠す（狭い画面で「III」「IV」がくっつかないように）
  function declutter(){[".kseglab",".ktylab"].forEach(sel=>{let last=-1e9;track.querySelectorAll(sel).forEach(el=>{el.classList.remove("off");const r=el.getBoundingClientRect();if(!r.width)return;if(r.left<last+4)el.classList.add("off");else last=r.right;});});}
  new ResizeObserver(declutter).observe(track);
  window.KSET=(i,o)=>set(i,o||{from:"api"});
  window.KSETK=(k)=>{let best=0;S.forEach((s,i)=>{if(Math.abs(s[0]-k)<Math.abs(S[best][0]-k))best=i;});set(best,{from:"api"});};
  window.KSTEP=d=>set(idx+d,{from:"api"});
  set(NOWI);
})();
