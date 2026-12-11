
// ---------- 猫窝场景：高保真分层绘制（纵深 / 光影 / 氛围 / 印尼咖啡园元素） ----------
const NESTS = {
  tree:{name:"树上咖啡屋", desc:"遮荫树上的藤编吊篮小屋 · 清晨光"},
  drying:{name:"竹晒台猫窝", desc:"竹编晒豆棚与架高晒床 · 午后光"},
  volcano:{name:"火山脚下咖啡园", desc:"火山石砌圆窝 · 清晨薄雾与火山"},
  moon:{name:"月光树洞", desc:"夜行主题：古树洞里的暖光窝"},
  batik:{name:"巴迪克花纹小屋", desc:"蜡染纹样的 Joglo 式凉亭"}
};
let SCENESEQ = 0;
const f1 = n => (+n).toFixed(1);

// 单片咖啡叶：从 (x,y) 沿 -y 方向生长，带中脉与侧脉、叶面高光
function coffeeLeaf(x,y,rot,len,fill,vein,hi){
  const w = len*0.34;
  let o = '<g transform="translate('+f1(x)+' '+f1(y)+') rotate('+f1(rot)+')">';
  o += '<path d="M0 0 C '+f1(w)+' '+f1(-len*.22)+' '+f1(w*.9)+' '+f1(-len*.72)+' 0 '+f1(-len)+' C '+f1(-w*.9)+' '+f1(-len*.72)+' '+f1(-w)+' '+f1(-len*.22)+' 0 0Z" fill="'+fill+'"/>';
  if(hi) o += '<path d="M0 '+f1(-len*.08)+' C '+f1(-w*.55)+' '+f1(-len*.3)+' '+f1(-w*.5)+' '+f1(-len*.66)+' 0 '+f1(-len*.92)+' C '+f1(-w*.1)+' '+f1(-len*.6)+' '+f1(-w*.12)+' '+f1(-len*.3)+' 0 '+f1(-len*.08)+'Z" fill="'+hi+'" opacity=".28"/>';
  o += '<path d="M0 '+f1(-len*.04)+' Q '+f1(len*.02)+' '+f1(-len*.5)+' 0 '+f1(-len*.94)+'" stroke="'+vein+'" stroke-width="'+f1(Math.max(.7,len*.022))+'" opacity=".6" fill="none"/>';
  o += '<g stroke="'+vein+'" stroke-width="'+f1(Math.max(.45,len*.012))+'" opacity=".38" fill="none">';
  [0.28,0.46,0.64].forEach(t=>{ o += '<path d="M0 '+f1(-len*t)+' Q '+f1(w*.55)+' '+f1(-len*(t+.07))+' '+f1(w*.72)+' '+f1(-len*(t+.16))+'"/>';
    o += '<path d="M0 '+f1(-len*t)+' Q '+f1(-w*.55)+' '+f1(-len*(t+.07))+' '+f1(-w*.72)+' '+f1(-len*(t+.16))+'"/>'; });
  o += '</g></g>';
  return o;
}
function cherryCluster(x,y,s,id,n){
  let o = '<g transform="translate('+f1(x)+' '+f1(y)+') scale('+s+')">';
  const pts = [[-5,2],[4,0],[0,8],[8,7],[-8,9],[3,14]];
  for(let i=0;i<(n||5);i++){ const p=pts[i]; o += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.4" fill="url(#'+id+'chy)"/><circle cx="'+(p[0]-1.4)+'" cy="'+(p[1]-1.5)+'" r="1.3" fill="#fff" opacity=".6"/>'; }
  return o+'</g>';
}
// 咖啡树枝：弧形枝条 + 对生叶片 + 果簇
function coffeeBranch(x,y,rot,s,id,night,seed,len){
  len = len||170;
  let o = '<g class="sway" transform="translate('+f1(x)+' '+f1(y)+') rotate('+rot+') scale('+s+')" style="transform-box:fill-box;transform-origin:0% 50%">';
  o += '<path d="M0 0 C '+f1(len*.3)+' -10 '+f1(len*.7)+' -14 '+len+' -6" stroke="url(#'+id+(night?"bkD":"bk")+')" stroke-width="6" fill="none" stroke-linecap="round"/>';
  const n = Math.round(len/26);
  for(let i=0;i<n;i++){
    const t=(i+.5)/n, bx=t*len, by=-10*Math.sin(t*Math.PI)-2;
    const fill = night? "url(#"+id+"lfD)" : ((i+seed)%2? "url(#"+id+"lfA)" : "url(#"+id+"lfB)");
    const vein = night? "#34543a" : "#d4e8a4";
    const hi = night? null : "#e6f2b8";
    const L = 46 + ((i*7+seed*3)%3)*9;
    o += coffeeLeaf(bx, by, -62 + (i%2)*8, L, fill, vein, hi);
    o += coffeeLeaf(bx, by, 62 - (i%2)*8, L*.92, night? fill : "url(#"+id+"lfB)", vein, hi);
    if(i>0 && i<n-1 && (i+seed)%2===0) o += cherryCluster(bx+2, by+4, .95, id, 5);
  }
  return o+'</g>';
}
// 香蕉叶
function bananaLeaf(x,y,rot,s,id,night){
  let o = '<g transform="translate('+f1(x)+' '+f1(y)+') rotate('+rot+') scale('+s+')">';
  o += '<path d="M0 0 C 22 -60 40 -150 26 -250 C 50 -160 46 -70 14 0Z" fill="'+(night?"url(#"+id+"bnD)":"url(#"+id+"bn)")+'"/>';
  o += '<path d="M0 0 C -22 -60 -40 -150 -26 -250 C -50 -160 -46 -70 -14 0Z" fill="'+(night?"url(#"+id+"bnD)":"url(#"+id+"bn2)")+'"/>';
  o += '<path d="M0 0 C 2 -80 2 -160 0 -250" stroke="'+(night?"#3a5a3c":"#d6e8a0")+'" stroke-width="3.5" opacity=".65" fill="none"/>';
  o += '<g stroke="'+(night?"#1f3324":"#2a5228")+'" stroke-width="1.1" opacity=".35">';
  for(let i=1;i<10;i++){ const yy=-i*24; o += '<path d="M0 '+yy+' Q 20 '+(yy-4)+' '+(40-i*1.6)+' '+(yy-14)+'"/><path d="M0 '+yy+' Q -20 '+(yy-4)+' '+(-40+i*1.6)+' '+(yy-14)+'"/>'; }
  o += '</g></g>';
  return o;
}
function grassTuft(x,y,s,col){
  let o = '<g transform="translate('+x+' '+y+') scale('+s+')" stroke="'+col+'" fill="none" stroke-linecap="round" stroke-width="2.2">';
  [-22,-12,-4,5,14,24].forEach((a,i)=>{ o += '<path d="M0 0 Q '+(a*.4)+' '+(-14-i%3*4)+' '+a+' '+(-22-(i%2)*8)+'"/>'; });
  return o+'</g>';
}
function plantation(y, rows, colA, colB, night){
  let o = '';
  for(let r=0;r<rows;r++){
    const yy = y + r*26, sc = .5 + r*.2;
    o += '<path d="M0 '+(yy+12)+' Q 195 '+(yy-6)+' 390 '+(yy+12)+' L390 '+(yy+26)+' Q195 '+(yy+8)+' 0 '+(yy+26)+'Z" fill="'+(r%2?colA:colB)+'"/>';
    for(let i=0;i<13;i++){
      const x = 6 + i*30 + (r%2)*14;
      o += '<ellipse cx="'+x+'" cy="'+(yy+8)+'" rx="'+(11*sc)+'" ry="'+(8*sc)+'" fill="'+(i%3?colB:colA)+'"/>';
      o += '<ellipse cx="'+(x-3*sc)+'" cy="'+(yy+5)+'" rx="'+(5*sc)+'" ry="'+(3*sc)+'" fill="'+(night?"#3a5a3a":"#9cc46a")+'" opacity=".45"/>';
      if(r>1 && i%3===0) o += '<circle cx="'+(x+3)+'" cy="'+(yy+8)+'" r="1.6" fill="#d9483a" opacity=".75"/>';
    }
  }
  return o;
}
function treeTrunk(x, top, bottom, w, id, night, lean){
  lean = lean||0;
  let o = '<path d="M'+(x-w)+' '+bottom+' C '+(x-w*.8+lean)+' '+(bottom-200)+' '+(x-w*.6)+' '+(top+120)+' '+(x-w*.5+lean)+' '+top+' L'+(x+w*.5+lean)+' '+(top-6)+' C '+(x+w*.7)+' '+(top+120)+' '+(x+w*.9)+' '+(bottom-200)+' '+(x+w)+' '+bottom+'Z" fill="url(#'+id+(night?"bkD":"bk")+')"/>';
  o += '<g stroke="'+(night?"#120c09":"#4a2f1c")+'" fill="none" opacity=".38">';
  o += '<path d="M'+(x-w*.35)+' '+(top+20)+' C '+(x-w*.4)+' '+(top+200)+' '+(x-w*.55)+' '+(bottom-100)+' '+(x-w*.6)+' '+(bottom-10)+'" stroke-width="2.2"/>';
  o += '<path d="M'+(x+w*.2)+' '+(top+40)+' C '+(x+w*.25)+' '+(top+220)+' '+(x+w*.4)+' '+(bottom-120)+' '+(x+w*.45)+' '+(bottom-20)+'" stroke-width="1.6"/>';
  o += '<path d="M'+(x-w*.05)+' '+(top+120)+' C '+(x-w*.1)+' '+(top+300)+' '+(x-w*.1)+' '+(bottom-160)+' '+(x-w*.15)+' '+(bottom-40)+'" stroke-width="1.2"/>';
  o += '</g>';
  o += '<path d="M'+(x+w*.55)+' '+(top+10)+' C '+(x+w*.75)+' '+(top+150)+' '+(x+w*.85)+' '+(bottom-150)+' '+(x+w*.95)+' '+(bottom)+'" stroke="'+(night?"#6a5a70":"#d8a870")+'" stroke-width="3" opacity="'+(night?.18:.35)+'" fill="none"/>';
  return o;
}
// 藤编纹理
function weaveLines(id, stroke){
  return '';
}

function nestSVG(nest, night, theme){
  if(theme===undefined && typeof S!=="undefined") theme = S.bg;
  const W=390,H=844, id="s"+(SCENESEQ++)+"_";
  const customTheme = !!(theme && theme!=="origin" && BGTHEMES[theme]);
  const isNight = themeIsNight(theme, night, nest);
  const morning = nest==="volcano" || nest==="tree";
  const sunX = nest==="volcano"? 306 : 316, sunY = morning? 160 : 118;
  const U = n => "url(#"+id+n+")";
  let d = '<defs>';
  if(isNight) d += '<linearGradient id="'+id+'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1430"/><stop offset=".45" stop-color="#222c56"/><stop offset=".8" stop-color="#464066"/><stop offset="1" stop-color="#665264"/></linearGradient>';
  else if(morning) d += '<linearGradient id="'+id+'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86b4d4"/><stop offset=".35" stop-color="#c9dee4"/><stop offset=".62" stop-color="#f6e2c4"/><stop offset="1" stop-color="#f8d6a6"/></linearGradient>';
  else d += '<linearGradient id="'+id+'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62aad6"/><stop offset=".45" stop-color="#b2d9ea"/><stop offset=".8" stop-color="#e6eede"/><stop offset="1" stop-color="#f6ecd6"/></linearGradient>';
  d += '<radialGradient id="'+id+'sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe8" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe9b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>'
   + '<radialGradient id="'+id+'moon" cx="40%" cy="38%" r="65%"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#e2d4a2"/></radialGradient>'
   + '<filter id="'+id+'blur6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>'
   + '<filter id="'+id+'blur3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>'
   + '<filter id="'+id+'blur14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>'
   + '<filter id="'+id+'grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>'
   + '<pattern id="'+id+'wv" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><path d="M0 4.5 Q2.25 1 4.5 4.5 T9 4.5" stroke="#6e4e26" stroke-width="1.1" fill="none" opacity=".45"/><path d="M4.5 0 v9" stroke="#f3dca8" stroke-width=".8" opacity=".35"/></pattern>'
   + '<pattern id="'+id+'wv2" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0 L7 7 M7 0 L0 7" stroke="#6a5020" stroke-width=".7" opacity=".35"/></pattern>'
   + '<linearGradient id="'+id+'bk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#452c1b"/><stop offset=".35" stop-color="#7a5234"/><stop offset=".6" stop-color="#8e6340"/><stop offset="1" stop-color="#4a301d"/></linearGradient>'
   + '<linearGradient id="'+id+'bkD" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a120e"/><stop offset=".4" stop-color="#3a2920"/><stop offset=".65" stop-color="#44312a"/><stop offset="1" stop-color="#18110d"/></linearGradient>'
   + '<linearGradient id="'+id+'lfA" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2c5529"/><stop offset="1" stop-color="#74a64e"/></linearGradient>'
   + '<linearGradient id="'+id+'lfB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#224a24"/><stop offset="1" stop-color="#528a3e"/></linearGradient>'
   + '<linearGradient id="'+id+'lfD" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#12241a"/><stop offset="1" stop-color="#2a4830"/></linearGradient>'
   + '<linearGradient id="'+id+'bn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c7634"/><stop offset=".5" stop-color="#6caa4c"/><stop offset="1" stop-color="#2c5c27"/></linearGradient>'
   + '<linearGradient id="'+id+'bn2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#32652d"/><stop offset=".5" stop-color="#58923e"/><stop offset="1" stop-color="#244c22"/></linearGradient>'
   + '<linearGradient id="'+id+'bnD" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#162c1b"/><stop offset=".5" stop-color="#284628"/><stop offset="1" stop-color="#112216"/></linearGradient>'
   + '<radialGradient id="'+id+'chy" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#f26c5a"/><stop offset=".5" stop-color="#cf3329"/><stop offset="1" stop-color="#861c18"/></radialGradient>'
   + '<linearGradient id="'+id+'wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c08a58"/><stop offset=".5" stop-color="#9c6a40"/><stop offset="1" stop-color="#6e4628"/></linearGradient>'
   + '<linearGradient id="'+id+'wdD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4a34"/><stop offset="1" stop-color="#3a261a"/></linearGradient>'
   + '<linearGradient id="'+id+'rattan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8c68c"/><stop offset=".5" stop-color="#c9a062"/><stop offset="1" stop-color="#8a6636"/></linearGradient>'
   + '<linearGradient id="'+id+'bamboo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a7a3a"/><stop offset=".35" stop-color="#d8c880"/><stop offset=".6" stop-color="#c4b268"/><stop offset="1" stop-color="#76662e"/></linearGradient>'
   + '<linearGradient id="'+id+'thatch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0c080"/><stop offset=".55" stop-color="#b8955a"/><stop offset="1" stop-color="#7e6232"/></linearGradient>'
   + '<linearGradient id="'+id+'tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c06a44"/><stop offset=".6" stop-color="#9a4c30"/><stop offset="1" stop-color="#6e331c"/></linearGradient>'
   + '<linearGradient id="'+id+'roofD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3020"/><stop offset="1" stop-color="#341a10"/></linearGradient>'
   + '<radialGradient id="'+id+'warm" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#ffd98a" stop-opacity=".95"/><stop offset="1" stop-color="#ff9f3a" stop-opacity="0"/></radialGradient>'
   + '<radialGradient id="'+id+'glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3c0" stop-opacity="1"/><stop offset=".4" stop-color="#ffd27a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>'
   + '<linearGradient id="'+id+'ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".5"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient>'
   + '<linearGradient id="'+id+'ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(isNight?"#2a382a":"#7ea055")+'"/><stop offset=".55" stop-color="'+(isNight?"#22301f":"#648a42")+'"/><stop offset="1" stop-color="'+(isNight?"#162016":"#43632e")+'"/></linearGradient>'
   + '<linearGradient id="'+id+'plat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(isNight?"#7a5c42":"#e0b682")+'"/><stop offset="1" stop-color="'+(isNight?"#4e3a2a":"#aa7a4a")+'"/></linearGradient>'
   + '<linearGradient id="'+id+'platS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(isNight?"#4a3628":"#9a6a40")+'"/><stop offset="1" stop-color="'+(isNight?"#2c2018":"#64401f")+'"/></linearGradient>'
   + '<radialGradient id="'+id+'cush" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="'+(isNight?"#8a6a4e":"#f6e4c6")+'"/><stop offset="1" stop-color="'+(isNight?"#5a4232":"#d2aa7a")+'"/></radialGradient>'
   + '<linearGradient id="'+id+'stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(isNight?"#5e5a64":"#9a9690")+'"/><stop offset="1" stop-color="'+(isNight?"#34323a":"#56524e")+'"/></linearGradient>'
   + '<linearGradient id="'+id+'volc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(isNight?"#2a2f4a":"#7c8aa2")+'"/><stop offset="1" stop-color="'+(isNight?"#1c2038":"#b3bcb4")+'"/></linearGradient>'
   + '<pattern id="'+id+'batik" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#7a4a26"/><g fill="none" stroke="#e9cf9a" stroke-width="1.3"><circle cx="18" cy="18" r="7"/><circle cx="18" cy="18" r="3"/><path d="M0 0 Q9 9 0 18 Q-9 9 0 0Z"/><path d="M36 0 Q45 9 36 18 Q27 9 36 0Z"/><path d="M0 36 Q9 27 18 36 Q9 45 0 36Z"/></g><g fill="#e9cf9a"><circle cx="18" cy="18" r="1.2"/><circle cx="0" cy="0" r="1.5"/><circle cx="36" cy="36" r="1.5"/></g><g fill="#c8553d" opacity=".85"><circle cx="18" cy="0" r="1.6"/><circle cx="18" cy="36" r="1.6"/><circle cx="0" cy="18" r="1.6"/><circle cx="36" cy="18" r="1.6"/></g></pattern>'
   + '<pattern id="'+id+'batikD" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#3e2616"/><g fill="none" stroke="#a88a58" stroke-width="1.3"><circle cx="18" cy="18" r="7"/><circle cx="18" cy="18" r="3"/></g></pattern>'
   + '<radialGradient id="'+id+'vig" cx="50%" cy="45%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="'+(isNight?"#050814":"#2a1a0c")+'" stop-opacity="'+(isNight?.45:.24)+'"/></radialGradient>'
   + (customTheme? themeDefs(theme, id) : '')
   + '</defs>';

  let s = '<svg class="nest-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">' + d;
  if(customTheme){
    s += themeBg(theme, id, nest);
  } else {
  s += '<rect width="'+W+'" height="'+H+'" fill="'+U("sky")+'"/>';

  // ---- 天体 ----
  if(isNight){
    s += '<circle cx="300" cy="140" r="96" fill="'+U("glow")+'" opacity=".32"/>';
    s += '<circle cx="300" cy="140" r="32" fill="'+U("moon")+'"/>';
    s += '<circle cx="290" cy="132" r="5" fill="#d9cca0" opacity=".5"/><circle cx="310" cy="150" r="3.5" fill="#d9cca0" opacity=".45"/><circle cx="306" cy="128" r="2.4" fill="#d9cca0" opacity=".4"/>';
    for(let i=0;i<44;i++){ const x=(i*83+17)%W, y=50+(i*47)%300; s+='<circle class="star" cx="'+x+'" cy="'+y+'" r="'+(i%4?0.8:1.5)+'" fill="#fff" opacity="'+(0.35+(i%5)*.13)+'"/>'; }
  } else {
    s += '<circle cx="'+sunX+'" cy="'+sunY+'" r="140" fill="'+U("sun")+'"/>';
    s += '<circle cx="'+sunX+'" cy="'+sunY+'" r="28" fill="#fffaf0" opacity=".95"/>';
    s += '<g fill="#fff" opacity="'+(morning?.6:.78)+'" filter="'+U("blur3")+'"><ellipse cx="80" cy="128" rx="50" ry="12"/><ellipse cx="112" cy="120" rx="30" ry="12"/><ellipse cx="60" cy="136" rx="34" ry="8"/><ellipse cx="222" cy="214" rx="44" ry="8"/><ellipse cx="242" cy="208" rx="26" ry="8"/></g>';
  }

  // ---- 远山 ----
  if(nest==="volcano"){
    s += '<path d="M118 430 L252 196 L272 210 L294 192 L334 246 L424 430Z" fill="'+U("volc")+'"/>';
    s += '<path d="M252 196 L196 290 Q 220 280 236 296 Q 250 276 262 292 L300 250 L294 192 L272 210Z" fill="'+(isNight?"#3a3f60":"#c9b9ae")+'" opacity=".0"/>';
    s += '<path d="M252 196 L272 210 L294 192 L286 224 L262 220Z" fill="'+(isNight?"#4a4f6a":"#f0f2ee")+'" opacity=".9"/>';
    if(!isNight) s += '<path d="M270 214 C 262 190 278 180 270 156 C 286 176 278 196 288 206Z" fill="#fff" opacity=".6" filter="'+U("blur3")+'"/>';
    s += '<path d="M252 196 L170 360 L200 350 L214 366 L240 340Z" fill="#fff" opacity="'+(isNight?.04:.16)+'"/>';
    s += '<path d="M-20 450 L84 290 L196 450Z" fill="'+(isNight?"#262b46":"#93a6aa")+'" opacity=".9"/>';
    s += '<path d="M-20 470 Q100 404 220 446 T420 436 L420 560 L-20 560Z" fill="'+(isNight?"#22283f":"#86a090")+'" opacity=".92"/>';
  } else {
    s += '<path d="M-20 404 Q60 330 140 382 T300 362 T420 352 L420 560 L-20 560Z" fill="'+(isNight?"#232a46":"#a6c0b2")+'" opacity=".8"/>';
    s += '<path d="M-20 444 Q90 382 200 428 T420 412 L420 560 L-20 560Z" fill="'+(isNight?"#1f2a3a":"#84a688")+'" opacity=".88"/>';
  }
  s += '<ellipse cx="195" cy="'+(nest==="volcano"?446:430)+'" rx="240" ry="'+(nest==="volcano"?28:16)+'" fill="'+(isNight?"#9aa0c0":"#fff8ee")+'" opacity="'+(nest==="volcano"?.62:.42)+'" filter="'+U("blur6")+'"/>';

  // ---- 中景：咖啡园 ----
  s += '<rect x="0" y="446" width="'+W+'" height="398" fill="'+U("ground")+'"/>';
  s += plantation(456, 5, isNight?"#243426":"#6f9448", isNight?"#1d2b20":"#5d823e", isNight);
  // 地面明暗
  s += '<ellipse cx="195" cy="600" rx="240" ry="70" fill="'+(isNight?"#3a4a60":"#fff0c0")+'" opacity="'+(isNight?.06:.16)+'" filter="'+U("blur14")+'"/>';
  s += '<ellipse cx="195" cy="800" rx="260" ry="90" fill="#000" opacity=".16" filter="'+U("blur14")+'"/>';

  }

  // ---- 各猫窝主体 ----
  if(nest==="tree"){
    s += treeTrunk(44, 110, 844, 36, id, isNight, 8);
    // 横枝
    s += '<path d="M60 286 C 150 256 270 250 400 266 L400 296 C 270 284 160 292 76 320Z" fill="'+U(isNight?"bkD":"bk")+'"/>';
    s += '<path d="M80 292 C 170 270 280 264 396 276" stroke="'+(isNight?"#6a5a70":"#c89868")+'" stroke-width="3" opacity=".35" fill="none"/>';
    s += '<path d="M52 210 C 26 176 14 150 -10 128 L4 110 C 30 130 50 158 80 196Z" fill="'+U(isNight?"bkD":"bk")+'"/>';
    // 藤编吊篮小屋（右侧，部分在猫身后）
    const bx=300, by=372;
    s += '<g stroke="#7a5a32" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M'+(bx-62)+' 276 Q '+(bx-72)+' 310 '+(bx-60)+' '+(by-64)+'"/><path d="M'+(bx+58)+' 280 Q '+(bx+72)+' 312 '+(bx+60)+' '+(by-64)+'"/><path d="M'+bx+' 272 L '+bx+' '+(by-150)+'"/></g>';
    // 茅草顶
    s += '<path d="M'+(bx-100)+' '+(by-52)+' C '+(bx-70)+' '+(by-120)+' '+(bx-30)+' '+(by-160)+' '+bx+' '+(by-168)+' C '+(bx+30)+' '+(by-160)+' '+(bx+70)+' '+(by-120)+' '+(bx+100)+' '+(by-52)+' Q '+bx+' '+(by-26)+' '+(bx-100)+' '+(by-52)+'Z" fill="'+U("thatch")+'"/>';
    s += '<g stroke="#6e5226" stroke-width="1.1" opacity=".45" fill="none">';
    for(let i=-8;i<=8;i++) s += '<path d="M'+(bx+i*1.6)+' '+(by-164)+' Q '+(bx+i*6.5)+' '+(by-100)+' '+(bx+i*12)+' '+(by-44+Math.abs(i)*.8)+'"/>';
    s += '</g>';
    s += '<path d="M'+(bx-70)+' '+(by-120)+' Q '+bx+' '+(by-150)+' '+(bx+60)+' '+(by-126)+'" stroke="#f4dca0" stroke-width="6" opacity=".25" fill="none" filter="'+U("blur3")+'"/>';
    s += '<path d="M'+(bx-100)+' '+(by-52)+' Q '+bx+' '+(by-26)+' '+(bx+100)+' '+(by-52)+'" stroke="#6a4e22" stroke-width="5" fill="none"/>';
    // 篮身
    const body = 'M'+(bx-90)+' '+(by-44)+' C '+(bx-94)+' '+(by+50)+' '+(bx-56)+' '+(by+112)+' '+bx+' '+(by+114)+' C '+(bx+56)+' '+(by+112)+' '+(bx+94)+' '+(by+50)+' '+(bx+90)+' '+(by-44)+'Z';
    s += '<path d="'+body+'" fill="'+U("rattan")+'"/>';
    s += '<path d="'+body+'" fill="'+U("wv")+'"/>';
    s += '<path d="M'+(bx+30)+' '+(by-30)+' C '+(bx+80)+' '+(by+10)+' '+(bx+76)+' '+(by+80)+' '+(bx+20)+' '+(by+110)+' C '+(bx+70)+' '+(by+80)+' '+(bx+70)+' '+(by+10)+' '+(bx+30)+' '+(by-30)+'Z" fill="#5a3e1c" opacity=".25"/>';
    s += '<g stroke="#6e4e26" stroke-width="2" opacity=".5" fill="none">';
    for(let i=1;i<5;i++){ const yy=by-44+i*30; s += '<path d="M'+(bx-90+i*2)+' '+yy+' Q '+bx+' '+(yy+18)+' '+(bx+90-i*2)+' '+yy+'"/>'; }
    s += '</g>';
    // 圆入口
    s += '<ellipse cx="'+bx+'" cy="'+(by+26)+'" rx="38" ry="44" fill="#7a5a32"/>';
    s += '<ellipse cx="'+bx+'" cy="'+(by+28)+'" rx="32" ry="38" fill="#2a1a10"/>';
    s += '<ellipse cx="'+bx+'" cy="'+(by+36)+'" rx="24" ry="28" fill="'+U("warm")+'"/>';
    s += '<ellipse cx="'+bx+'" cy="'+(by-44)+'" rx="92" ry="9" fill="#b8905a"/>';
    // 挂着的小灯笼
    s += '<path d="M'+(bx-104)+' '+(by-50)+' v22" stroke="#6a4e22" stroke-width="1.5"/><rect x="'+(bx-112)+'" y="'+(by-28)+'" width="16" height="22" rx="6" fill="#f2b45a"/><rect x="'+(bx-112)+'" y="'+(by-28)+'" width="16" height="22" rx="6" fill="'+U("glow")+'" opacity=".6"/><circle cx="'+(bx-104)+'" cy="'+(by-17)+'" r="22" fill="'+U("glow")+'" opacity=".45"/>';
    // 咖啡枝
    s += coffeeBranch(-16, 196, -4, 0.85, id, isNight, 1, 170);
    s += coffeeBranch(404, 470, 190, .9, id, isNight, 2, 150);
  }
  if(nest==="moon"){
    s += treeTrunk(70, 50, 844, 64, id, true, 6);
    s += '<path d="M96 236 C 180 200 280 194 400 208 L400 244 C 290 234 190 246 112 276Z" fill="'+U("bkD")+'"/>';
    s += '<path d="M110 240 C 200 216 300 210 396 218" stroke="#7a6a86" stroke-width="2.5" opacity=".25" fill="none"/>';
    s += '<path d="M34 190 C 8 156 -10 136 -30 118 L-12 100 C 10 120 40 150 66 176Z" fill="'+U("bkD")+'"/>';
    // 树洞
    s += '<ellipse cx="72" cy="604" rx="54" ry="92" fill="#4a3426"/>';
    s += '<ellipse cx="72" cy="608" rx="46" ry="82" fill="#100a07"/>';
    s += '<ellipse cx="72" cy="622" rx="34" ry="62" fill="#3a2416"/>';
    s += '<ellipse cx="72" cy="640" rx="24" ry="42" fill="'+U("warm")+'"/>';
    s += '<ellipse cx="72" cy="700" rx="60" ry="16" fill="'+U("warm")+'" opacity=".5"/>';
    // 藤蔓
    s += '<g stroke="#243e28" stroke-width="2.2" fill="none"><path d="M336 214 Q 330 320 340 430"/><path d="M366 212 Q 374 300 362 390"/></g>';
    for(let i=0;i<5;i++) s += coffeeLeaf(336, 290+i*30, 180+(i%2?24:-24), 34, U("lfD"), "#3a5a3c");
    s += coffeeBranch(-20, 214, 12, 1.25, id, true, 1, 190);
    s += coffeeBranch(410, 300, 172, 1.05, id, true, 2, 170);
    for(let i=0;i<12;i++){ const x=140+((i*53)%240), y=430+((i*37)%210); s += '<circle class="firefly" cx="'+x+'" cy="'+y+'" r="8" fill="'+U("glow")+'" style="animation-delay:'+(i*.5)+'s"/><circle class="firefly" cx="'+x+'" cy="'+y+'" r="2" fill="#fbf6b0" style="animation-delay:'+(i*.5)+'s"/>'; }
  }
  if(nest==="drying"){
    // 竹柱
    [26,112,280,364].forEach(x=>{
      s += '<rect x="'+(x-7)+'" y="318" width="14" height="340" rx="6" fill="'+U("bamboo")+'"/>';
      s += '<g stroke="#6e6028" stroke-width="1.6" opacity=".6">' + [372,432,492,552,612].map(y=>'<path d="M'+(x-7)+' '+y+' h14"/>').join("") + '</g>';
    });
    // 茅草屋顶（实心）
    s += '<path d="M-8 344 L195 206 L398 344 L384 362 Q290 340 195 336 Q100 340 6 362Z" fill="'+U("thatch")+'"/>';
    s += '<path d="M-8 344 L195 206 L398 344 L392 350 L195 214 L-2 350Z" fill="#f2d89a" opacity=".35"/>';
    s += '<path d="M6 362 Q100 340 195 336 Q290 340 384 362 L384 368 Q290 346 195 342 Q100 346 6 368Z" fill="#6e5226" opacity=".55"/>';
    s += '<path d="M30 318 L195 224 L360 318" stroke="#f4dca0" stroke-width="8" opacity=".22" fill="none" filter="'+U("blur3")+'"/>';
    s += '<g stroke="#6e5226" stroke-width="1.1" opacity=".42">';
    for(let i=0;i<30;i++){ const x=4+i*13.2; const yy = 330 - (1-Math.abs(x-195)/199)*112; s += '<path d="M'+f1(x)+' '+f1(yy+4)+' l'+(x<195?5:-5)+' 16"/>'; }
    s += '</g>';
    s += '<path d="M10 352 L195 240 L380 352" stroke="#6a4e22" stroke-width="3" fill="none" opacity=".6"/>';
    s += '<rect x="14" y="350" width="362" height="11" rx="4" fill="'+U("bamboo")+'"/>';
    // 屋脊装饰
    s += '<circle cx="195" cy="212" r="6" fill="#8a6a3a"/>';
    // 悬挂竹匾
    [[62,392],[330,400]].forEach((p,k)=>{
      s += '<g transform="translate('+p[0]+' '+p[1]+')"><path d="M-16 0 L0 -22 L16 0" stroke="#8a6a3e" stroke-width="1.6" fill="none"/><ellipse cx="0" cy="10" rx="34" ry="12" fill="'+U("rattan")+'"/><ellipse cx="0" cy="10" rx="34" ry="12" fill="'+U("wv2")+'"/><ellipse cx="0" cy="7" rx="27" ry="8" fill="#7a5632"/>';
      for(let i=0;i<7;i++) s += '<ellipse cx="'+(-20+i*6.6)+'" cy="'+(5+(i%2)*3)+'" rx="3.6" ry="2.4" fill="'+(i%3?"#d9b27a":"#b98a55")+'"/>';
      s += '</g>';
    });
    // 右侧架高晒床
    s += '<g transform="translate(262 512)"><path d="M-4 20 L140 20 L146 34 L-10 34Z" fill="'+U("bamboo")+'"/><path d="M0 20 L136 20 L134 12 L2 12Z" fill="#8a6a3a"/>';
    for(let i=0;i<15;i++) s += '<ellipse cx="'+(8+i*8.6)+'" cy="'+(15-(i%3)*2)+'" rx="4.4" ry="2.8" fill="'+(i%3?"#d2a874":"#a87c4c")+'"/>';
    s += '<rect x="8" y="34" width="9" height="96" fill="'+U("bamboo")+'"/><rect x="120" y="34" width="9" height="96" fill="'+U("bamboo")+'"/><rect x="14" y="80" width="110" height="6" fill="'+U("bamboo")+'" opacity=".8"/></g>';
    // 左侧竹筐
    s += '<g transform="translate(44 600)"><path d="M-26 -20 L26 -20 L20 26 L-20 26Z" fill="'+U("rattan")+'"/><path d="M-26 -20 L26 -20 L20 26 L-20 26Z" fill="'+U("wv")+'"/>';
    for(let i=0;i<6;i++) s += '<circle cx="'+(-16+i*6.4)+'" cy="'+(-22-(i%2)*4)+'" r="5" fill="'+U("chy")+'"/>';
    s += '</g>';
    s += coffeeBranch(-24, 470, 6, .95, id, isNight, 3, 150);
  }
  if(nest==="volcano"){
    // 火山石砌圆窝（猫身后右侧）
    s += '<g transform="translate(292 500)">';
    s += '<ellipse cx="0" cy="118" rx="100" ry="18" fill="rgba(30,20,10,.22)" filter="'+U("blur3")+'"/>';
    // 后墙
    s += '<path d="M-92 100 C -96 20 -60 -20 0 -22 C 60 -20 96 20 92 100Z" fill="'+(isNight?"#2e2c36":"#5e5a56")+'"/>';
    for(let r=0;r<4;r++){ const n=7-r%2; for(let i=0;i<n;i++){ const x=-76 + i*(152/(n-1)) + (r%2)*6 - 3; const y=86 - r*26; if(Math.abs(x)>90) continue; s += '<ellipse cx="'+f1(x)+'" cy="'+y+'" rx="'+(14+(i%3)*2)+'" ry="'+(11+(r%2)*2)+'" fill="'+U("stone")+'" stroke="'+(isNight?"#1e1c24":"#403c3a")+'" stroke-width="1.2"/>'; s += '<ellipse cx="'+f1(x-4)+'" cy="'+(y-3)+'" rx="5" ry="2.4" fill="#fff" opacity=".16"/>'; } }
    s += '<ellipse cx="0" cy="96" rx="74" ry="18" fill="'+U("cush")+'"/>';
    s += '</g>';
    s += coffeeBranch(-26, 470, 8, 1.05, id, isNight, 5, 160);
    s += bananaLeaf(372, 660, 12, 1.15, id, isNight);
    s += bananaLeaf(16, 680, -12, 1.0, id, isNight);
    s += '<ellipse cx="160" cy="566" rx="230" ry="22" fill="#fff" opacity=".45" filter="'+U("blur14")+'"/>';
    s += '<ellipse cx="260" cy="612" rx="210" ry="16" fill="#fff" opacity=".32" filter="'+U("blur14")+'"/>';
  }
  if(nest==="batik"){
    s += '<g transform="translate(195 0)">';
    s += '<path d="M-66 244 L0 176 L66 244 L52 254 L-52 254Z" fill="'+(isNight?U("roofD"):U("tile"))+'"/>';
    s += '<path d="M-126 312 L-44 236 L44 236 L126 312 L110 326 L-110 326Z" fill="'+(isNight?U("roofD"):U("tile"))+'"/>';
    s += '<path d="M-186 388 L-96 312 L96 312 L186 388 L164 404 L-164 404Z" fill="'+(isNight?U("roofD"):U("tile"))+'"/>';
    s += '<g fill="#fff" opacity=".10"><path d="M-60 240 L0 182 L0 246Z"/><path d="M-116 308 L-44 240 L-44 320Z"/><path d="M-176 384 L-96 316 L-96 398Z"/></g>';
    s += '<g stroke="'+(isNight?"#1e0f0a":"#5a2a18")+'" stroke-width="1" opacity=".4">';
    for(let i=-9;i<=9;i++) s += '<path d="M'+(i*18)+' 392 v12"/>';
    s += '</g>';
    s += '<rect x="-156" y="402" width="312" height="12" rx="2" fill="#e0c184"/>';
    s += '<rect x="-140" y="414" width="280" height="210" fill="'+(isNight?U("batikD"):U("batik"))+'"/>';
    s += '<rect x="-140" y="414" width="280" height="210" fill="#000" opacity="'+(isNight?.1:.0)+'"/>';
    [-140,-52,44,131].forEach(x=>{ s += '<rect x="'+x+'" y="414" width="10" height="236" fill="'+U(isNight?"wdD":"wd")+'"/>'; });
    s += '<path d="M-36 624 L-36 500 Q 0 458 36 500 L 36 624Z" fill="#2a1a10"/>';
    s += '<path d="M-27 624 L-27 504 Q 0 472 27 504 L 27 624Z" fill="'+U("warm")+'" opacity=".8"/>';
    s += '</g>';
    s += coffeeBranch(-20, 560, 6, .9, id, isNight, 6, 130);
    s += bananaLeaf(386, 710, 10, 1.05, id, isNight);
  }

  // ---- 平台（猫站立处）----
  s += '<ellipse cx="195" cy="716" rx="190" ry="26" fill="rgba(20,10,4,.28)" filter="'+U("blur6")+'"/>';
  const top = 672, bot = 704;
  if(nest==="tree" || nest==="moon"){
    // 粗树杈平台：横向原木
    s += '<path d="M-10 '+(top+6)+' Q195 '+(top-26)+' 400 '+(top+6)+' L400 '+(bot+14)+' Q195 '+(bot+44)+' -10 '+(bot+14)+'Z" fill="'+U("platS")+'"/>';
    s += '<ellipse cx="195" cy="'+top+'" rx="205" ry="32" fill="'+U("plat")+'"/>';
    s += '<g stroke="'+(isNight?"#2e2018":"#8a5a34")+'" stroke-width="1.3" opacity=".45" fill="none">';
    for(let i=0;i<5;i++) s += '<path d="M'+(10+i*8)+' '+(top-6+i*4)+' Q195 '+(top-30+i*9)+' '+(380-i*8)+' '+(top-6+i*4)+'"/>';
    s += '</g>';
    s += '<ellipse cx="195" cy="'+(top-2)+'" rx="118" ry="20" fill="'+U("cush")+'"/>';
    s += '<ellipse cx="195" cy="'+(top-2)+'" rx="118" ry="20" fill="'+U("wv")+'"/>';
  } else if(nest==="volcano"){
    s += '<path d="M16 '+top+' Q195 '+(top-32)+' 374 '+top+' L374 '+(bot+8)+' Q195 '+(bot+40)+' 16 '+(bot+8)+'Z" fill="'+(isNight?"#2a2830":"#524e4a")+'"/>';
    s += '<ellipse cx="195" cy="'+top+'" rx="179" ry="32" fill="'+U("stone")+'"/>';
    s += '<g fill="'+(isNight?"#22202a":"#46423e")+'" opacity=".35"><ellipse cx="110" cy="'+(top-4)+'" rx="14" ry="4"/><ellipse cx="262" cy="'+(top+8)+'" rx="18" ry="5"/><ellipse cx="310" cy="'+(top-8)+'" rx="10" ry="3"/></g>';
    s += '<ellipse cx="195" cy="'+top+'" rx="122" ry="22" fill="'+U("cush")+'"/>';
  } else if(nest==="drying"){
    s += '<path d="M18 '+top+' Q195 '+(top-32)+' 372 '+top+' L372 '+(bot+6)+' Q195 '+(bot+38)+' 18 '+(bot+6)+'Z" fill="'+U("platS")+'"/>';
    s += '<ellipse cx="195" cy="'+top+'" rx="177" ry="32" fill="'+U("rattan")+'"/>';
    s += '<ellipse cx="195" cy="'+top+'" rx="177" ry="32" fill="'+U("wv2")+'"/>';
    s += '<g stroke="#7a5a2c" stroke-width="1" opacity=".4" fill="none">';
    for(let i=1;i<4;i++) s += '<ellipse cx="195" cy="'+top+'" rx="'+(177-i*40)+'" ry="'+(32-i*7)+'"/>';
    s += '</g>';
    s += '<ellipse cx="195" cy="'+top+'" rx="177" ry="32" fill="none" stroke="#7a5a2c" stroke-width="4" opacity=".6"/>';
  } else {
    s += '<path d="M18 '+top+' Q195 '+(top-32)+' 372 '+top+' L372 '+(bot+6)+' Q195 '+(bot+38)+' 18 '+(bot+6)+'Z" fill="'+U("platS")+'"/>';
    s += '<ellipse cx="195" cy="'+top+'" rx="177" ry="32" fill="'+U("plat")+'"/>';
    s += '<ellipse cx="195" cy="'+top+'" rx="150" ry="26" fill="'+U(isNight?"batikD":"batik")+'"/>';
    s += '<ellipse cx="195" cy="'+top+'" rx="150" ry="26" fill="none" stroke="#e0c184" stroke-width="3" opacity=".8"/>';
  }
  s += '<path d="M40 '+(top-10)+' Q195 '+(top-34)+' 350 '+(top-10)+'" stroke="#fff6e0" stroke-width="2" fill="none" opacity="'+(isNight?.14:.4)+'"/>';

  // 平台周围草丛
  const gc = isNight? "#1c301e" : "#4f7a34";
  s += grassTuft(30, 760, 1.2, gc) + grassTuft(360, 770, 1.3, gc) + grassTuft(80, 800, 1, gc) + grassTuft(320, 812, 1.1, gc);

  // ---- 光线 ----
  if(!isNight){
    s += '<g filter="'+U("blur6")+'" style="mix-blend-mode:screen"><path d="M'+sunX+' '+sunY+' L '+(sunX-190)+' 820 L '+(sunX-110)+' 840Z" fill="'+U("ray")+'"/>'
      + '<path d="M'+sunX+' '+sunY+' L '+(sunX-290)+' 640 L '+(sunX-230)+' 720Z" fill="'+U("ray")+'"/>'
      + '<path d="M'+sunX+' '+sunY+' L '+(sunX-70)+' 844 L '+(sunX+4)+' 830Z" fill="'+U("ray")+'"/></g>';
    // 浮尘
    for(let i=0;i<14;i++){ const x=120+((i*47)%250), y=300+((i*61)%380); s += '<circle cx="'+x+'" cy="'+y+'" r="'+(1+(i%3)*.5)+'" fill="#fff8dc" opacity="'+(0.25+(i%3)*.15)+'"/>'; }
  }

  // ---- 前景失焦叶片 ----
  const fg = isNight ? "#0e1b12" : "#1d4220";
  const fg2 = isNight ? "#152619" : "#2a5728";
  s += '<g class="fg-leaves" filter="'+U("blur3")+'">';
  s += bananaLeaf(-14, 905, -26, 1.25, id, isNight);
  s += bananaLeaf(406, 915, 24, 1.22, id, isNight);
  s += coffeeLeaf(-4, 856, -38, 140, fg, fg2) + coffeeLeaf(26, 880, -8, 160, fg2, fg);
  s += coffeeLeaf(394, 862, 38, 140, fg, fg2) + coffeeLeaf(366, 888, 10, 156, fg2, fg);
  s += '</g>';
  // 顶部垂叶
  s += '<g filter="'+U("blur3")+'" opacity=".96">';
  s += coffeeLeaf(6, -16, 196, 110, isNight?"#10201a":"#2c5529", isNight?"#1e3422":"#5a8a40");
  s += coffeeLeaf(54, -24, 168, 92, isNight?"#14281e":"#3a6a32", isNight?"#1e3422":"#6a9a48");
  s += coffeeLeaf(386, -18, 162, 104, isNight?"#10201a":"#284e26", isNight?"#1e3422":"#568440");
  s += '</g>';
  s += '<rect width="'+W+'" height="'+H+'" fill="'+U("vig")+'" pointer-events="none"/>';
  s += '<rect width="'+W+'" height="'+H+'" filter="'+U("grain")+'" opacity=".55" pointer-events="none"/>';
  s += '</svg>';
  return s;
}

// ---------- 背景主题：只替换天空 / 远景 / 地面，猫窝主体与猫保持不变，可与任意猫窝自由组合 ----------
const BGTHEMES = {
  origin:{name:"猫窝原景", night:false},
  forest:{name:"雨林晨雾", night:false},
  terrace:{name:"巴厘梯田", night:false},
  sunset:{name:"苏门答腊火山日落", night:false},
  rainnight:{name:"爪哇雨夜", night:true},
  starfire:{name:"星空萤火", night:true},
  lantern:{name:"节日限定灯笼", night:true}
};
function themeIsNight(theme, night, nest){
  if(theme && theme!=="origin" && BGTHEMES[theme]) return BGTHEMES[theme].night;
  return !!(night || nest==="moon");
}
function themeDefs(theme, id){
  const G = (n, stops, x2, y2) => '<linearGradient id="'+id+n+'" x1="0" y1="0" x2="'+(x2||0)+'" y2="'+(y2===undefined?1:y2)+'">'+stops.map(s=>'<stop offset="'+s[0]+'" stop-color="'+s[1]+'"'+(s[2]!==undefined?' stop-opacity="'+s[2]+'"':'')+'/>').join("")+'</linearGradient>';
  let d = "";
  d += G("tForest", [[0,"#b9d6d2"],[.4,"#dbe8d6"],[.75,"#f2ecd2"],[1,"#e6e2c0"]]);
  d += G("tTerrace", [[0,"#5aa6dc"],[.45,"#a9d6ec"],[.8,"#e3f0e2"],[1,"#f4ecd0"]]);
  d += G("tSunset", [[0,"#3b3a78"],[.3,"#8a4f86"],[.55,"#d9666a"],[.78,"#f59a55"],[1,"#ffd08a"]]);
  d += G("tRain", [[0,"#0a1024"],[.5,"#182444"],[.8,"#26345a"],[1,"#34405e"]]);
  d += G("tStar", [[0,"#05081c"],[.45,"#0f1840"],[.8,"#1f2a5a"],[1,"#2c3460"]]);
  d += G("tLant", [[0,"#1a1438"],[.45,"#3a2450"],[.75,"#6a3450"],[1,"#8a4450"]]);
  d += '<radialGradient id="'+id+'tSunO" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff1c0"/><stop offset=".45" stop-color="#ffb25a" stop-opacity=".7"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>';
  d += '<radialGradient id="'+id+'tGlowR" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff6a4a" stop-opacity=".8"/><stop offset="1" stop-color="#ff6a4a" stop-opacity="0"/></radialGradient>';
  d += '<radialGradient id="'+id+'tGlowY" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>';
  d += G("tGroundF", [[0,"#6f9a52"],[.55,"#567f40"],[1,"#3a5e2c"]]);
  d += G("tGroundT", [[0,"#7fae55"],[.55,"#5f8f42"],[1,"#3f6a2e"]]);
  d += G("tGroundS", [[0,"#8a6a48"],[.55,"#6a4e36"],[1,"#44301f"]]);
  d += G("tGroundN", [[0,"#24303a"],[.55,"#1c262e"],[1,"#121a20"]]);
  d += G("tGroundL", [[0,"#3a3040"],[.55,"#2c2432"],[1,"#1c1622"]]);
  return d;
}
function themeBg(theme, id, nest){
  const U = n => "url(#"+id+n+")";
  const W = 390;
  let s = "";
  const sky = {forest:"tForest", terrace:"tTerrace", sunset:"tSunset", rainnight:"tRain", starfire:"tStar", lantern:"tLant"}[theme];
  s += '<rect width="'+W+'" height="844" fill="'+U(sky)+'"/>';
  const mist = (y, op, col) => '<ellipse cx="195" cy="'+y+'" rx="250" ry="26" fill="'+(col||"#fff")+'" opacity="'+op+'" filter="'+U("blur14")+'"/>';
  const stars = (n, y0, h, col) => { let o=""; for(let i=0;i<n;i++){ const x=(i*83+17)%W, y=y0+(i*47)%h; o+='<circle class="star" cx="'+x+'" cy="'+y+'" r="'+(i%4?0.8:1.5)+'" fill="'+(col||"#fff")+'" opacity="'+(0.35+(i%5)*.13)+'"/>'; } return o; };
  const fireflies = (n, y0, h) => { let o=""; for(let i=0;i<n;i++){ const x=20+((i*67)%350), y=y0+((i*41)%h); o += '<circle class="firefly" cx="'+x+'" cy="'+y+'" r="9" fill="'+U("glow")+'" style="animation-delay:'+(i*.45)+'s"/><circle class="firefly" cx="'+x+'" cy="'+y+'" r="2.2" fill="#fbf6b0" style="animation-delay:'+(i*.45)+'s"/>'; } return o; };
  const treeSil = (x, base, h, w, col, op) => '<g opacity="'+(op||1)+'"><rect x="'+(x-w*.12)+'" y="'+(base-h*.55)+'" width="'+(w*.24)+'" height="'+(h*.55)+'" fill="'+col+'"/><ellipse cx="'+x+'" cy="'+(base-h*.7)+'" rx="'+(w*.55)+'" ry="'+(h*.32)+'" fill="'+col+'"/><ellipse cx="'+(x-w*.3)+'" cy="'+(base-h*.55)+'" rx="'+(w*.35)+'" ry="'+(h*.22)+'" fill="'+col+'"/><ellipse cx="'+(x+w*.32)+'" cy="'+(base-h*.56)+'" rx="'+(w*.36)+'" ry="'+(h*.22)+'" fill="'+col+'"/></g>';

  if(theme==="forest"){
    s += '<circle cx="300" cy="120" r="120" fill="'+U("sun")+'" opacity=".8"/>';
    // 远层雨林剪影
    s += '<path d="M-20 420 Q60 330 140 380 T300 360 T420 350 L420 560 L-20 560Z" fill="#9cbfae" opacity=".7"/>';
    s += treeSil(60, 440, 230, 150, "#7fae98", .75) + treeSil(330, 440, 260, 170, "#7fae98", .75) + treeSil(200, 430, 180, 120, "#8fb9a4", .6);
    s += mist(330, .75) + mist(400, .85);
    s += treeSil(20, 470, 200, 130, "#4f8a62", .85) + treeSil(370, 470, 220, 140, "#4f8a62", .85);
    s += mist(450, .8);
    s += '<rect x="0" y="446" width="'+W+'" height="398" fill="'+U("tGroundF")+'"/>';
    s += plantation(456, 4, "#5f8a42", "#507a38", false);
    // 蕨类与地面雾
    s += mist(560, .35) ;
    s += '<ellipse cx="195" cy="610" rx="240" ry="70" fill="#fff6d0" opacity=".14" filter="'+U("blur14")+'"/>';
    // 光束
    s += '<g filter="'+U("blur6")+'" style="mix-blend-mode:screen" opacity=".8"><path d="M300 120 L120 820 L200 840Z" fill="'+U("ray")+'"/><path d="M300 120 L250 840 L320 830Z" fill="'+U("ray")+'"/></g>';
  }
  if(theme==="terrace"){
    s += '<circle cx="80" cy="120" r="130" fill="'+U("sun")+'"/>';
    s += '<circle cx="80" cy="120" r="26" fill="#fffaf0" opacity=".95"/>';
    s += '<g fill="#fff" opacity=".75" filter="'+U("blur3")+'"><ellipse cx="250" cy="110" rx="50" ry="12"/><ellipse cx="282" cy="102" rx="30" ry="12"/><ellipse cx="150" cy="180" rx="40" ry="8"/></g>';
    // 远山与火山
    s += '<path d="M150 400 L262 240 L292 256 L320 236 L410 400Z" fill="#8aa0b4" opacity=".8"/>';
    s += '<path d="M-20 410 Q80 330 180 390 T420 370 L420 560 L-20 560Z" fill="#9ab8a0" opacity=".8"/>';
    s += mist(400, .5);
    s += '<rect x="0" y="420" width="'+W+'" height="424" fill="'+U("tGroundT")+'"/>';
    // 梯田：层层弧形台阶，带水面反光
    const cols = [["#a8cf6a","#6f9e46"],["#9cc862","#659446"],["#8fbf5a","#5c8c40"],["#84b454","#54843a"],["#79aa4e","#4c7a34"],["#6ea048","#467232"]];
    for(let r=0;r<6;r++){
      const y = 424 + r*40, dip = 34 + r*4;
      s += '<path d="M-10 '+y+' Q195 '+(y+dip)+' 400 '+y+' L400 '+(y+44)+' Q195 '+(y+dip+44)+' -10 '+(y+44)+'Z" fill="'+cols[r][1]+'"/>';
      s += '<path d="M-10 '+(y-6)+' Q195 '+(y+dip-6)+' 400 '+(y-6)+' L400 '+(y+14)+' Q195 '+(y+dip+14)+' -10 '+(y+14)+'Z" fill="'+cols[r][0]+'"/>';
      s += '<path d="M-10 '+(y-4)+' Q195 '+(y+dip-4)+' 400 '+(y-4)+'" stroke="#e8f6ff" stroke-width="'+(2.2+r*.4)+'" fill="none" opacity=".55"/>';
      s += '<path d="M-10 '+(y+12)+' Q195 '+(y+dip+12)+' 400 '+(y+12)+'" stroke="#2f5a26" stroke-width="1.4" fill="none" opacity=".25"/>';
    }
    // 椰树
    const palm = (x,y,sc,flip) => '<g transform="translate('+x+' '+y+') scale('+(flip?-sc:sc)+' '+sc+')"><path d="M0 0 Q6 -60 -4 -120" stroke="#6a4a2c" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#2f6a34"><path d="M-4 -120 Q-50 -140 -80 -120 Q-46 -128 -4 -112Z"/><path d="M-4 -120 Q-40 -160 -60 -180 Q-30 -150 -2 -116Z"/><path d="M-4 -120 Q20 -170 60 -176 Q30 -150 -2 -114Z"/><path d="M-4 -120 Q50 -130 86 -110 Q46 -122 -2 -112Z"/><path d="M-4 -120 Q-10 -170 0 -196 Q6 -160 -2 -116Z"/></g></g>';
    s += palm(352, 470, .95, false) + palm(30, 500, .7, true);
  }
  if(theme==="sunset"){
    // 太阳落在火山后
    s += '<circle cx="262" cy="250" r="170" fill="'+U("tSunO")+'"/>';
    s += '<circle cx="262" cy="250" r="46" fill="#ffe2a0" opacity=".95"/>';
    s += '<g fill="#ffd9a8" opacity=".45" filter="'+U("blur3")+'"><ellipse cx="90" cy="150" rx="60" ry="9"/><ellipse cx="130" cy="140" rx="36" ry="8"/><ellipse cx="330" cy="120" rx="44" ry="7"/></g>';
    // 火山剪影
    s += '<path d="M96 440 L250 200 L270 214 L292 198 L334 250 L440 440Z" fill="#4a2c4e"/>';
    s += '<path d="M250 200 L270 214 L292 198 L286 226 L262 222Z" fill="#6a3e5e"/>';
    s += '<path d="M270 206 C 262 184 278 170 270 146 C 286 168 278 190 288 200Z" fill="#ffd0b0" opacity=".45" filter="'+U("blur3")+'"/>';
    s += '<path d="M-20 450 L84 300 L196 450Z" fill="#5a3454" opacity=".9"/>';
    s += '<path d="M-20 470 Q100 404 220 446 T420 436 L420 560 L-20 560Z" fill="#6a3c48" opacity=".92"/>';
    s += mist(446, .5, "#ffd2a0");
    s += '<rect x="0" y="446" width="'+W+'" height="398" fill="'+U("tGroundS")+'"/>';
    s += plantation(456, 5, "#6a5236", "#5a442c", true);
    s += '<ellipse cx="195" cy="600" rx="240" ry="70" fill="#ffb870" opacity=".18" filter="'+U("blur14")+'"/>';
    // 归鸟
    s += '<g stroke="#3a2040" stroke-width="1.6" fill="none" opacity=".7"><path d="M110 190 q6 -6 12 0 q6 -6 12 0"/><path d="M140 214 q5 -5 10 0 q5 -5 10 0"/><path d="M92 222 q4 -4 8 0 q4 -4 8 0"/></g>';
  }
  if(theme==="rainnight"){
    s += '<circle cx="300" cy="130" r="80" fill="'+U("glow")+'" opacity=".16"/>';
    s += '<circle cx="300" cy="130" r="28" fill="'+U("moon")+'" opacity=".55"/>';
    // 云
    s += '<g fill="#0e1630" opacity=".8" filter="'+U("blur6")+'"><ellipse cx="80" cy="90" rx="110" ry="30"/><ellipse cx="300" cy="70" rx="130" ry="34"/><ellipse cx="200" cy="130" rx="90" ry="20"/></g>';
    s += '<path d="M-20 420 Q60 350 140 400 T300 380 T420 372 L420 560 L-20 560Z" fill="#1a2440" opacity=".9"/>';
    s += '<path d="M-20 450 Q90 400 200 440 T420 430 L420 560 L-20 560Z" fill="#16203a"/>';
    s += '<rect x="0" y="446" width="'+W+'" height="398" fill="'+U("tGroundN")+'"/>';
    s += plantation(456, 5, "#1e2c2c", "#182426", true);
    // 远处屋舍暖窗
    s += '<g transform="translate(300 420)"><path d="M-30 26 L0 0 L30 26Z" fill="#2a2438"/><rect x="-22" y="26" width="44" height="26" fill="#2a2438"/><rect x="-8" y="32" width="14" height="12" fill="#ffc86a" opacity=".9"/><circle cx="-1" cy="38" r="26" fill="'+U("tGlowY")+'" opacity=".6"/></g>';
    // 雨丝
    s += '<g class="rain" stroke="#bcd0f0" stroke-width="1.1" opacity=".38" stroke-linecap="round">';
    for(let i=0;i<70;i++){ const x=(i*57+11)%410-10, y=(i*97+23)%860-20, L=16+(i%4)*5; s += '<path d="M'+x+' '+y+' l-5 '+L+'"/>'; }
    s += '</g>';
    // 地面积水反光
    s += '<ellipse cx="120" cy="790" rx="70" ry="8" fill="#8aa6d8" opacity=".14"/><ellipse cx="290" cy="820" rx="80" ry="8" fill="#8aa6d8" opacity=".12"/>';
  }
  if(theme==="starfire"){
    s += stars(90, 10, 420);
    // 银河
    s += '<path d="M-20 300 Q120 200 250 120 T420 20 L420 90 Q300 140 180 240 T-20 360Z" fill="#8a9ae0" opacity=".10" filter="'+U("blur14")+'"/>';
    s += '<circle cx="300" cy="130" r="90" fill="'+U("glow")+'" opacity=".22"/>';
    s += '<circle cx="300" cy="130" r="30" fill="'+U("moon")+'"/>';
    s += '<circle cx="290" cy="122" r="5" fill="#d9cca0" opacity=".5"/><circle cx="310" cy="140" r="3.5" fill="#d9cca0" opacity=".45"/>';
    s += '<path d="M-20 420 Q60 350 140 400 T300 380 T420 372 L420 560 L-20 560Z" fill="#141c3c" opacity=".95"/>';
    s += treeSil(40, 450, 200, 140, "#0e1630", 1) + treeSil(360, 450, 230, 150, "#0e1630", 1);
    s += '<path d="M-20 450 Q90 400 200 440 T420 430 L420 560 L-20 560Z" fill="#101830"/>';
    s += '<rect x="0" y="446" width="'+W+'" height="398" fill="'+U("tGroundN")+'"/>';
    s += plantation(456, 5, "#18242a", "#142024", true);
    s += fireflies(22, 360, 420);
  }
  if(theme==="lantern"){
    s += stars(40, 10, 260);
    s += '<circle cx="310" cy="120" r="80" fill="'+U("glow")+'" opacity=".25"/>';
    s += '<circle cx="310" cy="120" r="30" fill="'+U("moon")+'"/>';
    s += '<path d="M-20 430 Q60 360 140 410 T300 390 T420 382 L420 560 L-20 560Z" fill="#2c1e3c" opacity=".95"/>';
    s += '<path d="M-20 456 Q90 410 200 446 T420 436 L420 560 L-20 560Z" fill="#261a32"/>';
    // 屋檐与灯笼串
    const lantern = (x, y, sc) => '<g transform="translate('+x+' '+y+') scale('+sc+')"><path d="M0 -18 v8" stroke="#3a1a14" stroke-width="1.4"/><ellipse cx="0" cy="0" rx="15" ry="18" fill="#d8362a"/><ellipse cx="0" cy="0" rx="15" ry="18" fill="'+U("tGlowR")+'" opacity=".5"/><g stroke="#8a1c16" stroke-width=".8" opacity=".6"><path d="M-7 -16 Q-10 0 -7 16"/><path d="M7 -16 Q10 0 7 16"/><path d="M0 -18 V18"/></g><rect x="-6" y="-20" width="12" height="4" rx="1" fill="#f0c060"/><rect x="-6" y="16" width="12" height="4" rx="1" fill="#f0c060"/><path d="M0 20 v12" stroke="#f0c060" stroke-width="1.6"/><circle cx="0" cy="0" r="30" fill="'+U("tGlowR")+'" opacity=".55"/></g>';
    s += '<path d="M-10 150 Q195 210 400 150" stroke="#3a2030" stroke-width="2" fill="none"/>';
    s += '<path d="M-10 250 Q195 300 400 250" stroke="#3a2030" stroke-width="2" fill="none"/>';
    [30,110,195,280,360].forEach((x,i)=>{ const y = 150 + Math.sin(Math.PI*x/390)*58; s += lantern(x, y+22, i%2?.85:1); });
    [70,150,240,325].forEach((x,i)=>{ const y = 250 + Math.sin(Math.PI*x/390)*48; s += lantern(x, y+20, i%2?1:.82); });
    s += '<rect x="0" y="446" width="'+W+'" height="398" fill="'+U("tGroundL")+'"/>';
    s += plantation(456, 5, "#2e2434", "#261e2c", true);
    s += '<ellipse cx="195" cy="600" rx="240" ry="70" fill="#ff8a5a" opacity=".10" filter="'+U("blur14")+'"/>';
    // 飘落的花瓣 / 小灯点
    for(let i=0;i<12;i++){ const x=20+((i*71)%350), y=320+((i*53)%300); s += '<ellipse cx="'+x+'" cy="'+y+'" rx="3" ry="1.8" fill="#f2a0a0" opacity=".55" transform="rotate('+(i*37)+' '+x+' '+y+')"/>'; }
  }
  return s;
}
