V('floor',(w)=>R(1,1,w-2,14,'metal','metal-edge',2)+P('M5 4 H'+(w-5),'none','metal-glint',2)+repeat(Math.ceil(w/36),i=>i*36+8<w-4?C(i*36+8,9,1.4,'metal-edge','metal-edge',0):''));
