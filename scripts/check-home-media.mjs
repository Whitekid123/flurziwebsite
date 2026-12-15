import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://localhost:3044';
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900}});
 await p.goto(base,{waitUntil:'domcontentloaded'});
 const film=p.locator('.story-film').first();
 await film.scrollIntoViewIfNeeded();
 await p.waitForFunction(()=>[...document.querySelectorAll('.story-film video')].some(v=>v.currentTime>0),{timeout:20000});
 await film.locator('button').click();
 assert((await film.locator('button').getAttribute('aria-label')).startsWith('Play'));
 const video=film.locator('video');
 await p.waitForTimeout(200);
 assert(await video.evaluate(v=>v.paused));
 const crystal=p.locator('.crystal-panel');
 await crystal.scrollIntoViewIfNeeded();
 await crystal.locator('button').click();
 assert.equal(await crystal.getAttribute('data-paused'),'true');
 await p.emulateMedia({reducedMotion:'reduce'});
 await film.scrollIntoViewIfNeeded();
 await p.waitForTimeout(300);
 assert(await video.evaluate(v=>v.paused));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 console.log(width,'book video playback, pause, crystal control and reduced motion passed');
 await p.close();
}
await b.close();
