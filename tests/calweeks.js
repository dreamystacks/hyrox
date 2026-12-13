// v253 Calories By week trends with Fred's real Duet rows (Dec 12, gaps Nov 27 to 29). node tests/calweeks.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
const D=[['11-21',4000,null,2025],['11-22',2135,169.6,2496],['11-23',1982,160.7,2319],['11-24',2136,151.6,2689],['11-25',1797,139.2,2090],['11-26',1874,136.7,2033],['11-30',1981,162.1,2466],['12-01',1706,163,2900],['12-02',2825,123.1,2079],['12-03',4370,296.5,2085],['12-04',1850,66,2024],['12-05',2135,148,2517],['12-06',2195,180,2649],['12-07',2035,152,2481],['12-08',2149,176,2587],['12-09',2029,146,2020],['12-10',2412,164,2838],['12-11',2690,139,2028]];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const errs=[];
const rows=[];for(let i=0;i<26;i++){const ds=new Date(Date.UTC(2026,10,17+i)).toISOString().slice(0,10);rows.push({date:ds,resting_hr:46,steps:6000,kcal_total:2300,updated_at:ds+'T12:00:00Z'})}
const nut=D.map(([d,eat,p,burn])=>({date:'2026-'+d,eat,p,burn,net:eat-burn,note:''}));nut.forEach(n=>{const r=rows.find(q=>q.date===n.date);if(r)r.kcal_total=n.burn});
const bench={bw_9:{v:'150.4 lb',t:'x'},bw_10:{v:'149.2 lb',t:'x'},bw_11:{v:'148.6 lb',t:'x'}};
for(const [W,H] of [[390,844],[360,640]]){const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(([r,n,bn])=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_fred_bench_v2',JSON.stringify(bn));localStorage.setItem('hrx_fred_gdaily_v2',JSON.stringify({at:new Date().toISOString(),src:'garmin',rows:r,nut:n}))},[rows,nut,bench]);
await p.clock.install({time:new Date('2026-12-12T10:00:00')});await p.goto(URL);await p.clock.runFor(5000);
await p.evaluate(()=>showView('health'));await p.clock.runFor(800);await p.click('#health [data-hm="cal"]');await p.clock.runFor(400);
ok(!(await p.$('#hmBody .cal-wk')),W+': no By week block on Week view');
const cum=await p.evaluate(()=>({st:(document.querySelector('#hmBody .cal-st')||{}).textContent||'',n:document.querySelectorAll('#hmBody .cal-cum circle').length,lg:document.querySelector('#hmBody .hm-lg').textContent}));ok(/behind the 1 lb a week pace · 5 logged days/.test(cum.st)&&cum.n===5&&/Running total/.test(cum.lg)&&/1 lb a week pace/.test(cum.lg),W+': v257 running total vs pace, '+cum.st);
if(W===390){await p.evaluate(()=>document.querySelector('#hmBody .cal-ch').scrollIntoView());await p.clock.runFor(100);await p.screenshot({path:'/tmp/rc/calcum.png'})}
await p.click('[data-cv="t"]');await p.clock.runFor(200);const tt=await p.evaluate(()=>(document.querySelector('#hmBody .cal-st')||{}).textContent||'');ok(/target/.test(tt),W+': vs target status '+tt);await p.click('[data-cv="b"]');await p.clock.runFor(200);
await p.click('[data-cp="a"]');await p.clock.runFor(300);
const r=await p.evaluate(()=>({rows:[...document.querySelectorAll('#hmBody .cal-wk')].map(x=>x.innerText.replace(/\s+/g,' ')),ov:document.querySelector('#hmModal .sheet').scrollWidth>document.querySelector('#hmModal .sheet').clientWidth+1}));
console.log(r.rows.join('\n'));
ok(r.rows.length===4&&/Week 11/.test(r.rows[0])&&/Week 8/.test(r.rows[3])&&!r.ov,W+': All view lists weeks 11 to 8, no overflow');
ok(/Week 9 .*4\/7 logged/.test(r.rows[2]),W+': week 9 counts only logged days (gaps left out)');
ok(!/Real burn/.test(r.rows[0]),W+': the week in progress gives no real burn');ok(/weight −1\.2 lb/.test(r.rows[1])&&/Real burn ≈ 3,0\d\d a day vs Garmin 2,3\d\d/.test(r.rows[1]),W+': weigh-in change vs the deficit and real burn');
const rb=await p.evaluate(()=>(document.querySelector('#hmBody .cal-rb')||{}).innerText);console.log(rb);ok(/Real burn from your weigh-ins/.test(rb||'')&&/1 week of data/.test(rb||''),W+': real burn summary');
await p.click('#hmBody .cal-wh');if(W===390)await p.screenshot({path:'/tmp/rc/calweeks.png',fullPage:false});
await p.evaluate(()=>document.querySelector('#hmBody .cal-rb').scrollIntoView());await p.clock.runFor(100);if(W===390)await p.screenshot({path:'/tmp/rc/calweeks.png'});await p.close()}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
