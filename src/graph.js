/* ---------- ⑧ 系統樹（木＝graphtree.js、葉のデータ＝leaves.js、横の線の図＝このファイル） ---------- */
(()=>{
  const END=1e9;
  const B=[-300000,-40000,-10000,-3500,-500,500,1450,1760,1880,1945,1990,2026].concat(END>2026?[END]:[]);
  const ERA=[["先史",-300000,-3500],["古代",-3500,500],["中世",500,1450],["近世",1450,1760],["近代",1760,1945],["現代",1945,2026],["Type Iへ",2026,2300],["Type IIへ",2300,6000],["Type IIIへ",6000,1e6],["Type IVへ",1e6,END]];
  let EY=END;
  const Y0=-300000, RH=20, AX=40;
  // 時間軸の目盛り：era＝時代ごとに幅を割り当てる（既定）／real＝1年＝1単位の実年数
  const ERAW=[6,12,9,9,15,16,15,10,8,8];
  let SCALE=(()=>{try{return localStorage.getItem("treeScale")}catch(e){return null}})()||"era", SEG=[], W0=1;
  function mkSeg(){SEG=[];let u=0;ERA.forEach(([nm,a,b],i)=>{const w=SCALE==="era"?ERAW[i]*1000:(b-a);SEG.push([a,b,u,u+w]);u+=w;});W0=u;}
  mkSeg();
  const YE=()=>showFut?END:2026;
  const X0=y=>{y=Math.max(Y0,Math.min(END,y));for(const [a,b,u0,u1] of SEG){if(y<=b)return u0+(y-a)/(b-a)*(u1-u0);}return W0;};
  const Yof=u=>{u=Math.max(0,Math.min(W0,u));for(const [a,b,u0,u1] of SEG){if(u<=u1)return a+(u-u0)/(u1-u0)*(b-a);}return END;};
  const man=n=>n>=1e8?(n%1e8?(n/1e8).toFixed(1)+"億":`${n/1e8}億`):n>=10000?(n%10000?`${Math.floor(n/10000)}万${n%10000}`:`${n/10000}万`):`${n}`;
  const fy=y=>y<=-10000?`約${man(-y)}年前`:y<0?`前${-y}年頃`:y>=10000?`${man(y)}年`:`${y}年`;
  const fyShort=y=>y<=-10000?`${man(-y)}年前`:y<0?`前${-y}`:y>=10000?man(y):`${y}`;
  const eraOf=y=>ERA.find(([,a,b])=>y>=a&&y<b)?.[0]||"現代";
  const endOf=n=>typeof n.d==="number"?n.d:EY;
  const status=n=>typeof n.d==="number"?"dead":n.d==="f"?"fade":"alive";
  const STAT={alive:["現役","alive"],fade:["衰退中","fade"],dead:["消滅","dead"]};
  const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");

  const ORDER=["academia","culture","politics","nations","war","economy","work","medicine","food","agri","tools","energy","transport","info","space","ent"];
  const F=ORDER.map(k=>TREE.find(t=>t.key===k)).filter(Boolean).map(f=>({...f,nodes:f.nodes.map(([id,name,p,b,d,to,desc])=>({id,name,p,b,d,to,desc,fk:f.key}))}));
  const byKey=Object.fromEntries(F.map(f=>[f.key,f]));
  F.forEach(f=>{f.map=Object.fromEntries(f.nodes.map(n=>[n.id,n]));f.start=Math.min(...f.nodes.map(n=>n.b));f.color=f.color;});
  const INVK={"活版印刷":"info:press","蒸気機関":"tools:steam","ワクチン":"medicine:vaccine","電力網":"energy:grid","自動車（内燃機関）":"transport:car","ハーバー・ボッシュ法":"agri:fertilizer","抗生物質":"medicine:antibiotics","トランジスタ":"tools:transistor","コンテナ船":"transport:container","人工衛星":"space:sat","インターネット":"info:internet","GPS":"space:gps","リチウムイオン電池":"energy:battery","スマートフォン":"info:smartphone","再使用ロケット":"space:reuse","mRNAワクチン":"medicine:mrna","大規模言語モデル（生成AI）":"info:chatai"};
  const INVD={}; (typeof INV!=="undefined"?INV:[]).forEach(([n,y,c,d,w])=>{if(INVK[n])INVD[INVK[n]]={d,w,y};});
  const PAGE={}; if(typeof FIELDS!=="undefined"){const m={history:["nations"],politics:["politics"],war:["war"],tech:["tools","info"],energy:["energy"],space:["space"],medicine:["medicine"],academia:["academia"],agriculture:["agri"],food:["food"],culture:["culture"],subculture:["ent"]};FIELDS.forEach(f=>(m[f.id]||[]).forEach(k=>PAGE[k]=f));}
  const aliveAt=(n,y)=>n.b<=y&&(typeof n.d!=="number"||n.d>y);
  function order(f){const kids={};f.nodes.forEach(n=>{(kids[n.p||"_"]??=[]).push(n);});
    Object.values(kids).forEach(a=>a.sort((a,b)=>a.b-b.b));const out=[];const walk=n=>{out.push(n);(kids[n.id]||[]).forEach(walk);};(kids._||[]).forEach(walk);return out;}
  function ancestors(f,id){const a=[];let n=f.map[id];while(n){a.unshift(n);n=n.p?f.map[n.p]:null;}return a;}

  // レーンの構築
  const EVERY=F.map(f=>f.key);
  let showDead=true, showFut=false, futAuto=false, lanes=[], laneOf={}, H0=0, only=(()=>{let k=null;try{k=localStorage.getItem("treeField2");}catch(e){}return new Set(byKey[k]?[k]:EVERY);})(), FV=F;
  const ALL=()=>only.size>1; // 「すべて」＝16分野を1本の木にまとめて出す
  function build(){
    if(!only.size||![...only].every(k=>byKey[k]))only=new Set(EVERY);lanes=[]; laneOf={}; FV=F.filter(f=>only.has(f.key));
    F.forEach(f=>{f.lane=-1;f.last=-1;});
    FV=FV.filter(f=>f.nodes.some(n=>n.b<=EY));
    FV.forEach(f=>{
      f.lane=lanes.length; lanes.push({t:"field",f});
      order(f).forEach(n=>{ if(n.b>EY||(!showFut&&n.b>2026.5))return; if(!showDead&&typeof n.d==="number")return; laneOf[f.key+":"+n.id]=lanes.length; lanes.push({t:"node",f,n}); });
      f.last=lanes.length-1;
    });
    H0=lanes.length*RH;
  }
  function applyEra(){const Y=END;EY=Y;
    F.forEach(f=>{f.nodes.forEach(n=>{if(n.d0===undefined)n.d0=n.d;n.d=(typeof n.d0==="number"&&n.d0>Y)?null:n.d0;});const bs=f.nodes.filter(n=>n.b<=Y).map(n=>n.b);f.start=bs.length?Math.min(...bs):Y;});}
  applyEra();build();

  const nf=n=>n.toLocaleString("ja-JP");
  GTREE.init({svg:document.getElementById("gsvg"),base:document.getElementById("gbase"),leaf:document.getElementById("gleaf"),era:ERA,status,inv:n=>!!INVD[n.fk+":"+(n.oid||n.id)],end:()=>showFut?END:2026,short:fyShort,years:n=>fyShort(n.b)+(typeof n.d==="number"?"〜"+fyShort(n.d):""),
    zoomed:(z,S)=>{const n=S.crowns.reduce((a,o)=>a+o.cat.n+o.cat.m,0);document.getElementById("gzoom").textContent=`×${z<10?z.toFixed(1):Math.round(z)}　葉 ${nf(n)}枚`;}});
  // ビュー状態
  const cv=document.getElementById("gcanvas"), svg=document.getElementById("gsvg"), panel=document.getElementById("gpanel");
  let vw=0,vh=0,kx=1,ky=1,tx=0,ty=0,fit={kx:1,ky:1}, sel=null, raf=0;
  // 形：tree＝下から上へ伸びる木（既定。graphtree.js）／line＝横並びの線
  let SHAPE=(()=>{try{return localStorage.getItem("treeShape")}catch(e){return null}})()||"tree", grown="";
  const T=()=>SHAPE==="tree";
  // 「すべて」の木：分野ごとの節（@分野）を足して、16分野の要素を1つにつなぐ
  const mix=(h,w)=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return"#"+c.map(v=>Math.round(v+(255-v)*w).toString(16).padStart(2,"0")).join("");},dark=(h,w)=>"#"+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-w)).toString(16).padStart(2,"0")).join("");
  // 「すべて」の木での葉の色（分野ごと。枝＝種類ごとに少しずつ明るさを変える）
  const FHUE={academia:"#5b97de",culture:"#e985a5",politics:"#9a7cd8",nations:"#cf7a4c",war:"#d85b58",economy:"#c9a03a",work:"#93ad3f",medicine:"#c274bd",food:"#ea8443",agri:"#7fb948",tools:"#4bab95",energy:"#f1c53c",transport:"#7189d8",info:"#3eb0c2",space:"#7b6fc6",ent:"#e6b32c"};
  const FPAL=Object.fromEntries(F.map(f=>{const h=FHUE[f.key]||f.color;return[f.key,[0,1,2].map(j=>[mix(h,.66-j*.08),mix(h,.36-j*.09),j?dark(h,j*.05):h,dark(h,.24+j*.05),mix(h,.86)])];}));
  function treeOf(){
    const ns=lanes.filter(L=>L.t==="node").map(L=>L.n);
    if(!ALL()){const f=FV[0];(LEAF.get(f.key)||[]).forEach(c=>{c.key="~"+c.id;c.hk=c.host;});return{f,ns,cats:LEAF.get(f.key)||[]};}
    const A=[];FV.forEach(f=>{A.push({id:"@"+f.key,name:f.name,p:null,b:f.start,fk:f.key,oid:null,field:true,color:FPAL[f.key][1][3]});});
    ns.forEach(n=>A.push({...n,id:n.fk+":"+n.id,p:n.p?n.fk+":"+n.p:"@"+n.fk,to:n.to?n.fk+":"+n.to:undefined,oid:n.id,color:FPAL[n.fk][1][3]}));
    // 親が隠れている（消えた要素を出さない）ときのために、全部の要素の表を持たせる
    const map=Object.fromEntries(A.map(n=>[n.id,n]));FV.forEach(f=>f.nodes.forEach(n=>{const id=f.key+":"+n.id;map[id]??={id,p:n.p?f.key+":"+n.p:"@"+f.key,b:n.b,fk:f.key};}));
    const cats=FV.flatMap(f=>LEAF.get(f.key)||[]);cats.forEach(c=>{c.key=c.fk+":~"+c.id;c.hk="@"+c.fk;});
    const no={};cats.forEach(c=>{c.no=no[c.fk]=(no[c.fk]??-1)+1;});
    return{f:{key:"all",all:true,name:"人類の系統樹",color:"#7a5b3a",map,pal:c=>FPAL[c.fk][c.no%3],limb:k=>dark(FPAL[k][1][3],.32)},ns:A,cats};}
  function treeSet(){if(!FV[0]||vw<50)return false;GTREE.size(vw,vh);const t=treeOf();if(!t.ns.length)return false;GTREE.set(t.f,t.ns,t.cats,X0);return true;}
  // 葉のデータを読んでから木を組む。読んでいる間は、葉のない木（すべて のときは案内だけ）を出す
  const load=document.getElementById("gload");let tok=0,wait=null;
  const say=(h,b)=>{load.hidden=!h;if(h)load.innerHTML=h+(b!=null?`<i><b style="width:${Math.round(b*100)}%"></b></i>`:"");};
  function showTree(){
    const my=++tok,ks=[...only],ms=ks.filter(k=>LEAF.INFO[k]&&!LEAF.get(k)),show=()=>{if(!treeSet())return;const p=wait;wait=null;GTREE.select(null);GTREE.home();const g=ks.join()+showFut+LEAF.get(ks[0])?.length;if(p){p();}else if(grown!==g)GTREE.grow(1700);grown=g;};
    if(!ms.length){say("");show();return;}
    const n=ms.reduce((a,k)=>a+LEAF.count(k,0)+LEAF.count(k,1),0),t=`葉を読み込んでいます（${nf(n)}枚）`;say(t,0);let d=0;
    if(!ALL()&&!GTREE.has()){treeSet();GTREE.home();}
    Promise.all(ms.map(k=>LEAF.load(k).then(()=>{d+=(LEAF.count(k,0)+LEAF.count(k,1))/n;if(my===tok&&T())say(t,d);}))).then(()=>{if(my!==tok||!T())return;say("葉を枝に付けています…",1);setTimeout(()=>{if(my!==tok||!T())return;show();say("");},30);})
      .catch(()=>{if(my!==tok)return;say(`葉のデータを読み込めませんでした。節目の要素だけを表示しています。<button type="button" class="chip" id="gretry">もう一度読み込む</button>`);show();});}
  // 木が組み上がってから行う（読み込み中なら待つ）
  const whenTree=fn=>{const ms=[...only].some(k=>LEAF.INFO[k]&&!LEAF.get(k));if(!T()||!vw||ms||!GTREE.has())wait=fn;else fn();};
  const sx=y=>X0(Math.min(y,YE()))*kx+tx, syL=i=>(i*RH+RH/2)*ky+ty+AX;
  function measure(){const r=cv.getBoundingClientRect();if(r.width<50)return false;vw=r.width;vh=r.height;fit.kx=(vw-150)/W0;fit.ky=(vh-AX-10)/H0;}
  function fitRange(a,b){const l=vw<600?18:40,r=vw<600?16:60;kx=(vw-l-r)/(X0(b)-X0(a));tx=l-X0(a)*kx;}
  function viewRange(a,b){a=X0(a);b=X0(b);const l=vw<600?18:60,r=vw<600?16:60;kx=(vw-l-r)/(b-a);tx=l-a*kx;}
  function clamp(){kx=Math.min(Math.max(kx,fit.kx*.9),vw/3);ky=Math.min(Math.max(ky,fit.ky*.8),70/RH);
    const minTx=vw-(X0(YE())*kx)-140, maxTx=130; tx=Math.min(Math.max(tx,Math.min(minTx,maxTx)),Math.max(minTx,maxTx));
    const minTy=vh-AX-H0*ky-40, maxTy=40; ty=Math.min(Math.max(ty,Math.min(minTy,maxTy)),Math.max(minTy,maxTy));}
  // 最初の表示：上から順に、名前が読める高さで並べる
  const READ=()=>(vw<600?30:27)/RH;
  function fitAll(){if(measure()===false)return;if(T()){showTree();return;}ky=Math.max(fit.ky,READ());ty=0;const f=FV[0];if(!f){viewRange(-3500,6000);clamp();draw();return;}const bs=f.nodes.filter(n=>showFut||n.b<=2026.5).map(n=>n.b).sort((a,b)=>a-b);const lo=Math.max(Y0,bs[Math.min(bs.length-1,showFut?0:Math.floor(bs.length*.02))]);fitRange(Math.min(lo,-500),YE());clamp();ty=6;draw();}
  function fitFull(){if(measure()===false)return;if(T()){GTREE.stop();GTREE.fit();return;}ky=fit.ky;ty=0;fitRange(Y0,YE());clamp();draw();}
  const tid=s=>s?ALL()?s.f+":"+s.id:s.f===FV[0]?.key?s.id:null:null;
  const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(T()){if(GTREE.has())GTREE.select(tid(sel));}else render();});};

  function curve(x0,y0,x1,y1,col,w,dash,op){
    const dx=Math.max(8,Math.min(22,(x1-x0)*.9));
    return `<path d="M${x0},${y0} C${x0+dx},${y0} ${x1-dx},${y1} ${x1},${y1}" fill="none" stroke="${col}" stroke-width="${w}"${dash?` stroke-dasharray="${dash}"`:""}${op!=null?` opacity="${op}"`:""}/>`;
  }

  function render(){
    if(vw<50||fit.kx<=0)return;
    const lp=RH*ky, mode=lp<9?0:lp<15?1:lp<34?2:3; // 0:全体 1:中 2:名前 3:説明
    const vis=y=>y>AX-40&&y<vh+40;
    const path=new Set(); if(sel){ancestors(byKey[sel.f],sel.id).forEach(n=>path.add(sel.f+":"+n.id));}
    let g=[], con=[];
    // 時代の帯
    ERA.forEach(([nm,a,b],i)=>{const x1=sx(a),x2=sx(b);if(x2<0||x1>vw||x2-x1<1)return;if(i%2===0)g.push(`<rect x="${x1}" y="${AX}" width="${x2-x1}" height="${vh}" fill="#1b213006"/>`);});
    // 分野の帯
    FV.forEach((f,i)=>{const y1=syL(f.lane)-lp/2,y2=syL(f.last)+lp/2;if(y2<AX||y1>vh)return;
      g.push(`<rect x="0" y="${y1}" width="${vw}" height="${y2-y1}" fill="${f.color}" opacity="${i%2?.035:.06}"/>`);});
    const W=mode===0?1:mode===1?1.6:2.4, dim=sel?0.45:1;
    // 幹
    const yT=syL(0),hasT=lanes[0]&&lanes[0].t==="trunk";
    if(hasT&&vis(yT)) g.push(`<line x1="${sx(-300000)}" x2="${sx(EY)}" y1="${yT}" y2="${yT}" stroke="#2e333f" stroke-width="${W+1.5}"/>`);
    // レーン
    const lab=[];
    lanes.forEach((L,i)=>{
      if(L.t==="field"){
        const f=L.f,y=syL(i),x1=sx(f.start);
        if(hasT&&Math.min(y,yT)<vh&&Math.max(y,yT)>AX-10) con.push(curve(x1-18,yT,x1,y,f.color,W+.6));
        if(vis(y)){g.push(`<line x1="${x1}" x2="${sx(EY)}" y1="${y}" y2="${y}" stroke="${f.color}" stroke-width="${W+1}"/>`,
          `<circle cx="${x1}" cy="${y}" r="${mode?5:3}" fill="${f.color}" stroke="#ffffff" stroke-width="1.5"/>`);
          g.push(`<rect class="g-hit" data-field="${f.key}" x="${x1-6}" y="${y-Math.max(lp/2,5)}" width="${sx(EY)-x1+6}" height="${Math.max(lp,10)}" fill="transparent"/>`);}
        return;
      }
      if(L.t!=="node")return;
      const {f,n}=L, y=syL(i), pi=n.p?laneOf[f.key+":"+n.p]:f.lane, py=syL(pi??f.lane);
      if(Math.max(y,py)<AX-20||Math.min(y,py)>vh+20){ // 画面外
        if(!(typeof n.d==="number"&&n.to))return;
      }
      const key=f.key+":"+n.id, on=path.has(key), st=status(n);
      const col=st==="dead"?"#8c90a4":f.color, op=sel?(on?1:dim):1, cop=sel?(on?1:dim*.6):.42, ww=on?W+1.4:W;
      const x1=sx(n.b), x2=sx(endOf(n));
      // 分岐
      const p=n.p?f.map[n.p]:null;
      if(p&&typeof p.d==="number"&&p.d<n.b&&pi!==undefined){
        const xe=sx(p.d); con.push(`<line x1="${xe}" x2="${x1-18}" y1="${py}" y2="${py}" stroke="${col}" stroke-width="${ww*.7}" stroke-dasharray="3 3" opacity="${cop}"/>`);
        con.push(curve(x1-18,py,x1,y,on?"var(--accent)":col,ww*.8,"3 3",cop));
      } else con.push(curve(Math.max(x1-18,sx(p?p.b:f.start)),py,x1,y,on?"var(--accent)":col,ww*.85,n.b>2026.5?"5 4":null,cop));
      if(!vis(y)&&!(typeof n.d==="number"&&n.to))return;
      // ブランチ本体
      if(st==="fade") g.push(`<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" stroke="url(#gf-${f.key})" stroke-width="${ww}" opacity="${op}"/>`);
      else g.push(`<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" stroke="${col}" stroke-width="${ww}" opacity="${op}"${n.b>2026.5?' stroke-dasharray="8 5"':""}/>`);
      // 合流（置き換え先へ）
      if(st==="dead"&&n.to&&laneOf[f.key+":"+n.to]!==undefined){
        const ty2=syL(laneOf[f.key+":"+n.to]), xt=Math.max(sx(f.map[n.to].b),x2+14);
        if(Math.min(y,ty2)<vh&&Math.max(y,ty2)>AX) con.push(curve(x2,y,xt,ty2,"#616779",Math.max(1,ww*.6),"4 3",sel?(on?1:.25):.4));
      }
      if(!vis(y))return;
      // コミット点
      const r=mode===0?1.6:mode===1?3:mode===2?4.2:5.5;
      if(INVD[key]&&mode>=1){const rr=r+2.5;g.push(`<rect x="${x1-rr/1.414}" y="${y-rr/1.414}" width="${rr*1.414}" height="${rr*1.414}" transform="rotate(45 ${x1} ${y})" fill="#9b7112" stroke="${sel&&sel.f===f.key&&sel.id===n.id?"#222222":"#ffffff"}" stroke-width="1.5" opacity="${op}"/>`);}
      else g.push(`<circle cx="${x1}" cy="${y}" r="${sel&&sel.f===f.key&&sel.id===n.id?r+2:r}" fill="${col}" stroke="${sel&&sel.f===f.key&&sel.id===n.id?"#222222":"#ffffff"}" stroke-width="1.5" opacity="${op}"/>`);
      if(st==="dead"&&mode>=1) g.push(`<text x="${x2+3}" y="${y+4}" font-size="${mode>=2?11:9}" fill="#5c6073" opacity="${op}">✕</text>`);
      // 当たり判定
      g.push(`<rect class="g-hit" data-f="${f.key}" data-id="${n.id}" x="${x1-8}" y="${y-Math.max(lp/2,4)}" width="${Math.max(x2-x1+16,mode>=2?140:20)}" height="${Math.max(lp,8)}" fill="transparent"/>`);
      // ラベル
      if(mode>=1){
        const fs=mode===1?10.5:mode===2?13.5:15, tcol=st==="dead"?"#5c6073":"#2b2e35";
        const rightSide=x1>vw-170, lx=rightSide?x1-7:Math.max(x1+7,4);
        let t=`<text x="${lx}" y="${y-(mode===1?3:5)}" font-size="${fs}" fill="${tcol}" opacity="${op}" font-weight="${on?700:500}" class="g-lab"${rightSide?' text-anchor="end"':""}>${esc(n.name)}`;
        if(mode>=2) t+=`<tspan fill="#616779" font-size="${fs-1.5}" font-family="Noto Sans JP,sans-serif">　${fyShort(n.b)}${typeof n.d==="number"?"–"+fyShort(n.d):""}</tspan>`;
        t+=`</text>`;
        if(mode===3) t+=`<text x="${lx}" y="${y+16}"${rightSide?' text-anchor="end"':""} font-size="12" fill="#444a5b" opacity="${op}" class="g-lab">${esc(n.desc)}</text>`;
        lab.push(t);
      }
    });
    // 分野名（左に固定）
    FV.forEach(f=>{
      const y1=syL(f.lane),y2=syL(f.last); if(y2<AX||y1-20>vh)return;
      if(mode===0){const cy=Math.min(Math.max((y1+y2)/2,AX+14),vh-8);
        lab.push(`<text x="10" y="${cy+5}" font-size="14" font-weight="900" font-family="Zen Kaku Gothic New,Noto Sans JP,sans-serif" fill="${f.color}" class="g-lab">${f.name}</text>`);}
      else if(FV.length>1){const yy=Math.min(Math.max(y1,AX+16),y2), bw=f.name.length*13+20, bx=mode>=2?vw-bw-8:4;
        lab.push(`<rect x="${bx}" y="${yy-13}" width="${bw}" height="20" rx="5" fill="#ffffffdd" stroke="${f.color}" stroke-opacity=".6"/><text x="${bx+8}" y="${yy+2}" font-size="12.5" font-weight="700" fill="${f.color}">${f.name}</text>`);}
    });
    // 時間軸（上に固定）
    let grid="", ax=`<rect x="0" y="0" width="${vw}" height="${AX}" fill="#ffffff"/><line x1="0" x2="${vw}" y1="${AX}" y2="${AX}" stroke="var(--line)"/>`;
    ERA.forEach(([nm,a,b])=>{if(a>=YE())return;const x1=Math.max(sx(a),0),x2=Math.min(sx(b),vw);const tw=t=>[...t].reduce((n,c)=>n+(c.charCodeAt(0)>255?12:7.4),0)+8;let t=nm;if(x2-x1<tw(t)){t=nm.replace(/^Type (I{1,3}|IV)へ$/,"$1");if(t===nm||x2-x1<tw(t))return;}ax+=`<text x="${(x1+x2)/2}" y="15" text-anchor="middle" font-size="13" font-weight="900" fill="#2b2e35" font-family="Zen Kaku Gothic New,Noto Sans JP,sans-serif">${t}</text>`;});
    const ua=(0-tx)/kx, ub=(vw-tx)/kx, steps=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000,50000,100000,200000,500000,1e6,2e6,5e6,1e7,2e7,5e7], cand=[];
    SEG.forEach(([a,b,u0,u1])=>{if(u1<ua||u0>ub)return;const ppy=kx*(u1-u0)/(b-a);const step=steps.find(s=>s*ppy>=72)||1e6;const ya=Math.max(a,Yof(ua)),yb=Math.min(b,Yof(ub),EY);for(let y=Math.ceil(ya/step)*step;y<=Math.min(yb,YE());y+=step)if(!cand.includes(y))cand.push(y);});
    cand.sort((p,q)=>p-q);
    let last=-1e9; cand.forEach(y=>{const x=sx(y);if(x<-5||x>vw+5||x-last<50)return;last=x;
      ax+=`<line x1="${x}" x2="${x}" y1="${AX-8}" y2="${AX}" stroke="#616779"/><text x="${x}" y="${AX-12}" text-anchor="middle" font-size="12" fill="#616779" font-family="Noto Sans JP,sans-serif">${fyShort(y)}</text>`;grid+=`<line x1="${x}" x2="${x}" y1="${AX}" y2="${vh}" stroke="#1b21300a"/>`;});
    const defs=`<defs>${F.map(f=>`<linearGradient id="gf-${f.key}" x1="0" x2="1"><stop offset="0" stop-color="${f.color}"/><stop offset=".6" stop-color="${f.color}" stop-opacity=".7"/><stop offset="1" stop-color="${f.color}" stop-opacity="0"/></linearGradient>`).join("")}</defs>`;
    svg.setAttribute("viewBox",`0 0 ${vw} ${vh}`);
    svg.innerHTML=defs+grid+con.join("")+g.join("")+lab.join("")+ax+(FV.length?"":`<text x="${vw/2}" y="${vh/2}" text-anchor="middle" fill="#565d6f" font-size="15" font-family="Zen Kaku Gothic New,Noto Sans JP,sans-serif">この時代にはまだ人類がいないため、系統樹は空です。年表の「地球史」で生命の系統樹を見られます。</text>`);
    document.getElementById("gzoom").textContent=`×${(ky/fit.ky).toFixed(1)}　${["全体","分野","名前","説明"][mode]}表示`;
  }

  // ズーム・パン
  function zoomAt(cx,cy,fx,fy2){
    if(T()){GTREE.stop();GTREE.zoomAt(cx,cy,fx);return;}
    const wx=(cx-tx)/kx, wy=(cy-AX-ty)/ky;
    kx*=fx; ky*=fy2; clamp();
    tx=cx-wx*kx; ty=cy-AX-wy*ky; clamp(); draw();
  }
  cv.addEventListener("wheel",e=>{
    e.preventDefault(); const r=cv.getBoundingClientRect(), cx=e.clientX-r.left, cy=e.clientY-r.top;
    if(e.shiftKey&&T()){const p=GTREE.pos();GTREE.moveTo(p[0]-(e.deltaY||e.deltaX),p[1]);return;}
    if(e.shiftKey){tx-=(e.deltaY||e.deltaX);clamp();draw();return;}
    const f=Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018));
    if(e.altKey) zoomAt(cx,cy,f,1); else zoomAt(cx,cy,f,f);
    document.getElementById("ghint").classList.add("off");
  },{passive:false});
  const ptrs=new Map(); let drag=null, moved=0, pinch=null;
  cv.addEventListener("pointerdown",e=>{
    if(e.target.closest(".gtools,.gpanel"))return;
    cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptrs.size===1){drag={x:e.clientX,y:e.clientY,tx,ty,p:GTREE.pos()};moved=0;}
    if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)};drag=null;}
  });
  // マウスを乗せた葉の名前を出す（押さなくても読める）
  const tip=document.getElementById("gtip");let tq=0;
  const hov=e=>{if(tq)return;tq=requestAnimationFrame(()=>{tq=0;if(!T()||ptrs.size){tip.hidden=true;return;}const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,h=GTREE.hit(x,y,false);cv.style.cursor=h?"pointer":"";
    if(!h||h.t!=="leaf"){tip.hidden=true;return;}tip.innerHTML=`<b>${esc(h.c.nm[h.i])}</b><span>${h.i<h.c.n?LEAF.year(h.c,h.i):"年はわからない（落ち葉）"}・${esc(h.c.name)}</span>`;tip.hidden=false;const w=tip.offsetWidth,t=tip.offsetHeight;tip.style.left=Math.min(vw-w-6,Math.max(4,x+14))+"px";tip.style.top=(y+t+22>vh?y-t-12:y+18)+"px";});};
  cv.addEventListener("pointerleave",()=>{tip.hidden=true;});
  cv.addEventListener("pointermove",e=>{
    if(!ptrs.has(e.pointerId)){if(e.pointerType==="mouse")hov(e);return;}tip.hidden=true; ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=cv.getBoundingClientRect();
      zoomAt((a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top,d/pinch.d,d/pinch.d);pinch.d=d;moved=99;return;}
    if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));
      if(T()){if(moved>=5)GTREE.moveTo(drag.p[0]+dx,drag.p[1]+dy);}else{tx=drag.tx+dx;ty=drag.ty+dy;clamp();draw();}cv.classList.add("dragging");}
  });
  const up=e=>{
    if(!ptrs.has(e.pointerId))return; ptrs.delete(e.pointerId); cv.classList.remove("dragging");
    if(ptrs.size<2)pinch=null;
    if(drag&&moved<5&&e.type==="pointerup"){
      if(T()){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;treeHit(GTREE.hit(x,y,e.pointerType!=="mouse"),x,y);drag=null;return;}
      const el=document.elementFromPoint(e.clientX,e.clientY)?.closest(".g-hit");
      if(el?.dataset.id) select(el.dataset.f,el.dataset.id,false);
      else if(el?.dataset.field) fieldInfo(el.dataset.field);
    }
    drag=null;
  };
  function treeHit(h,x,y){if(!h)return;
    if(h.t==="node"){if(h.n.field)fieldInfo(h.n.fk);else select(h.n.fk,h.n.oid||h.n.id,false);return;}
    if(h.t==="cat"){catInfo(h.c);return;}
    if(h.small){const w=GTREE.scale()[2];GTREE.zoomTo(x,y,Math.max(2.4,Math.min(6,30/w)));return;}
    leafInfo(h.c,h.i);}
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  cv.addEventListener("dblclick",e=>{if(e.target.closest(".gtools,.gpanel"))return;const r=cv.getBoundingClientRect();if(T()){GTREE.zoomTo(e.clientX-r.left,e.clientY-r.top,2.6);return;}zoomAt(e.clientX-r.left,e.clientY-r.top,2,2);});
  cv.addEventListener("keydown",e=>{
    if(e.target!==cv)return; const c=[vw/2,vh/2];
    if(e.key==="+"||e.key==="="){zoomAt(...c,1.4,1.4);} else if(e.key==="-"){zoomAt(...c,1/1.4,1/1.4);}
    else if(T()&&/^Arrow/.test(e.key)){const p=GTREE.pos(),d={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(!d)return;GTREE.moveTo(p[0]+d[0],p[1]+d[1]);}
    else if(e.key==="ArrowLeft"){tx+=60;clamp();draw();} else if(e.key==="ArrowRight"){tx-=60;clamp();draw();}
    else if(e.key==="ArrowUp"){ty+=60;clamp();draw();} else if(e.key==="ArrowDown"){ty-=60;clamp();draw();}
    else return; e.preventDefault();
  });
  document.getElementById("gz-in").onclick=()=>T()?GTREE.zoomTo(vw/2,vh/2,2.2):zoomAt(vw/2,vh/2,1.6,1.6);
  document.getElementById("gz-out").onclick=()=>T()?GTREE.zoomTo(vw/2,vh/2,1/2.2):zoomAt(vw/2,vh/2,1/1.6,1/1.6);
  document.getElementById("gz-fit").onclick=()=>fitFull();
  document.getElementById("gz-civ").onclick=()=>{viewRange(-3500,YE());clamp();draw();};
  {const bt=document.getElementById("gz-scale");const lab=()=>{if(bt)bt.textContent=SCALE==="era"?"目盛り：時代ごと":"目盛り：実際の年数";};lab();
    if(bt)bt.onclick=()=>{const ya=Yof((120-tx)/kx),yb=Yof((vw-30-tx)/kx);SCALE=SCALE==="era"?"real":"era";try{localStorage.setItem("treeScale",SCALE)}catch(e){}mkSeg();measure();viewRange(ya,yb);clamp();lab();draw();};}
  document.getElementById("gz-mod").onclick=()=>{viewRange(1750,YE());clamp();draw();};
  document.getElementById("gz-read").onclick=()=>{if(T()){GTREE.read();return;}const f=(24/RH)/ky;zoomAt(vw/2,vh/2,Math.max(f,1),f);};
  document.getElementById("gz-grow").onclick=()=>{if(!GTREE.has())return;GTREE.home();GTREE.grow(ALL()?12000:9000);};
  load.addEventListener("click",e=>{if(e.target.closest("#gretry"))showTree();});
  {const bt=document.getElementById("gz-shape"),lab=()=>{bt.textContent=T()?"形：木":"形：横の線";document.getElementById("gz-read").textContent=T()?"葉の名前を読む":"名前の大きさに";document.getElementById("v-lineage").dataset.shape=SHAPE;};lab();
    bt.onclick=()=>{const k=sel;SHAPE=T()?"line":"tree";try{localStorage.setItem("treeShape",SHAPE)}catch(e){}lab();GTREE.stop();say("");tok++;fitAll();if(k)select(k.f,k.id,true);};}
  document.getElementById("gdead").addEventListener("change",e=>{showDead=e.target.checked;
    if(sel&&!showDead&&typeof byKey[sel.f].map[sel.id].d==="number"){sel=null;closePanel();}
    build();measure();if(T())fitAll();else{clamp();draw();}});

  const futBox=document.getElementById("gfut");
  function setFut(v){showFut=v;futBox.checked=v;build();measure();if(T()&&GTREE.has())treeSet();}
  futBox.addEventListener("change",()=>{futAuto=false;setFut(futBox.checked);if(sel&&!laneOf[sel.f+":"+sel.id]){sel=null;closePanel();}fitAll();});
  function focusLane(i,year){
    if(T()){const id=tid(sel);whenTree(()=>GTREE.select(id,true));return;}
    const want=26/RH; if(ky<want){const f=want/ky;ky*=f;kx*=f;}
    clamp(); ty=(vh-AX)/2-(i*RH+RH/2)*ky; tx=vw*.3-X0(year)*kx; clamp(); draw();
  }
  // 分野チップ
  const chips=document.getElementById("gchips");
  function renderChips(){chips.innerHTML=`<button class="chip" data-k="all" aria-pressed="${ALL()}"><span class="dot" style="background:conic-gradient(${F.map((f,i)=>`${f.color} 0 ${(i+1)/F.length*360}deg`).join(",")})"></span>すべて</button>`+F.map(f=>`<button class="chip" data-k="${f.key}" aria-pressed="${!ALL()&&only.has(f.key)}"><span class="dot" style="background:${f.color}"></span>${f.name}</button>`).join("");}
  renderChips();
  function setOnly(s){if(!s.size)return;only=s;try{localStorage.setItem("treeField2",s.size>1?"all":[...s][0]);}catch(e){}renderChips();if(sel&&only.size&&!only.has(sel.f)){sel=null;closePanel();}build();fitAll();// 図に重なる幅では、分野を選んだだけでは詳細を出さない（幹の線を押すと出る）
    if(!T()&&matchMedia("(min-width: 1280px)").matches)fieldInfo([...only][0]);else{sel=null;closePanel();draw();}}
  function zoomField(key){const f=byKey[key];if(!f)return;measure();
    const n=f.last-f.lane+1; ky=Math.max((vh-AX-30)/(n*RH),14/RH); kx=Math.max(fit.kx,kx); clamp();
    ty=-(f.lane*RH)*ky+10; tx=110-X0(-300000)*kx; clamp(); fieldInfo(f.key); draw();}
  chips.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.k)setOnly(new Set(b.dataset.k==="all"?EVERY:[b.dataset.k]));});
  window.openTreeField=k=>{setOnly(new Set(k==="all"?EVERY:[k]));};
  // 検索などから葉を開く（その分野か「すべて」の木で、葉まで寄る）
  window.LEAF_SELECT=(c,i)=>{if(!T())document.getElementById("gz-shape").click();if(!only.has(c.fk))setOnly(new Set([c.fk]));sel=null;whenTree(()=>leafInfo(c,i,true));};
  window.TREE_SELECT=(fk,id)=>{const f=byKey[fk];if(!f||!f.map||!f.map[id])return false;if(!only.has(fk))setOnly(new Set([fk]));try{select(fk,id,true);}catch(e){console.warn(e);return false;}return true;};

  // 詳細パネル
  function plate(f,n){
    const seed=[...n.id].reduce((a,c)=>a+c.charCodeAt(0),0);let rings="";
    for(let i=0;i<6;i++){rings+=`<circle cx="${30+((seed*(i+7))%260)}" cy="${20+((seed*(i+11))%110)}" r="${20+((seed*(i+3))%70)}" fill="${f.color}" opacity="${.05+i*.025}"/>`;}
    return `<div class="plate" style="background:linear-gradient(135deg,#fdfeff,#f2f4f9)"><svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice">${rings}
      <text x="16" y="62" fill="${f.color}" font-family="Zen Kaku Gothic New,Noto Sans JP,sans-serif" font-weight="900" font-size="30">${esc(n.name.replace(/（.*?）/,"").slice(0,10))}</text>
      <text x="16" y="88" fill="#1b213099" font-family="Noto Sans JP,sans-serif" font-size="13">${fy(n.b)}〜${typeof n.d==="number"?fy(n.d):n.b>2026.5?"":"現在"}</text></svg>
      <span class="cap">${n.b>2026.5?"想像（"+TYP(n.b)+"の想定）":"図版（写真は下のリンクから）"}</span></div>`;
  }
  /* 葉・枝（種類）の説明 */
  const lb=(c,i,on)=>`<button data-lc="${c.fk}|${c.id}|${i}"${on?' class="on"':""}>${esc(LEAF.name(c.nm[i])[0])}</button>`;
  const lcOf=s=>{const[k,id,i]=s.split("|"),c=(LEAF.get(k)||[]).find(x=>x.id===id);return c&&[c,+i];};
  const SRC=`<p class="note">題名と年は、ウィキペディア日本語版（2023年4月時点）の記事からプログラムで読み取ったものです。年には、まちがいが混じっています。よく知られたもの約6千件は、人の目で見て直しました。</p>`;
  function leafPlate(c,i,p){const[a,b]=LEAF.name(c.nm[i]),fs=Math.max(15,Math.min(30,330/Math.max(8,[...a].reduce((n,q)=>n+(q.charCodeAt(0)>255?1:.55),0))));
    return`<div class="plate" style="background:linear-gradient(135deg,#f6fbff,#eef4ea)"><svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice"><path d="M-6,128C40,120 66,104 84,92" fill="none" stroke="#7a5433" stroke-width="7" stroke-linecap="round"/><path d="M22,84C60,10 226,-2 306,66C240,142 92,152 22,84Z" fill="${p[4]}" stroke="${p[3]}" stroke-width="2.5"/><path d="M30,84C110,78 210,70 300,66M96,80C112,58 130,46 150,38M150,76C170,54 190,46 212,40M110,80C130,98 150,108 172,114M168,74C190,92 208,98 230,100" fill="none" stroke="${p[1]}" stroke-width="1.6"/>
      <text x="164" y="${76+fs*.1}" text-anchor="middle" fill="#1b2130" font-family="Zen Kaku Gothic New,Noto Sans JP,sans-serif" font-weight="900" font-size="${fs}">${esc([...a].slice(0,26).join("")+([...a].length>26?"…":""))}</text><text x="164" y="${100+fs*.1}" text-anchor="middle" fill="${p[3]}" font-weight="700" font-family="Noto Sans JP,sans-serif" font-size="13">${i<c.n?LEAF.year(c,i):"年はわからない"}</text></svg></div>`;}
  const palOf=c=>ALL()?FPAL[c.fk][(c.no||0)%3]:c.pal;
  function leafInfo(c,i,center){sel=null;const f=byKey[c.fk],fall=i>=c.n,y=fall?0:c.yr[i],[a,b]=LEAF.name(c.nm[i]),p=fall?c.dry:palOf(c);
    const same=[];if(!fall)for(let j=0;j<c.n&&same.length<13;j++)if(j!==i&&c.yr[j]===y&&!c.ap[j])same.push(j);
    const oth=fall?"":(LEAF.get(c.fk)||[]).filter(q=>q!==c).map(q=>{const L=[];for(let j=0;j<q.n&&L.length<3;j++)if(q.yr[j]===y&&!q.ap[j])L.push(j);return L.length?`<div><span>${esc(q.name)}</span>${L.map(j=>`<button class="linkbtn" data-lc="${q.fk}|${q.id}|${j}">${esc(LEAF.name(q.nm[j])[0])}</button>`).join("")}</div>`:"";}).filter(Boolean).slice(0,9).join("");
    panel.innerHTML=closeBtn+leafPlate(c,i,p)+`<div class="meta"><span class="pill">葉</span><span style="color:${f.color}">${f.name}</span><span>・${esc(c.name)}</span></div>
      <h3>${esc(a)}</h3><div class="meta num">${b?esc(b)+"　":""}${fall?"年を読み取れなかったので、地面の落ち葉にしています":`${LEAF.year(c,i)}（${LEAF.YT[c.yt]||""}）`}</div>
      <p id="gnote" class="gnote">…</p>
      <div class="photo"><a href="${LEAF.url(c.nm[i])}" target="_blank" rel="noopener">ウィキペディアで読む</a><a href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(c.nm[i])}" target="_blank" rel="noopener">画像検索</a></div>
      ${same.length?`<div><h4>${LEAF.year(c,i)}の「${esc(c.name)}」</h4><div class="lineage">${same.map(j=>lb(c,j)).join("")}</div></div>`:""}
      ${oth?`<div><h4>同じ年に、${f.name}の別の枝では</h4><div class="snap">${oth}</div></div>`:""}
      <div><h4>この枝</h4><div class="lineage"><button data-cat="${c.fk}|${c.id}|0">${esc(c.name)}（${nf(c.n+c.m)}）の枝を見る</button></div></div>${SRC}`;
    openPanel();requestAnimationFrame(()=>panel.scrollTop=0);whenTree(()=>GTREE.leaf(c,i,center));
    LEAF.note(c,i).catch(()=>"").then(t=>{const el=document.getElementById("gnote");if(el&&panel.querySelector("h3")?.textContent===a)el.textContent=t||"（短い説明はありません。ウィキペディアの記事で読めます）";});}
  function catInfo(c){sel=null;const f=byKey[c.fk],p=palOf(c),bk=[[-1e9,500,"〜500年"],[500,1500,"〜1500"],[1500,1800,"〜1800"],[1800,1900,"〜1900"],[1900,1950,"〜1950"],[1950,1980,"〜1980"],[1980,2000,"〜2000"],[2000,2027,"〜2023"]].map(([a,b,t])=>[t,c.ys.reduce((n,y)=>n+(y>=a&&y<b),0)]).filter(([,v],i,A)=>v||A.slice(0,i).some(q=>q[1])),mx=Math.max(...bk.map(b=>b[1]),1),fst=[];for(let i=0;i<c.n;i++)if(c.yr[i]<=(c.ys[Math.min(c.n-1,9)]))fst.push(i);fst.sort((a,b)=>c.yr[a]-c.yr[b]);
    panel.innerHTML=closeBtn+`<div class="meta"><span class="pill" style="color:${p[3]};border-color:${p[2]}">枝</span><span style="color:${f.color}">${f.name}</span></div><h3>${esc(c.name)}</h3><p>葉 ${nf(c.n)}枚${c.m?`＋年がわからない落ち葉 ${nf(c.m)}枚`:""}。葉の高さは、${LEAF.YT[c.yt]||"年"}です。</p>
      <div class="lineage"><button data-zcat="${c.fk}|${c.id}|0">この枝に寄る</button>${ALL()?`<button data-only="${c.fk}">${f.name}の木だけを見る</button>`:""}</div>
      <div><h4>時代ごとの葉の数</h4><div class="counts">${bk.map(([t,v])=>`<div><b>${nf(v)}</b><i style="height:${6+v/mx*40}px;background:${p[2]}"></i><span>${t}</span></div>`).join("")}</div></div>
      <div><h4>よく話題になるもの</h4><div class="lineage">${Array.from({length:Math.min(36,c.n)},(_,i)=>lb(c,i)).join("")}</div></div>
      ${fst.length?`<div><h4>いちばん古いもの</h4><div class="lineage">${fst.slice(0,10).map(i=>lb(c,i).replace("</button>",`<small> ${fyShort(c.yr[i])}</small></button>`)).join("")}</div></div>`:""}
      ${c.m?`<div><h4>落ち葉（年がわからないもの）</h4><div class="lineage">${Array.from({length:Math.min(24,c.m)},(_,i)=>lb(c,c.n+i)).join("")}</div></div>`:""}${SRC}`;
    openPanel();requestAnimationFrame(()=>panel.scrollTop=0);whenTree(()=>GTREE.leaf(null));}
  function allInfo(){const mx=Math.max(...F.map(f=>LEAF.count(f.key)));panel.innerHTML=closeBtn+`<div class="meta"><span class="pill">すべて</span></div><h3>人類の系統樹</h3><p>16分野の歩みを1本の木にまとめたものです。節目の要素 ${nf(F.reduce((a,f)=>a+f.nodes.length,0))}と、調べた・発明した・楽しんだことの葉 ${nf(LEAF.count())}枚、年がわからない落ち葉 ${nf(LEAF.count(null,1))}枚。</p>
      <div class="gfl">${F.map(f=>`<button data-only="${f.key}"><span>${f.name}</span><i style="width:${LEAF.count(f.key)/mx*100}%;background:${f.color}"></i><b>${nf(LEAF.count(f.key))}</b></button>`).join("")}</div>${SRC}`;openPanel();sel=null;draw();}
  function openPanel(){panel.hidden=false;document.querySelector('.gwrap').classList.add('open');}
  function closePanel(){panel.hidden=true;document.querySelector('.gwrap').classList.remove('open');}
  const closeBtn=`<button class="gclose" data-close="1" aria-label="閉じる">×</button>`;
  function select(fk,id,center){
    if(byKey[fk].map[id].b>2026.5&&!showFut)setFut(true);sel={f:fk,id}; const f=byKey[fk], n=f.map[id], st=status(n), [sl,sc]=STAT[st];
    const anc=ancestors(f,id), kids=f.nodes.filter(x=>x.p===id).sort((a,b)=>a.b-b.b), to=n.to?f.map[n.to]:null;
    const from=f.nodes.filter(x=>x.to===id);
    const y=Math.max(n.b,-300000);
    const snap=F.filter(o=>o.key!==fk).map(o=>{const list=o.nodes.filter(x=>aliveAt(x,y)).sort((a,b)=>b.b-a.b).slice(0,3);
      return list.length?`<div><span>${o.name}</span>${list.map(x=>`<button class="linkbtn" data-f="${o.key}" data-id="${x.id}">${esc(x.name)}</button>`).join("")}</div>`:"";}).join("");
    const q=encodeURIComponent(n.name.replace(/（.*?）/g,""));
    const btn=(fkey,x)=>`<button data-f="${fkey}" data-id="${x.id}" class="${typeof x.d==="number"?"linkbtn dead":""}">${esc(x.name)}</button>`;
    panel.innerHTML=closeBtn+plate(f,n)+`
      <div class="meta"><span class="pill ${sc}">${sl}</span>${n.b>2026.5?'<span class="pill fut">'+TYP(n.b)+'の想定</span>':""}${(n.desc||"").match(/^【(.+?)】/)?`<span class="pill wl wl-${(n.desc.match(/^【(.+?)】/)[1])}">世界線：${n.desc.match(/^【(.+?)】/)[1]}</span>`:""}<span style="color:${f.color}">${f.name}</span><span>・${eraOf(n.b)}に誕生</span></div>
      <h3>${esc(n.name)}</h3>
      <div class="meta num">${fy(n.b)} 〜 ${typeof n.d==="number"?fy(n.d)+"に消滅":n.d==="f"?"現在（衰退中）":n.b>2026.5?"（続く）":"現在"}</div>
      <p>${esc((n.desc||"").replace(/^【.+?】/,""))}</p>
      ${INVD[fk+":"+id]?`<div class="invbox"><b>◆ 暮らしを変えた発明</b><p>${esc(INVD[fk+":"+id].d)}</p><p class="without"><span>なかったら</span>　${esc(INVD[fk+":"+id].w)}</p></div>`:""}
      ${to?`<div><h4>合流した先（後継）</h4><div class="lineage">${btn(fk,to)}</div></div>`:""}
      ${from.length?`<div><h4>ここに合流した要素</h4><div class="lineage">${from.map(x=>btn(fk,x)).join("")}</div></div>`:""}
      <div><h4>系譜</h4><div class="lineage"><span style="color:var(--muted)">人類 → ${f.name} →</span>${anc.map((a,i)=>(i?"<span>→</span>":"")+btn(fk,a)).join("")}</div></div>
      ${kids.length?`<div><h4>ここから分かれた要素（${kids.length}）</h4><div class="lineage">${kids.map(k=>btn(fk,k)).join("")}</div></div>`:""}
      <div><h4>${fy(y)}ごろ、他の分野では</h4><div class="snap">${snap||"<div>この時代の記録はまだ少ない</div>"}</div></div>
      ${n.b>2026.5?`<p class="note">2026年より先の要素は、いまの社会・技術からの延長として想像した「${TYP(n.b)}の想定」です。点線で表示しています。世界線（協調・分断・加速・再建・宇宙）が違う枝は、同時に起きるとは限らない「ありうる未来の分岐」です。</p>`:`<div><h4>写真を見る（外部サイト）</h4><div class="photo">
        <a href="https://ja.wikipedia.org/w/index.php?search=${q}" target="_blank" rel="noopener">Wikipediaで調べる</a>
        <a href="https://www.google.com/search?tbm=isch&q=${q}" target="_blank" rel="noopener">画像検索</a></div></div>`}`;
    openPanel(); requestAnimationFrame(()=>panel.scrollTop=0);
    const li=laneOf[fk+":"+id]; if(center&&li!==undefined) focusLane(li,n.b); else draw();
  }
  function fieldInfo(fk){
    const f=byKey[fk], pts=[["先史末",-3500],["古代末",500],["中世末",1450],["近世末",1760],["近代末",1945],["現在",2026]];
    const vals=pts.map(([l,y])=>[l,f.nodes.filter(n=>aliveAt(n,y-.5)).length]), max=Math.max(...vals.map(v=>v[1]),1);
    const dead=f.nodes.filter(n=>typeof n.d==="number");
    panel.innerHTML=closeBtn+`<div class="meta"><span class="pill" style="color:${f.color};border-color:${f.color}">分野</span></div><h3>${f.name}</h3>
      ${PAGE[fk]?`<p>${PAGE[fk].lead}</p><div class="stats">${PAGE[fk].stats.map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join("")}</div><ul class="fpts">${PAGE[fk].pts.map(p=>`<li>${p}</li>`).join("")}</ul>`:""}
      <p>${LEAF.count(fk)?`葉 ${nf(LEAF.count(fk))}枚${LEAF.count(fk,1)?`と落ち葉 ${nf(LEAF.count(fk,1))}枚`:""}。`:""}節目の要素は${f.nodes.length}。いま現役なのは${f.nodes.filter(n=>typeof n.d!=="number").length}、消えたのは${dead.length}。</p>
      ${ALL()?`<div class="lineage"><button data-only="${fk}">${f.name}の木だけを見る</button></div>`:""}
      ${(LEAF.get(fk)||[]).length?`<div><h4>枝の種類</h4><div class="lineage">${LEAF.get(fk).map(c=>`<button data-cat="${c.fk}|${c.id}|0">${esc(c.name)}<small> ${nf(c.n+c.m)}</small></button>`).join("")}</div></div>`:""}
      <div><h4>時代ごとの要素数</h4><div class="counts">${vals.map(([l,v])=>`<div><b>${v}</b><i style="height:${6+v/max*40}px;background:${f.color}"></i><span>${l}</span></div>`).join("")}</div></div>
      <div><h4>根（最初の要素）</h4><div class="lineage">${f.nodes.filter(n=>!n.p).map(n=>`<button data-f="${fk}" data-id="${n.id}">${esc(n.name)}</button>`).join("")}</div></div>
      ${f.nodes.some(n=>INVD[fk+":"+n.id])?`<div><h4>◆ 暮らしを変えた発明</h4><div class="lineage">${f.nodes.filter(n=>INVD[fk+":"+n.id]).map(n=>`<button data-f="${fk}" data-id="${n.id}">${esc(n.name)}</button>`).join("")}</div></div>`:""}
      ${dead.length?`<div><h4>消えた要素</h4><div class="lineage">${dead.map(n=>`<button data-f="${fk}" data-id="${n.id}" class="linkbtn dead">${esc(n.name)}</button>`).join("")}</div></div>`:""}`;
    openPanel(); sel=null; draw();
  }
  panel.addEventListener("click",e=>{
    if(e.target.closest("[data-close]")){closePanel();sel=null;if(T()&&GTREE.has())GTREE.leaf(null);draw();return;}
    const q=e.target.closest("[data-lc],[data-cat],[data-zcat],[data-only]");if(q){const d=q.dataset;if(d.only){setOnly(new Set([d.only]));return;}const r=lcOf(d.lc||d.cat||d.zcat);if(!r)return;if(d.lc)leafInfo(r[0],r[1],true);else{if(d.cat)catInfo(r[0]);GTREE.toCat(r[0]);}return;}
    const b=e.target.closest("button[data-id]"); if(b) select(b.dataset.f,b.dataset.id,true);
  });

  new ResizeObserver(()=>{const first=!vw, wasFitY=ky<=fit.ky*1.02, kk=kx/Math.max(1,vw), tt=tx/Math.max(1,vw);if(measure()===false)return;if(first)fitAll();else if(T()){GTREE.size(vw,vh);GTREE.refit();draw();}else{kx=kk*vw;tx=tt*vw;if(wasFitY){ky=fit.ky;}clamp();draw();}}).observe(cv);
  window.addEventListener("k-year",()=>{applyEra();const fut=typeof window.KYEAR==="number"&&window.KYEAR>2026;if(fut&&!showFut){futAuto=true;showFut=futBox.checked=true;}else if(!fut&&futAuto){futAuto=false;showFut=futBox.checked=false;}build();fitAll();});
})();
