const zone={living:'#e0e6d5',bed:'#dbe4ee',service:'#ecdcc8',hall:'#e5e4dd'};
const n=v=>Number(v.toFixed(4));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function renderSVG(plan,mode='ink'){
 const s=460/Math.max(plan.width,plan.depth),W=plan.width*s,H=plan.depth*s,ox=65,oy=56;
 const ink='#29383d',muted='#617278',paper='#fbfaf6';
 const line=(x,y,x2,y2,extra='')=>`<line x1="${n(x)}" y1="${n(y)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${muted}" stroke-width=".8" ${extra}/>`;
 const text=(x,y,t,extra='')=>`<text x="${n(x)}" y="${n(y)}" text-anchor="middle" fill="${ink}" font-size="10" pointer-events="none" ${extra}>${esc(t)}</text>`;
 let body=`<rect x="0" y="0" width="${n(W+130)}" height="${n(H+126)}" fill="${paper}"/><rect x="${ox}" y="${oy}" width="${n(W)}" height="${n(H)}" fill="#f3f2ec" stroke="${muted}" stroke-dasharray="4 3"/>`;
 for(const [i,r] of plan.rooms.entries()){
  const x=ox+r.x*s,y=oy+r.y*s,w=r.w*s,h=r.h*s;
  body+=`<rect data-room="${i}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${mode==='zones'?zone[r.type]:r.type==='hall'?'#e9ebe7':paper}" stroke="${ink}" stroke-width="1.4"><title>${esc(r.name)} · ${r.w.toFixed(1)} × ${r.h.toFixed(1)} ${plan.unit}</title></rect>`;
  const label=r.name==='Corridor / entry'?'HALL':r.name==='Kitchen / dining'?'KITCHEN / DINING':r.name.toUpperCase();
  const font=Math.min(11,w/(label.length*.65),h/3);
  if(font>=5){body+=text(x+w/2,y+h/2-2,label,`style="font-size:${n(font)}px;font-weight:600"`);if(h>28&&font>=7)body+=text(x+w/2,y+h/2+10,r.w.toFixed(1)+' × '+r.h.toFixed(1), 'style="font-size:8px;font-family:monospace"');}
  if(r.type==='hall'&&Math.min(w,h)>8)body+=line(x+w/2,y+3,x+w/2,y+h-3,'stroke-dasharray="2 3" pointer-events="none" opacity=".4"');
 }
 const b=plan.boundary;body+=`<rect x="${n(ox+b.x*s)}" y="${n(oy+b.y*s)}" width="${n(b.w*s)}" height="${n(b.h*s)}" fill="none" stroke="${ink}" stroke-width="2.5" pointer-events="none"/>`;
 const dimY=oy-23,dimX=ox-25;body+=line(ox,dimY,ox+W,dimY)+line(ox,dimY-5,ox,oy-3)+line(ox+W,dimY-5,ox+W,oy-3)+text(ox+W/2,dimY-6,plan.width.toFixed(2)+' '+plan.unit,'font-family="monospace"')+line(dimX,oy,dimX,oy+H)+line(dimX-5,oy,ox-3,oy)+line(dimX-5,oy+H,ox-3,oy+H)+text(dimX-7,oy+H/2,plan.depth.toFixed(2)+' '+plan.unit,`transform="rotate(-90 ${dimX-7} ${oy+H/2})" font-family="monospace"`);
 const road={N:[ox,oy-9,ox+W,oy-9],S:[ox,oy+H+9,ox+W,oy+H+9],E:[ox+W+9,oy,ox+W+9,oy+H],W:[ox-9,oy,ox-9,oy+H]}[plan.road];
 body+=line(...road,'style="stroke:#87918d;stroke-width:4"')+`<path d="M${W+103} 42v-20l-5 8m5-8 5 8" fill="none" stroke="${ink}" stroke-width="1.5"/>`+text(W+103,16,'N','font-weight="bold"');
 const target=plan.unit==='ft'?10:2,bar=Math.min(target,Math.max(plan.width,plan.depth)/4),barPx=bar*s,sy=oy+H+33;
 body+=line(ox,sy,ox+barPx,sy,'style="stroke:#29383d;stroke-width:3"')+line(ox,sy-4,ox,sy+4)+line(ox+barPx,sy-4,ox+barPx,sy+4)+text(ox+barPx/2,sy+14,n(bar)+' '+plan.unit,'font-family="monospace"')+text(ox+W/2,oy+H+60,'A–101  /  ROAD '+plan.road+'  /  SCHEMATIC','font-family="monospace"');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(W+130)} ${n(H+126)}" role="img" aria-label="Concept floor plan" font-family="Arial,sans-serif"><title>PlotCraft schematic</title>${body}</svg>`;
}
export function renderDXF(plan){
 const pairs=[],add=(...a)=>pairs.push(...a.map(String));
 const segment=(layer,x,y,x2,y2)=>add(0,'LINE',8,layer,10,n(x),20,n(plan.depth-y),30,0,11,n(x2),21,n(plan.depth-y2),31,0);
 const rect=(layer,r)=>{segment(layer,r.x,r.y,r.x+r.w,r.y);segment(layer,r.x+r.w,r.y,r.x+r.w,r.y+r.h);segment(layer,r.x+r.w,r.y+r.h,r.x,r.y+r.h);segment(layer,r.x,r.y+r.h,r.x,r.y)};
 // DXF uses metres for metric projects and feet for imperial projects.
 add(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,plan.unit==='ft'?2:6,0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,4);
 for(const [layer,color] of [['PLOT',8],['ENVELOPE',3],['ROOMS',7],['LABELS',5]])add(0,'LAYER',2,layer,70,0,62,color,6,'CONTINUOUS');
 add(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
 rect('PLOT',{x:0,y:0,w:plan.width,h:plan.depth});rect('ENVELOPE',plan.boundary);
 for(const r of plan.rooms){rect('ROOMS',r);add(0,'TEXT',8,'LABELS',10,n(r.x+r.w*.08),20,n(plan.depth-r.y-r.h*.5),30,0,40,n(Math.min(r.w/12,r.h/5)),1,r.name.replace(/[^\x20-\x7E]/g,''));}
 add(0,'ENDSEC',0,'EOF');return pairs.join('\n')+'\n';
}
