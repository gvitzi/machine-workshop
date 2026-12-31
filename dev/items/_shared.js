// Item visuals are authored as SVG markup in local physics units.
// Theme variables resolve inside the inline SVG, with no asset requests.
const ITEM_VISUALS=Object.create(null);
const V=(type,art,update=null,mount=null)=>{ITEM_VISUALS[type]={art,update,mount}};
const C=(x,y,r,fill,stroke='metal-edge',sw=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--${fill})" stroke="var(--${stroke})" stroke-width="${sw}"/>`;
const R=(x,y,w,h,fill,stroke='metal-edge',rx=3,sw=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="var(--${fill})" stroke="var(--${stroke})" stroke-width="${sw}"/>`;
const P=(d,fill='none',stroke='metal-edge',sw=1.5,extra='')=>`<path d="${d}" fill="${fill==='none'?'none':'var(--'+fill+')'}" stroke="var(--${stroke})" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const G=(name,art)=>`<g data-layer="${name}">${art}</g>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const around=(n,x,y,f)=>repeat(n,i=>`<g transform="rotate(${i*360/n} ${x} ${y})">${f(i)}</g>`);
const layer=(svg,name)=>svg.querySelector?.('[data-layer="'+name+'"]');
const transform=(svg,name,value)=>layer(svg,name)?.setAttribute('transform',value);
const turn=(svg,name,angle,x,y)=>transform(svg,name,`rotate(${angle} ${x} ${y})`);
const show=(svg,name,val)=>layer(svg,name)?.setAttribute('visibility',val?'visible':'hidden');
const metalCase=(w,h)=>R(1,1,w-2,h-2,'metal','metal-edge',6)+P('M6 5 H'+(w-6),'none','metal-glint',2);
const rotor=(cx,cy,r,blade='fan')=>around(3,cx,cy,()=>P(`M ${cx} ${cy} Q ${cx-r*.85} ${cy-r*.4} ${cx-r*.35} ${cy-r*.91} Q ${cx+r*.32} ${cy-r*1.05} ${cx+r*.26} ${cy-r*.38} Z`,blade,'fan-edge',1.2));
const sprocket=(cx,cy,r)=>around(12,cx,cy,()=>R(cx-r*.12,cy-r,r*.24,r*.28,'metal-edge','metal-edge',1,0))+C(cx,cy,r*.81,'metal','metal-edge',1.6)+around(6,cx,cy,()=>C(cx,cy-r*.51,r*.11,'heavy','metal-edge',.8))+C(cx,cy,r*.24,'metal-glint','metal-edge',1.5);
