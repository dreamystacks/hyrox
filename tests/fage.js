// v245 Garmin fitness age KPI and intensity minutes on Health (Fred, Dec 12). node tests/fage.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const errs=[];
const rows=[];for(let i=0;i<25;i++){const d=new Date(Date.UTC(2026,10,17+i));const ds=d.toISOString().slice(0,10);rows.push({date:ds,resting_hr:46,sleep_score:75,sleep_hours:7,steps:6000,kcal_total:2400,active_kcal:400,intensity_mod:ds==='2026-12-12'?90:10+(i%3)*5,intensity_vig:ds==='2026-12-12'?90:20+(i%2)*10,updated_at:ds+'T12:00:00Z'})}
const fage=[{date:'2026-11-20',age:26.2,best:21.1,chrono:29},{date:'2026-12-08',age:23.4,best:21,chrono:29}];
for(const [W,H] of [[390,844],[360,640]]){for(const withFa of [1,0]){const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(([r,fa])=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_fred_gdaily_v2',JSON.stringify({at:new Date().toISOString(),src:'garmin',rows:r,fage:fa}))},[rows,withFa?fage:[]]);
await p.clock.install({time:new Date('2026-12-12T10:00:00')});await p.goto(URL);await p.clock.runFor(5000);
await p.evaluate(()=>showView('health'));await p.clock.runFor(800);
const kpi=await p.evaluate(()=>{const e=document.querySelector('#health .hl-fa');return e&&{t:e.innerText.replace(/\s+/g,' '),y:e.getBoundingClientRect().top,first:e===document.querySelector('#health button')}});
if(!withFa){ok(!kpi,W+': no fitness age KPI without data');await p.close();continue}
ok(kpi&&/Fitness age 23 6 yrs younger/.test(kpi.t)&&kpi.first,W+': KPI on top with the latest value: '+(kpi&&kpi.t));
const ir=await p.evaluate(()=>{const e=document.querySelector('#health [data-hm="imin"]');return e&&e.innerText.replace(/\s+/g,' ')});
ok(ir&&/Intensity minutes/.test(ir)&&/\d+ min · \d+ in 7 d/.test(ir)&&!/180/.test(ir),W+': intensity row, today left out: '+ir);
await p.click('#health .hl-fa');await p.clock.runFor(400);
let r=await p.evaluate(()=>({t:$('hmTitle').textContent,hero:document.querySelector('#hmBody .cal-net').innerText+' '+document.querySelector('#hmBody .cal-pn').innerText,svg:!!document.querySelector('#hmBody .cal-svg'),hist:[...document.querySelectorAll('#hmBody .cal-r')].map(x=>x.textContent.replace(/\s+/g,' ')),sum:(document.querySelector('#hmBody .hm-hist summary')||{}).textContent,normal:/normal/.test($('hmBody').textContent),ov:document.querySelector('#hmModal .sheet').scrollWidth>document.querySelector('#hmModal .sheet').clientWidth+1}));
ok(r.t==='Fitness age'&&r.svg&&r.hist.length===2&&/23\.4/.test(r.hist[0])&&/2 updates/.test(r.hero)&&/best reachable 21\.0/.test(r.hist[0])&&!r.normal&&!r.ov,W+': fitness age sheet, all updates, no normal line: '+r.hist[0]);
if(W===390)await p.screenshot({path:'/tmp/rc/fage-sheet.png'});
await p.evaluate(()=>$('hmModal').classList.remove('show'));await p.click('#health [data-hm="imin"]');await p.clock.runFor(400);await p.click('[data-cp="a"]');await p.clock.runFor(200);
r=await p.evaluate(()=>({t:$('hmTitle').textContent,hist:[...document.querySelectorAll('#hmBody .cal-r')].map(x=>x.textContent.replace(/\s+/g,' '))}));
{const cs=await p.evaluate(()=>(document.querySelector('#hmBody .cal-st')||{}).textContent||'');ok(!!(await p.$('#hmBody .cal-cum'))&&/150 a week pace/.test(cs),W+' v258 intensity running total vs pace: '+cs);if(W===390){await p.click('[data-cp="w"]');await p.clock.runFor(200);await p.screenshot({path:'/tmp/rc/imin.png'});await p.click('[data-cp="a"]');await p.clock.runFor(200);await p.evaluate(()=>{const r=JSON.parse(localStorage.getItem('hrx_fred_gdaily_v2'));r.rows.forEach((x,i)=>{x.resting_hr=44+(i*7)%5;x.sleep_score=60+(i*13)%30});localStorage.setItem('hrx_fred_gdaily_v2',JSON.stringify(r));openHM('rhr')});await p.clock.runFor(300);await p.click('[data-cp="w"]');await p.clock.runFor(200);await p.screenshot({path:'/tmp/rc/rhr.png'});await p.evaluate(()=>openHM('imin'));await p.clock.runFor(300);await p.click('[data-cp="a"]');await p.clock.runFor(200)}}
ok(r.t==='Intensity minutes'&&r.hist.length===25&&/vigorous/.test(r.hist[0])&&!r.hist.some(x=>/180/.test(x)),W+': intensity sheet with vigorous, today out: '+r.hist[0]);
if(W===390){await p.evaluate(()=>$('hmModal').classList.remove('show'));await p.screenshot({path:'/tmp/rc/fage-health.png'})}
await p.close()}}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
