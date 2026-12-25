const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const d=JSON.parse(read('data/content.json')),t=JSON.parse(read('data/transit.json'));
const ids=new Set();
for(const p of d.places){assert(!ids.has(p.id));ids.add(p.id);assert(d.categories.some(c=>c.id===p.category));assert(p.lat>35&&p.lat<39&&p.lng>125&&p.lng<130);assert(p.name&&p.ko&&p.source);if(p.photo?.local)assert(fs.existsSync(path.join(root,'assets',p.photo.local)));}
for(const row of [...t.stations,...t.bus]){assert(!ids.has(row[0]),'unique transit ID '+row[0]);ids.add(row[0]);assert(row[3]>35&&row[3]<39&&row[4]>125&&row[4]<130);}
for(const g of d.guides)if(g.image){assert(fs.existsSync(path.join(root,'assets',g.image)));assert.equal(g.steps.length,4);assert.equal(g.dialogue.length,4);}
for(const f of d.foods)if(f.photo?.local)assert(fs.existsSync(path.join(root,'assets',f.photo.local)));
const sw=read('sw.js');for(const m of sw.matchAll(/'\.\/([^']+)'/g)){assert(fs.existsSync(path.join(root,m[1])),'missing cache file '+m[1]);}
const window={};vm.runInNewContext(read('js/map.js'),{window});const c={lat:37.572,lng:126.986},p=window.SeoulMapMath.project(c.lat,c.lng,14),v=window.SeoulMapMath.unproject(p.x,p.y,14);assert(Math.abs(c.lat-v.lat)<1e-8&&Math.abs(c.lng-v.lng)<1e-8);
console.log('PASS: '+d.places.length+' curated places, '+t.stations.length+' supplemental metro complexes, '+t.bus.length+' bus stops; unique IDs, coordinates, image and offline references, projection round trip.');
