// v265 Health redesign: the Health page (Recovery, Weight, Food, Activity), one page per section with shared day picking, the weigh in sheet with its own keypad,
// intensity minutes as Garmin counts them (vigorous double), protein days closed without grams, real burn, Apple Watch athletes, empty states, read only viewing, 390 and 360, light and dark.
// Made up numbers. node tests/health265.js
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
const iso=d=>d.toISOString().slice(0,10),day=n=>iso(new Date(Date.UTC(2026,11,28+n)));
// 36 days up to Mon Dec 28. Every day burns 2400; Mon to Thu eat 2000, Fri to Sun 2300. Wed and Sat: 20 moderate + 40 vigorous = 100
const rows=[],nut=[];for(let n=-35;n<=0;n++){const d=day(n),w=(n+35)%7;rows.push({athlete:'fred',date:d,resting_hr:n===-1?'53':'47',hrv_last_night:n===-1?'34':'50',hrv_weekly_avg:'50',sleep_score:n===-1?'40':'82',sleep_hours:n===-1?'4.5':'8',body_battery_high:n===-1?'35':'88',body_battery_low:'20',stress_avg:'25',steps:n?'6000':'900',kcal_total:n?'2400':'1100',intensity_mod:w===2||w===5?'20':'0',intensity_vig:w===2||w===5?'40':'0',resp_rate:'14',updated_at:d+'T22:00:00Z'});
 if(n)nut.push({date:d,eat:n===-1?4000:w<4?2000:2300,budget:2000,p:n===-1||n===-2?null:w===0?120:160,c:n===-1||n===-2?null:200,f:n===-1||n===-2?null:60,note:n===-1?'Christmas; protein hit per his words, grams unknown':''})}
const fage=[{date:'2026-11-21',age:26,best:21,chrono:29},{date:'2026-12-28',age:22,best:21,chrono:29}];
// weekly averages 158, 157, 156, 155, 154, then 158 on Monday Dec 28
const bw={};[[9,158],[10,157],[11,156],[12,155],[13,154]].forEach(([w,v])=>{bw['bw_'+w]={v:v+.4+' lb',t:'x'};bw['bw_'+w+'b']={v:v-.4+' lb',t:'x'}});
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const errs=[];
const open=async(o={})=>{const p=await b.newPage({viewport:{width:o.w||390,height:844},hasTouch:true});p.on('pageerror',e=>errs.push(e.message));
 await p.route('https://x.test/**',r=>r.fulfill({status:200,body:JSON.stringify({ok:true,activities:[],daily:[]})}));
 await p.addInitScript(([D,o])=>{const S=(k,v)=>localStorage.setItem(k,JSON.stringify(v)),who=o.who||'fred';localStorage.setItem('hrx_active_athlete',who);localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_studio_v1','1');localStorage.setItem('hrx_studio_will_v1','1');localStorage.setItem('hrx_mode',o.mode||'light');if(!o.nosync)S('hrx_sync_v1',{url:'https://x.test/exec',key:'k'});
  if(!localStorage.getItem('seeded')&&!o.empty){localStorage.setItem('seeded','1');S('hrx_fred_bench_v2',D.bw);S('hrx_fred_gdaily_v2',{v:2,at:new Date().toISOString(),src:'garmin',rows:D.rows,nut:D.nut,fage:D.fage});S('hrx_fred_gcal_v2',{1:1});S('hrx_fred_gzone_v2',{1:1});
   S('hrx_will_gdaily_v2',{v:2,at:new Date().toISOString(),src:'apple',rows:D.rows.map(r=>({date:r.date,resting_hr:r.resting_hr,hrv_last_night:r.hrv_last_night,sleep_score:r.sleep_score,sleep_hours:r.sleep_hours,steps:r.steps,resp_rate:'14.2',wrist_temp:'36.1',updated_at:r.updated_at})),nut:[],fage:[]});S('hrx_will_bench_v2',{bw_12:{v:'186.0 lb',t:'x'},bw_13:{v:'185.0 lb',t:'x'}})}},[{rows,nut,fage,bw},o]);
 await p.clock.install({time:new Date('2026-12-28T17:00:00')});await p.goto(URL);await p.clock.runFor(5000);return p};
const T=(p,s)=>p.locator(s).first().innerText().then(t=>t.replace(/\s+/g,' ').trim()),go=async(p,s)=>{await p.click(s);await p.clock.runFor(400)},fit=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
let p=await open();await go(p,'.bottombar [data-view=health]');
// ---- the Health page
ok(await p.evaluate(()=>[...document.querySelectorAll('#health .hx-sec')].map(x=>x.dataset.hx).join())==='recovery,weight,food,activity','Health has four sections');
let t=await T(p,'[data-hx=recovery]');ok(/^\d+ Ready\. Train as planned\. HRV back to 50, from 34 yesterday/.test(t)&&/Sleep 8:00 Score 82/.test(t)&&/Resting HR 47 bpm Normal is 48/.test(t),'recovery: '+t);
t=await T(p,'[data-hx=weight]');ok(/154\.0 lb, 7 day average/.test(t)&&/On plan|1\.0 over plan/.test(t)&&/153\.6 on Thu, Dec 24/.test(t),'weight: '+t);
t=await T(p,'[data-hx=food]');ok(/Food yesterday 1,600 kcal over/.test(t)&&/Eaten 4,000/.test(t)&&/Burned 2,400/.test(t)&&/Protein 150\+ g/.test(t)&&/hit 5 of the last 6 days/.test(t),'food: a day closed as protein hit with no grams reads 150+ g; '+t);
t=await T(p,'[data-hx=activity]');ok(/200 min, goal hit/.test(t)&&/Steps today 900/.test(t)&&/Body Battery 88/.test(t)&&/Fitness age 22/.test(t),'activity: vigorous minutes count double (20 + 2 x 40, twice a week = 200); '+t);
ok(await fit(p)&&await p.locator('#tbLogW').isVisible(),'no overflow, Log weight in the header');
// ---- food page
await go(p,'[data-hx=food]');ok(!await p.locator('.topbar').isVisible()&&await p.locator('.hx-tabs [aria-current]').innerText()==='Food','a section has its own header and tabs');
t=await T(p,'.hx-hero');ok(/Last 7 full days, per day 29 kcal under your Garmin burn 1 day went 500 or more over\. The other 6 averaged 300 under\./.test(t),'food verdict '+t);
const col=async(i,n)=>{const r=await p.locator('[data-scrub]').boundingBox();return{x:r.x+(i+.5)*r.width/n,y:r.y+60}};
let c=await col(6,7);await p.mouse.click(c.x,c.y);await p.clock.runFor(100);t=await T(p,'.hx-hero');ok(/Sun, Dec 27 1,600 kcal over/.test(t)&&/rounded total/.test(t),'tap picks a day '+t);
ok(/150\+ g/.test(await T(p,'[data-u=pro]'))&&/200 under/.test(await T(p,'[data-u=run]'))&&await p.locator('.hx-band').count()===1,'every chart follows the picked day');
await p.mouse.click(c.x,c.y);ok(/Last 7 full days/.test(await T(p,'.hx-hero')),'tap it again to clear');
const c0=await col(0,7);await p.mouse.move(c.x,c.y);await p.mouse.down();for(let i=1;i<=6;i++)await p.mouse.move(c.x+(c0.x-c.x)*i/6,c.y+i);await p.mouse.up();t=await T(p,'.hx-hero');ok(/Mon, Dec 21 400 kcal under/.test(t)&&/Protein 120 g, carbs 200 g, fat 60 g/.test(t),'drag reads day by day '+t);
await p.mouse.move(c.x,c.y);await p.mouse.down();await p.mouse.move(c.x+3,c.y+80,{steps:4});await p.mouse.up();ok(/Mon, Dec 21/.test(await T(p,'.hx-hero')),'an up or down scroll does not pick a day');
await p.locator('[data-scrub]').focus();await p.keyboard.press('ArrowRight');ok(/Tue, Dec 22/.test(await T(p,'.hx-hero'))&&await p.locator('[data-scrub]').getAttribute('aria-valuetext')==='Tue, Dec 22','arrow keys move the day');
await go(p,'[data-hxr="1"]');ok(/Last 4 weeks/.test(await T(p,'.hx-hero'))&&/Dec 7/.test(await T(p,'.hx-ax')),'4 weeks');await go(p,'[data-hxr="2"]');ok(/Since Nov 23/.test(await T(p,'.hx-hero')),'all');
// real burn: weeks 10 to 13, average intake minus the weekly change (1 lb = 500 a day); week 13 has the 4000 day
t=await T(p,'.hx-rb');const B=await p.evaluate(()=>hxBurn('fred'));ok(B.weeks===4&&B.lo===2629&&B.hi===2871&&B.rb===2690&&B.out===2400&&/For 1 lb a week 2,190/.test(t),'real burn '+JSON.stringify(B)+' '+t);
await go(p,'[data-hxwk="13"]');t=await T(p,'[data-hxwk="13"]');ok(/^Dec 21 2,371 −29 −1\.0 Mon 2,000/.test(t)||/Dec 21 2,3\d\d .* Mon 2,000 .*Sun 4,000 Protein hit \d of 6 days\./.test(t),'tap a week for its days '+t);
await go(p,'[data-hxback]');ok(await p.locator('#health .hx-sec').count()===4&&await p.locator('.topbar').isVisible(),'back returns to Health');
// ---- activity, recovery
await go(p,'[data-hx=activity]');t=await T(p,'.hx-hero');ok(/200 intensity minutes, goal 150 2 of 7 days reached 30 minutes/.test(t),'activity verdict '+t);
c=await col(2,7);await p.mouse.click(c.x,c.y);ok(/20 moderate and 40 vigorous, counted double/.test(await T(p,'.hx-hero'))&&/20 to 88/.test(await T(p,'[data-u=bb]')),'a picked day splits moderate and vigorous');
ok(/22\.0 7\.0 years younger/.test(await T(p,'#health'))&&/Best reachable 21\.0/.test(await p.locator('#health').textContent()),'fitness age');
await go(p,'.hx-tabs [data-hx=recovery]');t=await T(p,'#health');ok(/Last night, Mon, Dec 28/.test(t)&&/8:00 score 82/.test(t)&&/Breathing rate 14 a minute/.test(t)&&!/Wrist/.test(t),'recovery page with breathing rate');
c=await col(12,14);await p.mouse.click(c.x,c.y);t=await T(p,'#health');ok(/Night before Sun, Dec 27/.test(t)&&/4:30 score 40/.test(t)&&/34 ms/.test(t)&&/53 bpm/.test(t),'pick a night, all charts follow');
// ---- weight and the weigh in sheet
await go(p,'.hx-tabs [data-hx=weight]');t=await T(p,'.hx-hero');ok(/7 day average, Dec 24 154\.0 lb Plan that|7 day average, Dec 24 154\.0 lb Plan this/.test(t)||/154\.0 lb/.test(t),'weight hero '+t);
ok(await p.locator('.bw-goal').count()===1&&await p.locator('.hx-wi').count()===10,'plan line and a dot per weigh in');
await go(p,'[data-hxwk="12"]');ok(/Week of Dec 14 155\.0 lb Plan that week 153\.7 1\.3 over/.test(await T(p,'.hx-hero'))&&/Mon 155\.4/.test(await T(p,'[data-hxwk="12"]')),'a week shows its average against that week\'s plan '+await T(p,'.hx-hero'));
{const s=await p.locator('.hx-wtc .hx-wi').nth(9).boundingBox();await p.mouse.click(s.x+3,s.y+20);await p.clock.runFor(100);ok(/Thu, Dec 24 153\.6 lb From Mon, 154\.4 −0\.8/.test(await T(p,'.hx-hero')),'tap the chart for one weigh in '+await T(p,'.hx-hero'))}
await go(p,'[data-hxr="2"]');ok(/Brisbane/.test(await p.locator('.hx-wtc').textContent()),'to goal');
await go(p,'[data-weigh]');ok(await p.locator('#weighModal').evaluate(m=>m.classList.contains('show'))&&await p.locator('#weighSave').isDisabled()&&/153\.6/.test(await T(p,'.wi-v')),'weigh in sheet opens with the last weight as a hint, Save off');
for(const k of ['1','5','8','.','2'])await p.click(`[data-wkey="${k}"]`);t=await T(p,'.wi-r');ok(await T(p,'.wi-v')==='158.2 lb'&&/7 day average 155\.9 lb Against plan 3\.9 over/.test(t),'average and gap move as you type '+t);
await p.click('[data-wkey="7"]');ok(await T(p,'.wi-v')==='158.2 lb','one decimal only');await p.click('[data-wkey="del"]');await p.click('[data-wkey="4"]');
ok(await p.evaluate(()=>!document.querySelector('#weighModal input')),'no text box, so no iOS keyboard');
await go(p,'#weighSave');const s=await p.evaluate(()=>[JSON.parse(localStorage.hrx_fred_bench_v2).bw_14.v,Object.keys(JSON.parse(localStorage.hrx_dirty_v1||'{}')).some(k=>/bench.*bw_14/.test(k)),document.querySelector('#weighModal').classList.contains('show')]);ok(s[0]==='158.4 lb'&&!s[2],'saved as bw_14 '+s);
ok(/7 day average today 156\.0 lb/.test(await T(p,'.hx-hero')),'the page follows the new weigh in '+await T(p,'.hx-hero'));
await go(p,'[data-weigh]');ok(await T(p,'#weighSave')==='Update weight','a second weigh in the same day updates');await p.click('#closeWeigh');
// ---- one weight page: Progress and Today open it, and back returns there
await go(p,'.bottombar [data-view=bench]');ok(/3\.\d|4\.\d/.test(await T(p,'[data-dash=bw]')),'Progress uses the same 7 day average '+await T(p,'[data-dash=bw]'));await go(p,'[data-dash=bw]');ok(await p.locator('.hx-tabs [aria-current]').innerText()==='Weight','the Progress tile opens Health, Weight');await go(p,'[data-hxback]');ok(await p.locator('#bench').isVisible(),'back returns to Progress');
await go(p,'.bottombar [data-view=today]');await go(p,'#today [data-bwopen]');await go(p,'[data-hxback]');ok(await p.locator('#today').isVisible()&&await p.locator('.topbar').isVisible(),'same from Today');
// ---- viewing another athlete is read only
await p.evaluate(()=>{viewAthlete='will';showView('health')});await p.clock.runFor(300);ok(!await p.locator('#tbLogW').isVisible()&&/Viewing Will/.test(await T(p,'#health')),'viewing Will: no Log weight');await go(p,'[data-hx=weight]');ok(await p.locator('[data-weigh]').count()===0,'no + on his Weight page');await p.close();
// ---- Apple Watch athlete, kg, no goal
p=await open({who:'will'});await go(p,'.bottombar [data-view=health]');t=await T(p,'#health');ok(await p.locator('#health .hx-sec').count()===3&&!/Food|Body Battery|Garmin/.test(t)&&/6,000 steps a day/.test(t)&&/185\.0 lb/.test(t)&&!/plan/.test(t.replace('Train as planned','')),'Will: no Food, steps for Activity, no plan '+t);
await go(p,'[data-hx=recovery]');t=await T(p,'#health');ok(/Wrist temperature 36\.1 °C/.test(t)&&/Breathing rate 14\.2/.test(t)&&await p.locator('.hx-tabs button').count()===3,'wrist temperature on Recovery, three tabs');await go(p,'.hx-tabs [data-hx=activity]');ok(/6,000 steps/.test(await T(p,'.hx-hero')),'steps verdict');await go(p,'.hx-tabs [data-hx=weight]');ok(/Season/.test(await T(p,'.hx-seg')),'no goal: Season');await p.close();
// ---- nothing yet
p=await open({who:'grady',empty:true,nosync:true});await go(p,'.bottombar [data-view=health]');t=await T(p,'#health');ok(/Set up sync/.test(t)&&/No weigh in yet/.test(t)&&await p.locator('#health .hx-sec').count()===2,'empty: says what to do '+t);await go(p,'[data-hx=weight]');await go(p,'[data-weigh]');await p.click('#closeWeigh');await go(p,'.hx-tabs [data-hx=recovery]');await p.close();
// ---- 360 and dark
for(const o of [{w:360},{w:360,mode:'dark'},{w:390,mode:'dark'}]){p=await open(o);await go(p,'.bottombar [data-view=health]');let g=await fit(p);for(const k of ['recovery','weight','food','activity']){await p.evaluate(()=>showView('health'));await go(p,`[data-hx=${k}]`);for(const r of [0,1,2]){await go(p,`[data-hxr="${r}"]`);g=g&&await fit(p)&&await p.evaluate(()=>[...document.querySelectorAll('#health .hx-ct,#health .hx-wg,#health .hx-sh')].every(e=>e.scrollWidth<=e.clientWidth+1)&&!/NaN|undefined|Infinity/.test(document.getElementById('health').innerHTML))}}ok(g,`${o.w} ${o.mode||'light'}: nothing overflows, no broken numbers`);await p.close()}
ok(/count vigorous minutes double/i.test(fs.readFileSync(path.resolve(__dirname,'../coach/PROMPT.md'),'utf8')),'coach prompt says how intensity minutes count');
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
