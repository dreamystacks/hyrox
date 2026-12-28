// v260 Today session card by block: run details (tempo with the coach pace, no title cut), sets and loads, one Change sheet, no run title leak. node tests/card260.js
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const R=path.resolve(__dirname,'..'),URL='file://'+R+'/index.html';
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const co=JSON.parse(fs.readFileSync(R+'/coach.json'));
for(const W of [390,360]){const p=await b.newPage({viewport:{width:W,height:844}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_fred_pick_v2',JSON.stringify({date:'2026-12-23',idx:1}))});
 await p.clock.install({time:new Date('2026-12-23T10:00:00')});await p.goto(URL);await p.clock.runFor(5000);await p.evaluate(c=>{window.COACH=c;refreshViews()},co);await p.clock.runFor(300);
 const t=await p.locator('#today .td-session').innerText();
 ok(/Tempo run\s*Distance\s*5 km\s*Pace\s*5:50 \/km\s*Breaks\s*None/.test(t),W+': tempo run shows distance, pace and breaks');
 ok(/Lateral raises\s*4 × 12-15/.test(t)&&!/…|Holiday week:/.test(t),W+': sets short in one column (v264), nothing cut');
 ok(t.indexOf('Strength')<t.indexOf('Tempo run'),W+': strength before the run');
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#today .sbx .exercise')].every(e=>e.scrollWidth<=e.clientWidth+1)),W+': no overflow');
 ok(await p.evaluate(()=>PLAN.every(w=>!sessionItems('Tue',w.tue,w).some(i=>/arms block|sets each/i.test(i.title)))),W+': no run or lift title carries the block heading');
 await p.evaluate(()=>{currentWeek=13;showView('plan');renderPlan()});await p.clock.runFor(400);await p.locator('.day-card[data-day=Tue] .day-head').first().click();await p.clock.runFor(400);
 ok(/5:50/.test(await p.locator('.day-card[data-day=Tue]').first().innerText()),W+': Plan sheet has the same pace');
 await p.evaluate(()=>{showView('today');startWorkout(13,1,'2026-12-23')});await p.clock.runFor(800);ok(/5:50/.test(await p.locator('#workout').innerText()),W+': workout mode has the same pace');
 ok(!errs.length,W+': no page errors '+errs.join('|'));await p.close()}
await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
