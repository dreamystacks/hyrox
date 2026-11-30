// v231 Health metric sheets (Fred, Nov 30): each Health row opens a sheet like the body weight one. node tests/hmetric.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const errs=[];
const rows=[];for(let i=0;i<40;i++){const d=new Date(Date.UTC(2026,9,22+i));const ds=d.toISOString().slice(0,10);rows.push({date:ds,resting_hr:44+(i%5),hrv_last_night:48+(i%7),hrv_weekly_avg:50,sleep_score:70+(i%15),sleep_hours:6.5+(i%4)*.4,body_battery_high:80+(i%10),body_battery_low:30+(i%9),stress_avg:12+(i%8),steps:4000+i*150,resp_rate:14+(i%3)*.2,updated_at:ds+'T12:00:00Z'})}
for(const [W,H] of [[390,844],[360,640]]){const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(r=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_fred_gdaily_v2',JSON.stringify({at:new Date().toISOString(),src:'garmin',rows:r}))},rows);
await p.clock.install({time:new Date('2026-11-30T12:00:00')});await p.goto(URL);await p.clock.runFor(5000);
await p.evaluate(()=>showView('health'));await p.clock.runFor(800);
const ks=await p.$$eval('#health [data-hm]',e=>e.map(x=>x.dataset.hm));ok(['rhr','hrv','sleep','bb','stress','resp','steps'].every(k=>ks.includes(k)),W+': every metric row opens a sheet '+ks);
ok(await p.$$eval('#health [data-hm] .lr-c',e=>e.length)===ks.length,W+': chevrons');
for(const k of ks){await p.click(`#health [data-hm="${k}"]`);await p.clock.runFor(400);
 const r=await p.evaluate(()=>({show:$('hmModal').classList.contains('show'),t:$('hmTitle').textContent,svg:!!document.querySelector('#hmBody .hm-svg'),st:document.querySelectorAll('#hmBody .hm-st div').length,hist:document.querySelectorAll('#hmBody .hm-hr').length,ov:document.querySelector('#hmModal .sheet').scrollWidth>document.querySelector('#hmModal .sheet').clientWidth+1}));
 ok(r.show&&r.svg&&r.st===3&&r.hist===40&&!r.ov,`${W} ${k}: sheet "${r.t}" chart, 3 stats, 40 history rows, no overflow`);
 if(k==='rhr'){await p.click('[data-hmr="7"]');await p.clock.runFor(200);const n7=await p.$$eval('#hmBody .hm-svg circle',e=>e.length);await p.click('[data-hmr="all"]');await p.clock.runFor(200);const na=await p.$$eval('#hmBody .hm-svg circle',e=>e.length);ok(n7===7&&na===40,W+' ranges 7 d and All: '+n7+'/'+na);
  const bx=await p.locator('#hmBody .hm-svg').boundingBox();await p.mouse.click(bx.x+bx.width*.15,bx.y+bx.height/2);await p.clock.runFor(200);ok(/Oct|Nov/.test(await p.locator('#hmBody .hm-read').innerText()),W+' tap picks a day: '+(await p.locator('#hmBody .hm-read').innerText()).replace(/\n/g,' '));
  if(W===390)await p.screenshot({path:'/tmp/hm_rhr.png'})}
 if(k==='bb'&&W===390)await p.screenshot({path:'/tmp/hm_bb.png'});
 await p.click('#closeHm');await p.clock.runFor(300);ok(!(await p.evaluate(()=>$('hmModal').classList.contains('show'))),W+' '+k+': closes')}
await p.close()}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
