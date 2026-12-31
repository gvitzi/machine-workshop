function drawCurvedPipeArt(shape){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 124 124');svg.setAttribute('class','pipe-art');
  // Fill only the quarter-turn channel between the two rails, keeping both mouths open.
  const channel=document.createElementNS(ns,'path');channel.setAttribute('class','pipe-channel');channel.setAttribute('d','M 2 35 A 87 87 0 0 1 89 122 L 35 122 A 33 33 0 0 0 2 89 Z');svg.append(channel);
  for(const [r,cls] of [[33,'pipe-rail'],[87,'pipe-rail']]){const path=document.createElementNS(ns,'path');path.setAttribute('class',cls);path.setAttribute('d','M 2 '+(122-r)+' A '+r+' '+r+' 0 0 1 '+(2+r)+' 122');svg.append(path)}shape.append(svg);
 }
V('curvedpipe',null,null,drawCurvedPipeArt);
