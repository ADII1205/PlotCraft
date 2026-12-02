// Axonometric massing preview, derived from the current rectangular envelope.
// Exterior glazing, landscaping and roof details are illustrative, not building geometry.
const round=n=>Number(n.toFixed(3));
const colors={bed:'#d6c8ab',living:'#c5d4c3',service:'#cbd4dd',hall:'#e4e0d5'};
export function renderMassing(plan,{roof=true,finish='stone'}={}){
 const scale=210/Math.max(plan.width,plan.depth),z=plan.unit==='ft'?10:3.048;
 const P=(x,y,h=0)=>[round(330+(x-plan.width/2-y+plan.depth/2)*scale*.88),round(184+(x-plan.width/2+y-plan.depth/2)*scale*.44-h*scale)];
 const poly=(pts,fill,stroke='none',extra='')=>`<polygon points="${pts.map(p=>P(...p).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1" ${extra}/>`;
 const quad=(x,y,w,d,h=0)=>[[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]];
 const b=plan.boundary,{x,y,w,h:d}=b,wall=finish==='warm'?'#c6a68b':finish==='charcoal'?'#717b7b':'#d8d1be',side=finish==='charcoal'?'#434e52':'#a9a796',top=finish==='charcoal'?'#b2b8b3':'#f2eee3';
 let body=`<rect width="660" height="420" fill="#e8e9e3"/><path d="M0 346H660V420H0Z" fill="#dde1d8"/>`;
 body+=poly(quad(0,0,plan.width,plan.depth,-.4),'#a0ab96')+poly(quad(0,0,plan.width,plan.depth,0),'#c6cfb5','#8b9a83');
 // Schematic path and site boundary, no claim about driveway or access compliance.
 const road=plan.road,edge=road==='S'?quad(0,plan.depth,plan.width,plan.depth*.07):road==='N'?quad(0,-plan.depth*.07,plan.width,plan.depth*.07):road==='E'?quad(plan.width,0,plan.width*.07,plan.depth):quad(-plan.width*.07,0,plan.width*.07,plan.depth);
 body+=poly(edge,'#727c7b');
 body+=poly(quad(x+w*.045,y+d*.045,w,d,-.1),'#8e9a88');
 body+=poly(quad(x,y,w,d,.12),'#f2eee3','#8a8b80');
 for(const r of plan.rooms){body+=poly(quad(r.x,r.y,r.w,r.h,.15),colors[r.type],'#6b7974');}
 // The front and right faces are visible in this fixed projection.
 const south=(a,c,lo,hi)=>[[x+w*a,y+d,lo],[x+w*c,y+d,lo],[x+w*c,y+d,hi],[x+w*a,y+d,hi]];
 const east=(a,c,lo,hi)=>[[x+w,y+d*a,lo],[x+w,y+d*c,lo],[x+w,y+d*c,hi],[x+w,y+d*a,hi]];
 let shell=poly(south(0,1,0,z),wall,'#69736f')+poly(east(0,1,0,z),side,'#69736f');
 for(const [a,c] of [[.08,.34],[.63,.92]]){shell+=poly(south(a,c,z*.24,z*.76),'#334a53','#f0eee4');shell+=poly(south(a+.012,c-.012,z*.28,z*.72),'#78929a');}
 shell+=poly(south(.43,.57,0,z*.78),'#6d5641','#e9e0ca');
 for(const [a,c] of [[.12,.40],[.58,.86]])shell+=poly(east(a,c,z*.30,z*.76),'#435f69','#d8ddd5');
 const e=Math.min(w,d)*.025,roofZ=z*1.07;
 shell+=poly(quad(x-e,y-e,w+2*e,d+2*e,roofZ),top,'#78817c');
 shell+=poly(quad(x+w*.12,y+d*.12,w*.76,d*.76,roofZ+.02),'#d2d2c6','#a6a99d');
 const roofClass=roof?'shell':'shell shell-hidden';
 body+=`<g class="${roofClass}" data-shell="true">${shell}</g>`;
 const tree=(tx,ty)=>{const [cx,cy]=P(tx,ty);return `<ellipse cx="${cx+9}" cy="${cy+5}" rx="16" ry="6" fill="#63775d" opacity=".22"/><path d="M${cx} ${cy}v-19" stroke="#6e624d" stroke-width="3"/><circle cx="${cx}" cy="${cy-23}" r="15" fill="#6f8e69"/><circle cx="${cx-5}" cy="${cy-28}" r="10" fill="#8eaa79"/>`};
 // Decorative planting placed near the site corners, not a landscape design.
 for(const [a,c] of [[.06,.08],[.94,.08],[.06,.91]])body+=tree(plan.width*a,plan.depth*c);
 body+=`<text x="26" y="30" font-size="11" letter-spacing="2" fill="#53635b">AXONOMETRIC / CONCEPT 01</text><text x="26" y="392" font-size="10" fill="#53635b">ILLUSTRATIVE EXTERIOR · NOT A CONSTRUCTION MODEL</text>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 420" role="img" aria-label="Illustrative bungalow massing derived from the current plot" font-family="Arial,sans-serif">${body}</svg>`;
}
