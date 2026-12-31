// Each blade and finger loop is one rotating half around the same pivot.
function drawScissorsArt(shape){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 64 38');svg.setAttribute('class','scissors-art');svg.setAttribute('aria-hidden','true');
 const add=(parent,tag,cls,attrs)=>{const n=document.createElementNS(ns,tag);n.setAttribute('class',cls);for(const [key,value] of Object.entries(attrs))n.setAttribute(key,String(value));parent.append(n);return n};
 for(const [half,y] of [['lower',15],['upper',23]]){
  const arm=add(svg,'g','scissor-arm '+half,{});
  add(arm,'path','scissor-blade',{d:'M 17 '+y+' Q 23 15 30 15 L 62 17 Q 63 18 61 19 L 33 23 Q 26 24 17 '+y+' Z'});
  add(arm,'path','scissor-edge',{d:'M 32 21 L 59 18.5'});
  add(arm,'ellipse','scissor-grip-outline',{cx:11,cy:y,rx:9,ry:6});
  add(arm,'ellipse','scissor-grip',{cx:11,cy:y,rx:9,ry:6});
 }
 add(svg,'circle','scissor-pivot',{cx:30,cy:19,r:3.5});
 add(svg,'path','scissor-screw',{d:'M 28.5 19 H 31.5'});
 shape.append(svg);
}

V('scissors',null,null,drawScissorsArt);
