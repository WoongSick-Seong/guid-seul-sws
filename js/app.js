'use strict';
(() => {
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const main=$('#main'), nav=$('#bottom-nav'), modal=$('#dialog'), modalBody=$('#dialog-content');
const requestedEdition=new URLSearchParams(location.search).get('edition')||'winter-2026';
const EDITION=/^[a-z0-9-]{1,64}$/.test(requestedEdition)?requestedEdition:'winter-2026', KEY='seoul-adventure:v2:'+EDITION;
let ART_PATH='assets/art/',UI_PATH='assets/ui/';
const STORE_VERSION=2, PROMPT='Act as our Korean–English interpreter. When one person speaks Korean, translate it into English. When a person speaks English, translate it into Korean. Give only the translation, without answering the conversation. Speak clearly and naturally.';
const esc=(v='')=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const e=esc, art=name=>'./'+ART_PATH+encodeURIComponent(name)+'.webp', ui=name=>'./'+UI_PATH+encodeURIComponent(name)+'.webp';
const icons={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 themes:'<path d="m12 2 10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6"/>',
 train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11h14M8 18l-3 3m11-3 3 3M8 15h1m6 0h1M12 3v8"/>',
 bus:'<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M7 18v3m10-3v3M7 15h1m8 0h1"/>',
 speech:'<path d="M21 11a9 9 0 0 1-9 9 10 10 0 0 1-4-.9L3 21l1.9-5A9 9 0 1 1 21 11z"/>',
 images:'<rect x="3" y="3" width="18" height="17" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="7.5" r="1.5"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 right:'<path d="m9 5 7 7-7 7"/>',
 back:'<path d="M19 12H5m0 0 6-6m-6 6 6 6"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 flag:'<path d="M5 22V3c4-2 7 2 11 0l2-1v12c-4 2-7-2-11 0l-2 1"/>',
 pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
 ext:'<path d="M13 5h6v6m0-6-9 9m0-9H5v14h14v-5"/>',
 map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>',
 volume:'<path d="M3 9v6h4l5 4V5L7 9zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 4v3"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
 book:'<path d="M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1zm0 0v15"/>',
 award:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
 settings:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',
 weather:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 spark:'<path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-1 .4-1 1.2-1 2.2m0 3h.01"/>',
 heart:'<path d="M12 21S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 13-9 13z"/>'
};
const icon=(name)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(icons[name]||icons.spark)+'</svg>';
let db, state, weather=null, weatherLoading=false, weatherError='', weatherLocation={lat:37.57,lon:126.98,name:'Seoul'}, storageError=false;
let view='home', filter='All', themeSearch='', phraseCat='All', phraseSearch='', memoriesTab='albums';
let toastTimer, celebrationTimer, recognizedText='', recognition=null, recognitionStatus='', recognitionLang='ko-KR', activeRecord=null, rendering=false, booted=false;
const scrollByView={}; let scrollTimer;
function fresh(){return {version:STORE_VERSION,edition:EDITION,progress:{},folds:{},settings:{units:'both',map:'choice',motion:true,weather:'seoul'},lastView:'home',scroll:{},weatherCache:null};}
function legalView(v){return ['home','themes','transit','korean','memories','settings'].includes(v)||(/^theme\/[a-z-]+$/.test(v)&&db?.themes.some(t=>'theme/'+t.id===v));}
function sanitize(raw){
 const d=fresh();if(!raw||typeof raw!=='object'||raw.edition!==EDITION||raw.version!==STORE_VERSION)return d;
 for(const t of db.themes){const p=raw.progress?.[t.id];if(!p||typeof p!=='object')continue;const done={};for(const s of t.steps){const a=p.done?.[s.id];if(typeof a==='string'&&Number.isFinite(Date.parse(a)))done[s.id]=a;}
 const complete=t.steps.filter(s=>!s.optional).every(s=>done[s.id]);d.progress[t.id]={done,finished:complete&&typeof p.finished==='string'&&Number.isFinite(Date.parse(p.finished))?p.finished:complete?new Date().toISOString():null};}
 const f=raw.folds;if(f&&typeof f==='object')for(const [k,v] of Object.entries(f).slice(0,2000)){if(typeof v==='boolean'&&/^[a-zA-Z0-9_-]{1,100}$/.test(k))d.folds[k]=v;}
 const s=raw.settings||{};d.settings.units=['both','c','f'].includes(s.units)?s.units:'both';d.settings.map=['choice','naver','google','apple'].includes(s.map)?s.map:'choice';d.settings.motion=s.motion!==false;d.settings.weather='seoul';
 if(legalView(raw.lastView))d.lastView=raw.lastView;
 for(const [k,v] of Object.entries(raw.scroll||{}))if(legalView(k)&&Number.isFinite(v)&&v>=0&&v<100000)d.scroll[k]=v;
 if(raw.weatherCache?.response?.current&&Number.isFinite(Date.parse(raw.weatherCache.at)))d.weatherCache=raw.weatherCache;
 return d;
}
function loadState(){try{const raw=localStorage.getItem(KEY);return sanitize(raw?JSON.parse(raw):null);}catch(err){storageError=true;return fresh();}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch(err){storageError=true;return false;}}
function rec(t){return state.progress[t.id]||(state.progress[t.id]={done:{},finished:null});}
function progress(t){const required=t.steps.filter(s=>!s.optional);const got=required.filter(s=>rec(t).done[s.id]).length;return {got,total:required.length,ratio:required.length?got/required.length:1,complete:got===required.length};}
const themeBy=id=>db.themes.find(t=>t.id===id);
const completed=()=>db.themes.filter(t=>progress(t).complete);
function dateInSeoul(date=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;}
function prettyDate(d){if(!d)return'';const dt=new Date(d.length===10?d+'T12:00:00+09:00':d);return Number.isNaN(+dt)?'':new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',month:'short',day:'numeric',year:'numeric'}).format(dt);}
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),2600);}
function safeHref(uri){try{let u=new URL(uri);if(u.protocol==='https:'||u.protocol==='http:')return e(u.href);}catch{}return '#';}
function ext(uri,label,cl='secondary'){return uri?'<a class="'+cl+'" href="'+safeHref(uri)+'" target="_blank" rel="noopener noreferrer">'+e(label)+' '+icon('ext')+'</a>':'';}
const btn=(label,act,attrs='',cls='secondary',sym='')=>'<button type="button" class="'+cls+'" data-action="'+e(act)+'" '+attrs+'>'+(sym?icon(sym):'')+e(label)+'</button>';
function routeTo(v,{top=false}={}){if(!legalView(v))v='home';if(v===view){if(top)window.scrollTo(0,0);return;}state.scroll[view]=window.scrollY;persist();location.hash='#'+v;}
function syncRoute(initial=false){
 let v=location.hash.slice(1)||'home';try{v=decodeURIComponent(v);}catch{v='home';}
 if(!legalView(v))v='home';if(!initial){state.scroll[view]=window.scrollY;}view=v;state.lastView=v;persist();render({restore:true});}
function renderNav(){let active=view.startsWith('theme/')?'themes':view==='settings'?'home':view;nav.innerHTML=[['home','Home','home'],['themes','Themes','themes'],['transit','Transit','train'],['korean','Korean','speech'],['memories','Memories','images']].map(([v,label,sym])=>'<a href="#'+v+'" class="'+(active===v?'active':'')+'" '+(active===v?'aria-current="page"':'')+'>'+icon(sym)+'<span>'+label+'</span></a>').join('');}
function render({preserve=false,restore=false}={}){
 if(!db)return; const y=window.scrollY;
 rendering=true;
 renderNav();
 let result='';
 try{if(view==='home')result=home();else if(view==='themes')result=themes();else if(view.startsWith('theme/'))result=themeDetail(themeBy(view.split('/')[1]));else if(view==='transit')result=transit();else if(view==='korean')result=korean();else if(view==='memories')result=memories();else if(view==='settings')result=settings();}catch(err){console.error(err);result='<section class="card"><h1>Something went wrong</h1><p>Reload the guide or return home. Your saved progress is kept on this device.</p><a class="primary" href="#home">Home</a></section>';}
 main.innerHTML=(!navigator.onLine?'<div class="offline-note">Offline · saved guide available. Live weather, maps and external services need a connection.</div>':'')+(storageError?'<div class="offline-note">Browser storage is unavailable. Export your progress before leaving.</div>':'')+result;
 document.body.classList.toggle('reduce-motion',!state.settings.motion);
 rendering=false;
 if(preserve)requestAnimationFrame(()=>window.scrollTo({top:y,behavior:'instant'}));else if(restore)requestAnimationFrame(()=>window.scrollTo({top:state.scroll[view]||0,behavior:'instant'}));else window.scrollTo({top:0,behavior:'instant'});
}
function comic(id,dialogue=[],label='Travel comic'){
 if(!id)return '';
 const src=art(id);
 return '<div class="comic" aria-label="'+e(label)+'">'+Array.from({length:4},(_,i)=>'<figure><div class="comic-panel" role="img" aria-label="'+e(label+', illustrated panel '+(i+1))+'" style="background-image:url(\''+src+'\')"></div><figcaption>'+e(dialogue[i]||'')+'</figcaption></figure>').join('')+'</div>';
}
function cover(id,label){return '<div class="theme-cover-panel" role="img" aria-label="'+e(label)+'" style="background-image:url(\''+art(id)+'\')"></div>';}
function bar(p,{large=false,id='',updated=false}={}){
 const cl='progress'+(large?' large':'')+(p.complete?' complete':'')+(updated?' updated moving':'');
 return '<div class="'+cl+'" '+(id?'id="'+e(id)+'"':'')+' style="--p:'+p.ratio.toFixed(5)+'" aria-label="'+p.got+' of '+p.total+' quests completed" role="progressbar" aria-valuemin="0" aria-valuemax="'+p.total+'" aria-valuenow="'+p.got+'"><div class="progress-count">'+p.got+' / '+p.total+' quests</div><span class="ribbon red"></span><span class="ribbon blue"></span><img class="walker woman" src="'+ui('woman')+'" alt=""><img class="walker man" src="'+ui('man')+'" alt="">'+(p.complete?'<img class="hug" src="'+ui('hug')+'" alt="The couple embraces"><img class="knot" src="'+ui('knot')+'" alt="Red and blue hanbok ribbons tied together">':'')+'</div>';
}
function title(t,sub=''){return '<div class="page-heading"><h1>'+e(t)+'</h1>'+(sub?'<p>'+e(sub)+'</p>':'')+'</div>';}
function routeLine(t){return '<div class="route">'+icon('map')+'<span>'+e(t.route)+'</span></div>';}
function tags(t){return '<div class="tags">'+t.tags.map(x=>'<span class="tag">'+e(x)+'</span>').join('')+'</div>';}
function eventStatus(evt){const now=dateInSeoul();return now<evt.start?'Upcoming':now>evt.end?'Ended':'Scheduled now';}
function eventCard(evt,showComic=false){
 const stat=eventStatus(evt);
 return '<div class="event-card"><h3>'+e(evt.name)+'</h3><span class="event-date">'+e(prettyDate(evt.start))+' – '+e(prettyDate(evt.end))+'</span><br><span class="status '+(stat==='Ended'?'ended':'')+'">'+stat+'</span><p>'+e(evt.description)+'</p>'+(showComic&&evt.comic?comic(evt.comic,evt.dialogue||["Let's see what's on.","Look at the lights.","We'll take our time.","A special winter memory."],evt.name):'')+'<div class="actions">'+ext(evt.source,'Official event info')+btn('Directions','map','data-type="event" data-id="'+e(evt.id)+'"','secondary','pin')+'</div></div>';
}
function recommended(){
 const active=db.themes.filter(t=>!progress(t).complete);
 const w=weather?.response?.current; if(!w)return active.find(t=>t.id==='historic')||active[0]||db.themes[0];
 const cold=w.apparent_temperature<=-8,wet=w.weather_code>=51&&w.weather_code<=99;
 if(wet||cold)return active.find(t=>t.id==='coex')||active.find(t=>t.id==='jamsil')||active[0]||db.themes[0];if(w.is_day===0)return active.find(t=>t.id==='historic')||active.find(t=>t.id==='hongdae')||active[0]||db.themes[0];return active.find(t=>t.id==='seongsu')||active[0]||db.themes[0];
}
function home(){
 const n=completed().length,t=recommended();const started=db.themes.filter(t=>progress(t).got>0&&!progress(t).complete);let hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',hourCycle:'h23'}).format(new Date())); const greet=hour<12?'Good morning, Seoul':hour<18?'Good afternoon, Seoul':'Good evening, Seoul';
 const events=db.events.filter(x=>eventStatus(x)!=='Ended').sort((a,b)=>a.start.localeCompare(b.start)).slice(0,4);
 return title(greet,'Explore together, at your own pace.')+'<div class="home-grid"><section>'+weatherCard()+'</section><section><article class="card"><h2>Our travel journal</h2><p>'+n+' of '+db.themes.length+' adventures completed</p>'+bar({got:n,total:db.themes.length,ratio:n/db.themes.length,complete:n===db.themes.length})+'<div class="actions">'+btn('Open memories','go','data-view="memories"','secondary','images')+'</div></article>'+(started.length?'<article class="card"><h2>Continue exploring</h2>'+started.map(t=>'<a class="map-choice" href="#theme/'+e(t.id)+'"><strong>'+e(t.title)+'</strong> · '+progress(t).got+'/'+progress(t).total+' '+icon('right')+'</a>').join('<br>')+'</article>':'')+'</section></div><h2 class="section-heading">Recommended for you</h2><article class="card">'+cover(t.introComic,t.title)+'<h2 style="margin-top:10px">'+e(t.title)+'</h2><p>'+e(t.mood)+'</p>'+routeLine(t)+'<div class="actions"><a class="primary wide" href="#theme/'+e(t.id)+'">'+icon('flag')+(progress(t).got?'Continue adventure':'Begin adventure')+'</a></div></article><div class="actions"><a class="secondary wide" href="#themes">Browse all 10 themes '+icon('right')+'</a></div>'+(events.length?'<section class="card events"><h2>Winter & New Year events</h2><p class="small">Optional ideas, not required quests. Confirm official notices before setting off.</p>'+events.map(evt=>eventCard(evt)).join('')+'<div class="actions">'+ext('https://www.winterfestival.co.kr/en/','All festival programs')+'</div></section>':'')+'<section class="card"><h2>Little essentials</h2><div class="actions"><a href="#transit" class="secondary">'+icon('train')+'Getting around</a><a href="#korean" class="secondary">'+icon('speech')+'Speak Korean</a></div><p class="small">Illustrated winter edition · Dec 25, 2026 to Jan 11, 2027. Stories are suggestions, not a schedule.</p></section>';
}
function themes(){
 const filters=['All','Heritage','Outdoors','Indoors','Food','Shopping','Art','Festival','Night'];
 const q=themeSearch.toLowerCase().trim();
 const ts=db.themes.filter(t=>(filter==='All'||t.tags.includes(filter))&&(!q||[t.title,t.route,t.mood,...t.steps.map(s=>db.content[s.ref].name+' '+db.content[s.ref].ko)].join(' ').toLowerCase().includes(q)));
 return title('Choose your adventure','Every theme is open. Pick up, pause or switch whenever you like.')+'<label class="search">'+icon('search')+'<input id="theme-search" placeholder="Find a theme or place" aria-label="Find a theme or place" value="'+e(themeSearch)+'"></label><div class="chips">'+filters.map(f=>btn(f,'theme-filter','data-filter="'+e(f)+'"','chip '+(filter===f?'active':''))).join('')+'</div><div id="theme-results" class="theme-list">'+themeCards(ts)+'</div>';
}
function themeCards(ts){return ts.length?ts.map(t=>{
 let p=progress(t),open=state.folds['theme-'+t.id]??(t===db.themes[0]);return '<details class="theme-card" data-fold="theme-'+e(t.id)+'" '+(open?'open':'')+'><summary><div class="sum-text"><h2>'+e(t.title)+'</h2><p class="small">'+e(t.duration)+'</p>'+bar(p)+'</div><span class="summary-arrow">'+icon('chevron')+'</span></summary><div class="theme-body">'+cover(t.introComic,t.title)+routeLine(t)+'<p>'+e(t.mood)+'</p>'+tags(t)+'<div class="actions"><a class="primary wide" href="#theme/'+t.id+'">'+icon(p.complete?'award':'flag')+(p.complete?'Revisit adventure':p.got?'Continue adventure':'Begin adventure')+'</a></div></div></details>';
 }).join(''):'<div class="card">No matching themes. Try another word or filter.</div>';}
function themeDetail(t){
 if(!t)return title('Adventure not found')+'<a class="primary" href="#themes">All themes</a>';
 const p=progress(t),record=rec(t);
 return '<section class="theme-detail"><div class="page-heading"><a class="back-link" href="#themes">'+icon('back')+' All adventures</a><h1>'+e(t.title)+'</h1></div><section class="card theme-progress-sticky">'+bar(p,{large:true,id:'theme-progress'})+'</section><section class="card detail-info">'+routeLine(t)+'<p>'+e(t.description)+'</p><div class="tags"><span class="tag">'+e(t.duration)+'</span>'+t.tags.map(x=>'<span class="tag">'+e(x)+'</span>').join('')+'</div><div class="tip"><strong>Start anywhere</strong>'+e(t.arrival)+'<br>Use the routes in your preferred map app. You can visit the steps out of order or on different days.</div></section><section class="card hero-intro"><h2>Your story begins</h2>'+comic(t.introComic,t.introDialogue,t.title)+'<p class="comic-note">Illustrated scenes, not exact real-world photos or navigation diagrams.</p></section><section class="card"><h2>Your route & quests</h2><div class="route-list">'+t.steps.map((s,i)=>{let c=db.content[s.ref],done=record.done[s.id];return '<button type="button" data-action="jump-step" data-step="'+e(s.id)+'"><span class="disc '+(done?'done':'')+'">'+(done?'✓':s.optional?'✧':t.steps.slice(0,i+1).filter(x=>!x.optional).length)+'</span><span class="name">'+e(c.name)+(s.optional?' <span class="optional">BONUS</span>':'')+'</span>'+icon('right')+'</button>';}).join('')+'</div><p class="small">Each quest is independent. Bonus quests and seasonal events do not block completion.</p></section><div class="quest-list">'+t.steps.map((s,i)=>quest(t,s,i)).join('')+'</div>'+(t.events.length?'<section class="card events"><h2>Seasonal extras</h2><p class="small">Date-limited experiences. You can return anytime; no required check-in.</p>'+t.events.map(id=>db.events.find(x=>x.id===id)).filter(Boolean).map(evt=>eventCard(evt,true)).join('')+'</section>':'')+reward(t)+'</section>';
}
function stampSvg(c,{date='',locked=false}={}){
 const palette={place:'#a7423d',transit:'#355978',etiquette:'#61704f',food:'#b27832',shopping:'#876147',experience:'#625087'};
 const color=palette[c.kind]||'#526854';const s=c.stamp?.shape||'landmark';
 const paths={landmark:'<path d="M24 53h72L60 36zM29 57h62v24H29zM42 57v24m18-24v24m18-24v24M21 85h78"/>',train:'<rect x="35" y="38" width="50" height="44" rx="8"/><path d="M35 61h50M45 81l-9 9m39-9 9 9M46 71h5m18 0h5M60 38v23"/>',bowl:'<path d="M23 60h74Q92 89 60 89T23 60zm7-6h60M45 49q-8-7 0-14m15 14q-8-7 0-14m15 14q-8-7 0-14"/>',bag:'<path d="M32 51h56l5 36H27zm13 0V43q0-15 15-15t15 15v8"/>',heart:'<path d="M60 88S28 67 28 49q0-15 15-15 10 0 17 11 7-11 17-11 15 0 15 15 0 18-32 39z"/>',ribbon:'<path d="M60 61Q22 25 22 56t38 5q38-36 38-5t-38 5L37 91m23-30 23 30"/><rect x="55" y="53" width="10" height="14" rx="3"/>'};
 Object.assign(paths,{
 gate:'<path d="M18 49h84L60 30zM25 53h70v34H25zM42 87V65q0-12 8-12t8 12v22m5 0V65q0-12 8-12t8 12v22M15 91h90"/>',
 palace:'<path d="M15 54h90L60 32zM25 58h70v27H25zM38 58v27m15-27v27m14-27v27m15-27v27M15 88h90M20 94h80"/>',
 stream:'<path d="M18 61q42-42 84 0M22 61h76M30 61v15m60-15v15M16 79q12-9 23 0t23 0 23 0 20 0M16 88q12-9 23 0t23 0 23 0 20 0"/>',
 hanok:'<path d="M18 55q16-3 42-22 26 19 42 22l-6 4H24zm12 7h60v25H30zM41 62v25m19-25v25m19-25v25"/>',
 art:'<rect x="27" y="36" width="66" height="50" rx="3"/><path d="m30 78 19-22 14 14 12-11 15 17M73 47h.1"/><circle cx="73" cy="47" r="4"/>',
 craft:'<path d="M35 42h50v42H35zM35 55h50M60 42v42M49 36q-12-18 11 6 23-24 11-6M34 84h52"/>',
 beauty:'<path d="M27 55h24v32H27zM32 43h14v12M67 50h18v37H67zM67 50l18-17v17M26 89h61"/>',
 mountain:'<path d="m16 85 29-41 15 20 13-17 31 38zM37 55l8 8 7-8M67 55l8 9 8-6"/>',
 tower:'<path d="M60 30v14M54 44h12l5 12H49zm4 12-5 32m9-32 5 32M33 89h54M43 67h34"/>',
 ddp:'<path d="M17 78Q14 41 58 35q29-4 46 19 13 22-4 31H22zM22 74q37-24 78-11M31 51q27 17 53-8M28 85q20-12 64-8"/>',
 fashion:'<path d="M40 38l20 10 20-10 22 19-13 15-9-7v25H40V65l-9 7-13-15zM60 48v42"/>',
 street:'<path d="M22 43h28v45H22zm48 0h28v45H70zM28 51h16m-16 9h16m32-9h16m-16 9h16M52 88l8-35 8 35"/>',
 trees:'<path d="M26 75l18-39 18 39zm32 0 20-43 20 43zM44 75v16m34-16v16M23 91h78"/>',
 coffee:'<path d="M29 56h56v17Q85 88 57 88T29 73zM85 58q20-1 16 14-3 8-16 7M24 91h68M45 49q-9-11 0-17m19 17q-9-11 0-17"/>',
 music:'<path d="M48 81V40l43-8v39M48 48l43-8"/><ellipse cx="38" cy="81" rx="10" ry="7"/><ellipse cx="81" cy="71" rx="10" ry="7"/>',
 market:'<path d="M24 49l12-15h48l12 15zM26 50v37h68V50M26 66h68M52 66v21m16-21v21M38 34v15m22-15v15m22-15v15"/>',
 bridge:'<path d="M15 70h90M20 69q20-34 40 0 20-34 40 0M22 73v13m76-13v13M18 88q12-7 23 0t23 0 23 0 15 0"/>',
 globe:'<circle cx="60" cy="62" r="28"/><ellipse cx="60" cy="62" rx="12" ry="28"/><path d="M32 62h56M37 49h46m-46 26h46"/>',
 books:'<path d="M26 35h16v52H26zm18 8h16v44H44zm19-5h15v49H63zm18 9 14-4 12 42-14 4zM19 91h89"/>',
 temple:'<path d="M19 52h82L60 34zM28 56h64v30H28zM42 56v30m18-30v30m18-30v30M14 91h92M53 34l7-8 7 8"/>',
 lake:'<path d="M18 79q13-8 26 0t26 0 26 0M18 91q13-8 26 0t26 0 26 0M63 31l-8 45h16zM35 62l-10 13h20z"/>',
 skyscraper:'<path d="M60 25l-12 63h24zM55 43h10M54 50h12M52 60h16M50 70h20M45 91h30M24 70h17v21H24zm55 7h17v14H79z"/>'
 });
 const label=c.name.length>24?c.name.slice(0,22)+'…':c.name;
 const ko=c.ko.length>12?c.ko.slice(0,11)+'…':c.ko;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="'+e(c.name+' travel stamp')+'"><rect x="4" y="4" width="112" height="112" rx="13" stroke="'+color+'" stroke-width="2.7" fill="none"/><rect x="10" y="10" width="100" height="100" rx="10" stroke="'+color+'" stroke-width="1" fill="none"/><g stroke="'+color+'" stroke-width="2.7" fill="none" stroke-linejoin="round" stroke-linecap="round">'+paths[s]+'</g><text x="60" y="22" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" font-weight="700" fill="'+color+'">'+e(ko)+'</text><text x="60" y="101" font-family="Arial,sans-serif" font-size="6.4" text-anchor="middle" font-weight="700" fill="'+color+'">'+e(label)+'</text><text x="60" y="109" font-family="Arial,sans-serif" font-size="6" text-anchor="middle" fill="'+color+'">'+e(date?date.slice(0,10):'SEOUL')+'</text></svg>';
}
function quest(t,s,i){
 const c=db.content[s.ref],done=rec(t).done[s.id],fold='step-'+s.id,open=state.folds[fold]??(i===0||(!done&&!t.steps.slice(0,i).some(x=>!x.optional&&!rec(t).done[x.id])));
 const previous=t.steps.slice(0,i).reverse().map(x=>db.content[x.ref]).find(x=>x.query&&x.kind==='place');
 return '<details class="quest '+(done?'done':'')+'" data-fold="'+e(fold)+'" id="quest-'+e(s.id)+'" '+(open?'open':'')+'><summary><div class="sum-text"><span class="kind">'+(done?'✓ QUEST CLEARED · ':'')+(s.optional?'BONUS · ':'')+e(c.kind)+'</span><h3>'+e(c.name)+'</h3><span class="ko">'+e(c.ko)+'</span></div><span class="summary-arrow">'+icon('chevron')+'</span></summary><div class="quest-content">'+contentBlock(c,{prev:previous,showVenue:true})+'<div class="quest-action"><button type="button" class="quest-button '+(done?'complete':'')+'" data-action="quest" data-theme="'+e(t.id)+'" data-step="'+e(s.id)+'" aria-pressed="'+Boolean(done)+'">'+icon(done?'check':'flag')+(done?'Quest cleared · Undo':'Complete quest')+'</button><div class="stamp-slot '+(done?'':'locked')+'" data-stamp="'+e(s.id)+'">'+stampSvg(c,{date:done?dateInSeoul(new Date(done)):''})+'<span class="small">'+(done?e(prettyDate(done)):'Stamp locked')+'</span></div></div></div></details>';
}
function contentBlock(c,{prev=null,showVenue=true}={}){
 const kind=c.kind;
 return comic(c.comic,c.dialogue,c.name)+'<p>'+e(c.description)+'</p><div class="tip"><strong>Helpful to know</strong>'+e(c.tip)+'</div>'+(c.signs?'<div class="signs">'+c.signs.map(x=>'<span class="sign">'+e(x)+'</span>').join('')+'</div>':'')+(c.photo?'<details class="accordion"><summary><span class="sum-text">Actual place photo</span><span class="summary-arrow">'+icon('chevron')+'</span></summary><div class="accordion-content"><img src="./'+e(c.photo.path)+'" alt="'+e(c.name)+' actual site photo" loading="lazy"><a class="small" target="_blank" rel="noopener noreferrer" href="'+safeHref(c.photo.url)+'">'+e(c.photo.credit)+'</a></div></details>':'')+'<div class="actions">'+(c.query?btn('NAVER / Google Maps','map','data-type="content" data-id="'+e(c.id)+'" '+(prev?.id?'data-prev="'+e(prev.id)+'"':''),'secondary','pin'):'')+(c.source?ext(c.source,c.kind==='experience'?'Rental information':'More information'):'')+(c.extraLinks||[]).map(l=>ext(l.url,l.label)).join('')+'</div>'+(c.venues&&showVenue?'<div style="margin-top:14px"><h3>Food & café choices</h3>'+c.venues.map(id=>venueCard(db.venues[id])).join('')+'<p class="small">Photos, ratings, reviews, hours and menus open in the map apps. Nothing here makes a reservation.</p></div>':'')+(['food','shopping','experience'].includes(kind)?'<div class="actions"><a class="secondary" href="#korean">'+icon('speech')+'Korean phrases</a>'+ext('https://chatgpt.com/','Live interpreter')+'</div>':'');
}
function venueCard(v){if(!v)return'';return '<article class="venue"><h3>'+e(v.name)+'</h3><p class="small">'+e(v.ko)+'</p><p>'+e(v.description)+'</p><div class="actions">'+btn('Directions','map','data-type="venue" data-id="'+e(v.id)+'"','secondary','pin')+ext(googleSearch(v),'Photos & reviews (EN)')+ext(v.source,'Menu / guide')+'</div></article>';}
function reward(t){
 const p=progress(t),record=rec(t);
 if(!p.complete)return '<section class="card reward locked">'+icon('lock')+'<h2>Your souvenir is waiting</h2><p>Complete '+(p.total-p.got)+' more required quest'+(p.total-p.got===1?'':'s')+' to unlock your final cartoon and download the mapped comics.</p><button type="button" disabled class="reward-button wide">'+icon('lock')+'Download Adventure Album</button></section>';
 return '<section class="card reward" id="reward-'+e(t.id)+'"><h2>Adventure Complete!</h2>'+bar(p,{large:true})+'<p>You made another Seoul memory. '+e(prettyDate(record.finished))+'</p><div class="stamp-grid">'+t.steps.filter(s=>record.done[s.id]).map(s=>stampTile(db.content[s.ref],record.done[s.id])).join('')+'</div><figure class="postcard"><img src="'+art(t.postcard)+'" alt="Fictional souvenir portrait of the couple at the end of '+e(t.title)+'"><figcaption>Our '+e(t.title)+'</figcaption></figure><div class="actions">'+btn('Download Adventure Album','album','data-theme="'+e(t.id)+'"','reward-button wide','download')+'<a class="secondary" href="'+art(t.postcard)+'" download="'+e(t.id)+'-souvenir.webp">'+icon('images')+'Save postcard</a><a class="secondary" href="#memories">'+icon('images')+'View memories</a></div><p class="small">The album includes the story, all mapped guide comics, the souvenir and earned stamps. Unvisited bonus items remain marked as reference.</p></section>';
}
function stampTile(c,when){return '<div class="stamp-tile">'+stampSvg(c,{date:dateInSeoul(new Date(when))})+'<span>'+e(c.name)+'</span><time>'+e(prettyDate(when))+'</time></div>';}
function transit(){
 const ids=['subway','tmoney','bus','walk','winter'];
 return title('Getting around Seoul','Use the map apps for actual routes, departures and station exits.')+'<section class="card"><h2>Where are you going?</h2><div class="search">'+icon('search')+'<input id="destination" placeholder="Enter a destination in English or Korean" aria-label="Destination"></div><div class="actions">'+btn('Find directions','destination','','primary','pin')+ext('https://map.naver.com/','NAVER Map')+ext('https://www.google.com/maps/','Google Maps')+'</div><p class="small">We never calculate live transit routes or arrival times. Confirm the direction and station exit in your chosen map.</p></section><div class="stack">'+ids.map((id,i)=>{let c=db.content[id];return '<details class="accordion" data-fold="transit-'+id+'" '+((state.folds['transit-'+id]??i===0)?'open':'')+'><summary>'+icon(id==='bus'?'bus':id==='walk'?'pin':id==='winter'?'heart':'train')+'<div class="sum-text"><h3>'+e(c.name)+'</h3><span class="small">'+e(c.ko)+'</span></div><span class="summary-arrow">'+icon('chevron')+'</span></summary><div class="accordion-content">'+contentBlock(c)+'</div></details>';}).join('')+'</div><section class="card" style="margin-top:14px"><h2>Help & safety</h2><p>Tourist assistance: 1330 (Korea Travel Hotline). Police: 112. Fire/ambulance: 119.</p><div class="actions">'+ext('https://english.visitkorea.or.kr/','VISITKOREA')+ext('https://english.seoul.go.kr/','Seoul City')+'</div></section>';
}
function korean(){
 const cats=['All',...new Set(db.phrases.map(p=>p.category))],supported=Boolean(window.SpeechRecognition||window.webkitSpeechRecognition);
 return title('Speak Korean','Translate simple travel phrases here, or use an online translator for full conversations.')+'<section class="card interpreter"><div class="contact"><div><h2>Live interpreter</h2><p class="small">Korean ↔ English conversations with ChatGPT.</p></div><img src="'+art('bonus-postcard')+'" alt="Illustrated couple having a conversation"></div><div class="actions">'+ext('https://chatgpt.com/','Open ChatGPT')+btn('Copy instructions','copy-prompt','','secondary','copy')+ext('https://chatgpt.com/download/','Get the app')+'</div><p class="small">Open ChatGPT, paste the instructions, then tap its voice icon and allow microphone access if available.</p></section><div class="recognition"><h3>Quick Korean ↔ English translation</h3><p class="small">Choose the language being spoken, then use the microphone or type. Saved travel phrases translate here without an external translation API. Other sentences can be opened in Google Translate or sent to ChatGPT.</p><label class="recognition-lang" for="recognition-lang">Spoken language <select id="recognition-lang"><option value="ko-KR" '+(recognitionLang==='ko-KR'?'selected':'')+'>Korean → English</option><option value="en-US" '+(recognitionLang==='en-US'?'selected':'')+'>English → Korean</option></select></label><textarea id="recognized" aria-label="Text to translate" placeholder="Speak or type a sentence…">'+e(recognizedText)+'</textarea><div id="recognition-status" class="small">'+e(recognitionStatus||(supported?'Tap the microphone to begin. Speech recognition may use a device or browser service.':'Speech recognition is unavailable here. Type or use your keyboard microphone.'))+'</div><div class="actions"><button class="primary" type="button" data-action="recognize" '+(!supported?'disabled':'')+'>'+icon('mic')+'Start listening</button>'+btn('Stop','stop-recognition','','secondary')+btn('Copy text','copy-recognized','','secondary','copy')+'</div><div id="translation-result" class="translation-result" aria-live="polite">'+translationMarkup()+'</div></div><label class="search">'+icon('search')+'<input id="phrase-search" placeholder="Find a phrase" aria-label="Search phrases" value="'+e(phraseSearch)+'"></label><div class="chips">'+cats.map(c=>btn(c,'phrase-cat','data-cat="'+e(c)+'"','chip '+(phraseCat===c?'active':''))).join('')+'</div><div id="phrase-results">'+phraseCards()+'</div>';
}
function normPhrase(t,ko=false){let x=String(t||'').normalize('NFKC').toLowerCase().replace(/[.,?!;:…"'’‘“”·\-]/g,'').trim().replace(/\s+/g,' ');return ko?x.replace(/\s/g,''):x;}
function quickTranslation(){
 const raw=recognizedText.trim(),isKo=/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(raw),source=isKo?'ko':'en',target=isKo?'en':'ko';
 if(!raw)return {raw,source,target,phrase:null};
 const match=db.phrases.find(p=>([p[source],...(p[isKo?'aliasesKo':'aliasesEn']||[])]).some(x=>normPhrase(x,isKo)===normPhrase(raw,isKo)));
 return {raw,source,target,phrase:match||null,text:match?match[target]:''};
}
function translationMarkup(){
 const x=quickTranslation();
 if(!x.raw)return '<p class="small">Your translation will appear here when a saved phrase matches.</p>';
 const online='https://translate.google.com/?sl='+x.source+'&tl='+x.target+'&text='+encodeURIComponent(x.raw)+'&op=translate';
 return (x.phrase?'<div class="translated-label">Saved phrase · '+(x.target==='ko'?'Korean':'English')+'</div><p class="translated-text" lang="'+x.target+'">'+e(x.text)+'</p>'+(x.target==='ko'&&x.phrase.roman?'<p class="small">'+e(x.phrase.roman)+'</p>':'')+'<div class="actions">'+btn('Listen to translation','speak-translation','','secondary','volume')+btn('Copy translation','copy-translation','','secondary','copy')+'</div>':'<p class="small"><strong>No exact saved phrase match.</strong> Use the online translator for this sentence.</p>')+'<div class="actions">'+ext(online,'Translate with Google')+btn('Copy for ChatGPT','copy-translator-prompt','','secondary','copy')+'</div><p class="small">Online translation sends the displayed text to the provider only when you open it. This guide does not translate arbitrary sentences locally.</p>';
}
function updateTranslation(){const el=$('#translation-result');if(el)el.innerHTML=translationMarkup();}
function phraseCards(){
 const q=phraseSearch.trim().toLowerCase();const ps=db.phrases.filter(p=>(phraseCat==='All'||p.category===phraseCat)&&(!q||[p.en,p.ko,p.roman,p.category].join(' ').toLowerCase().includes(q)));
 return ps.length?ps.map(p=>'<article class="phrase"><div class="phrase-top"><div><div class="small">'+e(p.category)+'</div><div class="ko" lang="ko">'+e(p.ko)+'</div><div class="en">'+e(p.en)+'</div><div class="roman">'+e(p.roman||'')+'</div></div><div class="phrase-thumb" aria-hidden="true" style="background-image:url(\''+art(p.category==='Transit'?'common-1':'common-4')+'\')"></div></div><div class="actions">'+btn('Listen','speak','data-id="'+e(p.id)+'"','secondary','volume')+btn('Copy','copy-phrase','data-id="'+e(p.id)+'"','secondary','copy')+btn('Show','show-phrase','data-id="'+e(p.id)+'"','secondary','book')+'</div></article>').join(''):'<article class="card">No matching phrases.</article>';
}
function memories(){
 const n=completed().length, all={got:n,total:db.themes.length,ratio:n/db.themes.length,complete:n===db.themes.length};
 let body='<section class="card"><h2>Our Seoul Memories</h2>'+bar(all,{large:true})+'<p class="center">'+n+' of '+db.themes.length+' adventures completed</p></section><div class="segment">'+btn('Albums','mem-tab','data-tab="albums"',''+(memoriesTab==='albums'?'active':''))+btn('Stamps','mem-tab','data-tab="stamps"',''+(memoriesTab==='stamps'?'active':''))+'</div>';
 if(memoriesTab==='albums'){
   body+='<div class="album-list">'+db.themes.map(t=>{let p=progress(t);return '<article class="album-card '+(p.complete?'':'locked')+'">'+(p.complete?'<figure class="postcard"><img loading="lazy" src="'+art(t.postcard)+'" alt="'+e(t.title)+' souvenir"><figcaption>'+e(t.title)+'</figcaption></figure><p class="small">Completed '+e(prettyDate(rec(t).finished))+'</p><div class="actions">'+btn('Download album','album','data-theme="'+e(t.id)+'"','reward-button','download')+'<a href="#theme/'+e(t.id)+'" class="secondary">Revisit</a></div>':cover(t.introComic,t.title)+'<h3>'+e(t.title)+'</h3>'+bar(p)+'<p class="small">'+(p.got?'In progress':'Not started')+' · Final reward locked</p><div class="actions"><a class="secondary" href="#theme/'+e(t.id)+'">'+icon('flag')+(p.got?'Continue adventure':'Begin adventure')+'</a></div>')+'</article>';}).join('')+'</div>';
   if(all.complete)body+='<section class="card reward"><h2>All adventures complete!</h2><figure class="postcard"><img src="'+art(db.profile.finale)+'" alt="Final Seoul celebration cartoon"><figcaption>Our Winter in Seoul</figcaption></figure><a class="reward-button wide" href="'+art(db.profile.finale)+'" download="our-seoul-finale.webp">'+icon('download')+'Save final souvenir</a></section>';
 } else {
   const groups=db.themes.map(t=>({t,s:t.steps.filter(s=>rec(t).done[s.id])})).filter(x=>x.s.length);
   body+='<section class="card"><h2>Travel stamps</h2><p>Every quest has its own stamp. The same place can be earned again in another theme.</p>'+(groups.length?btn('Download stamp collection','passport','','reward-button wide','download'):'<p class="small">Your first stamp will appear when you complete a quest.</p>')+'</section>'+groups.map(({t,s})=>'<section class="card"><h3>'+e(t.title)+'</h3><div class="stamp-grid">'+s.map(st=>stampTile(db.content[st.ref],rec(t).done[st.id])).join('')+'</div></section>').join('');
 }
 return title('Travel memories','Take your Seoul story home.')+body;
}
function settings(){
 let s=state.settings;
 return title('Your travel journal','Settings are saved on this device.')+'<section class="card"><h2>Preferences</h2><div class="setting-row"><div><label for="units">Temperature</label><div class="small">Display Celsius and/or Fahrenheit.</div></div><select id="units" data-setting="units"><option value="both" '+(s.units==='both'?'selected':'')+'>Both °C / °F</option><option value="c" '+(s.units==='c'?'selected':'')+'>Celsius</option><option value="f" '+(s.units==='f'?'selected':'')+'>Fahrenheit</option></select></div><div class="setting-row"><div><label for="map-pref">Map preference</label><div class="small">Preferred option appears first; all choices remain available.</div></div><select id="map-pref" data-setting="map"><option value="choice" '+(s.map==='choice'?'selected':'')+'>Ask each time</option><option value="naver" '+(s.map==='naver'?'selected':'')+'>NAVER</option><option value="google" '+(s.map==='google'?'selected':'')+'>Google</option><option value="apple" '+(s.map==='apple'?'selected':'')+'>Apple Maps</option></select></div><div class="setting-row"><div><label for="motion">Decorative motion</label><p class="small">Ribbons, weather particles and celebrations.</p></div><input id="motion" type="checkbox" data-setting="motion" '+(s.motion?'checked':'')+'></div></section><section class="card"><h2>Keep your memories</h2><p>Progress is stored without an expiration date in this browser. Clearing site data, private mode or device storage policies can remove it. No account or server sync.</p><div class="actions">'+btn('Back up progress','backup','','primary','download')+btn('Restore backup','restore','','secondary','book')+'</div><input type="file" id="restore-file" accept=".json,application/json" hidden><div class="actions">'+btn('Reset this edition','reset','','secondary')+'</div></section><section class="card"><h2>Offline guide</h2><p>The service worker saves guide files and illustrations on your first successful online visit. Maps, live weather and ChatGPT require internet access.</p><p id="offline-status" class="small">'+(navigator.serviceWorker?.controller?'Offline cache available on this device.':'Offline mode is preparing or not supported here.')+'</p><div class="actions">'+btn('Check / prepare offline','offline','','secondary','download')+'</div></section><section class="card"><h2>About this edition</h2><p>Winter in Seoul · December 25, 2026–January 11, 2027. Illustrations are fictional travel scenes. Signs, event visuals and locations are not exact photos or navigation instructions. Live details belong to official sources and map services.</p><p class="small">No analytics, accounts or API keys. A location request is optional and user-initiated; approximate coordinates are sent to Open-Meteo only for weather. External providers apply their own terms. We never store microphone recordings.</p><div class="actions">'+ext('https://open-meteo.com/','Open-Meteo')+ext('https://english.visitseoul.net/','Visit Seoul')+'<a class="secondary" href="./SOURCES.md" target="_blank">Source notes '+icon('ext')+'</a></div></section>';
}
// Weather: no API key; fallback is explicitly stale or unavailable, never invented.
function weatherType(w){if(!w)return 'neutral';const c=w.weather_code;if([71,73,75,77,85,86].includes(c))return 'snow';if((c>=51&&c<=67)||(c>=80&&c<=82)||c>=95)return 'rain';if(w.is_day===0)return 'night';if(w.apparent_temperature<=-7)return 'cold';if(w.apparent_temperature>=27)return 'hot';if(c===0||c===1)return 'sunny';return 'cloudy';}
function weatherLabel(code){if(code===0)return'Clear';if(code<=2)return'Partly cloudy';if(code===3)return'Overcast';if(code===45||code===48)return'Fog';if(code>=71&&code<=77||code===85||code===86)return'Snow';if(code>=95)return'Thunderstorm';if(code>=51&&code<=67||code>=80&&code<=82)return'Rain';return'Cloudy';}
function temp(n,units=state.settings.units){if(!Number.isFinite(n))return'—';let c=Math.round(n),f=Math.round(n*9/5+32);return units==='c'?c+'°C':units==='f'?f+'°F':c+'°C / '+f+'°F';}
function weatherCard(){
 let w=weather?.response?.current,d=weather?.response?.daily,sty=weatherType(w);let loc=weather?.name||weatherLocation.name;
 if(!w)return '<article class="weather-card"><div class="weather-heading"><h2>'+e(loc)+'</h2>'+icon('weather')+'</div><p class="temperature">—</p><p>'+e(weatherLoading?'Checking live weather…':weatherError||'Live weather is not available yet.')+'</p><div class="outfit"><img src="'+ui('weather-cold')+'" alt="The couple in warm winter coats"><div><h3>Keep comfortable</h3><p class="small">Dress in layers. Check current weather before leaving.</p></div></div>'+weatherButtons()+'</article>';
 const outfits={snow:['Snowy day','Warm coat, scarf, gloves and shoes with good grip.','snow'],cold:['Bundle up!','Warm layers, scarf and gloves. Take indoor breaks.','cold'],rain:['Keep dry','Water-resistant coat, umbrella and shoes with grip.','rain'],sunny:['Enjoy the sunshine','Warm layers and comfortable walking shoes.','sunny'],night:['Seoul after dark','Warm coat, scarf and a short, comfortable route.','night'],hot:['Stay cool','Light clothing, shade and water.','hot'],cloudy:['Dress in layers','A warm outer layer and comfortable shoes.','cold']};
 const [advice,wear,img]=outfits[sty]||outfits.cloudy;
 const stale=weather.stale||Date.now()-Date.parse(weather.at)>60*60*1000;
 return '<article class="weather-card '+sty+'"><div class="weather-heading"><div><h2>'+e(loc)+'</h2><p class="small">'+e(prettyDate(dateInSeoul()))+' · '+e(weatherLabel(w.weather_code))+'</p></div>'+icon('weather')+'</div><div class="temperature">'+e(temp(w.temperature_2m))+'</div><p>Feels like '+e(temp(w.apparent_temperature))+'</p><div class="weather-metrics"><div class="metric"><small>High</small><strong>'+e(temp(d?.temperature_2m_max?.[0]))+'</strong></div><div class="metric"><small>Low</small><strong>'+e(temp(d?.temperature_2m_min?.[0]))+'</strong></div><div class="metric"><small>Precip.</small><strong>'+(Number.isFinite(d?.precipitation_probability_max?.[0])?e(d.precipitation_probability_max[0])+'%':'—')+'</strong></div></div><div class="outfit"><img src="'+ui('weather-'+img)+'" alt="Illustrated couple showing suggested clothing"><div><h3>'+e(advice)+'</h3><p class="small">'+e(wear)+'</p><p class="small">Wind '+(Number.isFinite(w.wind_speed_10m)?Math.round(w.wind_speed_10m)+' km/h':'—')+'</p></div></div>'+weatherButtons()+'<div class="weather-foot">'+(stale?'Saved forecast — not current. ':'')+'Updated '+e(new Date(weather.at).toLocaleString('en-US',{timeZone:'Asia/Seoul',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))+' KST · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></div></article>';
}
function weatherButtons(){return '<div class="weather-actions">'+btn('Refresh','weather-refresh','','secondary','weather')+btn('Use my location','geo','','secondary','pin')+(weatherLocation.name!=='Seoul'?btn('Use Seoul','weather-seoul','','secondary'):'')+'</div>';}
async function fetchWeather(){
 if(weatherLoading)return;weatherLoading=true;weatherError='';if(view==='home')render({preserve:true});
 const params=new URLSearchParams({latitude:String(weatherLocation.lat),longitude:String(weatherLocation.lon),current:'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m',daily:'temperature_2m_max,temperature_2m_min,precipitation_probability_max',timezone:'auto',forecast_days:'2'});const ac=new AbortController();const timeout=setTimeout(()=>ac.abort(),10000);
 try{const r=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal:ac.signal,cache:'no-store'});if(!r.ok)throw Error('Weather unavailable');const response=await r.json();if(!Number.isFinite(response?.current?.temperature_2m))throw Error('Invalid weather');weather={response,name:weatherLocation.name,at:new Date().toISOString(),stale:false};state.weatherCache=weather;persist();}
 catch(err){weatherError='Live weather could not be updated. You can still explore the guide.';if(weather)weather.stale=true;}finally{clearTimeout(timeout);weatherLoading=false;setWeatherAppearance();if(view==='home')render({preserve:true});}
}
function setWeatherAppearance(){
 const sty=weatherType(weather?.response?.current);document.body.className='weather-'+sty+(state.settings.motion?'':' reduce-motion');
 const amb=$('#ambient');amb.innerHTML='';if(!state.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(['snow','rain','night'].includes(sty)){
 const n=sty==='rain'?18:sty==='snow'?22:18;
 for(let i=0;i<n;i++){let x=document.createElement('i');x.className='ambient-particle';x.style.left=(Math.random()*100)+'%';x.style.animationDuration=(sty==='rain'?1.6+Math.random():7+Math.random()*8)+'s';x.style.animationDelay=(-Math.random()*12)+'s';if(sty==='night')x.style.top=(Math.random()*100)+'%';amb.append(x);}
 }else if(sty==='sunny'||sty==='hot'){let x=document.createElement('i');x.className='ambient-glow';amb.append(x);}
}
function geo(){
 if(!navigator.geolocation){toast('Location is unavailable in this browser.');return;}
 toast('Requesting optional location…');navigator.geolocation.getCurrentPosition(p=>{weatherLocation={lat:Math.round(p.coords.latitude*100)/100,lon:Math.round(p.coords.longitude*100)/100,name:'Your area'};fetchWeather();},()=>toast('Location was not available. Seoul weather remains selected.'),{enableHighAccuracy:false,timeout:10000,maximumAge:60000});
}
function googleSearch(obj){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(obj.name+' '+(obj.ko||'')+' Seoul, South Korea')+'&hl=en';}
function googleRoute(obj,prev,mode='transit'){const q=obj.query||obj.name+' Seoul';return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q)+(prev?.query?'&origin='+encodeURIComponent(prev.query):'')+'&travelmode='+mode+'&hl=en';}
function mapDialog(obj,prev){
 if(!obj)return;const q=obj.query||obj.ko+' 서울'||obj.name+' Seoul';
 let naver='https://map.naver.com/p/search/'+encodeURIComponent(q),apple='https://maps.apple.com/?daddr='+encodeURIComponent(q)+'&dirflg=r',app='nmap://search?query='+encodeURIComponent(q)+'&appname='+encodeURIComponent(location.hostname||'seoul-travel-guide');
 const options={
 naver:'<a class="map-choice" href="'+safeHref(naver)+'" target="_blank" rel="noopener noreferrer">NAVER Map — web '+icon('ext')+'<small>Search the destination, then tap Directions. The web page may offer the NAVER app.</small></a><a class="map-choice" href="'+e(app)+'">NAVER Map — open installed app<small>Use only if installed; select Directions in the app.</small></a>',
 google:'<a class="map-choice" href="'+safeHref(googleRoute(obj,null))+'" target="_blank" rel="noopener noreferrer">Google Maps — from my location '+icon('ext')+'<small>Opens the route in app or web if supported. Verify transit coverage.</small></a>'+(prev?.query?'<a class="map-choice" href="'+safeHref(googleRoute(obj,prev))+'" target="_blank" rel="noopener noreferrer">Google Maps — from previous stop<small>'+e(prev.name)+' → '+e(obj.name)+'</small></a>':'')+'<a class="map-choice" href="'+safeHref(googleRoute(obj,null,'walking'))+'" target="_blank" rel="noopener noreferrer">Google Maps — walking route '+icon('ext')+'</a>',
 apple:'<a class="map-choice" href="'+safeHref(apple)+'" target="_blank" rel="noopener noreferrer">Apple Maps '+icon('ext')+'<small>Available on supported devices; check South Korea route coverage.</small></a>'
 };
 let order=['naver','google','apple'];if(order.includes(state.settings.map))order=[state.settings.map,...order.filter(x=>x!==state.settings.map)];
 showDialog('<h2>Directions</h2><p><strong>'+e(obj.name)+'</strong><br>'+e(obj.ko||q)+'</p><p class="small">Choose a service. We do not calculate routes or detect installed apps automatically.</p>'+order.map(k=>options[k]).join('')+'<div class="actions">'+ext(googleSearch(obj),'Photos & English reviews')+btn('Copy Korean name','copy-dest','data-value="'+e(obj.ko||q)+'"','secondary','copy')+'</div><p class="small">NAVER installation: '+ '<a href="https://apps.apple.com/app/id311867728" target="_blank" rel="noopener">iPhone</a> · <a href="https://play.google.com/store/apps/details?id=com.nhn.android.nmap" target="_blank" rel="noopener">Android</a></p>');
}
function showDialog(html){modalBody.innerHTML=html;if(modal.open)modal.close();modal.showModal();$('#menu-button').setAttribute('aria-expanded','true');}
function closeDialog(){if(modal.open)modal.close();$('#menu-button').setAttribute('aria-expanded','false');}
function menu(){showDialog('<h2>Seoul, at your pace</h2>'+[['home','Home','home'],['themes','All adventures','themes'],['transit','Transit guide','train'],['korean','Korean & interpreter','speech'],['memories','Memories & stamps','images'],['settings','Settings / backup','settings']].map(([id,l,sym])=>'<button type="button" class="menu-item" data-action="go" data-view="'+id+'">'+icon(sym)+'<span>'+e(l)+'</span>'+icon('right')+'</button>').join('')+'<button class="menu-item" data-action="how">'+icon('help')+'<span>How to use this guide</span>'+icon('right')+'</button>');}
function help(){showDialog('<h2>How to use this guide</h2><ol><li>Choose any theme. Read the overview and follow the suggested route, or visit in any order.</li><li>Open a place or guide drawer. Read the comic and practical tips, then open the map or official site.</li><li>Tap Complete Quest after enjoying that step. Earn a stamp and move the red and blue ribbons toward each other.</li><li>Continue the same adventure tomorrow, or start another theme. Progress is saved on this device.</li><li>Complete all required steps to unlock your illustrated souvenir and downloadable album.</li></ol><p class="small">Optional hanbok and date-limited events are extras. You never have to finish a particular theme before starting another.</p>');}
async function copy(txt){try{await navigator.clipboard.writeText(txt);toast('Copied');}catch{const ta=document.createElement('textarea');ta.value=txt;document.body.append(ta);ta.select();try{if(document.execCommand('copy'))toast('Copied');else toast('Please select and copy manually.');}catch{toast('Copy is unavailable.');}ta.remove();}}
function speakText(text,lang='ko-KR'){if(!text)return;if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){toast('Speech is unavailable on this device.');return;}const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=.83;const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(lang.slice(0,2)));if(voice)u.voice=voice;u.onerror=()=>toast('Speech is unavailable. Check your device voice settings.');speechSynthesis.cancel();speechSynthesis.speak(u);}
function speak(p){if(p)speakText(p.ko,'ko-KR');}
function startRec(){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){toast('Use ChatGPT or phone dictation instead.');return;}
 if(recognition)try{recognition.abort();}catch{}
 const rec=new R();recognition=rec;recognizedText='';recognitionStatus='Starting microphone…';updateTranscript();rec.lang=recognitionLang;rec.interimResults=true;rec.continuous=false;
 rec.onstart=()=>{if(recognition!==rec)return;recognitionStatus='Listening…';updateTranscript();};
 rec.onresult=ev=>{if(recognition!==rec)return;recognizedText=Array.from(ev.results).map(x=>x[0].transcript).join(' ');recognitionStatus=Array.from(ev.results).every(x=>x.isFinal)?'Speech captured.':'Listening…';updateTranscript();};
 rec.onerror=ev=>{if(recognition!==rec)return;recognitionStatus='Could not recognize speech: '+ev.error+'. Type or use your keyboard microphone, then translate.';updateTranscript();};
 rec.onend=()=>{if(recognition!==rec)return;recognition=null;if(recognitionStatus==='Listening…'||recognitionStatus==='Starting microphone…')recognitionStatus=recognizedText?'Speech captured.':'Listening stopped. Try speaking again or type.';updateTranscript();};
 try{rec.start();}catch{recognition=null;recognitionStatus='Could not start microphone. Type or use ChatGPT.';updateTranscript();}
}
function updateTranscript(){let t=$('#recognized');if(t)t.value=recognizedText;let status=$('#recognition-status');if(status)status.textContent=recognitionStatus;updateTranslation();}
function completeQuest(t,s){
 let r=rec(t),was=progress(t),done=Boolean(r.done[s.id]);if(done){delete r.done[s.id];}else{r.done[s.id]=new Date().toISOString();}
 let now=progress(t);if(now.complete){r.finished=r.finished||new Date().toISOString();}else{r.finished=null;}
 persist();state.folds['step-'+s.id]=true;persist();
 // Update the same page without moving the traveller away from the open content.
 const y=window.scrollY;render({preserve:true});let b=$('#theme-progress');const motion=state.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;if(b&&!done&&motion){if(now.complete&&!was.complete){b.classList.remove('complete');b.querySelectorAll('.hug,.knot').forEach(x=>x.remove());}b.style.setProperty('--p',was.ratio);b.classList.add('moving');requestAnimationFrame(()=>requestAnimationFrame(()=>b.style.setProperty('--p',now.ratio)));if(now.complete&&!was.complete){setTimeout(()=>{if(!b.isConnected||!progress(t).complete)return;b.classList.add('complete','updated');b.classList.remove('moving');b.insertAdjacentHTML('beforeend','<img class="hug" src="'+ui('hug')+'" alt="The couple embraces"><img class="knot" src="'+ui('knot')+'" alt="Tied hanbok ribbons">');},950);}}
 if(!done){let slot=$('[data-stamp="'+s.id+'"]');if(slot)slot.classList.add('stamped');toast('Quest cleared! Stamp collected.');if(now.complete&&!was.complete){setTimeout(()=>{if(progress(t).complete)celebrate(t.title,completed().length===db.themes.length);},motion?1070:0);setTimeout(()=>{if(view==='theme/'+t.id&&progress(t).complete)toast('Your adventure album is unlocked. Scroll to the end.');},4900);}}
 else toast('Quest marked as not completed.');
}
function celebrate(name,all=false){if(!state.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches){toast(all?'All adventures complete!':'Adventure complete!');return;}const ce=$('#celebration');clearTimeout(celebrationTimer);const kind=weatherType(weather?.response?.current);ce.innerHTML='<div class="message">'+(all?'ALL ADVENTURES COMPLETE!':'ADVENTURE COMPLETE!')+'<small>'+e(name)+'</small></div>';for(let i=0;i<35;i++){let el=document.createElement('i');el.className='spark '+(kind==='snow'?'snow':kind==='rain'||kind==='cloudy'||kind==='night'?'meteor':'');el.style.setProperty('--x',(Math.random()*100)+'%');el.style.setProperty('--y',(Math.random()*80)+'%');el.style.setProperty('--dx',(Math.random()*300-150)+'px');el.style.setProperty('--dy',(Math.random()*300-150)+'px');el.style.setProperty('--c',['#ffe4a0','#fffbeb','#f0aa88','#a9d7e8'][i%4]);el.style.setProperty('--delay',(Math.random()*.7)+'s');ce.append(el);}ce.classList.remove('active');void ce.offsetWidth;ce.classList.add('active');celebrationTimer=setTimeout(()=>{ce.classList.remove('active');ce.innerHTML='';},3750);}
function backup(){SeoulZip.save(new Blob([JSON.stringify({version:STORE_VERSION,edition:EDITION,progress:state.progress,folds:state.folds,settings:state.settings,lastView:state.lastView,scroll:state.scroll},null,2)],{type:'application/json'}),'seoul-'+EDITION+'-progress.json');toast('Progress backup prepared.');}
async function restore(file){try{if(file.size>2000000)throw Error('File too large');let raw=JSON.parse(await file.text());if(raw.version!==STORE_VERSION||raw.edition!==EDITION||!raw.progress)throw Error('Different edition or invalid backup');if(!confirm('Replace the current progress with this backup?'))return;const keep=state.weatherCache;state=sanitize(raw);state.weatherCache=keep;persist();setWeatherAppearance();render({preserve:true});toast('Travel progress restored.');}catch(err){toast('Cannot restore this file: '+err.message);}}
async function fetchAsset(path){const r=await fetch(path);if(!r.ok)throw Error('Missing album image: '+path);return new Uint8Array(await r.arrayBuffer());}
function albumHTML(title,content){return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(title)+'</title><style>body{background:#f5ecdc;color:#302b24;font-family:Arial,sans-serif;max-width:800px;margin:auto;padding:22px;line-height:1.5}h1,h2{font-family:Georgia,serif;color:#244b38}article{background:#fffaf1;padding:15px;margin:18px 0;border:1px solid #dac8aa;border-radius:12px;break-inside:avoid}img{max-width:100%;height:auto}small{color:#665c4a}.stamp{width:100px}@media print{body{background:#fff}article{page-break-inside:avoid}}</style><h1>'+e(title)+'</h1><p>Seoul, at your pace · Our winter memories</p>'+content+'<p><small>Illustrated personal travel keepsakes, not actual photographs.</small></p></html>';}
async function downloadAlbum(t,button){
 if(!t||!progress(t).complete){toast('Complete the required quests first.');return;}
 if(button)button.disabled=true;toast('Preparing your adventure album…');
 try{const files=[],images=new Set(),sections=[];const appendComic=(id,label,dialogue)=>{if(id){images.add(id);sections.push('<article><h2>'+e(label)+'</h2><img src="comics/'+e(id)+'.webp" alt="'+e(label)+'"><ol>'+dialogue.map(d=>'<li>'+e(d)+'</li>').join('')+'</ol></article>');}};
 appendComic(t.introComic,t.title,t.introDialogue);
 for(const s of t.steps){const c=db.content[s.ref],done=rec(t).done[s.id];appendComic(c.comic,c.name,c.dialogue);sections.push('<article><p>'+e(c.description)+'</p><p>'+e(c.tip)+'</p>'+(done?'<img class="stamp" src="stamps/'+e(s.id)+'.svg" alt="Earned stamp"><p>Completed '+e(prettyDate(done))+'</p>':'<p>Optional reference — not marked complete.</p>')+'</article>');if(done)files.push({name:'stamps/'+s.id+'.svg',data:stampSvg(c,{date:dateInSeoul(new Date(done))})});}for(const id of t.events){const evt=db.events.find(x=>x.id===id);if(evt?.comic){appendComic(evt.comic,evt.name,evt.dialogue||[]);sections.push('<article><p>Seasonal reference — not a claimed visit.</p><p>'+e(evt.description)+'</p></article>');}}
 for(const id of images)files.push({name:'comics/'+id+'.webp',data:await fetchAsset(art(id))});
 files.push({name:'souvenir.webp',data:await fetchAsset(art(t.postcard))});
 files.push({name:'Our-Seoul-story.html',data:albumHTML(t.title,'<p>Completed '+e(prettyDate(rec(t).finished))+'</p>'+sections.join('')+'<article><h2>Our souvenir</h2><img src="souvenir.webp" alt="Illustrated photo of the couple"></article>')});
 files.push({name:'Progress.json',data:JSON.stringify({edition:EDITION,theme:t.id,finished:rec(t).finished,done:rec(t).done},null,2)});
 SeoulZip.save(SeoulZip.create(files),'seoul-'+t.id+'-adventure.zip');toast('Adventure album ready!');
 }catch(err){console.error(err);toast('Album download failed. Connect to the internet, then try again.');}finally{if(button)button.disabled=false;}
}
function passport(){let files=[],html='';for(const t of db.themes){const ss=t.steps.filter(s=>rec(t).done[s.id]);if(!ss.length)continue;html+='<article><h2>'+e(t.title)+'</h2>';for(const s of ss){const c=db.content[s.ref],name='stamps/'+s.id+'.svg';files.push({name,data:stampSvg(c,{date:dateInSeoul(new Date(rec(t).done[s.id]))})});html+='<span style="display:inline-block;text-align:center;width:130px;margin:8px"><img class="stamp" src="'+e(name)+'" alt="'+e(c.name)+'"><br><small>'+e(c.name)+'<br>'+e(prettyDate(rec(t).done[s.id]))+'</small></span>';}html+='</article>';}if(!files.length){toast('Complete a quest to collect a stamp.');return;}files.push({name:'Our-Seoul-stamps.html',data:albumHTML('Our Seoul Stamp Collection',html)});SeoulZip.save(SeoulZip.create(files),'seoul-stamp-collection.zip');toast('Stamp collection ready.');}
function registerOffline(){if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js').then(reg=>{reg.update().catch(()=>{});}).catch(err=>console.warn('Offline not available',err));}}
async function prepareOffline(){if(!navigator.serviceWorker){toast('Offline mode is unavailable in this browser.');return;}toast('Checking offline download…');try{const reg=await navigator.serviceWorker.ready;if(reg.active){const cacheNames=await caches.keys();if(cacheNames.some(n=>n.startsWith('seoul-adventure-'))){toast('Offline guide is ready.');let s=$('#offline-status');if(s)s.textContent='Offline guide cache is available.';}else toast('Offline files are preparing. Try again shortly.');}}catch{toast('Could not verify the offline guide.');}}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
 switch(a){
 case'go':closeDialog();routeTo(b.dataset.view);break;
 case'how':help();break;
 case'theme-filter':filter=b.dataset.filter;render({preserve:true});break;
 case'phrase-cat':phraseCat=b.dataset.cat;render({preserve:true});break;
 case'mem-tab':memoriesTab=b.dataset.tab;render({preserve:true});break;
 case'jump-step':{const el=$('#quest-'+b.dataset.step);if(el){el.open=true;state.folds['step-'+b.dataset.step]=true;persist();el.scrollIntoView({behavior:state.settings.motion?'smooth':'instant',block:'start'});}break;}
 case'quest':{const t=themeBy(b.dataset.theme),s=t?.steps.find(x=>x.id===b.dataset.step);if(t&&s)completeQuest(t,s);break;}
 case'map':{let o=b.dataset.type==='content'?db.content[b.dataset.id]:b.dataset.type==='venue'?db.venues[b.dataset.id]:db.events.find(x=>x.id===b.dataset.id);mapDialog(o,db.content[b.dataset.prev]);break;}
 case'destination':{let q=$('#destination')?.value.trim();if(q)mapDialog({name:q,ko:q,query:q+' Seoul, South Korea'});else toast('Enter a destination first.');break;}
 case'copy-dest':copy(b.dataset.value);break;
 case'copy-prompt':copy(PROMPT);break;
 case'copy-recognized':copy($('#recognized')?.value||recognizedText);break;
 case'speak-translation':{const x=quickTranslation();if(x.text)speakText(x.text,x.target==='ko'?'ko-KR':'en-US');break;}
 case'copy-translation':{const x=quickTranslation();if(x.text)copy(x.text);break;}
 case'copy-translator-prompt':{const x=quickTranslation();if(x.raw)copy('Translate this into '+(x.target==='ko'?'Korean':'English')+'. Give only the translation:\n'+x.raw).then(()=>toast('Copied for ChatGPT. Open ChatGPT and paste.'));break;}
 case'copy-phrase':copy(db.phrases.find(p=>p.id===b.dataset.id)?.ko||'');break;
 case'speak':speak(db.phrases.find(p=>p.id===b.dataset.id));break;
 case'show-phrase':{let p=db.phrases.find(x=>x.id===b.dataset.id);if(p)showDialog('<h2>Show this phrase</h2><div id="big-phrase" lang="ko">'+e(p.ko)+'</div><p class="center">'+e(p.en)+'</p><div class="actions">'+btn('Listen','speak','data-id="'+e(p.id)+'"','secondary','volume')+btn('Copy','copy-phrase','data-id="'+e(p.id)+'"','secondary','copy')+'</div>');break;}
 case'recognize':startRec();break;
 case'stop-recognition':if(recognition)try{recognition.stop();}catch{}break;
 case'weather-refresh':fetchWeather();break;
 case'geo':geo();break;
 case'weather-seoul':weatherLocation={lat:37.57,lon:126.98,name:'Seoul'};fetchWeather();break;
 case'album':downloadAlbum(themeBy(b.dataset.theme),b);break;
 case'passport':passport();break;
 case'backup':backup();break;
 case'restore':$('#restore-file')?.click();break;
 case'reset':if(confirm('Remove ALL progress for this edition on this device? This cannot be undone without a backup.')){let keep=state.settings,w=state.weatherCache;state=fresh();state.settings=keep;state.weatherCache=w;persist();render();toast('Edition progress reset.');}break;
 case'offline':prepareOffline();break;
 }
});
document.addEventListener('input',ev=>{
 if(ev.target.id==='theme-search'){themeSearch=ev.target.value;const q=themeSearch.toLowerCase().trim();const ts=db.themes.filter(t=>(filter==='All'||t.tags.includes(filter))&&(!q||[t.title,t.route,t.mood,...t.steps.map(s=>db.content[s.ref].name+' '+db.content[s.ref].ko)].join(' ').toLowerCase().includes(q)));$('#theme-results').innerHTML=themeCards(ts);}
 if(ev.target.id==='phrase-search'){phraseSearch=ev.target.value;$('#phrase-results').innerHTML=phraseCards();}
 if(ev.target.id==='recognized'){recognizedText=ev.target.value;updateTranslation();}
});
document.addEventListener('change',ev=>{if(ev.target.id==='recognition-lang'){recognitionLang=ev.target.value;if(recognition)try{recognition.abort();}catch{}recognition=null;recognitionStatus='Language changed. Tap the microphone to begin.';updateTranscript();}const k=ev.target.dataset.setting;if(k){state.settings[k]=ev.target.type==='checkbox'?ev.target.checked:ev.target.value;persist();setWeatherAppearance();}if(ev.target.id==='restore-file'&&ev.target.files?.[0]){restore(ev.target.files[0]);ev.target.value='';}});
document.addEventListener('toggle',ev=>{if(rendering||!ev.target.matches?.('details[data-fold]')||!ev.target.isConnected)return;state.folds[ev.target.dataset.fold]=ev.target.open;persist();},true);
window.addEventListener('hashchange',()=>syncRoute());window.addEventListener('online',()=>{if(booted){render({preserve:true});fetchWeather();}});window.addEventListener('offline',()=>{if(booted){if(weather)weather.stale=true;render({preserve:true});}});
window.addEventListener('scroll',()=>{if(!booted)return;clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{state.scroll[view]=window.scrollY;persist();},250);},{passive:true});
window.addEventListener('pagehide',()=>{if(booted){state.scroll[view]=window.scrollY;persist();}if(recognition)try{recognition.abort();}catch{}});
$('#menu-button').addEventListener('click',menu);$('#dialog-close').addEventListener('click',closeDialog);modal.addEventListener('close',()=>$('#menu-button').setAttribute('aria-expanded','false'));modal.addEventListener('click',ev=>{if(ev.target===modal){const r=modal.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)closeDialog();}});
async function boot(){
 try{const load=async(path)=>{let r=await fetch('./'+path);if(!r.ok)throw Error(path+' not available');return r.json();};
 const [content,venues,events,phrases,themes,profile]=await Promise.all(['data/content.json','data/venues.json','data/events.json','data/phrases.json','editions/'+EDITION+'/themes.json','editions/'+EDITION+'/profile.json'].map(load));if(profile.id!==EDITION)throw Error('Edition mismatch');const validPath=x=>typeof x==='string'&&/^(?:[a-zA-Z0-9_-]+\/)+$/.test(x);if(validPath(profile.artPath))ART_PATH=profile.artPath;if(validPath(profile.uiPath))UI_PATH=profile.uiPath;db={content,venues,events,phrases,themes,profile};state=loadState();if(state.weatherCache)weather={...state.weatherCache,stale:true};booted=true;setWeatherAppearance();
 if(!location.hash&&state.lastView&&legalView(state.lastView))history.replaceState(null,'','#'+state.lastView);syncRoute(true);registerOffline();fetchWeather();setInterval(()=>{if(navigator.onLine&&document.visibilityState==='visible')fetchWeather();},15*60*1000);
 }catch(err){console.error(err);main.innerHTML='<section class="card"><h1>Could not load the travel guide</h1><p>Open this site over HTTPS (GitHub Pages) or localhost. If a previous version was cached, refresh the page. No progress has been deleted.</p><button class="primary" type="button" onclick="location.reload()">Try again</button></section>';}
}
boot();
})();
