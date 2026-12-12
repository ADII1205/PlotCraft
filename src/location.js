export function validateCoords(lat,lon){if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error('Coordinates must be latitude −90…90 and longitude −180…180.');return {lat,lon};}
export function parseLocation(text){
 const raw=text.trim();
 const pair=/^([+-]?\d+(?:\.\d+)?)\s*[,\s]\s*([+-]?\d+(?:\.\d+)?)$/;
 let match=raw.match(pair);
 if(!match){
  let url;
  try { url=new URL(raw); } catch { /* Give the same guidance as a missing coordinate pair. */ }
  if(url && ['http:','https:'].includes(url.protocol)){
   // An explicit search destination takes precedence over the map viewport.
   for(const key of ['query','q']){
    match=url.searchParams.get(key)?.trim().match(pair);
    if(match) break;
   }
   if(!match) match=url.pathname.match(/\/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?=,|\/|$)/);
  }
 }
 if(!match) throw Error('Paste a coordinate pair or a full Maps URL containing coordinates. Short links are not resolved.');
 return validateCoords(Number(match[1]),Number(match[2]));
}
export function readGeoJSON(data){let g=data;if(!g||typeof g!=='object')throw Error('Invalid GeoJSON object.');if(g.type==='FeatureCollection'){if(!Array.isArray(g.features)||g.features.length!==1)throw Error('Import one feature at a time.');g=g.features[0];}if(g?.type==='Feature')g=g.geometry;if(!g||typeof g!=='object')throw Error('Invalid GeoJSON geometry.');if(g.type==='Point'){if(!Array.isArray(g.coordinates)||g.coordinates.length<2)throw Error('Invalid GeoJSON point.');const [lon,lat]=g.coordinates;return validateCoords(lat,lon);}if(g.type!=='Polygon')throw Error('Only Point and Polygon GeoJSON are supported.');const ring=Array.isArray(g.coordinates)?g.coordinates[0]:null;if(!Array.isArray(ring)||ring.length<4)throw Error('Invalid polygon.');const pts=ring.map(position=>{if(!Array.isArray(position)||position.length<2)throw Error('Invalid polygon position.');const [lon,lat]=position;return validateCoords(lat,lon);});if(pts[0].lat!==pts.at(-1).lat||pts[0].lon!==pts.at(-1).lon)throw Error('Polygon ring must be closed.');
 // Scan the ring without spreading large arrays into a single function call.
 const origin=pts[0];
 let minLat=origin.lat,maxLat=origin.lat,minLon=origin.lon,maxLon=origin.lon;
 let twiceArea=0;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1], b=pts[i];
  minLat=Math.min(minLat,b.lat); maxLat=Math.max(maxLat,b.lat);
  minLon=Math.min(minLon,b.lon); maxLon=Math.max(maxLon,b.lon);
  twiceArea+=(a.lon-origin.lon)*(b.lat-origin.lat)-(b.lon-origin.lon)*(a.lat-origin.lat);
 }
 if(maxLon===minLon||maxLat===minLat)throw Error('Polygon must enclose a nonzero bounding box.');if(maxLon-minLon>180)throw Error('Antimeridian-spanning polygons are not supported.');if(twiceArea===0)throw Error('Polygon must enclose a nonzero area.');
 const lat=(minLat+maxLat)/2,lon=(minLon+maxLon)/2;const widthM=(maxLon-minLon)*111320*Math.cos(lat*Math.PI/180),depthM=(maxLat-minLat)*111320;return {lat,lon,widthM,depthM};}
