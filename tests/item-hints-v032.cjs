const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
const els=new Map(),$=id=>{if(!els.has(id))els.set(id,{hidden:false,textContent:''});return els.get(id)};
const ctx=vm.createContext({$});
vm.runInContext(src.slice(src.indexOf('const PARTS='),src.indexOf('const categories='))+
'\nlet mode="build",parts=[{id:1,type:"wheel"},{id:2,type:"fan"},{id:3,type:"gear"}],selected=null,placing=null,powerDraft=null;\n'+
src.slice(src.indexOf('const ITEM_HINT_OVERRIDES='),src.indexOf('function syncControls(){'))+
'\nthis.api={itemUsageHint,syncItemHint,setMode:m=>mode=m,select:v=>{selected=v;placing=null;powerDraft=null},place:v=>{selected=null;placing=v;powerDraft=null},plug:v=>{selected=null;placing=null;powerDraft=v},types:Object.keys(PARTS)};',ctx);
const a=ctx.api;
for(const type of a.types){const hint=a.itemUsageHint(type);assert(hint.name&&hint.text,type)}
const scene=$('sceneHint');scene.textContent='Use the ramp to reach the target.';
a.syncItemHint();assert($('itemHint').hidden);
a.place('wheel');a.syncItemHint();assert(!$('itemHint').hidden);assert.equal($('itemHintTitle').textContent,'Motor wheel');assert.match($('itemHintText').textContent,/wall socket.*drive belt/);
$('hint').textContent='Place the motor wheel anywhere on the board.';
a.select(1);a.syncItemHint();assert.equal($('itemHintTitle').textContent,'Motor wheel');assert.equal($('hint').textContent,'');
a.select(2);a.syncItemHint();assert.equal($('itemHintTitle').textContent,'Fan');assert.match($('itemHintText').textContent,/socket/);
$('hint').textContent='Drag to move';a.syncItemHint();assert.equal($('hint').textContent,'Drag to move');
a.plug(1);a.syncItemHint();assert.equal($('itemHintTitle').textContent,'Motor wheel');
a.place('drivebelt');a.syncItemHint();assert.equal($('itemHintTitle').textContent,'Drive belt');
a.select(null);a.syncItemHint();assert($('itemHint').hidden);assert.equal($('itemHintText').textContent,'');
a.select(3);a.syncItemHint();assert.equal($('itemHintTitle').textContent,'Gear');
a.setMode('running');a.syncItemHint();assert($('itemHint').hidden);
assert.equal(scene.textContent,'Use the ramp to reach the target.');
assert.match(src,/function syncControls\(\)\{\s*syncItemHint\(\)/);
assert.match(src,/\$\('sceneHint'\)\.textContent=current\(\)\.hint/);
assert.match(src,/\$\('hintBtn'\)\.onclick=\(\)=>setScenePaneOpen\(!scenePaneOpen\)/);
assert.match(html,/<section class="hint-section" aria-labelledby="sceneHintLabel">/);
console.log('PASS all item hints, tray and board selection, power lead, deselection, simulation, persistent scene hint and unchanged action messages');
