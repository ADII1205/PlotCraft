import {test} from 'node:test';import assert from 'node:assert/strict';import {generate,convertLength} from '../src/planner.js';import {parseProjectFile,PRESETS,compare,analyze,estimate,snapshot,readSnapshot,roomCSV} from '../src/studio.js';
for(const [name,input] of Object.entries(PRESETS))test(name+' preset: alternatives reconcile',()=>{const results=compare(input);assert.equal(results.length,4);for(const r of results){assert.ok(Math.abs(Object.values(r.areas).reduce((a,b)=>a+b,0)-r.plan.buildableArea)<1e-6);assert.ok(r.circulation>0&&r.circulation<100);assert.ok(r.smallestBed>0);assert.ok(r.openArea>=0)}});
test('estimate with explicit rate and contingency',()=>{const plan=generate(PRESETS.family);const x=estimate(plan,2000,10);assert.equal(x.base,plan.buildableArea*2000);assert.ok(Math.abs(x.total-x.base*1.1)<1e-6);assert.throws(()=>estimate(plan,-1,10));assert.throws(()=>estimate(plan,1,101))});
test('budget unit invariance',()=>{const ft=PRESETS.family,m={...ft,unit:'m'};for(const k of ['width','depth','front','rear','side'])m[k]=convertLength(ft[k],'ft','m');assert.ok(Math.abs(estimate(generate(ft),2000,12).total-estimate(generate(m),2000,12).total)<1e-6)});
test('snapshot round trip and v1 migration',()=>{const s=snapshot(PRESETS.family,1,{address:'Example site',coordinates:{lat:18,lon:74}},{rate:2200,contingency:15});assert.deepEqual(readSnapshot(JSON.parse(JSON.stringify(s))),s);assert.equal(readSnapshot({schemaVersion:1,inputs:PRESETS.family,plan:{variant:2}}).variant,2)});
test('reject malformed project data',()=>{assert.throws(()=>readSnapshot({schemaVersion:99}));assert.throws(()=>snapshot({...PRESETS.family,unit:'bad'},0));assert.throws(()=>snapshot(PRESETS.family,5));assert.throws(()=>snapshot(PRESETS.family,0,{coordinates:{lat:91,lon:0}}));assert.throws(()=>snapshot({...PRESETS.family,width:0},0))});
test('room CSV header and count',()=>{const p=generate(PRESETS.family);const lines=roomCSV(p).trim().split('\r\n');assert.equal(lines.length,p.rooms.length+1);assert.match(lines[0],/Gross area/);assert.match(lines[1],/Bedroom/)});
test('invalid geometry input and variant',()=>{assert.throws(()=>generate({...PRESETS.family,unit:'bad'}));assert.throws(()=>generate(PRESETS.family,5));assert.throws(()=>generate({...PRESETS.family,study:'yes'}))});

test('smart fit never increases compact flags relative to fixed alternatives',()=>{for(const preset of Object.values(PRESETS))for(const road of ['N','E','S','W'])for(let beds=1;beds<=4;beds++)for(let baths=1;baths<=3;baths++){const input={...preset,road,beds,baths};const choices=compare(input);const smart=choices[3];assert.ok(smart.compact<=Math.min(...choices.slice(0,3).map(r=>r.compact)));assert.deepEqual(generate(input,3),smart.plan);const b=smart.plan.boundary;for(const r of smart.plan.rooms){assert.ok(r.x>=b.x-1e-7&&r.y>=b.y-1e-7&&r.x+r.w<=b.x+b.w+1e-7&&r.y+r.h<=b.y+b.h+1e-7)}}});

test('malformed nested project fields cannot silently erase saved settings',()=>{
 const project=snapshot(PRESETS.family,1);
 for(const fields of [{location:'Pune'},{location:[]},{budget:1234},{budget:[]},{location:{address:42}}]){
  assert.throws(()=>readSnapshot({...project,...fields}),/Invalid project/);
 }
 assert.deepEqual(readSnapshot({schemaVersion:1,inputs:PRESETS.family}).budget,{rate:0,contingency:10});
});

test('project and geographic JSON accept an optional UTF-8 byte order mark',()=>{
 const project=snapshot(PRESETS.family,1);
 assert.deepEqual(readSnapshot(parseProjectFile('\uFEFF'+JSON.stringify(project))),project);
 assert.equal(parseProjectFile('{"type":"Point"}').type,'Point');
 assert.throws(()=>parseProjectFile('\uFEFF{'));
});
