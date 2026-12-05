// v237 (Fred, Dec 5): from week 11 the Sunday zone 2 run is a core session (45 min minimum, counted in sessions and km target). node tests/suncore.js
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});
for(const who of ['fred','will']){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(a=>{localStorage.setItem('hrx_active_athlete',a);localStorage.setItem('hrx_migrated','1')},who);
await p.clock.install({time:new Date('2026-12-08T09:00:00')});await p.goto(URL);await p.clock.runFor(5000);
const r=await p.evaluate(()=>{const o={short:[],core:{}};for(let n=11;n<=24;n++){const w=PLAN[n-1],m=String(w.sun).match(/^Easy run (\d+)/);if(!m||+m[1]<45)o.short.push(n);o.core[n]=[sunCore(w),coreKm(w)===w.runKm]}o.w10=[sunCore(PLAN[9]),coreKm(PLAN[9])<PLAN[9].runKm];o.P11=planStat(PLAN[10]).P;o.P10=planStat(PLAN[9]).P;o.km=[PLAN[10].runKm,PLAN[11].runKm,PLAN[18].runKm,PLAN[20].runKm,PLAN[23].runKm];o.opt=document.querySelector('#session option[value="Sun: Optional easy run"]').textContent;o.sw=seasonWeeks(viewing()).slice(9,11).map(x=>x.P);return o});
ok(!r.short.length,who+': every Sunday in weeks 11 to 24 is at least 45 min '+r.short);
ok(Object.values(r.core).every(x=>x[0]&&x[1]),who+': Sunday is core weeks 11 to 24, km target includes it');
ok(r.w10[0]===false&&r.w10[1],who+': week 10 unchanged (Sunday a bonus)');
ok(r.P11===6,who+': week 11 counts 6 sessions with the Sunday run ('+r.P11+')');
ok(r.sw[1]===6,who+': season grid counts the Sunday from week 11');
ok(JSON.stringify(r.km)==='[22,16,21,28,21]',who+': runKm 22, 16, 21, 28, 21 '+r.km);
ok(r.opt==='Sun plan: Easy run',who+': log option reads Easy run');
await p.evaluate(()=>showView('plan'));await p.clock.runFor(800);
ok(!errs.length,who+': no page errors '+errs.join('|'));await p.close()}
ok(/Sunday zone 2 is a core session/.test(fs.readFileSync(path.resolve(__dirname,'../coach/PROMPT.md'),'utf8')),'coach prompt rule');
await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
