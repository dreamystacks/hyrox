// v264 compact Today workout block in the report card language. node tests/compact264.js
const {chromium}=require('playwright'),path=require('path');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
const COACH={generated:'2026-12-27T02:43:10Z',week:13,athletes:{fred:{headline:'x',summary:'x',strengths:[],weaknesses:[],tips:[],unit:'lb',loads:{squat:165,crunch:65,dblunge:35,sledpush:280},tweaks:[{week:14,day:'Mon',text:'Bar on the upper back muscles.'}],plan:{'14':{mon:{text:'Back squat 3 x 5. DB walking lunges 15 kg per hand 2 x 24 m. Cable crunch 3x10. EMOM 12 min (3 rounds): 1) sled push 12 m 2) RowErg 200 m 3) farmers 48 m, 2 x 24 kg (race weight, grip) 4) rest',why:'Short night'}}}}}};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});
for(const W of [390,360]){const p=await b.newPage({viewport:{width:W,height:844}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1')});
 await p.clock.install({time:new Date('2026-12-28T13:00:00')});await p.goto(URL);await p.clock.runFor(5000);await p.evaluate(c=>{window.COACH=c;refreshViews()},COACH);await p.clock.runFor(300);
 const r=await p.evaluate(()=>{const c=document.querySelector('#today .td-session'),q=s=>[...c.querySelectorAll(s)],x=(s,k)=>[...new Set(q(s).map(e=>Math.round(e.getBoundingClientRect()[k])))].length;
  return{h:c.offsetHeight,t:c.innerText,cols:x('.sb-r .sb-c','left'),vr:x('.sb-r .sb-v','right'),tiles:q('.sb-emom .sb-t').map(e=>e.innerText.replace(/\s*\n\s*/g,' ')),row:x('.sb-emom .sb-t','top'),greet:!!document.querySelector('#today .tg-t'),rdy:!!document.querySelector('#today .rdy'),over:c.scrollWidth>c.clientWidth||q('.sb-t,.sb-r').some(e=>e.scrollWidth>e.clientWidth+1)}});
 ok(r.h<440,W+': Monday block under 440 px ('+r.h+')');
 ok(r.cols===1&&r.vr===1,W+': sets and loads line up in columns');
 ok(/Back squat \d+\/side\s*3 × 5\s*165 lb/.test(r.t)&&/DB walking lunges\s*2 × 24 m\s*2×35 lb/.test(r.t),W+': name, sets, load on one line');
 ok(r.tiles.join('|')==='Sled push 12 m 280 lb|RowErg 200 m|Farmers 48 m 2×53 lb|Rest 1 min'&&r.row===1,W+': EMOM tiles on one row in minute order with the sled load: '+r.tiles.join('|'));
 ok(!r.over,W+': no overflow');ok(r.greet&&r.rdy,W+': greeting and readiness above stay');
 const v=()=>p.locator('#today .ct-txt').isVisible();const a=await v();await p.click('#today [data-cobox]');const o=await v(),tx=await p.locator('#today .ct-txt').innerText();await p.click('#today [data-cobox]');
 ok(!a&&o&&/upper back/.test(tx)&&!(await v()),W+': coach tag opens and closes its text');
 ok(!errs.length,W+': no page errors '+errs.join('|'));await p.close()}
await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
