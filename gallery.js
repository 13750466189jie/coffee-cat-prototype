/* 外观与猫窝 · 全屏画廊
 * 每个分类（猫窝 / 皮肤 / 配饰）都是整屏卡片，可左右滑动切换；猫真的站在当前猫窝或场景里。
 * 触摸：原生滚动吸附（带惯性）；鼠标：拖动 + 左右按钮 + 键盘方向键；底部页码圆点。
 * 付费项走「演示购买」：不接入真实支付，也不扣款。
 */
(function(){
"use strict";
var TABS = [["nest","猫窝"],["bg","背景"],["coat","皮肤"],["acc","配饰"]];
var KEYOF = {nest:"nest", bg:"bg", coat:"coat", acc:"acc"};
var META = {
  nest:{
    tree:{desc:"遮荫树上的藤编吊篮小屋，清晨的光从叶隙里洒下来。", chips:["清晨光","树屋"], price:0},
    drying:{desc:"架高的竹编晒豆棚，午后的阳光里能闻到咖啡豆的香气。", chips:["午后光","竹编"], price:0},
    volcano:{desc:"火山石砌成的圆窝，远处是薄雾里的火山，像爪哇的咖啡园。", chips:["清晨薄雾","火山"], price:12},
    moon:{desc:"夜行主题：古树洞里亮着暖光，萤火虫在身边慢慢飘。", chips:["夜行限定","萤火虫"], price:18},
    batik:{desc:"蜡染纹样的 Joglo 式凉亭，每一处都是印尼手艺的细节。", chips:["蜡染纹样","Joglo"], price:18}
  },
  bg:{
    origin:{desc:"跟随猫窝自带的景色：白天的咖啡园，或月光树洞的夜色。", chips:["默认","随猫窝"], price:0},
    forest:{desc:"清晨的热带雨林，薄雾在树冠间流动，空气里带着露水的凉意。", chips:["清晨","薄雾"], price:0},
    terrace:{desc:"巴厘岛层层叠叠的稻田梯田，水面映着蓝天，椰树随风轻摆。", chips:["梯田","蓝天"], price:0},
    sunset:{desc:"苏门答腊的火山在晚霞里变成剪影，太阳慢慢落到山后。", chips:["日落","火山"], price:12},
    rainnight:{desc:"爪哇的雨夜，雨丝斜斜落下，远处屋舍亮着一盏暖窗。", chips:["雨夜","限定氛围"], price:12},
    starfire:{desc:"满天星斗下，萤火虫在咖啡园里一明一灭。", chips:["星空","萤火虫"], price:12},
    lantern:{desc:"节日限定：夜空下挂起一串串红灯笼，暖光映着月色。", chips:["节日限定","灯笼"], price:12}
  },
  coat:{
    classic:{desc:"灰棕色毛发配琥珀色眼睛，沉稳耐看。", chips:["灰棕"], price:0},
    cream:{desc:"Kopi 的原生配色：奶咖色毛发、绿色眼睛，像刚打好奶泡的一杯拿铁。", chips:["默认","暖调"], price:0},
    charcoal:{desc:"深灰墨色配金色眼睛，夜里更有气质。", chips:["深色系"], price:12},
    cinnamon:{desc:"肉桂般的暖红棕，像刚烘好的一锅中度烘焙豆。", chips:["暖红棕"], price:12}
  },
  acc:{
    none:{name:"无配饰", desc:"什么都不戴，看它最自然的样子。", chips:["素净"], price:0},
    scarf:{desc:"红色针织小围巾，冬天和一杯热咖啡最配。", chips:["针织"], price:0},
    pendant:{desc:"一颗烘焙咖啡豆做成的吊坠，挂在胸前。", chips:["咖啡豆"], price:3},
    batik:{desc:"印尼巴迪克蜡染围兜，金色纹样致敬爪哇手艺。", chips:["印尼风"], price:6},
    hat:{desc:"东南亚田间常见的草帽，遮阳，也很精神。", chips:["遮阳"], price:5}
  }
};
function nameOf(tab,k){ var m=META[tab][k]; if(m&&m.name) return m.name; return tab==="nest"?NESTS[k].name:tab==="bg"?BGTHEMES[k].name:tab==="coat"?COATS[k].name:ACCS[k]; }
function ownedList(tab){ if(!S.owned) S.owned={nest:[],bg:[],coat:[],acc:[]}; if(!S.owned[tab]) S.owned[tab]=[]; return S.owned[tab]; }
function isOwned(tab,k){ return META[tab][k].price===0 || ownedList(tab).indexOf(k)>=0 || S[KEYOF[tab]]===k; }
function darkSlide(t,k){
  if(t==="bg") return themeIsNight(k, S.night, S.nest);
  if(t==="nest") return (S.bg && S.bg!=="origin") ? themeIsNight(S.bg, S.night, k) : !!(k==="moon" || S.night);
  return false;
}
function itemsOf(tab){ return Object.keys(META[tab]).filter(function(k){ return tab==="nest"?!!NESTS[k]:tab==="bg"?!!BGTHEMES[k]:tab==="coat"?!!COATS[k]:(k in ACCS); }); }

var IC_L='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5l-7 7 7 7"/></svg>';
var IC_R='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5l7 7-7 7"/></svg>';
var IC_I='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/></svg>';

App.prototype.vStyle = function(){
  var g = this.gal = this.gal || {tab:"nest", idx:{}};
  var phone = this.mode==="phone";
  var ti = 0; TABS.forEach(function(t,i){ if(t[0]===g.tab) ti=i; });
  return '<div class="gal '+(phone?"gal-phone":"gal-desk")+'">'
   + '<div class="gal-bg"></div>'
   + '<div class="gal-track"></div>'
   + '<div class="gal-veil"></div>'
   + (phone?'<div class="gal-title serif">外观与猫窝</div>':'')
   + '<div class="gal-head"><button class="iconbtn" data-go="home" aria-label="返回">'+IC.back+'</button>'
   + '<div class="gal-seg" style="--n:'+TABS.length+';--i:'+ti+'"><i class="gal-ind"></i>'+TABS.map(function(t){ return '<button data-t="'+t[0]+'" class="'+(t[0]===g.tab?"on":"")+'">'+t[1]+'</button>'; }).join("")+'</div>'
   + '<button class="iconbtn" id="galInfo" aria-label="关于这只猫">'+IC_I+'</button></div>'
   + '<button class="gal-arrow l" id="galPrev" aria-label="上一款">'+IC_L+'</button><button class="gal-arrow r" id="galNext" aria-label="下一款">'+IC_R+'</button>'
   + '<div class="gal-sheet"><div class="gal-dots"></div><div class="gal-info"></div></div>'
   + '</div>';
};

var _after = App.prototype.after;
App.prototype.after = function(){ this.root.classList.toggle("v-style", this.view==="style"); return _after.apply(this, arguments); };

App.prototype.mountGallery = function(){
  var self = this, V = this.views, root = V.querySelector(".gal"); if(!root) return;
  var g = this.gal, tab = g.tab;
  var track = root.querySelector(".gal-track"), bg = root.querySelector(".gal-bg"), sheet = root.querySelector(".gal-sheet");
  var dotsEl = root.querySelector(".gal-dots"), infoEl = root.querySelector(".gal-info");
  var seg = root.querySelector(".gal-seg"), prevB = root.querySelector("#galPrev"), nextB = root.querySelector("#galNext");
  var items = [], cur = 0, W = track.clientWidth || 366, slides = [], catsBy = {}, raf = 0, dragging = false;
  var phone = this.mode==="phone";

  function build(t){
    tab = g.tab = t; items = itemsOf(t); catsBy = {};
    var eq = items.indexOf(S[KEYOF[t]]); if(eq<0) eq = 0;
    cur = (g.idx[t]!==undefined && g.idx[t]<items.length) ? g.idx[t] : eq; g.idx[t] = cur;
    W = track.clientWidth || W;
    track.className = "gal-track tab-"+t;
    track.innerHTML = items.map(function(k,i){ return '<div class="gal-slide" data-i="'+i+'" data-dark="'+(darkSlide(t,k)?1:0)+'"><div class="gal-shift"><div class="gal-scene"></div><div class="gal-halo"></div><div class="gal-catw"><div class="gal-cat"></div></div></div></div>'; }).join("");
    slides = [].slice.call(track.querySelectorAll(".gal-slide"));
    // 皮肤 / 配饰：所有卡片共用当前猫窝做背景，猫在前景滑动；猫窝：每张卡片各自一个场景
    root.dataset.dark = themeIsNight(S.bg, S.night, S.nest)?1:0;
    var ownScene = (t==="nest"||t==="bg");
    bg.innerHTML = ownScene ? "" : '<div class="gal-shift">'+nestSVG(S.nest, S.night, S.bg)+'</div><div class="gal-bgveil"></div>';
    bg.style.display = ownScene ? "none" : "";
    dotsEl.innerHTML = items.map(function(){ return "<i></i>"; }).join("");
    var prev = track.style.scrollSnapType; track.style.scrollSnapType = "none";
    track.scrollLeft = cur*W; track.style.scrollSnapType = prev;
    [cur-1,cur,cur+1].forEach(fill);
    paint(); info(false);
  }
  function fill(i){
    var s = slides[i]; if(!s || s.dataset.ready) return; s.dataset.ready = 1;
    var k = items[i];
    var opts = {coat:S.coat, acc:S.acc};
    if(tab==="nest"){ s.querySelector(".gal-scene").innerHTML = nestSVG(k, S.night, S.bg); }
    if(tab==="bg"){ s.querySelector(".gal-scene").innerHTML = nestSVG(S.nest, S.night, k); }
    if(tab==="coat") opts.coat = k;
    if(tab==="acc") opts.acc = k;
    if(tab!=="nest"){
      var c = COATS[opts.coat]||COATS.classic;
      s.querySelector(".gal-halo").style.background = tab==="coat"
        ? "radial-gradient(closest-side, "+c.hi+"cc, "+c.body+"55 55%, transparent 75%)"
        : "radial-gradient(closest-side, rgba(255,226,160,.85), rgba(255,206,120,.28) 55%, transparent 75%)";
    }
    var el = s.querySelector(".gal-cat"); var cat = new Cat(el, opts); self.cats.push(cat); catsBy[i] = cat;
    cat.sleep = false;
  }
  function paint(){
    var f = track.scrollLeft / (W||1);
    for(var i=0;i<slides.length;i++){
      var p = i - f, a = Math.min(1.4, Math.abs(p)), s = slides[i];
      if(a>=1.4){ if(s._off) continue; s._off = 1; s.style.visibility = "hidden"; continue; }
      if(s._off){ s._off = 0; s.style.visibility = ""; }
      var sc = s.querySelector(".gal-scene"), cw = s.querySelector(".gal-catw"), ha = s.querySelector(".gal-halo");
      if(tab==="nest"||tab==="bg") sc.style.transform = "translate3d("+(-p*W*.14).toFixed(1)+"px,0,0) scale("+(1+.28*a).toFixed(3)+")";
      cw.style.transform = "translate3d("+(p*W*.12).toFixed(1)+"px,0,0) scale("+(1-.12*a).toFixed(3)+")";
      cw.style.opacity = (1-.6*Math.min(1,a)).toFixed(2);
      ha.style.transform = "translate3d("+(-p*W*.2).toFixed(1)+"px,0,0) scale("+(1-.15*a).toFixed(3)+")";
      ha.style.opacity = (1-Math.min(1,a)).toFixed(2);
    }
  }
  function onScroll(){
    if(raf) return; raf = requestAnimationFrame(function(){ raf = 0;
      W = track.clientWidth || W; paint();
      var n = Math.max(0, Math.min(items.length-1, Math.round(track.scrollLeft/W)));
      if(n!==cur){ cur = n; g.idx[tab] = n; fill(n-1); fill(n); fill(n+1); info(true); CCAudio.sfx("nav", n); }
    });
  }
  track.addEventListener("scroll", onScroll, {passive:true});

  function btnState(k){
    var it = META[tab][k], used = S[KEYOF[tab]]===k, own = isOwned(tab,k);
    if(used) return {t:"已使用", cls:"light", dis:true};
    if(own) return {t:"使用", cls:"", dis:false};
    return {t:"购买 ¥"+it.price, cls:"red", dis:false};
  }
  function statusTag(k){
    var it = META[tab][k], used = S[KEYOF[tab]]===k;
    if(used) return '<span class="gal-tag used">使用中</span>';
    if(it.price===0) return '<span class="gal-tag free">免费</span>';
    if(isOwned(tab,k)) return '<span class="gal-tag own">已拥有</span>';
    return '<span class="gal-tag price">¥'+it.price+'</span>';
  }
  function info(anim){
    var k = items[cur], it = META[tab][k], b = btnState(k);
    infoEl.innerHTML = '<div class="gal-in'+(anim?" swap":"")+'">'
      + '<div class="gal-name"><h3 class="serif">'+nameOf(tab,k)+'</h3>'+statusTag(k)+'</div>'
      + '<div class="gal-desc">'+it.desc+'</div>'
      + '<div class="gal-act"><div class="gal-feat">'+it.chips.map(function(c){ return '<span>'+c+'</span>'; }).join("")+'</div>'
      + '<button class="btn gal-go '+b.cls+'" id="galAct" '+(b.dis?"disabled":"")+'>'+b.t+'</button></div></div>';
    [].forEach.call(dotsEl.children, function(d,i){ d.className = i===cur?"on":""; });
    prevB.classList.toggle("off", cur===0); nextB.classList.toggle("off", cur===items.length-1);
    var a = infoEl.querySelector("#galAct"); if(a) a.onclick = act;
  }
  function goTo(i){ i = Math.max(0, Math.min(items.length-1, i)); track.scrollTo({left:i*W, behavior:"smooth"}); }
  prevB.onclick = function(){ goTo(cur-1); };
  nextB.onclick = function(){ goTo(cur+1); };

  // 分类标签
  [].forEach.call(seg.querySelectorAll("button"), function(b,i){ b.onclick = function(){
    if(b.dataset.t===tab) return;
    seg.style.setProperty("--i", i); [].forEach.call(seg.querySelectorAll("button"), function(x){ x.classList.toggle("on", x===b); });
    track.classList.add("out");
    setTimeout(function(){ build(b.dataset.t); track.classList.remove("out"); track.classList.add("in"); setTimeout(function(){ track.classList.remove("in"); }, 420); }, 140);
  }; });

  // 鼠标拖动（触摸走原生滚动 + 吸附）
  var md = null;
  track.addEventListener("pointerdown", function(e){
    if(e.pointerType!=="mouse" || e.button!==0) return;
    var r = track.getBoundingClientRect(); md = {x:e.clientX, sl:track.scrollLeft, sc:(r.width/track.offsetWidth)||1, t:performance.now(), lx:e.clientX, lt:performance.now(), v:0, moved:false};
  });
  window.addEventListener("pointermove", function(e){
    if(!md) return; if(!track.isConnected){ md=null; return; }
    var dx = e.clientX - md.x; if(!md.moved && Math.abs(dx)<4) return;
    if(!md.moved){ md.moved = true; dragging = true; track.style.scrollSnapType = "none"; track.classList.add("drag"); }
    track.scrollLeft = md.sl - dx/md.sc;
    var now = performance.now(), dt = now - md.lt; if(dt>0){ md.v = .8*md.v + .2*((e.clientX-md.lx)/md.sc)/dt; md.lx = e.clientX; md.lt = now; }
  });
  window.addEventListener("pointerup", function(){
    if(!md) return; var m = md; md = null; if(!m.moved) return;
    var target = Math.round((track.scrollLeft - m.v*180)/W); target = Math.max(0, Math.min(items.length-1, target));
    track.classList.remove("drag");
    track.scrollTo({left:target*W, behavior:"smooth"});
    setTimeout(function(){ track.style.scrollSnapType = ""; dragging = false; }, 520);
  });
  track.addEventListener("click", function(e){ if(dragging) e.stopPropagation(); }, true);
  if(!this._galKey){ this._galKey = true; this.root.addEventListener("keydown", function(e){ }); }
  if(this._galKeyFn) document.removeEventListener("keydown", this._galKeyFn);
  this._galKeyFn = function(e){ if(!root.isConnected || self.view!=="style" || self.root.querySelector(".gal-modal")) return; if(e.key==="ArrowLeft") goTo(cur-1); else if(e.key==="ArrowRight") goTo(cur+1); };
  document.addEventListener("keydown", this._galKeyFn);

  // 使用 / 购买
  function celebrate(){
    var cat = catsBy[cur], el = slides[cur] && slides[cur].querySelector(".gal-cat");
    try{ if(cat) cat.hearts(); }catch(e){}
    if(el){ var c = FX.center(el), l = FX.local(self.root, c.x, c.y); FX.burst(self.root, l.x, l.y-60, ["#ffd36b","#fff3c4","#f2a0a0","#fff"], 14, 80); }
  }
  function apply(k, bought){
    S[KEYOF[tab]] = k; save(); syncAll(self);
    info(false); celebrate();
    if(tab==="coat"||tab==="acc"){ var sc = catsBy[cur]; if(sc){ if(tab==="coat") sc.setCoat(k); var fast = window.__ccLastSpin && Date.now()-window.__ccLastSpin<30000; window.__ccLastSpin = Date.now(); setTimeout(function(){ sc.spinShow(fast); }, 250); } }
  }
  function act(){
    var k = items[cur];
    if(S[KEYOF[tab]]===k) return;
    if(isOwned(tab,k)){ CCAudio.sfx("toggle", true); apply(k); self.toast("已换上「"+nameOf(tab,k)+"」"); return; }
    openBuy(k);
  }
  function thumb(k){
    if(tab==="nest"||tab==="bg") return '<div class="gal-th" style="overflow:hidden">'+nestSVG(tab==="bg"?S.nest:k,S.night,tab==="bg"?k:S.bg).replace("xMidYMid slice","xMidYMid slice")+'</div>';
    return '<div class="gal-th">'+catSVG({coat:tab==="coat"?k:S.coat, acc:tab==="acc"?k:S.acc})+'</div>';
  }
  function closeModal(m){ m.classList.remove("show"); setTimeout(function(){ m.remove(); }, 320); }
  function openBuy(k){
    var it = META[tab][k], m = document.createElement("div"); m.className = "gal-modal";
    var typeName = tab==="nest"?"猫窝":tab==="bg"?"背景主题":tab==="coat"?"皮肤":"配饰";
    m.innerHTML = '<div class="gm-scrim"></div><div class="gm-card"><div class="gm-grab"></div>'
      + '<div class="gm-row">'+thumb(k)+'<div class="gm-meta"><div class="serif gm-n">'+nameOf(tab,k)+'</div><div class="gm-s">'+typeName+' · 永久拥有</div></div><div class="gm-p">¥'+it.price+'</div></div>'
      + '<div class="gm-line"><span>支付方式</span><b>微信支付（演示）</b></div>'
      + '<div class="gm-line"><span>应付</span><b>¥'+it.price+'.00</b></div>'
      + '<div class="gm-note">这是演示原型：不会真实扣款，也不会收集任何支付信息。</div>'
      + '<div class="gm-btns"><button class="btn light" id="gmNo">取消</button><button class="btn red" id="gmOk">确认支付 ¥'+it.price+'</button></div>'
      + '<div class="gm-done"><svg viewBox="0 0 52 52" width="64" height="64"><circle cx="26" cy="26" r="24" fill="none" stroke="#4aa05a" stroke-width="3"/><path d="M15 27l8 8 15-17" fill="none" stroke="#4aa05a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="serif">购买成功</div></div></div>';
    self.root.appendChild(m); requestAnimationFrame(function(){ requestAnimationFrame(function(){ m.classList.add("show"); }); });
    m.querySelector(".gm-scrim").onclick = m.querySelector("#gmNo").onclick = function(){ closeModal(m); };
    var ok = m.querySelector("#gmOk");
    ok.onclick = function(){
      ok.disabled = true; ok.innerHTML = '<span class="gm-spin"></span>支付中…'; m.querySelector("#gmNo").disabled = true;
      setTimeout(function(){
        CCAudio.sfx("credit");
        ownedList(tab).push(k); logIt("购买并使用「"+nameOf(tab,k)+"」（演示，未扣款）");
        m.classList.add("ok");
        setTimeout(function(){ closeModal(m); apply(k, true); CCAudio.sfx("level"); self.toast("已购买并换上「"+nameOf(tab,k)+"」"); }, 900);
      }, 950);
    };
  }
  // 关于这只猫
  root.querySelector("#galInfo").onclick = function(){
    var m = document.createElement("div"); m.className = "gal-modal";
    m.innerHTML = '<div class="gm-scrim"></div><div class="gm-card"><div class="gm-grab"></div><div class="serif gm-n" style="margin-bottom:8px">关于这只猫</div><div class="gm-about">咖啡猫的原型是亚洲棕榈狸（麝香猫 / 椰子猫），不是家猫。它额头有白色面罩，眼下有白斑，身体有斑纹，尾巴长、后半段深色、没有环纹；夜间活动，喜欢在树上，以水果为主，会挑成熟的咖啡果。</div><div class="gm-btns"><button class="btn block" id="gmNo">知道了</button></div></div>';
    self.root.appendChild(m); requestAnimationFrame(function(){ requestAnimationFrame(function(){ m.classList.add("show"); }); });
    m.querySelector(".gm-scrim").onclick = m.querySelector("#gmNo").onclick = function(){ closeModal(m); };
  };

  build(tab);
  // 布局稳定后再校准一次宽度与位置
  requestAnimationFrame(function(){ var w = track.clientWidth; if(w && w!==W){ W = w; var p = track.style.scrollSnapType; track.style.scrollSnapType="none"; track.scrollLeft = cur*W; track.style.scrollSnapType=p; paint(); } });
};
})();
