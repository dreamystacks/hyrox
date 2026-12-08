// v243 cardio after strength: from week 11 the Tuesday run intervals come after the arms block on Today, the Plan sheet and workout mode,
// the legs block stays on the run, the subtitle reads Arms first; weeks 1 to 10 keep the run first (index keys). node tests/cardiolast.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const errs=[];
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1')});
await p.clock.install({time:new Date('2026-12-08T07:30:00')});await p.goto(URL);await p.clock.runFor(5000);await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const it=w=>sessionItems('Tue',rawFor(PLAN[w-1],'tue','Tue'),PLAN[w-1]);const t11=it(11),t10=it(10),t14=it(14);
 return{l11:t11[t11.length-1].keys[0],f11:t11[0].keys[0],f10:t10[0].keys[0],l14:t14[t14.length-1],sub11:daySub('Tue',rawFor(PLAN[10],'tue','Tue'),PLAN[10],t11),sub10:daySub('Tue',rawFor(PLAN[9],'tue','Tue'),PLAN[9],t10),
 rows:[...document.querySelectorAll('#today .td-session .ex-row, #today .td-session .lr, #today .td-session [data-gk]')].map(e=>e.textContent.trim().slice(0,30))}});
ok(r.f11!=='run'&&r.l11==='run','week 11: arms first, run intervals last');ok(r.f10==='run','week 10 keeps the run first');
ok(r.l14.keys[0]==='run'&&!!r.l14.legs,'week 14: the legs block stays on the run item, now last');
ok(/^Arms · /.test(r.sub11)&&/ · Arms$/.test(r.sub10),'subtitle follows the order: '+r.sub11+' / '+r.sub10);
const txt=await p.evaluate(()=>document.querySelector('#today .td-session').innerText);const a=txt.indexOf('Lateral'),run=txt.indexOf('Run intervals');
ok(a>0&&run>a,'Today card lists the arms before the run');
await p.evaluate(()=>document.querySelector('#today [data-start], #today .start-btn').click());await p.clock.runFor(800);
const wo=await p.evaluate(()=>document.querySelector('#workout').innerText);ok(wo.indexOf('Lateral')>0&&wo.search(/Run intervals/)>wo.indexOf('Lateral'),'workout mode: arms first, run last');
ok(!errs.length,'no page errors '+errs.join(' | '));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
