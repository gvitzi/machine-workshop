const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.equal(html,fs.readFileSync(path.join(root,'machine-workshop-v0.36.html'),'utf8'));
assert(!httpRedirect(html));function httpRedirect(s){return /http-equiv=["']refresh/i.test(s)}
assert(html.includes('rel="manifest" href="./manifest.webmanifest"'));
assert(html.includes('id="settingsInstallApp" type="button" hidden>Install app'));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');
for(const icon of manifest.icons){const img=fs.readFileSync(path.join(root,icon.src)),size=Number(icon.sizes.split('x')[0]);assert.equal(img.readUInt32BE(16),size);assert.equal(img.readUInt32BE(20),size);}
const game=html.split('<script>')[1].split('</script>')[0];
const els=new Map(),$=id=>{if(!els.has(id))els.set(id,{textContent:'',disabled:false,hidden:false,showModal(){this.open=true}});return els.get(id)};
const events=new Map(),window={isSecureContext:true,matchMedia:()=>({matches:false}),addEventListener:(event,cb)=>events.set(event,cb),dispatchEvent:e=>events.get(e.type)?.(e)};
const c=vm.createContext({$,window,navigator:{userAgent:'Android Chrome'},mode:'build',checkOfflineReady:()=>{},Event:class{constructor(type){this.type=type}},console});
vm.runInContext(html.split('<script id="install-capture">')[1].split('</script>')[0],c);
vm.runInContext("let installPrompt=window.workshopInstallPrompt,installedThisSession=false,installOrigin=null,installInProgress=false;const installDialog=$('installDialog');const appIsInstalled=()=>installedThisSession;"+game.slice(game.indexOf('function updateInstallUI(){'),game.indexOf('async function checkOfflineReady(){'))+"this.api={updateInstallUI,requestAppInstall,setPrompt:()=>{installPrompt=window.workshopInstallPrompt},setInstalled:()=>{installedThisSession=true}}",c);
(async()=>{
 const a=c.api,settings=$('settingsInstallApp'),native=$('nativeInstall');
 const hidden=()=>{assert(settings.hidden&&settings.disabled&&native.hidden&&native.disabled)};
 const visible=()=>{assert(!settings.hidden&&!settings.disabled&&!native.hidden&&!native.disabled)};
 a.updateInstallUI();hidden();
 await a.requestAppInstall(settings);assert(!$('installDialog').open);assert.match($('installInstructions').textContent,/Chrome/);
 c.navigator.userAgent='iPhone Safari';a.updateInstallUI();hidden();assert.match($('installInstructions').textContent,/Add to Home Screen/);
 c.navigator.userAgent='Android Chrome';
 let invoked=0,prevented=false,resolveChoice;
 window.dispatchEvent({type:'beforeinstallprompt',preventDefault(){prevented=true},prompt:async()=>{invoked++},userChoice:new Promise(resolve=>{resolveChoice=resolve})});
 assert(prevented);a.setPrompt();a.updateInstallUI();visible();
 const pending=a.requestAppInstall(settings);hidden();assert.equal(invoked,1);
 await a.requestAppInstall(native);assert.equal(invoked,1);resolveChoice({outcome:'dismissed'});await pending;hidden();
 window.dispatchEvent({type:'beforeinstallprompt',preventDefault(){},prompt:async()=>{invoked++},userChoice:Promise.resolve({outcome:'accepted'})});
 a.setPrompt();a.updateInstallUI();visible();a.setInstalled();a.updateInstallUI();hidden();
 await a.requestAppInstall(settings);assert.equal(invoked,1);
 const handlers={},files=new Map(),scope='https://example.test/machine-workshop/',cache={async addAll(reqs){for(const req of reqs){const name=new URL(req.url).pathname.split('/machine-workshop/')[1];files.set(req.url,fs.readFileSync(path.join(root,name)))}},async match(url){return files.get(url)}};
 const ctx={console,URL,Request,Response,AbortController,setTimeout,clearTimeout,caches:{open:async()=>cache,keys:async()=>[],delete:async()=>{}},self:{registration:{scope},addEventListener:(k,fn)=>handlers[k]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},fetch:async()=>{throw Error('offline')}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),ctx);
 let task;handlers.install({waitUntil:p=>task=p});await task;assert.equal(files.size,12);
 handlers.fetch({request:{url:scope,method:'GET',mode:'navigate'},respondWith:p=>task=p});const fallback=await task;assert.equal(fallback.toString(),html);
 console.log('PASS install controls hidden without native support, shown on prompt, hidden while pending, after dismissal and after installation; all 12 offline assets and fallback');
})().catch(e=>{console.error(e);process.exitCode=1});
