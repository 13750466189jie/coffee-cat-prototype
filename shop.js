/* 咖啡铺 · 买咖啡果 / 直接购买 / 专属包装 / 送礼 / 合养合买 / 订单 / 售后 / 后台
 * 视图：shop checkout buy orders unbox admin
 * 全部为演示：支付不扣款，成团、物流可手动推进。
 */
(function(){
"use strict";
var SKUS = {"100":{g:100,price:329,cups:"约 10 杯"},"250":{g:250,price:699,cups:"约 25 杯"}};
var ROUND = {no:3, need:30, base:18, end:"12 月 25 日", days:14, shipDays:10, batch:"KL-2026-ID-003"};
var TPLS = [
  {k:"thanks", n:"感谢", t:"谢谢你一直以来的照顾，这是我家猫做的咖啡，请你尝尝。"},
  {k:"bday", n:"生日", t:"生日快乐！这袋咖啡是我家猫一颗一颗吃出来的。"},
  {k:"fest", n:"节日", t:"节日快乐，愿你每天都有一杯好咖啡。"},
  {k:"cheer", n:"加油", t:"最近辛苦了，喝杯咖啡，我家猫给你加油。"}
];
var STAGES = [["已成团 · 备货","供应商现货备货"],["贴专属腰封","外贴猫名与批次腰封"],["出库发货","一件代发出库，后台录入单号"],["运输中","承运商运输"],["派送中","快递员派送"],["已签收","签收完成"]];
var MATES = [{n:"阿哲",c:"charcoal"},{n:"Mia",c:"cream"},{n:"小林",c:"cinnamon"},{n:"Ken",c:"classic"}];
var COURIERS = ["顺丰速运","京东物流","中通快递"];
var REASONS = ["品质与批次不符","重量不符","包装破损","其他"];

function ensure(){
  if(!S.buys) S.buys = []; if(!S.notices) S.notices = [];
  if(S.roundHave==null) S.roundHave = ROUND.base;
  if(!S.roundNo) S.roundNo = ROUND.no;
  if(!S.adoptedAt) S.adoptedAt = Date.now();
}
function rno(){ ensure(); return S.roundNo; }
function days(){ ensure(); return Math.max(Math.floor((Date.now()-S.adoptedAt)/864e5)+1, S.demoDays||0); }
function bagNo(){ return String(40 + S.buys.length + 2).padStart(4,"0"); }
function yuan(n){ return "¥"+(Math.round(n*10)/10); }
function findOrder(id){ ensure(); return S.buys.find(function(o){ return o.id===id; }); }
function rerender(app){ var sc=app.views.querySelector(".scroll"), t=sc?sc.scrollTop:0; app.render(); var n=app.views.querySelector(".scroll"); if(n) n.scrollTop=t; }
function maskAddr(a){ a=a||""; return a.length>6 ? a.slice(0,6)+"****" : a; }
function goldHTML(w){ return '<span class="gfruit">'+cherrySVG(w)+'</span>'; }
function notify(app, text){ ensure(); S.notices.unshift({t:text, d:nowStr()}); if(S.notices.length>20) S.notices.pop(); save(); if(app) app.toast(text); }
function mkSheet(app, html, cls){
  var m = document.createElement("div"); m.className = "gal-modal";
  m.innerHTML = '<div class="gm-scrim"></div><div class="gm-card sh-card '+(cls||"")+'"><div class="gm-grab"></div>'+html+'</div>';
  app.root.appendChild(m); requestAnimationFrame(function(){ requestAnimationFrame(function(){ m.classList.add("show"); }); });
  m.close = function(){ m.classList.remove("show"); setTimeout(function(){ m.remove(); }, 320); };
  m.querySelector(".gm-scrim").onclick = m.close;
  return m;
}

/* ---------- 订单状态 ---------- */
function stLabel(o){
  var a = o.after;
  if(a && a.status==="refunded") return "已退款";
  if(a && a.status==="applied") return "退款处理中";
  if(o.pool==="refunded") return "已退款";
  if(o.mode==="fruit" && !o.shipReq) return o.pool==="pending" ? "喂养中 · 待成团" : "喂养中";
  if(o.pool==="pending") return "已支付 · 待成团";
  if(o.gift && o.theirAddr) return "待收礼人领取";
  if(o.status==="done") return "已完成";
  if(o.step<2) return "已成团 · 备货中";
  if(o.step<5) return "已发货";
  return "已签收";
}
function stCls(o){ var l=stLabel(o); return (l==="已完成"||l==="已签收"||l==="已退款")?"ok":"warn"; }
function tabOf(o){
  var l = stLabel(o);
  if(l==="已退款"||l==="退款处理中") return "refund";
  if(l.indexOf("待成团")>=0) return "pool";
  if(l.indexOf("喂养中")===0) return "feed";
  if(l==="已完成") return "done";
  return "ship";
}
function stdTopbar(app, title, backTo, right){
  return app.statusbar(false)+'<div class="topbar">'+(backTo?'<button class="iconbtn" data-go="'+backTo+'">'+IC.back+'</button>':'<span></span>')+'<div class="title">'+title+'</div>'+(right||'<span style="width:40px"></span>')+'</div>';
}
function progressBar(have, need){
  var p = Math.min(100, Math.round(have/need*100));
  return '<div class="pool"><div class="pool-bar"><i style="width:'+p+'%"></i></div><div class="row" style="margin-top:6px"><span style="font-size:13px"><b style="font-size:17px;color:#c8372d">'+have+'</b> / '+need+' 单成团</span><span class="muted">还差 '+Math.max(0,need-have)+' 单</span></div></div>';
}

/* ---------- 专属包装（腰封）预览 ---------- */
window.pkgHTML = function(o){
  o = o||{};
  var personal = o.personal!==false, g = o.g||100;
  var cat = '<div class="miniCat pkg-av" data-coat="'+(o.coat||S.coat)+'"></div>';
  var band = personal
    ? '<div class="pkg-brand">咖啡猫 · KOPI LUWAK</div>'
      + '<div class="pkg-who">'+cat+'<div class="pkg-t"><div class="pkg-name serif">'+esc(o.name||S.name)+' 的咖啡</div><div class="pkg-days">已喂养 <b>'+(o.days||days())+'</b> 天</div></div></div>'
      + '<div class="pkg-meta"><span>批次 '+(o.batch||ROUND.batch)+'</span><span>第 '+(o.no||bagNo())+' 袋</span></div>'
    : '<div class="pkg-brand">咖啡猫 · KOPI LUWAK</div><div class="pkg-plain serif">印尼猫屎咖啡</div><div class="pkg-meta"><span>批次 '+(o.batch||ROUND.batch)+'</span></div>';
  return '<div class="pkg" style="font-size:'+(o.size||10)+'px"><div class="pkg-bag"><div class="pkg-seal"></div><div class="pkg-valve"></div>'
    + '<div class="pkg-band">'+band+'</div>'
    + '<div class="pkg-foot"><b>'+g+' g</b> · 印度尼西亚 · 中度烘焙熟豆</div></div><div class="pkg-shadow"></div></div>';
};
function pkgCard(app, personal, g, withSwitch){
  return '<div class="card"><div class="row" style="margin-bottom:6px"><h4 style="margin:0">专属包装预览</h4><span class="tag">腰封示意</span></div>'
    + '<div class="muted" style="margin-bottom:10px">买的不是一袋普通咖啡，而是你家猫做出来的那一批。腰封上印着猫名、头像、喂养天数和批次号。</div>'
    + '<div class="pkg-stage">'+pkgHTML({personal:personal, g:g, size:9})+'</div>'
    + (withSwitch?'<div class="row" style="margin-top:12px;padding-top:12px;border-top:1px solid #f0e5d5"><div><div style="font-weight:600;font-size:14px">印上我的猫</div><div class="muted">关闭则使用通用腰封</div></div><button class="sw '+(personal?"on":"")+'" id="swPersonal" aria-label="印上我的猫"><i></i></button></div>':'')
    + '<div class="chips2"><button class="chip2" id="demoDays">演示：快进到喂养第 38 天</button></div>'
    + '<div class="muted" style="margin-top:6px">预览为设计示意，实物以印刷为准。喂养天数以申请寄送或下单当天为准。</div></div>';
}

/* ---------- 买咖啡果 ---------- */
function tiers(){
  var m = 1 + S.coMembers.length, out = [
    {k:"100", g:100, price:329, name:"100 g 档", sub:"当天喂满，成团后 10 天内发货"},
    {k:"250", g:250, price:699, name:"250 g 档", sub:"约 25 杯 · 比买 2.5 袋省 ¥123"}
  ];
  if(m>=2) out.push({k:"coop", g:Math.round(250/m*10)/10, price:Math.round(699/m*10)/10, name:"合养分摊档", sub:m+" 人分摊 250 g 档，每人付自己的一份", m:m});
  else out.push({k:"coop", g:50, price:139.8, name:"合养分摊档", sub:"邀请伙伴后可选：5 人分摊 250 g，每人 ¥139.8", locked:true});
  return out;
}
function tierCard(t, on){
  return '<button class="ftier '+(on?"on":"")+(t.locked?" locked":"")+'" data-tier="'+t.k+'"><div class="ft-top"><b>'+t.name+'</b><span class="ft-p">'+yuan(t.price)+'</span></div>'
    + '<div class="ft-fruit">'+goldHTML(22)+'<span>'+Math.round(t.g)+' 颗金果 · <strong>可兑换约 '+t.g+' g 熟豆</strong></span></div>'
    + '<div class="muted">'+t.sub+'</div><i class="spec-ck"></i></button>';
}
function openFruitSheet(app, why, pre){
  ensure(); var pick = pre || "100";
  var m = mkSheet(app, '<div class="fs-h"><div class="serif" style="font-size:20px;font-weight:800">买金果</div><div class="muted">'+(why||"买果就是预购一份真实咖啡：1 颗金果 = 1 g 熟豆，喂给猫就是它做出来的咖啡。")+'</div></div>'
    + '<div class="ft-list"></div>'
    + '<div class="pace"><b>节奏</b>：付款后金果当天到账，100 颗分 4 次喂（每次最多 25 颗，消化约 3 小时，看广告可缩短）；喂满当天就能申请寄送。只靠免费果攒不出真实咖啡。</div>'
    + '<div class="muted" style="margin:8px 0 12px">普通微信支付（演示，不扣款）· 预购真实咖啡，喂养体验附带 · 未成团全额退款</div>'
    + '<div class="gm-btns"><button class="btn light" id="fsNo">取消</button><button class="btn red" id="fsOk"></button></div>', "fs");
  function draw(){
    var ts = tiers(), cur = ts.find(function(t){ return t.k===pick; });
    m.querySelector(".ft-list").innerHTML = ts.map(function(t){ return tierCard(t, t.k===pick); }).join("");
    m.querySelectorAll("[data-tier]").forEach(function(b){ b.onclick=function(){
      var t = ts.find(function(x){ return x.k===b.dataset.tier; });
      if(t.locked){ m.close(); CCAudio.sfx("toggle", true); app.toast("先邀请合养伙伴，再来分摊"); app.go("social"); return; }
      pick = t.k; CCAudio.sfx("toggle", true); draw(); }; });
    var ok = m.querySelector("#fsOk"); ok.textContent = "确认买果 "+yuan(cur.price); ok.disabled = !!cur.locked;
  }
  draw();
  m.querySelector("#fsNo").onclick = m.close;
  m.querySelector("#fsOk").onclick = function(){
    var t = tiers().find(function(x){ return x.k===pick; }); m.close();
    setTimeout(function(){ payFruit(app, t); }, 250);
  };
}
function payFruit(app, t){
  payFlow(app, {title:"金果 · "+t.name, sub:"第 "+rno()+" 期预购 · 满 "+ROUND.need+" 单成团", price:t.price, thumb:goldHTML(40),
    rows:[["到账","金果 "+Math.round(t.g)+" 颗（可兑换约 "+t.g+" g 熟豆）"],["未成团","自动全额退款"]],
    onDone:function(){ var o = makeFruitOrder(t); fruitArrive(app, o); }});
}
function fruitArrive(app, o){
  app.go("home");
  setTimeout(function(){
    var tg = app.views.querySelector("#goldCherry"); if(!tg){ app.toast(Math.round(o.grams)+" 颗金果已到账"); return; }
    var cnt = tg.querySelector(".gcount"), fin = Math.floor(S.gold), r = app.root.getBoundingClientRect();
    var from = {x:r.left+r.width/2, y:r.top+r.height*.28}, to = FX.center(tg); if(cnt) cnt.textContent = "0";
    CCAudio.sfx("credit");
    for(var i=0;i<10;i++){ (function(i){ FX.fly(app.root, goldHTML(34), {x:from.x+(Math.random()-.5)*120,y:from.y+(Math.random()-.5)*30}, to, {dur:700+Math.random()*200, delay:i*90, arc:-70-Math.random()*50, sway:(Math.random()-.5)*60, s0:1, s1:.5, rot:(Math.random()-.5)*400}).then(function(){ CCAudio.sfx("land", i); FX.bump(tg,1.2); }); })(i); }
    setTimeout(function(){ var c2 = app.views.querySelector("#goldCherry .gcount"); if(c2) FX.countUp(c2, 0, fin, 900, function(n){ return String(Math.round(n)); }); }, 500);
    setTimeout(function(){ CCAudio.sfx("level"); notify(app, Math.round(o.grams)+" 颗金果已到账，喂给 "+S.name+" 吧"); }, 1500);
  }, 450);
}
function noFruit(app){
  var m = mkSheet(app, '<div class="fs-h"><div class="serif" style="font-size:20px;font-weight:800">咖啡果用完了</div><div class="muted">免费果是普通果，只能玩和养成；想让它做出真咖啡，需要金果。</div></div>'
    + '<div class="nf-opt" id="nfAd"><div><b>看视频，领 2 颗普通果</b><div class="muted">看完整段才发放，演示</div></div><span class="tag">免费</span></div>'
    + '<div class="nf-opt" id="nfWait"><div><b>明天再来</b><div class="muted">每天签到、做任务也能领普通果</div></div><span class="tag">免费</span></div>'
    + '<div class="nf-opt gold" id="nfBuy"><div><b>买金果 · 100 颗 ¥329</b><div class="muted">1 颗 = 1 g 真实熟豆，当天喂满</div></div>'+goldHTML(34)+'</div>');
  m.querySelector("#nfAd").onclick = function(){ S.cherries += 2; save(); CCAudio.sfx("credit"); m.close(); syncAll(); app.render(); app.toast("已领取 2 颗普通果（演示）"); };
  m.querySelector("#nfWait").onclick = m.close;
  m.querySelector("#nfBuy").onclick = function(){ m.close(); setTimeout(function(){ openFruitSheet(app); }, 250); };
}

/* ---------- 通用支付弹层（演示） ---------- */
function payFlow(app, c){
  // 支付弹层：加载中（按钮禁用+转圈）→ 成功 / 失败（未扣款）/ 取消 / 超时（查单兜底）。演示结果可在弹层内切换。
  var m = document.createElement("div"); m.className = "gal-modal pay-modal";
  var demo = (window.KX && KX.payDemo) || "ok";
  m.innerHTML = '<div class="gm-scrim"></div><div class="gm-card"><div class="gm-grab"></div>'
    + '<div class="gm-row"><div class="gal-th pay-th">'+(c.thumb||"☕")+'</div><div class="gm-meta"><div class="serif gm-n">'+c.title+'</div><div class="gm-s">'+c.sub+'</div></div><div class="gm-p">'+yuan(c.price)+'</div></div>'
    + '<div class="gm-line"><span>支付方式</span><b>微信支付（演示）</b></div>'
    + c.rows.map(function(r){ return '<div class="gm-line"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'; }).join("")
    + '<div class="gm-line"><span>应付</span><b>'+yuan(c.price)+'</b></div>'
    + '<div class="pay-demo"><span>演示支付结果</span><div class="pd-opts">'+[["ok","成功"],["fail","失败"],["cancel","取消"],["timeout","超时"]].map(function(o){ return '<button data-pd="'+o[0]+'" class="'+(o[0]===demo?"on":"")+'">'+o[1]+'</button>'; }).join("")+'</div></div>'
    + '<div class="gm-note">这是演示原型：不会真实扣款，也不会收集任何支付信息。正式版走普通微信支付（实物预购）。</div>'
    + '<div class="gm-btns"><button class="btn light" id="gmNo">取消</button><button class="btn red" id="gmOk">确认支付 '+yuan(c.price)+'</button></div>'
    + '<div class="gm-done"><svg viewBox="0 0 52 52" width="64" height="64"><circle cx="26" cy="26" r="24" fill="none" stroke="#4aa05a" stroke-width="3"/><path d="M15 27l8 8 15-17" fill="none" stroke="#4aa05a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="serif">支付成功</div><div class="muted" style="font-weight:400;font-size:13px">正在为你生成订单…</div></div>'
    + '<div class="gm-res" role="alert"></div></div>';
  app.root.appendChild(m); requestAnimationFrame(function(){ requestAnimationFrame(function(){ m.classList.add("show"); }); });
  var busy = false;
  function close(){ m.classList.remove("show"); setTimeout(function(){ m.remove(); }, 320); }
  m.querySelector(".gm-scrim").onclick = function(){ if(!busy) close(); };
  m.querySelector("#gmNo").onclick = close;
  m.querySelectorAll("[data-pd]").forEach(function(b){ b.onclick = function(){ if(busy) return; demo = b.dataset.pd; if(window.KX) KX.payDemo = demo; m.querySelectorAll("[data-pd]").forEach(function(x){ x.classList.toggle("on", x===b); }); CCAudio.sfx("toggle", true); }; });
  var ok = m.querySelector("#gmOk"), no = m.querySelector("#gmNo"), res = m.querySelector(".gm-res");
  function reset(){ busy=false; ok.disabled=false; no.disabled=false; ok.innerHTML='确认支付 '+yuan(c.price); }
  function result(kind, title, desc, btns){
    res.innerHTML = '<div class="gr-ic '+kind+'">'+(kind==="fail"?"!":kind==="cancel"?"×":kind==="wait"?'<span class="gm-spin dark"></span>':"?")+'</div><div class="serif gr-t">'+title+'</div><div class="muted gr-d">'+desc+'</div><div class="gm-btns">'+btns.map(function(b,i){ return '<button class="btn '+(b[2]||"light")+'" data-gr="'+i+'">'+b[0]+'</button>'; }).join("")+'</div>';
    m.classList.add("res");
    res.querySelectorAll("[data-gr]").forEach(function(e){ e.onclick = function(){ var f = btns[+e.dataset.gr][1]; m.classList.remove("res"); if(f) f(); }; });
  }
  function success(){ CCAudio.sfx("credit"); m.classList.add("ok"); setTimeout(function(){ close(); c.onDone(); }, 900); }
  function pay(){
    if(busy) return; busy = true; ok.disabled = true; no.disabled = true; ok.innerHTML = '<span class="gm-spin"></span>支付中…';
    var net = window.KX ? KX.net() : "ok", d = demo;
    if(net==="offline") d = "neterr";
    setTimeout(function(){
      if(d==="ok"){ success(); return; }
      reset(); CCAudio.sfx(d==="cancel"?"toggle":"error", false);
      if(d==="fail") result("fail","支付失败，款项未扣除","可能是余额不足或银行卡限额。订单还没有生成，可以重新支付或换一张卡。",[["关闭",close],["重新支付",pay,"red"]]);
      else if(d==="cancel") result("cancel","你取消了支付","订单还没有生成，没有扣款。想好了随时可以再付。",[["不买了",close],["重新支付",pay,"red"]]);
      else if(d==="neterr") result("fail","网络连接失败","当前网络不可用，支付没有发起，也没有扣款。请检查网络后重试。",[["关闭",close],["重试",pay,"red"]]);
      else { busy = true; ok.disabled = true; no.disabled = true;
        result("wait","正在确认支付结果…","微信支付响应较慢。如果已经扣款，订单会自动生成，不会重复扣款。",[]);
        setTimeout(function(){ busy=false; ok.disabled=false; no.disabled=false;
          result("timeout","支付结果暂未确认","我们会在 5 分钟内自动查单。也可以现在手动查询；已扣款会生成订单，未扣款不会生成。",[["稍后再看",function(){ close(); app.toast("已为你保留查单，结果会通过消息通知你"); }],["查询订单",function(){ ok.disabled=true; no.disabled=true; busy=true; result("wait","正在查询订单…","正在向微信支付确认这笔订单",[]); setTimeout(function(){ m.classList.remove("res"); success(); }, 1100); },"red"]]); }, 2400);
      }
    }, net==="slow" ? 2200 : 950);
  }
  ok.onclick = pay;
}

/* ---------- 订单操作 ---------- */
function basePkg(){ return {personal:true, catName:S.name, coat:S.coat, days:days(), batch:ROUND.batch, bagNo:bagNo()}; }
function poolState(){ return S.roundFormed ? "formed" : "pending"; }
function newId(p){ return p+String(Date.now()).slice(-6)+Math.floor(Math.random()*9); }
function makeOrder(app, sk, c){
  ensure(); var gift = c.who==="gift", coop = c.who==="coop";
  var o = Object.assign(basePkg(), {id:newId("PB"), kind:"buy", mode:"direct", sku:c.sku, grams:sk.g, price:sk.price, who:c.who, gift:gift, coop:coop,
    members: coop?[S.name].concat(S.coMembers.map(function(m){ return m.n; })):null, personal:c.personal,
    name: gift?c.rName:c.name, phone: gift?c.rPhone:c.phone, addr: gift?(c.theirAddr?"":c.rAddr):c.addr, theirAddr: gift&&c.theirAddr,
    msg: gift?c.msg:"", from: c.from, shipReq:true, pool:poolState(), step:0, status:"shipping", times:[nowStr()], paidAt:nowStr()});
  S.buys.push(o); S.roundHave++; logIt("预购 猫屎咖啡 "+sk.g+" g（演示支付）"); if(gift) S.gifts.push({to:c.rName, d:nowStr()});
  save(); syncAll(app); return o;
}
function makeFruitOrder(t){
  ensure();
  var o = Object.assign(basePkg(), {id:newId("PF"), kind:"buy", mode:"fruit", sku:t.k, grams:t.g, price:t.price, who:"self", gift:false, goldTotal:Math.round(t.g),
    shipReq:false, pool:poolState(), step:0, status:"feeding", times:[], paidAt:nowStr()});
  S.buys.push(o); S.roundHave++; S.gold = (S.gold||0) + Math.round(t.g); logIt("买金果 "+Math.round(t.g)+" 颗（"+yuan(t.price)+"，演示支付）");
  save(); syncAll(); return o;
}
function submitShip(app, gift){
  ensure(); var V = app.views, g = function(id){ var e=V.querySelector(id); return e?e.value.trim():""; };
  var theirs = gift && app.shipTheir!==false;
  var name = g("#rName"), phone = g("#rPhone"), addr = g("#rAddr");
  if(window.KX) KX.clearBad(V);
  if(!name || (!theirs && (!phone || addr.length<6))){ CCAudio.sfx("error"); if(window.KX) KX.markBad(V, [[!name,"#rName",gift?"请填写 TA 的称呼":"请填写收件人姓名"],[!theirs&&!phone,"#rPhone","请填写手机号"],[!theirs&&addr.length<6,"#rAddr","地址太短，请写到门牌号"]]); app.toast("有几项信息没填好，已标出"); return; }
  var o = (S.buys.find(function(x){ return x.mode==="fruit" && !x.shipReq && x.pool!=="refunded" && !x.after; }));
  var need = o ? o.grams : 100;
  if(S.ledger < need - 0.0001){ CCAudio.sfx("error"); app.toast("还没有达到寄送门槛"); return; }
  if(!o){ o = Object.assign(basePkg(), {id:newId("PR"), kind:"buy", mode:"redeem", sku:"100", grams:100, price:0, who:"self", paidAt:nowStr(), pool:poolState()}); S.buys.push(o); S.roundHave++; }
  S.ledger -= need;
  Object.assign(o, basePkg(), {personal:app.shipPersonal!==false, gift:gift, name:name, phone:phone, addr:theirs?"":addr, theirAddr:theirs,
    msg:gift?g("#rMsg"):"", from:"陈先生", shipReq:true, status:"shipping", step:0, times:(o.pool==="formed"?[nowStr()]:[])});
  if(gift) S.gifts.push({to:name, d:nowStr()});
  CCAudio.sfx(gift?"gift":"ship"); logIt("申请寄送 "+need+" g"+(gift?"（礼赠）":"")); save(); syncAll(app);
  app.buyId = o.id; app.go("buy");
  notify(app, o.pool==="formed" ? "已提交，开始备货" : "已提交，本期满 "+ROUND.need+" 单成团后发货；到期未成团会自动全额退款并通知你");
}
function refundOrder(app, o, why, quiet){
  if(o.pool==="refunded") return;
  o.pool = "refunded"; o.refundWhy = why; S.roundHave = Math.max(0, S.roundHave-1);
  var claw = "";
  if(o.mode==="fruit" && !o.shipReq){
    // 拍板：拼批失败/取消即全额退款，并收回这笔订单的全部金果与份额（不论是否已喂）
    var left = o.goldTotal, a = Math.min(Math.floor(S.gold||0), left); S.gold = Math.max(0,(S.gold||0)-a); left -= a; var fedBack = 0;
    if(left>0 && S.goldBatch>0 && (S.stage==="digesting"||S.stage==="ready")){ var d = Math.min(S.goldBatch, left); S.goldBatch -= d; left -= d; fedBack += d;
      if(S.goldBatch<=0){ S.goldBatch = 0; S.stage = "idle"; S.fedAmount = 0; } else S.fedAmount = S.goldBatch/YIELD; }
    for(var i=S.batches.length-1; i>=0 && left>0; i--){ var b = S.batches[i]; if(!(b.gold>0)) continue; var d2 = Math.min(b.gold, left); b.gold -= d2; left -= d2; fedBack += d2; b.fedG = b.gold>0 ? b.gold/YIELD : b.fedG; if(b.gold<=0) S.batches.splice(i,1); }
    if(left>0){ var d3 = Math.min(S.ledger, left); S.ledger = Math.max(0, S.ledger-d3); left -= d3; fedBack += d3; }
    o.clawed = {total:o.goldTotal, fed:fedBack};
    claw = "，该单 "+o.goldTotal+" 颗金果已全部收回"+(fedBack?"（含已喂 "+Math.round(fedBack)+" 颗对应份额）":"");
  }
  if(o.mode==="redeem") S.ledger += o.grams;
  logIt("订单 "+o.id+" 已全额退款"+claw); save();
  if(!quiet) notify(app, "订单 "+o.id+" 已原路全额退款"+(o.price?" "+yuan(o.price):"")+claw);
}
function formRound(app){
  S.roundFormed = true; S.roundHave = Math.max(S.roundHave, ROUND.need); var n = 0;
  S.buys.forEach(function(o){ if(o.pool==="pending"){ o.pool="formed"; n++; if(o.shipReq){ o.step=0; o.times=[nowStr()]; } } });
  CCAudio.sfx("level"); logIt("第 "+rno()+" 期成团"); save(); syncAll(app);
  notify(app, "第 "+rno()+" 期已成团，"+n+" 个订单进入备货，成团后 "+ROUND.shipDays+" 天内发货");
}
function failRound(app){
  var n = 0; S.buys.forEach(function(o){ if(o.pool==="pending"){ refundOrder(app, o, "到期未满 "+ROUND.need+" 单，系统已自动原路全额退款。", true); n++; } });
  save(); syncAll(app);
  notify(app, n ? "第 "+rno()+" 期未满 "+ROUND.need+" 单，"+n+" 个订单已自动全额退款，并已通知用户" : "没有待成团订单");
}
function newRound(app){ S.roundNo = rno()+1; S.roundHave = ROUND.base; S.roundFormed = false; save(); syncAll(app); notify(app, "已开启第 "+S.roundNo+" 期，当前 "+S.roundHave+" / "+ROUND.need+" 单"); }
function adminShip(app, o, co, no){
  o.express = {co:co, no:no}; o.step = Math.max(o.step, 2); o.times[2] = nowStr(); o.times[1] = o.times[1]||nowStr(); save(); syncAll(app);
  notify(app, "订单 "+o.id+" 已发货："+co+" "+no+"，已通知用户");
}

/* ---------- 咖啡铺 ---------- */
App.prototype.cartGet = function(){
  if(!this.cart) this.cart = {sku:"100", way:"fruit", who:"self", personal:true, theirAddr:true, tpl:0, msg:TPLS[0].t, from:"陈先生",
    name:"陈先生", phone:"138****6688", addr:"广东省广州市天河区××路 1 号", rName:"林小姐", rPhone:"139****2266", rAddr:"上海市徐汇区××路 88 号"};
  return this.cart;
};
function noticeCard(){
  ensure(); if(!S.notices.length) return '';
  return '<div class="card notice"><div class="row" style="margin-bottom:6px"><h4 style="margin:0">消息通知</h4><span class="tag">'+S.notices.length+' 条</span></div>'
    + S.notices.slice(0,3).map(function(n){ return '<div class="nt"><i></i><div><div style="font-size:13px">'+esc(n.t)+'</div><div class="muted">'+n.d+'</div></div></div>'; }).join("")+'</div>';
}
App.prototype.vShop = function(){
  ensure(); var c = this.cartGet(), way = c.way, tier = tiers().find(function(t){ return t.k===c.sku; }) || tiers()[0];
  if(way==="direct" && c.sku==="coop") c.sku = "100";
  var sk = way==="direct" ? SKUS[c.sku] : tier, price = sk.price, g = sk.g;
  var specList = way==="fruit" ? tiers() : [{k:"100",g:100,price:329,name:"100 g",sub:"约 10 杯"},{k:"250",g:250,price:699,name:"250 g",sub:"约 25 杯"}];
  var spec = way==="fruit" ? specList.map(function(t){ return tierCard(t, t.k===c.sku); }).join("") :
    specList.map(function(t){ var on=c.sku===t.k; return '<button class="spec '+(on?"on":"")+'" data-sku="'+t.k+'"><div class="spec-g serif">'+t.g+'<small> g</small></div><div class="spec-p">'+yuan(t.price)+'</div><div class="muted">'+t.sub+' · ¥'+(t.price/t.g).toFixed(2)+'/g</div>'+(t.k==="250"?'<span class="spec-tag">比买 2.5 袋省 ¥123</span>':'')+'<i class="spec-ck"></i></button>'; }).join("");
  var mine = S.buys.length;
  return '<div class="page content shopv">'+stdTopbar(this, "咖啡铺", null, '<button class="tag" id="myBuys" style="border:0">我的订单'+(mine?" "+mine:"")+'</button>')
  + '<div class="scroll">'
  + '<div class="card shop-hero"><div class="sh-l">'+pkgHTML({personal:true, g:g, size:8.2, days:days()})+'</div><div class="sh-r">'
  +   '<span class="tag warn">预购 · 第 '+rno()+' 期</span>'
  +   '<div class="serif" style="font-size:20px;font-weight:700;margin:8px 0 4px;line-height:1.3">印尼猫屎咖啡<br>中度烘焙熟豆</div>'
  +   '<div class="muted">每一批可查产地与批次，批批正宗。</div></div></div>'
  + noticeCard()
  + '<div class="card"><div class="row"><h4 style="margin:0">本期拼批进度</h4><span class="muted">'+ROUND.end+' 截止</span></div>'+(S.roundFormed?'<div style="margin-top:10px"><span class="tag ok">第 '+rno()+' 期已成团</span> <span class="muted">现在下单直接备货</span></div>':progressBar(S.roundHave, ROUND.need))
  +   '<div class="rules"><span>满 '+ROUND.need+' 单成团</span><span>成团后 '+ROUND.shipDays+' 天内发货</span><span>未成团全额退款并通知</span></div></div>'
  + '<div class="card"><h4>怎么买</h4><div class="ways"><button class="way '+(way==="fruit"?"on":"")+'" data-way="fruit"><b>买金果，自己喂</b><span>推荐 · 付款后金果当天到账，喂满再申请寄送，腰封印上你家猫的喂养天数</span></button>'
  +   '<button class="way '+(way==="direct"?"on":"")+'" data-way="direct"><b>预购一袋，直接寄</b><span>不喂养，成团后直接发货；可送朋友、和同事合买</span></button></div></div>'
  + '<div class="card"><h4>选规格</h4><div class="'+(way==="fruit"?"ft-list":"specs")+'">'+spec+'</div></div>'
  + '<div class="card why"><h4>为什么在这里买</h4>'
  +   '<div class="why-i"><b>1</b><span>买的是<strong>自己养了一个多月的猫</strong>做出来的那一批，腰封印着猫名、头像、喂养天数</span></div>'
  +   '<div class="why-i"><b>2</b><span>每批都能查<strong>产地和批次</strong>，批批正宗、可溯源</span></div>'
  +   '<div class="why-i"><b>3</b><span>可以<strong>送朋友、送同事</strong>：送出去的是“我家猫做的咖啡”，也能和同事合养合买</span></div></div>'
  + '<div class="card"><div class="row"><div><h4 style="margin:0">我的账本</h4><div class="muted">真实份额 '+fmt(S.ledger)+' g，距寄送门槛还差 '+fmt(Math.max(0,tgt()-S.ledger))+' g</div></div><button class="btn light sm" data-go="ledger">看账本</button></div></div>'
  + '<div style="text-align:center;padding:4px 0 8px"><button class="linkbtn demo-only" data-go="admin">后台（演示入口）</button></div>'
  + '</div><div class="orderAction"><button class="btn block red" id="goCheckout">'+(way==="fruit"?'买金果 '+yuan(price)+' · 到账 '+Math.round(g)+' 颗金果':'预购 '+yuan(price)+' · 去下单')+'</button></div></div>';
};

/* ---------- 下单页（直接寄一袋） ---------- */
App.prototype.vCheckout = function(){
  ensure(); var c = this.cartGet(); if(c.sku==="coop") c.sku="100"; var sk = SKUS[c.sku], mem = 1+S.coMembers.length;
  var who = [["self","自己喝"],["gift","送朋友/同事"],["coop","合养合买"]].map(function(w){ return '<button data-who="'+w[0]+'" class="'+(c.who===w[0]?"on":"")+'">'+w[1]+'</button>'; }).join("");
  var body = "";
  if(c.who==="self"){
    body = '<div class="card"><h4>收货地址</h4>'
      + '<input class="inp" data-f="name" placeholder="收件人姓名" value="'+esc(c.name)+'" style="'+INP+'"/>'
      + '<input class="inp" data-f="phone" placeholder="手机号" value="'+esc(c.phone)+'" style="'+INP+'"/>'
      + '<input class="inp" data-f="addr" placeholder="详细地址" value="'+esc(c.addr)+'" style="'+INP+'"/><div class="muted">演示地址，提交时会检查是否完整。</div></div>';
  } else if(c.who==="gift"){
    body = '<div class="card"><h4>收礼人</h4>'
      + '<input class="inp" data-f="rName" placeholder="TA 的称呼" value="'+esc(c.rName)+'" style="'+INP+'"/>'
      + '<div class="row" style="margin-bottom:10px"><div><div style="font-weight:600;font-size:14px">让 TA 自己填地址</div><div class="muted">TA 打开礼物页时填写，你不用问地址</div></div><button class="sw '+(c.theirAddr?"on":"")+'" id="swTheir" aria-label="让 TA 自己填地址"><i></i></button></div>'
      + (c.theirAddr?'':'<input class="inp" data-f="rPhone" placeholder="TA 的手机号" value="'+esc(c.rPhone)+'" style="'+INP+'"/><input class="inp" data-f="rAddr" placeholder="详细地址" value="'+esc(c.rAddr)+'" style="'+INP+'"/>')+'</div>'
      + '<div class="card"><h4>贺卡留言</h4><div class="tpls">'+TPLS.map(function(t,i){ return '<button data-tpl="'+i+'" class="'+(c.tpl===i?"on":"")+'">'+t.n+'</button>'; }).join("")+'</div>'
      + '<textarea id="giftMsg" maxlength="60" style="'+INP+'height:76px;padding-top:10px">'+esc(c.msg)+'</textarea>'
      + '<div class="row" style="margin-bottom:10px"><span class="muted">署名</span><input class="inp" data-f="from" value="'+esc(c.from)+'" style="'+INP+'width:60%;margin:0;height:38px;text-align:right"/></div>'
      + this.cardHTML({msg:c.msg, from:c.from, to:c.rName, catName:S.name, coat:S.coat})
      + '<div class="muted" style="margin-top:8px">收礼人会收到一个拆礼物页面，能看到贺卡、专属包装和批次信息。</div></div>';
  } else {
    var slots = [{n:"我",c:S.coat}].concat(S.coMembers);
    var per = Math.round(sk.g/slots.length*10)/10;
    body = '<div class="card"><div class="row"><h4 style="margin:0">合养伙伴</h4><span class="tag">'+mem+' / 5 人</span></div>'
      + '<div class="slots">'+[0,1,2,3,4].map(function(i){ var m=slots[i]; return m?'<div><div class="slot miniCat" data-coat="'+m.c+'"></div><div class="muted">'+esc(m.n)+'</div></div>':'<div><div class="slot empty">'+(i===mem?'<button id="coInvite">+</button>':'')+'</div><div class="muted">&nbsp;</div></div>'; }).join("")+'</div>'
      + '<div class="muted">一人下单付款，成团发货后熟豆按人数平均记入每位伙伴的账本：现在 '+mem+' 人，每人约 '+per+' g。邀请不给现金、不分佣。</div>'
      + (mem<2?'<div class="muted" style="color:#a35b1d;margin-top:6px">至少邀请 1 位伙伴才能合买。</div>':'')+'</div>'
      + '<div class="card"><h4>收货地址</h4><input class="inp" data-f="name" value="'+esc(c.name)+'" style="'+INP+'"/><input class="inp" data-f="addr" value="'+esc(c.addr)+'" style="'+INP+'"/><div class="muted">由下单人收货，办公室地址也可以。</div></div>';
  }
  var okDisabled = (c.who==="coop" && mem<2);
  return '<div class="page content shopv">'+stdTopbar(this, "确认预购", "shop")
  + '<div class="scroll">'
  + '<div class="card"><div class="row"><div><div style="font-weight:700;font-size:16px">猫屎咖啡 · 烘焙熟豆 '+sk.g+' g</div><div class="muted">第 '+rno()+' 期预购 · '+ROUND.end+' 截止 · 满 '+ROUND.need+' 单成团</div></div><div class="serif" style="font-size:22px;font-weight:800;color:#c8372d">'+yuan(sk.price)+'</div></div></div>'
  + '<div class="card"><h4>买给谁</h4><div class="whos">'+who+'</div></div>'
  + pkgCard(this, c.personal, sk.g, true)
  + body
  + '<div class="card"><h4>预购规则</h4><div class="muted">满 '+ROUND.need+' 单成团，成团后 '+ROUND.shipDays+' 天内发货；到期未成团，自动原路全额退款并通知你；成团前可随时取消并全额退款。每批可查产地与批次，品质不符全额退款。</div></div>'
  + '</div><div class="orderAction"><button class="btn block red" id="payBtn" '+(okDisabled?"disabled":"")+'>确认并支付 '+yuan(sk.price)+'</button></div></div>';
};
App.prototype.cardHTML = function(o){
  return '<div class="gcard"><div class="gcard-h">'+(o.to?'给 '+esc(o.to):'给你')+'</div><div class="gcard-m serif">'+esc(o.msg||"")+'</div><div class="gcard-f"><div class="miniCat gcard-av" data-coat="'+(o.coat||"classic")+'"></div><span>—— '+esc(o.from||"")+' 和 '+esc(o.catName||"Kopi")+'</span></div></div>';
};

/* ---------- 订单列表 ---------- */
var OTABS = [["all","全部"],["feed","喂养中"],["pool","待成团"],["ship","备货发货"],["done","已完成"],["refund","退款售后"]];
App.prototype.vOrders = function(){
  ensure(); var tab = this.ordTab||"all";
  var list = S.buys.slice().reverse().filter(function(o){ return tab==="all" || tabOf(o)===tab; });
  var rows = list.map(function(o){
    var d = o.mode==="fruit" ? "买金果 · "+Math.round(o.goldTotal)+" 颗金果" : o.mode==="redeem" ? "账本兑换 · "+o.grams+" g" : (o.gift?"送礼 · ":o.coop?"合买 · ":"")+"猫屎咖啡 "+o.grams+" g";
    return '<div class="orow" data-buy="'+o.id+'"><div class="orow-t"><b>'+d+'</b><span class="tag '+stCls(o)+'">'+stLabel(o)+'</span></div><div class="muted">订单 '+o.id+' · '+o.paidAt+(o.price?" · "+yuan(o.price):" · 免费兑换")+'</div></div>';
  }).join("");
  return '<div class="page content shopv">'+stdTopbar(this, "我的订单", "shop")
  + '<div class="scroll">'+noticeCard()
  + '<div class="otabs">'+OTABS.map(function(t){ return '<button data-otab="'+t[0]+'" class="'+(t[0]===tab?"on":"")+'">'+t[1]+'</button>'; }).join("")+'</div>'
  + (rows?'<div class="card" style="padding:6px 16px">'+rows+'</div>':'<div class="card" style="text-align:center"><div class="muted">'+(S.buys.length?"这一类下没有订单":"还没有订单，去咖啡铺买金果或预购一袋")+'</div><button class="btn sm" data-go="shop" style="margin-top:12px">去咖啡铺</button></div>')
  + '<div style="text-align:center;padding:4px 0 8px"><button class="linkbtn demo-only" data-go="admin">后台（演示入口）</button></div>'
  + '</div></div>';
};

/* ---------- 订单详情 ---------- */
function expressLine(o){ return o.express ? o.express.co+" · "+o.express.no : "后台录入单号后显示"; }
function timeline(o){
  return '<div class="stl">'+STAGES.map(function(s,i){
    return '<div class="stli'+(i<=o.step?" on":"")+(i===o.step?" cur":"")+'"><i></i><div><div class="stln">'+s[0]+'</div><div class="muted">'+(i<=o.step?(o.times[i]||"")+" · ":"")+(i===2&&o.express?expressLine(o):s[1])+'</div></div></div>';
  }).join("")+'</div>';
}
function afterCard(o){
  var a = o.after; if(!a) return '';
  var st = a.status, steps = ["已提交申请","客服审核中", st==="refunded"?"已退款":st==="rejected"?"已驳回":"审核结果"];
  var cur = st==="applied"?1:2;
  return '<div class="card st-card"><div class="row"><h4 style="margin:0">售后 · 退款状态</h4><span class="tag '+(st==="refunded"?"ok":"warn")+'">'+(st==="refunded"?"已退款":st==="rejected"?"已驳回":"处理中")+'</span></div>'
    + '<div class="stl" style="margin-top:12px">'+steps.map(function(s,i){ return '<div class="stli'+(i<=cur?" on":"")+(i===cur?" cur":"")+'"><i></i><div><div class="stln">'+s+'</div><div class="muted">'+(i===0?a.at+" · "+esc(a.reason):i===1?"客服核实批次与包装":st==="refunded"?"品质不符，已原路全额退款 "+yuan(o.price||0):st==="rejected"?"未通过，可联系客服":"等待结果")+'</div></div></div>'; }).join("")+'</div>'
    + (st==="applied"?'<div class="demo-row"><button class="btn sm" id="asPass">演示：客服审核通过，全额退款</button></div>':'')+'</div>';
}
App.prototype.vBuy = function(){
  ensure(); var o = findOrder(this.buyId) || S.buys[S.buys.length-1];
  if(!o) return this.vOrders();
  var pend = o.shipReq && o.pool==="pending", ref = o.pool==="refunded", feeding = o.mode==="fruit" && !o.shipReq && !ref && !o.after;
  var formedShip = o.shipReq && o.pool==="formed" && !(o.after && o.after.status==="refunded"), unclaimed = o.gift && o.theirAddr;
  var recvd = formedShip && !unclaimed && o.step>=5, done = o.status==="done";
  var head = "", action = "";
  if(ref){
    head = '<div class="card st-card"><span class="tag ok">已退款</span><div class="serif st-t">已原路全额退款 '+(o.price?yuan(o.price):"")+'</div><div class="muted">'+esc(o.refundWhy||"")+' 已通过消息通知你。退款预计 1–3 个工作日到账（演示，未真实扣款）。'+(o.mode==="fruit"?" 未喂的金果已作废。":"")+(o.mode==="redeem"?" 份额已退回账本。":"")+'</div><div class="demo-row"><button class="btn sm" data-go="shop">再去咖啡铺看看</button></div></div>';
  } else if(feeding){
    var fed = Math.min(o.grams, S.ledger), left = Math.max(0, o.grams-S.ledger), pct = Math.round(fed/o.grams*100);
    head = '<div class="card st-card"><div class="row"><span class="tag warn">'+stLabel(o)+'</span><span class="muted">订单 '+o.id+'</span></div><div class="serif st-t">喂养中：已喂出 '+fmt(fed)+' / '+o.grams+' g</div>'
      + '<div class="pool"><div class="pool-bar"><i style="width:'+pct+'%"></i></div><div class="row" style="margin-top:6px"><span class="muted">金果余 '+Math.floor(S.gold)+' 颗</span><span class="muted">'+(left>0?"距寄送门槛还差 "+fmt(left)+" g":"已攒满，可以申请寄送")+'</span></div></div>'
      + (o.pool==="pending"?'<div class="muted" style="margin-top:10px">本期拼批：'+S.roundHave+' / '+ROUND.need+' 单，喂养和拼批同时进行；到期未成团自动全额退款。</div>':'')
      + (o.pool==="pending"?'<div class="demo-row"><button class="btn sm" id="dForm">演示：凑满 '+ROUND.need+' 单，成团</button><button class="btn light sm" id="dFail">演示：到期未成团</button></div>':'')
      + '<div class="demo-row"><button class="btn light sm" id="cancelBuy">取消订单并全额退款</button></div></div>';
    action = left>0 ? '<div class="orderAction"><button class="btn block" data-go="home">去喂 '+esc(S.name)+'（金果 '+Math.floor(S.gold)+' 颗）</button></div>' : '<div class="orderAction"><button class="btn block red" id="reqShip">已攒满，申请寄送</button></div>';
  } else if(pend){
    head = '<div class="card st-card"><div class="row"><span class="tag warn">已支付 · 待成团</span><span class="muted">截止 '+ROUND.end+'</span></div><div class="serif st-t">等待成团，满 '+ROUND.need+' 单就发货</div>'+progressBar(S.roundHave, ROUND.need)
      + '<div class="muted" style="margin-top:8px">到期未成团会自动原路全额退款并通知你；成团前取消也是全额退款。</div>'
      + '<div class="demo-row"><button class="btn sm" id="dForm">演示：凑满 '+ROUND.need+' 单，成团</button><button class="btn light sm" id="dFail">演示：到期未成团</button></div>'
      + '<div class="demo-row"><button class="btn light sm" id="cancelBuy">取消订单并全额退款</button></div></div>';
  } else if(formedShip){
    if(unclaimed){
      head = '<div class="card st-card"><span class="tag warn">待收礼人领取</span><div class="serif st-t">已成团，等 TA 填写地址</div><div class="muted">收礼人领取并填写地址后才会发货，领取后物流会同步显示在这里。</div><div class="demo-row"><button class="btn sm" id="viewUnbox">演示：切换为收礼人去领取</button><button class="btn light sm" id="shareGift">分享给 TA</button></div></div>';
    } else {
      head = '<div class="card st-card"><div class="row"><span class="tag '+stCls(o)+'">'+stLabel(o)+'</span><span class="muted">订单 '+o.id+'</span></div><div class="serif st-t">'+(done?"已收货，谢谢你的陪伴":o.step<2?"已成团，正在备货":o.step<5?"正在路上":"包裹已签收")+'</div>'
        + (o.gift&&o.claimed?'<div class="muted" style="margin-top:6px">'+esc(o.name)+' 已领取，收货地址已脱敏，物流对你可见。</div>':'')+'</div>'
        + '<div class="card"><h4>物流轨迹</h4>'+timeline(o)+'<div class="muted" style="margin-top:8px">快递：'+expressLine(o)+'。节点为示意。</div></div>';
      if(!done && !o.after){
        action = '<div class="orderAction"><button class="btn block" id="'+(o.step===1?"toAdmin":o.step===5?"bRecv":"bNext")+'">'+(o.step===0?"演示：贴好专属腰封":o.step===1?"去后台录入单号发货（演示）":o.step===4?"演示：包裹已签收":o.step===5?"确认收货":"演示：推进到下一节点")+'</button></div>';
      }
    }
  }
  var post = '';
  if(recvd || done){
    post = '<div class="card"><h4>收货之后</h4><div class="tiles">'
      + '<button class="tile" id="postScan"><b>扫溯源码</b><span>查这一袋的批次</span></button>'
      + '<button class="tile" id="postReview"><b>'+(o.review?"我的评价 "+"★".repeat(o.review.stars):"评价晒单")+'</b><span>'+(o.review?"查看晒单卡":"分享给朋友")+'</span></button>'
      + '<button class="tile" data-go="shop"><b>再次购买</b><span>去咖啡铺</span></button>'
      + '<button class="tile" data-go="home"><b>继续养猫</b><span>回到猫窝</span></button></div>'
      + (o.review?'<div style="margin-top:12px">'+reviewCard(o)+'</div>':'')+'</div>';
  }
  var asale = '';
  if(!o.after && !ref && o.shipReq && o.pool==="formed" && !unclaimed && o.step>=2){
    asale = '<div class="card"><div class="row"><div><h4 style="margin:0">售后</h4><div class="muted">品质不符，全额退款</div></div><button class="btn light sm" id="postAfter">申请退款</button></div></div>';
  }
  var giftC = (o.gift && o.shipReq) ? '<div class="card"><h4>礼物</h4>'+this.cardHTML({msg:o.msg,from:o.from,to:o.name,catName:o.catName,coat:o.coat})
    + '<div class="demo-row" style="margin-top:12px"><button class="btn sm" id="shareGift">分享给 TA</button><button class="btn light sm" id="viewUnbox">预览 TA 收到的页面</button></div></div>' : '';
  var pk = '<div class="card"><div class="row" style="margin-bottom:8px"><h4 style="margin:0">我的专属包装</h4><span class="tag">'+(o.personal?"印上我的猫":"通用腰封")+'</span></div><div class="pkg-stage">'+pkgHTML({personal:o.personal,g:o.grams,name:o.catName,days:o.shipReq?o.days:days(),batch:o.batch,no:o.bagNo,coat:o.coat,size:9})+'</div></div>';
  var info = '<div class="card"><h4>订单信息</h4><div class="kv">'
    + '<span class="muted">商品</span><span>'+(o.mode==="fruit"?"咖啡果 "+Math.round(o.goldTotal)+" 颗（=熟豆 "+o.grams+" g）":"猫屎咖啡 "+o.grams+" g · 中度烘焙熟豆")+'</span>'
    + '<span class="muted">金额</span><span>'+(o.price?yuan(o.price)+"（演示支付，未扣款）":"账本份额兑换，免费")+'</span>'
    + '<span class="muted">方式</span><span>'+(o.mode==="fruit"?"买金果，自己喂":o.mode==="redeem"?"账本兑换":o.gift?"直接寄送 · 送 "+esc(o.name):o.coop?"合养合买（"+o.members.length+" 人，每人约 "+(Math.round(o.grams/o.members.length*10)/10)+" g）":"直接寄送")+'</span>'
    + '<span class="muted">收货</span><span>'+(!o.shipReq?"申请寄送时填写":o.gift&&o.theirAddr?"由收礼人填写":o.gift?esc(o.name)+" · "+maskAddr(o.addr):esc(o.name)+" · "+esc(o.addr))+'</span>'
    + '<span class="muted">下单时间</span><span>'+o.paidAt+'</span></div></div>';
  var formed = o.pool==="formed";
  var trace = '<div class="card"><div class="row" style="margin-bottom:8px"><h4 style="margin:0">批次与溯源</h4>'+(formed?'<span class="tag ok">批次已分配</span>':'<span class="tag">成团后分配</span>')+'</div><div class="kv">'
    + '<span class="muted">批次号</span><span>'+(formed?o.batch:"成团后分配，当前预计 "+o.batch)+'</span>'
    + '<span class="muted">产地</span><span>印度尼西亚</span>'
    + '<span class="muted">来源档案</span><span>'+(formed?"供应商单证与批次档案，可查看":"成团后可查看")+'</span>'
    + '<span class="muted">检测报告</span><span>如有则展示</span></div>'
    + '<div class="row" style="margin-top:10px"><span class="muted">品质不符，全额退款</span><button class="btn light sm" id="postScan2">扫溯源码</button></div></div>';
  return '<div class="page content shopv">'+stdTopbar(this, "订单详情", "orders", '<button class="tag" data-go="shop" style="border:0">咖啡铺</button>')
    + '<div class="scroll">'+head+afterCard(o)+post+giftC+asale+pk+info+trace+'</div>'+action+'</div>';
};
function reviewCard(o){
  var r = o.review;
  return '<div class="gcard"><div class="gcard-h">'+"★".repeat(r.stars)+"☆".repeat(5-r.stars)+' · 晒单</div><div class="gcard-m serif">'+esc(r.text||"这是我家猫做的咖啡。")+'</div><div class="gcard-f"><div class="miniCat gcard-av" data-coat="'+(o.coat||"classic")+'"></div><span>'+esc(o.catName||"Kopi")+' 已喂养 '+o.days+' 天 · 批次 '+o.batch+'</span></div><div class="chips2" style="margin-top:8px">'+(r.tags||[]).map(function(t){ return '<span class="chip2">'+t+'</span>'; }).join("")+'</div></div>';
}

/* ---------- 后台（演示） ---------- */
App.prototype.vAdmin = function(){
  ensure(); var self = this, rows = S.buys.slice().reverse().map(function(o){
    var can = o.shipReq && o.pool==="formed" && !o.after && !(o.gift && o.theirAddr) && o.step<2 && o.status!=="done";
    var mine = '<div class="orow" style="cursor:default"><div class="orow-t"><b>'+o.id+' · '+(o.mode==="fruit"?"买果 "+Math.round(o.goldTotal)+" 颗":o.grams+" g")+'</b><span class="tag '+stCls(o)+'">'+stLabel(o)+'</span></div>'
      + '<div class="muted">用户：陈先生'+(o.gift?" → "+esc(o.name):"")+' · '+(o.price?yuan(o.price):"免费兑换")+' · 收货：'+(o.shipReq?(o.gift&&o.theirAddr?"待收礼人填写":maskAddr(o.addr)):"未申请寄送")+'</div>'
      + (o.express?'<div class="muted">运单：'+expressLine(o)+'</div>':'')
      + '<div class="adm-acts">'
      + (can?'<button class="btn sm" data-ashipf="'+o.id+'">发货录单号</button>':'')
      + (o.after&&o.after.status==="applied"?'<button class="btn sm" data-apass="'+o.id+'">同意退款</button><button class="btn light sm" data-arej="'+o.id+'">驳回</button>':'')
      + (o.pool!=="refunded" && !(o.after&&o.after.status==="refunded") && o.status!=="done"?'<button class="btn light sm" data-arefund="'+o.id+'">退款</button>':'')
      + '</div>'
      + '<div class="adm-form" id="af-'+o.id+'" style="display:none"><select class="inp" style="'+INP+'margin-bottom:8px" id="afc-'+o.id+'">'+COURIERS.map(function(c){ return '<option>'+c+'</option>'; }).join("")+'</select><input class="inp" id="afn-'+o.id+'" value="SF'+(1000000000+Math.floor(Math.random()*8999999999))+'" style="'+INP+'margin-bottom:8px"/><button class="btn sm" data-aship="'+o.id+'">确认发货并通知用户</button></div></div>';
    return mine;
  }).join("");
  var others = Math.max(0, S.roundHave - S.buys.filter(function(o){ return o.pool!=="refunded"; }).length);
  return '<div class="page content shopv adminv">'+stdTopbar(this, "后台 · 订单管理", "orders")
  + '<div class="scroll"><div class="card adm-banner"><b>管理员视角（演示）</b><span class="muted">真实版本是独立的管理后台，这里只演示一人公司每天要做的几件事</span></div>'
  + '<div class="card"><div class="row"><h4 style="margin:0">第 '+rno()+' 期拼批</h4>'+(S.roundFormed?'<span class="tag ok">已成团</span>':'<span class="tag warn">拼批中</span>')+'</div>'
  + progressBar(S.roundHave, ROUND.need)+'<div class="muted" style="margin-top:6px">其中其他用户 '+others+' 单（演示数据），我的订单 '+S.buys.filter(function(o){ return o.pool!=="refunded"; }).length+' 单。</div>'
  + '<div class="demo-row"><button class="btn sm" id="aForm" '+(S.roundFormed?"disabled":"")+'>标记成团</button><button class="btn light sm" id="aFail">到期未成团，批量退款</button><button class="btn light sm" id="aNew">开启新一期</button></div></div>'
  + (window.KX ? KX.adminCards() : '')
  + '<div class="card"><h4>订单（'+S.buys.length+'）</h4>'+(rows||'<div class="muted">还没有订单</div>')+'</div>'
  + '</div></div>';
};

/* ---------- 收礼人视角 ---------- */
App.prototype.vUnbox = function(){
  var o = findOrder(this.unboxId); if(!o) return this.vShop();
  var st = this.unboxStage||0, from = o.from||"陈先生", who = o.name||"你", needAddr = o.theirAddr;
  var box = '<svg class="gbox" viewBox="0 0 220 200" width="220" height="200"><ellipse cx="110" cy="188" rx="82" ry="9" fill="rgba(60,35,15,.16)"/>'
    + '<rect x="34" y="92" width="152" height="92" rx="10" fill="#c8372d"/><rect x="98" y="92" width="24" height="92" fill="#f3d58a"/>'
    + '<g class="glid"><rect x="26" y="68" width="168" height="34" rx="9" fill="#d8503f"/><rect x="98" y="68" width="24" height="34" fill="#f6dd9c"/><path d="M110 68c-12-26-42-24-38-8 3 10 24 8 38 8zM110 68c12-26 42-24 38-8-3 10-24 8-38 8z" fill="none" stroke="#f3d58a" stroke-width="7" stroke-linejoin="round"/></g></svg>';
  var stage;
  if(st===0){
    stage = '<div class="ub-c"><div class="ub-sm">'+esc(from)+' 和 '+esc(o.catName||"Kopi")+'</div><div class="serif ub-h">送你一份礼物</div><div class="ub-box" id="ubBox">'+box+'</div><button class="btn red" id="ubOpen" style="margin-top:6px">拆开礼物</button><div class="muted" style="margin-top:10px">点一下礼盒也可以</div></div>';
  } else {
    stage = '<div class="ub-c open"><div class="serif ub-h" style="font-size:22px">'+esc(who)+'，这是一份“我家猫做的咖啡”</div>'
      + this.cardHTML({msg:o.msg||TPLS[0].t, from:from, to:null, catName:o.catName||"Kopi", coat:o.coat||S.coat})
      + '<div class="ub-pkg">'+pkgHTML({personal:o.personal!==false,g:o.grams,name:o.catName,days:o.days,batch:o.batch||ROUND.batch,no:o.bagNo,coat:o.coat,size:9})+'</div>'
      + '<div class="card" style="text-align:left;margin-top:6px"><div class="kv"><span class="muted">这只猫</span><span>'+esc(o.catName||"Kopi")+'，已喂养 '+(o.days||days())+' 天</span><span class="muted">批次</span><span>'+(o.batch||ROUND.batch)+' · 可查产地与批次</span><span class="muted">预计发货</span><span>成团后 '+ROUND.shipDays+' 天内</span></div></div>'
      + (st===1
        ? (needAddr
          ? '<div class="card" style="text-align:left"><h4>填写你的收货信息</h4><input class="inp" id="uName" value="'+esc(o.name||"")+'" placeholder="姓名" style="'+INP+'"/><input class="inp" id="uPhone" placeholder="手机号" value="139****2266" style="'+INP+'"/><input class="inp" id="uAddr" placeholder="详细地址" value="上海市徐汇区××路 88 号" style="'+INP+'"/><div class="muted">地址只用于寄送，送礼人只能看到脱敏后的地址。</div></div>'
          : '<div class="card" style="text-align:left"><div class="muted">收货信息已由送礼人填写：'+esc(o.name||"")+' · '+esc(o.addr||"")+'</div></div>')
          + '<button class="btn block red" id="ubClaim">'+(needAddr?"领取这份礼物":"确认领取")+'</button>'
        : '<div class="card claimed"><svg viewBox="0 0 52 52" width="46" height="46"><circle cx="26" cy="26" r="24" fill="none" stroke="#4aa05a" stroke-width="3"/><path d="M15 27l8 8 15-17" fill="none" stroke="#4aa05a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="serif" style="font-size:18px;font-weight:700;margin:6px 0">已领取</div>'
          + (o.pool==="formed"&&o.shipReq?'<div style="width:100%;text-align:left">'+timeline(o)+'</div><div class="muted" style="margin-top:6px">送礼人也能看到这份物流。</div>':'<div class="muted">本期成团后 '+ROUND.shipDays+' 天内发货；到期未成团会自动退款给送礼人。</div>')+'</div>'
          + '<button class="btn block" id="ubFollow">我也养一只咖啡猫</button><div class="muted" style="margin-top:8px">养出来的咖啡，也可以送给别人。</div><button class="linkbtn" id="ubBack2" style="margin-top:6px">返回送礼人视角</button>')
      + '</div>';
  }
  return '<div class="page content unboxv"><div class="ub-bar">'+this.statusbar(false)+'<div class="ub-tip"><button class="iconbtn" id="ubBack">'+IC.back+'</button><span>收礼人看到的页面（演示）</span><span style="width:40px"></span></div></div><div class="scroll ub-scroll">'+stage+'</div></div>';
};

/* ---------- 溯源码、评价、售后 ---------- */
function openTrace(app, o){
  var batch = (o&&o.batch)||ROUND.batch, bag = (o&&o.bagNo)||"0042";
  var m = mkSheet(app, '<div class="fs-h"><div class="scan"><i></i></div><div class="serif" style="font-size:19px;font-weight:800">已扫描溯源码</div><div class="muted">'+batch+'-'+bag+'</div></div>'
    + '<div class="kv" style="margin:6px 0 12px"><span class="muted">批次号</span><span>'+batch+'</span><span class="muted">产地</span><span>印度尼西亚</span><span class="muted">烘焙日期</span><span>以批次档案为准</span><span class="muted">来源档案</span><span>供应商单证、进口单证，可查看</span><span class="muted">检测报告</span><span>如有则展示（后台开关）</span>'+(o?'<span class="muted">这一袋</span><span>'+esc(o.catName||"Kopi")+' 喂养 '+o.days+' 天 · 第 '+bag+' 袋</span>':'')+'</div>'
    + '<div class="muted" style="margin-bottom:12px">批批正宗、可溯源。品质不符，全额退款。</div><div class="gm-btns"><button class="btn light" id="scClose">关闭</button><button class="btn" id="scGo">去溯源页</button></div>');
  m.querySelector("#scClose").onclick = m.close; m.querySelector("#scGo").onclick = function(){ m.close(); app.go("trace"); };
  CCAudio.sfx("level");
}
function openReview(app, o){
  var stars = 5, tags = {}, TG = ["香气好","口感顺滑","包装好看","物流快","喂养体验有趣"];
  var m = mkSheet(app, '<div class="fs-h"><div class="serif" style="font-size:19px;font-weight:800">评价并晒单</div><div class="muted">会生成一张“我家猫做的咖啡”晒单卡，可分享给朋友</div></div>'
    + '<div class="stars" id="rvStars"></div><div class="tpls" id="rvTags" style="margin:10px 0"></div>'
    + '<textarea id="rvText" maxlength="80" style="'+INP+'height:72px;padding-top:10px">'+"我家 "+esc(o.catName||"Kopi")+" 做的咖啡，第一口就很惊喜。"+'</textarea>'
    + '<div class="gm-btns"><button class="btn light" id="rvNo">取消</button><button class="btn red" id="rvOk">提交并生成晒单卡</button></div>');
  function draw(){
    m.querySelector("#rvStars").innerHTML = [1,2,3,4,5].map(function(i){ return '<button data-s="'+i+'" class="'+(i<=stars?"on":"")+'">★</button>'; }).join("");
    m.querySelectorAll("#rvStars button").forEach(function(b){ b.onclick=function(){ stars=+b.dataset.s; CCAudio.sfx("toggle", true); draw(); }; });
    m.querySelector("#rvTags").innerHTML = TG.map(function(t){ return '<button data-t="'+t+'" class="'+(tags[t]?"on":"")+'">'+t+'</button>'; }).join("");
    m.querySelectorAll("#rvTags button").forEach(function(b){ b.onclick=function(){ tags[b.dataset.t]=!tags[b.dataset.t]; draw(); }; });
  }
  draw();
  m.querySelector("#rvNo").onclick = m.close;
  m.querySelector("#rvOk").onclick = function(){ o.review = {stars:stars, text:m.querySelector("#rvText").value, tags:Object.keys(tags).filter(function(k){ return tags[k]; })}; save(); CCAudio.sfx("level"); m.close(); rerender(app); app.toast("已评价，晒单卡已生成"); };
}
function openAfter(app, o){
  var pick = REASONS[0];
  var m = mkSheet(app, '<div class="fs-h"><div class="serif" style="font-size:19px;font-weight:800">申请退款</div><div class="muted">品质不符，全额退款，不收手续费</div></div>'
    + '<div class="tpls" id="asR" style="margin:10px 0"></div><textarea id="asT" maxlength="100" placeholder="补充说明，最好附上照片（演示）" style="'+INP+'height:72px;padding-top:10px"></textarea>'
    + '<div class="gm-btns"><button class="btn light" id="asNo">取消</button><button class="btn red" id="asOk">提交申请</button></div>');
  function draw(){ m.querySelector("#asR").innerHTML = REASONS.map(function(r){ return '<button data-r="'+r+'" class="'+(r===pick?"on":"")+'">'+r+'</button>'; }).join(""); m.querySelectorAll("#asR button").forEach(function(b){ b.onclick=function(){ pick=b.dataset.r; draw(); }; }); }
  draw();
  m.querySelector("#asNo").onclick = m.close;
  m.querySelector("#asOk").onclick = function(){ o.after = {status:"applied", reason:pick, text:m.querySelector("#asT").value, at:nowStr()}; save(); syncAll(app); CCAudio.sfx("share"); m.close(); rerender(app); notify(app, "退款申请已提交，客服核实后处理"); };
}
function afterDecide(app, o, ok){
  if(!o.after) return; o.after.status = ok?"refunded":"rejected"; save(); syncAll(app);
  notify(app, ok ? "订单 "+o.id+" 售后已通过，已全额退款 "+(o.price?yuan(o.price):"") : "订单 "+o.id+" 售后未通过，可联系客服");
}

/* ---------- 事件绑定 ---------- */
function bindShop(app){
  var V = app.views, v = app.view, c = app.cartGet();
  var on = function(id, fn){ var e = V.querySelector(id); if(e) e.onclick = fn; };
  var cur = function(){ return findOrder(app.buyId) || S.buys[S.buys.length-1]; };
  // 首页 / 账本：买咖啡果入口、金果喂食
  if(v==="home"){
    on("#buyFruitH", function(){ CCAudio.sfx("nav", 3); openFruitSheet(app); });
    var gc = V.querySelector("#goldCherry"); if(gc) gc.onclick = function(){ if(window.KX && !KX.goldCapOk(app)) return; if(S.stage!=="idle"){ CCAudio.sfx("error"); app.toast(S.stage==="digesting"?"它还在消化中，稍后再喂":"先收集它的产出吧"); return; } app.feed(gc, app.cat, false, true); };
  }
  if(v==="ledger"){ on("#buyFruitL", function(){ openFruitSheet(app, "更快攒满寄送门槛：1 颗金果 = 1 g 真实熟豆。"); }); }
  if(v==="shop"){
    V.querySelectorAll("[data-sku]").forEach(function(b){ b.onclick=function(){ CCAudio.sfx("toggle", true); c.sku=b.dataset.sku; rerender(app); }; });
    V.querySelectorAll("[data-tier]").forEach(function(b){ b.onclick=function(){ var t = tiers().find(function(x){ return x.k===b.dataset.tier; }); if(t.locked){ app.toast("先邀请合养伙伴，再来分摊"); app.go("social"); return; } CCAudio.sfx("toggle", true); c.sku=t.k; rerender(app); }; });
    V.querySelectorAll("[data-way]").forEach(function(b){ b.onclick=function(){ CCAudio.sfx("toggle", true); c.way=b.dataset.way; rerender(app); }; });
    on("#goCheckout", function(){ CCAudio.sfx("nav", 2);
      if(c.way==="fruit"){ var t = tiers().find(function(x){ return x.k===c.sku; }) || tiers()[0]; if(t.locked){ app.go("social"); return; } payFruit(app, t); }
      else app.go("checkout"); });
    V.querySelectorAll("[data-buy]").forEach(function(b){ b.onclick=function(){ app.buyId=b.dataset.buy; app.go("buy"); }; });
    on("#myBuys", function(){ app.go("orders"); });
  }
  if(v==="orders"){
    V.querySelectorAll("[data-otab]").forEach(function(b){ b.onclick=function(){ app.ordTab=b.dataset.otab; rerender(app); }; });
    V.querySelectorAll("[data-buy]").forEach(function(b){ b.onclick=function(){ app.buyId=b.dataset.buy; app.go("buy"); }; });
  }
  if(v==="checkout"){
    V.querySelectorAll("[data-who]").forEach(function(b){ b.onclick=function(){ CCAudio.sfx("toggle", true); c.who=b.dataset.who; rerender(app); }; });
    V.querySelectorAll("[data-f]").forEach(function(i){ i.oninput=function(){ c[i.dataset.f]=i.value; if(i.dataset.f==="from"||i.dataset.f==="rName") syncCard(); }; });
    on("#swPersonal", function(){ c.personal=!c.personal; CCAudio.sfx("toggle", c.personal); rerender(app); });
    on("#demoDays", function(){ S.demoDays=38; save(); CCAudio.sfx("level"); rerender(app); app.toast("已快进到喂养第 38 天（演示）"); });
    on("#swTheir", function(){ c.theirAddr=!c.theirAddr; CCAudio.sfx("toggle", c.theirAddr); rerender(app); });
    V.querySelectorAll("[data-tpl]").forEach(function(b){ b.onclick=function(){ c.tpl=+b.dataset.tpl; c.msg=TPLS[c.tpl].t; rerender(app); }; });
    var gm = V.querySelector("#giftMsg"); if(gm) gm.oninput=function(){ c.msg=gm.value; syncCard(); };
    function syncCard(){ var m=V.querySelector(".gcard-m"), f=V.querySelector(".gcard-f span"), h=V.querySelector(".gcard-h"); if(m) m.textContent=c.msg; if(f) f.textContent="—— "+c.from+" 和 "+S.name; if(h) h.textContent="给 "+c.rName; }
    on("#coInvite", function(){ if(S.coMembers.length>=4) return; CCAudio.sfx("share"); S.coMembers.push(MATES[S.coMembers.length]); logIt(S.coMembers[S.coMembers.length-1].n+" 加入合养"); save(); syncAll(app); rerender(app); app.toast("已邀请好友加入合养（演示）"); });
    on("#payBtn", function(){
      var sk = SKUS[c.sku], bad = "";
      if(c.who==="self" || c.who==="coop"){ if(!c.name.trim() || c.addr.trim().length<6 || (c.who==="self" && !c.phone.trim())) bad="地址信息不完整，请检查后再提交"; }
      if(c.who==="gift"){ if(!c.rName.trim()) bad="请填写收礼人的称呼"; else if(!c.theirAddr && (c.rAddr.trim().length<6 || !c.rPhone.trim())) bad="收礼人地址不完整，请检查后再提交"; else if(!c.msg.trim()) bad="写一句贺卡留言吧"; }
      if(window.KX) KX.clearBad(V);
      if(bad){ CCAudio.sfx("error"); if(window.KX) KX.markBad(V, c.who==="gift" ? [[!c.rName.trim(),'[data-f="rName"]',"请填写收礼人的称呼"],[!c.theirAddr&&!c.rPhone.trim(),'[data-f="rPhone"]',"请填写 TA 的手机号"],[!c.theirAddr&&c.rAddr.trim().length<6,'[data-f="rAddr"]',"地址太短，请写到门牌号"],[c.rName.trim()&&!c.msg.trim(),"#giftMsg","写一句贺卡留言吧"]] : [[!c.name.trim(),'[data-f="name"]',"请填写收件人姓名"],[c.who==="self"&&!c.phone.trim(),'[data-f="phone"]',"请填写手机号"],[c.addr.trim().length<6,'[data-f="addr"]',"地址太短，请写到门牌号"]]); app.toast(bad); return; }
      payFlow(app, {title:"猫屎咖啡 "+sk.g+" g", sub:"第 "+rno()+" 期预购 · 满 "+ROUND.need+" 单成团", price:sk.price, rows:[["未成团","自动全额退款并通知你"]],
        onDone:function(){ var o = makeOrder(app, sk, c); app.buyId=o.id; app.go("buy"); CCAudio.sfx("level"); notify(app, S.roundFormed?"预购成功，本期已成团，开始备货":"预购成功，成团后 "+ROUND.shipDays+" 天内发货"); }});
    });
  }
  if(v==="buy"){
    var o = cur(); if(!o) return;
    on("#dForm", function(){ formRound(app); rerender(app); });
    on("#dFail", function(){ failRound(app); rerender(app); });
    on("#cancelBuy", function(){ refundOrder(app, o, "你在成团前取消了订单，已全额退款。"); syncAll(app); rerender(app); });
    on("#reqShip", function(){ CCAudio.sfx("nav", 2); app.go("ship"); });
    on("#bNext", function(){ CCAudio.sfx("step"); o.step=Math.min(5,o.step+1); o.times[o.step]=nowStr(); if(o.step===5) notify(app, "订单 "+o.id+" 已签收，记得确认收货"); save(); syncAll(app); rerender(app); });
    on("#toAdmin", function(){ app.go("admin"); });
    on("#bRecv", function(){ CCAudio.sfx("level"); o.status="done"; app.achieve("first-bag","第一袋真咖啡","你的猫做的咖啡送到了"); logIt("订单 "+o.id+" 已确认收货"); save(); syncAll(app); rerender(app); app.toast("收货完成：可以扫码溯源、评价晒单，或继续养猫"); });
    on("#viewUnbox", function(){ app.unboxId=o.id; app.unboxStage=0; app.unboxBack="buy"; app.go("unbox"); });
    on("#shareGift", function(){ CCAudio.sfx("share"); app.toast("已生成礼物链接，分享给 TA 即可拆开（演示）"); });
    on("#postScan", function(){ openTrace(app, o); }); on("#postScan2", function(){ openTrace(app, o); });
    on("#postReview", function(){ if(o.review){ CCAudio.sfx("share"); app.toast("晒单卡已复制，可分享给朋友（演示）"); } else openReview(app, o); });
    on("#postAfter", function(){ openAfter(app, o); });
    on("#asPass", function(){ afterDecide(app, o, true); rerender(app); });
  }
  if(v==="admin"){
    on("#aForm", function(){ formRound(app); rerender(app); });
    on("#aFail", function(){ failRound(app); rerender(app); });
    on("#aNew", function(){ newRound(app); rerender(app); });
    V.querySelectorAll("[data-ashipf]").forEach(function(b){ b.onclick=function(){ var f=V.querySelector("#af-"+b.dataset.ashipf); f.style.display = f.style.display==="none"?"block":"none"; }; });
    V.querySelectorAll("[data-aship]").forEach(function(b){ b.onclick=function(){ var id=b.dataset.aship, o=findOrder(id), co=V.querySelector("#afc-"+id).value, no=V.querySelector("#afn-"+id).value.trim(); if(!no){ app.toast("请填写运单号"); return; } adminShip(app, o, co, no); rerender(app); }; });
    V.querySelectorAll("[data-arefund]").forEach(function(b){ b.onclick=function(){ var o=findOrder(b.dataset.arefund); if(o.shipReq && o.pool==="formed"){ o.after = o.after||{status:"applied", reason:"后台操作退款", at:nowStr()}; afterDecide(app, o, true); } else refundOrder(app, o, "后台已为你全额退款。"); syncAll(app); rerender(app); }; });
    V.querySelectorAll("[data-apass]").forEach(function(b){ b.onclick=function(){ afterDecide(app, findOrder(b.dataset.apass), true); rerender(app); }; });
    V.querySelectorAll("[data-arej]").forEach(function(b){ b.onclick=function(){ afterDecide(app, findOrder(b.dataset.arej), false); rerender(app); }; });
  }
  if(v==="ship" || v==="gift"){
    V.querySelectorAll("[data-stpl]").forEach(function(b){ b.onclick=function(){ var ta=V.querySelector("#rMsg"); if(ta) ta.value=TPLS[+b.dataset.stpl].t; V.querySelectorAll("[data-stpl]").forEach(function(x){ x.classList.toggle("on", x===b); }); }; });
    on("#demoDays", function(){ S.demoDays=38; save(); CCAudio.sfx("level"); rerender(app); app.toast("已快进到喂养第 38 天（演示）"); });
    on("#swPersonal", function(){ app.shipPersonal = app.shipPersonal===false; CCAudio.sfx("toggle", app.shipPersonal!==false); rerender(app); });
    on("#swTheirShip", function(){ app.shipTheir = app.shipTheir===false; CCAudio.sfx("toggle", app.shipTheir!==false); rerender(app); });
    on("#submitShip", function(){ submitShip(app, v==="gift"); });
  }
  if(v==="social"){
    on("#coShop", function(){ c.way="direct"; c.who="coop"; app.go("checkout"); });
    on("#giftShop", function(){ c.way="direct"; c.who="gift"; app.go("checkout"); });
  }
  if(v==="trace"){
    var tb = V.querySelector("#traceBuy"); if(tb) tb.onclick=function(){ app.buyId=tb.dataset.buyid; app.go("buy"); };
    on("#traceScan", function(){ openTrace(app, S.buys.slice(-1)[0]); });
  }
  if(v==="unbox"){
    var o2 = findOrder(app.unboxId); if(!o2) return;
    on("#ubBack", function(){ app.go(app.unboxBack||"shop"); }); on("#ubBack2", function(){ app.go(app.unboxBack||"shop"); });
    var open = function(){
      var b = V.querySelector("#ubBox"); if(!b || b.dataset.o) return; b.dataset.o=1; b.classList.add("opening"); CCAudio.sfx("gift");
      var cc = FX.center(b), l = FX.local(app.root, cc.x, cc.y); FX.burst(app.root, l.x, l.y, ["#ffd36b","#fff3c4","#f2a0a0","#fff","#e46a5a"], 22, 110);
      setTimeout(function(){ app.unboxStage=1; app.render(); }, 900);
    };
    on("#ubOpen", open); on("#ubBox", open);
    on("#ubClaim", function(){
      if(o2.theirAddr){ var n=V.querySelector("#uName").value.trim(), a=V.querySelector("#uAddr").value.trim(); if(window.KX) KX.clearBad(V); if(!n||a.length<6){ CCAudio.sfx("error"); if(window.KX) KX.markBad(V, [[!n,"#uName","请填写姓名"],[a.length<6,"#uAddr","地址太短，请写到门牌号"]]); app.toast("请把收货信息填完整"); return; } o2.addr=a; o2.name=n; o2.theirAddr=false; o2.claimed=true; save(); syncAll(app); }
      CCAudio.sfx("credit"); app.unboxStage=2; app.render(); notify(app, "收礼人已领取礼物，物流会同步给送礼人"); });
    on("#ubFollow", function(){ CCAudio.sfx("share"); app.toast("演示：这里会进入收礼人的领养流程"); });
  }
}

var _after3 = App.prototype.after;
App.prototype.after = function(){ var r = _after3.apply(this, arguments); try{ bindShop(this); }catch(e){ console.error(e); } return r; };

window.SHOPX = {TPLS:TPLS, ROUND:ROUND, STAGES:STAGES, ensure:ensure, days:days, pkgCard:pkgCard, stLabel:stLabel, noFruit:noFruit, openFruitSheet:openFruitSheet, openTrace:openTrace};
})();
