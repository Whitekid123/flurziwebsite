import assert from 'node:assert/strict';
import {parseFeed,feedUrl} from '../lib/podcast/feed.ts';
import {siteOrigin} from '../lib/site-url.ts';
const origin = new URL(process.argv[2] || siteOrigin).origin;
const read=async path=>{
  const response=await fetch(/^https?:/.test(path)?path:origin+path,{signal:AbortSignal.timeout(25000)});
  assert(response.ok,path+' returned '+response.status);
  return response.text();
};
const show=parseFeed(await read(feedUrl));
const sitemap=await read('/sitemap.xml');
const listing=await read('/podcast');
const missing=[];
for(const episode of show.episodes){
 const path='/podcast/'+episode.slug;
 if (!sitemap.includes(siteOrigin + path + "</loc>") || !listing.includes('href="' + path + '"')) missing.push(path);
 const html=await read(path);
 assert(html.includes('PodcastEpisode') && html.includes(episode.audio.replaceAll('&','&amp;')) || html.includes('PodcastEpisode') && html.includes(episode.audio),path+' lacks playable episode schema');
 assert(html.includes('name="description"') && html.includes('property="og:title"'),path+' lacks episode metadata');
 const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
 assert(canonical && canonical === siteOrigin + path,path+' lacks its canonical episode URL');
}
assert.equal(missing.length,0,'Feed episodes awaiting catalogue/sitemap refresh: '+missing.join(', '));
console.log(show.episodes.length+' RSS episodes have pages, metadata, structured data, catalogue links and sitemap entries.');
