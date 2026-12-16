// Prints the plan the app shows an athlete for one week (base PLAN, PLAN_ATH, coach.json override,
// athlete edits pe-<week>, moves mv-<week>), using the app's own getters.
// node coach/plan_for.js <week> [athlete=fred] [checks.json]
// checks.json (optional) = that athlete's State checks object from the Sheet (for pe- and mv- keys).
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const wk=+process.argv[2],who=process.argv[3]||'fred',ck=process.argv[4];
if(!wk){console.error('usage: node coach/plan_for.js <week> [athlete] [checks.json]');process.exit(1)}
const URL='file://'+path.resolve(__dirname,'../index.html');
const COACH=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../coach.json'),'utf8'));
const checks=ck?JSON.parse(fs.readFileSync(ck,'utf8')):null;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});const p=await b.newPage();
 await p.addInitScript(([w,c])=>{localStorage.setItem('hrx_active_athlete',w);localStorage.setItem('hrx_migrated','1');
  if(c)localStorage.setItem(`hrx_${w}_checks_v2`,JSON.stringify(c))},[who,checks]);
 const mon=new Date(Date.UTC(2026,8,28)+(wk-1)*7*864e5);
 await p.clock.install({time:new Date(mon.toISOString().slice(0,10)+'T07:00:00')});await p.goto(URL);await p.clock.runFor(5000);
 await p.evaluate(c=>{window.COACH=c;refreshViews()},COACH);await p.clock.runFor(300);
 const r=await p.evaluate(w=>{const P=PLAN[w-1],O=PLAN0[w-1],o={week:w,date:P.date,days:{}};
  for(const k of ['mon','tue','fri','sat','sun'])o.days[k]={text:P[k],changed:P[k]!==O[k]};
  try{o.moves=typeof mvMap==='function'?mvMap(w):null}catch(e){o.moves=null}
  try{o.noHockey=typeof noHockey==='function'?noHockey(w):null}catch(e){}
  o.runKm=P.runKm;return o},wk);
 console.log(JSON.stringify(r,null,1));await b.close()})();
