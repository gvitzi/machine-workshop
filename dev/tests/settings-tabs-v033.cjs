const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const parts=['Appearance','Audio','Version'];
const expected={Appearance:['theme','uppercaseText'],Audio:['musicVolume','fxVolume','muteAll'],Version:['settingsVersion','settingsInstallApp','installBtn','releaseChannel','switchChannel']};
for(const name of parts){
 const panel=html.match(new RegExp('<section[^>]*id="settingsPanel'+name+'"[^>]*>([\\s\\S]*?)</section>'))[1];
 for(const other of parts)for(const id of expected[other])assert.equal(panel.includes('id="'+id+'"'),name===other,id+' placement in '+name);
 assert(html.includes('aria-controls="settingsPanel'+name+'"'));assert(html.includes('aria-labelledby="settingsTab'+name+'"'));
}
assert(html.includes('width:min(640px,calc(100vw - 24px))'));
const source=html.split('<script>')[1].split('</script>')[0],els={},focus=[];
for(const name of parts)for(const type of ['Tab','Panel']){
 const events={},id='settings'+type+name;
 els[id]={attributes:{},hidden:false,tabIndex:0,events,setAttribute:(k,v)=>els[id].attributes[k]=v,addEventListener:(k,fn)=>events[k]=fn,focus:()=>focus.push(id)};
}
const c=vm.createContext({$:id=>els[id]});vm.runInContext(source.slice(source.indexOf('function initSettingsTabs('),source.indexOf('const settingsDialog='))+'\ninitSettingsTabs()',c);
const check=name=>{for(const tab of parts){assert.equal(els['settingsTab'+tab].attributes['aria-selected'],String(tab===name));assert.equal(els['settingsTab'+tab].tabIndex,tab===name?0:-1);assert.equal(els['settingsPanel'+tab].hidden,tab!==name)}};
check('Appearance');els.settingsTabAudio.events.click();check('Audio');
let stopped=false;els.settingsTabAudio.events.keydown({key:'ArrowRight',preventDefault(){stopped=true}});check('Version');assert(stopped);assert.equal(focus.at(-1),'settingsTabVersion');
els.settingsTabVersion.events.keydown({key:'Home',preventDefault(){}});check('Appearance');els.settingsTabAppearance.events.keydown({key:'ArrowLeft',preventDefault(){}});check('Version');
console.log('PASS three settings tabs, correct control grouping, width, accessible selection, keyboard navigation and hidden states');
