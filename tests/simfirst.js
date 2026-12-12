// v256 first full sim (Fred, Dec 12): no "slower than" vs a half sim, goal splits with Roxzone, distance 8 km from the laps. node tests/simfirst.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:390,height:844}});let bad=0;const ok=(c,m)=>{console.log((c?'OK ':'FAIL ')+m);if(!c)bad++};const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-12T15:50:00-05:00')});
const A={id:'1797100000000',athlete:'fred',date:'2026-12-12',week:11,session:'Sat: HYROX sim',duration:100,rpe:10,distance:7.4,pace:'6:50',stations:'SkiErg 4:52 · Sled push 3:05 · Sled pull 3:32 · Burpee broad jumps 5:47 · RowErg 5:19 · Farmers carry 4:07 · Sandbag lunges 6:50 · Wall balls 7:21',notes:'Sim week 11 · total 1:35:28\nRuns: 6:12 / 6:24 / 6:30 / 6:57 / 6:50 / 6:34 / 7:11 / 7:50\nLoads (lb): Sled push 280 (1/1) · Sled pull 190 (1/1)',savedAt:'2026-12-12T20:00:00Z',updatedAt:'2026-12-12T20:00:00Z'};
const B={id:'1794081206085',athlete:'fred',date:'2026-11-07',week:6,session:'Sat: HYROX sim',duration:110,rpe:8,stations:'SkiErg 2:22 · Sled push 1:11 · Sled pull 1:52 · Burpee broad jumps 3:02 · RowErg 2:31 · Farmers carry 1:31 · Sandbag lunges 2:56 · Wall balls 2:55',notes:'Sim week 6 · total 1:11:10\nRuns: 6:14 / 6:10 / 6:29 / 6:45 / 6:50 / 6:56 / 6:20 / 6:56\nLoads (lb): Sled push 250 (1/1) · Sled pull 170 (1/1)',savedAt:'2026-11-07T19:53:26Z',updatedAt:'2026-11-07T20:40:00Z'};
await p.addInitScript(([a,c])=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_fred_logs_v2',JSON.stringify([a,c]))},[A,B]);
await p.goto('file:///home/claude/hyrox/index.html');await p.waitForTimeout(4500);
const L=await p.evaluate(()=>getLogs('fred').find(x=>x.id==='1797100000000'));ok(L.distance===8&&L.pace==='6:48','distance 8 km and pace 6:48 from the laps: '+L.distance+' '+L.pace);
const L6=await p.evaluate(()=>getLogs('fred').find(x=>x.id==='1794081206085'));console.log('Nov 7 sim distance',L6.distance,L6.pace);
ok(await p.evaluate(()=>simPrev(getLogs('fred').find(x=>x.id==='1797100000000'),'fred'))===null,'no like for like sim: nothing to compare');
await p.evaluate(()=>openSimCmp(getLogs('fred').find(x=>x.id==='1797100000000'),'fred'));await p.waitForTimeout(1500);
const t=await p.evaluate(()=>document.querySelector('#simCmpModal').innerText);
ok(/First full sim/.test(t)&&/stations include Roxzone/.test(t)&&!/Slower than|Faster than/.test(t),'first full sim, goal splits with Roxzone, no slower');
ok(/Sim total[\s\S]*1:35:28[\s\S]*goal 1:25:00/.test(t),'total vs 1:25');
console.log(t.split('Race projection')[0]);
await p.screenshot({path:'/tmp/rc/simfirst.png'});
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})();
