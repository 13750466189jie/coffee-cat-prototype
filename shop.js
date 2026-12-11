/* 咖啡铺 · 直接购买 / 专属包装 / 送礼 / 合养合买
 * 视图：shop（咖啡铺） checkout（下单） buy（预购订单详情） unbox（收礼人视角）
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
var STAGES = [["已成团 · 备货","供应商现货备货"],["贴专属腰封","外贴猫名与批次腰封"],["出库发货","一件代发出库"],["运输中","承运商运输"],["派送中","快递员派送"],["已签收","签收完成"]];
var MATES = [{n:"阿哲",c:"charcoal"},{n:"Mia",c:"cream"},{n:"小林",c:"cinnamon"},{n:"Ken",c:"classic"}];

function ensure(){
  if(!S.buys) S.buys = [];
  if(S.roundHave==null) S.roundHave = ROUND.base;
  if(!S.adoptedAt) S.adoptedAt = Date.now();
}
function days(){ ensure(); return Math.max(Math.floor((Date.now()-S.adoptedAt)/864e5)+1, S.demoDays||0); }
function bagNo(){ return String(40 + S.buys.length + 2).padStart(4,"0"); }
function yuan(n){ return "¥"+n; }
function findOrder(id){ ensure(); return S.buys.find(function(o){ return o.id===id; }) || S.orders.find(function(o){ return o.id===id; }); }
function rerender(app){ var sc=app.views.querySelector(".scroll"), t=sc?sc.scrollTop:0; app.render(); var n=app.views.querySelector(".scroll"); if(n) n.scrollTop=t; }
function stLabel(o){
  if(o.pool==="refunded") return "已退款";
  if(o.pool==="pending") return "已支付 · 待成团";
  if(o.status==="done") return "已完成";
  if(o.step<2) return "已成团 · 备货中";
  if(o.step<5) return "已发货";
  return "已签收";
}
function stCls(o){ return (o.pool==="refunded"||o.pool==="pending")?"warn":(o.status==="done"?"ok":"warn"); }
function stdTopbar(app, title, backTo, right){
  return app.statusbar(false)+'<div class="topbar">'+(backTo?'<button class="iconbtn" data-go="'+backTo+'">'+IC.back+'</button>':'<span></span>')+'<div class="title">'+title+'</div>'+(right||'<span style="width:40px"></span>')+'</div>';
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
    + '<div class="muted" style="margin-top:6px">预览为设计示意，实物以印刷为准。喂养天数按下单当天计算。</div></div>';
}

/* ---------- 咖啡铺 ---------- */
App.prototype.cartGet = function(){
  if(!this.cart) this.cart = {sku:"100", who:"self", personal:true, theirAddr:true, tpl:0, msg:TPLS[0].t, from:"陈先生",
    name:"陈先生", phone:"138****6688", addr:"广东省广州市天河区××路 1 号", rName:"林小姐", rPhone:"139****2266", rAddr:"上海市徐汇区××路 88 号"};
  return this.cart;
};
function progressBar(have, need){
  var p = Math.min(100, Math.round(have/need*100));
  return '<div class="pool"><div class="pool-bar"><i style="width:'+p+'%"></i></div><div class="row" style="margin-top:6px"><span style="font-size:13px"><b style="font-size:17px;color:#c8372d">'+have+'</b> / '+need+' 单成团</span><span class="muted">还差 '+Math.max(0,need-have)+' 单</span></div></div>';
}
App.prototype.vShop = function(){
  ensure(); var c = this.cartGet(), sk = SKUS[c.sku], have = S.roundHave;
  var mine = S.buys.map(function(o){
    return '<div class="row buyrow" data-buy="'+o.id+'"><div><div style="font-weight:600;font-size:14px">'+o.grams+' g · '+(o.gift?"送朋友":o.coop?"合养合买":"自己")+' · '+yuan(o.price)+'</div><div class="muted">订单 '+o.id+'</div></div><span class="tag '+stCls(o)+'">'+stLabel(o)+'</span></div>';
  }).join("");
  var spec = ["100","250"].map(function(k){
    var s = SKUS[k], on = c.sku===k;
    return '<button class="spec '+(on?"on":"")+'" data-sku="'+k+'"><div class="spec-g serif">'+s.g+'<small> g</small></div><div class="spec-p">'+yuan(s.price)+'</div><div class="muted">'+s.cups+' · ¥'+(s.price/s.g).toFixed(2)+'/g</div>'+(k==="250"?'<span class="spec-tag">比买 2.5 袋省 ¥123</span>':'')+'<i class="spec-ck"></i></button>';
  }).join("");
  return '<div class="page content shopv">'+stdTopbar(this, "咖啡铺", null, S.buys.length?'<button class="tag" id="myBuys" style="border:0">我的预购 '+S.buys.length+'</button>':'<span style="width:40px"></span>')
  + '<div class="scroll">'
  + '<div class="card shop-hero"><div class="sh-l">'+pkgHTML({personal:c.personal, g:sk.g, size:8.2})+'</div><div class="sh-r">'
  +   '<span class="tag warn">预购 · 第 '+ROUND.no+' 期</span>'
  +   '<div class="serif" style="font-size:20px;font-weight:700;margin:8px 0 4px;line-height:1.3">印尼猫屎咖啡<br>中度烘焙熟豆</div>'
  +   '<div class="muted">每一批可查产地与批次，批批正宗。</div></div></div>'
  + '<div class="card"><div class="row"><h4 style="margin:0">本期拼批进度</h4><span class="muted">'+ROUND.end+' 截止</span></div>'+progressBar(have, ROUND.need)
  +   '<div class="rules"><span>满 '+ROUND.need+' 单成团</span><span>成团后 '+ROUND.shipDays+' 天内发货</span><span>未成团全额退款</span></div></div>'
  + '<div class="card"><h4>选规格</h4><div class="specs">'+spec+'</div></div>'
  + '<div class="card why"><h4>为什么在这里买</h4>'
  +   '<div class="why-i"><b>1</b><span>买的是<strong>自己养了一个多月的猫</strong>做出来的那一批，腰封印着猫名、头像、喂养天数</span></div>'
  +   '<div class="why-i"><b>2</b><span>每批都能查<strong>产地和批次</strong>，批批正宗、可溯源</span></div>'
  +   '<div class="why-i"><b>3</b><span>可以<strong>送朋友、送同事</strong>：送出去的是“我家猫做的咖啡”，也能和同事合养合买</span></div></div>'
  + '<div class="card"><div class="row"><div><h4 style="margin:0">也可以养出来再兑换</h4><div class="muted">账本里已有 '+fmt(S.ledger)+' g，满 '+TH+' g 就能免费申请寄送</div></div><button class="btn light sm" data-go="ledger">看账本</button></div></div>'
  + (mine?'<div class="card" id="mineList"><h4>我的预购订单</h4>'+mine+'</div>':'')
  + '</div><div class="orderAction"><button class="btn block red" id="goCheckout">预购 '+yuan(sk.price)+' · 去下单</button></div></div>';
};

/* ---------- 下单页 ---------- */
App.prototype.vCheckout = function(){
  ensure(); var c = this.cartGet(), sk = SKUS[c.sku], mem = 1+S.coMembers.length;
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
  + '<div class="card"><div class="row"><div><div style="font-weight:700;font-size:16px">猫屎咖啡 · 烘焙熟豆 '+sk.g+' g</div><div class="muted">第 '+ROUND.no+' 期预购 · '+ROUND.end+' 截止 · 满 '+ROUND.need+' 单成团</div></div><div class="serif" style="font-size:22px;font-weight:800;color:#c8372d">'+yuan(sk.price)+'</div></div></div>'
  + '<div class="card"><h4>买给谁</h4><div class="whos">'+who+'</div></div>'
  + pkgCard(this, c.personal, sk.g, true)
  + body
  + '<div class="card"><h4>预购规则</h4><div class="muted">满 '+ROUND.need+' 单成团，成团后 '+ROUND.shipDays+' 天内发货；到期未成团，自动原路全额退款；成团前可随时取消并全额退款。每批可查产地与批次，品质不符全额退款。</div></div>'
  + '</div><div class="orderAction"><button class="btn block red" id="payBtn" '+(okDisabled?"disabled":"")+'>确认并支付 '+yuan(sk.price)+'</button></div></div>';
};
App.prototype.cardHTML = function(o){
  return '<div class="gcard"><div class="gcard-h">'+(o.to?'给 '+esc(o.to):'给你')+'</div><div class="gcard-m serif">'+esc(o.msg||"")+'</div><div class="gcard-f"><div class="miniCat gcard-av" data-coat="'+(o.coat||"classic")+'"></div><span>—— '+esc(o.from||"")+' 和 '+esc(o.catName||"Kopi")+'</span></div></div>';
};

/* ---------- 预购订单详情 ---------- */
App.prototype.vBuy = function(){
  ensure(); var o = findOrder(this.buyId) || S.buys[S.buys.length-1];
  if(!o) return this.vShop();
  var pend = o.pool==="pending", formed = o.pool==="formed", ref = o.pool==="refunded";
  var head;
  if(pend) head = '<div class="card st-card"><div class="row"><span class="tag warn">已支付 · 待成团</span><span class="muted">截止 '+ROUND.end+'</span></div><div class="serif st-t">等待成团，满 '+ROUND.need+' 单就发货</div>'+progressBar(S.roundHave, ROUND.need)
    + '<div class="muted" style="margin-top:8px">到期未成团会自动原路全额退款；成团前取消也是全额退款。</div>'
    + '<div class="demo-row"><button class="btn sm" id="dForm">演示：凑满 '+ROUND.need+' 单，成团</button><button class="btn light sm" id="dFail">演示：到期未成团</button></div></div>';
  else if(ref) head = '<div class="card st-card"><span class="tag warn">已退款</span><div class="serif st-t">已原路全额退款 '+yuan(o.price)+'</div><div class="muted">'+esc(o.refundWhy||"")+'退款预计 1–3 个工作日到账（演示，未真实扣款）。</div></div>';
  else {
    var tl = STAGES.map(function(s,i){
      return '<div class="stli'+(i<=o.step?" on":"")+(i===o.step?" cur":"")+'"><i></i><div><div class="stln">'+s[0]+'</div><div class="muted">'+(i<=o.step?(o.times[i]||"")+" · ":"")+s[1]+'</div></div></div>';
    }).join("");
    head = '<div class="card st-card"><div class="row"><span class="tag '+stCls(o)+'">'+stLabel(o)+'</span><span class="muted">订单 '+o.id+'</span></div><div class="serif st-t">'+(o.status==="done"?"已收货，谢谢你的陪伴":o.step<2?"已成团，正在备货":"正在路上")+'</div></div>'
      + '<div class="card"><h4>物流进度</h4><div class="stl">'+tl+'</div><div class="muted" style="margin-top:8px">承运商与运单号以实际物流方案为准。节点为示意。</div></div>';
  }
  var info = '<div class="card"><h4>订单信息</h4><div class="kv">'
    + '<span class="muted">商品</span><span>猫屎咖啡 '+o.grams+' g · 中度烘焙熟豆</span>'
    + '<span class="muted">金额</span><span>'+yuan(o.price)+'（演示支付，未扣款）</span>'
    + '<span class="muted">购买方式</span><span>'+(o.gift?"送给 "+esc(o.name):o.coop?"合养合买（"+o.members.length+" 人，每人约 "+(Math.round(o.grams/o.members.length*10)/10)+" g）":"自己")+'</span>'
    + '<span class="muted">收货</span><span>'+(o.gift&&o.theirAddr?"由收礼人填写":esc(o.name)+" · "+esc(o.addr))+'</span>'
    + '<span class="muted">下单时间</span><span>'+o.paidAt+'</span></div></div>';
  var pk = '<div class="card"><div class="row" style="margin-bottom:8px"><h4 style="margin:0">我的专属包装</h4><span class="tag">'+(o.personal?"印上我的猫":"通用腰封")+'</span></div><div class="pkg-stage">'+pkgHTML({personal:o.personal,g:o.grams,name:o.catName,days:o.days,batch:o.batch,no:o.bagNo,coat:o.coat,size:9.5})+'</div></div>';
  var gift = o.gift ? '<div class="card"><h4>礼物</h4>'+this.cardHTML({msg:o.msg,from:o.from,to:o.name,catName:o.catName,coat:o.coat})
    + '<div class="demo-row" style="margin-top:12px"><button class="btn sm" id="shareGift">分享给 TA</button><button class="btn light sm" id="viewUnbox">预览 TA 收到的页面</button></div></div>' : '';
  var trace = '<div class="card"><div class="row" style="margin-bottom:8px"><h4 style="margin:0">批次与溯源</h4>'+(formed?'<span class="tag ok">批次已分配</span>':'<span class="tag">成团后分配</span>')+'</div><div class="kv">'
    + '<span class="muted">批次号</span><span>'+(formed?o.batch:"成团后分配，当前预计 "+o.batch)+'</span>'
    + '<span class="muted">产地</span><span>印度尼西亚</span>'
    + '<span class="muted">来源档案</span><span>'+(formed?"供应商单证与批次档案，可查看":"成团后可查看")+'</span>'
    + '<span class="muted">检测报告</span><span>如有则展示</span></div>'
    + '<div class="row" style="margin-top:10px"><span class="muted">品质不符，全额退款</span><button class="btn light sm" data-go="trace">去溯源页</button></div></div>';
  var action = "";
  if(pend) action = '<div class="orderAction"><button class="btn block light" id="cancelBuy">取消订单并全额退款</button></div>';
  else if(formed && o.status!=="done"){
    action = '<div class="orderAction"><button class="btn block" id="'+(o.step<4?"bNext":o.step===4?"bNext":"bRecv")+'">'+(o.step<4?"演示：推进到下一节点":o.step===4?"演示：包裹已签收":"确认收货")+'</button></div>';
  }
  return '<div class="page content shopv">'+stdTopbar(this, "预购订单", "shop", '<button class="tag" data-go="shop" style="border:0">咖啡铺</button>')
    + '<div class="scroll">'+head+gift+pk+info+trace+'</div>'+action+'</div>';
};

/* ---------- 收礼人视角 ---------- */
App.prototype.vUnbox = function(){
  var o = findOrder(this.unboxId); if(!o) return this.vShop();
  var st = this.unboxStage||0, from = o.from||"陈先生", who = o.name||"你";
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
      + '<div class="card" style="text-align:left;margin-top:6px"><div class="kv"><span class="muted">这只猫</span><span>'+esc(o.catName||"Kopi")+'，已喂养 '+(o.days||days())+' 天</span><span class="muted">批次</span><span>'+(o.batch||ROUND.batch)+' · 可查产地与批次</span><span class="muted">预计发货</span><span>'+(o.kind==="buy"?"成团后 "+ROUND.shipDays+" 天内":"确认后尽快备货发货")+'</span></div></div>'
      + (st===1
        ? (o.theirAddr
          ? '<div class="card" style="text-align:left"><h4>填写收货信息</h4><input class="inp" id="uName" value="'+esc(o.name||"")+'" placeholder="姓名" style="'+INP+'"/><input class="inp" id="uPhone" placeholder="手机号" value="139****2266" style="'+INP+'"/><input class="inp" id="uAddr" placeholder="详细地址" value="上海市徐汇区××路 88 号" style="'+INP+'"/></div>'
          : '<div class="card" style="text-align:left"><div class="muted">收货信息已由送礼人填写：'+esc(o.name||"")+' · '+esc(o.addr||"")+'</div></div>')
          + '<button class="btn block red" id="ubClaim">'+(o.theirAddr?"领取这份礼物":"确认领取")+'</button>'
        : '<div class="card claimed"><svg viewBox="0 0 52 52" width="46" height="46"><circle cx="26" cy="26" r="24" fill="none" stroke="#4aa05a" stroke-width="3"/><path d="M15 27l8 8 15-17" fill="none" stroke="#4aa05a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="serif" style="font-size:18px;font-weight:700;margin-top:6px">已领取</div><div class="muted">'+(o.kind==="buy"?"成团后 "+ROUND.shipDays+" 天内发货":"确认后尽快备货")+'，可在这里查看批次与物流。</div></div>'
          + '<button class="btn block" id="ubFollow">我也养一只咖啡猫</button><div class="muted" style="margin-top:8px">养出来的咖啡，也可以送给别人。</div>')
      + '</div>';
  }
  return '<div class="page content unboxv"><div class="ub-bar">'+this.statusbar(false)+'<div class="ub-tip"><button class="iconbtn" id="ubBack">'+IC.back+'</button><span>收礼人看到的页面（演示）</span><span style="width:40px"></span></div></div><div class="scroll ub-scroll">'+stage+'</div></div>';
};

/* ---------- 事件绑定 ---------- */
function bindShop(app){
  var V = app.views, v = app.view, c = app.cartGet();
  if(v==="shop"){
    V.querySelectorAll("[data-sku]").forEach(function(b){ b.onclick=function(){ CCAudio.sfx("toggle", true); c.sku=b.dataset.sku; rerender(app); }; });
    var g = V.querySelector("#goCheckout"); if(g) g.onclick=function(){ CCAudio.sfx("nav", 2); app.go("checkout"); };
    V.querySelectorAll("[data-buy]").forEach(function(b){ b.onclick=function(){ app.buyId=b.dataset.buy; app.go("buy"); }; });
    var mb = V.querySelector("#myBuys"); if(mb) mb.onclick=function(){ var l=V.querySelector("#mineList"); if(l) l.scrollIntoView({behavior:"smooth"}); };
  }
  if(v==="checkout"){
    V.querySelectorAll("[data-who]").forEach(function(b){ b.onclick=function(){ CCAudio.sfx("toggle", true); c.who=b.dataset.who; rerender(app); }; });
    V.querySelectorAll("[data-f]").forEach(function(i){ i.oninput=function(){ c[i.dataset.f]=i.value; if(i.dataset.f==="from"||i.dataset.f==="rName") syncCard(); }; });
    var sp = V.querySelector("#swPersonal"); if(sp) sp.onclick=function(){ c.personal=!c.personal; CCAudio.sfx("toggle", c.personal); rerender(app); };
    var dd = V.querySelector("#demoDays"); if(dd) dd.onclick=function(){ S.demoDays=38; save(); CCAudio.sfx("level"); rerender(app); app.toast("已快进到喂养第 38 天（演示）"); };
    var st = V.querySelector("#swTheir"); if(st) st.onclick=function(){ c.theirAddr=!c.theirAddr; CCAudio.sfx("toggle", c.theirAddr); rerender(app); };
    V.querySelectorAll("[data-tpl]").forEach(function(b){ b.onclick=function(){ c.tpl=+b.dataset.tpl; c.msg=TPLS[c.tpl].t; rerender(app); }; });
    var gm = V.querySelector("#giftMsg"); if(gm) gm.oninput=function(){ c.msg=gm.value; syncCard(); };
    function syncCard(){ var m=V.querySelector(".gcard-m"), f=V.querySelector(".gcard-f span"), h=V.querySelector(".gcard-h"); if(m) m.textContent=c.msg; if(f) f.textContent="—— "+c.from+" 和 "+S.name; if(h) h.textContent="给 "+c.rName; }
    var ci = V.querySelector("#coInvite"); if(ci) ci.onclick=function(){ if(S.coMembers.length>=4) return; CCAudio.sfx("share"); S.coMembers.push(MATES[S.coMembers.length]); logIt(S.coMembers[S.coMembers.length-1].n+" 加入合养"); save(); syncAll(app); rerender(app); app.toast("已邀请好友加入合养（演示）"); };
    var pb = V.querySelector("#payBtn"); if(pb) pb.onclick=function(){ validateAndPay(app); };
  }
  if(v==="buy"){
    var o = findOrder(app.buyId) || S.buys[S.buys.length-1]; if(!o) return;
    var on = function(id, fn){ var e=V.querySelector(id); if(e) e.onclick=fn; };
    on("#dForm", function(){ S.buys.forEach(function(x){ if(x.pool==="pending"){ x.pool="formed"; x.step=0; x.times=[nowStr()]; } }); S.roundHave=ROUND.need; CCAudio.sfx("level"); save(); logIt("第 "+ROUND.no+" 期成团，开始备货"); syncAll(app); rerender(app); app.toast("已成团，开始备货"); });
    on("#dFail", function(){ refund(app, o, "到期未满 "+ROUND.need+" 单，系统已自动原路全额退款。"); });
    on("#cancelBuy", function(){ refund(app, o, "你在成团前取消了订单，已全额退款。"); });
    on("#bNext", function(){ CCAudio.sfx("step"); o.step=Math.min(5,o.step+1); o.times[o.step]=nowStr(); save(); syncAll(app); rerender(app); });
    on("#bRecv", function(){ CCAudio.sfx("level"); o.status="done"; app.achieve("first-bag","第一袋真咖啡","你的猫做的咖啡送到了"); logIt("预购订单 "+o.id+" 已确认收货"); save(); syncAll(app); rerender(app); app.toast("收货完成"); });
    on("#viewUnbox", function(){ app.unboxId=o.id; app.unboxStage=0; app.unboxBack="buy"; app.go("unbox"); });
    on("#shareGift", function(){ CCAudio.sfx("share"); app.toast("已生成礼物链接，分享给 TA 即可拆开（演示）"); });
  }
  if(v==="ship" || v==="gift"){
    var card = V.querySelector("#pkgSlot"); if(card){ /* 已渲染 */ }
    V.querySelectorAll("[data-stpl]").forEach(function(b){ b.onclick=function(){ var ta=V.querySelector("#rMsg"); if(ta) ta.value=TPLS[+b.dataset.stpl].t; V.querySelectorAll("[data-stpl]").forEach(function(x){ x.classList.toggle("on", x===b); }); }; });
    var dd2 = V.querySelector("#demoDays"); if(dd2) dd2.onclick=function(){ S.demoDays=38; save(); CCAudio.sfx("level"); rerender(app); app.toast("已快进到喂养第 38 天（演示）"); };
    var sp2 = V.querySelector("#swPersonal"); if(sp2) sp2.onclick=function(){ app.shipPersonal = app.shipPersonal===false; CCAudio.sfx("toggle", app.shipPersonal!==false); rerender(app); };
  }
  if(v==="order"){
    var oo = S.orders.find(function(x){ return x.id===app.orderId; }) || S.orders[S.orders.length-1];
    var pu = V.querySelector("#previewUnbox"); if(pu && oo) pu.onclick=function(){ app.unboxId=oo.id; app.unboxStage=0; app.unboxBack="order"; app.go("unbox"); };
  }
  if(v==="social"){
    var cs = V.querySelector("#coShop"); if(cs) cs.onclick=function(){ c.who="coop"; app.go("checkout"); };
    var gs = V.querySelector("#giftShop"); if(gs) gs.onclick=function(){ c.who="gift"; app.go("checkout"); };
  }
  if(v==="trace"){ var tb = V.querySelector("#traceBuy"); if(tb) tb.onclick=function(){ app.buyId=tb.dataset.buyid; app.go("buy"); }; }
  if(v==="ledger"){
    var ls = V.querySelector("#ledgerShop"); if(ls) ls.onclick=function(){ app.go("shop"); };
  }
  if(v==="unbox"){
    var o2 = findOrder(app.unboxId); if(!o2) return;
    var back = V.querySelector("#ubBack"); if(back) back.onclick=function(){ app.go(app.unboxBack||"shop"); };
    var open = function(){
      var b = V.querySelector("#ubBox"); if(!b || b.dataset.o) return; b.dataset.o=1; b.classList.add("opening"); CCAudio.sfx("gift");
      var cc = FX.center(b), l = FX.local(app.root, cc.x, cc.y); FX.burst(app.root, l.x, l.y, ["#ffd36b","#fff3c4","#f2a0a0","#fff","#e46a5a"], 22, 110);
      setTimeout(function(){ app.unboxStage=1; app.render(); }, 900);
    };
    var ob = V.querySelector("#ubOpen"); if(ob) ob.onclick=open; var bx = V.querySelector("#ubBox"); if(bx) bx.onclick=open;
    var cl = V.querySelector("#ubClaim"); if(cl) cl.onclick=function(){ if(o2.theirAddr){ var n=V.querySelector("#uName").value.trim(), a=V.querySelector("#uAddr").value.trim(); if(!n||a.length<6){ CCAudio.sfx("error"); app.toast("请把收货信息填完整"); return; } o2.addr=a; o2.name=n; o2.theirAddr=false; o2.claimed=true; save(); } CCAudio.sfx("credit"); app.unboxStage=2; app.render(); app.toast("已领取"); };
    var fo = V.querySelector("#ubFollow"); if(fo) fo.onclick=function(){ CCAudio.sfx("share"); app.toast("演示：这里会进入收礼人的领养流程"); };
  }
}
function refund(app, o, why){ o.pool="refunded"; o.refundWhy=why; if(S.roundHave>ROUND.base-0) S.roundHave=Math.max(0,S.roundHave-1); CCAudio.sfx("credit"); logIt("预购订单 "+o.id+" 已全额退款"); save(); syncAll(app); rerender(app); app.toast("已原路全额退款（演示）"); }
function validateAndPay(app){
  var c = app.cartGet(), sk = SKUS[c.sku], bad = "";
  if(c.who==="self" || c.who==="coop"){ if(!c.name.trim() || !c.phone.trim() && c.who==="self" || c.addr.trim().length<6) bad="地址信息不完整，请检查后再提交"; }
  if(c.who==="gift"){ if(!c.rName.trim()) bad="请填写收礼人的称呼"; else if(!c.theirAddr && (c.rAddr.trim().length<6 || !c.rPhone.trim())) bad="收礼人地址不完整，请检查后再提交"; else if(!c.msg.trim()) bad="写一句贺卡留言吧"; }
  if(bad){ CCAudio.sfx("error"); app.toast(bad); return; }
  openPay(app, sk, c);
}
function openPay(app, sk, c){
  var m = document.createElement("div"); m.className = "gal-modal";
  m.innerHTML = '<div class="gm-scrim"></div><div class="gm-card"><div class="gm-grab"></div>'
    + '<div class="gm-row"><div class="gal-th pay-th">☕</div><div class="gm-meta"><div class="serif gm-n">猫屎咖啡 '+sk.g+' g</div><div class="gm-s">第 '+ROUND.no+' 期预购 · 满 '+ROUND.need+' 单成团</div></div><div class="gm-p">'+yuan(sk.price)+'</div></div>'
    + '<div class="gm-line"><span>支付方式</span><b>微信支付（演示）</b></div><div class="gm-line"><span>未成团</span><b>自动全额退款</b></div><div class="gm-line"><span>应付</span><b>'+yuan(sk.price)+'.00</b></div>'
    + '<div class="gm-note">这是演示原型：不会真实扣款，也不会收集任何支付信息。</div>'
    + '<div class="gm-btns"><button class="btn light" id="gmNo">取消</button><button class="btn red" id="gmOk">确认支付 '+yuan(sk.price)+'</button></div>'
    + '<div class="gm-done"><svg viewBox="0 0 52 52" width="64" height="64"><circle cx="26" cy="26" r="24" fill="none" stroke="#4aa05a" stroke-width="3"/><path d="M15 27l8 8 15-17" fill="none" stroke="#4aa05a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="serif">支付成功</div></div></div>';
  app.root.appendChild(m); requestAnimationFrame(function(){ requestAnimationFrame(function(){ m.classList.add("show"); }); });
  function close(){ m.classList.remove("show"); setTimeout(function(){ m.remove(); }, 320); }
  m.querySelector(".gm-scrim").onclick = m.querySelector("#gmNo").onclick = close;
  var ok = m.querySelector("#gmOk");
  ok.onclick = function(){
    ok.disabled = true; ok.innerHTML = '<span class="gm-spin"></span>支付中…'; m.querySelector("#gmNo").disabled = true;
    setTimeout(function(){
      CCAudio.sfx("credit"); m.classList.add("ok");
      var o = makeOrder(app, sk, c);
      setTimeout(function(){ close(); app.buyId=o.id; app.go("buy"); CCAudio.sfx("level"); app.toast("预购成功，成团后 "+ROUND.shipDays+" 天内发货"); }, 900);
    }, 950);
  };
}
function makeOrder(app, sk, c){
  ensure(); var gift = c.who==="gift", coop = c.who==="coop";
  var o = {id:"PB"+String(Date.now()).slice(-6), kind:"buy", sku:c.sku, grams:sk.g, price:sk.price, who:c.who, gift:gift, coop:coop,
    members: coop?[S.name].concat(S.coMembers.map(function(m){ return m.n; })):null,
    personal:c.personal, catName:S.name, coat:S.coat, days:days(), batch:ROUND.batch, bagNo:bagNo(),
    name: gift?c.rName:c.name, phone: gift?c.rPhone:c.phone, addr: gift?(c.theirAddr?"":c.rAddr):c.addr, theirAddr: gift&&c.theirAddr,
    msg: gift?c.msg:"", from: c.from, pool:"pending", step:0, status:"shipping", times:[], paidAt:nowStr()};
  S.buys.push(o); S.roundHave++; logIt("预购 猫屎咖啡 "+sk.g+" g（演示支付）"); if(gift) S.gifts.push({to:c.rName, d:nowStr()});
  save(); syncAll(app); return o;
}

var _after3 = App.prototype.after;
App.prototype.after = function(){ var r = _after3.apply(this, arguments); try{ bindShop(this); }catch(e){ console.error(e); } return r; };

/* 供 views.js 使用 */
window.SHOPX = {TPLS:TPLS, ROUND:ROUND, ensure:ensure, days:days, pkgCard:pkgCard};
})();
