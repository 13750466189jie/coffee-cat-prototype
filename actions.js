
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
    V.querySelector("#startBtn").onclick=()=>{ CCAudio.sfx("step"); this.go("pick"); };
  }
  if(v==="pick"){
    const keys = Object.keys(COATS); let i = Math.max(0, keys.indexOf(S.coat));
    const draw = ()=>{ S.coat = keys[i]; const el = V.querySelector("#pickCat"); el.style.transform="scale(.96)"; setTimeout(()=>el.style.transform="",180);
      this.mountCat("#pickCat"); V.querySelector("#coatName").textContent = COATS[S.coat].name;
      V.querySelector("#dots").innerHTML = keys.map((k,j)=>'<span style="width:'+(j===i?20:8)+'px;height:8px;border-radius:6px;background:'+(j===i?"#4a2f21":"#d8c7b2")+';transition:all .3s"></span>').join(""); };
    draw();
    V.querySelector("#prevC").onclick=()=>{ i=(i+keys.length-1)%keys.length; CCAudio.sfx("mew","chirp"); draw(); };
    V.querySelector("#nextC").onclick=()=>{ i=(i+1)%keys.length; CCAudio.sfx("mew","chirp"); draw(); };
    V.querySelector("#pickOk").onclick=()=>{ CCAudio.sfx("step"); save(); this.go("name"); };
  }
  if(v==="name"){
    const c = this.mountCat("#nameCat");
    const inp = V.querySelector("#nameInput"); inp.oninput=()=>{ c.t.ear=1; setTimeout(()=>c.t.ear=0,200); };
    V.querySelector("#nameOk").onclick=()=>{ CCAudio.sfx("level"); S.name = inp.value.trim()||"Kopi"; S.onboarded=true; save(); syncAll(this); this.go("home"); setTimeout(()=>this.say("你好，我是"+S.name+"！"), 500); };
  }
  if(v==="home"){
    const c = this.mountCat("#homeCat", {autoSleep:true});
    c.onSay = t=>this.say(t); c.onPet = ()=>{ this.say(["呼噜呼噜…","好舒服～","再摸摸嘛"][Math.floor(Math.random()*3)]); c.hearts(); };
    c.onTap = ()=>{ if(S.stage==="idle" && S.feeds>0) this.say("要不要再喂我一颗？"); };
    if(S.stage==="digesting"){ c.digesting=true; this.runDigest(c); }
    if(S.stage==="ready"){
      const p = V.querySelector("#poop"); if(p) p.onclick=()=>this.collect(p);
    }
    V.querySelector("#nightBtn").onclick=()=>{ if(window.KX) KX.xfade(this); else FX.tint(this.root, S.night?"#fff1cf":"#0e1830"); S.night=!S.night; save(); CCAudio.sfx(S.night?"night":"day"); syncAll(); };
    V.querySelector("#styleBtn").onclick=()=>this.go("style");
    V.querySelector("#ringBtn").onclick=()=>this.go("ledger");
    const ch = V.querySelector("#cherry");
    if(ch){
      let sx=0, sy=0, drag=false, moved=false;
      ch.addEventListener("pointerdown", e=>{ CCAudio.sfx("pick"); drag=true; moved=false; sx=e.clientX; sy=e.clientY; ch.setPointerCapture(e.pointerId); ch.style.transition="none"; c.t.ear=1; });
      ch.addEventListener("pointermove", e=>{ if(!drag) return; const dx=e.clientX-sx, dy=e.clientY-sy; if(Math.abs(dx)+Math.abs(dy)>6) moved=true; ch.style.transform="translate("+dx+"px,"+dy+"px) scale(1.1)"; });
      ch.addEventListener("pointerup", e=>{ if(!drag) return; drag=false; ch.style.transition="";
        const catR = V.querySelector("#homeCat").getBoundingClientRect();
        const over = e.clientX>catR.left && e.clientX<catR.right && e.clientY>catR.top && e.clientY<catR.bottom;
        c.t.ear=0;
        if(!moved || over){ this.feed(ch, c); } else { ch.style.transition="transform .45s cubic-bezier(.34,1.56,.64,1)"; ch.style.transform=""; CCAudio.sfx("error"); c.hungryLook(); this.say("拖到我嘴边呀"); if(navigator.vibrate) try{navigator.vibrate(12);}catch(_){} }
      });
    }
  }
  if(v==="process"){
    const pc = V.querySelector("#procCat") || V.querySelector("#procCatEmpty"); if(pc){ this.procCat = new Cat(pc, {coat:S.coat, acc:S.acc, anyZone:true}); }
    const b = S.batches[0]; if(!b) return;
    const area = V.querySelector("#procArea"); const k = STEPS[b.step].k;
    const done = ()=>{ CCAudio.sfx("step"); this.nextStep(); };
    V.querySelector("#autoBtn").onclick=()=>{ CCAudio.sfx("whoosh"); this.toast("猫管家已帮你完成「"+STEPS[b.step].n+"」"); done(); };
    if(k==="collect"){ area.querySelector("#collectPile").onclick=()=>{ CCAudio.sfx("collect"); const g=area.querySelector("#collectPile"); g.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"translateY(-20px) scale(.6)",opacity:0}],{duration:500,fill:"forwards"}); setTimeout(done,480); }; }
    if(k==="wash"){
      let prog=b.prog||0, last=null;
      const setP=()=>{ const d=area.querySelector("#dirt"); if(d) d.style.opacity=Math.max(0,.8-prog/100); const t=area.querySelector("#washPct"); if(t) t.textContent=Math.round(prog)+"%"; };
      setP();
      area.addEventListener("pointermove", e=>{ if(e.buttons===0 && e.pointerType!=="touch") { last=null; return;} if(last!==null){ const mv=Math.abs(e.clientX-last); prog += mv*.25; if(mv>2) CCAudio.sfx("wash", Math.min(1.4, mv/14)); } last=e.clientX; b.prog=prog; setP();
        if(Math.random()<.3){ const w=document.createElement("div"); w.style.cssText="position:absolute;width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.8);left:"+(e.clientX-area.getBoundingClientRect().left)+"px;top:"+(e.clientY-area.getBoundingClientRect().top)+"px;pointer-events:none"; area.appendChild(w); w.animate([{transform:"scale(.4)",opacity:.9},{transform:"translateY(-20px) scale(1.6)",opacity:0}],{duration:600}).onfinish=()=>w.remove(); }
        if(prog>=100){ b.prog=0; CCAudio.sfx("splash"); done(); } });
      area.addEventListener("pointerdown", e=>{ last=e.clientX; });
    }
    if(k==="dry"){
      let prog=b.prog||0; const t=area.querySelector("#dryPct"); if(t) t.textContent=Math.round(prog)+"%";
      const tick=setInterval(()=>{ if(!area.isConnected){clearInterval(tick);return;} prog+=4; b.prog=prog; const t=area.querySelector("#dryPct"); if(t) t.textContent=Math.min(100,Math.round(prog))+"%";
        area.querySelectorAll("#dryBeans .bean .beanbody").forEach(e=>e.setAttribute("fill", prog>50?"#a1764a":"#c9a36a"));
        if(prog>=100){ clearInterval(tick); b.prog=0; done(); } },300);
      area.onclick=()=>{ CCAudio.sfx("dry");
        area.querySelectorAll("#dryBeans .bean").forEach((g,i)=>{ const m=/translate\(([-\d.]+)[ ,]+([-\d.]+)\)\s*rotate\(([-\d.]+)\)/.exec(g.getAttribute("transform")||""); if(!m) return;
          const base="translate("+m[1]+"px,"+m[2]+"px) rotate("+m[3]+"deg)";      // 竹盘翻动：豆子依次弹起、翻面落下
          g.animate([{transform:base},{transform:"translate("+m[1]+"px,"+(m[2]-16)+"px) rotate("+(+m[3]+70)+"deg) scale(1.08,.85)",offset:.4},{transform:"translate("+m[1]+"px,"+m[2]+"px) rotate("+(+m[3]+180)+"deg) scale(.96,1.05)",offset:.8},{transform:"translate("+m[1]+"px,"+m[2]+"px) rotate("+(+m[3]+180)+"deg)"}],{duration:520,delay:(i%6)*30,easing:"cubic-bezier(.3,.7,.4,1)"}); });
        prog+=6; };
    }
    if(k==="hull"){
      let n=0; const beans=[...area.querySelectorAll("#hullBeans .bean")];
      beans.forEach(g=>{ g.style.cursor="pointer"; g.onclick=(ev)=>{ if(g.dataset.done) return; g.dataset.done=1; n++; CCAudio.sfx("hull"); { const ar=area.getBoundingClientRect(), sc=(ar.width/area.offsetWidth)||1; FX.burst(area,(ev.clientX-ar.left)/sc,(ev.clientY-ar.top)/sc,["#d9c18d","#c9a36a","#e8d6a5"],9,38); } g.querySelector(".beanbody").animate([{transform:"scale(1)"},{transform:"scale(1.25, .8)"},{transform:"scale(1)"}],{duration:300}); g.querySelector(".beanbody").setAttribute("fill","#9fb37a"); V.querySelector("#hullPct").textContent=n+"/12"; if(n>=beans.length) setTimeout(done,350); }; });
    }
    if(k==="sort"){
      const beans=[...area.querySelectorAll("#sortBeans .bean")]; const defects=beans.filter((g,i)=>i%5===3); let n=0;
      defects.forEach(g=>{ g.style.cursor="grab"; let sx=0,sy=0,drag=false;
        g.addEventListener("pointerdown", e=>{ CCAudio.sfx("pick"); drag=true; sx=e.clientX; sy=e.clientY; g.setPointerCapture(e.pointerId); });
        g.addEventListener("pointermove", e=>{ if(!drag) return; g.style.transform="translate("+(e.clientX-sx)+"px,"+(e.clientY-sy)+"px)"; });
        g.addEventListener("pointerup", e=>{ if(!drag) return; drag=false; if(e.clientX-sx>60){ CCAudio.sfx("sort"); g.style.transition="all .3s"; g.style.opacity=.0; n++; if(n>=defects.length) setTimeout(done,350);} else g.style.transform=""; });
      });
    }
    if(k==="roast"){
      let prog=b.prog||0, holding=false, iv=null;
      const upd=()=>{ const t=area.querySelector("#roastPct"); if(t) t.textContent=Math.round(prog)+"%"; const col = prog<30?"#9fb37a":prog<60?"#c9a85a":prog<85?"#9a6236":"#5a3826"; area.querySelectorAll(".rbean").forEach(e=>e.setAttribute("fill",col)); };
      upd();
      const start=()=>{ holding=true; CCAudio.roast(true); iv=setInterval(()=>{ const was=prog; prog+=2.5; b.prog=prog; upd();
          if(Math.random()<(prog<35?.12:prog<60?.3:.65)) CCAudio.sfx("crack", prog>60?1:.55);
          if(was<60 && prog>=60){ this.toast("一爆！豆子噼啪作响"); for(let q=0;q<5;q++) setTimeout(()=>CCAudio.sfx("crack",1.1), q*70); const ar=area.getBoundingClientRect(), sc=(ar.width/area.offsetWidth)||1; FX.burst(area,area.offsetWidth/2,area.offsetHeight*.55,["#fff3c4","#e8b36a","#fff"],14,70); } if(Math.random()<.4){ const st=document.createElement("div"); st.style.cssText="position:absolute;width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.55);left:"+(40+Math.random()*20)+"%;top:40%;pointer-events:none"; area.appendChild(st); st.animate([{transform:"translateY(0) scale(1)",opacity:.6},{transform:"translateY(-70px) scale(2.2)",opacity:0}],{duration:1200}).onfinish=()=>st.remove(); } if(prog>=100){ stop(); b.prog=0; setTimeout(done,300);} },80); };
      const stop=()=>{ holding=false; clearInterval(iv); CCAudio.roast(false); };
      area.addEventListener("pointerdown", start); area.addEventListener("pointerup", stop); area.addEventListener("pointerleave", stop);
    }
    if(k==="pack"){
      V.querySelector("#packBtn").onclick=()=>{ const bag=area.querySelector("#bag"); CCAudio.sfx("pack"); bag.animate([{transform:"translate(170px,160px) scale(1)"},{transform:"translate(170px,166px) scale(1.06,.9)",offset:.25},{transform:"translate(170px,146px) scale(.95,1.1)",offset:.55},{transform:"translate(170px,160px) scale(1)"}],{duration:560,easing:"cubic-bezier(.3,.7,.4,1)"}); this.flyBeans(area); setTimeout(()=>this.finishBatch(b),900); };
    }
  }
  if(v==="ledger"){
    const sb=V.querySelector("#shipBtn"); if(sb && S.ledger>=tgt()) sb.onclick=()=>this.go("ship");
  }
  if(v==="ship" || v==="gift"){
    V.querySelector("#submitShip").onclick=()=>{
      const gv=id=>{ const e=V.querySelector(id); return e?e.value.trim():""; }; const name=gv("#rName"), phone=gv("#rPhone"), addr=gv("#rAddr");
      if(!name||!phone||addr.length<6){ CCAudio.sfx("error"); this.toast("地址信息不完整，请检查后再提交"); return; }
      if(S.ledger<tgt()){ this.toast("还没有达到寄送门槛"); return; }
      const gift = v==="gift"; const msgEl=V.querySelector("#rMsg");
      S.ledger -= tgt();
      const id = "CC"+String(Date.now()).slice(-6);
      const o = {id, grams:tgt(), gift, name, phone, addr, msg: msgEl?msgEl.value:"", step:0, status:"shipping", times:[nowStr()], personal:this.shipPersonal!==false, catName:S.name, coat:S.coat, days:SHOPX.days(), batch:SHOPX.ROUND.batch, bagNo:String(40+S.orders.length+1).padStart(4,"0"), from:"陈先生"};
      S.orders.push(o); if(gift) S.gifts.push({to:name, d:nowStr()}); CCAudio.sfx(gift?"gift":"ship");
      logIt("申请寄送 "+tgt()+" g"+(gift?"（礼赠）":""), nowStr());
      save(); this.orderId=id; syncAll(this); this.go("order"); this.toast("已提交，开始备货");
    };
  }
  if(v==="order"){
    const o = S.orders.find(x=>x.id===this.orderId) || S.orders[S.orders.length-1]; if(!o) return;
    const nx=V.querySelector("#logiNext"); if(nx) nx.onclick=()=>{ CCAudio.sfx("step"); o.step=Math.min(LOGI.length-1,o.step+1); o.times[o.step]=nowStr(); save(); syncAll(this); this.render(); };
    const cr=V.querySelector("#confirmRecv"); if(cr) cr.onclick=()=>{ CCAudio.sfx("level"); this.achieve("first-bag","第一袋真咖啡","你的猫做的咖啡送到了"); o.status="done"; logIt("订单 "+o.id+" 已确认收货"); save(); syncAll(this); this.render(); this.toast("收货完成，可以继续养成"); };
    const rb=V.querySelector("#reportBtn"); if(rb) rb.onclick=()=>{ o.reported=true; save(); this.render(); };
  }
  if(v==="social"){
    const ibs=[V.querySelector("#inviteBtn"),V.querySelector("#inviteBtn2")].filter(Boolean); const ib=ibs[0]; const inv=()=>{ CCAudio.sfx("share"); { const c=FX.center(ib); FX.burst(this.root, FX.local(this.root,c.x,c.y).x, FX.local(this.root,c.x,c.y).y, ["#f2a0a0","#ffd36b","#e46a5a"],12,60); } const names=[{n:"阿哲",c:"charcoal"},{n:"Mia",c:"cream"},{n:"小林",c:"cinnamon"},{n:"Ken",c:"classic"}]; if(S.coMembers.length>=4) return; S.coMembers.push(names[S.coMembers.length]); logIt(S.coMembers[S.coMembers.length-1].n+" 加入合养"); save(); syncAll(this); this.render(); this.toast("已邀请好友加入合养（演示）"); }; ibs.forEach(b=>b.onclick=inv);
    const ff=V.querySelector("#friendFeed"); if(ff) ff.onclick=()=>{ if(S.stage!=="idle"){ CCAudio.sfx("error"); this.toast("它正在消化或有产出待处理"); return; } this.feedByFriend(); };
    const gb=V.querySelector("#giftBtn"); if(gb && S.ledger>=tgt()) gb.onclick=()=>{ CCAudio.sfx("share"); this.go("gift"); };
  }
  if(v==="style") this.mountGallery();
};

App.prototype.feed = async function(ch, c, byFriend, gold){
  if(gold && !(S.gold>0)) return;
  if(!gold && S.cherries<=0){ CCAudio.sfx("error"); if(window.SHOPX) SHOPX.noFruit(this); else this.toast("咖啡果用完了，明天再来领取（演示）"); return; }
  const gAmt = gold ? Math.min(Math.floor(S.gold), GOLD_BATCH) : 0;
  if(S.stage!=="idle"){ CCAudio.sfx("error"); this.toast(S.stage==="digesting"?"它还在消化中，稍后再喂":"先收集它的产出吧"); ch.style.transform=""; return; }
  const hint = this.views.querySelector(".hint"); if(hint) hint.remove();
  const catEl = this.views.querySelector("#homeCat");
  if(ch.getBoundingClientRect && ch.isConnected && catEl){
    const from=FX.center(ch), cb=catEl.getBoundingClientRect(), to={x:cb.left+cb.width*.5, y:cb.top+cb.height*.5};
    ch.classList.add("gone"); (gold ? (S.gold-=gAmt) : S.cherries--); S.feeds++;
    CCAudio.sfx("whoosh"); this.say("嗯…好甜的咖啡果");
    await FX.fly(this.root, cherrySVG(46), from, to, {dur:480, arc:-80, s1:.45, rot:220});   // 咖啡果划弧飞进猫嘴
  } else { ch.classList.add("gone"); (gold ? (S.gold-=gAmt) : S.cherries--); S.feeds++; this.say("嗯…好甜的咖啡果"); }
  await c.eat();
  if(S.feeds===1) this.achieve("first-feed","初次投喂","它吃到了第一颗咖啡果");
  S.fedAmount = gold ? gAmt/YIELD : FEED_G; S.goldBatch = gAmt; S.stage="digesting"; S.digestStart = Date.now();
  logIt(gold ? "我喂了 "+gAmt+" 颗金果（对应 "+gAmt+" g 熟豆）" : (byFriend?"合养伙伴":"我")+" 喂了 "+FEED_G+" g 咖啡果（演示量）");
  save(); syncAll();
};
App.prototype.feedByFriend = function(){
  const ch = this.views.querySelector("#cherry"); this.feed(ch||{classList:{add(){}},style:{}}, this.cat, true);
};
App.prototype.runDigest = function(c){
  const DUR = 7000; const fill=this.views.querySelector("#digFill"), pct=this.views.querySelector("#digPct");
  const tick=()=>{
    if(!fill || !fill.isConnected) return;
    if(Math.random()<.05) CCAudio.sfx("gurgle");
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
  CCAudio.sfx("collect");
  const navP = this.navEl && this.navEl.querySelector('.navi[data-v="process"]'), svg = p.querySelector("svg");
  if(navP && svg){          // 产出飞向底部「工艺」图标
    const from=FX.center(svg), to=FX.center(navP); p.style.visibility="hidden";
    FX.fly(this.root, svg.outerHTML, from, to, {dur:640, arc:-120, s1:.2, rot:260}).then(()=>{ const n=this.navEl&&this.navEl.querySelector('.navi[data-v="process"]'); FX.bump(n,1.4); CCAudio.sfx("land",1); });
  } else p.animate([{transform:"scale(1)",opacity:1},{transform:"translateY(-30px) scale(.5)",opacity:0}],{duration:450,fill:"forwards"});
  S.batches.push({no:S.batchNo++, fedG:S.fedAmount||FEED_G, gold:S.goldBatch||0, step:0, prog:0}); S.goldBatch=0;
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
  const real = !!b.gold; const est = real ? b.gold : b.fedG*YIELD;
  const before = real ? S.ledger : (S.vledger||0); if(real) S.ledger += est; else S.vledger = (S.vledger||0)+est;
  S.batches.shift();
  logIt("批次 #"+String(b.no).padStart(3,"0")+" 完成，入账约 "+fmt(est)+" g 熟豆", nowStr(), "batch");
  save(); syncAll();
  APPS.forEach(a=>{ a.go("ledger"); if(a.cat && a.view==="home") a.cat.celebrate(); });
  if(window.fcInstance) window.fcInstance.celebrate();
  APPS.forEach(a=>a.toast(real ? "真实份额 +"+fmt(est)+" g，"+(S.ledger>=tgt()?"已达到寄送门槛":"距离寄送门槛还差 "+fmt(Math.max(0,tgt()-S.ledger))+" g") : "虚拟克数 +"+fmt(est)+" g（普通果不对应真实咖啡）"));
  CCAudio.sfx("credit");
  // 账本数字滚动 + 底部账本图标弹一下
  APPS.forEach(a=>{ const num=a.views.querySelector(".serif[style*='font-size:38px']"); if(num && real) FX.countUp(num,before,S.ledger,900,fmt);
    const nl=a.navEl&&a.navEl.querySelector('.navi[data-v="ledger"]'); if(nl) FX.bump(nl,1.35); });
  if(S.batchesDone===undefined) S.batchesDone=0; S.batchesDone++; save();
  const vis = APPS.find(a=>a.root.offsetParent!==null) || APPS[0];
  if(vis){ if(S.batchesDone===1) vis.achieve("first-batch","第一批咖啡入账","账本里有了属于你的熟豆"); else if(real && before<tgt() && S.ledger>=tgt()) vis.achieve("reach-th","够寄一袋了","账本达到寄送门槛"); }
};
// 豆子从袋子飞向「账本」
App.prototype.flyBeans = function(area){
  const nav = this.navEl && this.navEl.querySelector('.navi[data-v="ledger"]'); if(!nav) return;
  const from = FX.center(area.querySelector("#bag")||area), to = FX.center(nav);
  for(let i=0;i<8;i++){
    FX.fly(this.root, FX.beanHTML(), {x:from.x+(Math.random()-.5)*50,y:from.y+(Math.random()-.5)*20}, to, {dur:680+Math.random()*160, delay:i*75, arc:-90-Math.random()*60, sway:(Math.random()-.5)*80, s0:1, s1:.35, rot:(Math.random()-.5)*540})
      .then(()=>{ CCAudio.sfx("land",i); const n=this.navEl&&this.navEl.querySelector('.navi[data-v="ledger"]'); FX.bump(n,1.18); });
  }
};
App.prototype.achieve = function(id,title,desc){
  S.ach = S.ach||{}; if(S.ach[id]) return; S.ach[id]=1; save();
  setTimeout(()=>{ CCAudio.sfx("level"); FX.banner(this.root,"🏅","成就解锁 · "+title,desc); }, 500);
};
