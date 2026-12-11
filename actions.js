
function nowStr(){ const d=new Date(); return (d.getMonth()+1)+"月"+d.getDate()+"日 "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }
function syncAll(except){ APPS.forEach(a=>{ if(a!==except) a.render(); }); if(window.onStateChange) window.onStateChange(); }
function logIt(t,d,k){ S.log.push({t, d:d||nowStr(), k}); if(S.log.length>60) S.log.shift(); }

App.prototype.after = function(){
  const V = this.views, self = this;
  V.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>this.go(b.dataset.go));
  V.querySelectorAll("[data-order]").forEach(b=>b.onclick=()=>{ this.orderId=b.dataset.order; this.go("order"); });
  V.querySelectorAll(".miniCat").forEach(el=>{ new Cat(el, {coat:el.dataset.coat, acc:"none"}); });
  const v = this.view;

  if(v==="splash"){
    const c = this.mountCat("#splashCat"); c.sleep=false;
    V.querySelector("#startBtn").onclick=()=>this.go("pick");
  }
  if(v==="pick"){
    const keys = Object.keys(COATS); let i = Math.max(0, keys.indexOf(S.coat));
    const draw = ()=>{ S.coat = keys[i]; const el = V.querySelector("#pickCat"); el.style.transform="scale(.96)"; setTimeout(()=>el.style.transform="",180);
      this.mountCat("#pickCat"); V.querySelector("#coatName").textContent = COATS[S.coat].name;
      V.querySelector("#dots").innerHTML = keys.map((k,j)=>'<span style="width:'+(j===i?20:8)+'px;height:8px;border-radius:6px;background:'+(j===i?"#4a2f21":"#d8c7b2")+';transition:all .3s"></span>').join(""); };
    draw();
    V.querySelector("#prevC").onclick=()=>{ i=(i+keys.length-1)%keys.length; draw(); };
    V.querySelector("#nextC").onclick=()=>{ i=(i+1)%keys.length; draw(); };
    V.querySelector("#pickOk").onclick=()=>{ save(); this.go("name"); };
  }
  if(v==="name"){
    const c = this.mountCat("#nameCat");
    const inp = V.querySelector("#nameInput"); inp.oninput=()=>{ c.t.ear=1; setTimeout(()=>c.t.ear=0,200); };
    V.querySelector("#nameOk").onclick=()=>{ S.name = inp.value.trim()||"Kopi"; S.onboarded=true; save(); syncAll(this); this.go("home"); setTimeout(()=>this.say("你好，我是"+S.name+"！"), 500); };
  }
  if(v==="home"){
    const c = this.mountCat("#homeCat");
    c.onSay = t=>this.say(t); c.onPet = ()=>{ this.say(["呼噜呼噜…","好舒服～","再摸摸嘛"][Math.floor(Math.random()*3)]); c.hearts(); };
    c.onTap = ()=>{ if(S.stage==="idle" && S.feeds>0) this.say("要不要再喂我一颗？"); };
    if(S.stage==="digesting"){ c.digesting=true; this.runDigest(c); }
    if(S.stage==="ready"){
      const p = V.querySelector("#poop"); if(p) p.onclick=()=>this.collect(p);
    }
    V.querySelector("#nightBtn").onclick=()=>{ S.night=!S.night; save(); syncAll(); };
    V.querySelector("#styleBtn").onclick=()=>this.go("style");
    V.querySelector("#ringBtn").onclick=()=>this.go("ledger");
    const ch = V.querySelector("#cherry");
    if(ch){
      let sx=0, sy=0, drag=false, moved=false;
      ch.addEventListener("pointerdown", e=>{ drag=true; moved=false; sx=e.clientX; sy=e.clientY; ch.setPointerCapture(e.pointerId); ch.style.transition="none"; c.t.ear=1; });
      ch.addEventListener("pointermove", e=>{ if(!drag) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(Math.abs(dx)+Math.abs(dy)>6) moved=true; ch.style.transform="translate("+dx+"px,"+dy+"px) scale(1.1)"; });
      ch.addEventListener("pointerup", e=>{ if(!drag) return; drag=false; ch.style.transition="";
        const catR = V.querySelector("#homeCat").getBoundingClientRect();
        const over = e.clientX>catR.left && e.clientX<catR.right && e.clientY>catR.top && e.clientY<catR.bottom;
        c.t.ear=0;
        if(!moved || over){ this.feed(ch, c); } else { ch.style.transform=""; }
      });
    }
  }
  if(v==="process"){
    const pc = V.querySelector("#procCat") || V.querySelector("#procCatEmpty"); if(pc) new Cat(pc, {coat:S.coat, acc:S.acc});
    const b = S.batches[0]; if(!b) return;
    const area = V.querySelector("#procArea"); const k = STEPS[b.step].k;
    const done = ()=>this.nextStep();
    V.querySelector("#autoBtn").onclick=()=>{ this.toast("猫管家已帮你完成「"+STEPS[b.step].n+"」"); done(); };
    if(k==="collect"){ area.querySelector("#collectPile").onclick=()=>{ const g=area.querySelector("#collectPile"); g.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"translateY(-20px) scale(.6)",opacity:0}],{duration:500,fill:"forwards"}); setTimeout(done,480); }; }
    if(k==="wash"){
      let prog=b.prog||0, last=null;
      const setP=()=>{ const d=area.querySelector("#dirt"); if(d) d.style.opacity=Math.max(0,.8-prog/100); const t=area.querySelector("#washPct"); if(t) t.textContent=Math.round(prog)+"%"; };
      setP();
      area.addEventListener("pointermove", e=>{ if(e.buttons===0 && e.pointerType!=="touch") { last=null; return;} if(last!==null){ prog += Math.abs(e.clientX-last)*.25; } last=e.clientX; b.prog=prog; setP();
        if(Math.random()<.3){ const w=document.createElement("div"); w.style.cssText="position:absolute;width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.8);left:"+(e.clientX-area.getBoundingClientRect().left)+"px;top:"+(e.clientY-area.getBoundingClientRect().top)+"px;pointer-events:none"; area.appendChild(w); w.animate([{transform:"scale(.4)",opacity:.9},{transform:"translateY(-20px) scale(1.6)",opacity:0}],{duration:600}).onfinish=()=>w.remove(); }
        if(prog>=100){ b.prog=0; done(); } });
      area.addEventListener("pointerdown", e=>{ last=e.clientX; });
    }
    if(k==="dry"){
      let prog=b.prog||0; const t=area.querySelector("#dryPct"); if(t) t.textContent=Math.round(prog)+"%";
      const tick=setInterval(()=>{ if(!area.isConnected){clearInterval(tick);return;} prog+=4; b.prog=prog; const t=area.querySelector("#dryPct"); if(t) t.textContent=Math.min(100,Math.round(prog))+"%";
        area.querySelectorAll("#dryBeans .bean .beanbody").forEach(e=>e.setAttribute("fill", prog>50?"#a1764a":"#c9a36a"));
        if(prog>=100){ clearInterval(tick); b.prog=0; done(); } },300);
      area.onclick=()=>{ area.querySelectorAll("#dryBeans .bean").forEach(g=>g.animate([{transform:g.getAttribute("transform")},{transform:g.getAttribute("transform")+" translate(0 -8px) rotate(20)"},{transform:g.getAttribute("transform")}],{duration:450})); prog+=6; };
    }
    if(k==="hull"){
      let n=0; const beans=[...area.querySelectorAll("#hullBeans .bean")];
      beans.forEach(g=>{ g.style.cursor="pointer"; g.onclick=()=>{ if(g.dataset.done) return; g.dataset.done=1; n++; g.querySelector(".beanbody").animate([{transform:"scale(1)"},{transform:"scale(1.25, .8)"},{transform:"scale(1)"}],{duration:300}); g.querySelector(".beanbody").setAttribute("fill","#9fb37a"); V.querySelector("#hullPct").textContent=n+"/12"; if(n>=beans.length) setTimeout(done,350); }; });
    }
    if(k==="sort"){
      const beans=[...area.querySelectorAll("#sortBeans .bean")]; const defects=beans.filter((g,i)=>i%5===3); let n=0;
      defects.forEach(g=>{ g.style.cursor="grab"; let sx=0,sy=0,drag=false;
        g.addEventListener("pointerdown", e=>{ drag=true; sx=e.clientX; sy=e.clientY; g.setPointerCapture(e.pointerId); });
        g.addEventListener("pointermove", e=>{ if(!drag) return; g.style.transform="translate("+(e.clientX-sx)+"px,"+(e.clientY-sy)+"px)"; });
        g.addEventListener("pointerup", e=>{ if(!drag) return; drag=false; if(e.clientX-sx>60){ g.style.transition="all .3s"; g.style.opacity=.0; n++; if(n>=defects.length) setTimeout(done,350);} else g.style.transform=""; });
      });
    }
    if(k==="roast"){
      let prog=b.prog||0, holding=false, iv=null;
      const upd=()=>{ const t=area.querySelector("#roastPct"); if(t) t.textContent=Math.round(prog)+"%"; const col = prog<30?"#9fb37a":prog<60?"#c9a85a":prog<85?"#9a6236":"#5a3826"; area.querySelectorAll(".rbean").forEach(e=>e.setAttribute("fill",col)); };
      upd();
      const start=()=>{ holding=true; iv=setInterval(()=>{ prog+=2.5; b.prog=prog; upd(); if(Math.random()<.4){ const st=document.createElement("div"); st.style.cssText="position:absolute;width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.55);left:"+(40+Math.random()*20)+"%;top:40%;pointer-events:none"; area.appendChild(st); st.animate([{transform:"translateY(0) scale(1)",opacity:.6},{transform:"translateY(-70px) scale(2.2)",opacity:0}],{duration:1200}).onfinish=()=>st.remove(); } if(prog>=100){ stop(); b.prog=0; setTimeout(done,300);} },80); };
      const stop=()=>{ holding=false; clearInterval(iv); };
      area.addEventListener("pointerdown", start); area.addEventListener("pointerup", stop); area.addEventListener("pointerleave", stop);
    }
    if(k==="pack"){
      V.querySelector("#packBtn").onclick=()=>{ const bag=area.querySelector("#bag"); bag.animate([{transform:"translate(170px 160px) scale(1)"},{transform:"translate(170px 150px) scale(1.06)"},{transform:"translate(170px 160px) scale(1)"}],{duration:500}); setTimeout(()=>this.finishBatch(b),450); };
    }
  }
  if(v==="ledger"){
    const sb=V.querySelector("#shipBtn"); if(sb && S.ledger>=TH) sb.onclick=()=>this.go("ship");
  }
  if(v==="ship" || v==="gift"){
    V.querySelector("#submitShip").onclick=()=>{
      const name=V.querySelector("#rName").value.trim(), phone=V.querySelector("#rPhone").value.trim(), addr=V.querySelector("#rAddr").value.trim();
      if(!name||!phone||addr.length<6){ this.toast("地址信息不完整，请检查后再提交"); return; }
      if(S.ledger<TH){ this.toast("还没有达到寄送门槛"); return; }
      const gift = v==="gift"; const msgEl=V.querySelector("#rMsg");
      S.ledger -= TH;
      const id = "CC"+String(Date.now()).slice(-6);
      const o = {id, grams:TH, gift, name, phone, addr, msg: msgEl?msgEl.value:"", step:0, status:"shipping", times:[nowStr()]};
      S.orders.push(o); if(gift) S.gifts.push({to:name, d:nowStr()});
      logIt("申请寄送 "+TH+" g"+(gift?"（礼赠）":""), nowStr());
      save(); this.orderId=id; syncAll(this); this.go("order"); this.toast("已提交，开始备货");
    };
  }
  if(v==="order"){
    const o = S.orders.find(x=>x.id===this.orderId) || S.orders[S.orders.length-1]; if(!o) return;
    const nx=V.querySelector("#logiNext"); if(nx) nx.onclick=()=>{ o.step=Math.min(LOGI.length-1,o.step+1); o.times[o.step]=nowStr(); save(); syncAll(this); this.render(); };
    const cr=V.querySelector("#confirmRecv"); if(cr) cr.onclick=()=>{ o.status="done"; logIt("订单 "+o.id+" 已确认收货"); save(); syncAll(this); this.render(); this.toast("收货完成，可以继续养成"); };
    const rb=V.querySelector("#reportBtn"); if(rb) rb.onclick=()=>{ o.reported=true; save(); this.render(); };
  }
  if(v==="social"){
    const ib=V.querySelector("#inviteBtn"); if(ib) ib.onclick=()=>{ const names=[{n:"阿哲",c:"charcoal"},{n:"Mia",c:"cream"}]; S.coMembers.push(names[S.coMembers.length]); logIt(S.coMembers[S.coMembers.length-1].n+" 加入合养"); save(); syncAll(this); this.render(); this.toast("已邀请好友加入合养（演示）"); };
    const ff=V.querySelector("#friendFeed"); if(ff) ff.onclick=()=>{ if(S.stage!=="idle"){ this.toast("它正在消化或有产出待处理"); return; } this.feedByFriend(); };
    const gb=V.querySelector("#giftBtn"); if(gb && S.ledger>=TH) gb.onclick=()=>this.go("gift");
  }
  if(v==="style"){
    V.querySelectorAll(".coatPick").forEach(b=>b.onclick=()=>{ S.coat=b.dataset.c; save(); syncAll(); });
    V.querySelectorAll(".accPick").forEach(b=>b.onclick=()=>{ S.acc=b.dataset.a; save(); syncAll(); });
    V.querySelectorAll(".nestPick").forEach(b=>b.onclick=()=>{ S.nest=b.dataset.n; save(); syncAll(); });
  }
};

App.prototype.feed = async function(ch, c, byFriend){
  if(S.cherries<=0){ this.toast("咖啡果用完了，明天再来领取（演示）"); return; }
  if(S.stage!=="idle"){ this.toast(S.stage==="digesting"?"它还在消化中，稍后再喂":"先收集它的产出吧"); ch.style.transform=""; return; }
  const hint = this.views.querySelector(".hint"); if(hint) hint.remove();
  ch.classList.add("gone");
  S.cherries--; S.feeds++;
  this.say("嗯…好甜的咖啡果");
  await c.eat();
  S.fedAmount = FEED_G; S.stage="digesting"; S.digestStart = Date.now();
  logIt((byFriend?"合养伙伴":"我")+" 喂了 "+FEED_G+" g 咖啡果（演示量）");
  save(); syncAll();
};
App.prototype.feedByFriend = function(){
  const ch = this.views.querySelector("#cherry"); this.feed(ch||{classList:{add(){}},style:{}}, this.cat, true);
};
App.prototype.runDigest = function(c){
  const DUR = 7000; const fill=this.views.querySelector("#digFill"), pct=this.views.querySelector("#digPct");
  const tick=()=>{
    if(!fill || !fill.isConnected) return;
    const p = Math.min(1,(Date.now()-(S.digestStart||Date.now()))/DUR);
    fill.style.width=(p*100)+"%"; if(pct) pct.textContent=Math.round(p*100)+"%";
    if(p>=1){ if(S.stage==="digesting"){ S.stage="ready"; save(); this.doPoop(); } return; }
    setTimeout(tick,200);
  };
  tick();
};
App.prototype.doPoop = async function(){
  // 所有实例播放排出动画
  for(const a of APPS){ if(a.view==="home" && a.cat){ a.cat.digesting=false; a.cat.poop(); } }
  if(window.fcInstance) window.fcInstance.poop();
  await wait(2600);
  syncAll();
};
App.prototype.collect = async function(p){
  p.style.pointerEvents="none";
  p.animate([{transform:"scale(1)",opacity:1},{transform:"translateY(-30px) scale(.5)",opacity:0}],{duration:450,fill:"forwards"});
  S.batches.push({no:S.batchNo++, fedG:S.fedAmount||FEED_G, step:0, prog:0});
  S.fedG += S.fedAmount||FEED_G;
  S.stage="idle"; S.fedAmount=0;
  logIt("收集了一批产出");
  save(); await wait(420); syncAll();
  APPS.forEach(a=>a.toast("已收集，去工艺工坊处理"));
};
App.prototype.nextStep = function(){
  const b=S.batches[0]; if(!b) return;
  b.step++; b.prog=0;
  if(b.step>=STEPS.length-1) b.step=STEPS.length-1;
  save(); syncAll();
};
App.prototype.finishBatch = function(b){
  const est = b.fedG*YIELD;
  S.ledger += est;
  S.batches.shift();
  logIt("批次 #"+String(b.no).padStart(3,"0")+" 完成，入账约 "+fmt(est)+" g 熟豆", nowStr(), "batch");
  save(); syncAll();
  APPS.forEach(a=>{ a.go("ledger"); if(a.cat && a.view==="home") a.cat.celebrate(); });
  if(window.fcInstance) window.fcInstance.celebrate();
  APPS.forEach(a=>a.toast("入账约 "+fmt(est)+" g 熟豆（估算）"));
};
