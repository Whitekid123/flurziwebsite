import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.argv[2]||'http://localhost:3044';
const targets={endnovel:'.hq-reader-lines i',flurzi360:'tbody tr',commit:'.hq-meter i',flurzix:'.hq-visual-check li',flurzirush:'.hq-visual-shelf img',cortex:'.hq-visual-diagram rect',cinema:'.hq-poster'};
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
const errors=[];
for(const reducedMotion of ['no-preference','reduce']){
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion});
 p.on('pageerror',e=>errors.push(e.message));
 for(const [slug,selector] of Object.entries(targets)){
  await p.goto(base+'/products/'+slug,{waitUntil:'domcontentloaded'});
  await p.waitForTimeout(1200);
  const visual=p.locator('.hq-detail-visual');
  await visual.scrollIntoViewIfNeeded();
  await p.waitForTimeout(100);
  const item=visual.locator(selector).first();
  const initial=await item.evaluate(el=>getComputedStyle(el).transform);
  await p.waitForTimeout(2300);
  const final=await item.evaluate(el=>getComputedStyle(el).transform);
  if(reducedMotion==='no-preference')assert.notEqual(initial,final,slug+' motion did not progress');
  else assert.equal(initial,final,slug+' ignores reduced motion');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+' overflows');
  console.log(reducedMotion,slug,'passed');
 }
 await p.goto(base+'/about#people');
 for(const person of JSON.parse(fs.readFileSync('content/team.json')).people){
  const article=p.locator('[aria-labelledby="person-'+person.id+'"]');
  await article.scrollIntoViewIfNeeded();
  assert(await article.isVisible());
  assert.equal((await article.locator('.hq-person-bio').innerText()),person.bio);
  if(person.image)assert(await article.locator('img').evaluate(async el=>{await el.decode();return el.naturalWidth>0}));
 }
 await p.close();
}
await b.close();
assert.deepEqual(errors,[]);
console.log('Seven platform previews, reduced motion and all five biographies passed.');
