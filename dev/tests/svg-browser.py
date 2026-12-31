from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':1000})
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://localhost:8768/machine-workshop/dev/')
    page.wait_for_function("typeof Workshop !== 'undefined'")
    coverage=page.evaluate("""() => ({parts:Object.keys(PARTS).length,modules:Object.keys(ITEM_VISUALS).length,missing:Object.keys(PARTS).filter(t=>!ITEM_VISUALS[t]),inventory:[...document.querySelectorAll('#tray .object')].filter(x=>!x.querySelector('svg')).map(x=>x.className)})""")
    assert coverage['parts']==coverage['modules'] and not coverage['missing'] and not coverage['inventory'],coverage
    page.evaluate("""() => {const list=Object.keys(PARTS).filter(t=>!['floor','cable','fuse','drivebelt'].includes(t));loadLevel(LEVELS.length-1,list.map((type,i)=>O(type,75+(i%7)*125,40+Math.floor(i/7)*70,0,{id:'test'+i,...(type==='spring'?{sizeW:75}:type==='ramp'?{sizeW:95}:type==='plank'?{sizeW:90}:type==='seesaw'?{sizeW:90}:type==='conveyor'?{sizeW:110}:type==='brick'?{sizeW:90}:type==='pipe'?{sizeW:100}:{} )})));}""")
    page.screenshot(path='/tmp/workshop-svg-board.png')
    # Check all visuals are rendered and have no malformed SVG paths in browser.
    assert not errors,errors
    page.evaluate("""() => loadLevel(LEVELS.length-1,[O('outlet',70,70,0,{id:'o'}),O('fan',220,120,0,{id:'f',powerTo:'o'}),O('wheel',120,280,0,{id:'m',powerTo:'o'}),O('gear',250,280,0,{id:'g'}),O('drivebelt',0,0,0,{id:'belt',nodes:[{id:'m'},{id:'g'}]}),O('bell',400,100,0,{id:'bell',powerTo:'o'}),O('conveyor',500,300,0,{id:'c',sizeW:180}),O('drivebelt',0,0,0,{id:'b2',nodes:[{id:'g'},{id:'c'}]})])""")
    page.evaluate('run()')
    page.wait_for_timeout(170)
    read=lambda:page.evaluate("""() => ({fan:document.querySelector('#stage .fan [data-layer=blades]').getAttribute('transform'),gear:document.querySelector('#stage .gear [data-layer=gear]').getAttribute('transform'),belt:document.querySelector('#stage .conveyor [data-layer=top-tread]').getAttribute('stroke-dashoffset'),bell:document.querySelector('#stage .bell [data-layer=bell]').getAttribute('transform')})""")
    a=read();page.wait_for_timeout(150);b=read()
    assert all(a[k]!=b[k] for k in a),(a,b)
    page.evaluate('run()')
    a=read();page.wait_for_timeout(180);assert a==read()
    page.evaluate('run()');page.wait_for_timeout(180);assert a!=read()
    page.evaluate('reset()')
    # Geometry resize rebuilds only when size changes.
    result=page.evaluate("""() => {const p=O('conveyor',400,200,0,{id:'resize'}),e=makeObject(p);const art=e.itemArt,first=art.firstElementChild;updateGeometry(e,p);const reused=first===art.firstElementChild;p.sizeW=260;updateGeometry(e,p);return {reused,rebuilt:first!==art.firstElementChild,box:art.getAttribute('viewBox')}}""")
    assert result=={'reused':True,'rebuilt':True,'box':'0 0 260 24'},result
    page.evaluate("document.documentElement.dataset.theme='blueprint'")
    page.screenshot(path='/tmp/workshop-svg-blueprint.png')
    page.wait_for_function('navigator.serviceWorker.controller!==null')
    context.set_offline(True)
    page.reload()
    page.wait_for_function("typeof Workshop !== 'undefined'")
    assert page.locator('#tray .item-art').count()>30
    assert not errors,errors
    print('PASS all',coverage['parts'],'item modules, palette and board SVG, powered fan/gear/conveyor/bell animation, pause/resume, resize caching, theme and offline launch')
    browser.close()
