// v246 nutrition from Claude Duet on Health (Fred, Dec 12): Nutrition card, Calories in vs out and Protein sheets, today left out, hidden without data. node tests/nutrition.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const errs=[];
const rows=[];for(let i=0;i<25;i++){const ds=new Date(Date.UTC(2026,10,17+i)).toISOString().slice(0,10);rows.push({date:ds,resting_hr:46,steps:6000,kcal_total:2400,active_kcal:400,updated_at:ds+'T12:00:00Z'})}
const nut=[['2026-12-05',2135,148,158,99,2517],['2026-12-06',2195,180,158,98,2649],['2026-12-07',2035,152,155,90,2481],['2026-12-08',2149,176,193,75,2587],['2026-12-09',2029,146,200,64,2020],['2026-12-10',2412,164,209,102,2838],['2026-12-11',2690,139,263,111,2028],['2026-12-12',800,60,90,20,600]].map(([date,eat,p,c,fa,burn])=>({date,eat,p,c,f:fa,burn,net:eat-burn,note:''}));
for(const [W,H] of [[390,844],[360,640]]){for(const withN of [1,0]){const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(([r,n])=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_fred_gdaily_v2',JSON.stringify({at:new Date().toISOString(),src:'garmin',rows:r,nut:n}))},[rows,withN?nut:[]]);
await p.clock.install({time:new Date('2026-12-12T10:00:00')});await p.goto(URL);await p.clock.runFor(5000);
await p.evaluate(()=>showView('health'));await p.clock.runFor(800);
const io=await p.evaluate(()=>{const e=document.querySelector('#health [data-hm="eat"]');return e&&e.innerText.replace(/\s+/g,' ')});
if(!withN){ok(!io&&!/Nutrition/.test(await p.evaluate(()=>$('health').innerText)),W+': no Nutrition card without data');await p.close();continue}
ok(io&&/In vs out/.test(io)&&/2,690 in · 2,028 out · week −1,475/.test(io)&&/Deficit/.test(io)&&!/800/.test(io),W+': in vs out row, today left out: '+io);
const pr=await p.evaluate(()=>{const e=document.querySelector('#health [data-hm="pro"]');return e&&e.innerText.replace(/\s+/g,' ')});
ok(pr&&/139 g · 4 of 7 days at 150/.test(pr)&&/Under goal/.test(pr),W+': protein row: '+pr);
await p.click('#health [data-hm="eat"]');await p.clock.runFor(400);
let r=await p.evaluate(()=>({t:$('hmTitle').textContent,hero:document.querySelector('.hm-hero').innerText,dash:document.querySelectorAll('#hmBody .hm-svg path[stroke-dasharray]').length,hist:[...document.querySelectorAll('#hmBody .hm-hr')].map(x=>x.textContent.replace(/\s+/g,' ')),ov:document.querySelector('#hmModal .sheet').scrollWidth>document.querySelector('#hmModal .sheet').clientWidth+1}));
ok(r.t==='Calories in vs out'&&/2,690/.test(r.hero)&&r.dash===1&&r.hist.length===7&&/burned 2,028 · net \+662/.test(r.hist[0])&&!r.ov,W+': in vs out sheet, burned dashed, net in history: '+r.hist[0]);
if(W===390)await p.screenshot({path:'/tmp/rc/nut-sheet.png'});
await p.evaluate(()=>$('hmModal').classList.remove('show'));await p.click('#health [data-hm="pro"]');await p.clock.runFor(400);
r=await p.evaluate(()=>({t:$('hmTitle').textContent,body:$('hmBody').textContent,hist:[...document.querySelectorAll('#hmBody .hm-hr')].map(x=>x.textContent.replace(/\s+/g,' '))}));
ok(r.t==='Protein'&&/goal 150/.test(r.body)&&/−11 g vs goal|−11 vs goal/.test(r.body)&&/carbs 263 g · fat 111 g/.test(r.hist[0]),W+': protein sheet with the 150 g goal line and macros: '+r.hist[0]);
if(W===390){await p.evaluate(()=>$('hmModal').classList.remove('show'));await p.evaluate(()=>window.scrollTo(0,400));await p.screenshot({path:'/tmp/rc/nut-health.png'})}
await p.close()}}
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
