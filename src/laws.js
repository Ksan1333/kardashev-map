/* ---------- 宇宙の法則（4つの力・素粒子・周期表・分子・公式・物理定数・未解決問題） ----------
   絵は図案（plate_sci*.js）。タブは、はじめて開いたときに描く。 */
(function(){
  const $=id=>document.getElementById(id),view=$("v-laws");if(!view)return;
  const pic=(id,name,lab=13.5)=>`<div class="lfig">${PLATE.pic(id,{lab,name})}</div>`;
  const sub=s=>s.length>1&&s[0]==="ν"?`ν<sub>${s.slice(1)}</sub>`:s;
  const done={};
  const DRAW={
    forces(){
      $("lforces").innerHTML=FORCES.map(([n,st,ex,rg,car,d,c,role,eg],i)=>`<article class="lforce" style="--fc:${c}">${pic("fo|"+i,n)}<h3>${n}<small>${role}</small></h3><dl><dt>強さ</dt><dd>${st}</dd><dt>届く範囲</dt><dd>${rg}</dd><dt>伝える粒子</dt><dd>${car}</dd><dt>身近な例</dt><dd>${eg}</dd></dl><p>${d}</p></article>`).join("");
      // 強さくらべ：1目もり＝10分の1
      const X=e=>2+(-e)/38*95;$("lfscale").innerHTML=`<h3>強さくらべ <small>1目もり右へ行くごとに、力は10分の1になる</small></h3><div class="fsax">${Array.from({length:39},(_,i)=>`<i style="left:${X(-i).toFixed(2)}%"${i%10?"":' class="m"'}></i>`).join("")}${FORCES.map(([n,,e,,,,c],i)=>`<b class="fs${i}" style="left:${X(e).toFixed(2)}%;--fc:${c}"><span>${n}</span></b>`).join("")}${[0,10,20,30].map(k=>`<em style="left:${X(-k).toFixed(2)}%">${k?`10<sup>−${k}</sup>`:"1"}</em>`).join("")}</div><p>重力はけたはずれに弱い。それでも星や銀河を動かすのは、プラスとマイナスで打ち消し合うことがなく、物が集まるほど強くなるから。小さな磁石がクリップを持ち上げるとき、地球まるごとの重力に勝っている。</p>`;},
    parts(){
      // 標準模型の表。広い画面では 世代×種類 の並び、せまい画面では種類ごと
      const POS={u:[1,1],c:[2,1],t:[3,1],d:[1,2],s:[2,2],b:[3,2],e:[1,3],"μ":[2,3],"τ":[3,3],"νe":[1,4],"νμ":[2,4],"ντ":[3,4],g:[4,1],"γ":[4,2],Z:[4,3],W:[4,4],H:[5,1],G:[5,2]};
      const cell=p=>{const [s,n,c,q,m,,,rel,at]=p,[x,y]=POS[s];return`<button class="lpart k-${c}" style="--x:${x};--y:${y}" data-p="${s}"><span class="lfig">${PLATE.pic("pt|"+s,{name:n})}</span><span class="lps">${sub(s)}</span><span class="lpn">${n}</span><span class="lpm">${rel}<i>電荷 ${q}</i></span><span class="lpa">${at}</span></button>`;};
      const by=k=>PARTICLES.filter(p=>k.includes(p[2])).map(cell).join("");
      $("lparts").innerHTML=`<div class="smgrid"><h4 class="g1">第1世代<small>ふだんの物はこれだけでできている</small></h4><h4 class="g2">第2世代</h4><h4 class="g3">第3世代</h4><h4 class="g4">力を伝える粒子</h4><h4 class="g5">重さのもと</h4>
        <h4 class="gq">クオーク<small>陽子や中性子の材料</small></h4>${by(["quark"])}<h4 class="gl">レプトン<small>電子とニュートリノの仲間</small></h4>${by(["lepton"])}<h4 class="gb">力を伝える粒子</h4>${by(["boson"])}<h4 class="gh">重さのもとと、まだ見つかっていない粒子</h4>${by(["higgs","hypo"])}
        <div class="smnote"><b>17</b>種類で全部<p>いま見つかっている素粒子は、物質を作る12種類、力を伝える4種類、ヒッグス粒子の合わせて17種類。重さは電子とくらべた値。</p></div></div>`;},
    pt(){
      $("ptlegend").innerHTML=Object.values(ECAT).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join("");
      $("ptable").innerHTML=ELEMENTS.map(e=>`<button class="pt" style="grid-row:${e.frow?e.frow+8:e.per};grid-column:${e.grp};--ec:${ECAT[e.cat][1]}" data-z="${e.Z}" title="${e.ja}"><span class="ptz">${e.Z}</span><b>${e.sym}</b><span class="ptn">${e.ja}</span></button>`).join("")+`<div class="ptgap" style="grid-row:6;grid-column:3">57-71</div><div class="ptgap" style="grid-row:7;grid-column:3">89-103</div>`;
      $("ptcount").textContent="118個（2016年に7周期目まですべて命名）。元素を押すと、電子の並び方と使い道が出ます。";},
    mols(){$("lmols").innerHTML=MOLS.map(([id,n,f,d])=>`<button class="lmol" data-m="${id}">${pic("mol|"+id,n).replace(/^<div/,"<span").replace(/<\/div>$/,"</span>")}<b>${n}<span>${f}</span></b><small>${d}</small></button>`).join("");},
    formulas(){$("lformulas").innerHTML=FORMULAS.map(([n,f,who,d,key],i)=>`<article class="lformula">${pic("fm|"+i,n)}<div class="lfm${i===3?" four":""}">${f}</div><h3>${n}<small>${who}</small></h3><p>${d}</p><dl class="lkey">${key.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></article>`).join("");},
    consts(){$("lconsts").innerHTML=`<table class="ltable lctab"><tbody>${CONSTS.map(([n,s,v,m])=>`<tr><th><b>${n}</b><i>${s}</i></th><td class="num">${v}</td><td>${m}</td></tr>`).join("")}</tbody></table>`;},
    unsolved(){let last="";$("lunsolved").innerHTML=UNSOLVED.map(([c,t,d,st],i)=>{const h=c!==last?`<h4 class="lunh">${c}</h4>`:"";last=c;return`${h}<article class="lun">${pic("un|"+i,t)}<h3>${t}</h3><p>${d}</p><p class="lunst"><b>いまの状況</b>${st}</p></article>`;}).join("");}
  };
  const tabs=$("ltabs");
  function tab(t){if(!DRAW[t])t="forces";tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));
    view.querySelectorAll(".ltab").forEach(d=>{d.hidden=d.dataset.t!==t;if(d.dataset.t===t&&!done[t]){done[t]=1;DRAW[t]();PLATE.play(d);}});}
  tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(b)tab(b.dataset.t);});window.LAWS_TAB=tab;
  // 詳細
  const pan=$("lpanel");
  function show(html){pan.innerHTML=`<button class="gclose" data-close="1" aria-label="閉じる">×</button>`+html;pan.hidden=false;PLATE.play(pan);}
  const pill=(n,c)=>`<div class="meta"><span class="pill" style="color:${INK(c)};border-color:${INK(c)}">${n}</span></div>`,go=(k,v,t)=>`<div class="whnav"><button class="chip" data-go="${k}:${v}">${t}</button></div>`;
  view.addEventListener("click",e=>{
    const t=e.target.closest("[data-z],[data-p],[data-m],[data-close],[data-go]");if(!t)return;const D=t.dataset;
    if(D.close){pan.hidden=true;return;}
    if(D.go){const k=D.go.slice(0,D.go.indexOf(":")),v=D.go.slice(k.length+1);location.hash="micro";setTimeout(()=>window.MICRO&&MICRO.open(k,v),120);return;}
    if(D.z){const el=ELEMENTS[+D.z-1],n=SCI.nOf(el.Z);show(`${pill(...ECAT[el.cat])}${pic("at|"+el.Z,el.ja,12)}<h3>${el.Z}　${el.ja}（${el.sym}）</h3><p>${ENOTE[el.Z]}</p>
        <dl class="kdl"><dt>陽子・電子</dt><dd>${el.Z}個ずつ（電子は内側から ${SCI.shells(el.Z).join("・")}）</dd><dt>中性子</dt><dd>約${n}個（代表的な同位体）</dd><dt>原子量</dt><dd>${el.m}</dd><dt>周期・族</dt><dd>第${el.per}周期・${el.frow?"f-ブロック":el.grp+"族"}</dd><dt>発見</dt><dd>${el.y<0?"古代から知られる":el.y+"年"}</dd></dl>${go("nucleus",el.Z,"原子核を見る")}`);}
    if(D.p){const p=PARTICLES.find(x=>x[0]===D.p);show(`${pill(...PCAT[p[2]])}${pic("pt|"+p[0],p[1],12)}<h3>${p[1]}（${sub(p[0])}）</h3><p>${p[6]}</p><dl class="kdl"><dt>質量</dt><dd>${p[4]}${p[4]==="0"?"":`（${p[7]}）`}</dd><dt>電荷</dt><dd>${p[3]}</dd><dt>発見</dt><dd>${p[5]?p[5]+"年":"未発見"}</dd><dt>会える場所</dt><dd>${p[8]}</dd></dl>${p[2]==="quark"&&"ud".includes(p[0])?go("quark",p[0]==="u"?"p":"n","陽子と中性子の中を見る"):go("particle",p[0],"ミクロの世界で見る")}`);}
    if(D.m){const m=MOLS.find(x=>x[0]===D.m);show(`${pic("mol|"+m[0],m[1],12)}<h3>${m[1]}　<span class="num">${m[2]}</span></h3><p>${m[3]}</p>${go("mol",m[0],"ミクロの世界で見る")}`);}
  });
  const start=()=>{if(location.hash==="#laws"&&!Object.keys(done).length)tab("forces");};window.addEventListener("hashchange",start);tabs.querySelector("button").setAttribute("aria-selected",true);start();
})();
