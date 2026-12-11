
// ---------- 猫窝场景 ----------
const NESTS = {
  tree:{name:"树上咖啡屋", desc:"遮荫咖啡树杈上的小木屋"},
  drying:{name:"竹晒台猫窝", desc:"旁边就是晒豆架"},
  volcano:{name:"火山脚下咖啡园", desc:"清晨薄雾与火山剪影"},
  moon:{name:"月光树洞", desc:"夜行主题，暖光树洞"},
  batik:{name:"巴迪克花纹小屋", desc:"印尼蜡染纹样小屋"}
};
function leaves(x,y,s,col){
  let o='<g transform="translate('+x+' '+y+') scale('+s+')" fill="'+col+'">';
  for(let i=0;i<7;i++){ const a=-60+i*20; o+='<ellipse cx="0" cy="-26" rx="9" ry="28" transform="rotate('+a+')"/>'; }
  return o+'</g>';
}
function cherriesAt(x,y,s){
  let o='<g transform="translate('+x+' '+y+') scale('+(s||1)+')">';
  [[0,0],[10,6],[-8,8],[4,16]].forEach(p=>{ o+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6" fill="#c8372d"/><circle cx="'+(p[0]-2)+'" cy="'+(p[1]-2)+'" r="1.8" fill="#fff" opacity=".4"/>'; });
  return o+'</g>';
}
function nestSVG(nest, night){
  const W=390,H=844;
  let sky, far, mid;
  if(night || nest==="moon"){
    sky='<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2746"/><stop offset=".55" stop-color="#3b3f63"/><stop offset="1" stop-color="#6d5a66"/></linearGradient>';
  } else if(nest==="volcano"){
    sky='<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9b8"/><stop offset=".5" stop-color="#f3e4cf"/><stop offset="1" stop-color="#dfe8d2"/></linearGradient>';
  } else {
    sky='<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9dbe6"/><stop offset=".55" stop-color="#e6efe0"/><stop offset="1" stop-color="#f3ead8"/></linearGradient>';
  }
  const isNight = night || nest==="moon";
  let s = '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block"><defs>'+sky
    + '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8744a"/><stop offset="1" stop-color="#7d5233"/></linearGradient>'
    + '<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fae6a"/><stop offset="1" stop-color="#6b8d4e"/></linearGradient>'
    + '<pattern id="batikp" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="6" fill="none" stroke="#e8c98e" stroke-width="1.5"/><circle cx="0" cy="0" r="3" fill="#e8c98e" opacity=".7"/><circle cx="28" cy="28" r="3" fill="#e8c98e" opacity=".7"/></pattern>'
    + '</defs>';
  s += '<rect width="'+W+'" height="'+H+'" fill="url(#sky)"/>';
  if(isNight){
    s += '<circle cx="310" cy="130" r="34" fill="#f6ecc8"/><circle cx="298" cy="122" r="30" fill="#2a3356" opacity=".55"/>';
    for(let i=0;i<26;i++){ const x=(i*97)%W, y=60+(i*53)%260; s+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%3?.9:1.5)+'" fill="#fff" opacity="'+(0.4+(i%4)*.15)+'"/>'; }
  } else {
    s += '<circle cx="318" cy="118" r="40" fill="#fff4cf" opacity=".9"/>';
    s += '<g fill="#fff" opacity=".7"><ellipse cx="80" cy="130" rx="40" ry="14"/><ellipse cx="110" cy="122" rx="30" ry="14"/><ellipse cx="250" cy="170" rx="36" ry="12"/></g>';
  }
  // 远山 / 火山
  const mcol = isNight? "#2c3450" : "#9fb59a";
  s += '<path d="M0 380 Q60 320 120 360 T240 350 T390 340 L390 520 L0 520Z" fill="'+mcol+'" opacity=".8"/>';
  s += '<path d="M200 380 L290 250 L312 262 L330 250 L390 330 L390 400 L200 400Z" fill="'+(isNight?"#262d47":"#8aa186")+'"/><path d="M290 250 L312 262 L330 250 L322 270 L300 268Z" fill="'+(isNight?"#3a4160":"#c9d3bf")+'"/>';
  if(nest==="volcano") s += '<ellipse cx="195" cy="420" rx="260" ry="26" fill="#fff" opacity=".55"/><ellipse cx="120" cy="450" rx="200" ry="20" fill="#fff" opacity=".4"/>';
  // 地面
  s += '<path d="M0 470 Q190 440 390 470 L390 844 L0 844Z" fill="'+(isNight?"#3e4a3a":"url(#grass)")+'"/>';

  if(nest==="tree" || nest==="moon"){
    // 大树干 + 树冠
    s += '<path d="M20 844 Q40 600 30 420 Q20 300 60 200 L110 210 Q90 330 100 460 Q110 640 120 844Z" fill="'+(isNight?"#3a2c26":"#6e4a30")+'"/>';
    s += '<path d="M60 330 Q160 300 300 330 L310 360 Q170 340 70 366Z" fill="'+(isNight?"#3a2c26":"#7a5436")+'"/>';
    s += leaves(-10,170,2.4,isNight?"#243a2c":"#4f7a45") + leaves(120,120,2.2,isNight?"#2a4433":"#5d8a4e") + leaves(330,160,2.3,isNight?"#243a2c":"#4a7440");
    s += cherriesAt(110,250,.9)+cherriesAt(300,260,.8)+cherriesAt(40,300,.7);
    if(nest==="tree"){
      // 树上小木屋
      s += '<g transform="translate(196 236)"><rect x="0" y="40" width="150" height="100" rx="6" fill="url(#wood)"/><path d="M-14 44 L75 -10 L164 44Z" fill="#8d4a32"/><rect x="56" y="78" width="40" height="62" rx="18" fill="#3f2a1d"/><circle cx="26" cy="78" r="15" fill="#f7d98a" opacity=".9"/><rect x="112" y="66" width="26" height="26" rx="4" fill="#f7d98a" opacity=".9"/></g>';
      // 藤梯
      s += '<g stroke="#b8925a" stroke-width="3"><path d="M300 376 L296 640"/><path d="M322 376 L326 640"/>';
      for(let y=396;y<640;y+=30) s+='<path d="M'+(299-(y-376)*.015)+' '+y+' L'+(323+(y-376)*.015)+' '+y+'"/>';
      s += '</g>';
    } else {
      // 树洞
      s += '<ellipse cx="70" cy="560" rx="46" ry="70" fill="#2a1e18"/><ellipse cx="70" cy="570" rx="34" ry="56" fill="#5a3a22"/><ellipse cx="70" cy="585" rx="22" ry="34" fill="#f2b964" opacity=".55"/>';
      for(let i=0;i<8;i++){ s+='<circle class="firefly" cx="'+(160+i*28)+'" cy="'+(480+(i%3)*40)+'" r="3" fill="#f8f1a0" opacity=".9"/>'; }
    }
  }
  if(nest==="drying" || nest==="volcano" || nest==="batik"){
    s += leaves(-30,330,2.2,isNight?"#27402f":"#4f7a45") + leaves(410,320,2.4,isNight?"#27402f":"#4a7440");
    s += cherriesAt(50,420,.8)+cherriesAt(340,410,.8);
  }
  if(nest==="drying"){
    // 咖啡树
    s += '<g transform="translate(80 470)"><rect x="-5" y="0" width="10" height="90" fill="#6e4a30"/><ellipse cx="0" cy="-10" rx="60" ry="40" fill="#4f7a45"/><ellipse cx="-30" cy="6" rx="36" ry="26" fill="#5d8a4e"/></g>' + cherriesAt(60,450,.8)+cherriesAt(100,470,.7);
    // 架高晒床 + 竹盘
    s += '<g transform="translate(200 520)"><rect x="0" y="30" width="170" height="12" rx="3" fill="#c9a36a"/><rect x="8" y="42" width="8" height="70" fill="#8a6238"/><rect x="154" y="42" width="8" height="70" fill="#8a6238"/>';
    for(let i=0;i<12;i++) s+='<ellipse cx="'+(14+i*13)+'" cy="'+(26-(i%2)*3)+'" rx="5" ry="3.5" fill="'+(i%3?"#b98a5a":"#a1764a")+'"/>';
    s += '</g>';
  }
  if(nest==="batik"){
    s += '<g transform="translate(40 360)"><rect x="0" y="70" width="310" height="190" rx="8" fill="#8a5a2b"/><rect x="0" y="70" width="310" height="190" rx="8" fill="url(#batikp)"/><path d="M-20 76 L155 -10 L330 76Z" fill="#6b3f22"/><path d="M-20 76 L155 -10 L330 76" fill="none" stroke="#e8c98e" stroke-width="3"/><rect x="125" y="150" width="60" height="110" rx="28" fill="#3f2a1d"/><rect x="30" y="120" width="56" height="50" rx="6" fill="#f7d98a" opacity=".85"/><rect x="224" y="120" width="56" height="50" rx="6" fill="#f7d98a" opacity=".85"/></g>';
  }
  if(nest==="volcano"){
    s += '<g transform="translate(30 440)"><rect x="-4" y="0" width="8" height="80" fill="#6e4a30"/><ellipse cx="0" cy="-6" rx="54" ry="36" fill="#4f7a45"/></g><g transform="translate(350 450)"><rect x="-4" y="0" width="8" height="80" fill="#6e4a30"/><ellipse cx="0" cy="-6" rx="58" ry="38" fill="#527f47"/></g>';
    s += cherriesAt(40,430,.8)+cherriesAt(340,440,.8);
  }
  // 平台（猫站的地方）
  s += '<ellipse cx="195" cy="690" rx="170" ry="34" fill="'+(isNight?"#5a4636":"#b98a5a")+'" opacity=".9"/>';
  s += '<ellipse cx="195" cy="684" rx="170" ry="32" fill="'+(isNight?"#6b5544":"#cfa372")+'"/>';
  for(let i=0;i<9;i++) s+='<path d="M'+(40+i*38)+' 676 Q'+(50+i*38)+' 684 '+(40+i*38)+' 694" stroke="'+(isNight?"#4a3a2c":"#a87c4e")+'" stroke-width="1.5" fill="none" opacity=".6"/>';
  s += '</svg>';
  return s;
}
