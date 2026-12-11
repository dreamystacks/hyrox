// v244 daily calories burned on Health (Fred, Dec 11): row with yesterday's total and the 7 day normal, sheet with chart, stats and history, today left out (partial). node tests/kcalburn.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const errs=[];
const rows=[];for(let i=0;i<25;i++){const d=new Date(Date.UTC(2026,10,17+i));const ds=d.toISOString().slice(0,10);rows.push({date:ds,resting_hr:44,sleep_score:75,sleep_hours:7,steps:6000,kcal_total:ds==='2026-12-11'?900:2400+(i%4)*150,active_kcal:400+(i%4)*150,updated_at:ds+'T12:00:00Z'})}
for(const [W,H] of [[390,844],[360,640]]){const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(r=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_fred_gdaily_v2',JSON.stringify({at:new Date().toISOString(),src:'garmin',rows:r}))},rows);
await p.clock.install({time:new Date('2026-12-11T08:00:00')});await p.goto(URL);await p.clock.runFor(5000);
await p.evaluate(()=>showView('health'));await p.clock.runFor(800);
const row=await p.evaluate(()=>{const e=document.querySelector('#health [data-hm="kcal"]');return e&&e.innerText.replace(/\s+/g,' ')});
ok(row&&/Calories burned/.test(row)&&/2,\d{3} kcal yesterday/.test(row)&&/normal 2,\d{3}/.test(row),W+': Health row with yesterday and the normal: '+row);
await p.click('#health [data-hm="kcal"]');await p.clock.runFor(400);
const r=await p.evaluate(()=>({t:$('hmTitle').textContent,hero:document.querySelector('.hm-hero').innerText,svg:!!document.querySelector('#hmBody .hm-svg'),st:document.querySelectorAll('#hmBody .hm-st div').length,hist:[...document.querySelectorAll('#hmBody .hm-hr')].map(x=>x.textContent.replace(/\s+/g,' ')),ov:document.querySelector('#hmModal .sheet').scrollWidth>document.querySelector('#hmModal .sheet').clientWidth+1}));
ok(r.t==='Calories burned'&&/2,\d{3}/.test(r.hero)&&r.svg&&r.st===3&&!r.ov,W+': sheet with hero, chart, 3 stats: '+r.hero.replace(/\s+/g,' '));
ok(r.hist.length===24&&!r.hist.some(x=>/900/.test(x))&&/active/.test(r.hist[0]),W+': history leaves today out, shows active: '+r.hist[0]);
if(W===390)await p.screenshot({path:'/tmp/rc/kcal.png'});await p.close()}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
