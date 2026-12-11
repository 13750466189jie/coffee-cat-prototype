
// ---------- 猫：SVG 分层 + requestAnimationFrame 动画 ----------
const COATS = {
  classic:{name:"经典灰棕", body:"#9b8d80", body2:"#7d7065", belly:"#d9cfc2", dark:"#2f2a28", mask:"#f3ede3", spot:"#4a403a", ear:"#c98f86", eye:"#e0a23a"},
  cream:{name:"奶咖", body:"#d8bf9f", body2:"#bfa281", belly:"#f4e9d8", dark:"#5a4336", mask:"#fbf5ea", spot:"#8a6a50", ear:"#d9a096", eye:"#7fae6b"},
  charcoal:{name:"墨灰", body:"#6d6a6b", body2:"#535051", belly:"#bdb8b4", dark:"#1f1d1e", mask:"#ece7df", spot:"#2e2b2c", ear:"#a87570", eye:"#d8b25a"},
  cinnamon:{name:"肉桂", body:"#b07b55", body2:"#925f3e", belly:"#ecd3b8", dark:"#3a241a", mask:"#f8eddd", spot:"#5e3a26", ear:"#d08e80", eye:"#6aa0b8"}
};
const ACCS = {none:"无", scarf:"小围巾", pendant:"咖啡豆吊坠", batik:"巴迪克围兜", hat:"草帽"};
let CATSEQ = 0;
function catSVG(o){
  o = Object.assign({coat:"classic", acc:"none"}, o||{});
  const c = COATS[o.coat]||COATS.classic, id = "c"+(CATSEQ++);
  let acc = "";
  if(o.acc==="scarf") acc = '<path d="M92 190 Q130 206 168 190 L170 204 Q130 222 90 204Z" fill="#b5432f"/><path d="M150 202 Q166 226 156 246 L142 240 Q148 222 140 206Z" fill="#9c3726"/>';
  if(o.acc==="pendant") acc = '<path d="M96 190 Q130 204 164 190" stroke="#6b4632" stroke-width="3" fill="none"/><ellipse cx="130" cy="212" rx="8" ry="11" fill="#5a3826"/><path d="M130 203 Q126 212 130 221" stroke="#c9a27a" stroke-width="1.5" fill="none"/>';
  if(o.acc==="batik") acc = '<path d="M94 190 Q130 208 166 190 L160 232 Q130 244 100 232Z" fill="#8a5a2b"/><g fill="#e8c98e" opacity=".9"><circle cx="112" cy="210" r="3"/><circle cx="130" cy="216" r="3"/><circle cx="148" cy="210" r="3"/><circle cx="121" cy="226" r="2.5"/><circle cx="139" cy="226" r="2.5"/></g><path d="M94 190 Q130 208 166 190" stroke="#d9b26f" stroke-width="2" fill="none"/>';
  let hat = o.acc==="hat" ? '<g class="hat"><ellipse cx="130" cy="50" rx="70" ry="14" fill="#d9b777"/><path d="M92 50 Q94 14 130 12 Q166 14 168 50Z" fill="#e3c589"/><path d="M93 44 Q130 54 167 44 L168 50 Q130 60 92 50Z" fill="#8a5a2b"/></g>' : "";
  return '<svg class="cat-svg" viewBox="0 0 260 300" data-coat="'+o.coat+'" style="width:100%;height:100%;overflow:visible">'
  + '<defs>'
  + '<radialGradient id="'+id+'b" cx="45%" cy="35%" r="75%"><stop offset="0" stop-color="'+c.body+'"/><stop offset="1" stop-color="'+c.body2+'"/></radialGradient>'
  + '<filter id="'+id+'f" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0 0.1  0 0 0 .10 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>'
  + '</defs>'
  + '<ellipse class="shadow" cx="130" cy="284" rx="72" ry="10" fill="rgba(60,35,15,.18)"/>'
  + '<g class="cat-all">'
  + '<g class="tail"><path d="M172 236 C 232 240 252 196 232 150 C 224 132 206 134 208 152 C 214 184 204 212 168 214 Z" fill="url(#'+id+'b)"/>'
  + '<path d="M232 150 C 226 136 210 132 208 150 C 212 158 226 160 231 156Z" fill="'+c.dark+'" opacity=".95"/>'
  + '<path d="M236 168 C 226 166 214 164 209 160 C 210 168 212 174 214 180 C 222 182 230 180 235 176Z" fill="'+c.dark+'" opacity=".55"/></g>'
  + '<g class="body">'
  + '<ellipse cx="130" cy="222" rx="62" ry="58" fill="url(#'+id+'b)"/>'
  + '<ellipse cx="130" cy="222" rx="62" ry="58" filter="url(#'+id+'f)"/>'
  + '<ellipse cx="130" cy="236" rx="38" ry="40" fill="'+c.belly+'" opacity=".92"/>'
  + '<g fill="'+c.spot+'" opacity=".55">'
  + '<ellipse cx="84" cy="206" rx="6" ry="8"/><ellipse cx="80" cy="228" rx="5" ry="7"/><ellipse cx="86" cy="248" rx="5" ry="6"/>'
  + '<ellipse cx="176" cy="206" rx="6" ry="8"/><ellipse cx="180" cy="228" rx="5" ry="7"/><ellipse cx="174" cy="248" rx="5" ry="6"/>'
  + '<ellipse cx="98" cy="188" rx="5" ry="6"/><ellipse cx="162" cy="188" rx="5" ry="6"/></g>'
  + '<ellipse class="pawL" cx="104" cy="272" rx="19" ry="11" fill="'+c.dark+'"/>'
  + '<ellipse class="pawR" cx="156" cy="272" rx="19" ry="11" fill="'+c.dark+'"/>'
  + acc
  + '</g>'
  + '<g class="head">'
  + '<g class="earL"><path d="M74 92 Q62 40 80 34 Q100 40 112 70Z" fill="'+c.dark+'"/><path d="M80 84 Q74 52 83 46 Q94 52 102 72Z" fill="'+c.ear+'"/></g>'
  + '<g class="earR"><path d="M186 92 Q198 40 180 34 Q160 40 148 70Z" fill="'+c.dark+'"/><path d="M180 84 Q186 52 177 46 Q166 52 158 72Z" fill="'+c.ear+'"/></g>'
  + '<ellipse cx="130" cy="118" rx="66" ry="58" fill="url(#'+id+'b)"/>'
  + '<ellipse cx="130" cy="118" rx="66" ry="58" filter="url(#'+id+'f)"/>'
  + '<g class="face">'
  + '<path d="M70 92 Q100 70 130 82 Q160 70 190 92 Q176 104 160 100 Q146 98 130 92 Q114 98 100 100 Q84 104 70 92Z" fill="'+c.mask+'"/>'
  + '<path d="M127 72 L133 72 L131 96 L129 96Z" fill="'+c.dark+'" opacity=".8"/>'
  + '<ellipse cx="72" cy="136" rx="16" ry="12" fill="'+c.belly+'" opacity=".55"/>'
  + '<ellipse cx="188" cy="136" rx="16" ry="12" fill="'+c.belly+'" opacity=".55"/>'
  + '<g class="eyeL"><ellipse cx="104" cy="120" rx="12" ry="14" fill="'+c.eye+'"/><ellipse class="pupil" cx="104" cy="121" rx="5" ry="11" fill="#1a1412"/><circle cx="108" cy="115" r="3.2" fill="#fff" opacity=".9"/></g>'
  + '<g class="eyeR"><ellipse cx="156" cy="120" rx="12" ry="14" fill="'+c.eye+'"/><ellipse class="pupil" cx="156" cy="121" rx="5" ry="11" fill="#1a1412"/><circle cx="160" cy="115" r="3.2" fill="#fff" opacity=".9"/></g>'
  + '<ellipse cx="104" cy="138" rx="9" ry="5" fill="'+c.mask+'"/>'
  + '<ellipse cx="156" cy="138" rx="9" ry="5" fill="'+c.mask+'"/>'
  + '<g class="lidL"><ellipse cx="104" cy="120" rx="13" ry="15" fill="'+c.body+'"/></g>'
  + '<g class="lidR"><ellipse cx="156" cy="120" rx="13" ry="15" fill="'+c.body+'"/></g>'
  + '<path class="happyL" d="M93 122 Q104 110 115 122" stroke="#2a201c" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0"/>'
  + '<path class="happyR" d="M145 122 Q156 110 167 122" stroke="#2a201c" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0"/>'
  + '<ellipse cx="130" cy="144" rx="20" ry="14" fill="'+c.dark+'"/>'
  + '<path d="M123 139 Q130 135 137 139 Q135 146 130 147 Q125 146 123 139Z" fill="#1a1210"/>'
  + '<g class="mouth"><path d="M130 147 L130 152 M130 152 Q124 158 119 153 M130 152 Q136 158 141 153" stroke="#1a1210" stroke-width="2" fill="none" stroke-linecap="round"/></g>'
  + '<g class="mouthOpen" opacity="0"><ellipse cx="130" cy="157" rx="8" ry="6" fill="#5a2320"/><ellipse cx="130" cy="160" rx="5" ry="3" fill="#c8695f"/></g>'
  + '<g stroke="'+c.belly+'" stroke-width="1.4" opacity=".8" stroke-linecap="round"><path d="M108 146 L70 140"/><path d="M108 151 L68 154"/><path d="M152 146 L190 140"/><path d="M152 151 L192 154"/></g>'
  + '<ellipse class="blushL" cx="90" cy="140" rx="9" ry="5" fill="#e58a7a" opacity="0"/>'
  + '<ellipse class="blushR" cx="170" cy="140" rx="9" ry="5" fill="#e58a7a" opacity="0"/>'
  + '</g>' + hat
  + '</g>'
  + '<g class="armL"><ellipse cx="92" cy="226" rx="13" ry="24" fill="'+c.body2+'" transform="rotate(18 92 226)"/></g>'
  + '<g class="armR"><ellipse cx="168" cy="226" rx="13" ry="24" fill="'+c.body2+'" transform="rotate(-18 168 226)"/></g>'
  + '</g><g class="fx"></g></svg>';
}
function cherrySVG(w){
  w = w||58;
  return '<svg viewBox="0 0 60 60" width="'+w+'" height="'+w+'"><path d="M30 16 Q34 6 44 4" stroke="#5b7a3a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 8 Q50 2 54 10 Q46 14 40 8Z" fill="#6f9a45"/><circle cx="24" cy="34" r="15" fill="#c8372d"/><circle cx="40" cy="38" r="13" fill="#b42d26"/><circle cx="19" cy="29" r="4" fill="#fff" opacity=".45"/><circle cx="36" cy="33" r="3" fill="#fff" opacity=".35"/></svg>';
}

const lerp=(a,b,t)=>a+(b-a)*t;
function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }
class Cat {
  constructor(el, opts){
    this.el = el; this.opts = opts||{};
    el.innerHTML = catSVG(this.opts);
    const q = s => el.querySelector(s);
    this.p = {all:q(".cat-all"), body:q(".body"), head:q(".head"), tail:q(".tail"), earL:q(".earL"), earR:q(".earR"),
      lidL:q(".lidL"), lidR:q(".lidR"), eyeL:q(".eyeL"), eyeR:q(".eyeR"), pupilL:q(".eyeL .pupil"), pupilR:q(".eyeR .pupil"),
      happyL:q(".happyL"), happyR:q(".happyR"), mouth:q(".mouth"), mouthOpen:q(".mouthOpen"), armL:q(".armL"), armR:q(".armR"),
      blushL:q(".blushL"), blushR:q(".blushR"), fx:q(".fx"), shadow:q(".shadow")};
    this.s = {sx:1, sy:1, rot:0, y:0, hx:0, hy:0, hrot:0, tail:0, ear:0, lid:0, happy:0, px:0, py:0, mouth:0, armL:0, armR:0, blush:0};
    this.t = Object.assign({}, this.s);
    this.busy = false; this.sleep = false; this.look = {x:0,y:0};
    this.nextBlink = performance.now()+1200+Math.random()*2500;
    this.nextIdle = performance.now()+5000+Math.random()*4000;
    this.bind();
    this.raf = this.raf.bind(this); requestAnimationFrame(this.raf);
  }
  bind(){
    const el = this.el; let down=false, moved=0, lastX=0, clicks=[];
    el.style.touchAction="none"; el.style.cursor="pointer";
    el.addEventListener("pointerdown", e=>{ down=true; moved=0; lastX=e.clientX; try{el.setPointerCapture(e.pointerId);}catch(_){} });
    el.addEventListener("pointermove", e=>{
      const r = el.getBoundingClientRect();
      this.look.x = Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width/2)));
      this.look.y = Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height*0.4))/(r.height/2)));
      if(!down) return;
      const dx = e.clientX-lastX; moved += Math.abs(dx);
      if(moved>6){ this.pet(dx); }
      lastX=e.clientX;
    });
    el.addEventListener("pointerleave", ()=>{ this.look.x=0; this.look.y=0; down=false; this.endPet(); });
    el.addEventListener("pointerup", e=>{
      down=false;
      if(moved<=6){
        const now=performance.now(); clicks=clicks.filter(t=>now-t<900); clicks.push(now);
        if(clicks.length>=4){ clicks=[]; this.annoyed(); } else this.tap();
      }
      this.endPet();
    });
  }
  pet(dx){
    if(this.sleep) this.wake();
    this.petting = true;
    this.t.happy=1; this.t.lid=0; this.t.blush=.8; this.t.hrot = Math.max(-10,Math.min(10, dx*1.2 + this.t.hrot*.5)); this.t.sy=.97; this.t.sx=1.02;
    this.t.tail = 14;
    clearTimeout(this.petT); this.petT=setTimeout(()=>this.endPet(), 500);
    if(this.onPet && !this.petSaid){ this.petSaid=true; this.onPet(); setTimeout(()=>this.petSaid=false, 4000); }
  }
  endPet(){ if(!this.petting) return; this.petting=false; this.t.happy=0; this.t.blush=0; this.t.hrot=0; this.t.sy=1; this.t.sx=1; this.t.tail=0; }
  wake(){ this.sleep=false; this.t.lid=0; }
  tap(){
    if(this.sleep){ this.wake(); this.stretch(); return; }
    if(this.busy) return;
    this.t.ear=1; this.t.hy=-3; setTimeout(()=>{this.t.ear=0; this.t.hy=0; this.blink();},260);
    if(this.onTap) this.onTap();
  }
  annoyed(){
    this.say("别戳啦，我会害羞的…");
    this.t.hrot=-8; this.t.lid=.45; this.t.hx=-4;
    setTimeout(()=>{this.t.hrot=6; this.t.hx=4;},220);
    setTimeout(()=>{this.t.hrot=0; this.t.hx=0; this.t.lid=0;},700);
  }
  blink(){ this.blinking=true; setTimeout(()=>{this.blinking=false; if(Math.random()<.25){ setTimeout(()=>this.blink(),160);} },130); }
  say(txt){ if(this.onSay) this.onSay(txt); }
  stretch(){ this.t.sy=1.08; this.t.sx=.95; this.t.armL=-40; this.t.armR=40; setTimeout(()=>{this.t.sy=1;this.t.sx=1;this.t.armL=0;this.t.armR=0;},700); }
  async eat(){
    this.busy=true; this.wake();
    this.t.ear=1; this.t.sx=.96; this.t.sy=1.03; this.t.hy=2; await wait(220);
    this.t.sx=1.02; this.t.sy=.98; this.t.hy=-4; await wait(260);
    this.t.mouth=1; await wait(180);
    for(let i=0;i<5;i++){ this.t.mouth = i%2; this.t.sy = i%2? .985 : 1.005; this.t.sx = i%2? 1.012 : .995; await wait(150);}
    this.t.mouth=0; this.t.sy=1.03; await wait(220);
    this.t.sy=1; this.t.sx=1; this.t.hy=0; this.t.happy=1; this.t.blush=.7; this.t.ear=0; await wait(1200);
    this.t.happy=0; this.t.blush=0; this.busy=false;
  }
  async poop(){
    this.busy=true; this.wake();
    this.t.hrot=-12; this.t.hx=-6; await wait(380);
    this.t.sx=.95; this.t.sy=1.05; this.t.y=-6; await wait(200);
    this.t.rot=8; this.t.sy=.9; this.t.sx=1.08; this.t.y=4; await wait(900);
    this.t.rot=0; this.t.sy=1.04; this.t.sx=.98; this.t.y=-3; await wait(260);
    this.t.sy=1; this.t.sx=1; this.t.y=0; this.t.hrot=10; this.t.hx=4; this.t.happy=1; await wait(900);
    this.t.hrot=0; this.t.hx=0; this.t.happy=0; this.busy=false;
  }
  async celebrate(){
    this.busy=true;
    for(let i=0;i<2;i++){
      this.t.sy=.9; this.t.sx=1.08; await wait(160);
      this.t.sy=1.08; this.t.sx=.94; this.t.y=-34; this.t.happy=1; this.t.armL=-60; this.t.armR=60; await wait(300);
      this.t.y=0; this.t.sy=.92; this.t.sx=1.06; await wait(160);
      this.t.sy=1; this.t.sx=1; await wait(140);
    }
    this.t.armL=0; this.t.armR=0; this.hearts(); await wait(800); this.t.happy=0; this.busy=false;
  }
  async sniff(){ this.t.hy=3; this.t.hrot=6; await wait(300); this.t.hy=0; this.t.hrot=-4; await wait(300); this.t.hrot=0; }
  hearts(){
    for(let i=0;i<5;i++){
      const h=document.createElementNS("http://www.w3.org/2000/svg","path");
      const x=90+Math.random()*80;
      h.setAttribute("d","M0 4 C -6 -3 -14 3 0 13 C 14 3 6 -3 0 4Z"); h.setAttribute("fill", i%2? "#e46a5a":"#f2a0a0");
      this.p.fx.appendChild(h);
      h.animate([{transform:"translate("+x+"px,120px) scale(.4)",opacity:0},{transform:"translate("+(x+(Math.random()*30-15))+"px,80px) scale(1)",opacity:1,offset:.3},{transform:"translate("+(x+(Math.random()*40-20))+"px,20px) scale(.8)",opacity:0}],{duration:1600+Math.random()*500,easing:"cubic-bezier(.2,.8,.2,1)"}).onfinish=()=>h.remove();
    }
  }
  raf(now){
    if(!this.el.isConnected){ return; }
    const s=this.s, t=this.t;
    const br = Math.sin(now/(this.sleep? 900: 620));
    const breathAmp = this.sleep? .012 : .02;
    if(now>this.nextBlink && !this.sleep){ this.blink(); this.nextBlink = now + 2200 + Math.random()*3800; }
    if(now>this.nextIdle && !this.busy && !this.petting){
      const r=Math.random();
      if(r<.4){ t.ear=1; setTimeout(()=>t.ear=0,300); }
      else if(r<.7){ t.tail = 18; setTimeout(()=>t.tail=-10,500); setTimeout(()=>t.tail=0,1100); }
      else { t.hrot = (Math.random()<.5?-1:1)*7; setTimeout(()=>t.hrot=0,900); }
      this.nextIdle = now + 4500 + Math.random()*5000;
    }
    const k=.14, kh=.10;
    const targetLid = this.sleep? .92 : (this.blinking? 1 : t.lid);
    s.lid = lerp(s.lid, targetLid, .35);
    s.sx = lerp(s.sx, t.sx, k); s.sy = lerp(s.sy, t.sy, k);
    s.rot = lerp(s.rot, t.rot, k); s.y = lerp(s.y, t.y, .12);
    s.hx = lerp(s.hx, t.hx + this.look.x*3, kh); s.hy = lerp(s.hy, t.hy + this.look.y*2, kh);
    s.hrot = lerp(s.hrot, t.hrot + this.look.x*4, kh);
    const tailWave = Math.sin(now/700)*6 + Math.sin(now/1700)*3;
    s.tail = lerp(s.tail, t.tail + tailWave - s.rot*1.5, .08);
    s.ear = lerp(s.ear, t.ear, .2);
    s.happy = lerp(s.happy, t.happy, .15);
    s.px = lerp(s.px, this.look.x*2.5, .12); s.py = lerp(s.py, this.look.y*2, .12);
    s.mouth = lerp(s.mouth, t.mouth, .3);
    s.armL = lerp(s.armL, t.armL, .15); s.armR = lerp(s.armR, t.armR, .15);
    s.blush = lerp(s.blush, t.blush, .1);
    const p=this.p;
    p.all.style.transform = "translateY("+s.y+"px) rotate("+s.rot+"deg)";
    p.all.style.transformOrigin = "130px 280px"; p.all.style.transformBox="view-box";
    const bsx = s.sx*(1-br*breathAmp*.6), bsy = s.sy*(1+br*breathAmp)*(this.digesting?1.015:1);
    p.body.style.transform = "scale("+bsx+","+bsy+")"; p.body.style.transformOrigin="130px 278px"; p.body.style.transformBox="view-box";
    this.hLag = lerp(this.hLag||0, br, .08);
    p.head.style.transform = "translate("+s.hx+"px, "+(s.hy - this.hLag*1.6)+"px) rotate("+s.hrot+"deg)";
    p.head.style.transformOrigin="130px 170px"; p.head.style.transformBox="view-box";
    p.tail.style.transform = "rotate("+s.tail+"deg)"; p.tail.style.transformOrigin="175px 225px"; p.tail.style.transformBox="view-box";
    p.earL.style.transform = "rotate("+(-s.ear*14 + Math.sin(now/900)*1.5)+"deg)"; p.earL.style.transformOrigin="92px 86px"; p.earL.style.transformBox="view-box";
    p.earR.style.transform = "rotate("+(s.ear*14 - Math.sin(now/900)*1.5)+"deg)"; p.earR.style.transformOrigin="168px 86px"; p.earR.style.transformBox="view-box";
    const lidScale = s.lid*(1-s.happy);
    [p.lidL,p.lidR].forEach(l=>{ l.style.transform="scaleY("+Math.max(.001,lidScale)+")"; l.style.transformOrigin="center top"; l.style.transformBox="fill-box"; });
    [p.happyL,p.happyR].forEach(h=>h.style.opacity=s.happy);
    [p.eyeL,p.eyeR].forEach(e=>e.style.opacity=1-s.happy);
    p.pupilL.style.transform="translate("+s.px+"px,"+s.py+"px)"; p.pupilR.style.transform="translate("+s.px+"px,"+s.py+"px)";
    p.mouthOpen.style.opacity = s.mouth; p.mouth.style.opacity = 1-s.mouth*.8;
    p.armL.style.transform="rotate("+s.armL+"deg)"; p.armL.style.transformOrigin="92px 206px"; p.armL.style.transformBox="view-box";
    p.armR.style.transform="rotate("+s.armR+"deg)"; p.armR.style.transformOrigin="168px 206px"; p.armR.style.transformBox="view-box";
    p.blushL.style.opacity=s.blush*.8; p.blushR.style.opacity=s.blush*.8;
    p.shadow.style.transform = "scale("+(1 + s.y/120)+")"; p.shadow.style.transformOrigin="130px 284px"; p.shadow.style.transformBox="view-box";
    requestAnimationFrame(this.raf);
  }
}
