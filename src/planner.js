export const METRES_PER_FOOT = 0.3048;
const EPS=1e-8;
export function generate(input, variant=0){
  if(!Number.isInteger(variant)||variant<0||variant>4)throw Error('Invalid concept.');
  if(variant===4){if(!Number.isFinite(input.splitRatio)||input.splitRatio<.25||input.splitRatio>.75)throw Error('Manual split must be 25–75%.');return build(input,variant,input.splitRatio);}
  if(variant!==3)return build(input,variant,[.5,.58,.42][variant]);
  // Deterministic search: prioritize fewer compact rooms, then lower normalized
  // size shortfall, then a split closer to balanced. No building-code claims.
  const ratios=[.5,.58,.42,...Array.from({length:31},(_,i)=>(35+i)/100)];
  let best=null,bestScore=null;
  for(const ratio of ratios){
    const plan=build(input,variant,ratio),scale=input.unit==='ft'?METRES_PER_FOOT:1;
    let flags=0,shortfall=0;
    for(const room of plan.rooms){
      if(!room.min)continue;
      const area=room.w*room.h*scale**2,span=Math.min(room.w,room.h)*scale;
      if(area<room.min||span<1.4)flags++;
      shortfall+=Math.max(0,1-area/room.min)+Math.max(0,1-span/1.4);
    }
    const score=[flags,shortfall,Math.abs(ratio-.5)];
    if(!bestScore||score[0]<bestScore[0]||(score[0]===bestScore[0]&&(score[1]<bestScore[1]-1e-10||(Math.abs(score[1]-bestScore[1])<=1e-10&&score[2]<bestScore[2])))){best=plan;bestScore=score;}
  }
  return best;
}
function build(input, variant, ratio){
  const {width,depth,front,rear,side,beds,baths,study,road}=input;
  if(!['ft','m'].includes(input.unit)||!Number.isInteger(variant)||variant<0||variant>4||typeof study!=='boolean')throw Error('Invalid unit, concept or study option.');
  if(![width,depth,front,rear,side].every(Number.isFinite)||width<=0||depth<=0||width>100000||depth>100000||[front,rear,side].some(v=>v<0)) throw Error('Enter positive plot dimensions and non-negative setbacks.');
  if(!['N','E','S','W'].includes(road)||!Number.isInteger(beds)||beds<1||beds>4||!Number.isInteger(baths)||baths<1||baths>3) throw Error('Invalid room count or road direction.');
  const horizontal=road==='E'||road==='W';
  const W=horizontal?depth:width,D=horizontal?width:depth;
  const w=W-2*side,d=D-front-rear;
  if(w<=0||d<=0)throw Error('Setbacks leave no buildable area.');
  if(w*d<1e-10)throw Error('Buildable envelope is too small.');
  const scale=input.unit==='ft'?1/METRES_PER_FOOT:1;
  const hall=1.1*scale;
  if(w-hall<=0)throw Error('Not enough width for a conceptual corridor.');
  const leftW=(w-hall)*ratio,rightW=w-hall-leftW;
  const rooms=[],left=[],right=[];
  for(let i=0;i<beds;i++) (i%2===0?left:right).push({name:'Bedroom '+(i+1),type:'bed',weight:3.2,min:8});
  for(let i=0;i<baths;i++) (i%2===0?right:left).push({name:'Bathroom '+(i+1),type:'service',weight:1.4,min:2.8});
  if(study)left.push({name:'Study',type:'bed',weight:2,min:5});
  left.push({name:'Living',type:'living',weight:3.8,min:10});
  right.push({name:'Kitchen / dining',type:'living',weight:3.6,min:8});
  function strip(items,x,sw){let y=rear;const total=items.reduce((a,b)=>a+b.weight,0);for(const item of items){const h=d*item.weight/total;rooms.push({...item,x,y,w:sw,h});y+=h;}}
  strip(left,side,leftW);strip(right,side+leftW+hall,rightW);
  rooms.push({name:'Corridor / entry',type:'hall',x:side+leftW,y:rear,w:hall,h:d});
  function orient(r){const {x,y,w,h}=r; if(road==='N')return {...r,x:W-x-w,y:D-y-h};if(road==='E')return {...r,x:y,y:W-x-w,w:h,h:w};if(road==='W')return {...r,x:D-y-h,y:x,w:h,h:w};return r;}
  const warnings=[]; const toM=input.unit==='ft'?METRES_PER_FOOT:1;
  for(const r of rooms){if(r.min&&((r.w*r.h*toM*toM)<r.min||Math.min(r.w,r.h)*toM<1.4))warnings.push(r.name+': compact proportions; review suitability.');}
  if(d*toM<3)warnings.push('The envelope is very shallow.');
  const plotArea=width*depth,buildableArea=w*d;
  if(Math.abs(rooms.reduce((a,r)=>a+r.w*r.h,0)-buildableArea)>EPS*Math.max(1,buildableArea))throw Error('Area reconciliation failed.');
  return {width,depth,road,unit:input.unit,plotArea,buildableArea,coverage:buildableArea/plotArea*100,rooms:rooms.map(orient),boundary:orient({x:side,y:rear,w,h:d}),warnings,variant,splitRatio:ratio};
}
export function convertLength(v,from,to){return from===to?v:from==='ft'?v*METRES_PER_FOOT:v/METRES_PER_FOOT;}
