
// ---------- 状态 ----------
const KEY = "coffeecat_proto_v1";
const TH = 50;            // 寄送门槛：演示值 50g 熟豆（方案中门槛待定）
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
    cherries:12, fedG:0, stage:"idle", fedAmount:0, batchNo:1,
    batches:[], ledger:40, orders:[], coMembers:[], gifts:[], feeds:0, night:false, log:[]};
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
  back:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  gear:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/></svg>'
};
const NAVS = [["home","猫窝",IC.home],["process","工艺",IC.proc],["ledger","账本",IC.book],["trace","溯源",IC.trace],["social","合养",IC.social]];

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
    const show = S.onboarded && !["splash","pick","name"].includes(this.view);
    this.navEl.style.display = show ? "flex" : "none";
    const cur = this.view;
    this.navEl.innerHTML = NAVS.map(n=>'<button class="navi '+(cur===n[0] || (n[0]==="trace"&&cur==="order") || (n[0]==="ledger"&&cur==="ship") ?"on":"")+'" data-v="'+n[0]+'">'+n[2]+'<span>'+n[1]+'</span></button>').join("");
    this.navEl.querySelectorAll(".navi").forEach(b=>b.onclick=()=>this.go(b.dataset.v));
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
    this.views.innerHTML = '<div class="view active">'+html+'</div>';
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
    const pct = S.ledger/TH;
    let extra = "";
    if(S.stage==="digesting"){
      extra = '<div id="digBar" style="position:absolute;left:50%;top:'+(this.mode==="phone"?150:60)+'px;transform:translateX(-50%);z-index:12;background:rgba(255,253,248,.85);backdrop-filter:blur(8px);padding:10px 16px;border-radius:18px;box-shadow:0 6px 18px rgba(60,35,15,.12);width:220px"><div class="row" style="font-size:12px"><span>消化发酵中</span><span id="digPct">0%</span></div><div style="height:6px;background:#eadfce;border-radius:4px;margin-top:6px;overflow:hidden"><div id="digFill" style="height:100%;width:0;background:linear-gradient(90deg,#c98a4b,#c8372d);transition:width .3s"></div></div><div class="muted" style="margin-top:4px">演示加速 · 真实约 1–1.5 天</div></div>';
    }
    if(S.stage==="ready"){
      extra = '<div id="poop" style="position:absolute;right:14%;bottom:27%;z-index:11;cursor:pointer;animation:popin .6s cubic-bezier(.2,1.2,.3,1)"><svg width="78" height="66" viewBox="0 0 78 66"><ellipse cx="39" cy="58" rx="30" ry="6" fill="rgba(60,35,15,.15)"/><path d="M14 50 Q10 36 24 34 Q22 22 36 22 Q44 12 54 22 Q68 24 64 36 Q72 44 62 52 Q40 60 14 50Z" fill="#7a5236"/><ellipse cx="30" cy="38" rx="5" ry="7" fill="#d8c39a" transform="rotate(-20 30 38)"/><ellipse cx="44" cy="42" rx="5" ry="7" fill="#e2cfa6" transform="rotate(15 44 42)"/><ellipse cx="52" cy="32" rx="4" ry="6" fill="#d8c39a" transform="rotate(30 52 32)"/></svg><div style="text-align:center;font-size:11px;background:#fffdf8;border-radius:10px;padding:2px 6px;margin-top:-4px;box-shadow:0 3px 8px rgba(60,35,15,.12)">点我收集</div></div>';
    }
    const canFeed = S.stage==="idle" || S.stage==="digesting";
    return '<div class="scene">'+nestSVG(S.nest, S.night)+'</div><div class="content">'+this.statusbar(S.night||S.nest==="moon")
    + '<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><div style="display:flex;align-items:center;gap:10px;background:rgba(255,252,246,.75);backdrop-filter:blur(8px);padding:6px 14px 6px 8px;border-radius:999px;box-shadow:0 4px 14px rgba(60,35,15,.10)"><div style="width:30px;height:30px;border-radius:50%;background:#f1e3d0;display:flex;align-items:center;justify-content:center;font-size:15px">☕</div><div><div style="font-weight:700;font-size:15px">'+esc(S.name)+'</div><div class="muted" style="font-size:11px">'+this.stateText()+'</div></div></div>'
    + '<div style="display:flex;gap:8px;align-items:center"><button class="iconbtn" id="nightBtn" title="日夜切换">'+(S.night?"🌙":"☀️")+'</button><button class="iconbtn" id="styleBtn">'+IC.gear+'</button><div style="background:rgba(255,252,246,.75);border-radius:50%;backdrop-filter:blur(8px)" id="ringBtn" title="账本进度">'+this.ring(pct)+'</div></div></div>'
    + extra
    + '<div class="bubble" style="left:56%;top:'+(this.mode==="phone"?34:22)+'%"></div>'
    + '<div id="homeCat" style="position:absolute;left:50%;bottom:24%;transform:translateX(-50%);width:'+(this.mode==="phone"?230:250)+'px;height:'+(this.mode==="phone"?265:290)+'px;z-index:8"></div>'
    + (S.onboarded && S.feeds===0 ? '<div class="hint" style="left:50%;bottom:24%;transform:translateX(-50%)"><span style="font-size:26px">👆</span><span>把咖啡果拖给它，或点一下</span></div>' : '')
    + '<div class="tray" style="'+(this.mode==="desktop"?"bottom:26px":"")+'">'
    + '<div style="position:relative"><div class="cherry '+(canFeed&&S.cherries>0?"":"gone")+'" id="cherry">'+cherrySVG(58)+'<span class="feedcount">'+S.cherries+'</span></div></div>'
    + (S.batches.length? '<button class="btn light sm" data-go="process" style="align-self:center">去处理工艺 · '+S.batches.length+'</button>':'')
    + (S.ledger>=TH && !S.orders.some(o=>o.status!=="done") ? '<button class="btn red sm" data-go="ship" style="align-self:center">可寄送真咖啡</button>':'')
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
    for(let i=0;i<n;i++){ const x=40+(i%6)*48+(Math.random()*8-4), y=110+Math.floor(i/6)*46+(Math.random()*6-3);
      o+='<g class="bean" data-i="'+i+'" transform="translate('+x+' '+y+') rotate('+(Math.random()*60-30)+')"><ellipse rx="13" ry="18" fill="'+color+'"/><path d="M0 -14 Q-4 0 0 14" stroke="rgba(60,35,15,.35)" stroke-width="1.6" fill="none"/>'+(opt.defect&&i%5===3?'<circle cx="4" cy="-4" r="3" fill="#3a2418"/>':'')+'</g>'; }
    return o;
  }
  procScene(b){
    const k = STEPS[b.step].k; const W=340;
    let s = '<svg viewBox="0 0 340 320" style="width:100%;height:100%">';
    const catMini = '<foreignObject pointer-events="none" x="240" y="6" width="100" height="116"><div xmlns="http://www.w3.org/1999/xhtml" id="procCat" style="width:100px;height:116px;pointer-events:none"></div></foreignObject>';
    if(k==="collect"){
      s += '<rect width="340" height="320" fill="#cdbf9f"/><ellipse cx="170" cy="190" rx="120" ry="40" fill="#b9a987"/>';
      s += '<g id="collectPile" style="cursor:pointer"><path d="M110 200 Q104 170 130 168 Q132 146 156 150 Q170 132 188 150 Q214 150 210 172 Q228 186 210 202 Q160 216 110 200Z" fill="#7a5236"/><ellipse cx="150" cy="176" rx="7" ry="10" fill="#d8c39a" transform="rotate(-20 150 176)"/><ellipse cx="178" cy="182" rx="7" ry="10" fill="#e2cfa6" transform="rotate(15 178 182)"/><ellipse cx="192" cy="166" rx="6" ry="8" fill="#d8c39a"/></g>';
      s += '<text x="170" y="270" text-anchor="middle" font-size="13" fill="#6b5646">点击收集这一批</text>';
    } else if(k==="wash"){
      s += '<rect width="340" height="320" fill="#d7e6ea"/><ellipse cx="170" cy="200" rx="140" ry="80" fill="#9cc6d4"/><ellipse cx="170" cy="196" rx="130" ry="70" fill="#b5d8e2"/>';
      s += '<g id="washBeans">'+this.beans(12, "#a98a62")+'</g><g id="dirt" opacity=".8"><circle cx="80" cy="150" r="6" fill="#6b4a30"/><circle cx="240" cy="220" r="7" fill="#6b4a30"/><circle cx="200" cy="130" r="5" fill="#6b4a30"/><circle cx="120" cy="240" r="5" fill="#6b4a30"/></g>';
      s += '<g id="waterFx"></g><text x="170" y="300" text-anchor="middle" font-size="13" fill="#3d5a66">左右滑动冲洗 <tspan id="washPct">0%</tspan></text>';
    } else if(k==="dry"){
      s += '<rect width="340" height="320" fill="#f3e3bf"/><circle cx="60" cy="56" r="26" fill="#f6c453"/>';
      s += '<rect x="30" y="110" width="280" height="150" rx="10" fill="#d8b57c"/><g stroke="#b8905a" stroke-width="1.2">';
      for(let y=120;y<260;y+=14) s+='<path d="M30 '+y+' H310"/>';
      s+='</g><g id="dryBeans">'+this.beans(12, "#c9a36a")+'</g><text x="170" y="296" text-anchor="middle" font-size="13" fill="#6b5646">点击翻动 · 晾晒进度 <tspan id="dryPct">0%</tspan></text>';
    } else if(k==="hull"){
      s += '<rect width="340" height="320" fill="#efe1cc"/><g id="hullBeans">'+this.beans(12, "#d9c08e")+'</g><text x="170" y="296" text-anchor="middle" font-size="13" fill="#6b5646">点击豆子搓去外壳 <tspan id="hullPct">0/12</tspan></text>';
    } else if(k==="sort"){
      s += '<rect width="340" height="320" fill="#efe1cc"/><rect x="236" y="80" width="90" height="180" rx="14" fill="#e2cdb0" stroke="#c9ad8a" stroke-dasharray="6 5"/><text x="281" y="104" text-anchor="middle" font-size="12" fill="#8c7563">瑕疵豆</text>';
      s += '<g id="sortBeans">'+this.beans(10, "#9fb37a", {defect:true})+'</g><text x="130" y="300" text-anchor="middle" font-size="12" fill="#6b5646">把带深色斑点的瑕疵豆拖到右边</text>';
    } else if(k==="roast"){
      s += '<rect width="340" height="320" fill="#efe1cc"/><circle cx="160" cy="180" r="100" fill="#4a3a30"/><circle cx="160" cy="180" r="86" fill="#2f2520"/>';
      s += '<g id="roastBeans">';
      for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; s+='<g transform="translate('+(160+Math.cos(a)*56)+' '+(180+Math.sin(a)*56)+') rotate('+(i*30)+')"><ellipse class="rbean" rx="11" ry="15" fill="#9fb37a"/></g>'; }
      s += '</g><g id="steam"></g>';
      s += '<text x="160" y="306" text-anchor="middle" font-size="13" fill="#6b5646">长按烘焙 · <tspan id="roastPct">0%</tspan></text>';
    } else if(k==="pack"){
      const est = b.fedG*YIELD;
      s += '<rect width="340" height="320" fill="#efe1cc"/><g id="bag" transform="translate(170 160)"><path d="M-60 -80 L60 -80 L70 90 L-70 90Z" fill="#5a3826"/><rect x="-62" y="-92" width="124" height="18" rx="4" fill="#3f2619"/><rect x="-40" y="-30" width="80" height="70" rx="8" fill="#f4e6cf"/><text x="0" y="-4" text-anchor="middle" font-size="14" fill="#4a2f21" font-weight="700">咖啡猫</text><text x="0" y="18" text-anchor="middle" font-size="10" fill="#7a5638">批次 #'+String(b.no).padStart(3,"0")+'</text></g>';
      s += '<text x="170" y="296" text-anchor="middle" font-size="13" fill="#6b5646">预计入账熟豆约 '+fmt(est)+' g（估算）</text>';
    }
    s += catMini + '</svg>';
    if(k==="pack") s += '<div style="position:absolute;left:0;right:0;bottom:46px;display:flex;justify-content:center"><button class="btn sm" id="packBtn">装袋并记入账本</button></div>';
    return s;
  }

  // ---------- 账本 ----------
  vLedger(){
    const pct = Math.min(1, S.ledger/TH);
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
    + '<div class="card"><div class="row"><div><div class="muted">累计可兑换熟豆</div><div class="serif" style="font-size:38px;font-weight:700;line-height:1.1">'+fmt(S.ledger)+'<span style="font-size:16px"> g</span></div><div class="muted">寄送门槛 '+TH+' g（演示值，待定）</div></div>'
    + '<div style="transform:scale(1.8);margin-right:16px">'+this.ring(pct)+'</div></div>'
    + '<div style="height:10px;border-radius:6px;background:#f0e5d5;margin-top:14px;overflow:hidden"><div style="height:100%;width:'+(pct*100)+'%;background:linear-gradient(90deg,#c98a4b,#c8372d);transition:width .8s"></div></div>'
    + '<div class="row" style="margin-top:8px"><span class="muted">'+(S.ledger>=TH?"已达到寄送门槛":"距离下一袋还差 "+fmt(TH-S.ledger)+" g")+'</span><span class="muted">工艺中 '+inProc+' g 鲜果</span></div>'
    + '<div style="display:flex;gap:8px;margin-top:14px"><button class="btn block '+(S.ledger>=TH?"":"light")+'" id="shipBtn" '+(S.ledger>=TH?"":"disabled")+'>'+(S.ledger>=TH?"申请寄送真咖啡":"继续累计")+'</button><button class="btn light" data-go="gift">作为礼物</button></div></div>'
    + '<div class="card"><h4>换算过程</h4>'+fun+'<div class="muted">按调研估算：鲜果→生豆约 16–20%（普通咖啡数据替代），中烘失重约 15–17%，分拣再损失约 5–10%，综合每 100 g 鲜果约得 12–16 g 熟豆。演示取 14.5%。<b>需供应商实测校准。</b></div></div>'
    + (orders?'<div class="card"><h4>寄送记录</h4>'+orders+'</div>':'')
    + '<div class="card"><h4>最近记录</h4>'+logs+'</div>'
    + '</div></div>';
  }

  // ---------- 寄送申请 ----------
  vShip(){
    const gift = this.shipGift;
    return '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><button class="iconbtn" data-go="ledger">'+IC.back+'</button><div class="title">'+(gift?"把咖啡送给 TA":"申请寄送")+'</div><span></span></div><div class="scroll">'
    + '<div class="card"><div class="row"><div><div style="font-weight:700;font-size:16px">猫屎咖啡 · 烘焙熟豆</div><div class="muted">'+TH+' g / 袋 · 中度烘焙（演示）</div></div><div style="font-size:40px">🎁</div></div>'
    + '<div class="muted" style="margin-top:8px">将从可用熟豆中扣除 '+TH+' g，当前 '+fmt(S.ledger)+' g。第三方资料称烘焙熟豆比生豆更适合寄递入境，具体以海关和物流确认为准。</div></div>'
    + '<div class="card"><h4>'+(gift?"收礼人信息":"收货地址")+'</h4>'
    + '<input class="inp" id="rName" placeholder="收件人姓名" value="'+(gift?"林小姐":"陈先生")+'" style="'+INP+'"/>'
    + '<input class="inp" id="rPhone" placeholder="手机号" value="138****6688" style="'+INP+'"/>'
    + '<input class="inp" id="rAddr" placeholder="详细地址" value="'+(gift?"上海市徐汇区××路 88 号":"广东省广州市天河区××路 1 号")+'" style="'+INP+'"/>'
    + (gift?'<textarea id="rMsg" placeholder="写一句留言" style="'+INP+'height:70px;padding-top:10px">愿你每天都有一只小猫陪着 ☕</textarea>':'')
    + '<div class="muted">提交时会检查地址是否完整；发货前会再次核对。</div></div>'
    + '<div class="card"><h4>寄送前确认</h4><div class="muted">来源方式、批次信息将在溯源页如实展示；如遇库存不足，会告知预计时间，不会用其他咖啡替代。</div></div>'
    + '<button class="btn block" id="submitShip">确认'+(gift?"送出":"寄送")+'</button></div></div>';
  }

  // ---------- 溯源 ----------
  vTrace(){
    const last = S.orders[S.orders.length-1];
    const batches = S.batchesDone || [];
    return '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><div class="title">溯源与物流</div><span></span></div><div class="scroll">'
    + (last ? '<div class="card" style="cursor:pointer" data-order="'+last.id+'"><div class="row"><h4 style="margin:0">最近订单 '+last.id+'</h4><span class="tag '+(last.status==="done"?"ok":"warn")+'">'+(last.status==="done"?"已收货":LOGI[last.step])+'</span></div>'+this.logiLine(last)+'<div class="muted" style="margin-top:8px">点击查看物流详情</div></div>' : '<div class="card"><div class="muted">还没有寄送订单。达到门槛后申请寄送，这里会显示物流。</div></div>')
    + '<div class="card"><h4>批次档案 · KL-2026-ID-'+(last?last.id.slice(-3):"001")+'</h4>'
    + '<div style="display:grid;grid-template-columns:90px 1fr;row-gap:8px;font-size:13px">'
    + '<span class="muted">产地</span><span>印度尼西亚（具体岛屿以供应商为准）</span>'
    + '<span class="muted">来源方式</span><span>待供应商确认 <span class="tag warn">如实标注</span></span>'
    + '<span class="muted">真实动物</span><span>亚洲棕榈狸（麝香猫）</span>'
    + '<span class="muted">工艺记录</span><span>收集 / 清洗 / 晾晒 / 脱壳 / 分拣 / 烘焙（日期以实际批次为准）</span>'
    + '<span class="muted">检测认证</span><span>如有则展示</span>'
    + '<span class="muted">进口合规</span><span>以实际合规路径为准</span>'
    + '</div><div class="muted" style="margin-top:10px">调研提示：笼养与野生无法用化学检测区分，只能靠供应链文件核实，因此来源方式需要供应商提供可核验依据。</div></div>'
    + '<div class="card"><h4>我的工艺批次</h4>'+(S.log.filter(l=>l.k==="batch").map(l=>'<div class="row" style="padding:6px 0;font-size:13px"><span>'+l.t+'</span><span class="muted">'+l.d+'</span></div>').join("")||'<div class="muted">完成一批工艺后会显示在这里</div>')+'</div>'
    + '</div></div>';
  }
  logiLine(o){
    return '<div style="display:flex;align-items:center;margin-top:12px">'+LOGI.map((n,i)=>'<div style="flex:1;display:flex;flex-direction:column;align-items:center;position:relative"><div style="width:12px;height:12px;border-radius:50%;background:'+(i<=o.step?"#c8372d":"#e3d5c2")+';transition:background .4s;z-index:2"></div>'+(i<LOGI.length-1?'<div style="position:absolute;top:5px;left:50%;width:100%;height:2px;background:'+(i<o.step?"#c8372d":"#e3d5c2")+'"></div>':'')+'</div>').join("")+'</div>';
  }
  vOrder(){
    const o = S.orders.find(x=>x.id===this.orderId) || S.orders[S.orders.length-1];
    if(!o) return this.vTrace();
    const tl = LOGI.map((n,i)=>'<div style="display:flex;gap:12px;position:relative;padding-bottom:'+(i<LOGI.length-1?18:0)+'px">'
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
    + '<div class="card"><h4>物流追踪</h4>'+tl+'<div class="muted" style="margin-top:10px">承运商与运单号以实际物流方案为准。物流节点为示意。</div></div>'
    + action
    + (o.reported?'<div class="card"><span class="tag warn">售后</span> <span style="font-size:13px">已提交补寄申请，客服核实后处理（规则待定）。</span></div>':'')
    + '</div></div>';
  }

  // ---------- 合养 / 礼赠 ----------
  vSocial(){
    const mem = [{n:"我",c:S.coat}].concat(S.coMembers);
    return '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><div class="title">合养与礼赠</div><span></span></div><div class="scroll">'
    + '<div class="card"><div class="row"><h4 style="margin:0">一起照顾 '+esc(S.name)+'</h4><span class="tag">'+mem.length+' 位</span></div>'
    + '<div style="display:flex;gap:12px;margin:14px 0;align-items:center">'+mem.map(m=>'<div style="text-align:center"><div style="width:58px;height:66px;border-radius:18px;background:#f4e9da;overflow:hidden" class="miniCat" data-coat="'+m.c+'"></div><div class="muted">'+esc(m.n)+'</div></div>').join("")
    + (S.coMembers.length<2?'<button id="inviteBtn" style="width:58px;height:66px;border-radius:18px;border:1.5px dashed #c9ad8a;color:#8c7563;font-size:24px">+</button>':'')+'</div>'
    + '<div class="muted">合养成员都可以喂食，产出计入共同账本。邀请不给现金、不分佣，产出不可交易或提现。</div>'
    + (S.coMembers.length?'<div style="margin-top:10px"><button class="btn light sm" id="friendFeed">请合养伙伴帮我喂一次</button></div>':'')+'</div>'
    + '<div class="card"><div class="row"><div><h4 style="margin:0">把咖啡送给别人</h4><div class="muted">达到门槛后，可以寄给朋友并附上留言卡片</div></div><button class="btn sm '+(S.ledger>=TH?"":"light")+'" id="giftBtn" '+(S.ledger>=TH?"":"disabled")+'>去送礼</button></div></div>'
    + (S.gifts.length?'<div class="card"><h4>送出的礼物</h4>'+S.gifts.map(g=>'<div class="row" style="padding:6px 0;font-size:13px"><span>送给 '+esc(g.to)+'</span><span class="muted">'+g.d+'</span></div>').join("")+'</div>':'')
    + '<div class="card"><h4>照顾记录</h4>'+(S.log.slice(-5).reverse().map(l=>'<div class="row" style="padding:6px 0;font-size:13px"><span>'+l.t+'</span><span class="muted">'+l.d+'</span></div>').join("")||'<div class="muted">暂无</div>')+'</div>'
    + '</div></div>';
  }
  vGift(){ this.shipGift = true; const h = this.vShip(); this.shipGift=false; return h; }

  // ---------- 外观与猫窝 ----------
  vStyle(){
    const coats = Object.keys(COATS).map(k=>'<button class="coatPick" data-c="'+k+'" style="flex:1;padding:8px 4px;border-radius:14px;background:'+(S.coat===k?"#fff":"#f4ebde")+';border:2px solid '+(S.coat===k?"#4a2f21":"transparent")+'"><div style="width:100%;height:70px" class="miniCat" data-coat="'+k+'"></div><div style="font-size:11px">'+COATS[k].name+'</div></button>').join("");
    const accs = Object.keys(ACCS).map(k=>'<button class="chip accPick" data-a="'+k+'" style="background:'+(S.acc===k?"#4a2f21":"#f1e3d0")+';color:'+(S.acc===k?"#fff":"#6b5646")+';border:0">'+ACCS[k]+'</button>').join("");
    const nests = Object.keys(NESTS).map(k=>'<button class="nestPick" data-n="'+k+'" style="width:48%;margin-bottom:10px;border-radius:16px;overflow:hidden;border:2px solid '+(S.nest===k?"#4a2f21":"transparent")+';background:#fff;text-align:left"><div style="height:90px;overflow:hidden;position:relative"><div style="position:absolute;inset:0;transform:scale(1.1)">'+nestSVG(k,false)+'</div></div><div style="padding:6px 10px"><div style="font-size:13px;font-weight:600">'+NESTS[k].name+'</div><div class="muted" style="font-size:11px">'+NESTS[k].desc+'</div></div></button>').join("");
    return '<div class="page content">'+this.statusbar(false)+'<div class="topbar" style="'+(this.mode==="desktop"?"padding-top:18px":"")+'"><button class="iconbtn" data-go="home">'+IC.back+'</button><div class="title">外观与猫窝</div><span></span></div><div class="scroll">'
    + '<div class="card"><h4>花色</h4><div style="display:flex;gap:8px">'+coats+'</div></div>'
    + '<div class="card"><h4>配饰</h4><div class="chips">'+accs+'</div></div>'
    + '<div class="card"><h4>猫窝</h4><div style="display:flex;flex-wrap:wrap;justify-content:space-between">'+nests+'</div></div>'
    + '<div class="card"><h4>关于这只猫</h4><div class="muted">咖啡猫的原型是亚洲棕榈狸（麝香猫/椰子猫），不是家猫。它额头有白色面罩，眼下有白斑，身体有斑纹，尾巴长、后半段深色、没有环纹；夜间活动，喜欢在树上，以水果为主，会挑成熟的咖啡果。</div></div>'
    + '</div></div>';
  }
}
const INP = "width:100%;height:46px;border-radius:14px;border:1px solid #e3d3bf;background:#fffdf9;padding:0 14px;font-size:14px;color:#3b2a20;outline:none;margin-bottom:10px;font-family:inherit;";
