const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),script=html.split('<script>')[1].split('</script>')[0];
const scene=html.slice(html.indexOf('<aside class="scene-pane"'),html.indexOf('<section class="game"'));
for(const id of ['title','mission','status','levelSelect','progress','hint']){assert(scene.includes('id="'+id+'"'),id);assert.equal(html.split('id="'+id+'"').length,2,id+' must be unique')}
assert(!html.includes('id="sidebarToggle"'));assert(!html.includes('<button id="sidebarRail"'));assert(!html.includes('▤ Saves'));
assert.match(html,/<button[^>]*id="savesBtn"[^>]*><svg[^>]*>/);
assert(html.includes('grid-template-columns:var(--scene-width) minmax(0,1fr) var(--sidebar-width,280px)'));
assert(html.includes("closest('.sidebar,.scene-pane')"));
const els={};let narrow=false,resizeCount=0,focus=null,stored={};
function element(id){if(!els[id]){let attrs={},classes=new Set();els[id]={hidden:false,attrs,classes,style:{},setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k],classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)},focus:()=>focus=id}}return els[id]}
const context=vm.createContext({$:element,narrowScreen:()=>narrow,sidebarPreference:()=>false,sidebarKey:()=> 'cw-dev-sidebar',localStorage:{setItem:(k,v)=>stored[k]=v},resize:()=>resizeCount++,drawerMedia:{addEventListener(){}}});
vm.runInContext(script.slice(script.indexOf('let sidebarCollapsed=sidebarPreference();')>=0?script.indexOf('let sidebarCollapsed=sidebarPreference();'):script.indexOf('let sidebarCollapsed=sidebarPreference(),'),script.indexOf('new ResizeObserver(resize).observe(viewport)'))+'\nthis.api={setScenePaneOpen,setSidebarCollapsed}',context);
const {setScenePaneOpen,setSidebarCollapsed}=context.api;
assert(element('scenePane').hidden);assert(!element('sidebarBody').hidden);
setScenePaneOpen(true);assert(!element('scenePane').hidden);assert.equal(element('hintBtn').attrs['aria-expanded'],'true');assert(!element('sidebarBody').hidden);
setScenePaneOpen(false);assert(element('scenePane').hidden);
const event=(type='click',key='',target=null)=>({type,key,target,preventDefault(){},stopPropagation(){}});
element('partsHeader').onclick(event());assert(element('sidebarBody').hidden);assert.equal(element('partsPane').attrs.role,'button');assert.equal(focus,'partsPane');
element('partsPane').onclick(event());assert(!element('sidebarBody').hidden);assert.equal(focus,'partsHeader');assert(!('role' in element('partsPane').attrs));
element('partsHeader').onkeydown(event('keydown',' '));assert(element('sidebarBody').hidden);
element('partsPane').onkeydown(event('keydown','Enter',element('partsPane')));assert(!element('sidebarBody').hidden);
narrow=true;setScenePaneOpen(true);assert(element('sidebarBody').hidden);assert(!element('scenePane').hidden);
setSidebarCollapsed(false);assert(element('scenePane').hidden);assert(!element('sidebarBody').hidden);
assert(resizeCount>7);
console.log('PASS scene selector/title/status/hints grouped in left pane; disk icon; entire collapsed parts pane and expanded header click/keyboard behavior; narrow layouts prevent pane overlap');
