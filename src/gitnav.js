/* ---------- GitHubの枝分かれのような階層セレクター（横並び） ---------- */
// 白地で読めるように、明るすぎる色を濃くする
window.INK=c=>{const m=/^#([0-9a-f]{6})$/i.exec(c||"");if(!m)return c;let v=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16));for(let i=0;i<20&&.2126*v[0]+.7152*v[1]+.0722*v[2]>118;i++)v=v.map(x=>x*.93);return "#"+v.map(x=>Math.round(x).toString(16).padStart(2,"0")).join("");};
window.GITNAV=(function(){
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const wrap=(t,n)=>{const out=[];let s=String(t);while(s.length>n&&out.length<1){out.push(s.slice(0,n));s=s.slice(n);}out.push(s.length>n?s.slice(0,n-1)+"…":s);return out;};
  // spec: {lanes:[{id,name,color,from(nodeId)|null,merge(nodeId)?,dash?}], nodes:[{id,lane,label,num,col,fic?}]}
  function render(host,spec,cur,onPick,zoomed){spec.lanes.forEach(l=>l.color=INK(l.color));const Z=host._gz||(host._gz=1),CW=92*Z,RH=Math.max(56,Math.min(110,66*(.6+Z*.4))),PX=16,PY=spec.lanes.some(l=>l.inline)?46:24;
    const byId={};spec.nodes.forEach(n=>byId[n.id]=n);const rowOf={};const rows=[];
    spec.lanes.forEach((l,i)=>{const ns=spec.nodes.filter(n=>n.lane===l.id);if(!ns.length){rowOf[l.id]=0;return;}const c0=Math.min(...ns.map(n=>n.col)),c1=Math.max(...ns.map(n=>n.col));
      const ext=[c0-.7,c1+(i?(l.name.length*14+50)/CW:0)+.2];if(i===0){rowOf[l.id]=0;rows[0]=[[-1e9,1e9]];return;}
      if(l.inline&&l.from&&byId[l.from]){rowOf[l.id]=rowOf[byId[l.from].lane];return;}
      const pr=l.from&&byId[l.from]?rowOf[byId[l.from].lane]:0;let r=pr+1;while(rows[r]&&rows[r].some(([a,b])=>!(ext[1]<a||ext[0]>b)))r++;(rows[r]=rows[r]||[]).push(ext);rowOf[l.id]=r;});
    const nRows=Math.max(...Object.values(rowOf))+1;
    const maxC=Math.max(...spec.nodes.map(n=>n.col));const W=PX*2+(maxC+1)*CW+220;const H=PY+nRows*RH+6;
    const X=c=>PX+CW/2+c*CW,Y=r=>PY+r*RH;let edges="",nodes="",tags="";
    spec.lanes.forEach((l,i)=>{const ns=spec.nodes.filter(n=>n.lane===l.id).sort((a,b)=>a.col-b.col);if(!ns.length)return;const y=Y(rowOf[l.id]),col=l.color||"#4178ca",da=l.dash?' stroke-dasharray="5 4"':"";
      const x0=X(ns[0].col),x1=X(ns[ns.length-1].col);
      if(l.inline&&l.from&&byId[l.from]){const f=byId[l.from];edges+=`<line x1="${X(f.col)}" y1="${y}" x2="${x0}" y2="${y}" stroke="${col}" stroke-width="2.4" opacity=".85"${da}/>`;}
      else if(l.from&&byId[l.from]){const f=byId[l.from],fx=X(f.col),fy=Y(rowOf[f.lane]);edges+=`<path d="M${fx},${fy} C${fx},${(fy+y)/2+6} ${x0-CW*.55},${y} ${x0},${y}" fill="none" stroke="${col}" stroke-width="2.4" opacity=".85"${da}/>`;}
      if(ns.length>1)edges+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${col}" stroke-width="2.4" opacity=".85"${da}/>`;
      if(l.merge&&byId[l.merge]){const m=byId[l.merge],mx=X(m.col),my=Y(rowOf[m.lane]);edges+=`<path d="M${x1},${y} C${x1+CW*.55},${y} ${mx},${(my+y)/2+6} ${mx},${my}" fill="none" stroke="${col}" stroke-width="2.4" opacity=".6"${da}/>`;}
      if(l.inline)tags+=`<text x="${(x0+x1)/2}" y="${y-24}" text-anchor="middle" class="gn-tag" fill="${col}">${esc(l.name)}</text>`;
      else if(i>0)tags+=`<g><rect x="${x1+16}" y="${y-10}" rx="9" height="20" width="${l.name.length*14+26}" fill="${col}" opacity=".16"/><text x="${x1+28}" y="${y+4}" class="gn-tag" fill="${col}">⑂ ${esc(l.name)}</text></g>`;});
    spec.nodes.forEach(n=>{const x=X(n.col),y=Y(rowOf[n.lane]);const on=n.id===cur;const col=(spec.lanes.find(l=>l.id===n.lane)||{}).color||"#4178ca";const r=n.num!=null?13:9;
      const lines=on||CW>=74||(CW>=46&&n.num!=null)?wrap(n.label,CW<74&&!on?4:6):[];
      nodes+=`<g class="gn-n${on?" on":""}" data-id="${esc(n.id)}" tabindex="0" role="button" aria-pressed="${on}"><title>${esc(n.label)}</title>`+
        `${on?`<circle cx="${x}" cy="${y}" r="${r+5}" fill="none" stroke="${col}" stroke-width="2" opacity=".6"/>`:""}<circle cx="${x}" cy="${y}" r="${r}" fill="${on?col:"#ffffff"}" stroke="${col}" stroke-width="2.4"${n.fic?' stroke-dasharray="3 2"':""}/>`+
        (n.num!=null?`<text x="${x}" y="${y+4}" text-anchor="middle" class="gn-num"${on?' fill="#ffffff"':""}>${n.num}</text>`:"")+
        lines.map((t,k)=>`<text x="${x}" y="${y+r+16+k*15}" text-anchor="middle" class="gn-lab${on?" on":""}">${esc(t)}</text>`).join("")+`</g>`;});
    const keep=host.querySelector(".gitnav"),old=keep?[keep.scrollLeft,keep.scrollTop]:null;
    host.innerHTML=`<div class="gnwrap ui-stage"><div class="ui-bar"><div class="ui-opts"><span class="ui-stat">スケールの枝分かれ図　<small>押すとそのスケールへ</small></span></div><div class="ui-tools gntools"><button type="button" data-gz="out" aria-label="縮小" title="縮小"><svg class="ui-zi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button><button type="button" data-gz="in" aria-label="拡大" title="拡大"><svg class="ui-zi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg></button><button type="button" data-gz="fit" title="全体を表示">全体</button></div></div><div class="gitnav ui-fig"><svg style="width:${W}px;height:${H}px;min-width:0" viewBox="0 0 ${W} ${H}">${edges}${tags}${nodes}</svg></div></div>`;
    const box=host.querySelector(".gitnav"),sv=box.querySelector("svg");
    if(old){box.scrollLeft=old[0];box.scrollTop=old[1];}
    // ズームで変えるのは点と点の間隔だけ。丸と文字の大きさは変えない（詰まったら文字を省く）
    const setZ=(ns,mx)=>{ns=Math.max(.36,Math.min(2.4,ns));if(Math.abs(ns-Z)<.004)return;const u=(box.scrollLeft+mx-PX)/CW;host._gz=ns;render(host,spec,cur,onPick,1);const b2=host.querySelector(".gitnav");b2.scrollLeft=u*92*ns+PX-mx;};
    box.addEventListener("wheel",e=>{if(e.shiftKey)return;e.preventDefault();const r=box.getBoundingClientRect();setZ(host._gz*Math.exp(-e.deltaY*.0015),e.clientX-r.left);},{passive:false});
    let dr=null,moved=0;box.addEventListener("pointerdown",e=>{if(e.button)return;dr={x:e.clientX,y:e.clientY,l:box.scrollLeft,t:box.scrollTop};moved=0;});
    box.addEventListener("pointermove",e=>{if(!dr)return;const dx=e.clientX-dr.x,dy=e.clientY-dr.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved>4){if(!box.classList.contains("drag")){box.classList.add("drag");try{box.setPointerCapture(e.pointerId);}catch(_){}}box.scrollLeft=dr.l-dx;box.scrollTop=dr.t-dy;}});
    const end=()=>{dr=null;box.classList.remove("drag");};box.addEventListener("pointerup",end);box.addEventListener("pointercancel",end);
    host.querySelector(".gntools").addEventListener("click",e=>{const b=e.target.closest("[data-gz]");if(!b)return;const w=box.clientWidth,h=box.clientHeight;if(b.dataset.gz==="in")setZ(host._gz*1.3,w/2);else if(b.dataset.gz==="out")setZ(host._gz/1.3,w/2);else{setZ((w-PX*2-150)/((maxC+1)*92),0);const q=host.querySelector(".gitnav");q.scrollLeft=0;q.scrollTop=0;}});
    sv.addEventListener("click",e=>{if(moved>4)return;const g=e.target.closest(".gn-n");if(g)onPick(g.dataset.id);});
    sv.addEventListener("keydown",e=>{if(e.key==="Enter"){const g=e.target.closest(".gn-n");if(g)onPick(g.dataset.id);}});
    const c=zoomed?null:host.querySelector(".gn-n.on");if(c){const ci=c.querySelector("circle");const cx=+ci.getAttribute("cx"),cy=+ci.getAttribute("cy");if(cx<box.scrollLeft+40||cx>box.scrollLeft+box.clientWidth-40)box.scrollLeft=Math.max(0,cx-box.clientWidth/2);if(cy<box.scrollTop+20||cy>box.scrollTop+box.clientHeight-30)box.scrollTop=Math.max(0,cy-box.clientHeight/2);}}
  return {render};
})();
