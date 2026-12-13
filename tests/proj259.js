// v259 (Fred, Dec 13): projection 1:42 vs his 1:35:28 sim (Roxzone counted twice), trend labels overlapping, stale missed tracker. Real Fred logs. node tests/proj259.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});let bad=0;const ok=(c,m)=>{console.log((c?'OK ':'FAIL ')+m);if(!c)bad++};const errs=[];
for(const W of [390,360]){const p=await b.newPage({viewport:{width:W,height:844}});p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-13T08:47:00-05:00')});const L=require('./fred259.json');
await p.addInitScript(l=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_fred_logs_v2',JSON.stringify(l))},L);
await p.goto('file:///home/claude/hyrox/index.html');await p.waitForTimeout(4500);
const R=await p.evaluate(()=>{const P=roughProj('fred');return{t:Math.round(P.total),tr:P.tr,full:P.full,G:P.rows.reduce((a,r)=>a+r.goal,0)+P.run.goal}});
ok(R.tr===0&&R.t>=95*60+28&&R.t<=96*60+30,W+': projection 1:35:50 from the 1:35:28 sim, lane scaling only, no transitions added: '+R.t);
ok(Math.abs(R.G-await p.evaluate(()=>GOAL_TOTAL))<2,W+': station goals with Roxzone plus run goal add up to 1:25');
ok(R.full===true,W+': latest sim flagged full');
await p.evaluate(()=>showView('bench'));await p.waitForTimeout(1500);const d=await p.locator('#dash').innerText();
ok(/1:35:50/.test(d)&&!/since last week/.test(d),W+': hero 1:35:50, no since last week pill against a half sim projection');
ok(!/−0:00/.test(d),W+': no minus sign on a zero gap');
const lb=await p.evaluate(()=>[...document.querySelectorAll('.pg-tr .pt-x')].map(t=>{const r=t.getBoundingClientRect();return[r.left,r.right]}));
ok(lb.length>=2&&lb.every((r,i)=>!i||r[0]>=lb[i-1][1]+2),W+': week labels never overlap '+JSON.stringify(lb.map(r=>r.map(Math.round))));
await p.evaluate(()=>showView('plan'));await p.waitForTimeout(800);const s=await p.locator('.pv-sum').innerText();
ok(/87/.test(s)&&/7 missed/.test(s),W+': season summary counts the missed upper session of this week: '+s.replace(/\n/g,' '));
const c=await p.evaluate(()=>{const e=document.querySelector('.pv-stk .sb-wk.cur');return[e.querySelectorAll('.sd').length,e.querySelectorAll('.sm').length,e.querySelectorAll('.su').length]});
ok(JSON.stringify(c)==='[4,1,1]',W+': week 11 column 4 done, 1 missed, Sunday to do '+JSON.stringify(c));
await p.screenshot({path:'/tmp/rc/proj259_'+W+'.png'});await p.close()}
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})();
