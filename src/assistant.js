import {analyze} from './studio.js';
export function designFacts(plan){
 const a=analyze(plan);
 return {unit:plan.unit,plotArea:Math.round(plan.plotArea*100)/100,coverage:Math.round(plan.coverage*10)/10,circulationPercent:Math.round(a.circulation*10)/10,rooms:plan.rooms.map(r=>({name:r.name,width:Number(r.w.toFixed(2)),depth:Number(r.h.toFixed(2))})),warnings:plan.warnings};
}
export function checklist(plan){
 const a=analyze(plan);
 return ['Room review: '+a.compact+' compact-room flags. '+(a.compact?'Review the flagged spaces or compare Smart fit.':'No compact flags under the current heuristic.'),'Circulation occupies '+a.circulation.toFixed(1)+'% of the envelope. Verify accessibility and actual door positions with a designer.','Open plot area: '+a.openArea.toFixed(1)+' '+plan.unit+'². Verify legal setbacks and site conditions independently.','Discuss daylight, ventilation, structure and local approvals with a qualified architect.'].join('\n\n');
}
export async function askDesignAI(plan,task,api=globalThis.LanguageModel){
 if(!api||typeof api.availability!=='function')throw Error('On-device AI is not supported by this browser.');
 if(!['review','brief'].includes(task))throw Error('Unknown AI task.');
 const options={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
 const availability=await api.availability(options);
 if(availability==='unavailable')throw Error('The browser model is unavailable on this device.');
 const session=await api.create(options);
 try{
 const instruction=task==='review'?'Give three concise design questions to discuss with an architect.':'Write a short client brief describing the supplied concept.';
 return await session.prompt('You are a preliminary residential concept assistant. '+instruction+' Use only the following schematic facts. Never claim legal compliance, structural safety or construction readiness. Do not invent dimensions. Plain text, under 180 words. Facts: '+JSON.stringify(designFacts(plan)));
 }finally{session.destroy?.();}
}
