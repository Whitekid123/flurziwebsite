// Run in an isolated Node 24 process. No messages leave this test.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(name,context,next){
 if(name.startsWith('@/lib/')) return {url:new URL('../'+name.slice(2)+'.ts',import.meta.url).href,shortCircuit:true};
 if(name==='./site-url')return next('./site-url.ts',context);
 return next(name,context);
}});
const origin='https://flurziwebsite.vercel.app';
Object.assign(process.env,{SITE_URL:origin,CONTACT_ALLOWED_ORIGINS:'',RESEND_API_KEY:'mock',CONTACT_FROM:'from@example.org',CONTACT_TO:'to@example.org',TURNSTILE_SECRET_KEY:'mock',NEXT_PUBLIC_TURNSTILE_SITE_KEY:'mock'});
const {POST}=await import('../app/api/contact/route.ts');
let challenge=false, delivered=false;
globalThis.fetch=async(url,init)=>{
 if(url.startsWith('https://challenges.cloudflare.com/'))return Response.json({success:challenge,hostname:new URL(origin).hostname,action:'contact'});
 assert.equal(url,'https://api.resend.com/emails');
 assert.deepEqual(JSON.parse(init.body).to,['to@example.org']);
 delivered=true;
 return Response.json({id:'mock'});
};
const send=(source)=>POST(new Request(origin+'/api/contact',{method:'POST',headers:{origin:source,'Content-Type':'application/json'},body:JSON.stringify({name:'Example',email:'visitor@example.org',topic:'Business enquiry',message:'Enquiry',token:'mock',requestId:crypto.randomUUID()})}));
assert.equal((await send('https://example.org')).status,403);
assert.equal((await send(origin)).status,400);
assert.equal(delivered,false);
challenge=true;
assert.equal((await send(origin)).status,200);
assert.equal(delivered,true);
console.log('Contact origin, challenge rejection and mock provider acceptance passed.');
