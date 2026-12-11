
// ---------- 猫：高保真 SVG（渐变体积 + 毛发滤镜 + 光影）+ requestAnimationFrame 动画 ----------
const COATS = {
  classic:{name:"经典灰棕", hi:"#cfc3b4", body:"#a99c8e", body2:"#8a7d70", deep:"#665b51", belly:"#efe6d9", belly2:"#d8ccbd", dark:"#2c2725", dark2:"#1c1918", mask:"#faf5ec", mask2:"#e6dccd", spot:"#4d433c", ear:"#d9a39a", ear2:"#b97f78", eye:"#f0b54a", eye2:"#b8751f"},
  cream:{name:"奶咖", hi:"#f1dfc6", body:"#e2c9a8", body2:"#c6a883", deep:"#a3855f", belly:"#fbf3e6", belly2:"#ecdec9", dark:"#5b4436", dark2:"#3f2d22", mask:"#fffaf1", mask2:"#efe2cf", spot:"#96714f", ear:"#e6b0a4", ear2:"#c78a80", eye:"#8cc077", eye2:"#4f8444"},
  charcoal:{name:"墨灰", hi:"#9a9798", body:"#757273", body2:"#565355", deep:"#3a383a", belly:"#cfccc9", belly2:"#b1aeac", dark:"#1e1c1d", dark2:"#100f0f", mask:"#f3efe8", mask2:"#dcd7cf", spot:"#302d2f", ear:"#b5857f", ear2:"#8f625d", eye:"#e6c168", eye2:"#a8802c"},
  cinnamon:{name:"肉桂", hi:"#d9a67d", body:"#c08a62", body2:"#9c6844", deep:"#77492c", belly:"#f6e2cc", belly2:"#e6c9ab", dark:"#3b251a", dark2:"#26160e", mask:"#fdf4e6", mask2:"#efdfc8", spot:"#663f29", ear:"#e09a8a", ear2:"#bd7468", eye:"#74b0c6", eye2:"#3f7b93"}
};
const ACCS = {none:"无", scarf:"小围巾", pendant:"咖啡豆吊坠", batik:"巴迪克围兜", hat:"草帽"};
let CATSEQ = 0;

// 带毛发边缘的轮廓：沿轮廓生成细小的毛簇
function furTufts(cx, cy, rx, ry, color, n, len, a0, a1, seed){
  let o = "";
  const span = (a1===undefined? Math.PI*2 : a1-a0), start = a0||0;
  for(let i=0;i<n;i++){
    const a = start + span*(i/n) + Math.sin(i*12.9898+(seed||0))*0.02;
    const x = cx + Math.cos(a)*rx, y = cy + Math.sin(a)*ry;
    const nx = Math.cos(a), ny = Math.sin(a);
    const tx = -ny, ty = nx;
    const L = len*(0.75 + 0.5*Math.abs(Math.sin(i*7.3+(seed||0))));
    const bx1 = x - tx*2.2, by1 = y - ty*2.2, bx2 = x + tx*2.2, by2 = y + ty*2.2;
    const tipx = x + nx*L + tx*L*0.45, tipy = y + ny*L + ty*L*0.45;
    o += '<path d="M'+bx1.toFixed(1)+' '+by1.toFixed(1)+' Q'+(x+nx*L*.6).toFixed(1)+' '+(y+ny*L*.6).toFixed(1)+' '+tipx.toFixed(1)+' '+tipy.toFixed(1)+' Q'+(x+nx*L*.3+tx*1.5).toFixed(1)+' '+(y+ny*L*.3+ty*1.5).toFixed(1)+' '+bx2.toFixed(1)+' '+by2.toFixed(1)+'Z" fill="'+color+'"/>';
  }
  return o;
}
function furStrokes(paths, color, op){
  return '<g stroke="'+color+'" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="'+(op||.35)+'">'+paths.map(d=>'<path d="'+d+'"/>').join("")+'</g>';
}

function catSVG(o){
  o = Object.assign({coat:"classic", acc:"none"}, o||{});
  const c = COATS[o.coat]||COATS.classic, id = "c"+(CATSEQ++);
  const U = (n)=>"url(#"+id+n+")";
  let acc = "";
  if(o.acc==="scarf") acc = '<path d="M90 192 Q130 210 170 192 L172 207 Q130 226 88 207Z" fill="'+U("scf")+'"/>'
    + '<path d="M150 204 Q168 228 157 250 L141 243 Q148 224 139 208Z" fill="#9c3726"/><path d="M92 194 Q130 209 168 194" stroke="#e8897a" stroke-width="1.5" fill="none" opacity=".6"/>'
    + furStrokes(["M100 204 q4 6 2 10","M120 209 q2 6 0 10","M136 208 q2 6 1 10"], "#7d2a1d", .35);
  if(o.acc==="pendant") acc = '<path d="M94 190 Q130 206 166 190" stroke="#5a3826" stroke-width="3" fill="none"/>'
    + '<ellipse cx="130" cy="214" rx="9" ry="12" fill="'+U("bean")+'"/><path d="M130 204 Q125 214 130 224" stroke="#d9b48a" stroke-width="1.6" fill="none"/><ellipse cx="127" cy="209" rx="2" ry="3" fill="#fff" opacity=".35"/>';
  if(o.acc==="batik") acc = '<path d="M92 191 Q130 210 168 191 L162 236 Q130 248 98 236Z" fill="'+U("btk")+'"/>'
    + '<g fill="none" stroke="#f0d7a0" stroke-width="1.3" opacity=".95"><circle cx="112" cy="212" r="4"/><circle cx="130" cy="218" r="4"/><circle cx="148" cy="212" r="4"/><path d="M118 228 q3 -5 6 0 q3 5 6 0 q3 -5 6 0 q3 5 6 0"/></g>'
    + '<g fill="#f0d7a0" opacity=".8"><circle cx="112" cy="212" r="1.3"/><circle cx="130" cy="218" r="1.3"/><circle cx="148" cy="212" r="1.3"/></g>'
    + '<path d="M92 191 Q130 210 168 191" stroke="#e8c98e" stroke-width="2.5" fill="none"/>';
  const hat = o.acc==="hat" ? '<g class="hat"><ellipse cx="130" cy="52" rx="74" ry="15" fill="'+U("straw")+'"/>'
    + '<path d="M90 52 Q92 12 130 10 Q168 12 170 52Z" fill="'+U("straw")+'"/>'
    + '<g stroke="#b8924f" stroke-width=".8" opacity=".55" fill="none"><path d="M100 46 Q104 24 118 16"/><path d="M160 46 Q156 24 142 16"/><path d="M130 12 L130 46"/></g>'
    + '<path d="M91 44 Q130 56 169 44 L170 51 Q130 63 90 51Z" fill="#7a4a26"/><ellipse cx="130" cy="52" rx="74" ry="15" fill="none" stroke="#b8924f" stroke-width="1" opacity=".5"/></g>' : "";

  const defs = '<defs>'
   + '<radialGradient id="'+id+'b" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="'+c.hi+'"/><stop offset=".45" stop-color="'+c.body+'"/><stop offset=".82" stop-color="'+c.body2+'"/><stop offset="1" stop-color="'+c.deep+'"/></radialGradient>'
   + '<radialGradient id="'+id+'h" cx="40%" cy="26%" r="78%"><stop offset="0" stop-color="'+c.hi+'"/><stop offset=".5" stop-color="'+c.body+'"/><stop offset=".85" stop-color="'+c.body2+'"/><stop offset="1" stop-color="'+c.deep+'"/></radialGradient>'
   + '<radialGradient id="'+id+'bl" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="'+c.belly+'"/><stop offset="1" stop-color="'+c.belly2+'"/></radialGradient>'
   + '<linearGradient id="'+id+'dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c.dark+'"/><stop offset="1" stop-color="'+c.dark2+'"/></linearGradient>'
   + '<radialGradient id="'+id+'mk" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="'+c.mask+'"/><stop offset="1" stop-color="'+c.mask2+'"/></radialGradient>'
   + '<radialGradient id="'+id+'er" cx="50%" cy="70%" r="70%"><stop offset="0" stop-color="'+c.ear+'"/><stop offset="1" stop-color="'+c.ear2+'"/></radialGradient>'
   + '<radialGradient id="'+id+'ey" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="'+c.eye+'"/><stop offset=".7" stop-color="'+c.eye+'"/><stop offset="1" stop-color="'+c.eye2+'"/></radialGradient>'
   + '<linearGradient id="'+id+'scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4584a"/><stop offset="1" stop-color="#a8332a"/></linearGradient>'
   + '<radialGradient id="'+id+'bean" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8a5a3a"/><stop offset="1" stop-color="#4a2c1c"/></radialGradient>'
   + '<linearGradient id="'+id+'btk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6633"/><stop offset="1" stop-color="#6e4520"/></linearGradient>'
   + '<radialGradient id="'+id+'straw" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#f1d99a"/><stop offset="1" stop-color="#cfae68"/></radialGradient>'
   + '<radialGradient id="'+id+'sh" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="rgba(50,28,12,.38)"/><stop offset=".7" stop-color="rgba(50,28,12,.16)"/><stop offset="1" stop-color="rgba(50,28,12,0)"/></radialGradient>'
   + '<filter id="'+id+'fur" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.12 0.55" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>'
   + '<filter id="'+id+'soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>'
   + '<filter id="'+id+'soft2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4"/></filter>'
   + '<filter id="'+id+'grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.18  0 0 0 0 0.12  0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>'
   + '<clipPath id="'+id+'cb"><ellipse cx="130" cy="224" rx="64" ry="58"/></clipPath>'
   + '<clipPath id="'+id+'ch"><ellipse cx="130" cy="116" rx="68" ry="59"/></clipPath>'
   + '</defs>';

  // 尾巴
  const tail = '<g class="tail">'
    + '<g filter="'+U("fur")+'"><path d="M170 238 C 236 244 256 196 234 148 C 226 128 204 132 207 152 C 213 186 202 214 166 214 Z" fill="'+U("b")+'"/>'
    + '<path d="M236 150 C 228 132 206 132 207 152 C 210 162 226 164 233 158Z" fill="'+U("dk")+'"/></g>'
    + '<path d="M186 232 C 222 232 240 204 232 166" stroke="'+c.hi+'" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round" filter="'+U("soft2")+'"/>'
    + '<path d="M214 176 C 222 176 232 172 235 168 C 232 180 222 186 213 186Z" fill="'+c.dark+'" opacity=".35"/>'
    + furStrokes(["M200 222 q6 -4 12 -3","M222 204 q6 -2 9 -7","M228 184 q4 -4 4 -9"], c.deep, .4)
    + '</g>';

  // 身体
  const body = '<g class="body">'
    + '<g filter="'+U("fur")+'">'
    + furTufts(130,224,63,57,c.body2,70,6,0,undefined,1)
    + '<ellipse cx="130" cy="224" rx="64" ry="58" fill="'+U("b")+'"/></g>'
    + '<g clip-path="'+U("cb")+'">'
    + '<ellipse cx="130" cy="224" rx="64" ry="58" filter="'+U("grain")+'"/>'
    + '<ellipse cx="102" cy="196" rx="34" ry="24" fill="#fff" opacity=".20" filter="'+U("soft")+'"/>'
    + '<ellipse cx="176" cy="262" rx="34" ry="30" fill="'+c.deep+'" opacity=".45" filter="'+U("soft")+'"/>'
    + '<ellipse cx="130" cy="240" rx="37" ry="38" fill="'+U("bl")+'"/>'
    + '<ellipse cx="130" cy="240" rx="37" ry="38" filter="'+U("grain")+'"/>'
    + '<ellipse cx="130" cy="190" rx="40" ry="14" fill="'+c.deep+'" opacity=".28" filter="'+U("soft")+'"/>'
    + '<g fill="'+c.spot+'" opacity=".5">'
    + '<ellipse cx="82" cy="208" rx="6" ry="8" transform="rotate(-15 82 208)"/><ellipse cx="78" cy="230" rx="5" ry="7"/><ellipse cx="84" cy="250" rx="5" ry="6" transform="rotate(15 84 250)"/>'
    + '<ellipse cx="178" cy="208" rx="6" ry="8" transform="rotate(15 178 208)"/><ellipse cx="182" cy="230" rx="5" ry="7"/><ellipse cx="176" cy="250" rx="5" ry="6" transform="rotate(-15 176 250)"/>'
    + '<ellipse cx="97" cy="190" rx="5" ry="6"/><ellipse cx="163" cy="190" rx="5" ry="6"/>'
    + '<ellipse cx="90" cy="196" rx="3" ry="4"/><ellipse cx="170" cy="196" rx="3" ry="4"/>'
    + '</g>'
    + furStrokes(["M112 214 q3 8 1 16","M148 214 q-3 8 -1 16","M124 250 q2 8 0 14","M137 250 q-2 8 0 14","M100 262 q4 6 3 10","M160 262 q-4 6 -3 10"], c.belly2, .7)
    + '</g>'
    // 后脚
    + '<ellipse class="pawL" cx="103" cy="272" rx="20" ry="11" fill="'+U("dk")+'"/>'
    + '<ellipse class="pawR" cx="157" cy="272" rx="20" ry="11" fill="'+U("dk")+'"/>'
    + '<g stroke="'+c.dark2+'" stroke-width="1" opacity=".55"><path d="M97 266 v10 M103 265 v12 M109 266 v10"/><path d="M151 266 v10 M157 265 v12 M163 266 v10"/></g>'
    + '<ellipse cx="98" cy="268" rx="6" ry="2.5" fill="#fff" opacity=".12"/>'
    + acc
    + '</g>';

  // 头
  const head = '<g class="head">'
    + '<g class="earL" filter="'+U("fur")+'"><path d="M72 92 Q58 36 80 30 Q102 38 114 70Z" fill="'+U("dk")+'"/><path d="M79 84 Q72 48 82 43 Q95 50 104 72Z" fill="'+U("er")+'"/>'
    + furStrokes(["M84 76 Q82 60 85 52","M90 76 Q90 62 90 56","M96 76 Q96 66 95 60"], c.mask, .45) + '</g>'
    + '<g class="earR" filter="'+U("fur")+'"><path d="M188 92 Q202 36 180 30 Q158 38 146 70Z" fill="'+U("dk")+'"/><path d="M181 84 Q188 48 178 43 Q165 50 156 72Z" fill="'+U("er")+'"/>'
    + furStrokes(["M176 76 Q178 60 175 52","M170 76 Q170 62 170 56","M164 76 Q164 66 165 60"], c.mask, .45) + '</g>'
    + '<g filter="'+U("fur")+'">'
    + furTufts(130,116,67,58,c.body2,80,6,0,undefined,3)
    // 脸颊绒毛
    + '<path d="M66 128 Q50 136 58 146 Q62 140 70 142 Q58 152 70 158 Q76 150 82 152 Q76 164 90 164 L96 130Z" fill="'+c.body+'"/>'
    + '<path d="M194 128 Q210 136 202 146 Q198 140 190 142 Q202 152 190 158 Q184 150 178 152 Q184 164 170 164 L164 130Z" fill="'+c.body+'"/>'
    + '<ellipse cx="130" cy="116" rx="68" ry="59" fill="'+U("h")+'"/>'
    + '</g>'
    + '<g clip-path="'+U("ch")+'">'
    + '<ellipse cx="130" cy="116" rx="68" ry="59" filter="'+U("grain")+'"/>'
    + '<ellipse cx="108" cy="80" rx="36" ry="20" fill="#fff" opacity=".22" filter="'+U("soft")+'"/>'
    + '<ellipse cx="184" cy="150" rx="30" ry="26" fill="'+c.deep+'" opacity=".4" filter="'+U("soft")+'"/>'
    + '<ellipse cx="76" cy="150" rx="22" ry="22" fill="'+c.deep+'" opacity=".22" filter="'+U("soft")+'"/>'
    + '</g>'
    + '<g class="face">'
    // 额头白色面罩
    + '<path d="M68 90 Q100 66 130 80 Q160 66 192 90 Q178 104 160 100 Q146 98 130 91 Q114 98 100 100 Q82 104 68 90Z" fill="'+U("mk")+'" filter="'+U("fur")+'"/>'
    + '<path d="M127 70 L133 70 L131.5 96 L128.5 96Z" fill="'+c.dark+'" opacity=".75"/>'
    // 眼下白斑 & 脸颊
    + '<ellipse cx="104" cy="138" rx="11" ry="6" fill="'+c.mask+'" opacity=".85" filter="'+U("soft2")+'"/>'
    + '<ellipse cx="156" cy="138" rx="11" ry="6" fill="'+c.mask+'" opacity=".85" filter="'+U("soft2")+'"/>'
    + '<ellipse cx="73" cy="137" rx="15" ry="11" fill="'+c.belly+'" opacity=".35" filter="'+U("soft2")+'"/>'
    + '<ellipse cx="187" cy="137" rx="15" ry="11" fill="'+c.belly+'" opacity=".35" filter="'+U("soft2")+'"/>'
    // 眼睛
    + '<g class="eyeL"><ellipse cx="104" cy="120" rx="13.5" ry="15.5" fill="#2a201b"/><ellipse cx="104" cy="120" rx="12" ry="14" fill="'+U("ey")+'"/>'
    + '<ellipse class="pupil" cx="104" cy="121" rx="5.2" ry="11" fill="#140f0d"/><circle cx="108.5" cy="114" r="3.8" fill="#fff" opacity=".95"/><circle cx="100" cy="126" r="1.8" fill="#fff" opacity=".55"/>'
    + '<path d="M91 116 Q104 104 117 116" stroke="#1c1512" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/></g>'
    + '<g class="eyeR"><ellipse cx="156" cy="120" rx="13.5" ry="15.5" fill="#2a201b"/><ellipse cx="156" cy="120" rx="12" ry="14" fill="'+U("ey")+'"/>'
    + '<ellipse class="pupil" cx="156" cy="121" rx="5.2" ry="11" fill="#140f0d"/><circle cx="160.5" cy="114" r="3.8" fill="#fff" opacity=".95"/><circle cx="152" cy="126" r="1.8" fill="#fff" opacity=".55"/>'
    + '<path d="M143 116 Q156 104 169 116" stroke="#1c1512" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/></g>'
    + '<g class="lidL"><ellipse cx="104" cy="120" rx="14.5" ry="16.5" fill="'+c.body+'"/><path d="M91 122 Q104 128 117 122" stroke="'+c.deep+'" stroke-width="1.2" fill="none" opacity=".5"/></g>'
    + '<g class="lidR"><ellipse cx="156" cy="120" rx="14.5" ry="16.5" fill="'+c.body+'"/><path d="M143 122 Q156 128 169 122" stroke="'+c.deep+'" stroke-width="1.2" fill="none" opacity=".5"/></g>'
    + '<path class="happyL" d="M92 123 Q104 109 116 123" stroke="#2a201c" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0"/>'
    + '<path class="happyR" d="M144 123 Q156 109 168 123" stroke="#2a201c" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0"/>'
    // 口鼻
    + '<ellipse cx="130" cy="150" rx="23" ry="16" fill="'+U("mk")+'" opacity=".55" filter="'+U("soft2")+'"/>'
    + '<ellipse cx="130" cy="144" rx="21" ry="14.5" fill="'+U("dk")+'"/>'
    + '<ellipse cx="124" cy="139" rx="7" ry="3" fill="#fff" opacity=".10"/>'
    + '<path d="M122.5 139 Q130 134.5 137.5 139 Q135 147 130 148 Q125 147 122.5 139Z" fill="#120c0a"/>'
    + '<ellipse cx="127" cy="138.5" rx="2.2" ry="1.2" fill="#fff" opacity=".35"/>'
    + '<circle cx="111" cy="143" r="2.6" fill="'+c.mask+'"/><circle cx="149" cy="143" r="2.6" fill="'+c.mask+'"/>'
    + '<g class="mouth"><path d="M130 148 L130 153 M130 153 Q123.5 159.5 118 154 M130 153 Q136.5 159.5 142 154" stroke="#1a1210" stroke-width="2" fill="none" stroke-linecap="round"/></g>'
    + '<g class="mouthOpen" opacity="0"><ellipse cx="130" cy="158" rx="8.5" ry="6.5" fill="#5a2320"/><ellipse cx="130" cy="161" rx="5" ry="3" fill="#d4716a"/></g>'
    + '<g stroke="#fffaf2" stroke-width="1.3" opacity=".75" stroke-linecap="round"><path d="M108 146 C 92 142 80 139 66 138"/><path d="M108 150 C 90 150 78 152 64 156"/><path d="M109 154 C 94 158 84 162 72 168"/><path d="M152 146 C 168 142 180 139 194 138"/><path d="M152 150 C 170 150 182 152 196 156"/><path d="M151 154 C 166 158 176 162 188 168"/></g>'
    + '<ellipse class="blushL" cx="88" cy="141" rx="10" ry="5.5" fill="#ea8a7a" opacity="0" filter="'+U("soft2")+'"/>'
    + '<ellipse class="blushR" cx="172" cy="141" rx="10" ry="5.5" fill="#ea8a7a" opacity="0" filter="'+U("soft2")+'"/>'
    + '</g>'
    + hat
    + '</g>';

  const arms = '<g class="armL"><ellipse cx="92" cy="226" rx="13.5" ry="25" fill="'+U("b")+'" transform="rotate(18 92 226)"/><g filter="'+U("fur")+'"><ellipse cx="86" cy="244" rx="12" ry="9" fill="'+c.body2+'"/></g><path d="M80 244 v6 M86 246 v6 M92 244 v6" stroke="'+c.deep+'" stroke-width="1" opacity=".5"/></g>'
    + '<g class="armR"><ellipse cx="168" cy="226" rx="13.5" ry="25" fill="'+U("b")+'" transform="rotate(-18 168 226)"/><g filter="'+U("fur")+'"><ellipse cx="174" cy="244" rx="12" ry="9" fill="'+c.body2+'"/></g><path d="M168 244 v6 M174 246 v6 M180 244 v6" stroke="'+c.deep+'" stroke-width="1" opacity=".5"/></g>';

  return '<svg class="cat-svg" viewBox="0 0 260 300" data-coat="'+o.coat+'" style="width:100%;height:100%;overflow:visible">'
    + defs
    + '<ellipse class="shadow" cx="130" cy="284" rx="80" ry="13" fill="'+U("sh")+'"/>'
    + '<g class="cat-all">' + tail + body + head + arms + '</g>'
    + '<g class="fx"></g></svg>';
}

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
class Cat {
  constructor(el, opts){
    this.el = el; this.opts = opts||{};
    el.innerHTML = catSVG(this.opts);
    const q = s => el.querySelector(s);
    this.p = {all:q(".cat-all"), body:q(".body"), head:q(".head"), tail:q(".tail"), earL:q(".earL"), earR:q(".earR"),
      lidL:q(".lidL"), lidR:q(".lidR"), eyeL:q(".eyeL"), eyeR:q(".eyeR"), pupilL:q(".eyeL .pupil"), pupilR:q(".eyeR .pupil"),
      happyL:q(".happyL"), happyR:q(".happyR"), mouth:q(".mouth"), mouthOpen:q(".mouthOpen"), armL:q(".armL"), armR:q(".armR"),
      blushL:q(".blushL"), blushR:q(".blushR"), fx:q(".fx"), shadow:q(".shadow")};
    this.s = {sx:1, sy:1, rot:0, y:0, hx:0, hy:0, hrot:0, tail:0, ear:0, lid:0, happy:0, px:0, py:0, mouth:0, armL:0, armR:0, blush:0, hs:0};
    this.v = {sx:0, sy:0, rot:0, y:0, hx:0, hy:0, hrot:0, armL:0, armR:0, hs:0};   // 弹簧速度（弹性缓动）
    this.lastAct = performance.now(); this.purring = false; this.nextZ = 0; this.nextNote = 0;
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
    const now = performance.now(); this.lastAct = now;
    if(this.sleep) this.wake();
    if(!this.petting){ this.petStart = now; this.petAcc = 0; }
    this.petting = true;
    // 眯眼 + 蹭手：头顶向手、耳朵向后抿、身体微微压低
    this.t.happy=1; this.t.lid=0; this.t.blush=.8; this.t.hrot = Math.max(-12,Math.min(12, dx*1.4 + this.t.hrot*.5)); this.t.sy=.97; this.t.sx=1.025;
    this.t.hy=-2.5; this.t.ear=-.55; this.t.hs=.015;
    this.t.tail = 14;
    clearTimeout(this.petT); this.petT=setTimeout(()=>this.endPet(), 500);
    // 抚摸声：每滑动一段距离一声"沙"
    this.petAcc = (this.petAcc||0) + Math.abs(dx);
    if(this.petAcc>36){ this.petAcc=0; CCAudio.sfx("rub", Math.min(1.5, .7+Math.abs(dx)/28)); }
    // 摸了一小会儿开始呼噜
    if(!this.purring && now-this.petStart>650) this.startPurr();
    if(this.purring) this.purrUntil = now+1500;
    if(this.onPet && !this.petSaid){ this.petSaid=true; this.onPet(); CCAudio.sfx("heart"); setTimeout(()=>this.petSaid=false, 4000); }
  }
  endPet(){ if(!this.petting) return; this.petting=false; this.t.happy=0; this.t.blush=0; this.t.hrot=0; this.t.sy=1; this.t.sx=1; this.t.tail=0; this.t.hy=0; this.t.ear=0; this.t.hs=0; if(this.purring) this.purrUntil = performance.now()+1300; }
  startPurr(){ if(this.purring) return; this.purring=true; this.purrUntil=performance.now()+1500; this.nextNote=performance.now()+250; CCAudio.purr(true); }
  stopPurr(){ if(!this.purring) return; this.purring=false; CCAudio.purr(false); }
  wake(){ if(this.sleep){ CCAudio.sfx("wake"); } this.sleep=false; this.t.lid=0; this.t.hy=0; this.t.hrot=0; this.t.sy=1; this.lastAct=performance.now(); }
  tap(){
    this.lastAct = performance.now();
    if(this.sleep){ this.wake(); this.stretch(); return; }
    if(this.busy) return;
    this.t.ear=1; this.t.hy=-3; this.t.sy=1.045; this.t.sx=.975; setTimeout(()=>{this.t.ear=0; this.t.hy=0; this.t.sy=1; this.t.sx=1; this.blink();},260);
    CCAudio.sfx("mew", Math.random()<.35?"chirp":"soft");
    if(this.onTap) this.onTap();
  }
  annoyed(){
    this.say("别戳啦，我会害羞的…");
    CCAudio.sfx("hmph");
    this.t.hrot=-8; this.t.lid=.45; this.t.hx=-4;
    setTimeout(()=>{this.t.hrot=6; this.t.hx=4;},220);
    setTimeout(()=>{this.t.hrot=0; this.t.hx=0; this.t.lid=0;},700);
  }
  // 打哈欠 → 犯困睡着（一段时间没人理它）
  async fallAsleep(){
    if(this.busy||this.sleep) return; this.busy=true;
    CCAudio.sfx("yawn");
    this.t.hy=-6; this.t.mouth=1; this.t.armL=-34; this.t.armR=34; this.t.sy=1.05; this.t.sx=.97; this.t.lid=.5; await wait(1300);
    this.t.mouth=0; this.t.armL=0; this.t.armR=0; this.t.sy=1; this.t.sx=1; this.t.hy=4; this.t.hrot=-5;
    this.sleep=true; this.busy=false; this.nextZ=performance.now()+600; CCAudio.sfx("sleep");
  }
  blink(){ this.blinking=true; setTimeout(()=>{this.blinking=false; if(Math.random()<.25){ setTimeout(()=>this.blink(),160);} },130); }
  say(txt){ if(this.onSay) this.onSay(txt); }
  stretch(){ this.t.sy=1.08; this.t.sx=.95; this.t.armL=-40; this.t.armR=40; setTimeout(()=>{this.t.sy=1;this.t.sx=1;this.t.armL=0;this.t.armR=0;},700); }
  async eat(){
    this.busy=true; this.wake(); this.lastAct=performance.now();
    this.t.ear=1; this.t.sx=.96; this.t.sy=1.03; this.t.hy=2; this.t.mouth=1; CCAudio.sfx("drop"); await wait(200);   // 张嘴接住
    this.t.sx=1.02; this.t.sy=.98; this.t.hy=-4; await wait(180);
    for(let i=0;i<6;i++){                                     // 咀嚼：嘴一开一合 + 头点动 + 腮帮鼓起 + 碎屑
      const open = i%2===0; this.t.mouth = open?0:1; this.t.hy = open?-2.5:1.5; this.t.hs = open?.022:-.006;
      this.t.sy = open? 1.006 : .985; this.t.sx = open? .996 : 1.012; this.t.hrot = open? 1.6 : -1.6;
      CCAudio.sfx("chew", i); if(!open) this.crumbs(2);
      await wait(150);
    }
    this.t.mouth=0; this.t.hs=0; this.t.hrot=0; this.t.sy=1.04; this.t.hy=-5; CCAudio.sfx("swallow"); await wait(260);   // 咕嘟咽下去
    this.t.sy=1; this.t.sx=1; this.t.hy=0; this.t.happy=1; this.t.blush=.7; this.t.ear=0;
    CCAudio.sfx("mew","happy"); this.sparkles(4); this.hearts(); await wait(1200);
    this.t.happy=0; this.t.blush=0; this.busy=false;
  }
  async poop(){
    this.busy=true; this.wake();
    this.t.hrot=-12; this.t.hx=-6; await wait(380);
    this.t.sx=.95; this.t.sy=1.05; this.t.y=-6; await wait(200);
    this.t.rot=8; this.t.sy=.9; this.t.sx=1.08; this.t.y=4; CCAudio.sfx("gurgle"); await wait(900);
    this.t.rot=0; this.t.sy=1.04; this.t.sx=.98; this.t.y=-3; CCAudio.sfx("poop"); this.puff(); await wait(260);
    this.t.sy=1; this.t.sx=1; this.t.y=0; this.t.hrot=10; this.t.hx=4; this.t.happy=1; await wait(900);
    this.t.hrot=0; this.t.hx=0; this.t.happy=0; this.busy=false;
  }
  async celebrate(){
    this.busy=true;
    CCAudio.sfx("mew","happy");
    for(let i=0;i<2;i++){
      this.t.sy=.88; this.t.sx=1.1; await wait(150);                                   // 蓄力下蹲
      CCAudio.sfx("jump"); this.t.sy=1.1; this.t.sx=.93; this.t.y=-38; this.t.happy=1; this.t.armL=-60; this.t.armR=60; this.sparkles(3); await wait(290);   // 起跳拉伸
      this.t.y=0; this.t.sy=.9; this.t.sx=1.08; await wait(150); CCAudio.sfx("thud"); // 落地压扁
      this.t.sy=1; this.t.sx=1; await wait(130);
    }
    this.t.armL=0; this.t.armR=0; this.hearts(); this.notes(3); await wait(800); this.t.happy=0; this.busy=false;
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
  // ---- 粒子：爱心 / 星光 / 音符 / 碎屑 / 烟尘 / Z ----
  _fx(el, kf, dur, ease){ this.p.fx.appendChild(el); el.animate(kf,{duration:dur,easing:ease||"cubic-bezier(.2,.8,.2,1)"}).onfinish=()=>el.remove(); }
  _mk(tag, attrs){ const e=document.createElementNS("http://www.w3.org/2000/svg",tag); for(const k in attrs) e.setAttribute(k,attrs[k]); return e; }
  sparkles(n){
    for(let i=0;i<n;i++){
      const s=this._mk("path",{d:"M0 -8 Q1.2 -1.2 8 0 Q1.2 1.2 0 8 Q-1.2 1.2 -8 0 Q-1.2 -1.2 0 -8Z", fill: i%2? "#ffd36b":"#fff3c4"});
      const x=70+Math.random()*120, y=60+Math.random()*90, dx=(Math.random()-.5)*50;
      this._fx(s,[{transform:"translate("+x+"px,"+y+"px) scale(0) rotate(0deg)",opacity:0},{transform:"translate("+(x+dx*.5)+"px,"+(y-14)+"px) scale(1.1) rotate(60deg)",opacity:1,offset:.35},{transform:"translate("+(x+dx)+"px,"+(y-34)+"px) scale(0) rotate(140deg)",opacity:0}], 900+Math.random()*400);
    }
  }
  notes(n){
    for(let i=0;i<n;i++){
      const t=this._mk("text",{"font-size":"22","font-weight":"700",fill:i%2?"#8a5a36":"#c8372d","text-anchor":"middle"}); t.textContent=i%2?"♪":"♫";
      const x=90+Math.random()*90;
      this._fx(t,[{transform:"translate("+x+"px,110px) scale(.4) rotate(-10deg)",opacity:0},{transform:"translate("+(x+14)+"px,70px) scale(1) rotate(8deg)",opacity:1,offset:.3},{transform:"translate("+(x-8)+"px,10px) scale(.9) rotate(-8deg)",opacity:0}], 1500+Math.random()*500, "ease-out");
    }
  }
  crumbs(n){
    for(let i=0;i<n;i++){
      const c=this._mk("circle",{r:(1.6+Math.random()*1.6).toFixed(1), fill: Math.random()<.5? "#c8372d":"#9a5a36"});
      const dir=Math.random()<.5?-1:1, x=130+dir*8, y=162, vx=dir*(14+Math.random()*22);
      this._fx(c,[{transform:"translate("+x+"px,"+y+"px)",opacity:1},{transform:"translate("+(x+vx*.6)+"px,"+(y-8)+"px)",opacity:1,offset:.35},{transform:"translate("+(x+vx)+"px,"+(y+34)+"px)",opacity:0}], 620+Math.random()*200, "ease-in");
    }
  }
  puff(){
    for(let i=0;i<4;i++){
      const c=this._mk("circle",{r:"9",fill:"rgba(255,255,255,.75)"}); const x=176+(Math.random()-.5)*30, y=268+(Math.random()-.5)*10;
      this._fx(c,[{transform:"translate("+x+"px,"+y+"px) scale(.3)",opacity:.9},{transform:"translate("+(x+(Math.random()-.3)*26)+"px,"+(y-18)+"px) scale(1.7)",opacity:0}], 700+Math.random()*200);
    }
  }
  zzz(){
    const t=this._mk("text",{"font-size":"26","font-weight":"700",fill:"#5b7ca8","text-anchor":"middle","font-family":"serif"}); t.textContent=Math.random()<.5?"Z":"z";
    this._fx(t,[{transform:"translate(176px,72px) scale(.4)",opacity:0},{transform:"translate(186px,50px) scale(1)",opacity:1,offset:.22},{transform:"translate(196px,24px) scale(1.1)",opacity:.95,offset:.65},{transform:"translate(210px,-6px) scale(1.25)",opacity:0}], 2800, "ease-out");
  }
  raf(now){
    if(!this.el.isConnected){ if(this.purring) this.stopPurr(); return; }
    const dt = Math.min(.034, Math.max(.001,(now-(this.lastT||now))/1000)); this.lastT = now;
    const s=this.s, t=this.t;
    const br = Math.sin(now/(this.sleep? 900: (this.purring? 760:620)));
    const breathAmp = (this.sleep? .012 : .02) * (1 + (this.purrK||0)*1.5);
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
    // 弹簧（欠阻尼）：蹲下/起跳/落地有回弹，比线性插值更有"Q弹"感
    const sp=(key,target,K,Cc)=>{ const v=this.v; v[key] += (K*(target-s[key]) - Cc*v[key])*dt; s[key] += v[key]*dt; };
    sp("sx",t.sx,190,12); sp("sy",t.sy,190,12); sp("rot",t.rot,150,14); sp("y",t.y,170,13);
    sp("hx",t.hx + this.look.x*3,200,16); sp("hy",t.hy + this.look.y*2,200,16); sp("hrot",t.hrot + this.look.x*4,170,14);
    sp("hs",t.hs||0,260,16);
    // 呼噜：身体起伏幅度变大 + 微颤
    this.purrK = lerp(this.purrK||0, this.purring?1:0, .08); const pk=this.purrK;
    if(this.purring && now>this.purrUntil && !this.petting) this.stopPurr();
    if(this.purring && now>this.nextNote){ this.nextNote = now+1000+Math.random()*500; if(Math.random()<.6) this.notes(1); else this.hearts(); }
    // 自动犯困：一段时间没人理它
    if(this.opts.autoSleep && !this.sleep && !this.busy && !this.petting && !this.purring && now-Math.max(this.lastAct, Cat.act||0) > (window.__CC_SLEEP_MS||40000)){ this.fallAsleep(); }
    if(this.sleep && now>this.nextZ){ this.nextZ = now+2500; this.zzz(); }
    const tailWave = Math.sin(now/700)*6 + Math.sin(now/1700)*3;
    s.tail = lerp(s.tail, t.tail + tailWave - s.rot*1.5, .08);
    s.ear = lerp(s.ear, t.ear, .2);
    s.happy = lerp(s.happy, t.happy, .15);
    s.px = lerp(s.px, this.look.x*2.5, .12); s.py = lerp(s.py, this.look.y*2, .12);
    s.mouth = lerp(s.mouth, t.mouth, .3);
    sp("armL",t.armL,220,15); sp("armR",t.armR,220,15);
    s.blush = lerp(s.blush, t.blush, .1);
    const p=this.p;
    p.all.style.transform = "translateY("+s.y+"px) rotate("+s.rot+"deg)";
    p.all.style.transformOrigin = "130px 280px"; p.all.style.transformBox="view-box";
    const shiver = Math.sin(now/42)*.0035*pk;
    const bsx = s.sx*(1-br*breathAmp*.6+shiver), bsy = s.sy*(1+br*breathAmp+shiver*.6)*(this.digesting?1.015:1);
    p.body.style.transform = "scale("+bsx+","+bsy+")"; p.body.style.transformOrigin="130px 278px"; p.body.style.transformBox="view-box";
    this.hLag = lerp(this.hLag||0, br, .08);
    p.head.style.transform = "translate("+(s.hx+Math.sin(now/40)*.3*pk)+"px, "+(s.hy - this.hLag*1.6)+"px) rotate("+s.hrot+"deg) scale("+(1+s.hs)+","+(1-s.hs*.8)+")";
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
