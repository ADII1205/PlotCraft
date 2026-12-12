import {test} from 'node:test';import assert from 'node:assert/strict';import {validateCoords,parseLocation,readGeoJSON} from '../src/location.js';
test('coordinate pair',()=>assert.deepEqual(parseLocation('18.15, 74.58'),{lat:18.15,lon:74.58}));test('map URL',()=>assert.deepEqual(parseLocation('https://www.google.com/maps/@18.15,74.58,16z'),{lat:18.15,lon:74.58}));test('query URL',()=>assert.deepEqual(parseLocation('https://maps.google.com/?q=18.15,74.58'),{lat:18.15,lon:74.58}));test('invalid coordinates',()=>assert.throws(()=>validateCoords(91,0)));test('short URL unsupported',()=>assert.throws(()=>parseLocation('https://maps.app.goo.gl/example')));test('GeoJSON point lon-lat order',()=>assert.deepEqual(readGeoJSON({type:'Point',coordinates:[74.58,18.15]}),{lat:18.15,lon:74.58}));test('GeoJSON bounding box',()=>{const p=readGeoJSON({type:'Polygon',coordinates:[[[74.58,18.15],[74.5801,18.15],[74.5801,18.1502],[74.58,18.15]]]});assert.ok(p.widthM>10&&p.widthM<11);assert.ok(p.depthM>22&&p.depthM<23);});

test('malformed or open GeoJSON produces useful validation errors',()=>{
 for(const value of [null,{type:'Feature',geometry:null},{type:'FeatureCollection',features:null},{type:'Point',coordinates:null},{type:'Polygon',coordinates:null}]) assert.throws(()=>readGeoJSON(value),/Invalid GeoJSON|Import one feature|Invalid polygon/);
 assert.throws(()=>readGeoJSON({type:'Polygon',coordinates:[[[0,0],[1,0],[1,1],[0,1]]]}),/ring must be closed/);
 assert.throws(()=>readGeoJSON({type:'Polygon',coordinates:[[[0,0],[0,1],[0,2],[0,0]]]}),/nonzero bounding box/);
});

test('rejects diagonal rings with area zero even if both bounding dimensions are positive',()=>{
 assert.throws(()=>readGeoJSON({type:'Polygon',coordinates:[[[0,0],[1,1],[2,2],[0,0]]]}),/nonzero area/);
});
test('large polygon rings work in either winding order',()=>{
 const edge=Array.from({length:150000},(_,i)=>[i/150000,0]);
 const ring=[...edge,[1,0],[1,1],[0,0]];
 const read=()=>readGeoJSON({type:'Polygon',coordinates:[ring]});
 const forward=read();
 ring.reverse();
 assert.deepEqual(read(),forward);
 assert.equal(forward.depthM,111320);
});

test('prefer a URL destination to its viewport and accept encoded spaces',()=>{
 const url='https://maps.google.com/maps/@10,20,15z?query=18.15%2C%2074.58';
 assert.deepEqual(parseLocation(url),{lat:18.15,lon:74.58});
 assert.deepEqual(parseLocation('+18.15\t+74.58'),{lat:18.15,lon:74.58});
});
test('reject partial viewport coordinates and stray text',()=>{
 for(const value of ['https://maps.google.com/@12,34oops','notes @12,34']) assert.throws(()=>parseLocation(value));
});
