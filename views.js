let BEANSEQ = 0;

// ---------- 状态 ----------
const KEY = "coffeecat_proto_v1";
const TH = 100;           // 寄送门槛：一袋 100 g（对应 100 g 档；250 g 档与合养分摊档按订单克数）
const GOLD_BATCH = 25;    // 每次最多喂 25 颗金果（后台可配）
function tgtOrder(){ return (S.buys||[]).find(o=>o.mode==="fruit" && !o.shipReq && o.pool!=="refunded" && !o.after); }
function tgt(){ const o = tgtOrder(); return o ? o.grams : TH; }
const FEED_G = 25;        // 演示：每次喂食按 25g 鲜果计
const YIELD = 0.145;      // 演示：鲜果→熟豆 约 14.5%（调研估算区间 12–16%，待实测）
const STEPS = [
  {k:"collect", n:"收集", tip:"点击收集产出", real:"清晨收集，按批分开"},
  {k:"wash", n:"清洗", tip:"左右滑动冲洗", real:"流水反复冲洗"},
  {k:"dry", n:"晾晒", tip:"点击翻动，等待晾晒", real:"竹盘晾晒，合计约 1–2 周（真实）"},
  {k:"hull", n:"脱壳", tip:"点击搓去外壳", real:"去除羊皮层"},
  {k:"sort", n:"分拣", tip:"把瑕疵豆拖到一边", real:"手工挑出瑕疵豆"},
  {k:"roast", n:"烘焙", tip:"长按控制火候", real:"多采用中度烘焙"},
  {k:"pack", n:"入账", tip:"装袋并记入账本", real:"按真实比例折算熟豆"}
];
const LOGI = ["备货","印尼加工 / 烘焙","包装贴标","出口发出","国际运输","进口清关","国内配送","已签收"];
function fresh(){
  return {onboarded:false, coat:"classic", acc:"none", nest:"tree", name:"Kopi",
    cherries:12, gold:0, vledger:0, buys:[], notices:[], fedG:0, stage:"idle", fedAmount:0, batchNo:1,
    batches:[], ledger:0, bg:"origin", owned:{nest:[],bg:[],coat:[],acc:[]}, orders:[], coMembers:[], gifts:[], feeds:0, night:false, log:[]};
}
let S = load();
function load(){ try{ const v = JSON.parse(localStorage.getItem(KEY)); if(v && v.ledger!==undefined) return Object.assign(fresh(), v);}catch(e){} return fresh(); }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function resetAll(){ S = fresh(); save(); }

const IC = {
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  proc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c3 4 6 6.5 6 10a6 6 0 0 1-12 0c0-3.5 3-6 6-10z"/></svg>',
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
  trace:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
  social:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M15 14.5c2.8 0 5 2.2 5 5"/></svg>',
  shop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.1 11a1.5 1.5 0 0 1-1.5 1.4H7.6a1.5 1.5 0 0 1-1.5-1.4z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/></svg>',
  back:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/></svg>'
};
const NAVS = [["home","猫窝",IC.home],["process","工艺",IC.proc],["ledger","账本",IC.book],["shop","咖啡铺",IC.shop],["trace","溯源",IC.trace],["social","合养",IC.social]];

function esc(s){ return String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function fmt(n){ return (Math.round(n*10)/10).toFixed(1); }

// ---------- 应用实例（手机 / 电脑窗口各一个） ----------
class App {
  constructor(root, mode){
    this.root = root; this.mode = mode; this.view = S.onboarded ? "home" : "splash"; this.cats = [];
    this.build(); this.render();
  }
  build(){
    const nav = this.mode==="phone" ? '<div class="navbar" id="nav"></div>' : '';
    this.root.innerHTML = '<div class="views"></div>' + nav + '<div class="toast"></div>';
    this.views = this.root.querySelector(".views");
    this.navEl = this.root.querySelector("#nav");
    this.toastEl = this.root.querySelector(".toast");
  }
  toast(t){ this.toastEl.textContent = t; this.toastEl.classList.add("show"); clearTimeout(this.tt); this.tt=setTimeout(()=>this.toastEl.classList.remove("show"), 2200); }
  go(v){ this.view = v; this.render(); }
  nav(){
    if(!this.navEl) return;
    const show = S.onboarded && !["splash","pick","name","unbox"].includes(this.view);
    this.navEl.style.display = show ? "flex" : "none";
    const cur = this.view;
    this.navEl.innerHTML = NAVS.map(n=>'<button class="navi '+(cur===n[0] || (n[0]==="trace"&&cur==="order") || (n[0]==="ledger"&&cur==="ship") || (n[0]==="shop"&&(cur==="checkout"||cur==="buy"||cur==="orders"||cur==="admin")) ?"on":"")+'" data-v="'+n[0]+'">'+n[2]+'<span>'+n[1]+'</span></button>').join("");
    this.navEl.querySelectorAll(".navi").forEach(b=>b.onclick=()=>this.go(b.dataset.v));
    if(this._navCur!==cur){ this._navCur=cur; const on=this.navEl.querySelector(".navi.on"); if(on) on.classList.add("pop"); }   // 切换标签时图标弹一下
  }
  statusbar(light){ return this.mode==="phone" ? '<div class="statusbar'+(light?" light":"")+'"><span>9:41</span><span style="display:inline-flex;align-items:flex-end;gap:3px"><span style="display:inline-flex;align-items:flex-end;gap:1.5px"><i style="width:3px;height:4px;background:currentColor;border-radius:1px"></i><i style="width:3px;height:6px;background:currentColor;border-radius:1px"></i><i style="width:3px;height:8px;background:currentColor;border-radius:1px"></i><i style="width:3px;height:10px;background:currentColor;border-radius:1px"></i></span><svg width="15" height="11" viewBox="0 0 15 11" style="margin-left:3px"><path d="M1 4 Q7.5 -1.5 14 4" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M3.5 6.5 Q7.5 3 11.5 6.5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="7.5" cy="9.3" r="1.3" fill="currentColor"/></svg><span style="width:22px;height:11px;border:1.3px solid currentColor;border-radius:3px;display:inline-block;position:relative;margin-left:3px;opacity:.9"><i style="position:absolute;left:1.5px;top:1.5px;bottom:1.5px;width:15px;background:currentColor;border-radius:1.5px"></i></span></span></div>' : ''; }
  render(){
    this.cats = [];
    const v = this.view;
    let html = "";
    if(v==="splash") html = this.vSplash();
    else if(v==="pick") html = this.vPick();
    else if(v==="name") html = this.vName();
    else if(v==="home") html = this.vHome();
    else if(v==="process") html = this.vProcess();
    else if(v==="ledger") html = this.vLedger();
    else if(v==="ship") html = this.vShip();
    else if(v==="trace") html = this.vTrace();
    else if(v==="order") html = this.vOrder();
    else if(v==="social") html = this.vSocial();
    else if(v==="gift") html = this.vGift();
    else if(v==="style") html = this.vStyle();
    else if(v==="shop") html = this.vShop();
    else if(v==="checkout") html = this.vCheckout();
    else if(v==="buy") html = this.vBuy();
    else if(v==="unbox") html = this.vUnbox();
    else if(v==="orders") html = this.vOrders();
    else if(v==="admin") html = this.vAdmin();
    const changed = this._lastView!==v; this._lastView = v;
    this.views.innerHTML = '<div class="view active'+(changed?" enter":"")+'">'+html+'</div>';
    this.nav();
    this.after();
    if(window.onAppRender) window.onAppRender(this);
  }
  mountCat(sel, opts){
    const el = this.views.querySelector(sel); if(!el) return null;
    const c = new Cat(el, Object.assign({coat:S.coat, acc:S.acc}, opts||{}));
    this.cats.push(c); this.cat = c; return c;
  }
  say(txt, sel){
    const b = this.views.querySelector(sel||".bubble"); if(!b) return;
    b.textContent = txt; b.classList.add("show"); clearTimeout(b._t); b._t = setTimeout(()=>b.classList.remove("show"), 2600);
  }
  ring(pct){
    const r=18, C=2*Math.PI*r, p=Math.max(0,Math.min(1,pct));
    return '<div class="ring"><svg width="44" height="44"><circle cx="22" cy="22" r="'+r+'" stroke="#eadfce" stroke-width="4" fill="none"/><circle cx="22" cy="22" r="'+r+'" stroke="#c8372d" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-p))+'" style="transition:stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)"/></svg><div class="lbl">'+Math.round(p*100)+'%</div></div>';
  }

  // ---------- 首次进入 ----------
  vSplash(){
    return '<div class="scene">'+nestSVG(S.nest, false)+'</div><div class="content">'+this.statusbar(false)
    + '<div style="flex:1;display:flex;flex-direction:column;align-items:center;padding-top:'+(this.mode==="phone"?120:60)+'px;text-align:center">'
    + '<div class="serif" style="font-size:40px;letter-spacing:8px;font-weight:700;color:#3e2a1e">咖啡猫</div>'
    + '<div style="margin-top:10px;color:#6b5646;font-size:15px;line-height:1.8">喂它吃咖啡果，<br>它会为你做出真正的咖啡。</div>'
    + '</div>'
    + '<div id="splashCat" style="position:absolute;left:50%;bottom:22%;transform:translateX(-50%);width:230px;height:265px"></div>'
    + '<div style="position:relative;z-index:6;padding:0 40px 70px"><button class="btn block" id="startBtn">开始</button><div class="muted" style="text-align:center;margin-top:12px">不用注册，先认识一下它</div></div>'
    + '</div>';
  }
  vPick(){
    const coats = Object.keys(COATS);
    return '<div class="page content">'+this.statusbar(false)
    + '<div class="topbar"><span></span><div class="title">选一只你的咖啡猫</div><span></span></div>'
    + '<div class="muted" style="text-align:center;margin-top:6px">原型是印尼的亚洲棕榈狸：白色面罩、身体斑纹、黑尾尖</div>'
    + '<div style="flex:1;display:flex;align-items:center;justify-content:center;position:relative">'
    + '<button class="iconbtn" id="prevC" style="position:absolute;left:18px;z-index:3">‹</button>'
    + '<div id="pickCat" style="width:250px;height:290px;transition:transform .4s"></div>'
    + '<button class="iconbtn" id="nextC" style="position:absolute;right:18px;z-index:3">›</button></div>'
    + '<div id="coatName" class="serif" style="text-align:center;font-size:20px;font-weight:700;margin-bottom:14px"></div>'
    + '<div id="dots" style="display:flex;gap:8px;justify-content:center;margin-bottom:22px"></div>'
    + '<div style="padding:0 40px 70px"><button class="btn block" id="pickOk">就它了</button></div></div>';
  }
  vName(){
    return '<div class="page content">'+this.statusbar(false)
    + '<div class="topbar"><button class="iconbtn" data-go="pick">'+IC.back+'</button><div class="title">给它起个名字</div><span></span></div>'
    + '<div style="display:flex;justify-content:center;margin-top:20px"><div id="nameCat" style="width:220px;height:255px"></div></div>'
    + '<div style="padding:10px 40px"><input id="nameInput" maxlength="8" value="'+esc(S.name)+'" style="width:100%;height:54px;border-radius:18px;border:1px solid #e3d3bf;background:#fffdf9;text-align:center;font-size:20px;color:#3b2a20;outline:none;font-family:inherit"/></div>'
    + '<div class="muted" style="text-align:center">可以直接用默认名字</div>'
    + '<div style="flex:1"></div><div style="padding:0 40px 70px"><button class="btn block" id="nameOk">好</button></div></div>';
  }

  // ---------- 首页 ----------
  stateText(){
    if(S.stage==="digesting") return "消化发酵中";
    if(S.stage==="ready") return "有新产出，点一下收集";
    if(S.batches.length) return "工艺进行中";
    return "想吃咖啡果";
  }
  vHome(){
    const pct = S.ledger/tgt();
    let extra = "";
    if(S.stage==="digesting"){
      extra = '<div id="digBar" style="position:absolute;left:50%;top:'+(this.mode==="phone"?150:60)+'px;transform:translateX(-50%);z-index:12;background:rgba(255,253,248,.85);backdrop-filter:blur(8px);padding:10px 16px;border-radius:18px;box-shadow:0 6px 18px rgba(60,35,15,.12);width:220px"><div class="row" style="font-size:12px"><span>消化发酵中</span><span id="digPct">0%</span></div><div style="height:6px;background:#eadfce;border-radius:4px;margin-top:6px;overflow:hidden"><div id="digFill" style="height:100%;width:0;background:linear-gradient(90deg,#c98a4b,#c8372d);transition:width .3s"></div></div><div class="muted" style="margin-top:4px">演示加速 · 真实约 1–1.5 天</div></div>';
    }
    if(S.stage==="ready"){
      extra = '<div id="poop" style="position:absolute;right:14%;bottom:27%;z-index:11;cursor:pointer;animation:popin .6s cubic-bezier(.2,1.2,.3,1)"><svg width="78" height="66" viewBox="0 0 78 66"><ellipse cx="39" cy="58" rx="30" ry="6" fill="rgba(60,35,15,.15)"/><path d="M14 50 Q10 36 24 34 Q22 22 36 22 Q44 12 54 22 Q68 24 64 36 Q72 44 62 52 Q40 60 14 50Z" fill="#7a5236"/><ellipse cx="30" cy="38" rx="5" ry="7" fill="#d8c39a" transform="rotate(-20 30 38)"/><ellipse cx="44" cy="42" rx="5" ry="7" fill="#e2cfa6" transform="rotate(15 44 42)"/><ellipse cx="52" cy="32" rx="4" ry="6" fill="#d8c39a" transform="rotate(30 52 32)"/></svg><div style="text-align:center;font-size:11px;background:#fffdf8;border-radius:10px;padding:2px 6px;margin-top:-4px;box-shadow:0 3px 8px rgba(60,35,15,.12)">点我收集</div></div>';
    }
    const canFeed = S.stage==="idle" || S.stage==="digesting";
    return '<div class="scene">'+nestSVG(S.nest, S.night)+'</div><div class="content">'+this.statusbar(themeIsNight(S.bg, S.night, S.nest))
    + '<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><div style="display:flex;align-items:center;gap:10px;background:rgba(255,252,246,.75);backdrop-filter:blur(8px);padding:6px 14px 6px 8px;border-radius:999px;box-shadow:0 4px 14px rgba(60,35,15,.10)"><div style="width:30px;height:30px;border-radius:50%;background:#f1e3d0;display:flex;align-items:center;justify-content:center;font-size:15px">☕</div><div><div style="font-weight:700;font-size:15px">'+esc(S.name)+'</div><div class="muted" style="font-size:11px">'+this.stateText()+'</div></div></div>'
    + '<div style="display:flex;gap:8px;align-items:center"><button class="iconbtn" id="nightBtn" title="日夜切换">'+(S.night?"🌙":"☀️")+'</button><button class="iconbtn" id="styleBtn">'+IC.gear+'</button><div style="background:rgba(255,252,246,.75);border-radius:50%;backdrop-filter:blur(8px)" id="ringBtn" title="账本进度">'+this.ring(pct)+'</div></div></div>'
    + extra
    + '<div class="bubble" style="left:56%;top:'+(this.mode==="phone"?34:22)+'%"></div>'
    + '<div id="homeCat" style="position:absolute;left:50%;bottom:24%;transform:translateX(-50%);width:'+(this.mode==="phone"?230:250)+'px;height:'+(this.mode==="phone"?265:290)+'px;z-index:8"></div>'
    + (S.onboarded && S.feeds===0 ? '<div class="hint" style="left:50%;bottom:24%;transform:translateX(-50%)"><span style="font-size:26px">👆</span><span>把咖啡果拖给它，或点一下</span></div>' : '')
    + '<div class="tray" style="'+(this.mode==="desktop"?"bottom:26px":"")+'">'
    + '<div style="position:relative"><div class="cherry '+(canFeed?"":"gone")+(S.cherries>0?"":" empty")+'" id="cherry">'+cherrySVG(58)+'<span class="feedcount">'+S.cherries+'</span></div></div>'
    + (S.gold>0?'<div style="position:relative"><div class="cherry gold '+(canFeed?"":"gone")+'" id="goldCherry">'+cherrySVG(58)+'<span class="feedcount gcount">'+Math.floor(S.gold)+'</span></div></div>':'')
    + (S.batches.length? '<button class="btn light sm" data-go="process" style="align-self:center">去处理工艺 · '+S.batches.length+'</button>':'')
    + (S.ledger>=tgt() ? '<button class="btn red sm" data-go="ship" style="align-self:center">可寄送真咖啡</button>':'')
    + '<button class="btn red sm shopchip" id="buyFruitH" style="align-self:center">买咖啡果</button>'
    + '</div></div>';
  }

  // ---------- 工艺 ----------
  vProcess(){
    const b = S.batches[0];
    const head = '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><div class="title">工艺工坊</div>'+(this.mode==="phone"?'<span></span>':'')+'</div>';
    if(!b){
      return head + '<div class="scroll"><div class="card" style="text-align:center;padding:30px 16px"><div style="display:flex;justify-content:center"><div id="procCatEmpty" style="width:150px;height:175px"></div></div><div style="font-weight:600;margin-top:8px">现在没有待处理的产出</div><div class="muted" style="margin-top:6px">喂它吃咖啡果，消化后会有产出</div><button class="btn sm" data-go="home" style="margin-top:14px">回猫窝</button></div>'
      + this.procExplain() + '</div></div>';
    }
    const idx = b.step;
    const steps = STEPS.map((s,i)=>'<div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:1"><div style="width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;transition:all .3s;'+(i<idx?"background:#6b8d4e;color:#fff":i===idx?"background:#4a2f21;color:#fff;box-shadow:0 0 0 5px rgba(74,47,33,.12)":"background:#eadfce;color:#8c7563")+'">'+(i<idx?"✓":i+1)+'</div><div style="font-size:10px;color:'+(i===idx?"#3b2a20":"#9a8472")+'">'+s.n+'</div></div>').join("");
    return head + '<div class="scroll"><div class="card" style="padding:14px 8px"><div style="display:flex;align-items:flex-start">'+steps+'</div></div>'
    + '<div class="card"><div class="row"><h4 style="margin:0">'+STEPS[idx].n+' · 批次 #'+String(b.no).padStart(3,"0")+'</h4><span class="tag">'+b.fedG+' g 鲜果</span></div>'
    + '<div class="muted" style="margin:6px 0 10px">'+STEPS[idx].tip+'　·　真实工艺：'+STEPS[idx].real+'</div>'
    + '<div id="procArea" style="position:relative;height:'+(this.mode==="phone"?300:330)+'px;border-radius:18px;overflow:hidden;background:linear-gradient(180deg,#f7efe2,#efe1cc);touch-action:none">'+this.procScene(b)+'</div>'
    + '<div class="row" style="margin-top:12px"><span class="muted" id="procMsg"></span><button class="btn light sm" id="autoBtn">交给猫管家自动完成</button></div></div>'
    + this.procExplain() + '</div></div>';
  }
  procExplain(){
    return '<div class="card"><h4>真实工艺对照</h4><div class="muted">虚拟猫的产出对应真实流程：收集 → 清洗 → 晾晒 → 脱壳 → 分拣 → 烘焙 → 包装。真实晾晒合计约 1–2 周（按来源分段相加推算），原型中的等待做了加速演示。互动只影响体验，不影响按真实比例计算的产出。</div></div>';
  }
  beans(n, color, opt){
    opt=opt||{}; let o="";
    const gid = "bn"+(++BEANSEQ);
    o += '<defs><radialGradient id="'+gid+'" cx="36%" cy="28%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".35" stop-color="'+color+'"/><stop offset="1" stop-color="#000" stop-opacity=".0"/></radialGradient><radialGradient id="'+gid+'s" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1608" stop-opacity=".38"/></radialGradient></defs>';
    for(let i=0;i<n;i++){ const x=40+(i%6)*48+(Math.random()*8-4), y=110+Math.floor(i/6)*46+(Math.random()*6-3);
      o+='<g class="bean" data-i="'+i+'" transform="translate('+x+' '+y+') rotate('+(Math.random()*60-30)+')"><ellipse cy="3" rx="13" ry="17" fill="rgba(40,22,10,.22)"/><ellipse class="beanbody" rx="13" ry="18" fill="'+color+'"/><ellipse rx="13" ry="18" fill="url(#'+gid+')" pointer-events="none"/><ellipse rx="13" ry="18" fill="url(#'+gid+'s)" pointer-events="none"/><path d="M0 -14 Q-4.5 0 0 14" stroke="rgba(50,28,12,.45)" stroke-width="1.8" fill="none"/><path d="M1.6 -12 Q-2.4 0 1.6 12" stroke="rgba(255,240,210,.35)" stroke-width="1" fill="none"/><ellipse cx="-5" cy="-8" rx="3" ry="4.5" fill="#fff" opacity=".28" transform="rotate(-20 -5 -8)"/>'+(opt.defect&&i%5===3?'<circle cx="4" cy="-4" r="3.2" fill="#3a2418"/><circle cx="-3" cy="6" r="2" fill="#3a2418" opacity=".8"/>':'')+'</g>'; }
    return o;
  }
  procScene(b){
    const k = STEPS[b.step].k; const W=340;
    const P = "ps"+(++BEANSEQ)+"_";
    let s = '<svg viewBox="0 0 340 320" style="width:100%;height:100%"><defs>'
      + '<radialGradient id="'+P+'vig" cx="50%" cy="40%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a2210" stop-opacity=".22"/></radialGradient>'
      + '<linearGradient id="'+P+'wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c99a66"/><stop offset=".5" stop-color="#b0824f"/><stop offset="1" stop-color="#8a5e36"/></linearGradient>'
      + '<linearGradient id="'+P+'bamboo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6c98e"/><stop offset="1" stop-color="#c29f60"/></linearGradient>'
      + '<radialGradient id="'+P+'water" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#d8f0f6"/><stop offset=".6" stop-color="#9ccbda"/><stop offset="1" stop-color="#5f9db2"/></radialGradient>'
      + '<linearGradient id="'+P+'basin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4efe6"/><stop offset="1" stop-color="#cfc3b2"/></linearGradient>'
      + '<radialGradient id="'+P+'drumO" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#8a7568"/><stop offset=".5" stop-color="#4e3e34"/><stop offset="1" stop-color="#261c17"/></radialGradient>'
      + '<radialGradient id="'+P+'drumI" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#4a3528"/><stop offset=".7" stop-color="#2c211b"/><stop offset="1" stop-color="#140e0b"/></radialGradient>'
      + '<radialGradient id="'+P+'glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffb060" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="'+P+'bag" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3e2618"/><stop offset=".3" stop-color="#6b4530"/><stop offset=".55" stop-color="#5a3826"/><stop offset="1" stop-color="#33200f"/></linearGradient>'
      + '<radialGradient id="'+P+'sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6d0"/><stop offset=".4" stop-color="#ffd978" stop-opacity=".8"/><stop offset="1" stop-color="#ffc850" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="'+P+'ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c9a4"/><stop offset="1" stop-color="#b8a47e"/></linearGradient>'
      + '<linearGradient id="'+P+'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ee"/><stop offset="1" stop-color="#f6ecd2"/></linearGradient>'
      + '<filter id="'+P+'grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>'
      + '<filter id="'+P+'blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>'
      + '</defs>';
    const catMini = '<foreignObject pointer-events="none" x="240" y="6" width="100" height="116"><div xmlns="http://www.w3.org/1999/xhtml" id="procCat" style="width:100px;height:116px;pointer-events:none"></div></foreignObject>';
    const woodTable = '<rect width="340" height="320" fill="url(#'+P+'wood)"/><g stroke="#6e4626" stroke-width="1" opacity=".22" fill="none">' + [30,75,120,170,215,260,300].map((y,i)=>'<path d="M0 '+y+' Q 90 '+(y-4+(i%2)*6)+' 180 '+y+' T 340 '+(y-2)+'"/>').join('') + '</g><rect width="340" height="320" filter="url(#'+P+'grain)" opacity=".6"/>';
    if(k==="collect"){
      s += '<rect width="340" height="320" fill="url(#'+P+'ground)"/><rect width="340" height="320" filter="url(#'+P+'grain)" opacity=".7"/>';
      s += '<ellipse cx="170" cy="196" rx="126" ry="42" fill="#8f7c5a" opacity=".55" filter="url(#'+P+'blur)"/>';
      s += '<g fill="#7a6848" opacity=".35"><ellipse cx="60" cy="120" rx="8" ry="3"/><ellipse cx="280" cy="250" rx="10" ry="3"/><ellipse cx="90" cy="262" rx="6" ry="2"/></g>';
      s += '<g id="collectPile" style="cursor:pointer"><ellipse cx="166" cy="206" rx="64" ry="12" fill="rgba(40,22,10,.25)" filter="url(#'+P+'blur)"/>'
        + '<path d="M110 200 Q104 170 130 168 Q132 146 156 150 Q170 132 188 150 Q214 150 210 172 Q228 186 210 202 Q160 216 110 200Z" fill="#6e482e"/>'
        + '<path d="M116 196 Q112 172 132 171 Q136 152 156 154 Q170 140 186 154 Q208 154 206 172 Q220 184 206 198 Q160 208 116 196Z" fill="#7d5536" opacity=".8"/>'
        + '<ellipse cx="150" cy="176" rx="7" ry="10" fill="#d8c39a" transform="rotate(-20 150 176)"/><ellipse cx="150" cy="176" rx="7" ry="10" fill="none" stroke="#a8875a" stroke-width=".8" transform="rotate(-20 150 176)"/>'
        + '<ellipse cx="178" cy="182" rx="7" ry="10" fill="#e2cfa6" transform="rotate(15 178 182)"/><ellipse cx="192" cy="166" rx="6" ry="8" fill="#d8c39a" transform="rotate(30 192 166)"/>'
        + '<path d="M124 176 Q140 160 160 162" stroke="#fff" stroke-width="2" opacity=".15" fill="none"/></g>';
      s += '<text x="170" y="270" text-anchor="middle" font-size="13" fill="#5a4636">点击收集这一批</text>';
    } else if(k==="wash"){
      s += woodTable;
      s += '<ellipse cx="170" cy="206" rx="150" ry="88" fill="rgba(30,16,8,.28)" filter="url(#'+P+'blur)"/>';
      s += '<ellipse cx="170" cy="198" rx="148" ry="86" fill="url(#'+P+'basin)"/><ellipse cx="170" cy="196" rx="136" ry="76" fill="#b9ad9c"/>';
      s += '<ellipse cx="170" cy="196" rx="132" ry="72" fill="url(#'+P+'water)"/>';
      s += '<g id="washBeans">'+this.beans(12, "#a98a62")+'</g>';
      s += '<ellipse cx="170" cy="196" rx="132" ry="72" fill="#bfe3ee" opacity=".22" pointer-events="none"/>';
      s += '<path d="M70 170 Q 110 140 170 138" stroke="#fff" stroke-width="4" opacity=".45" fill="none" stroke-linecap="round" pointer-events="none"/>';
      s += '<g id="dirt" opacity=".8"><circle cx="80" cy="150" r="6" fill="#6b4a30"/><circle cx="240" cy="220" r="7" fill="#6b4a30"/><circle cx="200" cy="130" r="5" fill="#6b4a30"/><circle cx="120" cy="240" r="5" fill="#6b4a30"/></g>';
      s += '<g id="waterFx"></g><text x="170" y="302" text-anchor="middle" font-size="13" fill="#fff6ea" style="paint-order:stroke;stroke:rgba(60,35,15,.35);stroke-width:3px">左右滑动冲洗 <tspan id="washPct">0%</tspan></text>';
    } else if(k==="dry"){
      s += '<rect width="340" height="320" fill="url(#'+P+'sky)"/><circle cx="62" cy="54" r="60" fill="url(#'+P+'sun)"/><circle cx="62" cy="54" r="22" fill="#fff4cc"/>';
      s += '<path d="M0 96 Q 80 80 170 94 T 340 90 L340 320 L0 320Z" fill="#8fae62" opacity=".55"/>';
      s += '<ellipse cx="170" cy="190" rx="160" ry="86" fill="rgba(60,35,10,.22)" filter="url(#'+P+'blur)"/>';
      s += '<rect x="26" y="104" width="288" height="162" rx="14" fill="#9a7440"/><rect x="30" y="106" width="280" height="152" rx="10" fill="url(#'+P+'bamboo)"/>';
      s += '<g stroke="#9a7a3e" stroke-width="1.1" opacity=".7">';
      for(let y=116;y<256;y+=10) s+='<path d="M32 '+y+' H308"/>';
      for(let x=44;x<308;x+=22) s+='<path d="M'+x+' 108 V256" opacity=".5"/>';
      s+='</g><rect x="30" y="106" width="280" height="152" rx="10" fill="none" stroke="#8a6a36" stroke-width="5"/>';
      s += '<g id="dryBeans">'+this.beans(12, "#c9a36a")+'</g><text x="170" y="298" text-anchor="middle" font-size="13" fill="#4e3c2a">点击翻动 · 晾晒进度 <tspan id="dryPct">0%</tspan></text>';
    } else if(k==="hull"){
      s += woodTable;
      s += '<g id="hullBeans">'+this.beans(12, "#d9c08e")+'</g><text x="170" y="298" text-anchor="middle" font-size="13" fill="#fff4e2" style="paint-order:stroke;stroke:rgba(60,35,15,.4);stroke-width:3px">点击豆子搓去外壳 <tspan id="hullPct">0/12</tspan></text>';
    } else if(k==="sort"){
      s += woodTable;
      s += '<rect x="236" y="80" width="90" height="180" rx="14" fill="rgba(255,246,230,.28)" stroke="#f3e2c4" stroke-width="1.5" stroke-dasharray="6 5"/><text x="281" y="104" text-anchor="middle" font-size="12" fill="#fff2dc">瑕疵豆</text>';
      s += '<g id="sortBeans">'+this.beans(10, "#9fb37a", {defect:true})+'</g><text x="130" y="300" text-anchor="middle" font-size="12" fill="#fff4e2" style="paint-order:stroke;stroke:rgba(60,35,15,.4);stroke-width:3px">把带深色斑点的瑕疵豆拖到右边</text>';
    } else if(k==="roast"){
      s += woodTable;
      s += '<circle cx="160" cy="184" r="130" fill="url(#'+P+'glow)"/>';
      s += '<ellipse cx="160" cy="282" rx="100" ry="12" fill="rgba(20,10,4,.35)" filter="url(#'+P+'blur)"/>';
      s += '<circle cx="160" cy="180" r="102" fill="url(#'+P+'drumO)"/><circle cx="160" cy="180" r="102" fill="none" stroke="#c9b39a" stroke-width="1.5" opacity=".35"/>';
      s += '<circle cx="160" cy="180" r="88" fill="url(#'+P+'drumI)"/><circle cx="160" cy="180" r="88" fill="none" stroke="#000" stroke-width="3" opacity=".5"/>';
      s += '<path d="M92 130 A 86 86 0 0 1 170 96" stroke="#fff" stroke-width="5" opacity=".18" fill="none" stroke-linecap="round"/>';
      s += '<g fill="#d8c4aa" opacity=".55"><circle cx="160" cy="84" r="2.5"/><circle cx="256" cy="180" r="2.5"/><circle cx="160" cy="276" r="2.5"/><circle cx="64" cy="180" r="2.5"/></g>';
      s += '<g id="roastBeans">';
      for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; s+='<g transform="translate('+(160+Math.cos(a)*56)+' '+(180+Math.sin(a)*56)+') rotate('+(i*30)+')"><ellipse cy="2" rx="11" ry="14" fill="rgba(0,0,0,.35)"/><ellipse class="rbean" rx="11" ry="15" fill="#9fb37a"/><ellipse cx="-3.5" cy="-6" rx="2.6" ry="4" fill="#fff" opacity=".3" transform="rotate(-20 -3.5 -6)"/><path d="M0 -11 Q-3 0 0 11" stroke="rgba(30,18,8,.4)" stroke-width="1.3" fill="none"/></g>'; }
      s += '</g><g id="steam"></g>';
      s += '<text x="160" y="306" text-anchor="middle" font-size="13" fill="#fff4e2" style="paint-order:stroke;stroke:rgba(40,20,8,.45);stroke-width:3px">长按烘焙 · <tspan id="roastPct">0%</tspan></text>';
    } else if(k==="pack"){
      const est = b.fedG*YIELD;
      s += woodTable;
      s += '<ellipse cx="170" cy="254" rx="90" ry="12" fill="rgba(20,10,4,.3)" filter="url(#'+P+'blur)"/>';
      s += '<g id="bag" transform="translate(170 160)"><path d="M-60 -80 L60 -80 L70 90 L-70 90Z" fill="url(#'+P+'bag)"/><path d="M-60 -80 L-40 -80 L-46 90 L-70 90Z" fill="#fff" opacity=".06"/><rect x="-62" y="-92" width="124" height="18" rx="4" fill="#3f2619"/><rect x="-62" y="-92" width="124" height="5" rx="2" fill="#fff" opacity=".12"/><rect x="-40" y="-30" width="80" height="70" rx="8" fill="#f4e6cf"/><rect x="-40" y="-30" width="80" height="70" rx="8" fill="none" stroke="#c9a878" stroke-width="1"/><text x="0" y="-4" text-anchor="middle" font-size="14" fill="#4a2f21" font-weight="700">咖啡猫</text><text x="0" y="18" text-anchor="middle" font-size="10" fill="#7a5638">批次 #'+String(b.no).padStart(3,"0")+'</text></g>';
      s += '<text x="170" y="296" text-anchor="middle" font-size="13" fill="#fff4e2" style="paint-order:stroke;stroke:rgba(40,20,8,.45);stroke-width:3px">预计入账熟豆约 '+fmt(est)+' g（估算）</text>';
    }
    s += '<rect width="340" height="320" fill="url(#'+P+'vig)" pointer-events="none"/>';
    s += catMini + '</svg>';
    if(k==="pack") s += '<div style="position:absolute;left:0;right:0;bottom:62px;display:flex;justify-content:center"><button class="btn sm" id="packBtn">装袋并记入账本</button></div>';
    return s;
  }

  // ---------- 账本 ----------
  vLedger(){
    const pct = Math.min(1, S.ledger/tgt());
    const inProc = S.batches.reduce((a,b)=>a+b.fedG,0) + (S.stage!=="idle"? S.fedAmount:0);
    const funnel = [
      ["投喂鲜果（累计）", S.fedG, "g"],
      ["清洗晾晒后（带壳豆）", S.fedG*0.25, "g"],
      ["脱壳后生豆", S.fedG*0.19, "g"],
      ["分拣后生豆", S.fedG*0.175, "g"],
      ["烘焙后熟豆（估算）", S.fedG*YIELD, "g"]
    ];
    const max = Math.max(1,S.fedG);
    const fun = funnel.map((f,i)=>'<div style="margin-bottom:8px"><div class="row" style="font-size:12px"><span>'+f[0]+'</span><b>'+fmt(f[1])+' '+f[2]+'</b></div><div style="height:12px;border-radius:6px;background:#f0e5d5;overflow:hidden;margin-top:4px"><div style="height:100%;width:'+Math.max(2,f[1]/max*100)+'%;background:linear-gradient(90deg,'+(i===4?"#c8372d,#e0795f":"#b98a5a,#d9b27c")+');border-radius:6px;transition:width .8s"></div></div></div>').join("");
    const logs = S.log.slice(-6).reverse().map(l=>'<div class="row" style="padding:8px 0;border-bottom:1px solid #f0e5d5;font-size:13px"><span>'+l.t+'</span><span class="muted">'+l.d+'</span></div>').join("") || '<div class="muted">还没有记录</div>';
    const orders = S.orders.map(o=>'<div class="row" style="padding:8px 0;border-bottom:1px solid #f0e5d5;font-size:13px;cursor:pointer" data-order="'+o.id+'"><span>订单 '+o.id+' · '+o.grams+' g · '+(o.gift?"礼赠":"自用")+'</span><span class="tag '+(o.status==="done"?"ok":"warn")+'">'+(o.status==="done"?"已收货":LOGI[o.step])+'</span></div>').join("");
    return '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><div class="title">真实比例账本</div><span class="tag warn">换算为估算</span></div><div class="scroll">'
    + '<div class="card"><div class="row"><div><div class="muted">真实份额 · 金果喂出</div><div class="serif" style="font-size:38px;font-weight:700;line-height:1.1">'+fmt(S.ledger)+'<span style="font-size:16px"> g</span></div><div class="muted">寄送门槛 '+tgt()+' g（演示值，待定）</div></div>'
    + '<div style="transform:scale(1.8);margin-right:16px">'+this.ring(pct)+'</div></div>'
    + '<div style="height:10px;border-radius:6px;background:#f0e5d5;margin-top:14px;overflow:hidden"><div style="height:100%;width:'+(pct*100)+'%;background:linear-gradient(90deg,#c98a4b,#c8372d);transition:width .8s"></div></div>'
    + '<div class="row" style="margin-top:8px"><span class="muted">'+(S.ledger>=tgt()?"已达到寄送门槛":"距离下一袋还差 "+fmt(tgt()-S.ledger)+" g")+'</span><span class="muted">工艺中 '+inProc+' g 鲜果</span></div>'
    + '<div style="display:flex;gap:8px;margin-top:14px"><button class="btn block '+(S.ledger>=tgt()?"":"light")+'" id="shipBtn" '+(S.ledger>=tgt()?"":"disabled")+'>'+(S.ledger>=tgt()?"申请寄送真咖啡":"继续累计")+'</button><button class="btn light" data-go="gift">作为礼物</button></div></div>'
    + '<div class="card fruitcard"><div class="row" style="align-items:flex-start"><div><h4 style="margin:0">买咖啡果，更快攒满</h4><div class="muted">100 颗金果 = 100 g 熟豆，¥329；付款当天喂满，不用等。只靠免费果攒不出真实咖啡。</div></div><button class="btn red sm" id="buyFruitL">买咖啡果</button></div><div class="muted" style="margin-top:8px">虚拟克数（普通果）：'+fmt(S.vledger||0)+' g，仅用于养成展示。'+(S.gold>0?' 金果余 '+Math.floor(S.gold)+' 颗。':'')+'</div></div>'
    + '<div class="card"><h4>换算过程</h4>'+fun+'<div class="muted">按调研估算：鲜果→生豆约 16–20%（普通咖啡数据替代），中烘失重约 15–17%，分拣再损失约 5–10%，综合每 100 g 鲜果约得 12–16 g 熟豆。演示取 14.5%。<b>需供应商实测校准。</b></div></div>'
    + ((S.buys||[]).length?'<div class="card"><div class="row"><div><h4 style="margin:0">我的订单</h4><div class="muted">共 '+S.buys.length+' 单，含买果、寄送、送礼</div></div><button class="btn light sm" data-go="orders">查看</button></div></div>':'')
    + '<div class="card"><h4>最近记录</h4>'+logs+'</div>'
    + '</div></div>';
  }

  // ---------- 寄送申请 ----------
  vShip(){
    const gift = this.shipGift;
    return '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><button class="iconbtn" data-go="ledger">'+IC.back+'</button><div class="title">'+(gift?"把咖啡送给 TA":"申请寄送")+'</div><span></span></div><div class="scroll">'
    + '<div class="card"><div class="row"><div><div style="font-weight:700;font-size:16px">猫屎咖啡 · 烘焙熟豆</div><div class="muted">'+tgt()+' g / 袋 · 中度烘焙（演示）</div></div><div style="font-size:40px">🎁</div></div>'
    + '<div class="muted" style="margin-top:8px">将使用真实份额 '+tgt()+' g，当前 '+fmt(S.ledger)+' g。若本期还没成团，会先进入待成团；到期未成团自动全额退款并通知你。第三方资料称烘焙熟豆比生豆更适合寄递入境，具体以海关和物流确认为准。</div></div>'
    + (window.SHOPX ? SHOPX.pkgCard(this, this.shipPersonal!==false, tgt(), true) : '')
    + '<div class="card"><h4>'+(gift?"收礼人信息":"收货地址")+'</h4>'
    + '<input class="inp" id="rName" placeholder="'+(gift?"TA 的称呼":"收件人姓名")+'" value="'+(gift?"林小姐":"陈先生")+'" style="'+INP+'"/>'
    + (gift?'<div class="row" style="margin-bottom:10px"><div><div style="font-weight:600;font-size:14px">让 TA 自己填地址</div><div class="muted">TA 打开礼物页时填写</div></div><button class="sw '+(this.shipTheir!==false?"on":"")+'" id="swTheirShip" aria-label="让 TA 自己填地址"><i></i></button></div>':'')
    + ((gift&&this.shipTheir!==false)?'':'<input class="inp" id="rPhone" placeholder="手机号" value="138****6688" style="'+INP+'"/><input class="inp" id="rAddr" placeholder="详细地址" value="'+(gift?"上海市徐汇区××路 88 号":"广东省广州市天河区××路 1 号")+'" style="'+INP+'"/>')
    + (gift?'<div class="tpls" style="margin-bottom:8px">'+SHOPX.TPLS.map((t,i)=>'<button data-stpl="'+i+'" class="'+(i===0?"on":"")+'">'+t.n+'</button>').join("")+'</div>':'')
    + (gift?'<textarea id="rMsg" placeholder="写一句留言" style="'+INP+'height:70px;padding-top:10px">'+SHOPX.TPLS[0].t+'</textarea>':'')
    + '<div class="muted">提交时会检查地址是否完整；发货前会再次核对。</div></div>'
    + '<div class="card"><h4>寄送前确认</h4><div class="muted">来源方式、批次信息将在溯源页如实展示；如遇库存不足，会告知预计时间，不会用其他咖啡替代。</div></div>'
    + '</div><div class="orderAction"><button class="btn block" id="submitShip">确认'+(gift?"送出":"寄送")+'</button></div></div>';
  }

  // ---------- 溯源 ----------
  vTrace(){
    const last = S.orders[S.orders.length-1];
    const batches = S.batchesDone || [];
    return '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><div class="title">溯源与物流</div><span></span></div><div class="scroll">'
    + '<div class="card"><div class="row"><div><h4 style="margin:0">扫包装上的溯源码</h4><div class="muted">收到包裹后，扫腰封上的码查看这一袋的批次</div></div><button class="btn light sm" id="traceScan">扫码（演示）</button></div></div>'
    + ((S.buys||[]).length ? (b=>'<div class="card" style="cursor:pointer" id="traceBuy" data-buyid="'+b.id+'"><div class="row"><h4 style="margin:0">最近预购 '+b.id+'</h4><span class="tag warn">'+SHOPX.stLabel(b)+'</span></div><div class="muted" style="margin-top:6px">'+b.grams+' g · 批次 '+b.batch+' · 点击查看订单与物流</div></div>')(S.buys[S.buys.length-1]) : '')
    + (last ? '<div class="card" style="cursor:pointer" data-order="'+last.id+'"><div class="row"><h4 style="margin:0">最近订单 '+last.id+'</h4><span class="tag '+(last.status==="done"?"ok":"warn")+'">'+(last.status==="done"?"已收货":LOGI[last.step])+'</span></div>'+this.logiLine(last)+'<div class="muted" style="margin-top:8px">点击查看物流详情</div></div>' : '<div class="card"><div class="muted">还没有寄送订单。达到门槛后申请寄送，这里会显示物流。</div></div>')
    + '<div class="card"><h4>批次档案 · KL-2026-ID-'+(last?last.id.slice(-3):"001")+'</h4>'
    + '<div style="display:grid;grid-template-columns:90px 1fr;row-gap:8px;font-size:13px">'
    + '<span class="muted">产地</span><span>印度尼西亚（具体岛屿以供应商为准）</span>'
    + '<span class="muted">来源方式</span><span>待供应商确认 <span class="tag warn">如实标注</span></span>'
    + '<span class="muted">真实动物</span><span>亚洲棕榈狸（麝香猫）</span>'
    + '<span class="muted">工艺记录</span><span>收集 / 清洗 / 晾晒 / 脱壳 / 分拣 / 烘焙（日期以实际批次为准）</span>'
    + '<span class="muted">检测认证</span><span>如有则展示</span>'
    + '<span class="muted">进口合规</span><span>以实际合规路径为准</span>'
    + '</div><div class="muted" style="margin-top:10px">来源以供应商提供的单证和批次档案为准，每一批都可查产地与批次，批批正宗、可溯源。</div></div>'
    + '<div class="card"><h4>我的工艺批次</h4>'+(S.log.filter(l=>l.k==="batch").map(l=>'<div class="row" style="padding:6px 0;font-size:13px"><span>'+l.t+'</span><span class="muted">'+l.d+'</span></div>').join("")||'<div class="muted">完成一批工艺后会显示在这里</div>')+'</div>'
    + '</div></div>';
  }
  logiLine(o){
    return '<div style="display:flex;align-items:center;margin-top:12px">'+LOGI.map((n,i)=>'<div style="flex:1;display:flex;flex-direction:column;align-items:center;position:relative"><div style="width:12px;height:12px;border-radius:50%;background:'+(i<=o.step?"#c8372d":"#e3d5c2")+';transition:background .4s;z-index:2"></div>'+(i<LOGI.length-1?'<div style="position:absolute;top:5px;left:50%;width:100%;height:2px;background:'+(i<o.step?"#c8372d":"#e3d5c2")+'"></div>':'')+'</div>').join("")+'</div>';
  }
  vOrder(){
    const o = S.orders.find(x=>x.id===this.orderId) || S.orders[S.orders.length-1];
    if(!o) return this.vTrace();
    const tl = LOGI.map((n,i)=>'<div style="display:flex;gap:12px;position:relative;padding-bottom:'+(i<LOGI.length-1?(this.mode==="phone"?10:18):0)+'px">'
      + (i<LOGI.length-1?'<div style="position:absolute;left:7px;top:16px;bottom:0;width:2px;background:'+(i<o.step?"#c8372d":"#e3d5c2")+'"></div>':'')
      + '<div style="width:16px;height:16px;border-radius:50%;flex:none;background:'+(i<=o.step?"#c8372d":"#e3d5c2")+';box-shadow:'+(i===o.step?"0 0 0 5px rgba(200,55,45,.15)":"none")+';transition:all .4s"></div>'
      + '<div style="flex:1"><div style="font-size:14px;'+(i<=o.step?"font-weight:600":"color:#9a8472")+'">'+n+'</div>'+(i<=o.step?'<div class="muted">'+(o.times[i]||"")+'</div>':'')+'</div></div>').join("");
    let action = "";
    if(o.status!=="done"){
      if(o.step < LOGI.length-2) action = '<button class="btn block" id="logiNext">演示：推进到下一物流节点</button>';
      else if(o.step === LOGI.length-2) action = '<button class="btn block" id="logiNext">演示：包裹已签收</button>';
      else action = '<button class="btn block" id="confirmRecv">确认收货</button>';
    } else {
      action = '<div class="card" style="text-align:center"><div style="font-size:34px">☕</div><div style="font-weight:700">已收货，谢谢你的陪伴</div><div class="muted" style="margin:6px 0 12px">可以继续养成，攒下一袋；也可以把它送给朋友。</div><div style="display:flex;gap:8px;justify-content:center"><button class="btn sm" data-go="home">继续养成</button><button class="btn light sm" id="reportBtn">实物有问题？申请补寄</button></div></div>';
    }
    return '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><button class="iconbtn" data-go="trace">'+IC.back+'</button><div class="title">订单 '+o.id+'</div><span class="tag '+(o.status==="done"?"ok":"warn")+'">'+(o.status==="done"?"已完成":LOGI[o.step])+'</span></div><div class="scroll">'
    + '<div class="card"><div class="row"><div><div style="font-weight:700">'+o.grams+' g 烘焙熟豆 · '+(o.gift?"礼赠":"自用")+'</div><div class="muted">收件：'+esc(o.name)+' · '+esc(o.addr)+'</div>'+(o.msg?'<div class="muted">留言：'+esc(o.msg)+'</div>':'')+'</div><div style="font-size:34px">📦</div></div></div>'
    + (o.gift?'<div class="card"><div class="row"><div><h4 style="margin:0">礼物页面</h4><div class="muted">TA 会收到一个拆礼物页面，带贺卡和专属包装</div></div><button class="btn light sm" id="previewUnbox">预览</button></div></div>':'')
    + '<div class="card"><h4>物流追踪</h4>'+tl+'<div class="muted" style="margin-top:10px">承运商与运单号以实际物流方案为准。物流节点为示意。</div></div>'
    + (action? '<div class="orderAction">'+action+'</div>' : '')
    + (o.reported?'<div class="card"><span class="tag warn">售后</span> <span style="font-size:13px">已提交补寄申请，客服核实后处理（规则待定）。</span></div>':'')
    + '</div></div>';
  }

  // ---------- 合养 / 礼赠 ----------
  vSocial(){
    const mem = [{n:"我",c:S.coat}].concat(S.coMembers);
    return '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><div class="title">合养与礼赠</div><span></span></div><div class="scroll">'
    + '<div class="card coop"><div class="row"><div><h4 style="margin:0">办公室合养</h4><div class="muted">最多 5 人一起养「'+esc(S.name)+'」，一起攒一袋，也能一起合买</div></div><span class="tag">'+mem.length+' / 5 人</span></div>'
    + '<div class="slots" style="margin:14px 0 4px">'+[0,1,2,3,4].map(i=>{ const m=mem[i]; return m?'<div><div class="slot miniCat" data-coat="'+m.c+'"></div><div class="muted">'+esc(m.n)+'</div></div>':'<div><div class="slot empty">'+(i===mem.length?'<button id="inviteBtn">+</button>':'')+'</div><div class="muted">&nbsp;</div></div>'; }).join("")+'</div>'
    + (mem.length<5?'<button class="btn block red" id="inviteBtn2" style="margin-top:12px">邀请同事 / 好友一起养</button>':'<div class="muted" style="margin-top:8px">已满 5 人</div>')
    + '<div class="muted" style="margin-top:10px">合养成员都可以喂食，产出计入共同账本。邀请不给现金、不分佣，产出不可交易或提现。</div>'
    + (S.coMembers.length?'<div style="margin-top:10px;display:flex;gap:8px"><button class="btn light sm" id="friendFeed">请合养伙伴帮我喂一次</button><button class="btn sm" id="coShop">和伙伴合买一袋</button></div>':'<div class="muted" style="margin-top:6px">邀请 1 位以上伙伴后，可以一起合买一袋真咖啡。</div>')+'</div>'
    + '<div class="card"><div class="row"><div><h4 style="margin:0">把咖啡送给别人</h4><div class="muted">送朋友、送同事：附贺卡，TA 会收到拆礼物页面</div></div></div>'
    + '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn sm" id="giftShop">去咖啡铺买来送</button><button class="btn light sm '+(S.ledger>=tgt()?"":"off")+'" id="giftBtn" '+(S.ledger>=tgt()?"":"disabled")+'>用账本兑换送出</button></div></div>'
    + (S.gifts.length?'<div class="card"><h4>送出的礼物</h4>'+S.gifts.map(g=>'<div class="row" style="padding:6px 0;font-size:13px"><span>送给 '+esc(g.to)+'</span><span class="muted">'+g.d+'</span></div>').join("")+'</div>':'')
    + '<div class="card"><h4>照顾记录</h4>'+(S.log.slice(-5).reverse().map(l=>'<div class="row" style="padding:6px 0;font-size:13px"><span>'+l.t+'</span><span class="muted">'+l.d+'</span></div>').join("")||'<div class="muted">暂无</div>')+'</div>'
    + '</div></div>';
  }
  vGift(){ this.shipGift = true; const h = this.vShip(); this.shipGift=false; return h; }

  // ---------- 外观与猫窝：见 gallery.js（全屏画廊） ----------
}
const INP = "width:100%;height:46px;border-radius:14px;border:1px solid #e3d3bf;background:#fffdf9;padding:0 14px;font-size:14px;color:#3b2a20;outline:none;margin-bottom:10px;font-family:inherit;";
