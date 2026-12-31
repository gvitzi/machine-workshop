// Each compression coil has a rear half-turn and an overlapping front half-turn.
function drawSpringArt(svg,width){
 const ns='http://www.w3.org/2000/svg',count=Math.max(1,Math.round(width/34)),step=width/count;
 svg.setAttribute('viewBox','0 0 '+width+' 30');svg.replaceChildren();
 const add=(tag,cls,attrs)=>{const n=document.createElementNS(ns,tag);n.setAttribute('class',cls);for(const [key,val] of Object.entries(attrs))n.setAttribute(key,String(val));svg.append(n)};
 let back='',front='',arrows='';
 for(let i=0;i<count;i++){
  const mid=(i+.5)*step,l=mid-11,r=mid+11;
  for(let j=0;j<4;j++){
   const y=7+j*4.5;
   back+='M '+l+' '+y+' C '+l+' '+(y-3)+' '+r+' '+(y-3)+' '+r+' '+y+' ';
   front+='M '+r+' '+y+' C '+r+' '+(y+3)+' '+l+' '+(y+3.5)+' '+l+' '+(y+4.5)+' ';
  }
  arrows+='M '+(mid-3)+' 5.5 L '+mid+' 2.5 L '+(mid+3)+' 5.5 ';
 }
 add('path','spring-rear',{d:back});
 add('path','spring-wire-edge',{d:front});
 add('path','spring-wire',{d:front});
 add('rect','spring-base',{x:.75,y:23.5,width:width-1.5,height:5.75,rx:1.5});
 add('path','spring-base-inset',{d:'M 4 25.5 H '+(width-4)});
 add('rect','spring-launch',{x:.75,y:.75,width:width-1.5,height:7,rx:2});
 add('path','spring-direction',{d:arrows});
}

V('spring',null,null,shape=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','spring-art');svg.setAttribute('aria-hidden','true');shape.append(svg)});
