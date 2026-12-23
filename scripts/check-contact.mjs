// Run in an isolated Node 24 process. No messages leave this test.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(name,context,next){
 if(name.startsWith('@/lib/')) return {url:new URL('../'+name.slice(2)+'.ts',import.meta.url).href,shortCircuit:true};
 if(name==='./site-url')return next('./site-url.ts',context);
 return next(name,context);
}});
const origin='https://flurziwebsite.vercel.app';
Object.assign(process.env,{SITE_URL:origin,CONTACT_ALLOWED_ORIGINS:'',RESEND_API_KEY:'mock',CONTACT_FROM:'from@example.org',CONTACT_TO:'to@example.org',CREATOR_ENQUIRY_TO:'creators@example.org',TURNSTILE_SECRET_KEY:'mock',NEXT_PUBLIC_TURNSTILE_SITE_KEY:'mock'});
const {POST}=await import('../app/api/contact/route.ts');
let challenge=false;
const deliveries=[];
globalThis.fetch=async(url,init)=>{
 if(url.startsWith('https://challenges.cloudflare.com/'))return Response.json({success:challenge,hostname:new URL(origin).hostname,action:'contact'});
 assert.equal(url,'https://api.resend.com/emails');
 deliveries.push(JSON.parse(init.body));
 return Response.json({id:'mock'});
};
const send=(source, topic="Business enquiry")=>POST(new Request(origin+'/api/contact',{method:'POST',headers:{origin:source,'Content-Type':'application/json'},body:JSON.stringify({name:'Example',email:'visitor@example.org',topic,message:'Enquiry',token:'mock',requestId:crypto.randomUUID()})}));
assert.equal((await send('https://example.org')).status,403);
assert.equal((await send(origin)).status,400);
assert.equal(deliveries.length,0);
challenge=true;
assert.equal((await send(origin)).status,200);
assert.deepEqual(deliveries[0].to,['to@example.org']);
assert.equal((await send(origin, "Creator campaign interest")).status,200);
assert.deepEqual(deliveries[1].to,['creators@example.org']);
assert.equal(deliveries[1].reply_to,"visitor@example.org");
delete process.env.CREATOR_ENQUIRY_TO;
assert.equal((await send(origin, "Creator campaign interest")).status,200);
assert.deepEqual(deliveries[2].to,['to@example.org']);
console.log('Contact validation, creator inbox routing and fallback passed.');
