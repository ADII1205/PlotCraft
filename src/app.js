import {generate,convertLength} from './planner.js';
import {parseLocation,validateCoords,readGeoJSON} from './location.js';
import {renderSVG,renderDXF} from './drawing.js';
import {renderMassing} from './massing.js';
import {checklist,askDesignAI} from './assistant.js';
import {parseProjectFile,PRESETS,compare,analyze,estimate,snapshot,readSnapshot,roomCSV} from './studio.js';
const $=id=>document.getElementById(id),value=id=>$(id).value,num=id=>Number(value(id));
let unit=value('unit'),current=null,inputs=null,zoom=1,selected=-1,mode='villa',roof=true,assistantRun=0;
const status=message=>{$('locationStatus').textContent=message;};
function readInputs(){return {unit:value('unit'),width:num('width'),depth:num('depth'),front:num('front'),rear:num('rear'),side:num('side'),beds:num('beds'),baths:num('baths'),road:value('road'),study:$('study').checked,splitRatio:num('split')/100};}
function refresh(){try{zoom=1;selected=-1;inputs=readInputs();current=generate(inputs,num('variant'));const p=current,u=p.unit+'²';const fmt=n=>n.toLocaleString(undefined,{maximumFractionDigits:1});$('area').textContent=fmt(p.plotArea)+' '+u;$('envelope').textContent=fmt(p.buildableArea)+' '+u;$('coverage').textContent=fmt(p.coverage)+'%';$('planTitle').textContent=['A · Balanced','B · Wider left wing','C · Wider right wing','D · Smart fit','E · Manual split'][p.variant];paint(p);$('split').value=Math.round(p.splitRatio*100);$('splitValue').textContent=$('split').value+' / '+(100-num('split'));$('rooms').replaceChildren();for(const [index,room] of p.rooms.entries()){const tr=document.createElement('tr');const cell=document.createElement('td'),button=document.createElement('button');button.type='button';button.textContent=room.name;button.onclick=()=>inspect(index);cell.append(button);tr.append(cell);for(const text of [fmt(room.w)+' × '+fmt(room.h)+' '+p.unit,fmt(room.w*room.h)+' '+u]){const td=document.createElement('td');td.textContent=text;tr.append(td);}$('rooms').append(tr);}$('warnings').textContent=p.warnings.length?p.warnings.join(' '):'No heuristic size warnings. This is not a building-code compliance check.';for(const id of ['svgExport','jsonExport','csvExport','dxfExport','print'])$(id).disabled=false;renderStudio();assistantRun++;$('assistantOutput').textContent='Select Checklist, AI review or AI brief for this concept.';}catch(e){current=null;assistantRun++;$('assistantOutput').textContent='Generate a valid concept first.';$('drawing').textContent=e.message;$('warnings').textContent=e.message;$('rooms').replaceChildren();for(const id of ['area','envelope','coverage'])$(id).textContent='—';for(const id of ['svgExport','jsonExport','csvExport','dxfExport','print'])$(id).disabled=true;for(const id of ['comparison','allocation','allocationLegend','cost'])$(id).replaceChildren();$('roomDetail').textContent='No valid concept.';}}
$('planner').addEventListener('submit',e=>{e.preventDefault();refresh();});$('variant').addEventListener('change',refresh);
$('unit').addEventListener('change',()=>{const next=value('unit');for(const id of ['width','depth','front','rear','side'])$(id).value=Number(convertLength(num(id),unit,next).toFixed(5));unit=next;refresh();});
function coords(){if(value('lat').trim()===''&&value('lon').trim()==='')return null;if(!value('lat').trim()||!value('lon').trim())throw Error('Enter both coordinates.');return validateCoords(num('lat'),num('lon'));}
function setCoords(p){$('lat').value=p.lat.toFixed(7);$('lon').value=p.lon.toFixed(7);}
$('locate').addEventListener('click',()=>{if(!navigator.geolocation){status('GPS is not supported. Use manual coordinates.');return;}status('Requesting location permission…');navigator.geolocation.getCurrentPosition(p=>{setCoords({lat:p.coords.latitude,lon:p.coords.longitude});status('GPS acquired. Reported accuracy: ±'+Math.round(p.coords.accuracy)+' m. A GPS point is not a survey.');},e=>status('Location unavailable: '+e.message+'. Enter coordinates manually.'),{enableHighAccuracy:true,timeout:10000,maximumAge:0});});
$('parse').addEventListener('click',()=>{try{setCoords(parseLocation(value('paste')));status('Location imported. Confirm that the pin is on your intended plot.');}catch(e){status(e.message);}});
$('map').addEventListener('click',()=>{try{const p=coords(),q=p?p.lat+','+p.lon:value('address').trim();if(!q)throw Error('Enter an address or coordinates first.');window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q),'_blank','noopener,noreferrer');status('Map opened externally. Paste the pin coordinates here if needed.');}catch(e){status(e.message);}});
$('geo').addEventListener('change',async()=>{try{const file=$('geo').files[0];if(!file)return;if(file.size>2_000_000)throw Error('Choose a GeoJSON file under 2 MB.');const p=readGeoJSON(parseProjectFile(await file.text()));setCoords(p);if(p.widthM!==undefined&&p.widthM>0&&p.depthM>0){const factor=unit==='ft'?1/.3048:1;const w=p.widthM*factor,d=p.depthM*factor;status('Polygon imported. Approximate north-aligned bounding box: '+w.toFixed(2)+' × '+d.toFixed(2)+' '+unit+'. This is not the actual plot shape.');if(window.confirm('Use the approximate rectangular bounding box as plot dimensions? This may overestimate usable land.')){$('width').value=w.toFixed(3);$('depth').value=d.toFixed(3);refresh();}}else status('GeoJSON location imported.');}catch(e){status('Import failed: '+e.message);}finally{$('geo').value='';}});
function download(name,body,type){const url=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('svgExport').addEventListener('click',()=>{if(current)download('plotcraft-concept.svg',renderSVG(current,mode==='zones'?'zones':'ink'),'image/svg+xml');});
$('jsonExport').addEventListener('click',()=>{if(!current)return;try{download('plotcraft-project.json',JSON.stringify({...getSnapshot(),plan:current},null,2),'application/json');}catch(e){status(e.message);}});
let priorView=null;
window.addEventListener('beforeprint',()=>{
 if(!current || priorView) return;
 priorView={mode,zoom};
 if(mode==='villa') setMode('ink');
 setZoom(1);
});
window.addEventListener('afterprint',()=>{
 if(!priorView) return;
 const saved=priorView;
 priorView=null;
 if(saved.mode!==mode) setMode(saved.mode);
 setZoom(saved.zoom);
});
$('print').addEventListener('click',()=>window.print());


const fmt=n=>n.toLocaleString(undefined,{maximumFractionDigits:1});
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
const colors={living:'#a3cb8d',bed:'#a7b8d8',service:'#dfbc88',hall:'#c5cec6'};
const labels={living:'Living',bed:'Bedroom / study',service:'Services',hall:'Circulation'};
function element(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el}
function inspect(i){if(!current||!current.rooms[i])return;if(mode==='villa'){setMode('ink');}selected=i;for(const el of $('drawing').querySelectorAll('[data-room]'))el.classList.toggle('selected-room',Number(el.dataset.room)===i);for(const [index,row] of [...$('rooms').children].entries())row.classList.toggle('selected',index===i);const r=current.rooms[i];$('roomDetail').textContent=r.name+' · '+fmt(r.w)+' × '+fmt(r.h)+' '+current.unit+' · '+fmt(r.w*r.h)+' '+current.unit+'² gross area.'}
function renderStudio(){
 $('roomDetail').textContent='No room selected.';
 const cards=$('comparison');cards.replaceChildren();for(const v of compare(inputs)){const b=element('button',undefined,'concept-card');b.type='button';b.setAttribute('aria-pressed',String(v.variant===current.variant));const thumb=element('div');thumb.innerHTML=renderSVG(v.plan,'ink');thumb.setAttribute('aria-hidden','true');b.append(element('strong',String.fromCharCode(65+v.variant)+' · '+v.name),thumb,element('small',v.compact+' compact-room flags · smallest bedroom '+fmt(v.smallestBed)+' m²'),element('small',fmt(v.circulation)+'% circulation · '+fmt(v.plan.splitRatio*100)+'% left-wing share'));b.onclick=()=>{$('variant').value=String(v.variant);refresh()};cards.append(b)}
 const a=analyze(current),bar=$('allocation'),legend=$('allocationLegend');bar.replaceChildren();legend.replaceChildren();for(const k of Object.keys(a.areas)){const pct=a.areas[k]/current.buildableArea*100;const seg=element('span');seg.style.flexGrow=String(pct);seg.style.backgroundColor=colors[k];seg.title=labels[k]+': '+fmt(pct)+'%';bar.append(seg);legend.append(element('span',labels[k]+' '+fmt(pct)+'%'))}
 renderCost();
}
function renderCost(){const dest=$('cost');dest.replaceChildren();if(!current)return;try{if(!value('rate').trim()||!value('contingency').trim())throw Error('Enter a rate and contingency.');const c=estimate(current,num('rate'),num('contingency'));for(const [label,amount] of [['Base construction',c.base],['Contingency',c.extra],['Scenario total',c.total]]){const box=element('div');box.append(element('small',label),element('strong',money(amount)));dest.append(box)}}catch(e){dest.textContent=e.message}}
function getSnapshot(){if(!value('rate').trim()||!value('contingency').trim())throw Error('Enter a rate and contingency.');if(!current)throw Error('Generate a valid concept first.');return snapshot(inputs,current.variant,{address:value('address'),coordinates:coords()},{rate:num('rate'),contingency:num('contingency')})}
function restore(s){const data=readSnapshot(s);for(const [k,v] of Object.entries(data.inputs)){if(k==='study')$(k).checked=v;else if(k==='splitRatio')$('split').value=Math.round(v*100);else $(k).value=String(v)}unit=data.inputs.unit;$('preset').value='';$('variant').value=String(data.variant);$('address').value=data.location.address;$('lat').value=data.location.coordinates?.lat??'';$('lon').value=data.location.coordinates?.lon??'';$('rate').value=data.budget.rate;$('contingency').value=data.budget.contingency;refresh()}
const projectStatus=m=>{$('projectStatus').textContent=m};
$('preset').addEventListener('change',()=>{const p=PRESETS[value('preset')];if(!p)return;for(const [k,v] of Object.entries(p)){if(k==='study')$(k).checked=v;else $(k).value=String(v)}unit=p.unit;refresh()});
$('planner').addEventListener('change',e=>{if(!['unit','preset'].includes(e.target.id)){$('preset').value='';refresh()}});
for(const id of ['rate','contingency'])$(id).addEventListener('input',renderCost);
$('saveLocal').onclick=()=>{try{if(!confirm('Save this project, including optional site information, on this browser?'))return;localStorage.setItem('plotcraft.project.v2',JSON.stringify(getSnapshot()));projectStatus('Project saved on this device.')}catch(e){projectStatus(e.message)}};
$('loadLocal').onclick=()=>{try{const raw=localStorage.getItem('plotcraft.project.v2');if(!raw)throw Error('No saved project.');if(confirm('Replace current inputs with the saved project?')){restore(JSON.parse(raw));projectStatus('Saved project restored.')}}catch(e){projectStatus(e.message)}};
$('forgetLocal').onclick=()=>{try{localStorage.removeItem('plotcraft.project.v2');projectStatus('Saved project removed.')}catch(e){projectStatus(e.message)}};
$('projectImport').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>1000000)throw Error('Project JSON must be under 1 MB.');const raw=readSnapshot(parseProjectFile(await f.text()));if(confirm('Replace current project inputs?')){restore(raw);projectStatus('Project imported.')}}catch(err){projectStatus('Import failed: '+err.message)}finally{e.target.value=''}};
$('csvExport').onclick=()=>{if(current)download('plotcraft-room-schedule.csv',roomCSV(current),'text/csv;charset=utf-8')};
function setZoom(factor){const svg=$('drawing').querySelector('svg');if(!svg)return;zoom=Math.max(1,Math.min(3,factor));const full=svg.dataset.fullViewBox??svg.getAttribute('viewBox');svg.dataset.fullViewBox=full;const [x,y,w,h]=full.split(/\s+/).map(Number);svg.setAttribute('viewBox',[x+w*(1-1/zoom)/2,y+h*(1-1/zoom)/2,w/zoom,h/zoom].join(' '))}
$('zoomIn').onclick=()=>setZoom(zoom+.25);$('zoomOut').onclick=()=>setZoom(zoom-.25);$('zoomReset').onclick=()=>setZoom(1);
$('drawing').addEventListener('click',e=>{const r=e.target.closest('[data-room]');if(r)inspect(Number(r.dataset.room))});
$('split').addEventListener('input',()=>{$('variant').value='4';refresh()});
function paint(plan){
 const villa=mode==='villa';$('drawing').innerHTML=villa?renderMassing(plan,{roof,finish:value('finish')}):renderSVG(plan,mode);
 $('villaControls').hidden=!villa;$('viewportLabel').textContent=villa?'AXONOMETRIC · ILLUSTRATIVE':'MODEL SPACE · NORTH UP';
}
function setMode(next){mode=next;for(const [id,key] of [['modeInk','ink'],['modeZone','zones'],['modeVilla','villa']])$(id).setAttribute('aria-pressed',String(mode===key));if(current){paint(current);setZoom(zoom);if(selected>=0&&mode!=='villa')inspect(selected)}}
$('modeInk').onclick=()=>setMode('ink');$('modeZone').onclick=()=>setMode('zones');$('modeVilla').onclick=()=>setMode('villa');
$('dxfExport').onclick=()=>{if(current)download('plotcraft-schematic.dxf',renderDXF(current),'application/dxf')};
$('roofToggle').onclick=()=>{roof=!roof;$('roofToggle').textContent=roof?'Roof on':'Roof off';$('roofToggle').setAttribute('aria-pressed',String(roof));$('drawing').querySelector('[data-shell]')?.classList.toggle('shell-hidden',!roof)};
$('finish').onchange=()=>{if(current&&mode==='villa'){paint(current);setZoom(zoom)}};
$('villaExport').onclick=()=>{if(current){const image=renderMassing(current,{roof,finish:value('finish')});download('plotcraft-bungalow.svg',roof?image:image.replace(/<g class="shell shell-hidden"/,'<g opacity="0" class="shell shell-hidden"'),'image/svg+xml')}};
$('reviewChecklist').onclick=()=>{assistantRun++;if(current)$('assistantOutput').textContent='Rule-based checklist (not AI)\n\n'+checklist(current)};
async function runAI(task){if(!current)return;const ticket=++assistantRun,plan=current;const out=$('assistantOutput');out.textContent='Checking on-device model. A browser-managed download may be required.';try{const result=await askDesignAI(plan,task);if(ticket===assistantRun)out.textContent='AI-generated draft — verify with a professional.\n\n'+result}catch(err){if(ticket===assistantRun)out.textContent='AI unavailable: '+err.message+'\n\nUse Checklist for an offline rule-based review.'}}
$('aiReview').onclick=()=>runAI('review');$('aiBrief').onclick=()=>runAI('brief');
refresh();
