/* ---------- ③ 世界地図（ズーム・国選択） ---------- */
(()=>{
  const svg=document.getElementById("world"), wrap=document.getElementById("mapbox"), side=document.getElementById("info"), loc=document.getElementById("locinfo"), tl=document.getElementById("daytl"), tlbox=document.getElementById("daybox");
  const W=MAP.W,H=MAP.H;
  const CL=COUNTRIES.list, byId={}, byC3={}; CL.forEach(c=>{if(c.id)byId[c.id]=c;byC3[c.c3]=c;});
  // 気候帯の直し（元のデータで実際と合わないもの）
  for(const[b,l]of Object.entries({temperate:"BEL DEU DNK GBR IRL NLD IMN FRO FLK",boreal:"FIN",arctic:"ATF HMD SGS BVT",tropical:"IND BGD MMR MDG CUB",island:"BHS MUS REU NCL NFK PCN BMU"}))l.split(" ").forEach(k=>{if(byC3[k])byC3[k].biome=b;});
  const RCOL={"アジア":"#f2c14e","ヨーロッパ":"#8fbfe0","アフリカ":"#e89a6b","南北アメリカ":"#9ccf8a","オセアニア":"#d59ac4","南極":"#d5dbe1"};
  const TODN={m:"朝",n:"昼",e:"夕",x:"夜"}, WXN={clear:"晴れ",rain:"雨",snow:"雪"};
  const BIOME={tropical:"熱帯",desert:"乾燥帯（砂漠）",temperate:"温帯",boreal:"冷帯（亜寒帯）",arctic:"寒帯（極地）",mountain:"高山",island:"島しょ（熱帯の島）"};
  const BIOME_DAY={
    tropical:[["06:00","m","日の出とともに市場が開く。果物と魚が並ぶ"],["12:00","n","強い日差し。昼過ぎにはスコールが来ることが多い"],["17:00","e","涼しくなった通りに屋台が出る"],["21:00","x","高床の家や集合住宅で、虫の声を聞きながら眠る"]],
    desert:[["05:00","m","暑くなる前に一日が始まる"],["13:00","n","日中は40℃近く。人通りが消える"],["18:00","e","日が傾くと街に人が戻ってくる"],["22:00","x","夜は涼しく、遅い夕食と散歩"]],
    temperate:[["07:30","m","電車やバスで通勤・通学"],["12:30","n","オフィス街のランチ"],["18:00","e","帰宅ラッシュ。夕食の買い物"],["21:00","x","家で動画を見たりして過ごす"]],
    boreal:[["08:00","m","冬は朝でも暗い。暖房の効いた家から出勤"],["12:00","n","短い昼の光の中で外仕事"],["16:00","e","冬は午後早くに日が暮れる"],["20:00","x","サウナやストーブで体を温める"]],
    arctic:[["09:00","m","冬は一日中暗い極夜。夏は太陽が沈まない"],["12:00","n","雪上車や犬ぞりで移動"],["17:00","e","漁や狩りの獲物を分け合う"],["22:00","x","空にオーロラ"]],
    mountain:[["06:00","m","冷たい空気。家畜を放牧に出す"],["11:00","n","段々畑で農作業。日差しが強い"],["17:00","e","山の影が谷を覆い、急に冷える"],["20:00","x","家族で温かいスープの夕食"]],
    island:[["06:00","m","漁船が港に戻る"],["10:00","m","観光客がビーチへ"],["15:00","n","スコールのあと、また青空"],["19:00","e","海に沈む夕日を眺める"]],
  };
  // 状態
  let vb={x:0,y:0,w:W,h:H}, layers={country:true,landmark:true,tourism:false}, selC=null, selP=null, cats=new Set(Object.keys(CAT)), hover=null;
  // 3Dの風景の状態
  const sceneEl=document.getElementById("scene"),wait3=document.createElement("div");wait3.className="landwait";wait3.hidden=true;sceneEl.appendChild(wait3);
  let L3=null,asked=false,want=null,busy=false,inView=false,tod="n",wx="clear",nm=true;const on3=()=>inView&&location.hash==="#world-map",say=t=>{wait3.textContent=t;wait3.hidden=!t;};
  // 描画（静的）
  // 国の形は大きいので、世界地図を開いたときに data/shapes.js から読む。それまでと、国境を消したときは、陸の形（MAP.land）を見せる
  let SH=null,shOn=false;
  function needShapes(){if(SH||shOn)return;shOn=true;const e=document.createElement("script");e.src="data/shapes.js?v=__SHAPEVER__";
    e.onload=()=>{SH=window.KSHAPES;$("g-countries").innerHTML=CL.filter(c=>c.has).map(c=>`<path class="ctry" data-c="${c.c3}" d="${SH[c.id]}" fill="${RCOL[c.reg]||"#d5dbe1"}"/>`).join("");renderFog();decorate();};e.onerror=()=>{shOn=false;};document.head.appendChild(e);}
  svg.innerHTML=`<defs><filter id="fogblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2"/></filter></defs><path class="sphere" d="${MAP.sphere}"/><path class="grat" d="${MAP.grat}"/><path class="wland" d="${MAP.land}"/><g id="g-countries"></g><g id="g-fog" filter="url(#fogblur)" pointer-events="none"></g><g id="g-small"></g><g id="g-labels"></g><g id="g-bubbles"></g><g id="g-pins"></g><g id="g-btext" pointer-events="none"></g>`;
  const $=id=>svg.querySelector("#"+id);
  function k(){return W/vb.w;}
  // 画面の1pxが、地図の何単位か。点と文字は、拡大しても画面の広さが変わっても同じ大きさに見えるようにする
  const px=()=>vb.w/(svg.clientWidth||W);
  function setVB(){svg.setAttribute("viewBox",`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);decorate();document.getElementById("mapzoom").textContent=`×${k().toFixed(1)}`;}
  function clampVB(){vb.w=Math.min(W,Math.max(W/40,vb.w));vb.h=vb.w*H/W;vb.x=Math.min(W-vb.w*.3,Math.max(-vb.w*.7,vb.x));vb.y=Math.min(H-vb.h*.3,Math.max(-vb.h*.7,vb.y));}
  // ズーム・パン
  let outAcc=0;
  let inAcc=0;
  function zoomAt(px,py,f){if(f>1&&vb.w<=W/40+.5){inAcc+=f-1;if(inAcc>.8&&window.toMicro){inAcc=0;window.toMicro();}return;}inAcc=0;if(f<1&&vb.w>=W-1){outAcc+=1-f;if(outAcc>.7&&window.toSpace){outAcc=0;window.toSpace();}return;}outAcc=0;const r=svg.getBoundingClientRect();const mx=vb.x+(px-r.left)/r.width*vb.w,my=vb.y+(py-r.top)/r.height*vb.h;
    vb.w/=f;vb.h=vb.w*H/W;clampVB();vb.x=mx-(px-r.left)/r.width*vb.w;vb.y=my-(py-r.top)/r.height*vb.h;clampVB();setVB();}
  wrap.addEventListener("wheel",e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)));},{passive:false});
  const ptr=new Map();let drag=null,moved=0,pinch=null;
  wrap.addEventListener("pointerdown",e=>{if(e.target.closest(".mapctl"))return;e.preventDefault();wrap.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptr.size===1){drag={x:e.clientX,y:e.clientY,vx:vb.x,vy:vb.y};moved=0;}else if(ptr.size===2){const [a,b]=[...ptr.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);drag=null;}});
  wrap.addEventListener("pointermove",e=>{
    if(!ptr.has(e.pointerId)){const t=e.target.closest(".ctry");if(t!==hover){hover?.classList.remove("hov");hover=t;t?.classList.add("hov");showTip(t,e);}else if(t)showTip(t,e);return;}
    ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt((a.x+b.x)/2,(a.y+b.y)/2,d/pinch);pinch=d;moved=99;return;}
    if(drag){const r=svg.getBoundingClientRect();const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));
      vb.x=drag.vx-dx/r.width*vb.w;vb.y=drag.vy-dy/r.height*vb.h;clampVB();setVB();wrap.classList.add("dragging");}});
  const up=e=>{if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);if(ptr.size<2)pinch=null;wrap.classList.remove("dragging");
    if(drag&&moved<5&&e.type==="pointerup"){const el=document.elementFromPoint(e.clientX,e.clientY);
      const pin=el?.closest(".pin"), sm=el?.closest(".sm"), ct=el?.closest(".ctry");
      if(pin)pickPlace(pin.dataset.id); else if(sm)pickCountry(sm.dataset.c,false); else if(ct)pickCountry(ct.dataset.c,false);}
    drag=null;};
  wrap.addEventListener("pointerup",up);wrap.addEventListener("pointercancel",up);
  wrap.addEventListener("dblclick",e=>{if(e.target.closest(".mapctl"))return;zoomAt(e.clientX,e.clientY,2);});
  wrap.addEventListener("pointerleave",()=>{tip.hidden=true;hover?.classList.remove("hov");hover=null;});
  const tip=document.getElementById("maptip");
  function showTip(t,e){if(!t){tip.hidden=true;return;}const c=byC3[t.dataset.c];const r=wrap.getBoundingClientRect();tip.hidden=false;tip.textContent=`${c.flag} ${c.ja}`;tip.style.left=(e.clientX-r.left+12)+"px";tip.style.top=(e.clientY-r.top+12)+"px";}
  document.getElementById("mz-in").onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,1.6);};
  document.getElementById("mz-out").onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,1/1.6);};
  document.getElementById("mz-fit").onclick=()=>{vb={x:0,y:0,w:W,h:H};setVB();};
  document.getElementById("mz-space").onclick=()=>window.toSpace&&window.toSpace();document.getElementById("mz-micro").onclick=()=>window.toMicro&&window.toMicro();
  function flyTo(x,y,w){const s={...vb},e={x:x-w/2,y:y-w*H/W/2,w,h:w*H/W},t0=performance.now();
    const step=now=>{const t=Math.min(1,(now-t0)/450),q=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;vb={x:s.x+(e.x-s.x)*q,y:s.y+(e.y-s.y)*q,w:s.w+(e.w-s.w)*q,h:s.h+(e.h-s.h)*q};clampVB();setVB();if(t<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
  // ズームに応じた装飾（ピン・ラベル・小国の点）
  const mc=document.createElement("canvas").getContext("2d"),tw={};
  const tWidth=(t,f)=>tw[t]||(mc.font=`700 ${f}px "Noto Sans JP",sans-serif`,tw[t]=mc.measureText(t).width);
  const shownPins=()=>MAP.pins.filter(p=>cats.has(p.cat)&&(cats.size===1&&p.cat==="future"||(window.PIN_YEAR?window.PIN_YEAR(p.id):-1e12)<=(typeof window.KYEAR==="number"?window.KYEAR:1e12)));
  function decorate(){
    const z=k(),u=px(),m=Math.min(1,Math.max(.72,(svg.clientWidth||W)/620)),x1=vb.x+vb.w,y1=vb.y+vb.h,pins=layers.landmark?shownPins():[];
    $("g-countries").style.display=layers.country?"":"none";
    // 小さな国・形のない国は点で
    $("g-small").innerHTML=layers.country?CL.filter(c=>(!c.has||c.area<1500)&&c.ind!==false).map(c=>`<circle class="sm${selC===c.c3?" sel":""}" data-c="${c.c3}" cx="${c.x}" cy="${c.y}" r="${(z>3?3.6:2)*m*u}"/>`).join(""):"";
    // 文字は、置ける所だけに、大事なものから置く（重なったら後のものを出さない）
    const used=[],put=(x,y,w,h)=>{const b=[x,y,x+w,y+h];if(used.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]))return false;used.push(b);return true;};
    const pl=[];pins.slice().sort((a,b)=>(b.id===selP)-(a.id===selP)).forEach(p=>{const on=p.id===selP;if(!on&&z<2.4||p.x<vb.x||p.x>x1||p.y<vb.y||p.y>y1)return;const f=(on?13:12)*u,w=tWidth(p.name,12)*f/12;let x=p.x+9*u*m,y=p.y-7*u;if(x+w>x1-4*u)x=p.x-9*u*m-w;if(put(x-3*u,y-f,w+6*u,f*1.3))pl.push(`<text x="${x}" y="${y}" font-size="${f}" stroke-width="${3.4*u}"${on?' class="on"':""}>${p.name}</text>`);});
    const cl=[];if(layers.country)CL.filter(c=>c.x>vb.x&&c.x<x1&&c.y>vb.y&&c.y<y1).sort((a,b)=>(b.c3===selC)-(a.c3===selC)||b.area-a.area).forEach(c=>{const f=(c.c3===selC?14:12)*u,w=tWidth(c.ja,12)*f/12;if(c.c3!==selC&&!(Math.sqrt(Math.max(0,c.area||0))/40>=w*(z>4?.55:.78)))return;if(put(c.x-w/2-2*u,c.y-f,w+4*u,f*1.35))cl.push(`<text x="${c.x}" y="${c.y}" font-size="${f}" stroke-width="${3*u}" class="clab">${c.ja}</text>`);});
    $("g-labels").innerHTML=cl.join("");
    // ランドマーク
    $("g-pins").innerHTML=pins.map(p=>{const c=CAT[p.cat][1],on=p.id===selP,q=u*m*(on?1.35:1);
      return `<g class="pin${on?" sel":""}" data-id="${p.id}"><title>${p.name}</title><circle class="o" cx="${p.x}" cy="${p.y}" r="${8*q}" fill="${c}"/><circle class="i" cx="${p.x}" cy="${p.y}" r="${4.4*q}" fill="${c}" stroke="#fff" stroke-width="${1.5*q}"/></g>`;}).join("")+`<g class="pin" pointer-events="none">${pl.join("")}</g>`;
    // 観光
    const mx=Math.max(...MAP.regions.map(r=>r.m));$("g-bubbles").innerHTML=layers.tourism?MAP.regions.map(r=>`<g class="bubble"><circle cx="${r.x}" cy="${r.y}" r="${14+Math.sqrt(r.m/mx)*62}"/></g>`).join(""):"";
    $("g-btext").innerHTML=layers.tourism?MAP.regions.map(r=>`<g class="bubble"><text x="${r.x}" y="${r.y-3*u}" font-size="${13*u}" stroke-width="${3.8*u}">${r.name}</text><text class="n" x="${r.x}" y="${r.y+13*u}" font-size="${14*u}" stroke-width="${3.8*u}">${r.m>=100?(r.m/100).toFixed(1)+"億人":r.m*100+"万人"}</text></g>`).join(""):"";
    svg.querySelectorAll(".ctry").forEach(p=>p.classList.toggle("sel",p.dataset.c===selC));
  }
  {let w0=0;new ResizeObserver(()=>{const w=svg.clientWidth;if(w&&Math.abs(w-w0)>2){w0=w;decorate();}}).observe(svg);}
  // コントロール
  const layerBox=document.getElementById("maplayers"), chipBox=document.getElementById("mapchips");
  function renderCtl(){
    layerBox.innerHTML=[["country","国境・国"],["landmark","ランドマーク"],["tourism","観光の流れ（2025年）"]].map(([k2,t])=>`<button class="chip" aria-pressed="${layers[k2]}" data-l="${k2}">${t}</button>`).join("");
    (chipBox.closest(".ui-filter")||chipBox).style.display=layers.landmark?"":"none";
    const ALL=cats.size===Object.keys(CAT).length;chipBox.innerHTML=`<button class="chip" data-c="__all" aria-pressed="${ALL}">すべて</button>`+Object.entries(CAT).map(([k2,[t,c]])=>`<button class="chip" aria-pressed="${!ALL&&cats.has(k2)}" data-c="${k2}"><span class="dot" style="background:${c}"></span>${t}</button>`).join("");
  }
  layerBox.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;layers[b.dataset.l]=!layers[b.dataset.l];renderCtl();decorate();});
  chipBox.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const c=b.dataset.c,all=Object.keys(CAT);if(c==="__all")cats=new Set(all);else if(cats.size===all.length)cats=new Set([c]);else{cats.has(c)?cats.delete(c):cats.add(c);if(!cats.size)cats=new Set(all);}renderCtl();decorate();});
  // 国の検索リスト
  const q=document.getElementById("csearch"), clist=document.getElementById("clist"), ccount=document.getElementById("ccount");
  const regs=["アジア","ヨーロッパ","アフリカ","南北アメリカ","オセアニア","南極"];
  function renderList(){const s=q.value.trim().toLowerCase();
    const items=CL.filter(c=>!s||c.ja.toLowerCase().includes(s)||c.en.toLowerCase().includes(s)||c.cap.includes(s)||c.capEn.toLowerCase().includes(s)).sort((a,b)=>a.ja.localeCompare(b.ja,"ja"));
    clist.innerHTML=(s?items:null)?items.map(li).join(""):regs.map(r=>{const it=items.filter(c=>c.reg===r);return it.length?`<li class="cgrp">${r}（${it.length}）</li>`+it.map(li).join(""):"";}).join("");
    ccount.textContent=`${CL.length}の国・地域`;}
  const li=c=>`<li><button data-c="${c.c3}" class="${c.c3===selC?"sel":""}">${c.flag} ${c.ja}${c.ind===false?'<small>（地域）</small>':""}</button></li>`;
  q.addEventListener("input",renderList);
  clist.addEventListener("click",e=>{const b=e.target.closest("button[data-c]");if(b)pickCountry(b.dataset.c,true);});
  // 選択
  const fmtN=n=>n>=1e8?(n/1e8).toFixed(n>=1e9?1:2).replace(/\.0+$/,"")+"億":n>=1e4?Math.round(n/1e4).toLocaleString()+"万":n.toLocaleString();
  const fmtG=b=>b>=1000?(b/1000).toFixed(2)+"兆ドル":b>=1?Math.round(b*10).toLocaleString()+"億ドル":(b*1000).toFixed(0)+"百万ドル";
  function pickCountry(c3,fly){
    const c=byC3[c3];if(!c)return; selC=c3; selP=null; picked=false; needShapes(); drawNone();
    if(fly){const p=svg.querySelector(`.ctry[data-c="${c3}"]`);let x=c.x,y=c.y,w=Math.sqrt(c.area||4e3)/40*2.6;if(p){const bb=p.getBBox();if(bb.width<W*.6){x=bb.x+bb.width/2;y=bb.y+bb.height/2;w=Math.max(bb.width,bb.height*W/H)*1.8;}}
      w=Math.min(W,Math.max(25,w));flyTo(x,y,w);} else decorate();
    const pop=c.pop?c.pop[1]:null, dens=pop&&c.area?Math.round(pop/c.area):null, gpc=c.gdp&&pop?Math.round(c.gdp[1]*1e9/pop):null;
    const lm=MAP.pins.filter(p=>{const d=Math.hypot(p.lon-c.ll[1],p.lat-c.ll[0]);return d<Math.max(4,Math.sqrt(c.area)/90);});
    const wq=encodeURIComponent(c.ja);
    side.innerHTML=`<div class="cflag">${c.flag}</div><h3>${c.ja}</h3><div class="cen">${c.en}${c.ind===false?"（独立国ではない地域）":""}</div>
      <dl class="cdl">
        <dt>地域</dt><dd>${c.reg}・${c.sub}</dd>
        <dt>首都</dt><dd>${c.cap||"なし"}</dd>
        <dt>人口</dt><dd>${pop?fmtN(pop)+"人<small>（"+c.pop[0]+"年）</small>":"データなし"}</dd>
        <dt>面積</dt><dd>${c.area?c.area.toLocaleString()+" km²":"—"}</dd>
        <dt>人口密度</dt><dd>${dens!=null?dens.toLocaleString()+" 人/km²":"—"}</dd>
        <dt>GDP</dt><dd>${c.gdp?fmtG(c.gdp[1])+"<small>（"+c.gdp[0]+"年）</small>":"データなし"}</dd>
        <dt>1人あたりGDP</dt><dd>${gpc?gpc.toLocaleString()+" ドル":"—"}</dd>
        <dt>言語</dt><dd>${c.lang.join("、")||"—"}</dd>
        <dt>通貨</dt><dd>${c.cur.join("、")||"—"}</dd>
        <dt>国境を接する国</dt><dd>${c.land?"内陸国・":""}${c.nb}か国</dd>
        <dt>国連加盟</dt><dd>${c.un?"加盟":c.c3==="VAT"||c.c3==="PSE"?"オブザーバー":"非加盟"}</dd>
        <dt>気候帯（3Dの風景）</dt><dd>${BIOME[c.biome]}</dd>
      </dl>
      ${lm.length?`<h4>この国の主なランドマーク</h4><div class="lineage">${lm.map(p=>`<button data-p="${p.id}">${p.name}</button>`).join("")}</div>`:""}
      <h4>外部サイト</h4><div class="photo"><a href="https://ja.wikipedia.org/wiki/${wq}" target="_blank" rel="noopener">Wikipedia</a><a href="https://www.google.com/search?tbm=isch&q=${wq}+風景" target="_blank" rel="noopener">写真を検索</a><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.capEn?c.capEn+", "+c.en:c.en)}" target="_blank" rel="noopener">Googleマップ</a></div>
      <button class="chip backlist" data-back="1">← 国の一覧に戻る</button>`;
    side.classList.add("detail-mode");
    renderLocCountry(c); renderList();
  }
  let picked=false;
  function pickPlace(id,user=true){
    selP=id; picked=user; const p=MAP.pins.find(x=>x.id===id); selC=null; decorate(); drawNone();
    const d=PLACES[id],[ct,cc]=CAT[p.cat]; const q2=encodeURIComponent(p.name.replace(/（.*?）/g,""));
    side.innerHTML=`<span class="cat"><span class="dot" style="background:${cc};width:9px;height:9px;border-radius:50%;display:inline-block"></span> ${ct}</span><h3>${p.name}</h3><p>${p.desc}</p>
      ${typeof whcCard==="function"?whcCard(id,p):""}<h4>特色</h4><ul>${d.feat.map(f=>`<li>${f}</li>`).join("")}</ul><h4>気候</h4><p class="clim">${d.climate}</p>
      <h4>外部サイト</h4><div class="photo"><a href="https://www.google.com/search?tbm=isch&q=${q2}" target="_blank" rel="noopener">写真を検索</a><a href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}" target="_blank" rel="noopener">Googleマップ（ストリートビュー）</a><a href="https://ja.wikipedia.org/w/index.php?search=${q2}" target="_blank" rel="noopener">Wikipedia</a></div>
      <button class="chip backlist" data-back="1">← 国の一覧に戻る</button>`;
    side.classList.add("detail-mode");
    document.getElementById("locname").textContent=p.name;
    document.getElementById("locsub").textContent="ランドマークの風景";
    loc.innerHTML=`<p>${p.desc}</p><p class="clim" style="margin-top:6px">${d.climate}</p><p class="landnote">${p.cat==="future"?"施設は架空です。場所の地形・気候・太陽の向きは実際に合わせました。":id==="canyon"?"地形は米国地質調査所の実測値（約30m間隔）です。":id==="everest"?"地形は、主な峰・尾根・氷河の位置と標高をもとに推定しました。":"主な建物の大きさと配置は公表されている値に合わせ、まわりの街並み・木・細かい飾りは推定で補いました。"}</p>`;
    tl.innerHTML=d.day.map(dayItem).join(""); tlbox.hidden=false;
    show3({id},d.scene);
  }
  side.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.back){side.classList.remove("detail-mode");side.innerHTML="";side.append(listPanel);renderList();}
    if(b.dataset.p)pickPlace(b.dataset.p);});
  const dayItem=([t,k2,txt])=>`<button class="tlitem ${tod===k2?"on":""}" data-k="${k2}"><span class="time num">${t}</span><span class="tod tod-${k2}">${TODN[k2]}</span><span class="txt">${txt}</span></button>`;
  function renderLocCountry(c){
    document.getElementById("locname").textContent=`${c.flag} ${c.ja}`;
    document.getElementById("locsub").textContent=`${BIOME[c.biome]}。この国によくある眺めを組み立てた想像図です`;
    loc.innerHTML=`<p>${c.reg}・${c.sub}。${c.cap&&c.cap[0]!=="—"?`首都は${c.cap}。`:""}</p>`;
    tl.innerHTML=BIOME_DAY[c.biome].map(dayItem).join(""); tlbox.hidden=false;
    show3({id:"country",country:c},"biome");
  }

  // 時代のもや
  const paleoBox=document.createElement("div");paleoBox.className="mappaleo";paleoBox.hidden=true;wrap.appendChild(paleoBox);
  function renderFog(){const Y=typeof window.KYEAR==="number"?window.KYEAR:1e12;
    $("g-fog").innerHTML=Y>=2026||!window.ERA_FOG?"":!SH?"":CL.filter(c=>c.has).map(c=>{const st=window.ERA_FOG(c,Y);return st?`<path d="${SH[c.id]}" fill="${st===2?"#ffffff":"#d9def0"}" opacity="${st===2?.93:.4}"/>`:"";}).join("");
    if(Y< -1e6){paleoBox.hidden=false;const K=window.KERA?`${window.KERA.when}「${window.KERA.name}」`:"";
      if(Y< -4.54e9)paleoBox.innerHTML=`<div class="mpin"><b>${window.KERA?window.KERA.when:""}：地球はまだない</b><p>「宇宙」のページや、年表の「宇宙」で、この時代の宇宙を見られます。</p></div>`;
      else{const ma=-Y/1e6,c=document.createElement("canvas");c.setAttribute("role","img");c.setAttribute("aria-label",K+"の世界地図");const fit=()=>{const r=wrap.getBoundingClientRect();return Math.max(240,Math.min(r.width-16,(r.height-94)*1000/520));};GLOBE.ready(()=>GLOBE.flat(c,ma,fit()));
        paleoBox.innerHTML=`<div class="mpin"><b>${K}の地球</b><p>${Y< -3.2e9?"大陸はまだほとんどなく、海に覆われた惑星。島の位置は想像です。":ma<4?"大陸の形は、いまとほとんど同じ。印は、最初期の人類と石器が見つかった場所です。":"大陸の配置は推定です（PALEOMAP：Scotese 2016）。色は緯度から推定した気候の帯。"}</p></div>`;paleoBox.prepend(c);}}
    else paleoBox.hidden=true;}
  window.addEventListener("k-year",()=>{if(typeof window.KYEAR==="number"&&window.KYEAR< -1e6&&selC){selC=null;side.classList.remove("detail-mode");side.innerHTML="";side.append(listPanel);renderList();}renderFog();decorate();drawNone();});
  renderFog();
  // 3Dの風景：部品（land.js）は重いので、3Dの枠が画面に入ったときに初めて読み込む
  function draw3(){if(!want||!on3())return;if(!L3)return load3();if(busy)return;busy=true;say("風景を描いています…");
    requestAnimationFrame(()=>setTimeout(()=>{busy=false;const w=want;want=null;if(w)L3.load(w[0],w[1]);say("");sync();if(want)draw3();},40));}
  function load3(){if(asked)return;asked=true;say("風景を読み込んでいます…");const e=document.createElement("script");e.src="land.js?v=__LANDVER__";
    e.onload=()=>{try{if(typeof LAND==="undefined"||!LAND)throw new Error("THREE がない");LAND.init(sceneEl);LAND.setTod(tod);LAND.setWeather(wx);LAND.setNames(nm);L3=LAND;draw3();}catch(x){console.error(x);say("3D表示を読み込めませんでした（WebGLが使えない環境、または外部ライブラリが遮断されている可能性があります）。");}};
    e.onerror=()=>{asked=false;say("風景を読み込めませんでした。通信を確かめて、もう一度場所を選んでください。");};document.head.appendChild(e);}
  function show3(pl,t){want=[pl,t];ctl();draw3();}
  function ctl(){
    document.getElementById("todbtns").innerHTML=Object.entries(TODN).map(([k2,t])=>`<button class="chip" aria-pressed="${tod===k2}" data-tod="${k2}">${t}</button>`).join("");
    document.getElementById("wxbtns").innerHTML=Object.entries(WXN).map(([k2,t])=>`<button class="chip" aria-pressed="${wx===k2}" data-wx="${k2}">${t}</button>`).join("");
    document.querySelector('#scenectl [data-names]').setAttribute("aria-pressed",nm);
    tl.querySelectorAll(".tlitem").forEach(b=>b.classList.toggle("on",b.dataset.k===tod));
  }
  const setTod=v=>{tod=v;if(L3)L3.setTod(v);ctl();};
  document.getElementById("scenectl").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.tod)setTod(b.dataset.tod);if(b.dataset.wx){wx=b.dataset.wx;if(L3)L3.setWeather(wx);}if(b.dataset.names){nm=!nm;if(L3)L3.setNames(nm);}if(b.dataset.reset&&L3&&L3.S)L3.resetCam();ctl();});
  tl.addEventListener("click",e=>{const b=e.target.closest(".tlitem");if(b)setTod(b.dataset.k);});
  function sync(){if(L3)on3()?L3.start():L3.stop();}
  const wake=()=>{sync();draw3();};window.addEventListener("hashchange",wake);
  if("IntersectionObserver" in window)new IntersectionObserver(e=>{inView=e[e.length-1].isIntersecting;wake();},{rootMargin:"160px"}).observe(sceneEl);else inView=true;
  // 初期化
  const listPanel=document.getElementById("clistpanel");
  renderCtl(); renderList(); setVB(); pickPlace("tokyo",false); side.classList.remove("detail-mode"); side.innerHTML=""; side.append(listPanel); sync();
  // 「いま見ているもの」：何も選んでいない間は「なし」と、地図に出ている数だけを出す
  function drawNone(){const none=document.getElementById("wminfo");if(!none)return;const Y=typeof window.KYEAR==="number"?window.KYEAR:2026,st=Y< -1e6?0:Y>=2026||!window.ERA_FOG?CL.length:CL.filter(c=>!window.ERA_FOG(c,Y)).length;
    const n=[[Y<2026?"国家・文明のある地域":"国・地域",layers.country?st:0],["ランドマーク",layers.landmark?(Y< -1e6?0:shownPins().length):0]],sel=selC?byC3[selC].flag+" "+byC3[selC].ja:picked?MAP.pins.find(p=>p.id===selP).name:"";
    const h=`<p class="wmnone${sel?" on":""}">${sel||"なし"}</p><dl class="wmcnt">${n.map(([t,v])=>`<div><dt>${t}</dt><dd class="num">${v}</dd></div>`).join("")}</dl>`;if(none.dataset.h!==h){none.dataset.h=h;none.innerHTML=h;}}
  drawNone();document.getElementById("maplayers").closest(".ui-filters").addEventListener("click",()=>setTimeout(drawNone,0));
  const openMap=()=>{if(location.hash==="#world-map")needShapes();};window.addEventListener("hashchange",openMap);openMap();
  window.MAP_PICK_COUNTRY=c3=>pickCountry(c3,true);window.MAP_PICK_PLACE=id=>pickPlace(id);
})();
