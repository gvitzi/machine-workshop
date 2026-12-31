const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../machine-workshop-v0.36.html'),'utf8').split('<script>')[1].split('</script>')[0];
const c=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $=id'))+'\nthis.api={O,initWorld,stepWorld,sparkPort,cablePoints,fuseBurnedAt,packShare,unpackShare};',c);
vm.runInContext(src.slice(src.indexOf('function fuseNode('),src.indexOf('function beltNode('))+'\nthis.fuseNode=fuseNode;this.cordEndpointNode=cordEndpointNode',c);
const {O,initWorld,stepWorld,sparkPort,cablePoints,fuseBurnedAt,packShare,unpackShare}=c.api;
const rocket=O('rocket',420,440,0,{id:'rocket'}),candle=O('candle',120,480,0,{id:'candle'}),floor=O('floor',450,470,0,{id:'floor'});
assert.equal(sparkPort(rocket).y,470);assert.equal(sparkPort({...rocket,a:90}).x,390);
assert.equal(c.fuseNode(sparkPort(rocket),[rocket]).id,'rocket');
assert.equal(c.fuseNode({x:rocket.x,y:rocket.y},[rocket]).id,'rocket');
const f=O('fuse',0,0,0,{id:'fuse',nodes:[{id:'candle'},{id:'rocket'}]});
assert.equal(cablePoints(f,[rocket,candle])[1].body.id,'rocket');
assert.equal(c.cordEndpointNode({...f,nodes:[{id:'candle'},{x:350,y:440}]},1,sparkPort(rocket),[candle,rocket]).id,'rocket');
const round=unpackShare(packShare({name:'rocket fuse',levelName:'Free build',parts:[rocket,candle,f,floor]}));assert.equal(round.parts.find(p=>p.type==='fuse').nodes[1].id,round.parts.find(p=>p.type==='rocket').id);
function simulate(nodes,lit=true,cut=false){
 const w=initWorld([rocket,...(lit?[candle]:[]),floor,{...f,nodes:lit?nodes:nodes.map(n=>n.id==='candle'?{x:120,y:463}:n)}]);const r=w.parts.find(p=>p.type==='rocket'),cord=w.parts.find(p=>p.type==='fuse');cord.cut=cut;
 const endpoint=nodes[0].id==='rocket'?0:1;let launch=null;for(let i=0;i<240;i++){stepWorld(w);if(r.active&&launch===null){assert(fuseBurnedAt(cord,endpoint));launch=w.t}}
 return {r,launch};
}
for(const nodes of [f.nodes,[...f.nodes].reverse()]){const result=simulate(nodes);assert(result.launch>.3&&result.launch<1.5);assert(result.r.y<250,'rocket should fly after ignition');assert(!simulate(nodes,false).r.active);assert(!simulate(nodes,true,true).r.active);}
console.log('PASS rocket fuse snap, rotated tail, endpoint editing, save/share, both burn directions, delayed launch, and unlit/cut no launch');
