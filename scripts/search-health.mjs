import {sign} from 'node:crypto';
import {appendFileSync} from 'node:fs';
import {XMLParser} from 'fast-xml-parser';
import {siteOrigin} from '../lib/site-url.ts';

const root = siteOrigin;
const target = new URL(process.argv[2] || root).origin;
const report=[];
async function request(url,options={}){
 const res=await fetch(url,{signal:AbortSignal.timeout(25000),...options});
 if(!res.ok) throw Error(new URL(url).pathname+' returned '+res.status);
 return res;
}
const sitemap = new XMLParser().parse(await (await request(target + '/sitemap.xml')).text());
const pending = [sitemap.urlset?.url ?? []].flat().map(entry => entry.loc);
const required = ['/', '/newsroom', '/podcast', '/creators'].map(path => root + path);
const missing = required.filter(url => !pending.includes(url));
if (missing.length) {
 throw Error('Missing canonical sitemap URLs on ' + target + ': ' + missing.join(', '));
}
report.push('## Flurzi search health',pending.length+' sitemap entries');
const problems=[];
const titles=new Set();
async function worker(){
 while(pending.length){
  const url=pending.shift();
  try{
   if(new URL(url).origin!==root) throw Error('Unexpected origin');
   const path = new URL(url).pathname;
   const response=await request(target + path,{redirect:'error'});
   const html=await response.text();
   const title=html.match(/<title>(.+?)<\/title>/)?.[1];
   if(!title||titles.has(title))throw Error('Missing or duplicate title');
   titles.add(title);
   const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
   if(!canonical||new URL(canonical).href!==new URL(url).href)throw Error('Canonical mismatch');
   const social = html.match(/property="og:url" content="([^"]+)"/)?.[1];
   if (social && new URL(social).href !== new URL(url).href) throw Error('Open Graph URL mismatch');
   if (html.includes('href="' + root + '/dashboard')) throw Error('Dashboard linked publicly');
   if(!/name="description" content="[^"]+"/.test(html)||!/<h1[ >]/.test(html))throw Error('Missing description or heading');
   if(/name="robots" content="[^"]*noindex/.test(html)||response.headers.get('x-robots-tag')?.includes('noindex'))throw Error('Indexing blocked');
  }catch(e){problems.push(url+' — '+e.message)}
 }
}
await Promise.all(Array.from({length:4},worker));
report.push(...(problems.length?problems:['All listed pages passed the technical checks.']));
if(target === root && process.env.GSC_SERVICE_ACCOUNT){
 const key=JSON.parse(process.env.GSC_SERVICE_ACCOUNT);
 const iat=Math.floor(Date.now()/1000);
 const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
 const aud='https://oauth2.googleapis.com/token';
 const unsigned=encode({alg:'RS256',typ:'JWT'})+'.'+encode({iss:key.client_email,scope:'https://www.googleapis.com/auth/webmasters.readonly',aud,iat,exp:iat+1800});
 const assertion=unsigned+'.'+sign('RSA-SHA256',Buffer.from(unsigned),key.private_key).toString('base64url');
 const token=await (await request(aud,{method:'POST',body:new URLSearchParams({assertion,grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer'})})).json();
 const day=ago=>new Date(Date.now()-86400000*ago).toISOString().slice(0,10);
 for(const offset of [3,31]){
  const startDate=day(offset+27),endDate=day(offset);
  const endpoint='https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(root+'/')+'/searchAnalytics/query';
  const {rows}=await (await request(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token.access_token,'Content-Type':'application/json'},body:JSON.stringify({startDate,endDate})})).json();
  const row=rows?.[0];
  report.push(startDate+' to '+endDate+' — '+(row?row.clicks+' clicks, '+row.impressions+' impressions, '+(row.ctr*100).toFixed(2)+'% CTR, average position '+row.position.toFixed(1):'No Google data available'));
 }
}else report.push('Google search data unavailable until the read-only service account is configured.');
console.log(report.join('\n'));
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,report.join('\n\n')+'\n');
if(problems.length)process.exitCode=1;
