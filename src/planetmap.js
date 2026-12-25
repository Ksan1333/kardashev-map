/* ---------- 地球以外の天体の地図：宇宙のページの「いま見ているもの」に出す（ページは移らない） ---------- */
(()=>{if(typeof SPZ==="undefined"||!SPZ)return;
  const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");let want=null;
  const ll=(la,lo)=>`${Math.abs(la)}°${la<0?"S":"N"} ${Math.abs(lo)}°${lo<0?"W":"E"}`;
  window.PMINI=(el,k)=>{const B=SPZ.BODY[k];if(!el||!B)return;const F=B.feat||[];let sel=null,z={s:1,x:0,y:0};let grid="";
    for(let lo=-150;lo<=150;lo+=30)grid+=`<line x1="${lo+180}" y1="0" x2="${lo+180}" y2="180"/>`;for(let la=-60;la<=60;la+=30)grid+=`<line x1="0" y1="${90-la}" x2="360" y2="${90-la}"${la===0?' class="eq"':""}/>`;
    el.innerHTML=`<div class="pmh"><b>${esc(B.name)}の地図</b><span><button type="button" data-z="-1" aria-label="縮小">−</button><button type="button" data-z="1" aria-label="拡大">＋</button></span></div>
      <div class="pmbox"><div class="pmin"><img src="${SPZ.planetMapURL(k)}" alt="${esc(B.name)}の地図" draggable="false"><svg viewBox="0 0 360 180" preserveAspectRatio="none" aria-hidden="true">${grid}</svg>${F.map(([id,nm,la,lo])=>`<button type="button" class="pmpin" data-f="${id}" title="${esc(nm)}" style="left:${(lo+180)/360*100}%;top:${(90-la)/180*100}%"><i></i><span>${esc(nm)}</span></button>`).join("")}</div></div>
      <div class="pmsay" aria-live="polite"></div><div class="pmchips">${F.map(([id,nm])=>`<button type="button" class="chip" data-f="${id}">${esc(nm)}</button>`).join("")}</div>`;
    const box=el.querySelector(".pmbox"),inn=el.querySelector(".pmin"),say=el.querySelector(".pmsay");
    const apply=()=>{const W=box.clientWidth,H=box.clientHeight,w=W*z.s,h=w/2;z.x=Math.min(0,Math.max(W-w,z.x));z.y=Math.min(0,Math.max(H-h,z.y));inn.style.width=w+"px";inn.style.height=h+"px";inn.style.transform=`translate(${z.x}px,${z.y}px)`;};
    const zoom=(f,cx,cy)=>{const s=Math.min(8,Math.max(1,z.s*f)),q=s/z.s;z.x=cx-(cx-z.x)*q;z.y=cy-(cy-z.y)*q;z.s=s;apply();};
    const pick=id=>{const f=F.find(x=>x[0]===id);if(!f)return;sel=id;el.querySelectorAll("[data-f]").forEach(b=>{b.classList.toggle("on",b.dataset.f===id);b.setAttribute("aria-pressed",b.dataset.f===id);});say.innerHTML=`<b>${esc(f[1])}</b><small class="num">${ll(f[2],f[3])}</small><p>${esc(f[4])}</p>`;
      if(z.s>1){z.x=box.clientWidth/2-(f[3]+180)/360*box.clientWidth*z.s;z.y=box.clientHeight/2-(90-f[2])/180*box.clientWidth*z.s/2;apply();}};
    say.innerHTML=`<p>点か地名を押すと、説明が出ます。</p>`;
    el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.f){e.stopPropagation();pick(b.dataset.f);}else if(b.dataset.z){e.stopPropagation();zoom(b.dataset.z>0?1.7:1/1.7,box.clientWidth/2,box.clientHeight/2);}});
    box.addEventListener("wheel",e=>{e.preventDefault();const r=box.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top);},{passive:false});
    let d=null;box.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;d={x:e.clientX-z.x,y:e.clientY-z.y};box.setPointerCapture(e.pointerId);});box.addEventListener("pointermove",e=>{if(d){z.x=e.clientX-d.x;z.y=e.clientY-d.y;apply();}});["pointerup","pointercancel"].forEach(t=>box.addEventListener(t,()=>d=null));
    new ResizeObserver(apply).observe(box);if(want&&want[0]===k){pick(want[1]);want=null;}};
  // 検索から：宇宙のページでその天体を選び、地名の説明まで出す
  window.toPlanetMap=(k,fid)=>{want=fid?[k,fid]:null;location.hash="space-map";setTimeout(()=>SPZ.goId(k==="moon"?"em":"solar",k),350);};
})();
