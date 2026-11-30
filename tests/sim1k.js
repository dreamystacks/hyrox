// v234 (Fred, Nov 30): every sim from week 10 on runs full 1 km. node tests/sim1k.js
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});
for(const who of ['fred','will']){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(a=>{localStorage.setItem('hrx_active_athlete',a);localStorage.setItem('hrx_migrated','1')},who);
await p.clock.install({time:new Date('2026-12-05T09:00:00')});await p.goto(URL);await p.clock.runFor(5000);
const r=await p.evaluate(()=>{const out={};for(let n=10;n<=25;n++){const w=PLAN[n-1];const s=simSegments(w).filter(x=>x.kind==='run');out[n]={runs:s.map(x=>x.km),txt:w.sat}};out.km10=PLAN[9].runKm;out.item=sessionItems('Sat',PLAN[9].sat,PLAN[9])[0].detail;return out});
const short=Object.entries(r).filter(([k,v])=>v&&v.runs&&v.runs.some(x=>x<1)&&+k<25).map(([k])=>k);
ok(!short.length,who+': no sim with runs under 1 km in weeks 10 to 24 '+short);
ok(r[10].runs.length===4&&r[10].runs.every(x=>x===1)&&r.km10===18,who+': week 10 is 4 x 1 km, run target 18 km');
ok(/4 × 1 km/.test(r.item),who+': week 10 Today and Plan row says 4 × 1 km: '+r.item);
ok(r[12].runs.every(x=>x===1),who+': week 12 runs 1 km');
await p.evaluate(()=>showView('plan'));await p.clock.runFor(800);
ok(!errs.length,who+': no page errors '+errs.join('|'));await p.close()}
ok(/full 1 km runs/.test(fs.readFileSync(path.resolve(__dirname,'../coach/PROMPT.md'),'utf8')),'coach prompt rule');
await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
