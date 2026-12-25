const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');const root=path.join(__dirname,'..');
const j=n=>JSON.parse(fs.readFileSync(path.join(root,n),'utf8'));
const c=j('data/content.json'),v=j('data/venues.json'),ev=j('data/events.json'),phr=j('data/phrases.json'),themes=j('editions/winter-2026/themes.json'),profile=j('editions/winter-2026/profile.json');
const exists=n=>a.ok(fs.existsSync(path.join(root,n)),n+' is missing');
const url=n=>{a.ok(typeof n==='string');a.equal(new URL(n).protocol,'https:')};
a.equal(themes.length,10);a.equal(new Set(themes.map(x=>x.id)).size,10);
const allSteps=new Set(),refs=new Set(),allComics=new Set(),assets=new Set();
const comic=id=>{if(id){exists(profile.artPath+id+'.webp');allComics.add(id);}};
for(const [id,x] of Object.entries(c)){a.equal(id,x.id);a.ok(x.name&&x.ko&&x.description&&x.tip&&x.stamp);comic(x.comic);a.equal(x.dialogue.length,4,id);if(x.source)url(x.source);for(let f of x.venues||[])a.ok(v[f],f);for(let l of x.extraLinks||[])url(l.url);if(x.photo){exists(x.photo.path);url(x.photo.url)}}
for(let x of Object.values(v)){a.ok(x.name&&x.ko&&x.query&&x.description);url(x.source);}
for(let x of ev){url(x.source);a.ok(x.start<=x.end);a.ok(x.comic);comic(x.comic);}
for(let t of themes){a.ok(t.steps.some(x=>!x.optional));comic(t.introComic);exists(profile.artPath+t.postcard+'.webp');for(let e of t.events)a.ok(ev.some(x=>x.id===e));for(let s of t.steps){a.ok(!allSteps.has(s.id),s.id);allSteps.add(s.id);a.ok(c[s.ref],s.ref);refs.add(s.ref);}}
for(let id of ['woman','man','hug','knot','ribbon-red','ribbon-blue','weather-cold','weather-hot','weather-night','weather-rain','weather-snow','weather-sunny'])exists(profile.uiPath+id+'.webp');exists(profile.artPath+profile.finale+'.webp');
a.equal(new Set(phr.map(x=>x.id)).size,phr.length);for(let p of phr)a.ok(p.en&&p.ko);
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');const core=JSON.parse(sw.match(/const CORE=(\[[\s\S]*?\]);/)[1]);for(let f of core)exists(f);
console.log('PASS:',themes.length,'themes,',allSteps.size,'step mappings,',refs.size,'referenced resources,',Object.keys(v).length,'named venues,',ev.length,'events,',allComics.size,'different comics,',phr.length,'phrases,',core.length,'offline files');
