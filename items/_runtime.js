// The same renderer is called for the inventory, ghost and board.
// Only geometry changes rebuild markup; animation updates named layer attributes.
function mountItemVisual(el,shape,p){
 const visual=ITEM_VISUALS[p.type];
 if(!visual)return;
 if(visual.mount){visual.mount(shape);return}
 el.classList.add('svg-item');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','item-art');svg.setAttribute('aria-hidden','true');
 shape.append(svg);el.itemArt=svg;
}
function refreshItemVisual(el,p,d){
 const svg=el.itemArt,visual=ITEM_VISUALS[p.type];if(!svg||!visual)return;
 const geometry=d.w+'x'+d.h;
 if(el.dataset.visualGeometry!==geometry){
  svg.setAttribute('viewBox','0 0 '+d.w+' '+d.h);
  svg.innerHTML=visual.art(d.w,d.h);
  el.dataset.visualGeometry=geometry;
 }
 visual.update?.(svg,p,d);
}
