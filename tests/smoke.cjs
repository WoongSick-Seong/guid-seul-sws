// Run with Node + Playwright: node tests/smoke.cjs
const { chromium } = require('playwright');
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
const mimes={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),f=path.join(root,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':mimes[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);});
async function run(){
 await new Promise((resolve,reject)=>{server.on('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',geolocation:{latitude:37.572,longitude:126.986},permissions:['geolocation'],deviceScaleFactor:1});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const date=['2026-12-25','2026-12-26','2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31'];
 await ctx.route('https://api.open-meteo.com/**',r=>r.fulfill({json:{current:{temperature_2m:-3,apparent_temperature:-7,weather_code:2,wind_speed_10m:12},daily:{time:date,weather_code:[2,3,0,2,2,1,0],temperature_2m_max:[1,1,3,4,5,6,7],temperature_2m_min:[-5,-5,-2,-1,0,1,2],precipitation_probability_max:[0,2,0,0,0,0,0]}}}));
 await ctx.route('https://air-quality-api.open-meteo.com/**',r=>r.fulfill({json:{current:{pm2_5:18,pm10:32}}}));
 // Deliberately fail tile loads: validate graceful fallback, buttons and markers without downloading tiles in test.
 await ctx.route('https://tile.openstreetmap.org/**',r=>r.abort());
 await page.goto(url);await page.locator('.hero h1').waitFor();
 await page.waitForFunction(()=>document.querySelector('.weather-temp')?.textContent.includes('-3°C'));assert.equal(await page.locator('.category').count(),8);await page.screenshot({path:'/tmp/seoul-home.png',fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'mobile home no overflow');
 await page.locator('.bottom [data-page="explore"]').click();assert.equal(await page.locator('.place-card').count(),75);await page.locator('[data-action=category][data-value=food]').click();
 await page.locator('#place-search').fill('광장시장');assert.equal(await page.locator('.place-card').count(),1);
 await page.locator('.place-main').click();await page.locator('dialog').getByRole('heading',{name:'Gwangjang Market'}).waitFor();
 await page.locator('dialog [data-action="visited"]').click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('seoul-paced-v1')).places.gwangjang),'visited');
 await page.locator('dialog [data-action="directions"]').click();await page.getByRole('heading',{name:'Get directions'}).waitFor();
 assert((await page.locator('dialog a',{hasText:'Open app route'}).getAttribute('href')).startsWith('nmap://route/public?'));assert((await page.locator('dialog a',{hasText:'Get NAVER Map'}).getAttribute('href')).startsWith('https://apps.apple.com/'));
 const href=await page.locator('dialog a', {hasText:'Open Google directions'}).getAttribute('href');assert(href.includes('travelmode=transit')&&href.includes('api=1'));
 await page.locator('dialog [data-action="route-mode"][data-value="walking"]').click();assert((await page.locator('dialog a',{hasText:'Open Google directions'}).getAttribute('href')).includes('travelmode=walking'));await page.screenshot({path:'/tmp/seoul-directions.png'});
 await page.locator('dialog [data-action="close"]').click();await page.locator('[data-action="clear-search"]').click();await page.locator('[data-action=category][data-value=all]').click();await page.locator('[data-action="locate"]').click();await page.waitForFunction(()=>document.querySelector('.location-line')?.textContent.includes('Near your location'));
 await page.locator('[data-action="view"][data-value="map"]').click();await page.locator('.marker-layer button').first().waitFor();await page.locator('.marker-layer button').first().click();await page.locator('#map-pop [data-action="directions"]').waitFor();await page.screenshot({path:'/tmp/seoul-map.png',fullPage:true});
 await page.locator('.bottom [data-page="korean"]').click();assert.equal(await page.locator('.phrase').count(),39);await page.locator('#phrase-search').fill('takeaway');await page.locator('#phrase-search').fill('Can I get this to go');assert.equal(await page.locator('.phrase').count(),1);await page.locator('[data-action="show-phrase"]').click();await page.locator('dialog').getByText('포장해 주세요.',{exact:true}).waitFor();await page.locator('dialog [data-action="close"]').click();
 await page.locator('.bottom [data-page="saved"]').click();await page.getByRole('heading',{name:'Gwangjang Market'}).waitFor();await page.getByRole('button',{name:'Open food checklist'}).click();assert.equal(await page.locator('.food-card').count(),20);await page.locator('.food-card [data-action="food-check"]').first().click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('seoul-paced-v1')).foods.gimbap),true);
 await page.locator('.bottom [data-page="transit"]').click();assert((await page.locator('.place-card').allTextContents()).some(t=>t.includes('Bus stop ID (ARS)')));await page.locator('[data-action="guide"][data-id="subway"]').click();assert.equal(await page.locator('dialog .steps li').count(),4);await page.locator('dialog .comic-wrap img').waitFor();await page.screenshot({path:'/tmp/seoul-comic.png'});await page.locator('dialog [data-action="close"]').click();
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:20000});await page.reload();await page.locator('.hero h1').waitFor();await page.locator('.bottom [data-page="saved"]').click();await page.getByRole('heading',{name:'Gwangjang Market'}).waitFor();
 await ctx.setOffline(true);await page.reload();await page.locator('.hero h1').waitFor();await page.locator('.offline').waitFor();await page.locator('.bottom [data-page="transit"]').click();await page.locator('[data-action="guide"][data-id="bus"]').click();await page.locator('dialog .comic-wrap img').waitFor();await page.waitForFunction(()=>document.querySelector('dialog img')?.naturalWidth>0);assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS: mobile layout, 75 curated places and official transit, searching, GPS, map marker, route URL, visited persistence, 39 phrases, 20 foods, 4-panel guide, PWA offline reload; no uncaught JS errors (weather fixture, map tile failure test).');
 await ctx.close();
 const desktop=await browser.newContext({viewport:{width:1280,height:900}});await desktop.route('https://api.open-meteo.com/**',r=>r.abort());await desktop.route('https://air-quality-api.open-meteo.com/**',r=>r.abort());const dp=await desktop.newPage();await dp.goto(url);await dp.locator('.hero h1').waitFor();await dp.screenshot({path:'/tmp/seoul-desktop.png',fullPage:true});assert.equal(await dp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await desktop.close();console.log('PASS: 1280px desktop layout.');
 }finally{await browser.close();server.close();}
}
run().catch(e=>{console.error(e);server.close();process.exitCode=1;});
