// v240 (Fred, Dec 6): the treadmill run imported into the Friday make up log moves to its own Sunday run log, once. node tests/split6.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
const fri={id:'1796583990116',date:'2026-12-06',session:'Fri: Upper + erg + arms B',duration:50,distance:6.39,pace:'',rpe:7,knee:0,stations:'',notes:'Workout 48:33 · 5/6 exercises done\nLoads (lb): Pull-up 150 [150x5/150x6/150x6] (3/3 · RIR 1) · Dumbbell bench press 60 [60x8/60x8/60x7] (3/3 · RIR 0)\nPlan: edited by athlete (week 10)\nLaps: 13:01 (131) / 0:08 (121) / 15:46 (126) / 12:46 (129) / 7:17 (131)\nGarmin: 25314198501+25314198940 · Strength + Treadmill Running · avg HR 117 · max HR 140 · 753 kcal · 99 min\nSet HR: Pull-up 108/109/100\nGarmin added after the workout (watch times kept)',savedAt:'2026-12-06T19:06:30.116Z',updatedAt:'2026-12-06T19:59:17.518Z'};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(L=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_fred_logs_v2',JSON.stringify(L));sessionStorage.setItem('seeded','1')}},[fri]);
await p.clock.install({time:new Date('2026-12-06T15:05:00')});await p.goto(URL);await p.clock.runFor(5000);
const r=await p.evaluate(()=>{const L=JSON.parse(localStorage.getItem('hrx_fred_logs_v2'));return{n:L.length,f:L.find(x=>x.id==='1796583990116'),s:L.find(x=>x.id==='1796583990999'),dirty:localStorage.getItem('hrx_dirty_v1')||''}});
ok(r.n===2&&r.s&&r.s.session==='Sun: Optional easy run'&&r.s.distance===6.38&&r.s.date==='2026-12-06','Sunday run log created (6.38 km)');
ok(/^Run: 6\.38 km in 49:24/m.test(r.s.notes)&&/Garmin: 25314198940 · Treadmill/.test(r.s.notes)&&/^Laps: 13:01/m.test(r.s.notes),'run notes: Run line, Garmin line, laps');
ok(r.f.distance===0&&!/25314198940/.test(r.f.notes)&&!/^Laps:/m.test(r.f.notes)&&/Garmin: 25314198501 · Strength/.test(r.f.notes)&&/Set HR: Pull-up/.test(r.f.notes),'Friday log keeps the lifts only');
ok(/1796583990999/.test(r.dirty)&&/1796583990116/.test(r.dirty),'both queued for sync');
const t=await p.locator('#today').innerText();ok(/Easy run/.test(t)&&!/Still planned today/.test(t),'Today shows the run as done, no Still planned card');
await p.reload();await p.clock.runFor(4000);const n2=await p.evaluate(()=>JSON.parse(localStorage.getItem('hrx_fred_logs_v2')).length);ok(n2===2,'applies once');
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
