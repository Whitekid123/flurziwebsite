import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {platforms} from './site-content';

type Story = {slug:string; title:string; category:string; date:string; image:string; summary:string; paragraphs:string[]; products:string[]};
const folder=join(process.cwd(),'content/news');
export const stories=readdirSync(folder).filter(file=>file.endsWith('.json')).map(file=>{
  const slug=file.slice(0,-5);
  const entry=JSON.parse(readFileSync(join(folder,file),"utf8"));
  const story:Story={products:[],...entry,slug};
  const filled=(value:unknown)=>typeof value==='string' && value.trim().length>0;
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
     ![story.title,story.category,story.summary,story.image].every(filled) ||
     !/^\d{4}-\d{2}-\d{2}$/.test(story.date) || new Date(story.date).toISOString().slice(0,10)!==story.date ||
     !/^\/(showcase|flagship\/assets)\/[\w-]+\.webp$/.test(story.image) ||
     !Array.isArray(story.paragraphs)||!story.paragraphs.length||!story.paragraphs.every(filled) ||
     !Array.isArray(story.products)||!story.products.every(id=>platforms.some(p=>p.slug===id)))
    throw Error('Invalid newsroom entry in '+file);
  return story;
}).sort((a,b)=>b.date.localeCompare(a.date)||b.slug.localeCompare(a.slug));
export const displayDate=(date:string)=>new Date(date).toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'});
