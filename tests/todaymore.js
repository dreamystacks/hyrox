// v238 (Fred, Dec 6): after a make up session is logged today, today's own planned session still offers Start. node tests/todaymore.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});
const open=async(logs)=>{const p=await b.newPage({viewport:{width:390,height:844}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
await p.addInitScript(L=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1');localStorage.setItem('hrx_fred_logs_v2',JSON.stringify(L))},logs);
await p.clock.install({time:new Date('2026-12-06T08:40:00')});await p.goto(URL);await p.clock.runFor(5000);return p};
const fri={id:'1',date:'2026-12-06',session:'Fri: Upper + erg + arms B',duration:55,rpe:7,notes:'Workout 55:00',savedAt:'2026-12-06T14:00:00Z',updatedAt:'2026-12-06T14:00:00Z'};
let p=await open([fri]);
let t=await p.locator('#today').innerText();
ok(/Still planned today/.test(t)&&/Easy run/.test(await p.locator('#today .td-more').innerText()),'Today shows the Sunday run under the Friday report card');
ok(await p.locator('#today .rc-name').count()>=1,'Friday report card still shown');
await p.locator('#today .td-more [data-start]').click();await p.clock.runFor(800);
const wo=await p.evaluate(()=>{const x=woState();return x&&[x.week,x.idx]});
ok(wo&&wo[0]===10&&wo[1]===6,'Start runs the Sunday session (week 10, Sun) '+JSON.stringify(wo));
ok(!p.errs.length,'no page errors '+p.errs.join('|'));await p.close();
const sun={...fri,id:'2',session:'Sun: Optional easy run',duration:40,savedAt:'2026-12-06T16:00:00Z'};
p=await open([fri,sun]);ok(await p.locator('#today .td-more').count()===0,'no card once the Sunday run is logged');await p.close();
p=await open([{...fri,date:'2026-12-04'}]);ok(await p.locator('#today .td-more').count()===0,'nothing logged today: normal session card, no extra card');await p.close();

// v239: Import from Garmin on the card when sync is set up
p=await open([fri]);await p.evaluate(()=>{window.syncCfg=()=>({url:'x',key:'y'});renderToday()});await p.clock.runFor(300);
ok(await p.locator('#today .td-more [data-gimp="10|6|2026-12-06"]').count()===1,'Import from Garmin on the Still planned today card, for Sunday');await p.close();
await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
