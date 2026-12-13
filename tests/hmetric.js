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
 const r=await p.evaluate(()=>({show:$('hmModal').classList.contains('show'),t:$('hmTitle').textContent,svg:!!document.querySelector('#hmBody .cal-svg'),seg:document.querySelectorAll('#hmBody .cal-per button').length,net:!!document.querySelector('#hmBody .cal-net'),st:document.querySelectorAll('#hmBody .cal-io div').length,rows:document.querySelectorAll('#hmBody .cal-r').length,about:!!document.querySelector('#hmBody .hm-ab'),ov:document.querySelector('#hmModal .sheet').scrollWidth>document.querySelector('#hmModal .sheet').clientWidth+1}));
 ok(r.show&&r.svg&&r.seg===4&&r.net&&r.st===3&&r.rows>=1&&!r.about&&!r.ov,`${W} ${k}: sheet "${r.t}" Day/Week/Month/All, tile, 3 stats, week rows, no explainer, no overflow`);
 {const st=await p.evaluate(()=>({st:(document.querySelector('#hmBody .cal-st')||{}).textContent||'',lv:!!document.querySelector('#hmBody .cal-lv')}));ok(st.lv&&/of \d+ days? (below|above|outside)/.test(st.st),W+' '+k+': v258 daily line vs normal, '+st.st)}
 if(k==='rhr'){await p.click('[data-cp="d"]');await p.clock.runFor(200);const n1=await p.$$eval('#hmBody .cal-r',e=>e.length);await p.click('[data-cp="a"]');await p.clock.runFor(200);const na=await p.$$eval('#hmBody .cal-r',e=>e.length);ok(n1>=1&&na===40,W+' Day (week list) and All: '+n1+'/'+na);
  await p.click('[data-cp="w"]');await p.clock.runFor(200);const lab0=await p.locator('#hmBody .cal-pn b').innerText();await p.click('[data-cn="-1"]');await p.clock.runFor(200);ok(lab0!==await p.locator('#hmBody .cal-pn b').innerText(),W+' previous arrow moves the week');
  await p.click('#hmBody .cal-r');await p.clock.runFor(200);ok(/Oct|Nov/.test(await p.locator('#hmBody .cal-pn b').innerText())&&await p.$eval('#hmBody [data-cp="d"]',e=>e.classList.contains('on')),W+' tapping a day opens Day view');
  const pills=await p.$$eval('#hmBody .cal-pill',e=>e.map(x=>x.className));ok(pills.length>0,W+' day pills vs normal');
  if(W===390)await p.screenshot({path:'/tmp/hm_rhr.png'})}
 if(k==='sleep'){const r1=await p.evaluate(()=>({hero:document.querySelector('.cal-net b').textContent,ticks:[...document.querySelectorAll('#hmBody .cal-svg text')].map(t=>t.textContent)}));
  ok(/^\d{2}/.test(r1.hero)&&r1.hero.includes('/ 100'),W+' sleep opens on the score: '+r1.hero);
  await p.click('[data-hmsv="h"]');await p.clock.runFor(200);const r2=await p.evaluate(()=>document.querySelector('.cal-net b').textContent);
  ok(/^\d:\d\d/.test(r2),W+' Hours toggle: '+r2);
  if(W===390)await p.screenshot({path:'/tmp/hm_sleep.png'});await p.click('[data-hmsv="s"]');await p.clock.runFor(200)}
 if(k==='bb'&&W===390)await p.screenshot({path:'/tmp/hm_bb.png'});
 await p.click('#closeHm');await p.clock.runFor(300);ok(!(await p.evaluate(()=>$('hmModal').classList.contains('show'))),W+' '+k+': closes')}
await p.close()}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
