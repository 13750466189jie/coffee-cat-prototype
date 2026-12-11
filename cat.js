
// ---------- 猫：Kopi（四肢着地 · 奶咖 · 绿眼）序列帧 + 表情姿势图 + 弹簧动画 ----------
// 形象统一：所有出现猫的地方都用 assets/kopi/ 下的同一套图（姿势图 340×400，转身帧 520×400，同高同基线）。
// 转身 sprite（24 角度）按需懒加载，不进首屏。
const COATS = {
  cream:{name:"奶咖", hi:"#f1dfc6", body:"#e2c9a8", body2:"#c6a883", eye:"#8cc077"},
  classic:{name:"经典灰棕", hi:"#cfc3b4", body:"#a99c8e", body2:"#8a7d70", eye:"#f0b54a"},
  charcoal:{name:"墨灰", hi:"#9a9798", body:"#757273", body2:"#565355", eye:"#e6c168"},
  cinnamon:{name:"肉桂", hi:"#d9a67d", body:"#c08a62", body2:"#9c6844", eye:"#74b0c6"}
};
const ACCS = {none:"无", scarf:"小围巾", pendant:"咖啡豆吊坠", batik:"巴迪克围兜", hat:"草帽"};
let CATSEQ = 0;
const KOPI = {
  base:"assets/kopi/", PW:340, FW:520, FH:400, COLS:6, N:24, STEP:15,
  POSES:["stand","happy","blink","eat","sleep","yawn","grumpy","alert"],
  cache:{}, turn:{},
  url(coat,pose){ return this.base+"pose_"+(COATS[coat]?coat:"cream")+"_"+pose+".webp"; },
  preload(coat){ coat = COATS[coat]?coat:"cream"; if(this.cache[coat]) return; this.cache[coat]=1;
    const go=()=>this.POSES.forEach(p=>{ const i=new Image(); i.src=this.url(coat,p); });
    if(document.readyState==="complete") setTimeout(go,300); else window.addEventListener("load",()=>setTimeout(go,300)); },
  // 转身 sprite：只在第一次需要转身时才下载（首屏不加载）
  loadTurn(coat){ coat = COATS[coat]?coat:"cream";
    if(this.turn[coat] && !this.turn[coat].failed) return this.turn[coat].p;
    const rec = this.turn[coat] = {}; rec.p = new Promise((res,rej)=>{ const im=new Image(); im.decoding="async";
      im.onload=()=>{ rec.img=im; res(im); }; im.onerror=()=>{ rec.failed=true; rej(new Error("turn sprite load failed")); };
      im.src=this.base+"turn_"+coat+".webp"+(window.__KOPI_FAIL?"?fail="+Date.now()+"/x":""); });
    return rec.p; },
  drawAngle(ctx, img, a, W, H){
    a=((a%360)+360)%360; const f=a/this.STEP, i0=Math.floor(f)%this.N, i1=(i0+1)%this.N, t=f-Math.floor(f);
    ctx.clearRect(0,0,W,H);
    let w=Math.max(0,Math.min(1,(t-.42)/.16)); w=w*w*(3-2*w);
    const sx=i=>(i%this.COLS)*this.FW, sy=i=>Math.floor(i/this.COLS)*this.FH;
    ctx.globalAlpha=1; ctx.drawImage(img,sx(i0),sy(i0),this.FW,this.FH,0,0,W,H);
    if(w>0){ ctx.globalAlpha=w; ctx.drawImage(img,sx(i1),sy(i1),this.FW,this.FH,0,0,W,H); }
    ctx.globalAlpha=1;
  },
  reduced(){ return (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || document.documentElement.classList.contains("reduce-motion"); }
};
// 配饰：画在姿势图坐标系（340×400，站姿），正面 ±20° 内显示
function accSVG(acc){
  if(acc==="scarf") return '<path d="M116 186 Q170 212 224 186 L229 205 Q170 236 111 205Z" fill="#c8463a"/><path d="M196 204 L212 246 L196 248 L186 210Z" fill="#a8332a"/><path d="M120 190 Q170 214 220 190" stroke="#e98a7c" stroke-width="2" fill="none" opacity=".7"/>';
  if(acc==="pendant") return '<path d="M124 190 Q170 216 216 190" stroke="#5a3826" stroke-width="3" fill="none"/><ellipse cx="170" cy="222" rx="10" ry="13" fill="#5a3420"/><path d="M170 211 Q166 222 170 234" stroke="#c99a68" stroke-width="2" fill="none"/>';
  if(acc==="batik") return '<path d="M120 188 Q170 214 220 188 L210 254 Q170 270 130 254Z" fill="#6b3d22"/><g fill="#f0d7a0" opacity=".85"><circle cx="150" cy="222" r="3"/><circle cx="170" cy="232" r="3"/><circle cx="190" cy="222" r="3"/><circle cx="160" cy="246" r="2.4"/><circle cx="180" cy="246" r="2.4"/></g><path d="M122 192 Q170 216 218 192" stroke="#e8c98e" stroke-width="3" fill="none"/>';
  if(acc==="hat") return '<ellipse cx="170" cy="78" rx="84" ry="15" fill="#d9b46a"/><path d="M122 78 Q124 30 170 28 Q216 30 218 78Z" fill="#e3c27a"/><path d="M122 68 Q170 82 218 68 L219 77 Q170 92 121 77Z" fill="#7a4a26"/><g stroke="#b8924f" stroke-width="1" opacity=".55" fill="none"><path d="M136 70 Q140 46 156 36"/><path d="M204 70 Q200 46 184 36"/></g>';
  return "";
}
// 静态缩略图（侧栏、小组件、缩略图、晒单头像等）：与动态猫同一张图
function catSVG(o){
  o = Object.assign({coat:"cream", acc:"none", pose:"stand"}, o||{});
  return '<div class="kthumb"><img src="'+KOPI.url(o.coat,o.pose)+'" alt="'+esc2(COATS[o.coat]?COATS[o.coat].name:"Kopi")+'" draggable="false"/>'
    + (o.acc && o.acc!=="none" ? '<svg viewBox="0 0 340 400">'+accSVG(o.acc)+'</svg>' : '') + '</div>';
}
function esc2(s){ return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

function cherrySVG(w){
  w = w||58;
  const id = "ch"+(CATSEQ++);
  return '<svg viewBox="0 0 60 60" width="'+w+'" height="'+w+'"><defs>'
   + '<radialGradient id="'+id+'a" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#f0685a"/><stop offset=".45" stop-color="#d3372c"/><stop offset="1" stop-color="#8e1f1a"/></radialGradient>'
   + '<radialGradient id="'+id+'b" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#e4564a"/><stop offset=".5" stop-color="#bf2c25"/><stop offset="1" stop-color="#7c1a16"/></radialGradient>'
   + '<linearGradient id="'+id+'l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fbf5a"/><stop offset="1" stop-color="#4f7a33"/></linearGradient></defs>'
   + '<ellipse cx="31" cy="55" rx="20" ry="3.5" fill="rgba(60,20,10,.18)"/>'
   + '<path d="M30 16 Q34 6 44 4" stroke="#5b7a3a" stroke-width="3" fill="none" stroke-linecap="round"/>'
   + '<path d="M40 8 Q50 2 54 10 Q46 14 40 8Z" fill="url(#'+id+'l)"/>'
   + '<circle cx="24" cy="34" r="15" fill="url(#'+id+'a)"/><circle cx="40" cy="38" r="13" fill="url(#'+id+'b)"/>'
   + '<ellipse cx="19" cy="28" rx="4.5" ry="3" fill="#fff" opacity=".55" transform="rotate(-30 19 28)"/><ellipse cx="36" cy="32" rx="3.2" ry="2.2" fill="#fff" opacity=".45" transform="rotate(-30 36 32)"/>'
   + '<path d="M14 42 Q24 50 36 45" stroke="#ffb0a0" stroke-width="1.5" fill="none" opacity=".35"/></svg>';
}

const lerp=(a,b,t)=>a+(b-a)*t;
function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }
document.addEventListener("pointerdown", ()=>{ Cat.act = performance.now(); }, true);

// 热区（姿势图坐标，站姿）：耳朵 / 头顶 / 下巴 / 肚子 / 身体 / 尾巴（侧后方）
function zoneOf(x, y){   // x,y：姿势图坐标 0..340 / 0..400
  if(y < 58 || y > 392 || x < 70 || x > 270) return null;
  if(y < 100 && (x < 128 || x > 212)) return "ear";
  if(y < 128) return "head";
  if(y < 196) return (y > 160 && x > 120 && x < 220) ? "chin" : "head";
  if(y < 320 && x > 125 && x < 215) return "belly";
  return "body";
}

class Cat {
  constructor(el, opts){
    this.el = el; this.opts = Object.assign({coat:"cream", acc:"none"}, opts||{});
    if(!COATS[this.opts.coat]) this.opts.coat = "cream";
    KOPI.preload(this.opts.coat);
    el.classList.add("kcat-host");
    el.innerHTML = '<div class="kc"><div class="kc-shadow"></div><div class="kc-rig"><div class="kc-box"><img class="kc-img" draggable="false" alt="Kopi" src="'+KOPI.url(this.opts.coat,"stand")+'"/>'
      + '<svg class="kc-acc" viewBox="0 0 340 400">'+accSVG(this.opts.acc)+'</svg></div><canvas class="kc-turn"></canvas></div>'
      + '<svg class="kc-fx fx" viewBox="0 0 340 400"></svg></div>';
    const q = s => el.querySelector(s);
    this.p = {root:q(".kc"), rig:q(".kc-rig"), box:q(".kc-box"), img:q(".kc-img"), acc:q(".kc-acc"), turn:q(".kc-turn"), fx:q(".kc-fx"), shadow:q(".kc-shadow")};
    this.s = {sx:1, sy:1, rot:0, y:0, hx:0, hy:0, hrot:0, ear:0, happy:0, mouth:0, lid:0};
    this.v = {sx:0, sy:0, rot:0, y:0, hx:0, hy:0, hrot:0};
    this.t = {sx:1, sy:1, rot:0, y:0, hx:0, hy:0, hrot:0, ear:0, lid:0, happy:0, mouth:0, blush:0, armL:0, armR:0, tail:0, hs:0, px:0, py:0};
    this.lastAct = performance.now(); this.purring = false; this.nextZ = 0; this.nextNote = 0;
    this.busy = false; this.sleep = false; this.look = {x:0,y:0}; this.forced = null; this.forcedUntil = 0; this.pose = "stand";
    this.nextBlink = performance.now()+1500+Math.random()*2500;
    this.nextIdle = performance.now()+6000+Math.random()*3000;
    this.idleDone = {};
    this.layout(); if(window.ResizeObserver){ this.ro = new ResizeObserver(()=>this.layout()); this.ro.observe(el); }
    this.bind();
    this.raf = this.raf.bind(this); requestAnimationFrame(this.raf);
  }
  layout(){
    const W = this.el.clientWidth || 230, H = this.el.clientHeight || 265;
    const s = Math.min(W/340, H/400); this.scale = s;
    const b = this.p.box; b.style.width = (340*s)+"px"; b.style.height = (400*s)+"px";
    const c = this.p.turn; c.style.width = (520*s)+"px"; c.style.height = (400*s)+"px";
    const dpr = Math.min(2, window.devicePixelRatio||1); c.width = Math.round(520*s*dpr); c.height = Math.round(400*s*dpr);
    const fx = this.p.fx; fx.style.width = (340*s)+"px"; fx.style.height = (400*s)+"px";
    this.p.shadow.style.width = (150*s)+"px"; this.p.shadow.style.height = (16*s)+"px"; this.p.shadow.style.bottom = (4*s)+"px";
  }
  setCoat(coat, acc){ if(COATS[coat]) this.opts.coat = coat; if(acc!==undefined){ this.opts.acc = acc; this.p.acc.innerHTML = accSVG(acc); } KOPI.preload(this.opts.coat); this.pose=""; }
  // 姿势图坐标
  local(e){ const r = this.p.box.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*340, y:(e.clientY-r.top)/r.height*400}; }
  setPose(name, ms){ this.forced = name; this.forcedUntil = performance.now() + (ms||900); }
  bind(){
    const el = this.el; let down=false, moved=0, lastX=0, lastY=0, sx=0, sy=0, zone=null, holdT=0, held=false, dirFlips=0, lastDir=0, taps=[], tapT=0;
    el.style.touchAction="none"; el.style.cursor="pointer";
    el.addEventListener("pointerdown", e=>{
      const L = this.local(e); zone = zoneOf(L.x, L.y);
      if(!zone && !this.opts.anyZone){ return; }
      down=true; held=false; moved=0; dirFlips=0; lastDir=0; sx=lastX=e.clientX; sy=lastY=e.clientY; try{el.setPointerCapture(e.pointerId);}catch(_){}
      clearTimeout(holdT); holdT = setTimeout(()=>{ if(down && moved<8){ held=true; this.holdStart(zone); } }, 450);
    });
    el.addEventListener("pointermove", e=>{
      const r = el.getBoundingClientRect();
      this.look.x = Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width/2)));
      this.look.y = Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height*0.4))/(r.height/2)));
      if(!down) return;
      const dx = e.clientX-lastX, dy = e.clientY-lastY; moved += Math.abs(dx)+Math.abs(dy);
      const dir = Math.sign(Math.abs(dx)>Math.abs(dy)?dx:dy); if(dir && lastDir && dir!==lastDir) dirFlips++; if(dir) lastDir=dir;
      if(moved>8){ clearTimeout(holdT); this.stroke(zone, dx, dirFlips); }
      lastX=e.clientX; lastY=e.clientY;
    });
    const end = ()=>{ this.look.x=0; this.look.y=0; if(!down) return; down=false; clearTimeout(holdT); if(held) this.holdEnd(); this.endPet(); };
    el.addEventListener("pointerleave", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("pointerup", e=>{
      const wasDown = down; const wasHeld = held; end();
      if(!wasDown || wasHeld || moved>8) return;
      this.tapAt(zone);
    });
  }
  // ---- 点击类：K01 轻点 / K02 连点 / K03 害羞 / K07 戳肚子 / K08 耳朵尾巴 / 睡眠中 K20 K21 ----
  tapAt(zone){
    const now = performance.now(); this.lastAct = now;
    this.taps = (this.taps||[]).filter(t=>now-t<(this.sleep?2000:900)); this.taps.push(now); const n = this.taps.length;
    if(this.sleep){
      if(this.nightMode && n>=3){ this.taps=[]; this.grumpyWake(); return; }
      if(this.nightMode){ this.sleepyPeek(); return; }
      this.wake(); this.stretch(); this.say(["嗯…你来啦","睡醒啦～"][Math.floor(Math.random()*2)]); this.emit("wake"); return;
    }
    if(n>=4){ this.taps=[]; clearTimeout(this._tapT); this.annoyed(); this.emit("annoyed"); return; }
    if(zone==="belly"){ clearTimeout(this._tapT); this.poke(); this.emit("poke"); if(n>=3){ this.taps=[]; } return; }
    if(zone==="ear"){ clearTimeout(this._tapT); this.earFlick(); this.emit("ear"); return; }
    if(n>=2){ clearTimeout(this._tapT); this.bouncy(n); this.emit("multi"); return; }
    this.tap();
    clearTimeout(this._tapT); this._tapT = setTimeout(()=>{ if(this.taps.length===1 && this.onOpenView && !this.busy && !this.sleep && performance.now()>(this.noOpenUntil||0)) this.onOpenView(this); }, 300);
  }
  holdStart(zone){ this.holding = true; this.holdZone = zone; this.petStart = performance.now(); this.pet(0, zone); this._holdIv = setInterval(()=>{ if(this.holding) this.pet(0, this.holdZone); }, 300); }
  holdEnd(){ this.holding = false; clearInterval(this._holdIv); }
  stroke(zone, dx, flips){
    if(zone==="chin" && flips>=3 && !this._chinT){ this.chin(); return; }
    if(zone==="head" && !this._patT){ this._patT = setTimeout(()=>this._patT=0, 900); this.headPat(); }
    this.pet(dx, zone);
  }
  emit(k){ if(this.onEvent) try{ this.onEvent(k); }catch(e){} }
  pet(dx, zone){
    const now = performance.now(); this.lastAct = now;
    if(this.sleep){ if(this.nightMode){ this.sleepyPeek(); return; } this.wake(); }
    if(!this.petting){ this.petStart = now; this.petAcc = 0; }
    this.petting = true;
    this.t.happy=1; this.t.hrot = Math.max(-10,Math.min(10, dx*1.2 + this.t.hrot*.5)); this.t.sy=.975; this.t.sx=1.02; this.t.hy=-2;
    clearTimeout(this.petT); this.petT=setTimeout(()=>this.endPet(), 500);
    this.petAcc = (this.petAcc||0) + Math.abs(dx);
    if(this.petAcc>36){ this.petAcc=0; CCAudio.sfx("rub", Math.min(1.5, .7+Math.abs(dx)/28)); }
    if(!this.purring && now-this.petStart>650) this.startPurr();
    if(this.purring) this.purrUntil = now+1500;
    if(!this.petSaid){ this.petSaid=true; if(this.onPet) this.onPet(zone); else this.say("呼噜呼噜…"); CCAudio.sfx("heart"); this.hearts(); this.emit("pet"); setTimeout(()=>this.petSaid=false, 4000); }
  }
  endPet(){ if(!this.petting) return; this.petting=false; this.t.happy=0; this.t.hrot=0; this.t.sy=1; this.t.sx=1; this.t.hy=0; if(this.purring) this.purrUntil = performance.now()+1300; }
  startPurr(){ if(this.purring) return; this.purring=true; this.purrUntil=performance.now()+1500; this.nextNote=performance.now()+250; CCAudio.purr(true); }
  stopPurr(){ if(!this.purring) return; this.purring=false; CCAudio.purr(false); }
  wake(){ if(this.sleep){ CCAudio.sfx("wake"); } this.sleep=false; this.t.lid=0; this.t.hy=0; this.t.hrot=0; this.t.sy=1; this.lastAct=performance.now(); this.idleDone={}; }
  tap(){
    this.lastAct = performance.now();
    if(this.busy){ CCAudio.sfx("mew","soft"); this.t.y=-3; setTimeout(()=>this.t.y=0,160); return; }
    this.t.ear=1; this.t.hy=-3; this.t.sy=1.045; this.t.sx=.975; setTimeout(()=>{this.t.ear=0; this.t.hy=0; this.t.sy=1; this.t.sx=1; this.blink();},260);
    CCAudio.sfx("mew", Math.random()<.35?"chirp":"soft");
    if(this.onTap) this.onTap();
  }
  bouncy(n){ this.t.sy=.9; this.t.sx=1.08; setTimeout(()=>{ this.t.sy=1.08; this.t.sx=.94; this.t.y=-10; },120); setTimeout(()=>{ this.t.sy=1; this.t.sx=1; this.t.y=0; },300);
    this.t.hrot = n%2? 8:-8; setTimeout(()=>this.t.hrot=0,500); this.setPose("alert",700); CCAudio.sfx("mew","chirp"); this.say(["要摸摸吗？","我在这儿呀","嘿嘿"][n%3]); }
  annoyed(){
    this.say(Math.random()<.5?"别戳啦，我会害羞的…":"再戳要生气啦～");
    CCAudio.sfx("hmph"); this.setPose("grumpy",1600);
    this.t.hrot=-8; this.t.hx=-5; setTimeout(()=>{this.t.hrot=6; this.t.hx=5;},220); setTimeout(()=>{this.t.hrot=0; this.t.hx=0;},700);
  }
  poke(){ CCAudio.sfx("boop"); this.setPose("happy",900); this.t.sy=.86; this.t.sx=1.1; setTimeout(()=>{ this.t.sy=1.06; this.t.sx=.96; this.t.y=-6; },110); setTimeout(()=>{ this.t.sy=1; this.t.sx=1; this.t.y=0; },320);
    this.say(["痒痒痒！","肚肚是禁区啦","哈哈哈别戳！"][Math.floor(Math.random()*3)]); this.sparkles(2); }
  earFlick(){ CCAudio.sfx("mew","soft"); this.t.hrot = 9; this.t.ear=1; setTimeout(()=>{ this.t.hrot=-5; },140); setTimeout(()=>{ this.t.hrot=0; this.t.ear=0; },320); this.setPose("alert",500); if(Math.random()<.5) this.say("耳朵很灵的"); }
  headPat(){ CCAudio.sfx("rub",1); this.setPose("happy",1200); this.t.hy=3; this.t.sy=.96; setTimeout(()=>{ this.t.hy=0; this.t.sy=1; },400); if(!this._patSaid){ this._patSaid=1; setTimeout(()=>this._patSaid=0,6000); this.say(["嘿嘿～","头顶是我的开关"][Math.floor(Math.random()*2)]); this.hearts(); this.emit("headpat"); } }
  chin(){ this._chinT = setTimeout(()=>this._chinT=0, 20000);
    if(this.lockChin && this.lockChin()){ this.say("再熟一点才让你挠下巴"); CCAudio.sfx("hmph"); this.setPose("grumpy",800); return; }
    this.startPurr(); this.purrUntil = performance.now()+2600; CCAudio.sfx("rub",1.3); this.setPose("happy",2400); this.t.hy=-6; this.t.rot=-3; setTimeout(()=>{ this.t.hy=0; this.t.rot=0; },1600);
    this.say("就是那里…！"); this.hearts(); this.notes(2); this.emit("chin"); }
  sleepyPeek(){ if(this._peekT) return; this._peekT=setTimeout(()=>this._peekT=0,1200); CCAudio.sfx("wake", .4); this.setPose("blink",700); this.say("唔…让我再睡一会"); this.t.sy=1.03; setTimeout(()=>this.t.sy=1,500); this.emit("peek"); }
  grumpyWake(){ this.sleep=false; CCAudio.sfx("wake"); setTimeout(()=>CCAudio.sfx("hmph"),300); this.setPose("grumpy",3000); this.t.y=-8; setTimeout(()=>this.t.y=0,200);
    this.say(["谁呀！刚睡着！","哼，不理你一会儿"][Math.floor(Math.random()*2)]); this.emit("grumpy");
    this.noOpenUntil=performance.now()+2500; this.lastAct=performance.now(); setTimeout(()=>{ if(this.nightMode && !this.petting){ this.sleep=true; this.nextZ=performance.now()+600; } }, 6000); }
  // 打哈欠 → 犯困睡着
  async fallAsleep(){
    if(this.busy||this.sleep) return; this.busy=true;
    CCAudio.sfx("yawn"); this.setPose("yawn",1300); this.t.sy=1.05; this.t.sx=.97; await wait(1300);
    this.t.sy=1; this.t.sx=1; this.sleep=true; this.busy=false; this.nextZ=performance.now()+600; CCAudio.sfx("sleep");
  }
  sleepNow(){ this.sleep=true; this.nextZ=performance.now()+400; }
  blink(){ this.blinking=true; setTimeout(()=>{this.blinking=false; if(Math.random()<.25){ setTimeout(()=>this.blink(),160);} },130); }
  say(txt){ if(this.onSay) this.onSay(txt); }
  stretch(){ this.t.sy=.9; this.t.sx=1.1; this.t.y=4; setTimeout(()=>{ this.t.sy=1.06; this.t.sx=.96; this.t.y=0; },500); setTimeout(()=>{this.t.sy=1;this.t.sx=1;},900); }
  async eat(){
    this.busy=true; this.wake(); this.lastAct=performance.now();
    this.t.ear=1; this.t.sx=.96; this.t.sy=1.03; this.t.hy=2; this.setPose("alert",200); CCAudio.sfx("drop"); await wait(200);
    this.t.sx=1.02; this.t.sy=.98; this.t.hy=-4; await wait(180);
    for(let i=0;i<6;i++){
      const open = i%2===0; this.setPose(open?"eat":"stand",160); this.t.hy = open?-2.5:1.5;
      this.t.sy = open? 1.01 : .98; this.t.sx = open? .995 : 1.015; this.t.hrot = open? 1.6 : -1.6;
      CCAudio.sfx("chew", i); if(!open) this.crumbs(2);
      await wait(150);
    }
    this.t.hrot=0; this.t.sy=1.04; this.t.hy=-5; CCAudio.sfx("swallow"); await wait(260);
    this.t.sy=1; this.t.sx=1; this.t.hy=0; this.t.ear=0; this.setPose("happy",1200);
    CCAudio.sfx("mew","happy"); this.sparkles(4); this.hearts(); await wait(1200);
    this.busy=false;
  }
  refuse(){ CCAudio.sfx("hmph"); this.setPose("grumpy",1400); this.t.hx=-6; this.t.hrot=-8; setTimeout(()=>{ this.t.hx=6; this.t.hrot=6; },200); setTimeout(()=>{ this.t.hx=0; this.t.hrot=0; },520); }
  full(){ CCAudio.sfx("hmph"); this.setPose("grumpy",900); this.t.hrot=7; setTimeout(()=>this.t.hrot=-7,180); setTimeout(()=>this.t.hrot=0,380); }
  hungryLook(){ this.setPose("alert",1200); this.t.y=-4; setTimeout(()=>this.t.y=0,240); }
  async poop(){
    this.busy=true; this.wake();
    this.t.hrot=-10; this.t.hx=-6; await wait(380);
    this.t.sx=.95; this.t.sy=1.05; this.t.y=-6; await wait(200);
    this.t.rot=6; this.t.sy=.9; this.t.sx=1.08; this.t.y=4; CCAudio.sfx("gurgle"); this.setPose("grumpy",900); await wait(900);
    this.t.rot=0; this.t.sy=1.04; this.t.sx=.98; this.t.y=-3; CCAudio.sfx("poop"); this.puff(); await wait(260);
    this.t.sy=1; this.t.sx=1; this.t.y=0; this.t.hrot=8; this.t.hx=4; this.setPose("happy",900); await wait(900);
    this.t.hrot=0; this.t.hx=0; this.busy=false;
  }
  async celebrate(){
    this.busy=true;
    CCAudio.sfx("mew","happy");
    for(let i=0;i<2;i++){
      this.t.sy=.88; this.t.sx=1.1; await wait(150);
      CCAudio.sfx("jump"); this.t.sy=1.1; this.t.sx=.93; this.t.y=-38; this.setPose("happy",450); this.sparkles(3); await wait(290);
      this.t.y=0; this.t.sy=.9; this.t.sx=1.08; await wait(150); CCAudio.sfx("thud");
      this.t.sy=1; this.t.sx=1; await wait(130);
    }
    this.hearts(); this.notes(3); await wait(800); this.busy=false;
  }
  async sniff(){ this.t.hy=3; this.t.hrot=6; await wait(300); this.t.hy=0; this.t.hrot=-4; await wait(300); this.t.hrot=0; }
  // K23：原地 360° 转一圈展示（用转身序列帧；加载失败时降级为跳一下）
  async spinShow(fast){
    if(this.spinning) return; this.spinning=true; this.busy=true; this.wake();
    try{
      const img = await Promise.race([KOPI.loadTurn(this.opts.coat), wait(2500).then(()=>{ throw new Error("timeout"); })]);
      if(!this.el.isConnected) return;
      const c=this.p.turn, ctx=c.getContext("2d"); this.el.classList.add("turning");
      const dur = KOPI.reduced()? 0 : (fast?650:1400); const t0=performance.now(); let lastI=-1;
      await new Promise(res=>{ const step=()=>{ const k=dur? Math.min(1,(performance.now()-t0)/dur):1; const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; const a=e*360;
        KOPI.drawAngle(ctx,img,a,c.width,c.height); const i=Math.floor(a/30); if(i!==lastI){ lastI=i; if(!fast||i%2===0) CCAudio.sfx("swish"); }
        if(k<1 && this.el.isConnected) requestAnimationFrame(step); else res(); }; step(); });
      this.el.classList.remove("turning");
    }catch(e){ this.t.y=-16; setTimeout(()=>this.t.y=0,220); }
    CCAudio.sfx("sparkle"); this.sparkles(5); this.setPose("happy",900); this.t.sy=1.06; setTimeout(()=>this.t.sy=1,260);
    this.busy=false; this.spinning=false;
  }
  hearts(){
    for(let i=0;i<5;i++){
      const h=this._mk("path",{d:"M0 4 C -6 -3 -14 3 0 13 C 14 3 6 -3 0 4Z", fill: i%2? "#e46a5a":"#f2a0a0"});
      const x=120+Math.random()*100;
      this._fx(h,[{transform:"translate("+x+"px,100px) scale(.4)",opacity:0},{transform:"translate("+(x+(Math.random()*30-15))+"px,60px) scale(1)",opacity:1,offset:.3},{transform:"translate("+(x+(Math.random()*40-20))+"px,0px) scale(.8)",opacity:0}],1600+Math.random()*500,"cubic-bezier(.2,.8,.2,1)");
    }
  }
  _fx(el, kf, dur, ease){ if(KOPI.reduced() && this.p.fx.childNodes.length>4) return; this.p.fx.appendChild(el); el.animate(kf,{duration:dur,easing:ease||"cubic-bezier(.2,.8,.2,1)"}).onfinish=()=>el.remove(); }
  _mk(tag, attrs){ const e=document.createElementNS("http://www.w3.org/2000/svg",tag); for(const k in attrs) e.setAttribute(k,attrs[k]); return e; }
  sparkles(n){
    for(let i=0;i<n;i++){
      const s=this._mk("path",{d:"M0 -8 Q1.2 -1.2 8 0 Q1.2 1.2 0 8 Q-1.2 1.2 -8 0 Q-1.2 -1.2 0 -8Z", fill: i%2? "#ffd36b":"#fff3c4"});
      const x=90+Math.random()*160, y=60+Math.random()*140, dx=(Math.random()-.5)*50;
      this._fx(s,[{transform:"translate("+x+"px,"+y+"px) scale(0) rotate(0deg)",opacity:0},{transform:"translate("+(x+dx*.5)+"px,"+(y-14)+"px) scale(1.1) rotate(60deg)",opacity:1,offset:.35},{transform:"translate("+(x+dx)+"px,"+(y-34)+"px) scale(0) rotate(140deg)",opacity:0}], 900+Math.random()*400);
    }
  }
  notes(n){
    for(let i=0;i<n;i++){
      const t=this._mk("text",{"font-size":"22","font-weight":"700",fill:i%2?"#8a5a36":"#c8372d","text-anchor":"middle"}); t.textContent=i%2?"♪":"♫";
      const x=120+Math.random()*100;
      this._fx(t,[{transform:"translate("+x+"px,90px) scale(.4) rotate(-10deg)",opacity:0},{transform:"translate("+(x+14)+"px,50px) scale(1) rotate(8deg)",opacity:1,offset:.3},{transform:"translate("+(x-8)+"px,0px) scale(.9) rotate(-8deg)",opacity:0}], 1500+Math.random()*500, "ease-out");
    }
  }
  crumbs(n){
    for(let i=0;i<n;i++){
      const c=this._mk("circle",{r:(1.6+Math.random()*1.6).toFixed(1), fill: Math.random()<.5? "#c8372d":"#9a5a36"});
      const dir=Math.random()<.5?-1:1, x=170+dir*8, y=176, vx=dir*(14+Math.random()*22);
      this._fx(c,[{transform:"translate("+x+"px,"+y+"px)",opacity:1},{transform:"translate("+(x+vx*.6)+"px,"+(y-8)+"px)",opacity:1,offset:.35},{transform:"translate("+(x+vx)+"px,"+(y+40)+"px)",opacity:0}], 620+Math.random()*200, "ease-in");
    }
  }
  puff(){
    for(let i=0;i<4;i++){
      const c=this._mk("circle",{r:"9",fill:"rgba(255,255,255,.75)"}); const x=180+(Math.random()-.5)*30, y=280+(Math.random()-.5)*10;
      this._fx(c,[{transform:"translate("+x+"px,"+y+"px) scale(.3)",opacity:.9},{transform:"translate("+(x+(Math.random()-.3)*26)+"px,"+(y-18)+"px) scale(1.7)",opacity:0}], 700+Math.random()*200);
    }
  }
  zzz(){
    const t=this._mk("text",{"font-size":"26","font-weight":"700",fill:"#5b7ca8","text-anchor":"middle","font-family":"serif"}); t.textContent=Math.random()<.5?"Z":"z";
    this._fx(t,[{transform:"translate(220px,250px) scale(.4)",opacity:0},{transform:"translate(232px,222px) scale(1)",opacity:1,offset:.22},{transform:"translate(246px,190px) scale(1.1)",opacity:.95,offset:.65},{transform:"translate(262px,150px) scale(1.25)",opacity:0}], 2800, "ease-out");
  }
  // K17：久不理它的待机小动作（阶梯，按闲置秒数触发，每段闲置期每种只做一次）
  idleTick(now){
    const idle = (now - Math.max(this.lastAct, Cat.act||0))/1000, D=this.idleDone;
    if(this.busy || this.petting || this.sleep || this.spinning) return;
    const napAt = (window.__CC_SLEEP_MS||210000)/1000;
    if(idle < 5){ this.idleDone = {}; return; }
    if(this.opts.idle===false) return;
    const once=(k,fn)=>{ if(!D[k]){ D[k]=1; fn(); } };
    if(idle>napAt){ once("nap",()=>{ this.say("呼……"); this.fallAsleep(); }); return; }
    if(idle>150) return once("yawn",()=>{ CCAudio.sfx("yawn"); this.setPose("yawn",1300); this.say(["好无聊呀","谁来陪我玩"][Math.floor(Math.random()*2)]); });
    if(idle>90) return once("look",()=>{ this.setPose("alert",1800); this.t.hx=10; this.t.hrot=8; setTimeout(()=>{this.t.hx=-8;this.t.hrot=-6;},900); setTimeout(()=>{this.t.hx=0;this.t.hrot=0;},1800); CCAudio.sfx("flutter"); });
    if(idle>60) return once("chase",()=>{ if(this.opts.home) this.spinShow(true); });
    if(idle>40) return once("lick",()=>{ this.setPose("happy",1600); CCAudio.sfx("rub",.5); for(let i=0;i<3;i++) setTimeout(()=>{ this.t.hy=3; setTimeout(()=>this.t.hy=0,140); }, i*400); });
    if(idle>25) return once("stretch",()=>{ CCAudio.sfx("yawn",.5); this.stretch(); });
  }
  raf(now){
    if(!this.el.isConnected){ if(this.purring) this.stopPurr(); if(this.ro) this.ro.disconnect(); return; }
    const dt = Math.min(.034, Math.max(.001,(now-(this.lastT||now))/1000)); this.lastT = now;
    const s=this.s, t=this.t;
    if(now>this.nextBlink && !this.sleep){ this.blink(); this.nextBlink = now + 2400 + Math.random()*3600; }
    if(now>this.nextIdle && !this.busy && !this.petting && !this.sleep){
      const r=Math.random();
      if(r<.4){ t.ear=1; setTimeout(()=>t.ear=0,300); }
      else if(r<.7){ t.hx=4; setTimeout(()=>t.hx=0,700); }
      else { t.hrot = (Math.random()<.5?-1:1)*5; setTimeout(()=>t.hrot=0,900); }
      this.nextIdle = now + 5000 + Math.random()*4000;
      if(this.opts.autoSleep) this.idleTick(now);
    }
    if(this.opts.autoSleep && (!this._it || now-this._it>1000)){ this._it=now; this.idleTick(now); }
    if(this.nightMode && !this.sleep && !this.busy && !this.petting && now-Math.max(this.lastAct,Cat.act||0)>7000 && performance.now()>this.forcedUntil) this.fallAsleep();
    const sp=(key,target,K,Cc)=>{ const v=this.v; v[key] += (K*(target-s[key]) - Cc*v[key])*dt; s[key] += v[key]*dt; };
    sp("sx",t.sx,190,12); sp("sy",t.sy,190,12); sp("rot",t.rot,150,14); sp("y",t.y,170,13);
    sp("hx",t.hx + this.look.x*3,200,16); sp("hy",t.hy + this.look.y*2,200,16); sp("hrot",t.hrot + this.look.x*3,170,14);
    s.ear = lerp(s.ear, t.ear, .2);
    this.purrK = lerp(this.purrK||0, this.purring?1:0, .08); const pk=this.purrK;
    if(this.purring && now>this.purrUntil && !this.petting && !this.holding) this.stopPurr();
    if(this.purring && now>this.nextNote){ this.nextNote = now+1000+Math.random()*500; if(Math.random()<.6) this.notes(1); else this.hearts(); }
    if(this.sleep && now>this.nextZ){ this.nextZ = now+2500; this.zzz(); }
    // 姿势选择
    let pose = "stand";
    if(this.sleep && !(this.forced && now<this.forcedUntil)) pose = "sleep";
    else if(this.forced && now<this.forcedUntil) pose = this.forced;
    else if(t.mouth>.5) pose = "eat";
    else if(t.happy>.5) pose = "happy";
    else if(this.blinking || t.lid>.6) pose = "blink";
    if(pose!==this.pose){ this.pose = pose; this.p.img.src = KOPI.url(this.opts.coat, pose); this.p.acc.style.opacity = (pose==="sleep")?0:1; }
    const br = Math.sin(now/(this.sleep? 900: (this.purring? 760:620)));
    const amp = (this.sleep? .014 : .012) * (1+pk*1.4);
    const shiver = Math.sin(now/42)*.004*pk;
    const bsx = s.sx*(1-br*amp*.5+shiver), bsy = s.sy*(1+br*amp+shiver*.6)*(this.digesting?1.012:1);
    this.p.rig.style.transform = "translate("+(s.hx*.6)+"px,"+(s.y + s.hy*.5 - s.ear*2)+"px) rotate("+(s.rot + s.hrot*.35)+"deg) scale("+bsx+","+bsy+")";
    this.p.shadow.style.transform = "translateX(-50%) scale("+(1 + s.y/120)+")";
    requestAnimationFrame(this.raf);
  }
}
