"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useCallback,useEffect,useRef,useState} from "react";
import {gsap} from "gsap";
import {SITE_LINKS,platforms} from "@/lib/site-content";
export default function SiteHeader(){
 const path=usePathname();
 const home=path==="/";
 const links=home ? [
   {href:"/products",label:"Products"},
   {href:"/about",label:"About Flurzi"},
   {href:"/innovation",label:"Technology"},
   {href:"/podcast",label:"Podcast"},
 ] : [
   {href:"/products",label:"Products"}, {href:"/about",label:"About Flurzi"},
   {href:"/services",label:"Services"}, {href:"/newsroom",label:"Newsroom"},
   {href:"/podcast",label:"Podcast"}, {href:"/contact",label:"Contact us"},
 ];
 const [open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false);
 const button=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null),backdrop=useRef<HTMLDivElement>(null),closing=useRef(false);
 const close=useCallback((immediate=false)=>{
  if(closing.current)return;
  if(immediate||matchMedia("(prefers-reduced-motion: reduce)").matches){setOpen(false);return;}
  closing.current=true;
  gsap.to(backdrop.current,{opacity:0,duration:.25});
  gsap.to(panel.current,{clipPath:"inset(0% 0% 100% 0%)",y:-15,duration:.35,ease:"power3.inOut",onComplete:()=>{closing.current=false;setOpen(false);}});
 },[]);
 const dark=!scrolled&&!open;
 useEffect(()=>{
  const update=()=>{if(!home){setScrolled(scrollY>28);return;}const hero=document.querySelector<HTMLElement>(".opening,.hq-page-intro,.hq-product-intro");const distance=hero?Math.max(45,hero.offsetHeight-115):45;setScrolled(scrollY>distance);};
  update();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
  return()=>{window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
 },[path,home]);
 useEffect(()=>{
  if(!open)return;
  const old=document.body.style.overflow;document.body.style.overflow="hidden";window.__lenis?.stop();
  const outside=Array.from(document.querySelectorAll<HTMLElement>("#main,.editorial-footer,.primary-links,.analytics-choice,.analytics-settings"));const previous=outside.map(el=>el.inert);outside.forEach(el=>{el.inert=true;});
  const ctx=gsap.context(()=>{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
   gsap.fromTo(panel.current,{clipPath:"inset(0% 0% 100% 0%)",y:-15},{clipPath:"inset(0% 0% 0% 0%)",y:0,duration:.65,ease:"power4.inOut"});
   gsap.fromTo(backdrop.current,{opacity:0},{opacity:1,duration:.4});
   gsap.from(".menu-link-label",{yPercent:115,rotation:3,duration:.65,stagger:.045,delay:.15,ease:"power4.out",clearProps:"all"});
   gsap.from(".menu-secondary",{opacity:0,y:15,duration:.5,delay:.4,clearProps:"all"});
  }});
  panel.current?.querySelector<HTMLAnchorElement>("a")?.focus({preventScroll:true});
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape")close();if(e.key!=="Tab")return;const items=[button.current,...Array.from(panel.current?.querySelectorAll<HTMLElement>("a")||[])].filter(Boolean) as HTMLElement[];const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}};
  window.addEventListener("keydown",key);
  return()=>{ctx.revert();gsap.killTweensOf([panel.current,backdrop.current]);closing.current=false;outside.forEach((el,i)=>{el.inert=previous[i];});document.body.style.overflow=old;window.__lenis?.start();window.removeEventListener("keydown",key);button.current?.focus({preventScroll:true});};
 },[open,close]);
 return <header className={"editorial-header "+(home?"showcase-header ":"internal-header ")+(dark?"on-dark":"")+(open?" menu-open":"")} style={open?{backdropFilter:"none",WebkitBackdropFilter:"none"}:undefined}>
  <Link href="/" className="wordmark" aria-label="FLURZIHQ home" tabIndex={open?-1:0} onClick={()=>close(true)}><span className="hq-logo"><img src="/showcase/icon.webp" width="34" height="34" alt=""/>Flurzi<sup>HQ</sup></span></Link>
  <nav className="primary-links" aria-label="Main navigation">{links.map(l=><Link href={l.href} key={l.href} aria-current={path===l.href||path.startsWith(l.href+"/")?"page":undefined}>{l.label}</Link>)}</nav>
  {home && <Link className="hq-contact" href="/contact">Contact us <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11"/></svg></Link>}
  <button type="button" className="editorial-menu-button" ref={button} aria-expanded={open} aria-controls="site-menu" onClick={()=>open?close():setOpen(true)}><span>{open?"Close":"Menu"}</span><span className={open?"menu-bars expanded":"menu-bars"} aria-hidden="true"><i/><i/></span></button>
  {open&&<><div ref={backdrop} className="menu-backdrop" aria-hidden="true" onClick={()=>close()}/><div className="editorial-menu" id="site-menu" ref={panel} data-lenis-prevent>
   <nav aria-label="Expanded navigation">{[{href:"/",label:"Home"},...(home ? [...links, {href:"/contact", label:"Contact us"}] : [...links, ...SITE_LINKS.filter(l=>["/innovation","/partnerships"].includes(l.href))])].map(l=><Link key={l.href} href={l.href} onClick={()=>close(true)} aria-current={path===l.href?"page":undefined}><span className="menu-link-label">{l.label}</span><span className="menu-link-arrow" aria-hidden="true">↗</span></Link>)}</nav>
   <div className="menu-secondary"><div><p>Our ecosystem</p>{platforms.map(p=><Link href={"/products/"+p.slug} key={p.slug} onClick={()=>close(true)}>{p.name}</Link>)}<Link href="/dashboard" onClick={()=>close(true)} aria-current={path==="/dashboard"?"page":undefined}>Product analytics</Link></div><div>{!home && <Link href="/about#people" onClick={()=>close(true)}>Leadership and team ↗</Link>}<p>Contact</p><Link href="/contact" onClick={()=>close(true)}>Enquiry options ↗</Link><Link href="/faq" onClick={()=>close(true)}>FAQs ↗</Link></div></div>
  </div></>}
 </header>;
}
