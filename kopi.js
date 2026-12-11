/* kopi.js · 互动闭环、360° 查看、加载/空/错三态、支付外的通用反馈、后台配置与信任开关
 * 依赖：cat.js(KOPI/Cat) views.js(App/S) actions.js shop.js(SHOPX)
 * 规则：只做“点名”这类点击互动；不使用麦克风、陀螺仪、摇一摇。
 */
(function(){
"use strict";
window.CFG = Object.assign({digestHours:3, goldPerFeed:GOLD_BATCH, goldDailyFeedCap:0, rareGold:.08, xpDailyCap:60, reunionHours:6}, window.CFG||{});
var KX = window.KX = {payDemo:"ok"};
function cfg(k){ return (S.cfg && S.cfg[k]!==undefined) ? S.cfg[k] : CFG[k]; }
KX.cfg = cfg;
function dayKey(d){ d=d||new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
function rnd(a){ return a[Math.floor(Math.random()*a.length)]; }
function $(root, s){ return root.querySelector(s); }

/* ================= 网络状态（演示） ================= */
var NET = "ok"; try{ NET = sessionStorage.getItem("cc_net") || "ok"; }catch(e){}
KX.net = function(){ return NET; };
KX.setNet = function(n){ NET = n; try{ sessionStorage.setItem("cc_net", n); }catch(e){} window.__KOPI_FAIL = (n==="offline"||n==="error");
  document.querySelectorAll("#netSel [data-net]").forEach(function(b){ b.classList.toggle("on", b.dataset.net===n); });
  if(typeof APPS!=="undefined") APPS.forEach(function(a){ a._lastView=null; a.render(); }); };
window.__KOPI_FAIL = (NET==="offline"||NET==="error");

/* ================= 吐司：队列化，最多 2 条，放在底部导航 / 底部按钮上方 ================= */
App.prototype.toast = function(t){
  var box = this.root.querySelector(":scope > .toastq");
  if(!box){ box = document.createElement("div"); box.className = "toastq"+(this.mode==="desktop"?" desk":""); box.setAttribute("aria-live","polite"); this.root.appendChild(box); }
  box.classList.toggle("home", this.view==="home"); box.classList.toggle("hi", !!this.views.querySelector(".orderAction") || !!this.root.querySelector(".gal-modal.show"));
  var live = [].slice.call(box.children).filter(function(x){ return !x.classList.contains("out"); });
  function out(e){ clearTimeout(e._t); e.classList.add("out"); e.classList.remove("show"); setTimeout(function(){ e.remove(); }, 360); }
  var dup = live.find(function(x){ return x.textContent===t; });
  if(dup){ clearTimeout(dup._t); dup._t = setTimeout(function(){ out(dup); }, 2600); dup.animate([{transform:"scale(1)"},{transform:"scale(1.04)"},{transform:"scale(1)"}],{duration:260}); return; }
  var el = document.createElement("div"); el.className = "tq"; el.setAttribute("role","status"); el.textContent = t; box.appendChild(el);
  live.push(el); while(live.length>2) out(live.shift());
  requestAnimationFrame(function(){ el.classList.add("show"); });
  el._t = setTimeout(function(){ out(el); }, 2300 + Math.min(1800, t.length*45));
};

/* ================= 气泡：以猫头为锚点，限制在安全边距内，必要时翻到左侧并折行 ================= */
App.prototype.say = function(txt, sel){
  var b = this.views.querySelector(sel||".bubble"); if(!b) return;
  b.textContent = txt;
  var cat = !sel && this.views.querySelector("#homeCat"), host = b.offsetParent;
  if(cat && host){
    var hr = host.getBoundingClientRect(), sc = (hr.width/(host.offsetWidth||hr.width))||1, cr = cat.getBoundingClientRect(), W = host.offsetWidth;
    b.style.whiteSpace = "normal"; b.style.maxWidth = Math.min(230, W-32)+"px"; b.style.width = "max-content";
    var bw = b.offsetWidth, bh = b.offsetHeight;
    var ax = (cr.left-hr.left)/sc + (cr.width/sc)*0.6, ay = (cr.top-hr.top)/sc + (cr.height/sc)*0.08;
    var left = ax - 14, flip = false;
    if(left + bw > W - 14){ left = ax - bw + 14 - (cr.width/sc)*0.2; flip = true; }
    left = Math.max(14, Math.min(W - 14 - bw, left));
    b.style.left = left+"px"; b.style.top = Math.max(96, ay - bh - 4)+"px"; b.classList.toggle("flip", flip);
  }
  b.classList.add("show"); clearTimeout(b._t); b._t = setTimeout(function(){ b.classList.remove("show"); }, 2200 + Math.min(1400, txt.length*60));
};

/* ================= 加载 / 出错 / 断网（数据页首次进入时显示骨架屏） ================= */
var DATA = {ledger:"真实比例账本", trace:"溯源与物流", orders:"我的订单", buy:"订单详情", order:"订单", social:"合养与礼赠", shop:"咖啡铺", process:"工艺工坊", admin:"后台 · 订单管理"};
var navAt = 0;
document.addEventListener("pointerdown", function(e){ if(e.target.closest && e.target.closest(".navi,[data-go],#myBuys,[data-buy],[data-order],#traceBuy,.kx-retry")) navAt = performance.now(); }, true);
function skeleton(app, v){
  var line = function(w){ return '<i class="sk" style="width:'+w+'"></i>'; };
  var card = function(n){ var s=''; for(var i=0;i<n;i++) s += line((92-i*17)+"%"); return '<div class="card skc">'+s+'</div>'; };
  return '<div class="page content" aria-busy="true">'+app.statusbar(false)+'<div class="topbar"><span style="width:40px"></span><div class="title">'+DATA[v]+'</div><span style="width:40px"></span></div>'
    + '<div class="scroll"><div class="sk-load"><span class="gm-spin dark"></span>'+(NET==="slow"?"网络较慢，正在加载…":"正在加载…")+'</div>'+card(3)+card(2)+card(4)+'</div></div>';
}
function errorView(app, v, kind){
  var off = kind==="offline";
  return '<div class="page content">'+app.statusbar(false)+'<div class="topbar"><span style="width:40px"></span><div class="title">'+DATA[v]+'</div><span style="width:40px"></span></div>'
    + '<div class="kx-state"><div class="ks-ic">'+(off?'<svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="#a08a76" stroke-width="3" stroke-linecap="round"><path d="M6 18a26 26 0 0 1 36 0M12 25a17 17 0 0 1 24 0M18 32a8 8 0 0 1 12 0"/><circle cx="24" cy="38" r="2" fill="#a08a76"/><path d="M8 8l32 32" stroke="#c8372d"/></svg>':'<svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="#a08a76" stroke-width="3" stroke-linecap="round"><circle cx="24" cy="24" r="18"/><path d="M24 14v12"/><circle cx="24" cy="33" r="2" fill="#a08a76"/></svg>')+'</div>'
    + '<div class="serif ks-t">'+(off?"网络连接不上":"加载失败了")+'</div><div class="muted ks-d">'+(off?"请检查网络后重试。你的猫和账本都还在，不会丢。":"服务暂时出了点问题（演示：服务出错）。稍后重试，数据不会丢失。")+'</div>'
    + '<div class="ks-b"><button class="btn red kx-retry" id="kxRetry">重试</button><button class="btn light" data-go="home">回猫窝</button></div>'
    + '<div class="muted" style="margin-top:14px;font-size:12px">演示：在右侧「网络状态」切回“正常”后再点重试</div></div></div>';
}
var _render = App.prototype.render;
App.prototype.render = function(){
  var v = this.view, self = this;
  if(this._lastView!==v && DATA[v] && performance.now()-navAt<700 && S.onboarded){
    navAt = 0; var tok = this._skTok = (this._skTok||0)+1;
    var delay = NET==="slow" ? 1800 : NET==="ok" ? 360 : 900;
    this._lastView = "__sk"; this.cats = [];
    this.views.innerHTML = '<div class="view active enter">'+skeleton(this, v)+'</div>'; this.nav();
    if(window.onAppRender) window.onAppRender(this);
    setTimeout(function(){
      if(self._skTok!==tok || self.view!==v) return;
      if(NET==="offline" || NET==="error"){
        self.views.innerHTML = '<div class="view active">'+errorView(self, v, NET)+'</div>'; self.nav(); CCAudio.sfx("error");
        self.views.querySelector("[data-go]").onclick = function(){ self.go("home"); };
        self.views.querySelector("#kxRetry").onclick = function(){ navAt = performance.now(); self._lastView = null; self.render(); };
        return;
      }
      self._lastView = null; _render.call(self);
    }, delay);
    return;
  }
  this._skTok = (this._skTok||0)+1;
  return _render.apply(this, arguments);
};

/* ================= 每次点击至少两种反馈：按压缩放 + 涟漪 + 声音（兜底）+ 触感 ================= */
var CLICK = "button,.btn,.navi,.iconbtn,.chip,.tile,.orow,.ftier,.way,.spec,.nf-opt,.launch-card,.sitem,[data-go],[data-order],[data-buy],#traceBuy,.kx-mo";
var NORIP = ".cherry,.sw,.apill button,.gal-modal .gm-scrim";
var downAt = 0;
document.addEventListener("pointerdown", function(e){
  var el = e.target.closest && e.target.closest(CLICK); if(!el || el.disabled) return; downAt = performance.now();
  if(navigator.vibrate && !KOPI.reduced()) try{ navigator.vibrate(8); }catch(_){}
  if(el.matches(NORIP) || KOPI.reduced()) return;
  // 涟漪：用 Web Animations 的扩散光圈，不往按钮里插节点（插节点会让 pointerup 与 pointerdown 不在同一元素，吞掉 click）
  try{ el.animate([{boxShadow:"0 0 0 0 rgba(150,100,60,.34)"},{boxShadow:"0 0 0 14px rgba(150,100,60,0)"}],{duration:520, easing:"ease-out"}); }catch(_){}
}, true);
document.addEventListener("click", function(e){
  var el = e.target.closest && e.target.closest(CLICK); if(!el) return; var t0 = downAt || performance.now();
  setTimeout(function(){ if(!(CCAudio.lastSfx >= t0-30)) CCAudio.sfx("tap"); }, 60);
}, true);

/* ================= 标签栏：重复点当前标签 = 回到顶部 + 图标轻弹；无障碍标签 ================= */
var _nav = App.prototype.nav;
App.prototype.nav = function(){
  _nav.apply(this, arguments); var self = this; if(!this.navEl) return;
  this.navEl.setAttribute("role","tablist");
  this.navEl.querySelectorAll(".navi").forEach(function(b){
    b.setAttribute("role","tab"); b.setAttribute("aria-selected", b.classList.contains("on")?"true":"false"); b.setAttribute("aria-label", b.textContent.trim());
    if(b.dataset.v===self.view){ b.onclick = function(){ var sc = self.views.querySelector(".scroll"); if(sc) sc.scrollTo({top:0, behavior: KOPI.reduced()?"auto":"smooth"}); FX.bump(b, 1.25); if(self.view==="home" && self.cat){ self.cat.tap(); } }; }
  });
};
function a11y(root){
  root.querySelectorAll(".iconbtn:not([aria-label])").forEach(function(b){ var t = b.getAttribute("title") || (b.dataset.go ? "返回" : (b.textContent.trim()||"按钮")); b.setAttribute("aria-label", t); });
}

/* ================= 字段级校验 ================= */
KX.clearBad = function(V){ V.querySelectorAll(".inp-bad").forEach(function(e){ e.classList.remove("inp-bad"); e.removeAttribute("aria-invalid"); }); V.querySelectorAll(".inp-err").forEach(function(e){ e.remove(); }); };
KX.markBad = function(V, list){
  var first = null;
  list.forEach(function(x){ if(!x[0]) return; var e = V.querySelector(x[1]); if(!e) return; e.classList.add("inp-bad"); e.setAttribute("aria-invalid","true");
    var m = document.createElement("div"); m.className = "inp-err"; m.textContent = x[2]; e.insertAdjacentElement("afterend", m); if(!first) first = e;
    e.addEventListener("input", function h(){ e.classList.remove("inp-bad"); if(m.parentNode) m.remove(); e.removeEventListener("input", h); }); });
  if(first){ first.scrollIntoView({block:"center", behavior:"smooth"}); setTimeout(function(){ try{ first.focus({preventScroll:true}); }catch(_){} }, 300); first.animate([{transform:"translateX(0)"},{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"translateX(0)"}],{duration:300}); }
};

/* ================= 日夜交叉淡入 ================= */
KX.xfade = function(app){
  var v = app.views.querySelector(".view"); if(!v) return;
  var cl = v.cloneNode(true); cl.classList.add("kx-xf"); cl.removeAttribute("id"); cl.querySelectorAll("[id]").forEach(function(e){ e.removeAttribute("id"); });
  app.root.appendChild(cl); KX._justNight = Date.now();
  var a = cl.animate([{opacity:1},{opacity:0}],{duration:KOPI.reduced()?150:750, easing:"ease-in-out", fill:"forwards"}); a.onfinish = function(){ cl.remove(); };
};

/* ================= 亲密度 / 等级 / 成就 ================= */
var LV = [0,50,150,300,500,800,1200,1800,2600,3600];
var UNLOCK = {2:"解锁新台词", 3:"解锁挠下巴", 4:"解锁毛线球道具", 5:"好友的猫会更常来串门", 6:"解锁更多待机小动作"};
function lv(){ var x = S.xp||0, l = 1; for(var i=0;i<LV.length;i++) if(x>=LV[i]) l = i+1; return l; }
KX.lv = lv;
var XP = {tap:1, multi:1, pet:2, headpat:2, chin:3, poke:1, ear:1, feed:5, spin:3, call:1, fly:1, friend:3, photo:2, yarn:3, wake:1};
var lastXP = {};
function addXP(app, kind, n, force){
  var now = Date.now(); if(!force && lastXP[kind] && now-lastXP[kind]<2500) return; lastXP[kind] = now;
  var d = dayKey(); if(S.xpDay!==d){ S.xpDay = d; S.xpToday = 0; }
  n = n || XP[kind] || 1; var room = cfg("xpDailyCap") - (S.xpToday||0);
  if(!force){ if(room<=0) return; n = Math.min(n, room); S.xpToday = (S.xpToday||0) + n; }
  var before = lv(); S.xp = (S.xp||0) + n; save();
  if(app) refreshChip(app);
  if(lv()>before && app) levelUp(app, lv());
}
KX.addXP = addXP;
function levelUp(app, l){
  setTimeout(function(){ CCAudio.sfx("level"); FX.banner(app.root, "⭐", "亲密度升到 Lv."+l, UNLOCK[l]||"它更黏你了"); if(app.cat && app.view==="home"){ app.cat.spinShow(true); app.say("我们更熟啦！"); } }, 300);
}
var ACH = [["first-feed","初次投喂"],["first-batch","第一批咖啡入账"],["reach-th","够寄一袋了"],["first-bag","第一袋真咖啡"],["spin360","转了一整圈"],["call-name","它认得自己的名字"],["chin","挠到下巴了"],["night-wake","起床气"],["photo","第一张合影"],["fly","蝴蝶追逐者"],["friend","好友来串门"],["rare","闪亮产出"],["yarn","毛线球高手"],["daily","每日来看看"]];
function refreshChip(app){ var c = app.views.querySelector(".lvchip"); if(c){ c.textContent = "Lv."+lv(); } }

/* ================= 弹层 ================= */
function sheet(app, html, cls){
  var m = document.createElement("div"); m.className = "gal-modal"; m.setAttribute("role","dialog");
  m.innerHTML = '<div class="gm-scrim"></div><div class="gm-card sh-card '+(cls||"")+'"><div class="gm-grab"></div>'+html+'</div>';
  app.root.appendChild(m); requestAnimationFrame(function(){ requestAnimationFrame(function(){ m.classList.add("show"); }); });
  m.close = function(){ m.classList.remove("show"); setTimeout(function(){ m.remove(); }, 320); (m.cats||[]).forEach(function(c){ try{ c.stopPurr(); }catch(_){} }); };
  m.querySelector(".gm-scrim").onclick = m.close;
  return m;
}
KX.sheet = sheet;

function openProfile(app){
  var l = lv(), x = S.xp||0, lo = LV[l-1]||0, hi = LV[l]||lo+1, pct = l>=LV.length?100:Math.round((x-lo)/(hi-lo)*100);
  var d = dayKey(), today = S.xpDay===d ? (S.xpToday||0) : 0, ach = S.ach||{};
  var m = sheet(app, '<div class="pf-h"><div class="pf-av">'+catSVG({coat:S.coat, acc:S.acc, pose:"happy"})+'</div><div><div class="serif" style="font-size:20px;font-weight:800">'+esc(S.name)+' 的档案</div><div class="muted">已陪伴 '+(window.SHOPX?SHOPX.days():1)+' 天 · 喂过 '+S.feeds+' 次</div></div></div>'
    + '<div class="pf-lv"><div class="row"><b>亲密度 Lv.'+l+'</b><span class="muted">'+x+(l<LV.length?" / "+hi:"")+' XP</span></div><div class="pool-bar"><i style="width:'+pct+'%"></i></div><div class="row" style="margin-top:6px"><span class="muted">今日 '+today+' / '+cfg("xpDailyCap")+' XP（每日上限，防止刷）</span><span class="muted">'+(UNLOCK[l+1]?"下一级："+UNLOCK[l+1]:"")+'</span></div></div>'
    + '<div class="pf-ach">'+ACH.map(function(a){ return '<div class="'+(ach[a[0]]?"on":"")+'"><span>'+(ach[a[0]]?"🏅":"🔒")+'</span><b>'+a[1]+'</b></div>'; }).join("")+'</div>'
    + '<div class="chips2"><button class="chip2" id="pfXP">演示：+100 XP</button></div>'
    + '<div class="gm-btns"><button class="btn light" id="pf360">360° 看看它</button><button class="btn" id="pfOk">好</button></div>');
  m.querySelector("#pfOk").onclick = m.close;
  m.querySelector("#pf360").onclick = function(){ m.close(); setTimeout(function(){ CatTurn.open(app); }, 200); };
  m.querySelector("#pfXP").onclick = function(){ addXP(app, "demo", 100, true); m.close(); setTimeout(function(){ openProfile(app); }, 340); };
}
KX.openProfile = openProfile;

/* ================= 360° 查看模式（K24–K27） ================= */
var CatTurn = window.CatTurn = {
  open: function(app){
    if(app.root.querySelector(".kt")) return;
    var coat = S.coat, ang = 0, vel = 0, img = null, raf = 0, dragging = false, lastX = 0, lastT = 0, acc = 0, lastTick = 0, lastTap = 0, moved = 0, target = null, rewarded = false, lastSw = 0;
    var m = document.createElement("div"); m.className = "kt"; m.setAttribute("role","dialog"); m.setAttribute("aria-label","360 度查看");
    var dots = ""; for(var i=0;i<24;i++){ var a = i*15*Math.PI/180; dots += '<circle data-i="'+i+'" cx="'+(60+Math.sin(a)*48).toFixed(1)+'" cy="'+(60-Math.cos(a)*48).toFixed(1)+'" r="'+(i%6===0?3.4:2.2)+'"/>'; }
    m.innerHTML = '<div class="kt-bg"></div><div class="kt-in">'
      + '<div class="kt-top"><div class="serif kt-t">360° 看看 '+esc(S.name)+'</div><div class="kt-s">左右拖动让它转身 · 双击复位</div></div>'
      + '<div class="kt-stage"><div class="kt-shadow"></div><canvas class="kt-cv"></canvas>'
      +   '<div class="kt-load"><span class="gm-spin dark"></span><span>正在加载 360° 形象…</span></div>'
      +   '<div class="kt-err" hidden><b>360° 形象没加载出来</b><span class="muted">网络不太好，点重试再来一次</span><button class="btn sm red" id="ktRetry">重试</button></div></div>'
      + '<div class="kt-dial"><svg viewBox="0 0 120 120" width="76" height="76"><circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/>'+dots+'<path class="kt-ptr" d="M60 22 L55 34 L65 34Z"/></svg><div class="kt-deg">0°</div></div>'
      + '<div class="kt-coats">'+Object.keys(COATS).map(function(k){ return '<button class="kt-sw'+(k===coat?" on":"")+'" data-coat="'+k+'" aria-label="预览'+COATS[k].name+'" style="--c:'+COATS[k].body+';--h:'+COATS[k].hi+'"><i></i><span>'+COATS[k].name+'</span></button>'; }).join("")+'</div>'
      + '<div class="kt-note muted">色块为预览，换装请到「外观与猫窝」</div>'
      + '<div class="kt-btns"><button class="btn light" id="ktReset">复位</button><button class="btn" id="ktDone">完成</button></div></div>';
    app.root.appendChild(m);
    requestAnimationFrame(function(){ m.classList.add("show"); });
    CCAudio.sfx("whoosh");
    var cv = m.querySelector(".kt-cv"), ctx = cv.getContext("2d"), stage = m.querySelector(".kt-stage"), degEl = m.querySelector(".kt-deg"), ptr = m.querySelector(".kt-ptr");
    function size(){ var w = Math.min(stage.clientWidth*1.25, 640), dpr = Math.min(2, window.devicePixelRatio||1); cv.style.width = w+"px"; cv.style.height = (w*400/520)+"px"; cv.width = Math.round(w*dpr); cv.height = Math.round(w*400/520*dpr); draw(); }
    function norm(a){ return ((a%360)+360)%360; }
    function draw(){ if(!img) return; KOPI.drawAngle(ctx, img, ang, cv.width, cv.height); var n = Math.round(norm(ang)); degEl.textContent = (n===360?0:n)+"°";
      var idx = Math.round(norm(ang)/15)%24; m.querySelectorAll(".kt-dial circle[data-i]").forEach(function(c){ c.classList.toggle("on", +c.dataset.i===idx); });
      ptr.setAttribute("transform","rotate("+norm(ang)+" 60 60)"); }
    function tick(t){
      raf = 0; var dt = Math.min(48, t-(lastTick||t))/16.7; lastTick = t;
      if(!dragging){
        if(target!==null){ var d = target-ang; ang += d*Math.min(1, .2*dt); if(Math.abs(d)<.3){ ang = target; target = null; } }
        else if(Math.abs(vel)>.04){ step(vel*dt); vel *= Math.pow(.93, dt); }
        else vel = 0;
      }
      draw();
      if(dragging || target!==null || Math.abs(vel)>.04) raf = requestAnimationFrame(tick); else lastTick = 0;
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(tick); }
    function step(d){ var before = Math.floor(ang/30); ang += d; acc += Math.abs(d); var after = Math.floor(ang/30);
      if(before!==after && performance.now()-lastSw>70){ lastSw = performance.now(); CCAudio.sfx("swish"); }
      if(acc>=360 && !rewarded){ rewarded = true; app.achieve("spin360","转了一整圈","从每个角度都看过它了"); addXP(app, "spin", 3); } }
    function load(){
      m.querySelector(".kt-load").hidden = false; m.querySelector(".kt-err").hidden = true; img = null;
      var t0 = performance.now();
      KOPI.loadTurn(coat).then(function(im){ setTimeout(function(){ if(!m.isConnected) return; img = im; m.querySelector(".kt-load").hidden = true; m.classList.add("ready"); size();
        if(!S.ktSeen){ S.ktSeen = 1; save(); target = null; ang = 0; vel = 0; var k = 0; (function hint(){ k++; ang = Math.sin(k/14)*35; draw(); if(k<88 && !dragging && m.isConnected) requestAnimationFrame(hint); else if(!dragging){ target = 0; kick(); } })(); }
      }, Math.max(0, (NET==="slow"?1200:0) - (performance.now()-t0))); })
      .catch(function(){ setTimeout(function(){ if(!m.isConnected) return; m.querySelector(".kt-load").hidden = true; m.querySelector(".kt-err").hidden = false; CCAudio.sfx("error"); }, 500); });
    }
    stage.addEventListener("pointerdown", function(e){ if(!img) return; dragging = true; moved = 0; vel = 0; target = null; lastX = e.clientX; lastT = performance.now(); try{ stage.setPointerCapture(e.pointerId); }catch(_){} kick(); });
    stage.addEventListener("pointermove", function(e){ if(!dragging) return; var r = stage.getBoundingClientRect(), sc = (r.width/(stage.offsetWidth||r.width))||1;
      var dx = (e.clientX-lastX)/sc, now = performance.now(), dt = Math.max(1, now-lastT); moved += Math.abs(dx);
      var d = -dx/2.4; step(d); vel = vel*.6 + (d/dt*16.7)*.4; lastX = e.clientX; lastT = now; });
    function up(){ if(!dragging) return; dragging = false; if(performance.now()-lastT>90) vel = 0; vel = Math.max(-18, Math.min(18, vel));
      if(moved<6){ var now = performance.now(); if(now-lastTap<320){ reset(); lastTap = 0; } else { lastTap = now; CCAudio.sfx("mew", "chirp"); stage.animate([{transform:"scale(1)"},{transform:"scale(1.03,0.97)"},{transform:"scale(1)"}],{duration:260}); addXP(app, "tap", 1); } }
      kick(); }
    stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
    function reset(){ var a = norm(ang); target = ang - (a>180 ? a-360 : a); vel = 0; CCAudio.sfx("whoosh"); kick(); }
    function close(){ cancelAnimationFrame(raf); m.classList.remove("show"); document.removeEventListener("keydown", key); setTimeout(function(){ m.remove(); }, 300); CCAudio.sfx("nav", 0);
      if(app.cat && app.view==="home"){ app.cat.t.y = -6; setTimeout(function(){ app.cat.t.y = 0; }, 180); app.say(rnd(["看够了吗？","我哪边最好看？","嘿嘿，被你看光了"])); } }
    function key(e){ if(e.key==="Escape") close(); else if(e.key==="ArrowLeft"){ target = null; step(-15); draw(); } else if(e.key==="ArrowRight"){ target = null; step(15); draw(); } }
    document.addEventListener("keydown", key);
    m.querySelector("#ktReset").onclick = reset;
    m.querySelector("#ktDone").onclick = close;
    m.querySelector(".kt-bg").onclick = close;
    m.querySelector("#ktRetry").onclick = load;
    m.querySelectorAll(".kt-sw").forEach(function(b){ b.onclick = function(){ if(b.dataset.coat===coat) return; coat = b.dataset.coat; m.querySelectorAll(".kt-sw").forEach(function(x){ x.classList.toggle("on", x===b); }); CCAudio.sfx("toggle", true); var keep = ang; load(); ang = keep; }; });
    window.addEventListener("resize", size);
    load();
  }
};

/* ================= 后台：配置与 15 个信任展示开关 ================= */
var TRUST = [["trace_batch","批次溯源",1],["lab_report","第三方检测报告",0],["import_docs","进口单证信息",0],["cn_label","中文标签信息",1],["welfare_audit","动物福利审核档案",0],["supplier_name","供应商/庄园名称（关闭只显示产区）",0],["origin_direct","“产地直采”表述",0],["origin_video","产地视频/远程探访录像",0],["live_entry","直播入口",0],["cupping","杯测/风味记录",0],["cost_structure","成本结构透明",0],["reviews","用户评价/晒单",1],["refund_promise","退款承诺（常开）",1,1],["virtual_real_statement","虚拟与真实关系声明（常开）",1,1],["request_docs_entry","索取资料入口",1]];
function trust(k){ var t = TRUST.find(function(x){ return x[0]===k; }); if(t && t[3]) return true; return (S.trust && S.trust[k]!==undefined) ? !!S.trust[k] : !!(t&&t[2]); }
KX.trust = trust;
KX.adminCards = function(){
  var cap = cfg("goldDailyFeedCap");
  return '<div class="card"><h4>喂养与退款配置</h4><div class="kv">'
    + '<span class="muted">消化时长</span><span>默认 '+cfg("digestHours")+' 小时（原型演示加速为 7 秒）</span>'
    + '<span class="muted">单次喂金果</span><span>每次最多 '+GOLD_BATCH+' 颗</span>'
    + '<span class="muted">每日金果上限</span><span><span class="seg" id="capSeg">'+[[0,"不限"],[50,"50 颗"],[100,"100 颗"]].map(function(o){ return '<button data-cap="'+o[0]+'" class="'+(cap===o[0]?"on":"")+'">'+o[1]+'</button>'; }).join("")+'</span><span class="muted" style="display:block;margin-top:4px">goldDailyFeedCap，默认不限：买一档当天就能喂满</span></span>'
    + '<span class="muted">拼批失败</span><span>全额原路退款，并收回该单全部金果与份额（已喂、未喂都收回）</span>'
    + '<span class="muted">稀有产出</span><span>'+Math.round(cfg("rareGold")*100)+'% 概率出现“闪亮产出”，只是外观彩蛋，不改变克数</span>'
    + '<span class="muted">亲密度</span><span>每日最多 '+cfg("xpDailyCap")+' XP</span></div></div>'
    + '<div class="card"><div class="row"><h4 style="margin:0">信任展示开关（15 项）</h4><span class="tag">关闭时前台降级展示</span></div>'
    + TRUST.map(function(t,i){ var on = trust(t[0]); return '<div class="row tr-row"><span><b>'+(i+1)+'</b> '+t[1]+'</span><button class="sw '+(on?"on":"")+(t[3]?" lock":"")+'" data-trust="'+t[0]+'" aria-label="'+t[1]+'" '+(t[3]?"disabled":"")+'><i></i></button></div>'; }).join("")
    + '<div class="muted" style="margin-top:8px">开关影响溯源页与扫码页的展示；没有资料时不留空白，换成可查内容并保留索取资料入口。</div></div>';
};
KX.traceCard = function(last){
  var no = "KL-2026-ID-"+(last?last.id.slice(-3):"001"), r = [];
  r.push(["产地", trust("supplier_name") ? "印度尼西亚 · 爪哇产区 · 合作庄园（演示名称）" : "印度尼西亚（展示到产区，具体以供应商单证为准）"]);
  r.push(["来源方式", trust("origin_direct") ? "产地直采（以供应商单证与批次档案为准）" : "以供应商单证为准 <span class=\"tag warn\">如实标注</span>"]);
  r.push(["真实动物", "亚洲棕榈狸（麝香猫）"]);
  r.push(["批次档案", trust("trace_batch") ? no+" · 收集 / 清洗 / 晾晒 / 脱壳 / 分拣 / 烘焙（日期以实际批次为准）" : "首批资料齐全后开放查询"]);
  r.push(["检测报告", trust("lab_report") ? "第三方检测报告（演示）<button class=\"linkbtn\" data-kxdoc=\"检测报告\">查看</button>" : "本批报告整理中，可索取"]);
  r.push(["进口单证", trust("import_docs") ? "一般贸易进口单证（演示）<button class=\"linkbtn\" data-kxdoc=\"进口单证\">查看</button>" : "单证到手后展示，可索取"]);
  r.push(["中文标签", trust("cn_label") ? "随货附中文标签" : "以实物为准"]);
  if(trust("welfare_audit")) r.push(["福利审核", "动物福利审核档案（演示）<button class=\"linkbtn\" data-kxdoc=\"福利审核档案\">查看</button>"]);
  if(trust("cupping")) r.push(["杯测记录", "坚果、可可、低酸，余韵干净（演示）"]);
  if(trust("cost_structure")) r.push(["成本结构", "豆子 46% · 物流清关 21% · 包装 9% · 运营 24%（演示）"]);
  var extra = [];
  if(trust("origin_video")) extra.push('<button class="btn light sm" data-kxdoc="产地视频">看产地视频</button>');
  if(trust("live_entry")) extra.push('<button class="btn light sm" data-kxdoc="直播">进入直播</button>');
  if(trust("request_docs_entry")) extra.push('<button class="btn light sm" data-kxdoc="本批次资料" data-req="1">联系客服索取本批次资料</button>');
  return '<div class="card"><h4>批次档案 · '+no+'</h4><div style="display:grid;grid-template-columns:76px 1fr;row-gap:8px;font-size:13px">'
    + r.map(function(x){ return '<span class="muted">'+x[0]+'</span><span>'+x[1]+'</span>'; }).join("") + '</div>'
    + (extra.length?'<div class="demo-row" style="margin-top:10px">'+extra.join("")+'</div>':'')
    + '<div class="muted" style="margin-top:10px">不符即全款退款。虚拟猫是互动体验；真实咖啡来自供应商批次，1 颗金果 = 1 g 熟豆份额。</div></div>';
};
KX.goldCapOk = function(app){
  var cap = cfg("goldDailyFeedCap"); if(!cap) return true;
  var d = dayKey(); if(S.goldFedDay!==d){ S.goldFedDay = d; S.goldFedToday = 0; }
  if((S.goldFedToday||0) >= cap){ CCAudio.sfx("error"); app.toast("今天已喂 "+S.goldFedToday+" 颗金果，到达每日上限 "+cap+" 颗，明天再喂"); return false; }
  return true;
};

/* ================= 首页玩法：更多菜单、名字胶囊、相机、蝴蝶/萤火虫、每日果、串门、毛线球 ================= */
var JUNK = [["🍫","巧克力","巧克力对猫有害"],["🧅","洋葱","洋葱对猫有害"],["🫘","熟咖啡豆","熟豆它吃不了"],["🍪","饼干","饼干不是它的食物"]];
function homeCat(app){ return app.view==="home" ? app.cat : null; }
function flyTo(app, html, fromEl, toEl, o){ var f = FX.center(fromEl), t = FX.center(toEl); return FX.fly(app.root, html, f, t, Object.assign({dur:520, arc:-80, s1:.6, rot:90}, o||{})); }
function openMore(app){
  var l = lv(), mates = S.coMembers||[];
  var m = sheet(app, '<div class="fs-h"><div class="serif" style="font-size:20px;font-weight:800">和 '+esc(S.name)+' 玩点别的</div><div class="muted">Lv.'+l+' · 点一项试试</div></div>'
    + '<div class="mo-grid">'
    + '<button class="kx-mo" data-mo="turn"><b>360° 看看</b><span>拖动让它转身</span></button>'
    + '<button class="kx-mo" data-mo="photo"><b>拍张合影</b><span>3 秒倒计时</span></button>'
    + '<button class="kx-mo'+(l<4?" lock":"")+'" data-mo="yarn"><b>毛线球'+(l<4?" 🔒":"")+'</b><span>'+(l<4?"Lv4 解锁":"陪它玩一会")+'</span></button>'
    + '<button class="kx-mo" data-mo="junk"><b>喂点别的</b><span>它会挑食哦</span></button>'
    + '<button class="kx-mo" data-mo="guest"><b>好友来串门</b><span>'+(mates.length?esc(mates[0].n)+" 的猫":"先邀请合养伙伴")+'</span></button>'
    + '<button class="kx-mo" data-mo="visit"><b>去好友家</b><span>'+(mates.length?"看看 "+esc(mates[mates.length-1].n)+" 的猫":"先邀请合养伙伴")+'</span></button>'
    + '<button class="kx-mo" data-mo="profile"><b>它的档案</b><span>亲密度与成就</span></button>'
    + '<button class="kx-mo" data-mo="buy"><b>买金果</b><span>1 颗 = 1 g 熟豆</span></button>'
    + (S.batches.length?'<button class="kx-mo" data-mo="proc"><b>去工艺</b><span>'+S.batches.length+' 批待处理</span></button>':'')
    + '</div><div class="gm-btns"><button class="btn light" id="moNo">关闭</button></div>');
  m.querySelector("#moNo").onclick = m.close;
  m.querySelectorAll("[data-mo]").forEach(function(b){ b.onclick = function(){ var k = b.dataset.mo; m.close();
    setTimeout(function(){
      if(k==="turn") CatTurn.open(app);
      else if(k==="photo") photo(app);
      else if(k==="yarn"){ if(lv()<4){ CCAudio.sfx("error"); app.toast("亲密度 Lv4 解锁毛线球，可在档案里用演示按钮加 XP"); } else yarn(app); }
      else if(k==="junk") junkSheet(app);
      else if(k==="guest"){ if(!mates.length){ app.toast("先邀请合养伙伴，TA 的猫就能来串门"); app.go("social"); } else guest(app, mates[0]); }
      else if(k==="visit"){ if(!mates.length){ app.toast("先邀请合养伙伴，再去 TA 家看猫"); app.go("social"); } else visit(app, mates[mates.length-1]); }
      else if(k==="profile") openProfile(app);
      else if(k==="buy"){ if(window.SHOPX) SHOPX.openFruitSheet(app); }
      else if(k==="proc") app.go("process");
    }, 260); }; });
}
function junkSheet(app){
  var m = sheet(app, '<div class="fs-h"><div class="serif" style="font-size:19px;font-weight:800">喂点别的？</div><div class="muted">演示“喂错东西”：它只吃新鲜咖啡果</div></div><div class="mo-grid">'
    + JUNK.map(function(j,i){ return '<button class="kx-mo" data-j="'+i+'"><b style="font-size:24px">'+j[0]+'</b><span>'+j[1]+'</span></button>'; }).join("")+'</div><div class="gm-btns"><button class="btn light" id="jNo">算了</button></div>');
  m.querySelector("#jNo").onclick = m.close;
  m.querySelectorAll("[data-j]").forEach(function(b){ b.onclick = function(){ var j = JUNK[+b.dataset.j]; m.close(); var c = homeCat(app), el = app.views.querySelector("#homeCat"); if(!c||!el) return;
    setTimeout(function(){ CCAudio.sfx("whoosh"); var tray = app.views.querySelector("#moreBtn")||el;
      flyTo(app, '<span style="font-size:34px">'+j[0]+'</span>', tray, el, {dur:520}).then(function(){ c.refuse(); app.say(rnd(["这个猫猫不能吃！","不要不要～","我只吃咖啡果"])); app.toast(j[2]+"，"+S.name+" 只吃新鲜咖啡果"); }); }, 280); }; });
}
function photo(app){
  var c = homeCat(app); if(!c) return; var V = app.views, n = 3;
  var ov = document.createElement("div"); ov.className = "kx-count"; app.root.appendChild(ov);
  c.wake(); (function cd(){ if(!ov.isConnected) return; if(n>0){ ov.textContent = n; ov.animate([{transform:"scale(1.6)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:300}); CCAudio.sfx("tap"); n--; c.setPose(rnd(["happy","alert","stand"]), 900); setTimeout(cd, 800); return; }
    ov.remove(); CCAudio.sfx("camera"); var f = document.createElement("div"); f.className = "kx-flash"; app.root.appendChild(f); setTimeout(function(){ f.remove(); }, 520);
    app.achieve("photo","第一张合影","和它拍了张照"); addXP(app, "photo", 2);
    setTimeout(function(){ var m = sheet(app, '<div class="ph-card"><div class="ph-img">'+catSVG({coat:S.coat, acc:S.acc, pose:c.pose==="sleep"?"stand":(c.pose||"happy")})+'</div><div class="ph-cap"><b class="serif">'+esc(S.name)+'</b><span>陪伴第 '+(window.SHOPX?SHOPX.days():1)+' 天 · Lv.'+lv()+' · '+nowStr()+'</span></div></div>'
      + '<div class="gm-btns"><button class="btn light" id="phSave">保存到相册</button><button class="btn" id="phShare">分享给朋友</button></div>');
      m.querySelector("#phSave").onclick = function(){ CCAudio.sfx("credit"); m.close(); app.toast("已保存到相册（演示）"); };
      m.querySelector("#phShare").onclick = function(){ CCAudio.sfx("share"); m.close(); app.toast("已生成分享卡片（演示）"); }; }, 420);
  })();
}
function guest(app, mate){
  var V = app.views, host = V.querySelector(".content"); if(!host || V.querySelector(".kx-guest")) return; var c = homeCat(app);
  var g = document.createElement("div"); g.className = "kx-guest"; g.innerHTML = '<div class="kg-cat"></div><div class="kg-tag">'+esc(mate.n)+' 的猫</div>'; host.appendChild(g);
  var gc = new Cat(g.querySelector(".kg-cat"), {coat:mate.c, acc:"none"}); app.cats.push(gc);
  CCAudio.sfx("doorbell"); app.achieve("friend","好友来串门","合养伙伴的猫来看它了"); addXP(app, "friend", 3);
  g.animate([{transform:"translateX(160px)",opacity:0},{transform:"translateX(0)",opacity:1}],{duration:900, easing:"cubic-bezier(.2,.8,.2,1)", fill:"forwards"});
  setTimeout(function(){ if(c){ c.hungryLook(); c.hearts(); app.say(mate.n+" 家的猫来串门啦！"); } gc.hearts(); CCAudio.sfx("mew","happy"); }, 950);
  setTimeout(function(){ gc.celebrate(); if(c) c.celebrate(); }, 2400);
  setTimeout(function(){ var a = g.animate([{transform:"translateX(0)",opacity:1},{transform:"translateX(160px)",opacity:0}],{duration:800, fill:"forwards"}); a.onfinish = function(){ g.remove(); }; if(c) app.say("下次再来玩～"); }, 7000);
}
function visit(app, mate){
  var m = sheet(app, '<div class="fs-h"><div class="serif" style="font-size:19px;font-weight:800">在 '+esc(mate.n)+' 家</div><div class="muted">可以摸摸 TA 的猫、送一颗咖啡果</div></div><div class="vs-stage"><div class="vs-cat"></div><div class="bubble vs-b"></div></div>'
    + '<div class="gm-btns"><button class="btn light" id="vsNo">回家</button><button class="btn" id="vsGive">送 1 颗咖啡果</button></div>', "vs");
  var vc = new Cat(m.querySelector(".vs-cat"), {coat:mate.c, acc:"none", anyZone:true}); m.cats = [vc];
  var b = m.querySelector(".vs-b"); function say(t){ b.textContent = t; b.classList.add("show"); clearTimeout(b._t); b._t = setTimeout(function(){ b.classList.remove("show"); }, 2200); }
  vc.onSay = say; vc.onPet = function(){ say("你的手好暖～"); vc.hearts(); addXP(app, "friend", 1); };
  setTimeout(function(){ say("你好呀，我是 "+mate.n+" 家的猫"); CCAudio.sfx("mew","chirp"); }, 500);
  m.querySelector("#vsNo").onclick = m.close;
  m.querySelector("#vsGive").onclick = function(){ if(S.cherries<=0){ CCAudio.sfx("error"); app.toast("你的咖啡果用完了"); return; } S.cherries--; save(); vc.eat().then(function(){ say("谢谢你的咖啡果！"); }); logIt("去 "+mate.n+" 家送了 1 颗咖啡果"); app.toast("送出 1 颗咖啡果，"+mate.n+" 会收到通知（演示）"); syncAll(app); };
}
function yarn(app){
  var c = homeCat(app), host = app.views.querySelector(".content"); if(!c || !host) return;
  var y = document.createElement("div"); y.className = "kx-yarn"; y.innerHTML = '<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="17" fill="#d8553f"/><path d="M6 14 Q20 24 34 12 M5 22 Q20 30 35 21 M10 31 Q22 18 30 6 M14 5 Q12 22 24 36" stroke="#f2a28e" stroke-width="2" fill="none"/></svg>'; host.appendChild(y);
  y.animate([{transform:"translateX(-120px) rotate(-360deg)"},{transform:"translateX(140px) rotate(360deg)"},{transform:"translateX(10px) rotate(0deg)"}],{duration:2600, easing:"ease-in-out", fill:"forwards"});
  CCAudio.sfx("boop"); c.wake(); c.setPose("alert", 2400); c.t.hx = -10; setTimeout(function(){ c.t.hx = 10; c.t.y = -14; CCAudio.sfx("jump"); }, 900); setTimeout(function(){ c.t.hx = 0; c.t.y = 0; CCAudio.sfx("thud"); c.hearts(); app.say("抓到啦！"); }, 2000);
  setTimeout(function(){ y.style.cursor = "pointer"; y.onclick = function(){ CCAudio.sfx("boop"); y.animate([{transform:"translateX(10px) rotate(0)"},{transform:"translateX(80px) rotate(260deg)"},{transform:"translateX(10px) rotate(0)"}],{duration:900}); c.bouncy(2); }; }, 2600);
  setTimeout(function(){ y.remove(); }, 14000);
  app.achieve("yarn","毛线球高手","陪它玩了毛线球"); addXP(app, "yarn", 3);
}
function ambient(app){
  var V = app.views, host = V.querySelector(".content"); if(!host || KOPI.reduced()) return;
  if(S.night){
    for(var i=0;i<6;i++){ var f = document.createElement("div"); f.className = "kx-ff"; f.style.left = (10+Math.random()*80)+"%"; f.style.top = (30+Math.random()*30)+"%"; f.style.animationDelay = (Math.random()*3)+"s"; host.appendChild(f);
      f.onclick = (function(f){ return function(){ CCAudio.sfx("sparkle"); f.classList.add("pop"); var c = homeCat(app); if(c){ c.sparkles(2); } addXP(app, "fly", 1); setTimeout(function(){ f.classList.remove("pop"); }, 800); }; })(f); }
    return;
  }
  var b = document.createElement("div"); b.className = "kx-fly"; b.setAttribute("aria-label","蝴蝶"); b.innerHTML = '<svg viewBox="0 0 40 30" width="34" height="26"><g class="kfw"><path d="M20 15 C10 0 0 4 4 14 C0 22 12 26 20 16Z" fill="#f2b84b"/><path d="M20 15 C30 0 40 4 36 14 C40 22 28 26 20 16Z" fill="#e89a3a"/></g><rect x="19" y="8" width="2" height="15" rx="1" fill="#4a2f21"/></svg>';
  host.appendChild(b);
  b.onclick = function(){ if(b.classList.contains("away")) return; b.classList.add("away"); CCAudio.sfx("flutter"); var c = homeCat(app); if(c){ c.wake(); c.setPose("alert", 1200); c.t.hrot = 9; c.t.y = -10; setTimeout(function(){ c.t.y = 0; c.t.hrot = 0; }, 400); app.say(rnd(["蝴蝶！","等等我～","差一点就抓到了"])); }
    app.achieve("fly","蝴蝶追逐者","陪它追了一只蝴蝶"); addXP(app, "fly", 1); setTimeout(function(){ b.classList.remove("away"); }, 9000); };
}
function dailyCherry(app){
  var d = dayKey(); if(!S.dailyDay){ S.dailyDay = d; save(); return; } if(S.dailyDay===d) return;
  var host = app.views.querySelector(".content"); if(!host || app.views.querySelector(".kx-daily")) return;
  var e = document.createElement("button"); e.className = "kx-daily"; e.setAttribute("aria-label","领取今日咖啡果"); e.innerHTML = cherrySVG(40)+'<span>今日咖啡果</span>'; host.appendChild(e);
  e.onclick = function(){ if(S.dailyDay===dayKey()) return; S.dailyDay = dayKey(); S.cherries += 3; save(); CCAudio.sfx("collect"); var to = app.views.querySelector("#cherry")||e;
    flyTo(app, cherrySVG(34), e, to, {dur:600}).then(function(){ CCAudio.sfx("land", 2); FX.bump(to, 1.25); syncAll(); app.toast("今日签到：领到 3 颗咖啡果"); app.achieve("daily","每日来看看","连续来看它，它会记得你"); });
    e.remove(); };
}
function greet(app){
  var c = homeCat(app); if(!c || app._greeted) return; app._greeted = true;
  var now = Date.now(), h = new Date().getHours(), d = dayKey(), gap = S.lastSeen ? (now-S.lastSeen)/36e5 : 0;
  if(S.lastSeen && gap >= cfg("reunionHours")){ setTimeout(function(){ c.wake(); CCAudio.sfx("mew","happy"); app.say("你回来啦！好想你"); c.celebrate(); }, 700); }
  else if(h>=6 && h<10 && S.greetDay!==d){ S.greetDay = d; setTimeout(function(){ CCAudio.sfx("yawn"); c.setPose("yawn", 1300); c.stretch(); setTimeout(function(){ app.say("早上好，今天也一起喝咖啡吧"); }, 1300); }, 700); }
  S.lastSeen = now; save();
}
setInterval(function(){ if(S.onboarded){ S.lastSeen = Date.now(); save(); } }, 60000);
window.addEventListener("pagehide", function(){ if(S.onboarded){ S.lastSeen = Date.now(); save(); } });

/* ================= 包装已有动作：喂食、产出、工艺、合养喂食 ================= */
var _feed = App.prototype.feed;
App.prototype.feed = async function(ch, c, byFriend, gold){
  var f0 = S.feeds, g0 = S.gold||0;
  if(c && c.sleep && S.night){ c.grumpyWake(); }
  var r = await _feed.apply(this, arguments);
  if(S.feeds>f0){ addXP(this, "feed", 5);
    if(gold){ var d = dayKey(); if(S.goldFedDay!==d){ S.goldFedDay = d; S.goldFedToday = 0; } S.goldFedToday += Math.max(0, g0-(S.gold||0)); save(); } }
  else if(S.stage==="digesting" && c && c.full){ c.full(); }
  return r;
};
var _poop = App.prototype.doPoop;
App.prototype.doPoop = async function(){
  var rare = Math.random() < cfg("rareGold") || window.__CC_RARE;
  await _poop.apply(this, arguments);
  if(rare){ APPS.forEach(function(a){ if(a.view!=="home") return; var p = a.views.querySelector("#poop"); if(p){ p.classList.add("rare"); var cc = FX.center(p), l = FX.local(a.root, cc.x, cc.y); FX.burst(a.root, l.x, l.y, ["#ffd36b","#fff3c4","#f0c050"], 16, 70); } });
    CCAudio.sfx("sparkle"); var vis = APPS.find(function(a){ return a.root.offsetParent!==null; }) || APPS[0];
    if(vis){ vis.toast("闪亮产出！只是外观彩蛋，克数不变"); vis.achieve("rare","闪亮产出","遇到了一次稀有的闪亮产出"); } }
};
var _next = App.prototype.nextStep;
App.prototype.nextStep = function(){
  var b = S.batches[0], k = b && STEPS[b.step] && STEPS[b.step].n; _next.apply(this, arguments);
  APPS.forEach(function(a){ var pc = a.view==="process" && a.procCat; if(pc){ pc.sparkles(3); pc.t.y = -8; setTimeout(function(){ pc.t.y = 0; }, 200); CCAudio.sfx("mew","happy"); var msg = a.views.querySelector("#procMsg"); if(msg && k) msg.textContent = "「"+k+"」完成！"+S.name+" 给你点了个赞"; } });
};
var _ff = App.prototype.feedByFriend;
App.prototype.feedByFriend = function(){ var r = _ff.apply(this, arguments); var m = (S.coMembers||[])[0]; this.toast((m?m.n:"合养伙伴")+" 给 "+S.name+" 喂了一颗咖啡果"); return r; };
var PROC_TIPS = {collect:"先把这一批收起来～", wash:"左右滑动，洗得干干净净", dry:"晒太阳，记得翻一翻", hull:"一颗一颗搓掉外壳", sort:"把有斑点的挑出去", roast:"按住烘焙，听到噼啪声就快好了", pack:"装袋入账，马上就是真咖啡啦"};

/* ================= 渲染后挂载 ================= */
var _after = App.prototype.after;
App.prototype.after = function(){
  var r = _after.apply(this, arguments), self = this, V = this.views, v = this.view;
  try{
    a11y(V);
    if(NET==="offline" && S.onboarded && !["splash","pick","name"].includes(v)){ var vw = V.querySelector(".view"); if(vw && !vw.querySelector(".netbar")){ var nb = document.createElement("div"); nb.className = "netbar"; nb.textContent = "网络已断开 · 显示的是上次同步的数据"; vw.appendChild(nb); } }
    if(v==="home") mountHome(this);
    if(v==="process" && this.procCat){
      var pc = this.procCat, el = pc.el, fo = el.closest("foreignObject"); if(fo) fo.setAttribute("pointer-events","auto"); el.style.pointerEvents = "auto";
      ["pointerdown","pointerup","click","pointermove"].forEach(function(t){ el.addEventListener(t, function(e){ e.stopPropagation(); }); });
      pc.onTap = function(){ var b = S.batches[0], msg = V.querySelector("#procMsg"); if(msg && b) msg.textContent = S.name+"："+(PROC_TIPS[STEPS[b.step].k]||"加油！"); addXP(self, "tap", 1); };
      pc.onPet = function(){ pc.hearts(); }; pc.onSay = function(t){ var msg = V.querySelector("#procMsg"); if(msg) msg.textContent = t; };
    }
    if(v==="ledger" && !S.fedG && !S.ledger && !(S.buys||[]).length){ var sc = V.querySelector(".scroll"); if(sc && !sc.querySelector(".kx-empty")){ var e = document.createElement("div"); e.className = "card kx-empty"; e.innerHTML = '<div style="font-size:30px">📒</div><b>账本还是空的</b><div class="muted">喂它吃咖啡果、走完工艺，熟豆就会记到这里</div><button class="btn sm" data-go="home">去喂一颗</button>'; sc.insertBefore(e, sc.firstChild); e.querySelector("[data-go]").onclick = function(){ self.go("home"); }; } }
    if(v==="trace"){ V.querySelectorAll("[data-kxdoc]").forEach(function(b){ b.onclick = function(){ CCAudio.sfx(b.dataset.req?"share":"nav", 1); self.toast(b.dataset.req ? "已提交索取申请，客服会把本批次资料发给你（演示）" : "打开「"+b.dataset.kxdoc+"」（演示）"); }; }); }
    if(v==="admin"){
      V.querySelectorAll("[data-trust]").forEach(function(b){ b.onclick = function(){ if(b.disabled) return; S.trust = S.trust||{}; S.trust[b.dataset.trust] = !trust(b.dataset.trust); save(); CCAudio.sfx("toggle", trust(b.dataset.trust)); b.classList.toggle("on", trust(b.dataset.trust)); self.toast((trust(b.dataset.trust)?"已打开：":"已关闭：")+b.getAttribute("aria-label")); }; });
      V.querySelectorAll("[data-cap]").forEach(function(b){ b.onclick = function(){ S.cfg = S.cfg||{}; S.cfg.goldDailyFeedCap = +b.dataset.cap; save(); CCAudio.sfx("toggle", true); V.querySelectorAll("[data-cap]").forEach(function(x){ x.classList.toggle("on", x===b); }); self.toast("每日金果上限："+(+b.dataset.cap?b.dataset.cap+" 颗":"不限")); }; });
    }
  }catch(err){ console.error(err); }
  return r;
};
function mountHome(app){
  var V = app.views, c = app.cat; if(!c) return;
  c.opts.home = true; c.nightMode = !!S.night; c.lockChin = function(){ return lv()<3; };
  c.onOpenView = function(){ CatTurn.open(app); };
  var _onPet = c.onPet; c.onPet = function(z){ app.say(rnd(z==="head"?["头顶最舒服了","再摸摸嘛"]:["呼噜呼噜…","好舒服～","再摸摸嘛"])); c.hearts(); };
  c.onEvent = function(k){ addXP(app, k);
    if(k==="annoyed") app.say(rnd(["别戳啦，我会害羞的…","再戳要生气啦～"]));
    if(k==="chin") app.achieve("chin","挠到下巴了","它最喜欢的地方被你找到了");
    if(k==="grumpy") app.achieve("night-wake","起床气","把熟睡的它吵醒了"); };
  if(S.night && KX._justNight && Date.now()-KX._justNight<3000 && S.stage!=="digesting"){ setTimeout(function(){ if(c.el.isConnected && !c.petting) c.fallAsleep(); }, 1600); }
  // 名字胶囊（K16）+ 亲密度徽章 + 相机
  var pill = V.querySelector(".topbar > div"); if(pill && !pill.querySelector(".lvchip")){
    pill.classList.add("namepill"); pill.setAttribute("role","button"); pill.setAttribute("aria-label","叫它的名字"); pill.style.cursor = "pointer";
    var chip = document.createElement("button"); chip.className = "lvchip"; chip.setAttribute("aria-label","亲密度与档案"); chip.textContent = "Lv."+lv(); pill.appendChild(chip);
    chip.onclick = function(e){ e.stopPropagation(); CCAudio.sfx("nav", 1); openProfile(app); };
    pill.onclick = function(){ FX.bump(pill, 1.06); CCAudio.sfx("mew", "chirp");
      if(c.sleep){ c.sleepyPeek(); return; }
      c.wake(); c.setPose("alert", 900); c.t.hy = -4; c.t.y = -6; setTimeout(function(){ c.t.hy = 0; c.t.y = 0; c.setPose("happy", 900); }, 300);
      app.say(rnd(["喵？叫我吗","我在这儿！",S.name+" 到！"])); addXP(app, "call", 1); app.achieve("call-name","它认得自己的名字","叫它名字，它会回头"); };
  }
  var acts = V.querySelector("#styleBtn"); if(acts && !V.querySelector("#camBtn")){ var cam = document.createElement("button"); cam.className = "iconbtn"; cam.id = "camBtn"; cam.title = "拍合影"; cam.setAttribute("aria-label","拍合影");
    cam.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>'; acts.parentNode.insertBefore(cam, acts); cam.onclick = function(){ photo(app); }; }
  var more = V.querySelector("#moreBtn"); if(more) more.onclick = function(){ openMore(app); };
  var hint = V.querySelector(".hint"); if(hint){ var ch = V.querySelector("#cherry"); }
  ambient(app); dailyCherry(app); greet(app);
}

/* ================= 侧栏演示控制 ================= */
document.querySelectorAll("#netSel [data-net]").forEach(function(b){ b.classList.toggle("on", b.dataset.net===NET); b.onclick = function(){ KX.setNet(b.dataset.net); CCAudio.sfx("toggle", true); }; });
var pa = document.getElementById("pAdmin"); if(pa) pa.onclick = function(){ if(typeof phoneApp!=="undefined" && phoneApp){ if(!S.onboarded){ phoneApp.toast("先完成领养，再看后台"); return; } phoneApp.go("admin"); } };
if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("reduce-motion");
})();
