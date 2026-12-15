import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseFeed} from '../lib/podcast/feed.ts';
import {chromium} from 'playwright';
const snapshot=JSON.parse(fs.readFileSync('lib/podcast/snapshot.json','utf8'));
const xml=fs.readFileSync('scripts/fixtures/podcast.xml','utf8');
assert.equal(parseFeed(xml).episodes.length,2);
assert.throws(()=>parseFeed('<rss>invalid'));
assert.throws(()=>parseFeed('<!DOCTYPE rss><rss/>'));
assert.equal(parseFeed(xml.replace('<channel>','<channel>')).episodes[0].slug,snapshot.episodes[0].slug);
assert.throws(()=>parseFeed(xml.replace(/<enclosure url="https:/g,'<enclosure url="javascript:')));
const base=process.argv[2]||'http://localhost:3020';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--ignore-certificate-errors']});
const errors=[];
for(const width of [390,1440]){
 console.log('Testing',width);
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 for(const path of ['/','/about','/podcast',...snapshot.episodes.map(e=>'/podcast/'+e.slug)]){
  console.log(path);
  const response=await page.goto(base+path,{waitUntil:'networkidle'});
  assert.equal(response.status(),200,path);
  assert.equal(await page.locator('h1').count(),1,path);
  assert(await page.locator('link[rel=canonical]').getAttribute('href'),path);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' horizontal overflow');
  if(path==='/about')assert(await page.locator('#philosophy').isVisible());
  if(path==='/podcast')assert.equal(await page.locator('.episode-card').count(),2);
  if(path.startsWith('/podcast/')){
   const audio=page.locator('audio');
   await Promise.race([audio.evaluate(el=>el.play()),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Audio playback timed out')),20000))]);
   await page.waitForFunction(()=>document.querySelector('audio').currentTime>0,{timeout:15000});
   await audio.evaluate(el=>el.pause());
   assert((await page.locator('script[type="application/ld+json"]').innerText()).includes('PodcastEpisode'));
  }
 }
 await page.goto(base+'/podcast');
 await page.screenshot({path:'../podcast-'+width+'.jpg',fullPage:true});
 await page.close();
}
await browser.close();assert.deepEqual(errors,[]);console.log('Podcast parser, metadata, playback and responsive checks passed');
