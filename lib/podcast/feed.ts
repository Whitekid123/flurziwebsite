import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { createHash } from 'node:crypto';

export const feedUrl = 'https://media.rss.com/the-part-they-sk-p/feed.xml';
export type Episode = {id:string; slug:string; title:string; description:string; image:string; audio:string; audioType:string; published:string; duration:number; source:string};
export type Podcast = {title:string; description:string; image:string; episodes:Episode[]};
export function plainText(value:unknown):string {
  return String(value || '').replace(/<\/(p|div|li|h[1-6])>/gi,'\n\n').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\n{3,}/g,'\n\n').trim();
}
function https(value:unknown):string {
  try { const u = new URL(String(value)); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; }
}
export function parseFeed(xml:string):Podcast {
  if(xml.length>2_000_000 || /<!DOCTYPE|<!ENTITY/i.test(xml) || XMLValidator.validate(xml)!==true) throw new Error('Invalid podcast feed');
  const channel = new XMLParser({ignoreAttributes:false,parseTagValue:false,trimValues:true,isArray:name=>name==='item'}).parse(xml)?.rss?.channel;
  if(!channel?.title || !Array.isArray(channel.item)) throw new Error('Podcast channel is missing');
  const image=https(channel['itunes:image']?.['@_href'] || channel.image?.url);
  const episodes = channel.item.map((item:Record<string,any>):Episode=>{
    const title=plainText(item.title), id=String(item.guid?.['#text'] || item.guid || item.link || '');
    const slug=title.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)+'-'+createHash('sha256').update(id).digest('hex').slice(0,10);
    const raw=String(item['itunes:duration']||'0');
    const duration=raw.split(':').reduce((n,v)=>n*60+Number(v),0);
    const date=new Date(item.pubDate);
    return {id,slug,title,description:plainText(item.description),image:https(item['itunes:image']?.['@_href'])||image,audio:https(item.enclosure?.['@_url']),audioType:String(item.enclosure?.['@_type']||'audio/mpeg'),published:Number.isNaN(+date)?'':date.toISOString(),duration:Number.isFinite(duration)?duration:0,source:https(item.link)};
  }).filter((e:Episode)=>e.id&&e.title&&e.audio&&e.published).sort((a:Episode,b:Episode)=>b.published.localeCompare(a.published));
  if(!episodes.length) throw new Error('No playable episodes in feed');
  return {title:plainText(channel.title),description:plainText(channel.description),image,episodes};
}
export function durationLabel(seconds:number){return `${Math.floor(seconds/60)} min${seconds%60 ? ` ${Math.floor(seconds%60)} sec` : ''}`;}
