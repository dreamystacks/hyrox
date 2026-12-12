// v244 daily calories burned on Health (Fred, Dec 11): row with yesterday's total and the 7 day normal, sheet with chart, stats and history, today left out (partial). node tests/kcalburn.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const errs=[];
const rows=[];for(let i=0;i<25;i++){const d=new Date(Date.UTC(2026,10,17+i));const ds=d.toISOString().slice(0,10);rows.push({date:ds,resting_hr:44,sleep_score:75,sleep_hours:7,steps:6000,kcal_total:ds==='2026-12-11'?900:2400+(i%4)*150,active_kcal:400+(i%4)*150,updated_at:ds+'T12:00:00Z'})}
for(const [W,H] of [[390,844],[360,640]]){const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(r=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_fred_gdaily_v2',JSON.stringify({at:new Date().toISOString(),src:'garmin',rows:r}))},rows);
await p.clock.install({time:new Date('2026-12-11T08:00:00')});await p.goto(URL);await p.clock.runFor(5000);
await p.evaluate(()=>showView('health'));await p.clock.runFor(800);
const row=await p.evaluate(()=>{const e=document.querySelector('#health [data-hm="cal"]');return e&&e.innerText.replace(/\s+/g,' ')});
ok(row&&/^Calories 2,\d{3} out · normal 2,\d{3}/.test(row),W+': Health row with yesterday and the normal: '+row);
await p.click('#health [data-hm="cal"]');await p.clock.runFor(400);
const r=await p.evaluate(()=>({t:$('hmTitle').textContent,per:[...document.querySelectorAll('#hmBody [data-cp]')].map(x=>x.textContent).join(','),net:document.querySelector('.cal-net').innerText.replace(/\s+/g,' '),io:document.querySelector('.cal-io').innerText.replace(/\s+/g,' '),rows:[...document.querySelectorAll('#hmBody .cal-r')].map(x=>x.innerText.replace(/\s+/g,' ')),ov:document.querySelector('#hmModal .sheet').scrollWidth>document.querySelector('#hmModal .sheet').clientWidth+1}));
ok(r.t==='Calories'&&r.per==='Day,Week,Month,All'&&/Out\s*[\d,]+/.test(r.io)&&/No intake logged|—/.test(r.net+r.io)&&!r.ov,W+': sheet without intake shows burned and the Day / Week / Month / All switch: '+r.net+' | '+r.io);
ok(r.rows.length>=3&&!r.rows.some(x=>/900/.test(x))&&/out/.test(r.rows[0]),W+': list leaves today out: '+r.rows[0]);
if(W===390)await p.screenshot({path:'/tmp/rc/kcal.png'});await p.close()}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
