// v262: reps box for all sets, dock follows edited weight and reps, and tapping boxes never moves the list (touch, mocked visualViewport). node tests/repsall.js
const {chromium}=require('playwright'),path=require('path');let f=0;const ok=(c,m)=>{if(!c)f++;console.log((c?'ok  ':'FAIL')+' '+m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});
for(const w of [390,360]){const c=await b.newContext({viewport:{width:w,height:844},hasTouch:true,isMobile:true});const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{const l={};window.__vv={offsetTop:0,height:innerHeight,addEventListener:(t,f)=>{(l[t]=l[t]||[]).push(f)}};window.__vvFire=t=>(l[t]||[]).forEach(f=>f());Object.defineProperty(window,'visualViewport',{value:window.__vv,configurable:true});localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1')});
await p.clock.install({time:new Date('2026-12-26T14:16:00')});await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.clock.runFor(5000);
await p.evaluate(()=>startWorkout(12,4,'2026-12-26'));await p.clock.runFor(800);
const g=await p.evaluate(()=>{const i=document.querySelector('#workout [data-rall]'),it=i.closest('.wo-item'),a=it.querySelector('[data-wt]').getBoundingClientRect(),r=i.getBoundingClientRect();return{key:i.dataset.rall,val:i.value,same:Math.abs(a.top-r.top)<4,over:document.getElementById('workout').scrollWidth>innerWidth,missing:[...document.querySelectorAll('#workout .st-tbl')].filter(t=>t.querySelector('[data-srp]')&&!t.closest('.wo-item').querySelector('[data-rall]')).length}});
ok(g.val==='5'&&g.same&&!g.over,w+': reps box beside the weight '+JSON.stringify(g));ok(g.missing===0,'every rep based exercise has it');
const all=p.locator('#workout [data-rall]').first(),it=p.locator('#workout .wo-item:has([data-rall])').first(),rows=()=>it.evaluate(e=>[...e.querySelectorAll('[data-srp]')].map(i=>i.value).join()),dock=()=>p.evaluate(()=>document.querySelector('#woDock small').textContent);
await all.fill('6');ok(await rows()==='6,6,6','typing 6 fills every set live');await all.blur();
await it.locator('[data-wt]').fill('150');await it.locator('[data-wt]').blur();await p.clock.runFor(200);ok(/150 lb · 6 reps/.test(await dock()),'dock: '+await dock());
await p.screenshot({path:`/tmp/reps${w}.png`});
await it.locator('[data-srp]').nth(1).fill('4');await it.locator('[data-srp]').nth(1).blur();ok(await all.inputValue()===''&&await rows()==='6,4,6','sets differ: box shows a dash');
await p.evaluate(()=>renderWorkout());ok(await rows()==='6,4,6','kept after a render');
await all.fill('7');await all.blur();ok(await p.evaluate(k=>JSON.stringify(woState().sreps[k]),g.key)==='{"1":"7","2":"7","3":"7"}','saved for all sets');
await all.fill('');await all.blur();ok(await rows()==='5,5,5'&&await all.inputValue()==='5'&&await p.evaluate(k=>!woState().sreps[k],g.key),'emptied: back to the plan');
// taps: nothing moves when the box stays above the keyboard
await p.clock.runFor(1500);await p.evaluate(()=>{document.getElementById('workout').scrollTop=300});await p.clock.runFor(400);
const pick=()=>p.evaluate(()=>[...document.querySelectorAll('#workout .st-in')].map((e,i)=>({i,t:e.getBoundingClientRect().top,b:e.getBoundingClientRect().bottom})).filter(r=>r.t>170&&r.b<400));
const inV=await pick();ok(inV.length>=2,'boxes in view '+inV.length);
const st=()=>p.evaluate(()=>{const W=document.getElementById('workout');return{s:Math.round(W.scrollTop),top:W.style.top,y:Math.round(document.activeElement.getBoundingClientRect().top-(__vv.offsetTop||0)),i:[...W.querySelectorAll('.st-in')].indexOf(document.activeElement)}});
await p.locator('#workout .st-in').nth(inV[0].i).tap();
await p.evaluate(()=>{document.getElementById('workout').scrollTop+=140;__vv.height=460;__vv.offsetTop=60;__vvFire('resize')});await p.clock.runFor(900);
const a=await st();ok(a.i===inV[0].i&&a.s===300&&Math.abs(a.y-inV[0].t)<2,'first tap: iOS scroll undone, box where it was '+JSON.stringify(a));
const L=inV[inV.length-1];await p.locator('#workout .st-in').nth(L.i).tap();const tops=[];for(let i=0;i<12;i++){await p.clock.runFor(60);tops.push((await st()).top+'/'+(await st()).s)}
ok(new Set(tops).size===1&&(await st()).i===L.i,'next box with the keyboard up: nothing moves '+[...new Set(tops)]);
ok(await p.evaluate(()=>document.activeElement.style.opacity==='')&&await p.evaluate(()=>{const a=document.activeElement;return a.selectionEnd-a.selectionStart===a.value.length}),'box visible, text selected');
await p.evaluate(()=>{document.activeElement.blur();__vv.height=844;__vv.offsetTop=0;__vvFire('resize')});await p.clock.runFor(1200);
ok(await p.evaluate(()=>document.getElementById('workout').scrollTop)===300,'keyboard closed: same place');
ok(!errs.length,'no page errors '+errs.join('|'));await c.close()}
await b.close();console.log(f?'FAILED':'ALL OK');process.exit(f?1:0)})();
