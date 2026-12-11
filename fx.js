/* 动效辅助：飞行（豆子/咖啡果飞入）、弹跳、飘字、粒子、成就横幅、数字滚动 */
const FX = {
  center(el){ const b=el.getBoundingClientRect(); return {x:b.left+b.width/2, y:b.top+b.height/2}; },
  local(root,x,y){ const r=root.getBoundingClientRect(), sc=(r.width/root.offsetWidth)||1; return {x:(x-r.left)/sc, y:(y-r.top)/sc}; },
  // 在 root 内放一个飞行物：从 from 到 to（视口坐标），带抛物线与缩放；返回 Promise
  fly(root, html, from, to, o){
    o=o||{}; const a=FX.local(root,from.x,from.y), b=FX.local(root,to.x,to.y);
    const el=document.createElement("div"); el.className="fly"; el.innerHTML=html; root.appendChild(el);
    const mx=(a.x+b.x)/2+(o.sway||0), my=Math.min(a.y,b.y)+(o.arc!=null?o.arc:-70), s0=o.s0||1, s1=o.s1!=null?o.s1:.4, rot=o.rot||0;
    const T=(p,s,r)=>"translate("+p.x.toFixed(1)+"px,"+p.y.toFixed(1)+"px) translate(-50%,-50%) scale("+s+") rotate("+r+"deg)";
    const an=el.animate([
      {transform:T(a,s0,0),opacity:1,easing:"cubic-bezier(.15,.75,.35,1)"},
      {transform:T({x:mx,y:my},s0*1.15,rot*.5),opacity:1,offset:.42,easing:"cubic-bezier(.55,0,.85,.45)"},
      {transform:T(b,s1,rot),opacity:.95}
    ],{duration:o.dur||700,delay:o.delay||0,fill:"both"});
    return an.finished.then(()=>{ el.remove(); }).catch(()=>{ el.remove(); });
  },
  bump(el,big){ if(!el||!el.animate) return; el.animate([{transform:"scale(1)"},{transform:"scale("+(big||1.32)+")"},{transform:"scale(.93)"},{transform:"scale(1)"}],{duration:440,easing:"cubic-bezier(.34,1.56,.64,1)"}); },
  floatText(root,text,at,color){
    const p=FX.local(root,at.x,at.y), el=document.createElement("div"); el.className="floattxt"; el.textContent=text; if(color) el.style.color=color; root.appendChild(el);
    const an=el.animate([{transform:"translate("+p.x+"px,"+p.y+"px) translate(-50%,-50%) scale(.6)",opacity:0},{transform:"translate("+p.x+"px,"+(p.y-18)+"px) translate(-50%,-50%) scale(1.12)",opacity:1,offset:.25},{transform:"translate("+p.x+"px,"+(p.y-58)+"px) translate(-50%,-50%) scale(1)",opacity:0}],{duration:1300,easing:"cubic-bezier(.2,.8,.2,1)"});
    an.onfinish=()=>el.remove();
  },
  // 在容器里喷一簇小粒子（相对容器坐标）
  burst(host,x,y,colors,n,spread){
    colors=colors||["#e8c98e"]; n=n||8; spread=spread||46;
    for(let i=0;i<n;i++){
      const d=document.createElement("div"); d.className="pt"; d.style.background=colors[i%colors.length]; d.style.left=x+"px"; d.style.top=y+"px"; const sz=3+Math.random()*4; d.style.width=d.style.height=sz+"px"; host.appendChild(d);
      const ang=Math.random()*Math.PI*2, dist=spread*(.4+Math.random()*.8), dx=Math.cos(ang)*dist, dy=Math.sin(ang)*dist-10;
      d.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale(.9)",opacity:1,offset:.5},{transform:"translate("+dx*1.1+"px,"+(dy+22)+"px) scale(0)",opacity:0}],{duration:520+Math.random()*260,easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish=()=>d.remove();
    }
  },
  // 全屏淡入淡出（昼夜切换）
  tint(root,color){ const d=document.createElement("div"); d.className="tint"; d.style.background=color; root.appendChild(d); d.animate([{opacity:0},{opacity:.75,offset:.35},{opacity:0}],{duration:700,easing:"ease-in-out"}).onfinish=()=>d.remove(); },
  banner(root,icon,title,desc){
    const d=document.createElement("div"); d.className="achv"; d.innerHTML='<div class="ai">'+icon+'</div><div><b>'+title+'</b><span>'+desc+'</span></div>'; root.appendChild(d);
    const an=d.animate([{transform:"translate(-50%,-140%) scale(.85)",opacity:0},{transform:"translate(-50%,6%) scale(1.04)",opacity:1,offset:.45},{transform:"translate(-50%,0) scale(1)",opacity:1,offset:.6},{transform:"translate(-50%,0) scale(1)",opacity:1,offset:.9},{transform:"translate(-50%,-140%) scale(.9)",opacity:0}],{duration:3400,easing:"cubic-bezier(.2,.8,.2,1)"});
    an.onfinish=()=>d.remove();
  },
  countUp(el,from,to,dur,fmtf){
    if(!el||!el.firstChild) return; const t0=performance.now(), node=el.firstChild;
    const step=now=>{ const k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3); node.nodeValue=fmtf(from+(to-from)*e); if(k<1&&el.isConnected) requestAnimationFrame(step); else node.nodeValue=fmtf(to); };
    requestAnimationFrame(step);
  },
  beanHTML(){ return '<svg width="22" height="28" viewBox="-13 -18 26 36"><ellipse rx="12" ry="17" fill="#7a4a2a"/><ellipse rx="12" ry="17" fill="url(#none)"/><path d="M0 -14 Q-4.5 0 0 14" stroke="rgba(255,235,200,.55)" stroke-width="2" fill="none"/><ellipse cx="-4" cy="-8" rx="3" ry="5" fill="#fff" opacity=".28"/></svg>'; }
};
