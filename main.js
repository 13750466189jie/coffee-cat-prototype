
const APPS = [];
const $ = s => document.querySelector(s);
let phoneApp=null, deskApp=null, floatCat=null;

function fit(){
  const ph = $("#phone"); if(ph){ const s = Math.min(1, (window.innerHeight-40)/844); ph.style.transform="scale("+s+")"; }
  const d = $("#desktop"); if(d){ const s = Math.min(1, (window.innerHeight-30)/900, (window.innerWidth-30)/1440); d.style.transform="scale("+s+")"; }
}
window.addEventListener("resize", fit);

function show(which){
  $("#launcher").style.display = which==="launch"?"flex":"none";
  $("#phoneWrap").style.display = which==="phone"?"flex":"none";
  $("#deskWrap").style.display = which==="desk"?"flex":"none";
  if(which==="phone" && !phoneApp){ phoneApp = new App($("#phoneScreen"), "phone"); APPS.push(phoneApp); CCAudio.mountPill($("#phoneScreen")); }
  if(which==="desk"){ setupDesk(); }
  if(which!=="launch"){ if(phoneApp && which==="phone") phoneApp.render(); if(deskApp && which==="desk") deskApp.render(); }
  fit();
  location.hash = which;
}
function deskBg(){
  return '<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%"><defs><linearGradient id="dsky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3356"/><stop offset=".5" stop-color="#7a5560"/><stop offset="1" stop-color="#d99a62"/></linearGradient></defs><rect width="1440" height="900" fill="url(#dsky)"/><circle cx="1120" cy="260" r="120" fill="#ffd9a0" opacity=".55"/><path d="M0 620 Q300 500 620 600 T1440 560 L1440 900 L0 900Z" fill="#3b3040" opacity=".7"/><path d="M0 720 Q400 640 800 720 T1440 700 L1440 900 L0 900Z" fill="#2a2230" opacity=".8"/></svg>';
}
function setupDesk(){
  $("#deskbg").innerHTML = deskBg();
  if(!deskApp){
    deskApp = new App($("#deskMain"), "desktop"); APPS.push(deskApp); CCAudio.mountPill($(".dtab"), "inline");
    floatCat = new Cat($("#floatCatBody"), {coat:S.coat, acc:S.acc}); window.fcInstance = floatCat;
    floatCat.onSay = t => floatSay(t);
    floatCat.onPet = ()=>{ floatSay("呼噜～"); floatCat.hearts(); };
    setupFloatDrag();
    $("#deskWidget").onclick=()=>{ $("#deskWin").style.display="flex"; deskApp.go("home"); };
    $("#appIcon").onclick = $("#dockApp").onclick = ()=>{ $("#deskWin").style.display="flex"; };
    $("#winClose").onclick=()=>{ $("#deskWin").style.display="none"; };
    $("#deskBackSel").onclick=()=>show("launch");
  }
  refreshDeskChrome();
}
function floatSay(t){ const b=$("#fcBubble"); b.textContent=t; b.classList.add("show"); clearTimeout(b._t); b._t=setTimeout(()=>b.classList.remove("show"),2400); }
function setupFloatDrag(){
  const f=$("#floatCat"), menu=$("#floatMenu"); let drag=false, ox=0, oy=0, moved=false;
  f.style.right="30px"; f.style.bottom="90px";
  f.addEventListener("pointerdown", e=>{ drag=true; moved=false; const r=f.getBoundingClientRect(), d=$("#desktop").getBoundingClientRect(), sc=d.width/1440; ox=(e.clientX-r.left)/sc; oy=(e.clientY-r.top)/sc; f.dataset.sx=e.clientX; });
  window.addEventListener("pointermove", e=>{ if(!drag) return; const d=$("#desktop").getBoundingClientRect(), sc=d.width/1440; if(Math.abs(e.clientX-(+f.dataset.sx))>4) moved=true; if(!moved) return; f.style.left=((e.clientX-d.left)/sc-ox)+"px"; f.style.top=((e.clientY-d.top)/sc-oy)+"px"; f.style.right="auto"; f.style.bottom="auto"; });
  window.addEventListener("pointerup", ()=>{ drag=false; });
  f.addEventListener("contextmenu", e=>{ e.preventDefault(); const d=$("#desktop").getBoundingClientRect(), sc=d.width/1440; menu.style.display="flex"; menu.style.left=((e.clientX-d.left)/sc)+"px"; menu.style.top=((e.clientY-d.top)/sc)+"px"; });
  menu.querySelectorAll("button").forEach(b=>b.onclick=()=>{ menu.style.display="none"; const a=b.dataset.a;
    if(a==="feed"){ if(S.stage!=="idle"){ CCAudio.sfx("error"); floatSay("现在还不能喂哦"); return; } if(S.cherries<=0){ CCAudio.sfx("error"); floatSay("咖啡果用完了"); return;} if(!S.onboarded){ CCAudio.sfx("error"); floatSay("先打开咖啡猫领养我吧"); return;}
      floatSay("好甜！"); floatCat.eat().then(()=>{ S.cherries--; S.feeds++; S.fedAmount=FEED_G; S.stage="digesting"; S.digestStart=Date.now(); logIt("在电脑桌面喂了 "+FEED_G+" g 咖啡果（演示量）"); save(); syncAll(); }); }
    if(a==="pet"){ floatCat.pet(2); floatCat.hearts(); }
    if(a==="open"){ $("#deskWin").style.display="flex"; }
    if(a==="hide"){ f.style.display="none"; }
  });
  document.addEventListener("click", e=>{ if(!menu.contains(e.target)) menu.style.display="none"; });
  $("#trayIcon").onclick=()=>{ f.style.display=""; $("#deskWin").style.display = $("#deskWin").style.display==="none" ? "flex":"none"; };
}
function refreshDeskChrome(){
  if(!deskApp) return;
  // 侧边栏
  const side=$("#deskSide");
  const items = S.onboarded ? NAVS.concat([["style","外观与猫窝",""]]) : [];
  side.innerHTML = '<div style="display:flex;align-items:center;gap:10px;padding:6px 10px 14px"><div style="width:36px;height:40px" id="sideCat"></div><div><div style="font-weight:700">'+esc(S.onboarded?S.name:"咖啡猫")+'</div><div class="muted" style="font-size:11px">'+(S.onboarded?deskApp.stateText():"尚未领养")+'</div></div></div>'
    + items.map(n=>'<button class="sitem '+(deskApp.view===n[0]||(n[0]==="trace"&&deskApp.view==="order")||(n[0]==="ledger"&&(deskApp.view==="ship"||deskApp.view==="gift"))?"on":"")+'" data-v="'+n[0]+'">'+(n[2]?'<span style="width:20px;height:20px;display:inline-flex">'+n[2]+'</span>':'<span style="width:20px;text-align:center">✦</span>')+n[1]+'</button>').join("")
    + '<div style="flex:1"></div><div class="muted" style="padding:10px;font-size:11px">演示原型 · 换算为估算</div>';
  side.querySelectorAll(".sitem").forEach(b=>b.onclick=()=>deskApp.go(b.dataset.v));
  const sc=$("#sideCat"); if(sc) sc.innerHTML = catSVG({coat:S.coat, acc:S.acc});
  // 小组件
  const pct=Math.min(1,S.ledger/tgt());
  $("#deskWidget").innerHTML = '<div class="row"><b style="font-size:14px">咖啡猫'+(S.onboarded?" · "+esc(S.name):"")+'</b><span class="muted" style="font-size:11px">小组件</span></div>'
    + '<div style="display:flex;gap:10px;align-items:center;margin-top:8px"><div style="width:70px;height:80px">'+catSVG({coat:S.coat, acc:S.acc})+'</div><div style="flex:1"><div style="font-size:12px;color:#6b5646">'+(S.onboarded?deskApp.stateText():"点我开始")+'</div><div class="serif" style="font-size:22px;font-weight:700">'+fmt(S.ledger)+' g</div><div style="height:6px;background:#eadfce;border-radius:4px;overflow:hidden"><div style="height:100%;width:'+(pct*100)+'%;background:linear-gradient(90deg,#c98a4b,#c8372d)"></div></div><div class="muted" style="font-size:11px;margin-top:3px">门槛 '+tgt()+' g（演示）</div></div></div>';
  // 悬浮猫外观同步
  if(floatCat && (floatCat.opts.coat!==S.coat || floatCat.opts.acc!==S.acc)){ const el=$("#floatCatBody"); floatCat = new Cat(el, {coat:S.coat, acc:S.acc}); window.fcInstance=floatCat; floatCat.onSay=t=>floatSay(t); floatCat.onPet=()=>{floatSay("呼噜～"); floatCat.hearts();}; }
  if(floatCat) floatCat.digesting = S.stage==="digesting";
  const st = S.stage==="digesting"?"消化中":S.stage==="ready"?"有产出":S.orders.some(o=>o.status!=="done")?"寄送中":"咖啡猫";
  $("#trayTxt").textContent = st;
  const d=new Date(); $("#deskClock").textContent=(d.getMonth()+1)+"月"+d.getDate()+"日 "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
}
function refreshIsland(){
  const isl=$("#island"), t=$("#islandTxt"); if(!isl) return;
  let txt="";
  if(S.onboarded){
    if(S.stage==="digesting") txt="消化中…";
    else if(S.stage==="ready") txt="有新产出";
    else { const o=(S.buys||[]).slice(-1)[0]; if(o && o.shipReq && o.pool==="formed" && o.status!=="done" && !o.after) txt="物流："+SHOPX.STAGES[o.step][0]; else if(S.ledger>=tgt()) txt="可寄送"; }
  }
  t.textContent=txt; isl.classList.toggle("wide", !!txt);
}
window.onAppRender = function(app){ refreshDeskChrome(); refreshIsland();
  if(app && app.root && app.root.offsetParent!==null) CCAudio.setMood(CCAudio.moodFor(app.view, S.night));   // 背景音乐随场景切换：白天 / 夜晚 / 工坊
};
window.onStateChange = function(){ refreshDeskChrome(); refreshIsland(); };

$("#goPhone").onclick=()=>show("phone");
$("#goDesk").onclick=()=>show("desk");
$("#pHome").onclick=()=>show("launch");
$("#pDesk").onclick=()=>show("desk");
$("#pAdd").onclick=()=>{ S.ledger+=15; save(); syncAll(); };
$("#resetBtn").onclick=()=>{ resetAll(); APPS.forEach(a=>{a.view="splash"; a.render();}); };
new Cat($("#launchCat"), {coat:"classic"});
CCAudio.mountPill($("#launcher"), "fixedtr");
const h = location.hash.replace("#","");
show(["phone","desk"].includes(h)?h:"launch");
