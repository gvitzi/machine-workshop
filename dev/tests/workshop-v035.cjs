const fs=require('fs'),vm=require('vm'),assert=require('assert');const src=fs.readFileSync(require('path').join(__dirname,'../machine-workshop-v0.35.html'),'utf8').split('<script>')[1].split('</script>')[0];const context={console};vm.createContext(context);vm.runInContext(src.slice(0,src.indexOf('const $=id'))+'\nthis.api={PARTS,LEVELS,O,initWorld,stepWorld,packShare,unpackShare,validateSave,resizeLength,partWidth,partSpec,pipeEdges,driveHub};',context);const {PARTS,LEVELS,O,initWorld,stepWorld,packShare,unpackShare,validateSave,resizeLength,partWidth,partSpec,pipeEdges,driveHub}=context.api;
const o=(t,x,y,id,extra={})=>O(t,x,y,extra.a??0,{id,...extra}), run=(w,n=120)=>{for(let i=0;i<n;i++)stepWorld(w);return w}, get=(w,id)=>w.parts.find(p=>p.id===id);
for(const level of LEVELS.filter(l=>l.stock)){const objects=[...level.fixed,...level.solution].map((p,i)=>({...p,id:p.id??'test'+i,powerTo:level.solutionWires?.[p.id]??p.powerTo}));const w=run(initWorld(objects),2400);assert(w.won,'Existing puzzle failed '+level.name)}
console.log('All existing puzzle solutions passed');
let w=run(initWorld([o('outlet',20,20,'o'),o('wheel',100,100,'m',{powerTo:'o'}),o('gear',210,100,'g'),o('gear',268,100,'g2'),o('generator',380,100,'gen'),o('lamp',500,100,'l',{powerTo:'gen'}),o('drivebelt',0,0,'b',{nodes:[{id:'m'},{id:'g'}]}),o('drivebelt',0,0,'b2',{nodes:[{id:'g2'},{id:'gen'}]})]),15);
assert(get(w,'g').drive>0&&get(w,'g2').drive<0&&get(w,'gen').active&&get(w,'l').powered);console.log('Motor, belts, meshed gears, generator, lamp passed');
w=run(initWorld([o('outlet',20,20,'o'),o('fan',100,100,'f',{powerTo:'o'}),o('turbine',200,100,'t'),o('generator',320,100,'g'),o('drivebelt',0,0,'b',{nodes:[{id:'t'},{id:'g'}]})]),5);assert(get(w,'g').active);console.log('Fan and turbine passed');
w=run(initWorld([o('outlet',20,20,'o'),o('laser',100,100,'l',{powerTo:'o'}),o('mirror',300,100,'m',{a:45}),o('sensor',300,250,'s',{a:90}),o('bell',450,300,'b',{powerTo:'s'})]),5);assert(get(w,'s').active&&get(w,'b').powered,JSON.stringify(w.beams));console.log('Reflected light powers sensor and bell');
w=run(initWorld([o('outlet',20,20,'o'),o('spotlight',100,100,'f',{powerTo:'o'}),o('lens',200,100,'l'),o('cannon',308,116,'c')]),10);assert(get(w,'c').active,JSON.stringify(w.beams));console.log('Focused light activates cartoon cannon');
w=initWorld([o('outlet',20,20,'o'),o('wheel',100,100,'m',{powerTo:'o'}),o('winch',240,100,'w'),o('crate',240,250,'c'),o('drivebelt',0,0,'b',{nodes:[{id:'m'},{id:'w'}]}),o('cable',0,0,'r',{nodes:[{id:'w'},{id:'c'}]})]);run(w,120);assert(get(w,'c').y<235);console.log('Winch lifts crate');
w=run(initWorld([o('brick',450,300,'w'),o('ball',450,100,'b')]),240);assert(get(w,'b').y<270);console.log('Brick wall collision passed');
w=run(initWorld([o('trampoline',450,300,'t'),o('ball',450,100,'b')]),130);assert(get(w,'b').vy<0);console.log('Trampoline bounce passed');
w=initWorld([o('pipe',300,250,'p'),o('ball',250,250,'b')]);get(w,'b').vx=180;run(w,45);assert(get(w,'b').x>300&&get(w,'b').y<270);console.log('Straight pipe passed');
w=initWorld([o('curvedpipe',300,250,'p'),o('ball',215,190,'b')]);get(w,'b').vx=220;run(w,120);assert(get(w,'b').y>300&&get(w,'b').x>240);console.log('Curved pipe passed');
const save={name:'Test',levelName:'Free build',parts:[o('gear',100,100,1),o('generator',250,100,2),o('drivebelt',0,0,3,{nodes:[{id:1},{id:2}]}),...Object.keys(PARTS).filter(t=>!['gear','generator','drivebelt','cable','fuse'].includes(t)).map((t,i)=>o(t,400,200,i+4))]};const decoded=unpackShare(packShare(save));validateSave(decoded);assert(decoded.parts.length===save.parts.length);console.log('Save/share validation passed');

const close=(a,b)=>assert(Math.abs(a-b)<1e-7, a+' != '+b);
let part=o('ramp',400,240,1,{a:30});let resized={...part,...resizeLength(part,1,90)};assert.equal(partWidth(resized),310);
close(part.x-Math.cos(Math.PI/6)*110,resized.x-Math.cos(Math.PI/6)*155);close(part.y-Math.sin(Math.PI/6)*110,resized.y-Math.sin(Math.PI/6)*155);
part=o('brick',790,250,1);resized={...part,...resizeLength(part,1,400)};close(resized.x+partWidth(resized)/2,900);
part=o('spring',350,240,1,{a:90});resized={...part,...resizeLength(part,-1,1000)};close(resized.y-partWidth(resized)/2,0);close(resized.y+partWidth(resized)/2,285);
part=o('plank',450,300,1);resized={...part,...resizeLength(part,-1,-1000)};assert.equal(partWidth(resized),36);close(resized.x+partWidth(resized)/2,512.5);console.log('Resize anchor, rotated board limits and min length passed');
w=run(initWorld([o('brick',450,300,'wall',{sizeW:400}),o('ball',600,100,'b')]),240);assert(get(w,'b').y<270);
w=run(initWorld([o('plank',450,300,'plank',{sizeW:400}),o('ball',600,100,'b')]),240);assert(get(w,'b').y<290);
const ray=pipeEdges(o('pipe',450,250,1,{sizeW:300}));close(ray[0][0].x,300);close(ray[0][1].x,600);
close(driveHub(o('conveyor',450,250,1,{sizeW:300})).x,318);
console.log('Resized wall/plank collisions, pipe and mechanical hub geometry passed');
const sizedSave={name:'Resize',levelName:'Free build',parts:[o('ramp',450,200,1,{sizeW:280}),o('brick',400,300,2,{sizeW:220}),o('ball',400,100,3)]};
let encoded=packShare(sizedSave);assert.equal(encoded.p[0].length,8);assert.equal(encoded.p[2].length,7);const roundtrip=unpackShare(encoded);assert.equal(roundtrip.parts[0].sizeW,280);assert.equal(roundtrip.parts[1].sizeW,220);
assert.throws(()=>validateSave({...sizedSave,parts:[o('ball',450,250,1,{sizeW:100})]}));assert.throws(()=>validateSave({...sizedSave,parts:[o('ramp',450,250,1,{sizeW:999})]}));
console.log('Resize save/share roundtrip and invalid lengths rejected');
const faceError=(a,b)=>Math.abs(((a-b+45)%90+90)%90-45);
for(const surface of ['ramp','plank','brick','conveyor','seesaw']){
 const fixedAngle=surface==='seesaw'?15:30;
 const p=o(surface,450,300,'surface',{a:fixedAngle,sizeW:400});
 const b=o('crate',340,165,'crate');
 w=run(initWorld([p,b]),surface==='seesaw'?170:100);
 const crate=get(w,'crate'),track=get(w,'surface');
 assert(faceError(crate.a,track.a)<2.5,surface+' alignment: '+crate.a+' vs '+track.a);
 assert(crate.x>340,surface+' should slide right: '+crate.x);
 console.log(surface+' crate alignment passed: '+crate.a.toFixed(2)+'°');
}
w=run(initWorld([o('ramp',450,300,'r',{a:-30,sizeW:400}),o('crate',560,165,'crate')]),100);
assert(faceError(get(w,'crate').a,-30)<2.5);assert(get(w,'crate').x<560);console.log('Opposite slope alignment passed');
w=run(initWorld([o('plank',450,300,'p',{sizeW:400}),o('crate',450,100,'crate',{a:38})]),160);
assert(faceError(get(w,'crate').a,0)<.5);assert(Math.abs(get(w,'crate').y-272)<.5);console.log('Crate rotates flat on horizontal platform');
w=run(initWorld([o('crate',450,300,'crate',{a:31})]),180);
assert(faceError(get(w,'crate').a,0)<.5);assert(Math.abs(get(w,'crate').y-478)<.5);console.log('Crate settles flat on board floor');
w=run(initWorld([o('crate',450,50,'crate',{a:28})]),10);
assert.equal(get(w,'crate').a,28);console.log('Free fall preserves orientation');
const build=[o('ramp',450,300,'r',{a:30,sizeW:400}),o('crate',340,165,'crate',{a:12})];w=run(initWorld(build),150);assert.equal(build[1].a,12);assert.equal(initWorld(build).parts[1].a,12);console.log('Reset restores build orientation');
w=run(initWorld([o('flashlight',250,250,'f'),o('sensor',500,250,'s')]),10);assert(!get(w,'f').powered&&!get(w,'s').active);
w=run(initWorld([o('flashlight',250,250,'f',{switchOn:true}),o('sensor',500,250,'s')]),10);assert(get(w,'f').powered&&get(w,'s').active);
w=run(initWorld([o('flashlight',250,250,'f'),o('ball',244,80,'b'),o('sensor',500,250,'s')]),170);
assert(get(w,'f').switchOn&&get(w,'s').active,'Flashlight pressure switch should toggle once and stay on');
console.log('Flashlight pressure switch, independent battery and initial on/off states passed');
w=run(initWorld([o('spotlight',250,250,'f'),o('sensor',500,250,'s')]),10);assert(!get(w,'f').powered&&!get(w,'s').active);
w=run(initWorld([o('outlet',20,20,'o'),o('spotlight',250,250,'f',{powerTo:'o'}),o('sensor',500,250,'s')]),10);assert(get(w,'f').powered&&get(w,'s').active);
console.log('Wired spotlight requires external power');
const legacy={name:'legacy',levelName:'Free build',parts:[o('outlet',30,30,1),o('flashlight',300,250,2,{powerTo:1})]};const migrated=validateSave(legacy).parts;assert.equal(migrated[1].type,'spotlight');assert.equal(migrated[1].powerTo,1);
const flashSave={name:'flash',levelName:'Free build',parts:[o('flashlight',300,250,1,{switchOn:true})]};assert(unpackShare(packShare(flashSave)).parts[0].switchOn);console.log('Flashlight switch save/share state and legacy wired flashlight migration passed');
w=initWorld([o('outlet',20,20,'o'),o('conveyor',350,250,'c',{powerTo:'o',powered:true}),o('wheel',100,100,'m',{powerTo:'o'})]);
run(w,2);assert.equal(get(w,'c').drive,0);assert.equal(get(w,'c').beltPhase,0);assert(!get(w,'c').powered);
w.parts.push(o('drivebelt',0,0,'chain',{nodes:[{id:'m'},{id:'c'}],chainPhase:0}));run(w,2);assert(get(w,'c').beltPhase>0);let phase=get(w,'c').beltPhase;get(w,'chain').cut=true;run(w,2);assert.equal(get(w,'c').beltPhase,phase);assert.equal(get(w,'c').drive,0);
assert(!PARTS.conveyor.electric);
console.log('Conveyor cannot run on electrical power, starts from a chain, and stops when disconnected');
w=run(initWorld([o('outlet',20,20,'o'),o('wheel',100,100,'m',{powerTo:'o'}),o('gear',200,100,'g1'),o('gear',258,100,'g2'),o('conveyor',450,100,'c'),o('drivebelt',0,0,'b1',{nodes:[{id:'m'},{id:'g1'}]}),o('drivebelt',0,0,'b2',{nodes:[{id:'g2'},{id:'c'}]})]),1);assert(get(w,'c').beltPhase<0&&get(w,'b2').chainPhase<0&&get(w,'b1').chainPhase>0);console.log('Reverse gear transmission reverses conveyor and chain visuals');
const prefData=new Map(),prefStore={getItem:k=>prefData.get(k)??null,setItem:(k,v)=>prefData.set(k,v)};
const checkbox={checked:false},opt={value:'sandbox',dataset:{},textContent:''},theme={value:'blueprint',dataset:{},textContent:''};
context.localStorage=prefStore;context.document={documentElement:{dataset:{}},getElementById:id=>id==='uppercaseText'?checkbox:null,querySelectorAll:()=>[opt,theme].filter(e=>e.dataset.normalLabel)};
context.opt=opt;context.theme=theme;
vm.runInContext(src.slice(src.indexOf('const $=id'),src.indexOf("const stage=$('stage')"))+"\nsetOptionLabel(opt,'Sandbox');setOptionLabel(theme,'Blueprint');if(readUppercasePreference(localStorage))throw Error('Default should be off');applyUppercaseText(true);",context);
assert.equal(opt.textContent,'SANDBOX');assert.equal(theme.textContent,'BLUEPRINT');assert.equal(opt.value,'sandbox');assert.equal(theme.value,'blueprint');assert(checkbox.checked);assert.equal(prefStore.getItem('cw-dev-uppercase-text'),'true');
vm.runInContext("applyUppercaseText(readUppercasePreference(localStorage),false);applyUppercaseText(false);",context);assert.equal(opt.textContent,'Sandbox');assert.equal(theme.textContent,'Blueprint');assert(!checkbox.checked);assert.equal(prefStore.getItem('cw-dev-uppercase-text'),'false');
console.log('Uppercase setting, native dropdown labels, reversible casing and persistence passed');
// Physics audio events are queued per transition, not on every physics step.
w=run(initWorld([o('heavy',350,100,'metalball'),o('plank',350,300,'p')]),120);
assert(w.audioEvents.some(e=>e.type==='metal'));assert(w.audioEvents.filter(e=>e.type==='metal').length<12);console.log('Metal ball emits rate-limited impact FX');
w=run(initWorld([o('ball',100,80,'b'),o('switch',100,260,'s')]),180);
assert.equal(w.audioEvents.filter(e=>e.type==='switch').length,1);console.log('Mechanical switch emits one FX on activation');
w=run(initWorld([o('flashlight',250,250,'f'),o('ball',244,80,'b')]),170);
assert.equal(w.audioEvents.filter(e=>e.type==='switch').length,1);
w=run(initWorld([o('cannon',250,180,'c'),o('candle',204,177,'fire'),o('goal',520,240,'target')]),240);
assert.equal(w.audioEvents.filter(e=>e.type==='cannon').length,1);assert.equal(w.audioEvents.filter(e=>e.type==='success').length,1);console.log('Cannon emits single launch FX and target emits one success FX');
w=run(initWorld([o('outlet',20,20,'o'),o('lamp',180,180,'lamp',{powerTo:'o',objective:true})]),30);assert.equal(w.audioEvents.filter(e=>e.type==='success').length,1);
vm.runInContext("this.audioApi={normalizeAudioPrefs,readAudioPrefs,writeAudioPrefs}",context);
const ap=context.audioApi;assert.equal(ap.readAudioPrefs(prefStore).music,.35);ap.writeAudioPrefs(prefStore,{music:.22,fx:.9,muted:true});let savedAudio=ap.readAudioPrefs(prefStore);assert.equal(savedAudio.music,.22);assert.equal(savedAudio.fx,.9);assert(savedAudio.muted);assert.equal(ap.normalizeAudioPrefs({music:10,fx:-4}).music,1);assert.equal(ap.normalizeAudioPrefs({music:10,fx:-4}).fx,0);console.log('Independent music/FX levels and master mute persist');
vm.runInContext(src.slice(src.indexOf('function mechanismLevels('),src.indexOf('function updateMechanismAudio('))+'\nthis.levels=mechanismLevels;',context);
w=run(initWorld([o('outlet',20,20,'o'),o('splitter',100,50,'spl',{powerTo:'o'}),o('fan',200,100,'fan',{powerTo:'spl'}),o('wheel',450,100,'motor',{powerTo:'spl',powerSlot:1})]),5);
let levels=context.levels(w,true);assert(levels.fan>0&&levels.motor>0);levels=context.levels(w,false);assert.equal(levels.fan,0);assert.equal(levels.motor,0);console.log('Continuous fan/motor FX active only during running powered simulation');
for(const count of [0,1,2,3,4,10]){
 const parts=Array.from({length:count},()=>({type:'fan',powered:true}));
 parts.push({type:'fan',powered:false},{type:'wheel',powered:true,drive:190});
 const current=context.levels({parts},true);
 assert(Math.abs(current.fan-(count?Math.min(.65,.30+.12*count)*.5:0))<1e-9);
 assert(Math.abs(current.motor-.30)<1e-9);
}
console.log('Fan gain is exactly 50% of previous gain at every tested fan count; motor gain unchanged');

// Release URL and offline readiness must match the entire cached package.
context.URL=URL;context.clearTimeout=clearTimeout;
vm.runInContext(src.slice(src.indexOf('const AUDIO_FILES='),src.indexOf('const AUDIO_FILES=')+src.slice(src.indexOf('const AUDIO_FILES=')).indexOf(';')+1),context);
vm.runInContext(src.slice(src.indexOf('const APP_HTML='),src.indexOf('let installPrompt='))+'\nthis.releaseApi={releaseVersion,compareReleases,resolveReleaseURL,OFFLINE_FILES}',context);
const ra=context.releaseApi, base='https://example.com/machine-workshop/index.html';
assert.equal(ra.compareReleases('machine-workshop-v0.9.html','machine-workshop-v0.21.html'),-1);
assert.equal(ra.compareReleases('machine-workshop-v1.0.html','machine-workshop-v0.21.html'),1);
assert.equal(ra.compareReleases('machine-workshop-v0.21.0.html','machine-workshop-v0.21.html'),0);
assert.equal(ra.resolveReleaseURL('./machine-workshop-v0.22.html',base).url,'https://example.com/machine-workshop/machine-workshop-v0.22.html');
for(const invalid of ['https://other.example/machine-workshop-v0.22.html','../machine-workshop-v0.22.html','./foo/machine-workshop-v0.22.html','./machine-workshop-v0.22.html?x=y','./index.html'])assert.throws(()=>ra.resolveReleaseURL(invalid,base));
assert.equal(ra.OFFLINE_FILES.length,12);assert(ra.OFFLINE_FILES.includes('audio/music.mp3'));
console.log('Release version ordering and same-directory URL validation passed');
const els=new Map(),makeEl=()=>({textContent:'',hidden:false,classList:{toggle(k,v){this[k]=v}}});
context.document.getElementById=id=>{if(!els.has(id))els.set(id,makeEl());return els.get(id)};
context.location={href:base};context.navigator={serviceWorker:{controller:{scriptURL:new URL('./sw.js',base).href}}};context.window={caches:{}};
const cachedFiles=new Set(ra.OFFLINE_FILES.map(file=>new URL(file,base).href));
context.caches={match:async url=>cachedFiles.has(url)?{}:undefined};
vm.runInContext('let offlineReady=false,offlineTimer=null;\n'+src.slice(src.indexOf('function setOfflineStatus('),src.indexOf('async function prepareOffline('))+'\nthis.checkReady=checkOfflineReady',context);
(async()=>{assert(await context.checkReady());assert(!els.get('offlineCheck').hidden);assert.equal(els.get('offlineBadgeText').textContent,'Ready');cachedFiles.delete(new URL('audio/music.mp3',base).href);assert(!await context.checkReady());assert(els.get('offlineCheck').hidden);assert.equal(els.get('offlineBadgeText').textContent,'Not ready');console.log('Offline checkmark requires the full cached game and audio package')})().catch(e=>{console.error(e);process.exitCode=1});
// Separate sprockets and the generator's outlet use local, rotated coordinates.
vm.runInContext('this.portApi={driveHub,driveRadius,cablePoints,socketOffset}',context);
const pa=context.portApi, gen=o('generator',300,200,'gen'),tur=o('turbine',200,100,'tur'),chain=o('drivebelt',0,0,'belt',{nodes:[{id:'tur'},{id:'gen'}]});
assert.equal(pa.driveHub(gen).x,300);assert.equal(pa.driveHub(gen).y,158);assert.equal(pa.driveHub(tur).y,158);assert.equal(pa.driveRadius(gen),16);
assert.equal(pa.driveHub({...gen,a:90}).x,342);assert.equal(pa.driveHub({...gen,a:90}).y,200);assert(Math.abs(pa.driveHub({...tur,a:90}).x-142)<1e-6);
const anchors=pa.cablePoints(chain,[gen,tur]);assert.equal(anchors[0].y,158);assert.equal(anchors[1].x,300);assert.equal(anchors[1].y,158);
assert.equal(pa.socketOffset(gen),14);
vm.runInContext(src.slice(src.indexOf('function socketPoint('),src.indexOf('function powerPath('))+src.slice(src.indexOf('function powerSocketAt('),src.indexOf('function powerOccupied('))+'\nthis.socketApi={socketPoint,powerSocketAt}',context);
const sa=context.socketApi;
assert.equal(sa.socketPoint(gen).x,314);assert.equal(sa.socketPoint({...gen,a:90}).y,214);assert(sa.powerSocketAt(sa.socketPoint(gen),[gen]));assert.equal(sa.powerSocketAt(pa.driveHub(gen),[gen]),null);
context.parts=[gen,tur];
vm.runInContext(src.slice(src.indexOf('function beltNode('),src.indexOf('function cableTap('))+'\nthis.pickBelt=beltNode',context);
assert.equal(context.pickBelt(pa.driveHub(gen)).id,'gen');assert.equal(context.pickBelt(pa.driveHub(tur)).id,'tur');assert.equal(context.pickBelt({x:gen.x,y:gen.y}),null);assert.equal(context.pickBelt({x:tur.x,y:tur.y}),null);
vm.runInContext(src.slice(src.indexOf('function bounds('),src.indexOf('function cableNode('))+'\nthis.portBounds=bounds',context);
assert(context.portBounds(gen,0,200).x>=32);assert(context.portBounds(gen,300,0).y>=58);assert(context.portBounds(tur,200,500).y<=500-74);
console.log('Dedicated turbine and generator sprockets, rotated socket/chain anchors, picking and board bounds passed');
// Fan guide geometry is generated from exactly the same envelope as simulation.
vm.runInContext('this.airApi={fanAirflowAt,fanGuideGeometry,airHalfWidth,FAN_AIRFLOW,opticalEdges}',context);
const aa=context.airApi,guide=aa.fanGuideGeometry(),source=o('fan',300,200,'fan');
assert.equal(guide.start,20);assert.equal(guide.width,245);assert(Math.abs(guide.height-203.6)<1e-6);
for(const along of [20.1,100,264.9]){
 const half=aa.airHalfWidth(along);
 assert(aa.fanAirflowAt(source,{x:300+along,y:200+half-.01}).inside);
 assert(!aa.fanAirflowAt(source,{x:300+along,y:200+half+.01}).inside);
}
assert(!aa.fanAirflowAt(source,{x:565,y:200}).inside);
assert(!aa.fanAirflowAt(source,{x:320,y:200}).inside);
assert(aa.fanAirflowAt({...source,a:90},{x:300-85,y:400}).inside);
assert(!aa.fanAirflowAt({...source,a:90},{x:300-100,y:400}).inside);
const activeFan=o('fan',100,200,'fan',{powerTo:'socket'}), wall=o('outlet',50,20,'socket');
for(const [x,y,driven] of [[364,300,true],[366,200,false],[350,302,false]]){
 const test=run(initWorld([wall,activeFan,o('turbine',x,y,'tur')]),2);
 assert.equal(Math.abs(get(test,'tur').drive)>1,driven);
}
const lens=o('lens',300,200,'lens');
assert.equal(PARTS.lens.w,14);assert.equal(PARTS.lens.h,68);
const edge=aa.opticalEdges(lens)[0];assert.equal(edge[0].x,300);assert.equal(edge[0].y,166);assert.equal(edge[1].y,234);
console.log('Airflow guide matches full rotated wind envelope, turbine activation range, and unchanged optical lens plane');
// Burn from any point, propagate both directions, and preserve a constant game-space speed.
vm.runInContext('this.fuseApi={advanceFuses,fuseFronts,fuseSpent,fuseBurnedAt,FUSE_GAME_SPEED}',context);
const fa=context.fuseApi,cord=(id,a,b)=>o('fuse',0,0,id,{nodes:[a,b]});
let mid=initWorld([o('candle',300,117,'candle'),cord('f',{x:100,y:100},{x:500,y:100})]);
run(mid,1);let burned=get(mid,'f');assert.equal(fa.fuseFronts(burned).length,2);assert(burned.fuseBurned[0][0]<.5&&burned.fuseBurned[0][1]>.5);run(mid,100);assert(fa.fuseSpent(burned));
function timeToBurn(length){const w=initWorld([cord('c',{x:100,y:100},{x:100+length,y:100})]);const c=get(w,'c');let n=0;while(!fa.fuseSpent(c)&&n<1000){fa.advanceFuses(w,[c],n===0?[{point:{x:100,y:100}}]:[],1/120);n++}return n}
const shortTime=timeToBurn(140),longTime=timeToBurn(280);assert.equal(fa.FUSE_GAME_SPEED,560);assert(Math.abs(longTime-2*shortTime)<=2);
let optFuse=initWorld([o('flashlight',100,100,'light',{switchOn:true}),o('lens',200,100,'lens'),cord('f',{x:235,y:50},{x:235,y:150})]);run(optFuse,1);assert.equal(fa.fuseFronts(get(optFuse,'f')).length,2);assert(optFuse.beams.some(b=>b.focused&&Math.abs(b.b.x-235)<1e-6));
let disconnected=initWorld([o('flashlight',100,100,'light',{switchOn:false}),o('lens',200,100,'lens'),cord('f',{x:235,y:50},{x:235,y:150})]);run(disconnected,10);assert.equal(get(disconnected,'f').fuseBurned.length,0);
const two=initWorld([cord('f',{x:100,y:100},{x:500,y:100}),cord('g',{x:500,y:100},{x:650,y:100})]);fa.advanceFuses(two,two.parts,[{point:{x:300,y:100}}],.36);fa.advanceFuses(two,two.parts,[],.01);assert(fa.fuseBurnedAt(get(two,'g'),0));
assert.equal(get(initWorld(mid.parts),'f').fuseBurned.length,0);
console.log('Fuse midpoint and focused light ignition, two fronts, length-dependent speed, relay, and reset passed');
vm.runInContext(src.slice(src.indexOf('function cableNode('),src.indexOf('function beltNode('))+'\nthis.cordEdit=cordEndpointNode',context);
const original=cord('f',{x:100,y:100},{x:400,y:100}),can=o('cannon',300,150,'can');
const newNode=context.cordEdit(original,0,{x:257,y:134},[original,can]);assert.equal(newNode.id,'can');assert.equal(original.nodes[0].x,100);
const freeNode=context.cordEdit(original,1,{x:520,y:350},[original,can]);assert.equal(freeNode.x,520);assert.equal(freeNode.y,350);
const duplicate=context.cordEdit(original,0,{x:400,y:100},[original]);assert.equal(duplicate.x,100);
const plain=o('cable',0,0,'rope',{nodes:[{x:100,y:100},{x:300,y:300}]}),crate=o('crate',200,200,'crate');assert.equal(context.cordEdit(plain,1,{x:200,y:200},[plain,crate]).id,'crate');
const updated={...original,nodes:[newNode,original.nodes[1]]};const editSaved=unpackShare(packShare({name:'Edited',levelName:'Free build',parts:[can,updated]}));assert.equal(editSaved.parts[1].nodes[0].id,editSaved.parts[0].id);
console.log('Cord endpoint snapping, detaching, unchanged opposite endpoint, and save/share round trip passed');
vm.runInContext(src.slice(src.indexOf('function trashDropRect('),src.indexOf('function hideDragTrash('))+src.slice(src.indexOf('function removePartFromBuild('),src.indexOf('function removeSelected('))+'\nthis.trashApi={trashDropRect,pointInRect,removePartFromBuild}',context);
const ta=context.trashApi,board={left:30,top:100,right:700,bottom:480};
assert.equal(ta.trashDropRect(board,{x:350,y:250},1000,620),null);
const tr=ta.trashDropRect(board,{x:715,y:250},1000,620);assert(tr.left>=board.right);assert(ta.pointInRect({x:(tr.left+tr.right)/2,y:(tr.top+tr.bottom)/2},tr));assert(!ta.pointInRect({x:350,y:250},tr));assert.equal(tr.right-tr.left,86);
const sourcePart=o('outlet',50,50,'socket'),lampPart=o('lamp',150,50,'lamp',{powerTo:'socket'}),attached=cord('f',{id:'socket'},{x:200,y:100});
const afterDelete=ta.removePartFromBuild([sourcePart,lampPart,attached],'socket');assert.equal(afterDelete.length,1);assert.equal(afterDelete[0].powerTo,null);
assert(src.includes("l.stock===null?'Free Build'"));assert(src.includes("name:'Free build'"));
console.log('Trash target hit testing, attached-part cleanup and compatible Free Build labels passed');
// Exercise the actual DOM renderer and placement flow, not only the physics.
function mockCableElement(tag){
 const classes=new Set();
 return {tag,children:[],attributes:{},dataset:{},style:{setProperty(){}},className:'',
 classList:{toggle(k,v){if(v)classes.add(k);else classes.delete(k)},add(k){classes.add(k)},contains(k){return classes.has(k)}},
 setAttribute(k,v){this.attributes[k]=v},append(...nodes){this.children.push(...nodes)},prepend(...nodes){this.children.unshift(...nodes)},replaceChildren(){this.children=[]}};
}
context.document.createElement=mockCableElement;
context.document.createElementNS=(_ns,tag)=>mockCableElement(tag);
context.mode='build';context.selected=null;context.placing='cable';context.cableDraft=[];
context.parts=[o('bucket',220,350,101),o('pulley',340,130,102),o('pulley',560,130,103),o('bucket',680,350,104)];
context.uid=()=>105;context.remember=()=>{};
vm.runInContext(src.slice(src.indexOf('function drawWrappedRope('),src.indexOf('function socketPoint('))+src.slice(src.indexOf('function cableTap('),src.indexOf('function place('))+'\nthis.cableUI={cableTap,makeCable};',context);
const cableUI=context.cableUI;
let redraws=0;
context.renderBoard=()=>{
 redraws++;
 for(const c of context.parts.filter(p=>p.type==='cable'))assert.doesNotThrow(()=>cableUI.makeCable(c,context.parts));
 if(context.cableDraft.length)assert.doesNotThrow(()=>cableUI.makeCable({type:context.placing,nodes:context.cableDraft},context.parts,true));
};
context.sync=context.renderBoard;
for(const [x,y] of [[220,350],[340,130],[560,130],[680,350]])cableUI.cableTap('cable',{x,y});
assert.equal(context.placing,null);assert.equal(context.cableDraft.length,0);assert.equal(context.selected,105);assert.equal(redraws,4);
const connected=context.parts.find(p=>p.type==='cable');assert.deepEqual(Array.from(connected.nodes,n=>n.id),[101,102,103,104]);
const rendered=cableUI.makeCable(connected,context.parts);
assert.equal(rendered.children.filter(n=>n.tag==='svg').length,1);assert.equal(rendered.children.filter(n=>n.className==='cable-knot').length,2);assert.equal(rendered.children.filter(n=>n.className==='cord-end-handle').length,2);
context.mode='running';const sim=run(initWorld(context.parts),20);assert.doesNotThrow(()=>cableUI.makeCable(get(sim,105),sim.parts));
console.log('Actual pulley cable draft, bucket attachment, completed connection, handles and running renderer passed');
// Both straight and curved pipes use the same translucent channel fill.
context.document.createElement=tag=>({...mockCableElement(tag),querySelectorAll(){return []}});
context.document.createElementNS=(_ns,tag)=>mockCableElement(tag);
vm.runInContext(src.slice(src.indexOf('// BEGIN GENERATED ITEM VISUALS'),src.indexOf('function drawWrappedRope('))+'\nthis.pipeUI={makeObject};',context);
for(const preview of [false,true]){
 const visual=context.pipeUI.makeObject(o('curvedpipe',200,200,120,{a:90}),preview);
 const svg=visual.children[0].children[0];
 assert.equal(svg.attributes.viewBox,'0 0 124 124');
 assert.deepEqual(svg.children.map(p=>p.attributes.class),['pipe-channel','pipe-rail','pipe-rail']);
 assert.equal(svg.children[0].attributes.d,'M 2 35 A 87 87 0 0 1 89 122 L 35 122 A 33 33 0 0 0 2 89 Z');
}
console.log('Curved pipe translucent fill renders behind both rails in board and inventory');
// A spring only launches from its top; impacts from other angles must not
// poison ball positions with NaN (which rendered at the canvas origin).
let springCases=0;
for(const type of ['ball','heavy'])for(const width of [48,90,240])for(let angle=0;angle<360;angle+=10){
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),r=PARTS[type].r,reach=r+15;
 for(const [side,lx,ly,vx,vy] of [
  ['top',0,-reach-1,0,160],
  ['underside',0,reach+1,0,-160],
  ['left end',-width/2-reach-1,0,160,0],
  ['right end',width/2+reach+1,0,-160,0],
  ['glancing corner',width/2+(reach+1)*.7071,-(reach+1)*.7071,-120,120]
 ]){
  const spring=o('spring',450,250,'s',{a:angle,sizeW:width}),ball=o(type,450+lx*c-ly*s,250+lx*s+ly*c,'b');
  const sim=initWorld([spring,ball]),body=get(sim,'b');body.vx=vx*c-vy*s;body.vy=vx*s+vy*c;
  const label=type+' '+width+' '+angle+'° '+side;
  let launched=false;
  for(let i=0;i<20;i++){
   const x=body.x,y=body.y;stepWorld(sim);
   assert([body.x,body.y,body.vx,body.vy,body.spin].every(Number.isFinite),'Invalid spring collision: '+label);
   assert(Math.hypot(body.x-x,body.y-y)<15,'Unexpected teleport: '+label);
   if(body.vx*s-body.vy*c>500)launched=true;
  }
  if(side==='top')assert(launched,'Top spring launch failed: '+label);
  if(['underside','left end','right end'].includes(side))assert(!launched,'Unintended passive spring launch: '+label);
  springCases++;
 }
}
console.log(springCases+' spring collision scenarios passed, including top launches, underside, ends and angled corners');
// The spring's gold launch face sits on the local top; its base sits below
// the shaded helical coils. Resizing recreates the coils without stretching.
context.document.createElement=tag=>({...mockCableElement(tag),
 querySelectorAll(){return []},
 querySelector(selector){return this.children.flatMap(n=>[n,...n.children]).find(n=>n.attributes.class===selector.slice(1))||null}
});
vm.runInContext(src.slice(src.indexOf('function makeObject('),src.indexOf('function drawWrappedRope('))+'\nthis.springUI={makeObject,updateGeometry};',context);
const springAppearance=o('spring',300,200,123,{a:90});
const springEl=context.springUI.makeObject(springAppearance),springArt=springEl.querySelector('.spring-art');
assert(springArt);
const countTurns=()=>springArt.children.find(n=>n.attributes.class==='spring-rear').attributes.d.match(/M /g).length;
assert.equal(countTurns(),12);
assert.equal(springArt.children.find(n=>n.attributes.class==='spring-launch').attributes.y,'0.75');
assert.equal(springArt.children.find(n=>n.attributes.class==='spring-base').attributes.y,'23.5');
assert.equal(springArt.children.find(n=>n.attributes.class==='spring-direction').attributes.d.match(/M /g).length,3);
springAppearance.sizeW=240;context.springUI.updateGeometry(springEl,springAppearance);
assert.equal(springArt.attributes.viewBox,'0 0 240 30');assert.equal(countTurns(),28);
const oldCoils=springArt.children[0];context.springUI.updateGeometry(springEl,springAppearance);assert.strictEqual(springArt.children[0],oldCoils);
springAppearance.sizeW=48;context.springUI.updateGeometry(springEl,springAppearance);assert.equal(countTurns(),4);
console.log('Spring coil artwork, identifiable active face and base, rotation and resizing passed');
// Old electrically wired conveyor saves and shared snapshots still load.
const oldConveyor={name:'Old conveyor',levelName:'Free build',parts:[o('outlet',50,50,1),o('conveyor',350,200,2,{powerTo:1,sizeW:250}),o('wheel',100,250,3)]};
const migratedConveyor=validateSave(oldConveyor).parts[1];assert.equal(migratedConveyor.powerTo,undefined);assert.equal(migratedConveyor.sizeW,250);assert.equal(oldConveyor.parts[1].powerTo,1);
const oldShare={v:1,n:'Old conveyor',l:'Free build',p:[['outlet',50,50,0,0,null,null],['conveyor',350,200,0,0,1,null,250]]};
assert.equal(unpackShare(oldShare).parts[1].powerTo,undefined);
const mechanicalBuild={...oldConveyor,parts:[...oldConveyor.parts,o('drivebelt',0,0,4,{nodes:[{id:3},{id:2}]})]};
const mechanicalRoundtrip=unpackShare(packShare(mechanicalBuild));assert.deepEqual(Array.from(mechanicalRoundtrip.parts[3].nodes,n=>n.id),[3,2]);
const conveyorEl=context.springUI.makeObject(o('conveyor',350,200,222,{sizeW:240}));
assert(!conveyorEl.classList.contains('consumer'));assert(!conveyorEl.children.some(n=>n.className==='power-port'));
assert(conveyorEl.children.some(n=>n.className==='drive-sprocket'));assert.equal(driveHub(o('conveyor',350,200,222,{sizeW:240})).x,248);
const scissorsEl=context.springUI.makeObject(o('scissors',350,200,223,{a:90}));
const scissorsArt=scissorsEl.children[0].children[0];assert.equal(scissorsArt.attributes.class,'scissors-art');
assert.equal(scissorsArt.children.filter(n=>n.tag==='g').length,2);assert.equal(scissorsArt.children.filter(n=>n.attributes.class==='scissor-pivot').length,1);
for(const arm of scissorsArt.children.filter(n=>n.tag==='g'))assert.deepEqual(arm.children.map(n=>n.attributes.class),['scissor-blade','scissor-edge','scissor-grip-outline','scissor-grip']);
context.springUI.updateGeometry(scissorsEl,{...o('scissors',350,200,223,{a:90}),active:true});assert(scissorsEl.classList.contains('active'));
console.log('Legacy conveyor save migration, chain share roundtrip, sprocket and closing scissors artwork passed');

// The new gold spark box uses the same geometry, electrical port and ignition point.
vm.runInContext('this.sparkPort=sparkPort;',context);
const igniter=o('igniter',300,200,224),igniterEl=context.springUI.makeObject(igniter),igniterPreview=context.springUI.makeObject(igniter,true);
for(const el of [igniterEl,igniterPreview]){
 assert(el.classList.contains('consumer'));
 assert(el.children.some(n=>n.className==='power-port'));
 assert(el.children.some(n=>n.className==='ignition-mark'));
 assert(el.itemArt && el.itemArt.innerHTML.includes('M7 13 V5 H15'));
}
assert.equal(PARTS.igniter.w,40);assert.equal(PARTS.igniter.h,38);
assert.equal(context.sparkPort(igniter).x,300);assert.equal(context.sparkPort(igniter).y,188);
assert.equal(context.sparkPort({...igniter,a:90}).x,312);
context.springUI.updateGeometry(igniterEl,{...igniter,powered:true});
assert(igniterEl.classList.contains('powered'));
const liveSpark=run(initWorld([o('outlet',100,100,'out'),o('igniter',300,200,'ign',{powerTo:'out'}),cord('f',{x:300,y:188},{x:450,y:188})]),2);
assert(get(liveSpark,'ign').powered);assert(get(liveSpark,'f').fuseBurned.length>0);
const deadSpark=run(initWorld([o('igniter',300,200,'ign'),cord('f',{x:300,y:188},{x:450,y:188})]),2);
assert.equal(get(deadSpark,'f').fuseBurned.length,0);
console.log('Yellow spark box artwork, inventory and board rendering, rotation, power and unchanged fuse ignition passed');

// The winch is one saved part, but its chain and rope anchor to distinct ports.
const win=o('winch',350,200,'win'), motorPart=o('wheel',150,200,'motor'), loadPart=o('crate',350,350,'load');
const winChain=o('drivebelt',0,0,'chain',{nodes:[{id:'motor'},{id:'win'}]}),winRope=o('cable',0,0,'rope',{nodes:[{id:'win'},{id:'load'}]});
const hub=pa.driveHub(win),drum=pa.cablePoints(winRope,[win,loadPart])[0];
assert.equal(hub.x,288);assert.equal(hub.y,200);assert.equal(pa.driveRadius(win),26);
assert.equal(drum.x,350);assert.equal(drum.y,200);
assert.equal(pa.cablePoints(winChain,[motorPart,win])[1].x,hub.x);
assert.equal(pa.driveHub({...win,a:90}).y,138);
assert.equal(pa.cablePoints(winRope,[{...win,a:90},loadPart])[0].x,350);
context.parts=[win];
assert.equal(context.pickBelt(hub).id,'win');assert.equal(context.pickBelt(drum),null);
vm.runInContext('this.pickCable=cableNode;'+src.slice(src.indexOf('function touchTarget('),src.indexOf('function inside('))+'this.pickTouch=touchTarget;',context);
assert.equal(context.pickCable(drum,[win]).id,'win');assert.equal(context.pickCable(hub,[win]).id,undefined);
assert.equal(context.pickTouch(hub,[win],1).id,'win');
assert(context.portBounds(win,0,200).x>=88);assert(context.portBounds({...win,a:90},350,0).y>=88);
const winEl=context.springUI.makeObject(win);
assert(winEl.children.some(n=>n.className==='drive-sprocket'));assert(winEl.children.some(n=>n.className==='drive-shaft'));
const savedWin=unpackShare(packShare({name:'Winch assembly',levelName:'Free build',parts:[motorPart,win,loadPart,winChain,winRope]}));
assert.deepEqual(Array.from(savedWin.parts[3].nodes,n=>n.id),[1,2]);assert.deepEqual(Array.from(savedWin.parts[4].nodes,n=>n.id),[2,3]);
const drivenWin=run(initWorld([o('outlet',50,50,'power'),{...motorPart,powerTo:'power'},win,loadPart,winChain,winRope]),15);
assert(Math.abs(get(drivenWin,'win').drive-190*32/26)<1e-6);assert(get(drivenWin,'rope').length<150);
console.log('Winch has offset cog wheel and shaft, distinct rotated chain/drum connections, touch selection, expanded bounds, compatible share IDs and unchanged winding ratio');
