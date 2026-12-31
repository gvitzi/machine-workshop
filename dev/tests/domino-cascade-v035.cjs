const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../machine-workshop-v0.35.html'),'utf8').split('<script>')[1].split('</script>')[0];
const c=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $=id'))+'\nthis.api={LEVELS,initWorld,stepWorld};',c);
const {LEVELS,initWorld,stepWorld}=c.api;
const l=LEVELS.find(l=>l.name==='Domino cascade');
assert(l);assert.equal(l.fixed.filter(p=>p.type==='domino').length,14);assert.equal(l.stock.domino,2);
function play(extra){const w=initWorld([...l.fixed,...extra]);for(let i=0;i<2400&&!w.won;i++)stepWorld(w);return w;}
assert(!play([]).won);assert(!play([l.solution[0]]).won);assert(!play([l.solution[1]]).won);
const w=play(l.solution);assert(w.won);assert(w.parts.find(p=>p.id==='domino-lamp').powered);
assert.equal(w.parts.filter(p=>p.type==='domino'&&p.fallDir).length,16);
console.log('PASS Domino cascade needs both gaps filled, topples all 16 dominoes, and powers the lamp in '+w.t.toFixed(2)+' seconds');
