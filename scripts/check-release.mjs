import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://localhost:3041';
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
const xml=await(await fetch(base+'/sitemap.xml')).text();
const routes=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const errors=[], links=new Set();
for(const width of [390,1440]){
 const page=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 for(const route of routes){
  const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(response.status(),200,route);
  assert.equal(await page.locator('h1').count(),1,route);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflow');
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
  const violations=await page.evaluate(async()=>(await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({rule:v.id,nodes:v.nodes.slice(0,3).map(n=>n.target)})));
  if(violations.length)errors.push({width,route,violations});
  if(width===1440)for(const href of await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.getAttribute('href'))))if(href.startsWith('/'))links.add(href);
 }
 await page.close();
 console.log(width,routes.length+' pages checked');
}
const page=await b.newPage();
for(const href of links){
 const u=new URL(href,base),res=await page.goto(u.href,{waitUntil:'domcontentloaded'});
 if(res.status()>=400)errors.push('Broken link '+href);
 if(u.hash&&!await page.locator('[id]').evaluateAll((els,id)=>els.some(el=>el.id===id),decodeURIComponent(u.hash.slice(1))))errors.push('Missing anchor '+href);
}
await page.goto(base+'/page-that-does-not-exist');
assert(await page.locator('h1').isVisible());
await b.close();
console.log(JSON.stringify({routes:routes.length,internalLinks:links.size,errors},null,2));
if(errors.length)process.exitCode=1;
