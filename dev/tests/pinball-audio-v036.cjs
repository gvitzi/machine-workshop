const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../machine-workshop-v0.36.html'),'utf8').split('<script>')[1].split('</script>')[0];
const c=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $=id'))+'\nthis.api={O,LEVELS,initWorld,stepWorld,collideSegment,collideCircle};',c);
const {O,LEVELS,initWorld,stepWorld,collideSegment,collideCircle}=c.api;
const l=LEVELS.find(l=>l.name==='Pinball playground');
assert(l);
const bowl=l.fixed.filter(p=>p.type==='spring'||p.type==='trampoline');
assert.equal(bowl.length,9);assert.equal(bowl.filter(p=>p.type==='spring').length,5);assert.equal(bowl.filter(p=>p.type==='trampoline').length,4);
assert(bowl[0].a>40&&bowl[8].a<-40&&bowl[4].a===0);
for(let i=0;i<4;i++){assert(Math.abs(bowl[i].x+bowl[8-i].x-900)<1e-6);assert.equal(bowl[i].y,bowl[8-i].y);assert(Math.abs(bowl[i].a+bowl[8-i].a)<1e-6)}

function play(extra){const w=initWorld([...l.fixed,...extra]),events=[];for(let i=0;i<2400&&!w.won;i++){stepWorld(w);events.push(...w.audioEvents.splice(0).map(e=>e.type))}return {w,events}}
// A marble sent into the curved pipe from its left entrance must emerge downward.
const probe=initWorld([O('ball',720,140,0,{id:'probe'}),...l.fixed.filter(p=>p.type!=='ball')]);
probe.parts[0].vx=300;
let emerged=false;
for(let i=0;i<100;i++){stepWorld(probe);const b=probe.parts[0];if(b.y>210&&b.x>780&&b.x<855){emerged=true;break}}
assert(emerged,'Curved pipe entry must be unobstructed');
assert(!play([]).w.won,'Starting arrangement should need a part');
const result=play(l.solution);assert(result.w.won);
assert.equal(result.events.at(-1),'success');for(const kind of ['bumper','trampoline','spring'])assert(result.events.filter(e=>e===kind).length>=2,'multiple '+kind+' impacts');
for(const kind of ['spring','trampoline','bumper']){
 const collision=kind==='bumper'?((b,p,w)=>collideCircle(b,p,false,w)):((b,p,w)=>collideSegment(b,p,1/120,null,w));
 let w=initWorld([O('ball',450,kind==='bumper'?210:275,0),O(kind,450,250+(kind==='bumper'?0:50),0)]);
 const [b,p]=w.parts;b.vy=180;collision(b,p,w);assert.equal(w.audioEvents[0]?.type,kind);
 b.y=kind==='bumper'?210:275;b.vy=180;collision(b,p,w);assert.equal(w.audioEvents.length,1,'duplicate contact');
}
const w=initWorld([O('ball',450,325,0),O('spring',450,300,0)]);
w.parts[0].vy=-180;collideSegment(...w.parts,1/120,null,w);assert(!w.audioEvents.some(e=>e.type==='spring'),'spring underside must not sound like a launch');
let oscillators=0,connected=0;const fxBus={};
const param=()=>({setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}});
const audio={state:'running',currentTime:1,createOscillator(){oscillators++;return {frequency:param(),connect(g){return g},start(){},stop(){},disconnect(){}}},createGain(){return {gain:param(),connect(bus){assert.equal(bus,fxBus);connected++;return bus},disconnect(){}}}};
Object.assign(c,{gameAudio:audio,fxBus,audioPrefs:{muted:false,fx:.75},audioBuffers:new Map()});
vm.runInContext(src.slice(src.indexOf('const BOUNCE_TONES='),src.indexOf('function flushFx('))+'\nthis.playFx=playFx;',c);
for(const kind of ['spring','trampoline','bumper'])c.playFx(kind,.8);
assert.equal(oscillators,6);assert.equal(connected,6);
c.audioPrefs.muted=true;c.playFx('spring',1);assert.equal(oscillators,6);
c.audioPrefs.muted=false;c.audioPrefs.fx=0;c.playFx('bumper',1);assert.equal(oscillators,6);
console.log('PASS pinball solution, distinct impact events, collision cooldown, directional spring, offline FX playback and mute/volume controls');
