import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { feedUrl, parseFeed, type Podcast } from './feed';
import snapshot from './snapshot.json';

// Cache only validated data. A failed refresh leaves the previous successful cache entry intact.
const load = unstable_cache(async()=>{
  const response=await fetch(feedUrl,{cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!response.ok) throw new Error(`Podcast upstream HTTP ${response.status}`);
  return parseFeed(await response.text());
},['flurzi-podcast-v1'],{revalidate:900,tags:['podcast']});
export const getPodcast=cache(async():Promise<Podcast>=>{
  try {return await load();}
  catch(error){console.error('Podcast feed unavailable, using bundled snapshot',error);return snapshot as Podcast;}
});
export const podcastPlatforms = [
  {name:'Spotify',logo:'spotify',url:'https://open.spotify.com/show/79RspodCEg7TdTVkMXTiIi'},
  {name:'Apple Podcasts',logo:'applepodcasts',url:'https://podcasts.apple.com/podcast/id6831842394'},
  {name:'Amazon Music',logo:'amazonmusic',url:'https://music.amazon.com/podcasts/36779221-de0a-4e72-993f-ce104bfe4168'},
  {name:'Podcast Index',logo:'podcastindex',url:'https://podcastindex.org/podcast/8104599'},
  {name:'RSS.com',logo:'rss',url:'https://rss.com/podcasts/the-part-they-sk-p'},
];
