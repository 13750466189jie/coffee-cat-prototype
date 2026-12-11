/* 咖啡猫 · 声音引擎
 * 全部用 Web Audio API 程序化合成：没有任何外部音频文件，也没有第三方采样，因此没有授权/署名问题。
 * 背景音乐：甘美兰金属琴（interlocking）+ 尼龙吉他分解和弦 + 竹笛（suling）+ 软铺底 + 竹梆/沙锤 + 偶尔的锣，
 *          按 白天 / 夜晚 / 工坊 三种情绪切换（速度、配器、虫鸣/鸟鸣不同），每次循环都会随机变化，不会死循环重复。
 * 音效：喂食、咀嚼、摸猫、呼噜、叫声、哈欠、消化、排出、收集、水声、晾晒、脱壳、烘焙、入账、成就、分享、送礼等。
 * 规范：首次点击/触摸后才创建并启动 AudioContext；音乐、音效两个开关分开，localStorage 记住；切到后台自动暂停。
 */
(function(){
"use strict";
var KEY="coffeecat_audio_v1";
var pref={music:true,sfx:true};
try{ var _p=JSON.parse(localStorage.getItem(KEY)||"null"); if(_p){ pref.music=_p.music!==false; pref.sfx=_p.sfx!==false; } }catch(e){}
var C=null, G=null, unlocked=false, hidden=false, pumpTimer=null;
var MUSIC_VOL=.5, SFX_VOL=1;
var A=window.CCAudio={pref:pref};
var subs=[];
function savePref(){ try{ localStorage.setItem(KEY,JSON.stringify(pref)); }catch(e){} subs.forEach(function(f){ try{f();}catch(e){} }); }
function mtof(m){ return 440*Math.pow(2,(m-69)/12); }
function rnd(a,b){ return a+Math.random()*(b-a); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }

/* ================= 音频图 ================= */
function buildGraph(c, force){
  var g={};
  g.master=c.createGain(); g.master.gain.value=.9;
  g.comp=c.createDynamicsCompressor();
  g.comp.threshold.value=-16; g.comp.knee.value=20; g.comp.ratio.value=4; g.comp.attack.value=.004; g.comp.release.value=.22;
  g.an=c.createAnalyser(); g.an.fftSize=1024;
  g.master.connect(g.comp); g.comp.connect(c.destination); g.comp.connect(g.an);
  g.music=c.createGain(); g.music.gain.value=(force||pref.music)?MUSIC_VOL:0; g.music.connect(g.master);
  g.sfx=c.createGain(); g.sfx.gain.value=(force||pref.sfx)?SFX_VOL:0; g.sfx.connect(g.master);
  // 混响（程序生成的脉冲响应）
  var len=Math.floor(c.sampleRate*2.0), buf=c.createBuffer(2,len,c.sampleRate);
  for(var ch=0;ch<2;ch++){ var d=buf.getChannelData(ch); for(var i=0;i<len;i++){ d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.8); } }
  g.rev=c.createConvolver(); g.rev.buffer=buf;
  g.revOut=c.createGain(); g.revOut.gain.value=.55; g.rev.connect(g.revOut); g.revOut.connect(g.master);
  g.mSend=c.createGain(); g.mSend.gain.value=.3; g.music.connect(g.mSend); g.mSend.connect(g.rev);
  g.sSend=c.createGain(); g.sSend.gain.value=.16; g.sfx.connect(g.sSend); g.sSend.connect(g.rev);
  // 噪声
  g.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);
  var nd=g.noise.getChannelData(0); for(var j=0;j<nd.length;j++) nd[j]=Math.random()*2-1;
  // 音乐分层总线
  g.L={}; ["bell","gtr","flute","pad","perc","nat"].forEach(function(n){ var x=c.createGain(); x.gain.value=0; x.connect(g.music); g.L[n]=x; });
  return g;
}

/* ================= 合成基元 ================= */
function osc(type,f,t0,t1){ var o=C.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t0); o.start(t0); o.stop(t1); return o; }
function env(dest,t,a,peak,d){ var g=C.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(peak,t+a); g.gain.exponentialRampToValueAtTime(.0001,t+a+d); g.connect(dest); return g; }
function noiseSrc(t,dur){ var s=C.createBufferSource(); s.buffer=G.noise; s.loop=true; s.start(t,Math.random()*1.5); s.stop(t+dur); return s; }
function filt(type,f,q){ var b=C.createBiquadFilter(); b.type=type; b.frequency.value=f; if(q!==undefined) b.Q.value=q; return b; }
function chain(){ for(var i=0;i<arguments.length-1;i++) arguments[i].connect(arguments[i+1]); return arguments[0]; }
function sweep(param,v0,v1,t0,t1,exp){ param.setValueAtTime(v0,t0); if(exp) param.exponentialRampToValueAtTime(v1,t1); else param.linearRampToValueAtTime(v1,t1); }

// 金属琴（甘美兰风格：略失谐的双音产生"拍音"，加一个很快衰减的非谐泛音）
function bell(m,t,v,dest,dec){
  dec=dec||1.8; var f=mtof(m), end=t+dec+.15;
  var g=env(dest,t,.003,v*.5,dec);
  var o1=osc("sine",f,t,end), o2=osc("sine",f*1.0045,t,end); o1.connect(g); o2.connect(g);
  var gp=env(g,t,.002,.55,Math.min(.35,dec*.25)); if(f*2.76<16000){ var o3=osc("sine",f*2.76,t,t+.45); o3.connect(gp); }
  var gq=env(g,t,.002,.2,.12); if(f*5.4<16000){ var o4=osc("sine",f*5.4,t,t+.2); o4.connect(gq); }
}
// 尼龙吉他拨弦
function pluck(m,t,v,dest,dec){
  dec=dec||1.2; var f=mtof(m), end=t+dec+.1;
  var lp=filt("lowpass",f*7,.6); lp.frequency.setValueAtTime(Math.min(5200,f*8),t); lp.frequency.exponentialRampToValueAtTime(Math.max(300,f*1.6),t+.35);
  var g=env(dest,t,.002,v,dec);
  var o1=osc("triangle",f,t,end), o2=osc("sawtooth",f*1.003,t,end); var g2=C.createGain(); g2.gain.value=.28;
  o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g);
}
// 竹笛：气息 + 轻颤音 + 起音滑入
function flute(m,t,dur,v,dest){
  var f=mtof(m), end=t+dur+.35;
  var g=C.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v,t+.1); g.gain.setValueAtTime(v*.85,t+Math.max(.12,dur-.05)); g.gain.exponentialRampToValueAtTime(.0001,t+dur+.3); g.connect(dest);
  var o=C.createOscillator(); o.type="sine"; o.frequency.setValueAtTime(f*.985,t); o.frequency.exponentialRampToValueAtTime(f,t+.09);
  var lfo=osc("sine",5.3,t,end), lg=C.createGain(); lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(f*.006,t+.4); lfo.connect(lg); lg.connect(o.frequency);
  o.start(t); o.stop(end);
  var h=osc("sine",f*2,t,end), hg=C.createGain(); hg.gain.value=.12; h.connect(hg); hg.connect(g);
  o.connect(g);
  var n=noiseSrc(t,dur+.3), bp=filt("bandpass",f*2.2,2.2), ng=C.createGain(); ng.gain.setValueAtTime(.0001,t); ng.gain.linearRampToValueAtTime(v*.55,t+.05); ng.gain.exponentialRampToValueAtTime(v*.12,t+dur); ng.gain.exponentialRampToValueAtTime(.0001,t+dur+.25);
  chain(n,bp,ng,g);
}
// 软铺底
function pad(m,t,dur,v,dest){
  var f=mtof(m), end=t+dur+2.2;
  var lp=filt("lowpass",900,.4);
  var g=C.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v,t+1.4); g.gain.setValueAtTime(v,t+dur); g.gain.linearRampToValueAtTime(.0001,t+dur+2); chain(lp,g); g.connect(dest);
  var o1=osc("triangle",f*.997,t,end), o2=osc("triangle",f*1.003,t,end); o1.connect(lp); o2.connect(lp);
}
// 竹梆
function tok(t,v,f,dest){
  var g=env(dest,t,.002,v,.09); var o=osc("sine",f,t,t+.14); o.frequency.exponentialRampToValueAtTime(f*.62,t+.08); o.connect(g);
  var n=noiseSrc(t,.05), bp=filt("bandpass",f*2.6,3), ng=env(dest,t,.001,v*.6,.03); chain(n,bp,ng);
}
function shaker(t,v,dest){ var n=noiseSrc(t,.12), hp=filt("highpass",6000,.7), g=env(dest,t,.012,v,.06); chain(n,hp,g); }
function gong(t,v,m,dest){
  var f=mtof(m), g=env(dest,t,.01,v,5.5);
  [[1,1],[1.5,.4],[2.02,.3],[2.76,.18],[4.1,.1]].forEach(function(p,i){ var o=osc("sine",f*p[0]*(i===0?1:1.002),t,t+6); var pg=C.createGain(); pg.gain.value=p[1]; o.connect(pg); pg.connect(g); });
}
function cricket(t,v,dest){
  var f=rnd(4300,4900), o=osc("sine",f,t,t+.5), g=C.createGain(); g.gain.setValueAtTime(0,t);
  var n=pick([3,4,5]);
  for(var i=0;i<n;i++){ var s=t+i*.06; g.gain.setValueAtTime(0,s); g.gain.linearRampToValueAtTime(v,s+.012); g.gain.linearRampToValueAtTime(0,s+.04); }
  o.connect(g); g.connect(dest);
}
function chirp(t,v,dest){
  var n=pick([2,3,3,4]), f=rnd(2600,3400);
  for(var i=0;i<n;i++){ var s=t+i*.11, o=osc("sine",f,s,s+.1), g=env(dest,s,.01,v,.07); o.frequency.exponentialRampToValueAtTime(f*rnd(1.15,1.35),s+.05); o.frequency.exponentialRampToValueAtTime(f*.95,s+.09); o.connect(g); }
}
function bubble(t,f,v,dest){
  var o=osc("sine",f,t,t+.14), g=env(dest,t,.004,v,.09); o.frequency.exponentialRampToValueAtTime(f*1.9,t+.07); o.connect(g);
}
// 猫叫：锯齿波 + 双共振峰（"咪—呜"）
function meow(t,o){
  var dur=o.dur, s=C.createOscillator(); s.type="sawtooth";
  s.frequency.setValueAtTime(o.f0,t); s.frequency.linearRampToValueAtTime(o.f1,t+dur*.35); s.frequency.linearRampToValueAtTime(o.f2,t+dur);
  var lfo=osc("sine",o.vib||6,t,t+dur+.1), lg=C.createGain(); lg.gain.value=o.f1*.014; lfo.connect(lg); lg.connect(s.frequency);
  s.start(t); s.stop(t+dur+.1);
  var out=C.createGain(); out.gain.setValueAtTime(.0001,t); out.gain.linearRampToValueAtTime(o.vol,t+Math.min(.05,dur*.2)); out.gain.setValueAtTime(o.vol,t+dur*.55); out.gain.exponentialRampToValueAtTime(.0001,t+dur); out.connect(G.sfx);
  var b1=filt("bandpass",o.a1,5), b2=filt("bandpass",o.a2,6); b1.frequency.setValueAtTime(o.a1,t); b2.frequency.setValueAtTime(o.a2,t);
  b1.frequency.linearRampToValueAtTime(o.b1,t+dur*.45); b1.frequency.linearRampToValueAtTime(o.c1,t+dur);
  b2.frequency.linearRampToValueAtTime(o.b2,t+dur*.45); b2.frequency.linearRampToValueAtTime(o.c2,t+dur);
  var g1=C.createGain(); g1.gain.value=4; var g2=C.createGain(); g2.gain.value=3.2;
  s.connect(b1); b1.connect(g1); g1.connect(out); s.connect(b2); b2.connect(g2); g2.connect(out);
  if(o.breath){ var n=noiseSrc(t,dur), nb=filt("bandpass",2500,1), ng=C.createGain(); ng.gain.value=o.breath; chain(n,nb,ng,out); }
}

/* ================= 背景音乐 ================= */
var PENT=[0,2,4,7,9];
var CHORDS=[
  {bass:48, vox:[55,60,64,67], tones:[0,4,7]},   // I   (C)
  {bass:43, vox:[50,55,62,67], tones:[7,2,9]},   // V   (G add9)
  {bass:45, vox:[52,57,60,64], tones:[9,0,4]}    // vi  (Am)
];
var MOODS={
  day:  {bpm:88,  root:0, prog:[0,1,2,1], swing:.07, L:{bell:.5, gtr:.8,  flute:.62,pad:.4, perc:.22,nat:1}, dens:.62, gtr:[[0,1,2,3,2,1,2,3],[0,2,1,3,2,3,1,2],[0,-1,2,3,-1,2,1,-1]], flute:.5},
  night:{bpm:64,  root:0, prog:[2,0,1,2], swing:0,   L:{bell:.42,gtr:.5, flute:.5, pad:.55, perc:0,  nat:1}, dens:.42, gtr:[[0,-1,2,-1,3,-1,2,-1],[0,-1,-1,2,-1,3,-1,-1]], flute:.42},
  work: {bpm:104, root:7, prog:[0,2,1,0], swing:.1,  L:{bell:.62,gtr:.62, flute:0,  pad:.25,perc:1,  nat:0}, dens:.78, gtr:[["S",-1,"s",-1,"S",-1,"s","s"],["S",-1,"s","s","S",-1,"s",-1]], flute:0}
};
function newSeq(){ return {step:0,next:0,mood:"day",bellPat:null,prevBell:null,gtrPat:null,chord:CHORDS[0],bellIdx:6,bar:0}; }
var seq=newSeq();
function stepDur(){ return 60/MOODS[seq.mood].bpm/2; }
function mkPool(lo,hi,root){ var o=[]; for(var m=lo;m<=hi;m++){ var pc=((m-root)%12+12)%12; if(PENT.indexOf(pc)>=0) o.push(m); } return o; }
function tonesIdx(pool,chord,root){ var pcs=chord.tones.map(function(x){return (x+root)%12;}); var r=[]; pool.forEach(function(m,i){ if(pcs.indexOf(m%12)>=0) r.push(i); }); return r; }
function genBell(M,chord){
  var pool=mkPool(72,93,M.root), ct=tonesIdx(pool,chord,M.root), idx=seq.bellIdx, pat=[];
  if(seq.prevBell && Math.random()<.5){ // 重复上一小节并小幅变化，听起来有"动机"
    pat=seq.prevBell.slice(); var k=Math.floor(Math.random()*8); if(pat[k]!=null) pat[k]=Math.max(0,Math.min(pool.length-1,pat[k]+pick([-1,1,2]))); 
  } else {
    for(var s=0;s<8;s++){
      if(s%4!==0 && Math.random()>M.dens){ pat.push(null); continue; }
      if(s%4===0 && Math.random()<.7){ var best=ct[0],bd=99; ct.forEach(function(i){ var d=Math.abs(i-idx); if(d<bd&&d<=4){bd=d;best=i;} }); idx=best; }
      else idx+=pick([-2,-1,-1,0,1,1,2]);
      idx=Math.max(2,Math.min(pool.length-1,idx)); pat.push(idx);
    }
  }
  seq.prevBell=pat; seq.bellIdx=idx; return {pat:pat,pool:pool};
}
function startBar(bar,t,M){
  var sd=stepDur(), chord=CHORDS[M.prog[bar%4]], r=M.root; seq.chord=chord; seq.bar=bar;
  seq.bell=genBell(M,chord);
  seq.gtrPat=pick(M.gtr);
  // 铺底：每两小节换一次
  if(bar%2===0){ var dur=16*sd; [chord.vox[0],chord.vox[1],chord.vox[2]].forEach(function(m){ pad(m+r,t,dur,.045,G.L.pad); }); pad(chord.bass+r,t,dur,.05,G.L.pad); }
  // 锣：每 8 小节一次
  if(bar%8===0) gong(t,.14,43+r,G.L.pad);
  // 竹笛乐句
  if(M.flute>0 && bar%2===1 && Math.random()<M.flute*1.6){
    var pool=mkPool(67,88,r), ct=tonesIdx(pool,chord,r), idx=ct[Math.floor(ct.length/2)]||8, lens=pick([[3,2,3],[2,2,4],[4,4],[2,1,1,4],[3,3,2]]), off=pick([0,1,2]), tot=off; 
    lens.forEach(function(L,i){ if(tot+L>8) return; idx+=pick([-2,-1,1,1,2]); idx=Math.max(1,Math.min(pool.length-1,idx));
      if(i===lens.length-1){ var best=ct[0],bd=99; ct.forEach(function(k){ var d=Math.abs(k-idx); if(d<bd){bd=d;best=k;} }); idx=best; }
      flute(pool[idx],t+tot*sd,L*sd*.92,.2,G.L.flute); tot+=L; });
  }
}
function scheduleStep(st,t){
  var M=MOODS[seq.mood], s=st%8, bar=Math.floor(st/8), sd=stepDur();
  if(s===0) startBar(bar,t,M);
  var tt=t+(s%2? sd*M.swing:0), r=M.root, ch=seq.chord;
  // 金属琴（两个声部交错）
  var bp=seq.bell; if(bp && bp.pat[s]!=null){ var vel=(s%4===0? .24:(s%2?.13:.17)); bell(bp.pool[bp.pat[s]],tt+rnd(0,.008),vel,G.L.bell,s%4===0?2.2:1.4); }
  // 吉他
  var gp=seq.gtrPat[s];
  if(gp!==-1 && gp!==undefined){
    if(typeof gp==="number"){ pluck(ch.vox[gp]+r,tt+rnd(0,.01),(s%4===0? .26:.2),G.L.gtr,1.3); }
    else { var n=gp==="S"?[0,1,2,3]:[1,2,3]; n.forEach(function(k,i){ pluck(ch.vox[k]+r,tt+i*.014,(gp==="S"?.22:.14),G.L.gtr,1.0); }); }
  }
  if(s===0) pluck(ch.bass+r,t,.3,G.L.gtr,1.8);
  if(s===4 && seq.mood!=="night") pluck(ch.bass+r+(Math.random()<.4?7:0),t,.2,G.L.gtr,1.2);
  // 打击
  if(seq.mood==="day"){ if(s===2||s===6) tok(tt,.2,s===2?820:660,G.L.perc); }
  if(seq.mood==="work"){ if(s===0||s===3||s===4||s===7) tok(tt,s===0?.26:.18,[900,720,820,640][[0,3,4,7].indexOf(s)],G.L.perc); if(s%2===1) shaker(tt,.1,G.L.perc); }
  // 自然声
  if(seq.mood==="night" && Math.random()<.35) cricket(t+rnd(0,sd),.03,G.L.nat);
  if(seq.mood==="day" && Math.random()<.035) chirp(t+rnd(0,sd),.035,G.L.nat);
}
function playing(){ return unlocked && pref.music && !hidden && C && C.state==="running"; }
function pump(){
  if(!playing()) return;
  var ahead=C.currentTime+.6;
  if(seq.next<C.currentTime-.05) seq.next=C.currentTime+.05;
  while(seq.next<ahead){ scheduleStep(seq.step,seq.next); seq.next+=stepDur(); seq.step++; }
}
function applyMood(){
  if(!G) return; var L=MOODS[seq.mood].L;
  Object.keys(L).forEach(function(k){ G.L[k].gain.setTargetAtTime(L[k],C.currentTime,.9); });
}
function startMusic(first){
  if(!G||!C) return;
  G.music.gain.cancelScheduledValues(C.currentTime); G.music.gain.setTargetAtTime(MUSIC_VOL,C.currentTime,first?.9:.25);
  seq.next=C.currentTime+.12; applyMood();
  if(!pumpTimer) pumpTimer=setInterval(pump,100);
  pump();
}
function stopMusic(){
  if(G&&C){ G.music.gain.cancelScheduledValues(C.currentTime); G.music.gain.setTargetAtTime(0,C.currentTime,.08); }
  if(pumpTimer){ clearInterval(pumpTimer); pumpTimer=null; }
}
A.setMood=function(name){ if(!MOODS[name]||seq.mood===name) return; seq.mood=name; seq.prevBell=null; applyMood(); };
A.moodFor=function(view,night){ return night?"night":(view==="process"?"work":"day"); };

/* ================= 音效 ================= */
var S={};
S.tap=function(t){ var g=env(G.sfx,t,.002,.2,.05), o=osc("triangle",1500,t,t+.09); o.frequency.exponentialRampToValueAtTime(900,t+.045); o.connect(g); };
S.nav=function(t,i){ var m=[74,76,79,81,86][(i|0)%5]; bell(m,t,.16,G.sfx,.5); var g=env(G.sfx,t,.002,.1,.03), o=osc("triangle",1800,t,t+.05); o.connect(g); };
S.toggle=function(t,on){ if(on){ bell(86,t,.16,G.sfx,.5); bell(91,t+.07,.16,G.sfx,.7); } else { bell(91,t,.12,G.sfx,.4); bell(81,t+.07,.12,G.sfx,.5); } };
S.pick=function(t){ var g=env(G.sfx,t,.004,.16,.09), o=osc("sine",520,t,t+.12); o.frequency.exponentialRampToValueAtTime(900,t+.07); o.connect(g); };
S.drop=function(t){ var g=env(G.sfx,t,.004,.42,.16), o=osc("sine",520,t,t+.2); o.frequency.exponentialRampToValueAtTime(170,t+.14); o.connect(g);
  var n=noiseSrc(t,.05), lp=filt("lowpass",1400,.7), ng=env(G.sfx,t,.001,.14,.03); chain(n,lp,ng); };
S.chew=function(t,i){
  var f=1700*rnd(.82,1.2);
  [0,.05].forEach(function(dt,k){ var n=noiseSrc(t+dt,.08), bp=filt("bandpass",f*(k?.8:1),1.1), g=env(G.sfx,t+dt,.002,k?.28:.42,.045); chain(n,bp,g); });
  var g2=env(G.sfx,t,.003,.3,.06), o=osc("sine",200*rnd(.9,1.1),t,t+.1); o.frequency.exponentialRampToValueAtTime(110,t+.07); o.connect(g2);
};
S.swallow=function(t){ var g=env(G.sfx,t,.01,.3,.12), o=osc("sine",330,t,t+.16); o.frequency.exponentialRampToValueAtTime(130,t+.11); o.connect(g); bubble(t+.1,260,.12,G.sfx); };
S.mew=function(t,kind){
  if(kind==="happy") meow(t,{f0:520,f1:780,f2:600,dur:.4,vol:.5,a1:650,b1:950,c1:700,a2:1900,b2:2400,c2:1800,breath:.02});
  else if(kind==="chirp"){ [0,.13].forEach(function(dt){ meow(t+dt,{f0:620,f1:900,f2:980,dur:.11,vol:.42,a1:800,b1:1000,c1:1100,a2:2200,b2:2500,c2:2600,vib:9}); }); }
  else meow(t,{f0:600,f1:880,f2:700,dur:.3,vol:.42,a1:700,b1:1000,c1:800,a2:2000,b2:2500,c2:2000});
};
S.hmph=function(t){ meow(t,{f0:420,f1:340,f2:260,dur:.25,vol:.4,a1:500,b1:420,c1:380,a2:1400,b2:1200,c2:1000,breath:.05}); };
S.yawn=function(t){ meow(t,{f0:330,f1:520,f2:260,dur:1.25,vol:.38,a1:420,b1:950,c1:500,a2:1300,b2:1900,c2:1200,vib:4.5,breath:.06}); };
S.rub=function(t,v){ v=v||1; var n=noiseSrc(t,.2), bp=filt("bandpass",rnd(900,1700),.7), g=C.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.12*v,t+.04); g.gain.exponentialRampToValueAtTime(.0001,t+.17); chain(n,bp,g); g.connect(G.sfx); };
S.heart=function(t){ bell(91,t,.12,G.sfx,.8); bell(98,t+.09,.1,G.sfx,.9); };
S.sleep=function(t){ [86,79,74].forEach(function(m,i){ bell(m,t+i*.4,.12,G.sfx,1.8); }); };
S.wake=function(t){ S.mew(t,"chirp"); var g=env(G.sfx,t+.02,.01,.1,.12),o=osc("sine",400,t,t+.2); o.frequency.exponentialRampToValueAtTime(800,t+.12); o.connect(g); };
S.gurgle=function(t){ for(var i=0;i<4;i++) bubble(t+i*rnd(.1,.18),rnd(140,260),.16,G.sfx);
  var n=noiseSrc(t,.7), lp=filt("lowpass",220,.8), g=C.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.12,t+.2); g.gain.exponentialRampToValueAtTime(.0001,t+.65); chain(n,lp,g); g.connect(G.sfx); };
S.poop=function(t){
  var n=noiseSrc(t,.15), lp=filt("lowpass",800,.7), g=env(G.sfx,t,.01,.2,.1); chain(n,lp,g);
  var g2=env(G.sfx,t+.07,.005,.3,.12), o=osc("sine",230,t,t+.3); o.frequency.setValueAtTime(230,t+.07); o.frequency.exponentialRampToValueAtTime(520,t+.19); o.connect(g2);
  bell(91,t+.2,.16,G.sfx,1.0); bell(98,t+.29,.1,G.sfx,1.1);
};
S.collect=function(t){ var g=env(G.sfx,t,.004,.26,.08), o=osc("sine",420,t,t+.1); o.frequency.exponentialRampToValueAtTime(1100,t+.06); o.connect(g);
  bell(79,t+.06,.2,G.sfx,.8); bell(86,t+.14,.2,G.sfx,1.0); bell(91,t+.22,.16,G.sfx,1.2); };
S.wash=function(t,v){ v=v||1; var n=noiseSrc(t,.2), bp=filt("bandpass",800,.9), g=C.createGain();
  bp.frequency.setValueAtTime(rnd(700,1000),t); bp.frequency.linearRampToValueAtTime(rnd(1100,1700),t+.14);
  g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.16*Math.min(1.4,v),t+.04); g.gain.exponentialRampToValueAtTime(.0001,t+.17); chain(n,bp,g); g.connect(G.sfx);
  if(Math.random()<.35) bubble(t+rnd(0,.1),rnd(500,900),.09,G.sfx); };
S.splash=function(t){ for(var i=0;i<3;i++) bubble(t+i*.07,rnd(500,800),.14,G.sfx);
  var n=noiseSrc(t,.3), bp=filt("bandpass",1400,.7), g=env(G.sfx,t,.01,.14,.2); chain(n,bp,g); };
S.dry=function(t){ for(var i=0;i<8;i++){ var s=t+i*.028+rnd(0,.015), n=noiseSrc(s,.04), bp=filt("bandpass",rnd(2400,4200),2), g=env(G.sfx,s,.001,.13,.015); chain(n,bp,g); }
  var g2=env(G.sfx,t,.003,.16,.07), o=osc("sine",230,t,t+.12); o.frequency.exponentialRampToValueAtTime(150,t+.08); o.connect(g2); };
S.hull=function(t){ var n=noiseSrc(t,.03), hp=filt("highpass",2500), g=env(G.sfx,t,.001,.4,.015); chain(n,hp,g);
  var g2=env(G.sfx,t,.001,.22,.05), o=osc("sine",2200,t,t+.08); o.frequency.exponentialRampToValueAtTime(1000,t+.04); o.connect(g2);
  var n2=noiseSrc(t+.02,.12), bp=filt("bandpass",4200,1), g3=env(G.sfx,t+.02,.01,.1,.08); chain(n2,bp,g3); };
S.sort=function(t){ var n=noiseSrc(t,.2), bp=filt("bandpass",600,1.2), g=env(G.sfx,t,.03,.16,.12); bp.frequency.setValueAtTime(600,t); bp.frequency.exponentialRampToValueAtTime(3500,t+.14); chain(n,bp,g);
  var g2=env(G.sfx,t+.13,.002,.14,.04), o=osc("triangle",1100,t,t+.3); o.connect(g2); };
S.crack=function(t,v){ v=v||1; var n=noiseSrc(t,.02), hp=filt("highpass",3800), g=env(G.sfx,t,.001,.34*v,.012); chain(n,hp,g);
  var g2=env(G.sfx,t,.001,.2*v,.03), o=osc("sine",rnd(1300,2100),t,t+.05); o.frequency.exponentialRampToValueAtTime(700,t+.03); o.connect(g2); };
S.step=function(t){ bell(86,t,.2,G.sfx,.9); bell(91,t+.09,.22,G.sfx,1.2); };
S.credit=function(t){ bell(91,t,.3,G.sfx,1.4); bell(86,t+.17,.32,G.sfx,1.8); [98,103,105].forEach(function(m,i){ bell(m,t+.05+i*.05,.07,G.sfx,.7); }); };
S.land=function(t,i){ var m=[86,88,91,93,98][(i|0)%5]; bell(m,t,.1,G.sfx,.5); };
S.pack=function(t){ var n=noiseSrc(t,.2), bp=filt("bandpass",2200,.8), g=env(G.sfx,t,.02,.12,.12); chain(n,bp,g);
  var g2=env(G.sfx,t+.1,.004,.3,.12), o=osc("sine",180,t,t+.4); o.frequency.setValueAtTime(180,t+.1); o.frequency.exponentialRampToValueAtTime(80,t+.2); o.connect(g2); };
S.level=function(t){ [74,79,81,86,88,91].forEach(function(m,i){ bell(m,t+i*.09,.22,G.sfx,i===5?2.4:1.0); }); [98,103,105].forEach(function(m,i){ bell(m,t+.55+i*.07,.07,G.sfx,1.2); }); };
S.share=function(t){ var n=noiseSrc(t,.3), bp=filt("bandpass",500,1), g=env(G.sfx,t,.05,.1,.2); bp.frequency.setValueAtTime(500,t); bp.frequency.exponentialRampToValueAtTime(3000,t+.22); chain(n,bp,g);
  [86,91,93,98].forEach(function(m,i){ bell(m,t+.1+i*.07,.18,G.sfx,.9); }); };
S.gift=function(t){ [79,86,88,91,88,93,98].forEach(function(m,i){ bell(m,t+i*.11,.2,G.sfx,1.3); }); };
S.toast=function(t){ bell(88,t,.09,G.sfx,.4); };
S.night=function(t){ [93,88,81,74].forEach(function(m,i){ bell(m,t+i*.16,.16,G.sfx,1.8); }); cricket(t+.5,.04,G.sfx); cricket(t+.8,.035,G.sfx); };
S.day=function(t){ [74,81,86,91].forEach(function(m,i){ bell(m,t+i*.12,.16,G.sfx,1.4); }); chirp(t+.35,.04,G.sfx); };
S.ship=function(t){ var g=env(G.sfx,t,.003,.5,.16), o=osc("sine",150,t,t+.25); o.frequency.exponentialRampToValueAtTime(55,t+.14); o.connect(g);
  var n=noiseSrc(t,.05), lp=filt("lowpass",1500), g2=env(G.sfx,t,.001,.2,.04); chain(n,lp,g2); S.credit(t+.14); };
S.error=function(t){ [0,.11].forEach(function(dt){ var g=env(G.sfx,t+dt,.004,.2,.07), o=osc("sine",320,t+dt,t+dt+.12); o.frequency.exponentialRampToValueAtTime(250,t+dt+.08); o.connect(g); }); };
S.whoosh=function(t){ var n=noiseSrc(t,.3), bp=filt("bandpass",400,1), g=env(G.sfx,t,.08,.09,.18); bp.frequency.setValueAtTime(400,t); bp.frequency.exponentialRampToValueAtTime(2400,t+.25); chain(n,bp,g); };
S.jump=function(t){ var g=env(G.sfx,t,.008,.3,.3), o=osc("sine",250,t,t+.4); o.frequency.exponentialRampToValueAtTime(640,t+.1); o.frequency.exponentialRampToValueAtTime(380,t+.28);
  var l=osc("sine",22,t,t+.4), lg=C.createGain(); lg.gain.value=26; l.connect(lg); lg.connect(o.frequency); o.connect(g); };
S.thud=function(t){ var g=env(G.sfx,t,.003,.28,.1), o=osc("sine",120,t,t+.15); o.frequency.exponentialRampToValueAtTime(58,t+.1); o.connect(g); };
S.sparkle=function(t){ for(var i=0;i<3;i++) bell(pick([93,98,103,105]),t+i*.06,.08,G.sfx,.8); };
S.boop=function(t){ var g=env(G.sfx,t,.003,.3,.12), o=osc("sine",260,t,t+.16); o.frequency.exponentialRampToValueAtTime(620,t+.05); o.frequency.exponentialRampToValueAtTime(300,t+.13); o.connect(g); };
S.swish=function(t){ var n=noiseSrc(t,.14), bp=filt("bandpass",1400,1.4), g=env(G.sfx,t,.02,.06,.09); bp.frequency.setValueAtTime(900,t); bp.frequency.exponentialRampToValueAtTime(2600,t+.1); chain(n,bp,g); };
S.flutter=function(t){ for(var i=0;i<5;i++){ var s=t+i*.05, n=noiseSrc(s,.03), bp=filt("bandpass",rnd(1800,2600),2), g=env(G.sfx,s,.002,.07,.02); chain(n,bp,g); } };
S.camera=function(t){ var n=noiseSrc(t,.05), hp=filt("highpass",2000), g=env(G.sfx,t,.001,.3,.03); chain(n,hp,g); var n2=noiseSrc(t+.08,.05), hp2=filt("highpass",1500), g2=env(G.sfx,t+.08,.001,.24,.04); chain(n2,hp2,g2); };
S.doorbell=function(t){ bell(88,t,.3,G.sfx,1.2); bell(84,t+.32,.3,G.sfx,1.6); };
S.pay=function(t){ bell(86,t,.22,G.sfx,.9); bell(93,t+.1,.22,G.sfx,1.2); bell(98,t+.2,.18,G.sfx,1.4); };

/* 持续音：呼噜、烘焙嘶嘶声 */
var loops={};
function loopStart(name,build){ if(loops[name]){ var L=loops[name]; L.g.gain.cancelScheduledValues(C.currentTime); L.g.gain.setTargetAtTime(L.peak,C.currentTime,.2); clearTimeout(L.kill); return; } loops[name]=build(); }
function loopStop(name,tc){ var L=loops[name]; if(!L||!C) return; tc=tc||.2; L.g.gain.cancelScheduledValues(C.currentTime); L.g.gain.setTargetAtTime(0,C.currentTime,tc); var ref=L; L.kill=setTimeout(function(){ try{ref.stop();}catch(e){} if(loops[name]===ref) delete loops[name]; },tc*1000*6+60); }
A.purr=function(on){
  if(!sfxReady()) return;
  if(!on){ loopStop("purr",.35); return; }
  loopStart("purr",function(){
    var t=C.currentTime, out=C.createGain(); out.gain.value=0; out.connect(G.sfx); out.gain.setTargetAtTime(.5,t,.4);
    var o=osc("sawtooth",52,t,t+3600), lp=filt("lowpass",420,.8), am=C.createGain(); am.gain.value=.55; var lfo=osc("sine",24,t,t+3600), lg=C.createGain(); lg.gain.value=.45; lfo.connect(lg); lg.connect(am.gain);
    o.connect(lp); lp.connect(am); am.connect(out);
    var n=C.createBufferSource(); n.buffer=G.noise; n.loop=true; n.start(t); var bp=filt("bandpass",260,.9), am2=C.createGain(); am2.gain.value=.5; lg.connect(am2.gain); var ng=C.createGain(); ng.gain.value=.5; chain(n,bp,am2,ng,out);
    return {g:out,peak:.5,stop:function(){ try{o.stop();lfo.stop();n.stop();}catch(e){} out.disconnect(); }};
  });
};
A.roast=function(on){
  if(!sfxReady()) return;
  if(!on){ loopStop("roast",.25); return; }
  loopStart("roast",function(){
    var t=C.currentTime, out=C.createGain(); out.gain.value=0; out.connect(G.sfx); out.gain.setTargetAtTime(.05,t,.3);
    var n=C.createBufferSource(); n.buffer=G.noise; n.loop=true; n.start(t); var hp=filt("highpass",3800,.6); chain(n,hp,out);
    return {g:out,peak:.05,stop:function(){ try{n.stop();}catch(e){} out.disconnect(); }};
  });
};

/* ================= 对外接口 ================= */
var TRIM={tap:1.7,nav:1.4,toggle:1.4,pick:1.9,toast:2.5,drop:1.1,chew:1.1,swallow:1.35,mew:.35,hmph:.43,yawn:.35,rub:2,heart:1.27,sleep:1,wake:.24,gurgle:1.1,poop:.44,collect:1.15,wash:2,splash:1.5,dry:1.95,hull:1.2,sort:.38,crack:1.1,step:1.05,credit:.86,land:1.6,pack:.43,level:1.14,share:1.25,gift:1,night:.86,day:.94,ship:1.03,error:1,whoosh:3.5,jump:1.24,thud:1.18,sparkle:1.26};   // 把各音效的峰值统一到合适的响度（由离线渲染测得）
var lastPlay={};
var MINGAP={wash:95,rub:110,chew:60,tap:40,land:30,crack:25,heart:200,gurgle:600};
function sfxReady(){ return unlocked && pref.sfx && !hidden && C && C.state==="running"; }
A.sfx=function(name,a){
  A.lastSfx=performance.now();
  if(!sfxReady()) return; var f=S[name]; if(!f) return;
  var now=performance.now(), gap=MINGAP[name]||0; if(gap && lastPlay[name] && now-lastPlay[name]<gap) return; lastPlay[name]=now;
  var real=G.sfx, tmp=C.createGain(); tmp.gain.value=TRIM[name]||1; tmp.connect(real); G.sfx=tmp;
  try{ f(C.currentTime+.004,a); }catch(e){ if(window.console) console.warn("sfx",name,e); } finally { G.sfx=real; }
};
A.sfxNames=function(){ return Object.keys(S); };

function unlock(){
  if(!C){
    var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    try{ C=new AC({latencyHint:"interactive"}); }catch(e){ try{ C=new AC(); }catch(e2){ return; } }
    G=buildGraph(C,false); C.onstatechange=function(){ if(C.state==="running" && !unlocked){ ready(); } };
  }
  if(C.state==="suspended"||C.state==="interrupted"){ var p=C.resume(); if(p&&p.then) p.then(function(){ if(C.state==="running") ready(); }).catch(function(){}); }
  if(C.state==="running") ready();
}
function ready(){
  if(unlocked) return; unlocked=true;
  document.body.classList.add("audio-on");
  if(pref.music) startMusic(true);
  subs.forEach(function(f){ try{f();}catch(e){} });
}
["pointerdown","touchend","click","keydown"].forEach(function(ev){
  window.addEventListener(ev,function(){ if(!unlocked||(C&&C.state!=="running"&&!hidden)) unlock(); },true);
});
A.unlock=unlock;

A.setMusic=function(b){ pref.music=!!b; savePref(); if(!unlocked){ unlock(); return; } if(b){ if(!hidden) startMusic(false); } else stopMusic(); };
A.setSfx=function(b){ pref.sfx=!!b; savePref(); if(G&&C){ G.sfx.gain.setTargetAtTime(b?SFX_VOL:0,C.currentTime,.03); if(!b){ loopStop("purr",.05); loopStop("roast",.05); } } else unlock(); };
A.onChange=function(f){ subs.push(f); };
A.state=function(){ return {unlocked:unlocked,ctx:C?C.state:"none",music:pref.music,sfx:pref.sfx,mood:seq.mood,hidden:hidden}; };
A.level=function(){ if(!G) return 0; var d=new Uint8Array(G.an.fftSize); G.an.getByteTimeDomainData(d); var s=0; for(var i=0;i<d.length;i++){ var v=(d[i]-128)/128; s+=v*v; } return Math.sqrt(s/d.length); };

// 切到后台暂停、回来继续
function onVis(){
  hidden=document.hidden;
  if(!C) return;
  if(hidden){ stopMusic(); loopStop("purr",.02); loopStop("roast",.02); try{ C.suspend(); }catch(e){} }
  else if(unlocked){ var p=C.resume(); var go=function(){ if(pref.music) startMusic(false); }; if(p&&p.then) p.then(go).catch(function(){}); else go(); }
}
document.addEventListener("visibilitychange",onVis);
window.addEventListener("pagehide",function(){ hidden=true; if(C){ stopMusic(); try{C.suspend();}catch(e){} } });
window.addEventListener("pageshow",function(){ if(document.hidden===false){ onVis(); } });

/* 通用按钮点击音（有专属音效的元素在 SKIP 里） */
var SEL="button,.btn,.navi,.iconbtn,.chip,.launch-card,.sitem,.coatPick,.accPick,.nestPick,[data-go],[data-order]";
var SKIP="#cherry,#poop,#collectPile,#packBtn,#nightBtn,#inviteBtn,#inviteBtn2,#coInvite,#bNext,#bRecv,#ubOpen,#ubBox,#ubClaim,#dForm,#giftBtn,#submitShip,#confirmRecv,#logiNext,#autoBtn,#friendFeed,.apill button,#galAct,#gmOk,#startBtn,#pickOk,#nameOk,#floatMenu button";
document.addEventListener("pointerdown",function(e){
  if(!sfxReady()) return; var el=e.target.closest&&e.target.closest(SEL); if(!el) return; if(el.matches(SKIP)||el.closest(SKIP)) return;
  if(el.classList.contains("navi")){ var ks=["home","process","ledger","shop","trace","social"]; A.sfx("nav",ks.indexOf(el.dataset.v)); } else A.sfx("tap");
},true);

/* ================= 开关（音乐 / 音效 分开） ================= */
var ICON_MUSIC='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path class="slash" d="M3.5 3.5l17 17"/></svg>';
var ICON_SFX='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.8L13 18.5v-13L7.8 9.5z"/><path d="M16.3 9a4.2 4.2 0 0 1 0 6"/><path d="M18.8 6.5a7.6 7.6 0 0 1 0 11"/><path class="slash" d="M3.5 3.5l17 17"/></svg>';
var pills=[];
A.mountPill=function(host,cls){
  var d=document.createElement("div"); d.className="apill "+(cls||""); d.setAttribute("role","group"); d.setAttribute("aria-label","声音设置");
  d.innerHTML='<button class="ab ab-music" data-nosfx="1" aria-label="背景音乐" title="背景音乐">'+ICON_MUSIC+'</button><button class="ab ab-sfx" data-nosfx="1" aria-label="互动音效" title="互动音效">'+ICON_SFX+'</button><span class="ahint"></span>';
  host.appendChild(d); pills.push(d);
  var hint=d.querySelector(".ahint");
  function flash(t){ hint.textContent=t; hint.classList.add("show"); clearTimeout(hint._t); hint._t=setTimeout(function(){ hint.classList.remove("show"); },1500); }
  d.querySelector(".ab-music").addEventListener("click",function(e){ e.stopPropagation(); var nv=!pref.music; A.setMusic(nv); if(unlocked&&pref.sfx) A.sfx("toggle",nv); flash(nv?"背景音乐 已开":"背景音乐 已关"); });
  d.querySelector(".ab-sfx").addEventListener("click",function(e){ e.stopPropagation(); var nv=!pref.sfx; if(!nv && unlocked) A.sfx("toggle",false); setTimeout(function(){ A.setSfx(nv); if(nv) A.sfx("toggle",true); },nv?0:140); flash(nv?"互动音效 已开":"互动音效 已关"); });
  A.syncPills(); return d;
};
A.syncPills=function(){
  pills.forEach(function(d){
    var m=d.querySelector(".ab-music"), s=d.querySelector(".ab-sfx");
    m.classList.toggle("off",!pref.music); s.classList.toggle("off",!pref.sfx);
    m.setAttribute("aria-pressed",String(pref.music)); s.setAttribute("aria-pressed",String(pref.sfx));
    d.classList.toggle("locked",!unlocked && (pref.music||pref.sfx));
    var h=d.querySelector(".ahint");
    if(!unlocked && (pref.music||pref.sfx)){ h.textContent="轻点任意处开启声音"; h.classList.add("show","first"); } else if(h.classList.contains("first")){ h.classList.remove("show","first"); }
  });
};
subs.push(function(){ A.syncPills(); });

/* ================= 离线渲染（自检：峰值/均方根/是否静音/是否削波） ================= */
A.renderOffline=function(what,secs,arg,opts){
  var sr=22050, oc=new OfflineAudioContext(2,Math.floor(sr*secs),sr);
  var sC=C,sG=G,sSeq=seq,sPref=pref.music; C=oc; G=buildGraph(oc,true); G.music.gain.value=MUSIC_VOL;
  try{
    if(what==="music"){ seq=newSeq(); seq.mood=arg||"day"; var L=MOODS[seq.mood].L; Object.keys(L).forEach(function(k){ G.L[k].gain.value=L[k]; }); while(seq.next<secs-.3){ scheduleStep(seq.step,seq.next); seq.next+=stepDur(); seq.step++; } }
    else { var tmp=C.createGain(); tmp.gain.value=TRIM[what]||1; tmp.connect(G.sfx); G.sfx=tmp; S[what](.05,arg); }
  } finally { C=sC; G=sG; seq=sSeq; }
  return oc.startRendering().then(function(buf){
    var d0=buf.getChannelData(0), d1=buf.getChannelData(1), peak=0,sum=0,nan=0,n=d0.length, dc=0;
    for(var i=0;i<n;i++){ var v=(d0[i]+d1[i])/2; if(v!==v){nan++;continue;} var a=Math.abs(v); if(a>peak) peak=a; sum+=v*v; dc+=v; }
    var out={name:what+(arg!==undefined?":"+arg:""),peak:+peak.toFixed(3),rms:+Math.sqrt(sum/n).toFixed(4),nan:nan,dc:+(dc/n).toFixed(5),secs:secs};
    if(opts&&opts.pcm){ var pcm=new Int16Array(n); for(var k=0;k<n;k++){ var x=(d0[k]+d1[k])/2; pcm[k]=Math.max(-32768,Math.min(32767,Math.round(x*32767*.95))); } var bytes=new Uint8Array(pcm.buffer), s="",CH=8192; for(var p=0;p<bytes.length;p+=CH){ s+=String.fromCharCode.apply(null,bytes.subarray(p,p+CH)); } out.b64=btoa(s); out.sr=sr; }
    return out;
  });
};
})();
