import {generate,METRES_PER_FOOT} from './planner.js';
import {validateCoords} from './location.js';
export const VARIANTS=['Balanced','Wider left wing','Wider right wing','Smart fit'];
export const PRESETS={compact:{unit:'ft',width:30,depth:40,front:5,rear:3,side:2,beds:2,baths:1,road:'S',study:false},family:{unit:'ft',width:40,depth:60,front:8,rear:5,side:3,beds:3,baths:2,road:'S',study:false},spacious:{unit:'ft',width:60,depth:80,front:10,rear:8,side:5,beds:4,baths:3,road:'N',study:true}};
export function analyze(plan){
 const factor=plan.unit==='ft'?METRES_PER_FOOT**2:1;
 const areas={living:0,bed:0,service:0,hall:0};
 for(const r of plan.rooms)areas[r.type]+=r.w*r.h;
 const circulation=areas.hall/plan.buildableArea*100;
 const compact=plan.rooms.filter(r=>r.min&&(r.w*r.h*factor<r.min||Math.min(r.w,r.h)*Math.sqrt(factor)<1.4)).length;
 const bedrooms=plan.rooms.filter(r=>r.name.startsWith('Bedroom'));
 const smallestBed=Math.min(...bedrooms.map(r=>r.w*r.h*factor));
 const usable=plan.buildableArea-areas.hall;
 return {areas,circulation,compact,smallestBed,usable,openArea:plan.plotArea-plan.buildableArea};
}
export function compare(input){return VARIANTS.map((name,variant)=>{const plan=generate(input,variant);return {name,variant,plan,...analyze(plan)}})}
export function estimate(plan,rate,contingency){
 if(!Number.isFinite(rate)||rate<0||rate>1e9||!Number.isFinite(contingency)||contingency<0||contingency>100)throw Error('Enter a non-negative rate and contingency from 0 to 100%.');
 const sqft=plan.buildableArea*(plan.unit==='m'?1/METRES_PER_FOOT**2:1);
 const base=sqft*rate,extra=base*contingency/100;
 return {sqft,base,extra,total:base+extra};
}
export function snapshot(input,variant,location={},budget={}){
 if(!input||typeof input!=='object'||!['ft','m'].includes(input.unit)||typeof input.study!=='boolean'||!Number.isInteger(variant)||variant<0||variant>4)throw Error('Invalid project settings.');
 for(const [name,record] of Object.entries({location,budget})){
  if(!record || typeof record!=='object' || Array.isArray(record)) throw Error('Invalid project '+name+'.');
 }
 if(location.address!=null && typeof location.address!=='string') throw Error('Invalid project address.');
 const plan=generate(input,variant);
 const coordinates=location.coordinates==null?null:validateCoords(location.coordinates.lat,location.coordinates.lon);
 const address=typeof location.address==='string'?location.address.slice(0,250):'';
 const rate=budget.rate??0,contingency=budget.contingency??10;
 estimate(plan,rate,contingency);
 const keys=['unit','width','depth','front','rear','side','beds','baths','road','study'];
 if(input.splitRatio!==undefined){if(!Number.isFinite(input.splitRatio)||input.splitRatio<.25||input.splitRatio>.75)throw Error('Invalid split ratio.');keys.push('splitRatio');}
 return {schemaVersion:2,inputs:Object.fromEntries(keys.map(k=>[k,input[k]])),variant,location:{address,coordinates},budget:{rate,contingency}};
}
export function readSnapshot(raw){
 if(!raw||![1,2].includes(raw.schemaVersion)||!raw.inputs)throw Error('Unsupported project JSON.');
 return snapshot(raw.inputs,raw.variant??raw.plan?.variant??0,raw.location??{},raw.budget??{});
}
export function roomCSV(plan){
 const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';
 return [['Room','Width ('+plan.unit+')','Depth ('+plan.unit+')','Gross area ('+plan.unit+'²)'],...plan.rooms.map(r=>[r.name,r.w.toFixed(2),r.h.toFixed(2),(r.w*r.h).toFixed(2)])].map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
}

export function parseProjectFile(text) {
 return JSON.parse(text.replace(/^\uFEFF/,''));
}
