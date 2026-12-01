// v235: EMOM heart rate from the stream when the watch has no minute laps (Fred forgot to start the RoxZone EMOM, Nov 30). node tests/emhr2.js
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');const URL='file://'+path.resolve(__dirname,'../index.html');
let f=0;const ok=(c,m)=>{if(!c){f++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('hrx_active_athlete','fred');localStorage.setItem('hrx_migrated','1')});
await p.clock.install({time:new Date('2026-11-30T21:20:00')});await p.goto(URL);await p.clock.runFor(5000);
const r=await p.evaluate(()=>{
 const M=emomItem({date:'2026-11-30',week:10,session:'Mon: Lower + sled'}).emom.mins;const t1=1796090000,str=[1796087400+'|'+Array(500).fill(110).join(','), t1+'|'+Array(60).fill(95).concat([...Array(M*12)].map((_,i)=>120+(Math.floor(i/12)%4)*10)).join(',')].join(';'); // strength segment, then 5 min get ready at 95 + 16 min EMOM
 const x={id:'t1',date:'2026-11-30',week:10,session:'Mon: Lower + sled',notes:'Workout 1:00:33\nLaps: 21:00 (126)\nGarmin: 1+2 · Strength + EMOM · avg HR 110 · max HR 160 · 600 kcal · 64 min'};
 const line=emHRLine(x,str);x.notes+='\n'+line;const e=emomHR(x);
 const none=emHRLine(x,t1+'|'+Array(40).fill(120).join(','));
 return{M,line,mins:e&&e.mins,per:e&&e.per.map(m=>m.name+' '+m.avg),hidden:noteLines?null:null,none}});
console.log(JSON.stringify(r));
ok(/^EMOM HR: 120\/130\/140\/150\/120/.test(r.line)&&r.line.split('/').length===r.M,'per minute line from the last 16 min of the fitting segment: '+r.line.slice(0,40));
ok(r.mins===r.M&&r.per.length>=3,'emomHR reads it: 16 minutes, per move rows '+r.per);
ok(r.none==='','no line when no segment fits the EMOM length');
ok(await p.evaluate(()=>NOTE_HIDE.test('EMOM HR: 1/2')),'line hidden from notes');
ok(/EMOM HR:/.test(fs.readFileSync(path.resolve(__dirname,'../coach/PROMPT.md'),'utf8')),'coach prompt explains the line');
ok(!errs.length,'no page errors '+errs.join('|'));await b.close();console.log(f?f+' FAILED':'all ok');process.exit(f?1:0)})();
