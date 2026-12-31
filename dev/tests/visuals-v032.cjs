const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0],ctx=vm.createContext({});
vm.runInContext(src.slice(0,src.indexOf('const $=id'))+src.slice(src.indexOf('// BEGIN GENERATED ITEM VISUALS'),src.indexOf('function makeObject('))+'\nthis.api={ITEM_VISUALS,PARTS,O,initWorld,stepWorld,refreshItemVisual};',ctx);
const {ITEM_VISUALS,PARTS,O,initWorld,stepWorld,refreshItemVisual}=ctx.api;
assert.deepEqual(Object.keys(ITEM_VISUALS).sort(),Object.keys(PARTS).sort());
const artwork={};
for(const [type,visual] of Object.entries(ITEM_VISUALS)){
 const d=PARTS[type];
 if(visual.art){const raw=visual.art(d.w,d.h);assert(raw.startsWith('<'));assert(!/NaN|undefined|Infinity/.test(raw),type);artwork[type]=raw;}
 else assert.equal(typeof visual.mount,'function',type);
}
function mockVisual(type,p){
 const layers=new Map(),attrs=new Map(); let rebuilds=0;const get=n=>{if(!layers.has(n)){const a=new Map();layers.set(n,{a,style:{},setAttribute:(k,v)=>a.set(k,String(v)),firstElementChild:{setAttribute:(k,v)=>a.set('child:'+k,String(v))}})}return layers.get(n)};
 const svg={querySelector:s=>get(s.match(/"([^"]+)"/)[1]),setAttribute:(k,v)=>attrs.set(k,v),set innerHTML(v){rebuilds++;this.markup=v}};
 const e={itemArt:svg,dataset:{}};refreshItemVisual(e,p,PARTS[type]);const first=rebuilds;refreshItemVisual(e,p,PARTS[type]);assert.equal(rebuilds,first);
 return {e,svg,layers,attrs,count:()=>rebuilds};
}
for(const [type,v] of Object.entries(ITEM_VISUALS))if(v.art)mockVisual(type,{type,active:true,powered:true,spin:37,visualPhase:90,gaitPhase:1,vx:100,extension:20,beltPhase:17});
let fan=O('fan',200,100,0,{id:'f',powerTo:'o'}),bell=O('bell',300,100,0,{id:'b',powerTo:'o'}),world=initWorld([O('outlet',50,50,0,{id:'o'}),fan,bell]);
for(let i=0;i<10;i++)stepWorld(world);
const f=world.parts[1],b=world.parts[2];assert(f.visualPhase>0&&b.visualPhase>0);
const fanArt=mockVisual('fan',f),old=fanArt.layers.get('blades').a.get('transform');
refreshItemVisual(fanArt.e,f,PARTS.fan);assert.equal(fanArt.layers.get('blades').a.get('transform'),old);
stepWorld(world);refreshItemVisual(fanArt.e,f,PARTS.fan);assert.notEqual(fanArt.layers.get('blades').a.get('transform'),old);assert.equal(fanArt.count(),1);
f.powerTo=null;const phase=f.visualPhase;stepWorld(world);assert.equal(f.visualPhase,phase);
const c=mockVisual('conveyor',{type:'conveyor',beltPhase:9});assert.equal(c.layers.get('top-tread').a.get('stroke-dashoffset'),'-9');assert.equal(c.layers.get('return-tread').a.get('stroke-dashoffset'),'9');refreshItemVisual(c.e,{type:'conveyor',beltPhase:9},{...PARTS.conveyor,w:240});assert.equal(c.attrs.get('viewBox'),'0 0 240 24');assert.equal(c.count(),2);
assert.equal(initWorld([fan]).parts[0].visualPhase,0);
// The motor wheel uses the same 12-tooth sprocket profile as the gears.
assert.equal((artwork.wheel.match(/<rect /g)||[]).length,12);
assert.equal((artwork.gear.match(/<rect /g)||[]).length,12);
assert.equal(PARTS.wheel.r,32);
const motor=mockVisual('wheel',{type:'wheel',spin:37});
assert.equal(motor.layers.get('wheel').a.get('transform'),'rotate(37 32 32)');
refreshItemVisual(motor.e,{type:'wheel',spin:92},PARTS.wheel);
assert.equal(motor.layers.get('wheel').a.get('transform'),'rotate(92 32 32)');
assert.equal(motor.count(),1);
const winchArt=mockVisual('winch',{type:'winch',spin:40});
assert.match(artwork.winch,/data-layer="drum"/);
assert.equal(winchArt.layers.get('drum').a.get('transform'),'rotate(40 28 28)');
refreshItemVisual(winchArt.e,{type:'winch',spin:70},PARTS.winch);
assert.equal(winchArt.layers.get('drum').a.get('transform'),'rotate(70 28 28)');
assert.equal(winchArt.count(),1);
// Fan has an open front: visible rotating blades, no static crossbars or grille ring.
assert.equal((artwork.fan.match(/<path /g)||[]).length,3);
assert.equal((artwork.fan.match(/<circle /g)||[]).length,2);
assert(!artwork.fan.includes('M 3 28 H 53'));
assert(!artwork.fan.includes('r="18"'));
if(process.argv.includes('--art-json'))console.log(JSON.stringify(artwork));else console.log('PASS',Object.keys(PARTS).length,'item modules; SVG layers, power-dependent animation, pause/reset phase, conveyor direction, and resize-only markup rebuild');
