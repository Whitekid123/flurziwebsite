"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
/** Separate cinematic motion vocabulary for secondary pages. Homepage remains untouched. */
export default function PageMotion(){
  const pathname=usePathname();
  useEffect(()=>{
    const root=document.querySelector<HTMLElement>(".cinema-page,.press,.corporate-page");
    if(!root)return;
    const media=gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)",()=>{
      const ctx=gsap.context(()=>{
        const intro=root.querySelector<HTMLElement>(".hq-page-intro,.hq-product-intro,.corporate-hero,.press > header");
        if(intro){
          const targets=intro.querySelectorAll<HTMLElement>("small,.corporate-eyebrow,.hq-eyebrow,h1,:scope > p,.hq-product-intro-bottom,.hq-detail-actions,.hq-back-link");
          gsap.fromTo(targets,{y:45,opacity:0,filter:"blur(4px)"},{y:0,opacity:1,filter:"blur(0px)",duration:1.15,stagger:.13,ease:"power4.out",clearProps:"all",delay:.12});
        }
        const depth=root.querySelector<HTMLElement>(".hero-scene:not(.scene-cinema) .scene-depth");
        if(depth && intro){
          gsap.fromTo(depth,{yPercent:0},{yPercent:16,ease:"none",
            scrollTrigger:{trigger:intro,start:"top top",end:"bottom top",scrub:true}});
        }
        root.querySelectorAll<HTMLElement>("[data-cinema-chapter]").forEach(chapter=>{
          const lines=chapter.querySelectorAll<HTMLElement>(".cinema-interlude-lines > span");
          gsap.fromTo(lines,{yPercent:100,opacity:.1},{yPercent:0,opacity:1,stagger:.12,ease:"none",scrollTrigger:{trigger:chapter,start:"top 83%",end:"center 40%",scrub:true}});
        });
        root.querySelectorAll<HTMLElement>(".bulletins>a,.press-split,.episode-card,.hq-platform-row,.hq-scope-grid article,.hq-opportunity-grid article,.hq-company-person,.hq-company-timeline li,.hq-stage-guide dl>div,.hq-direction-platforms article,.hq-faq-group,.hq-policy-content section,.hq-innovation-direction,.hq-mission-grid article").forEach(item=>{
          gsap.fromTo(item,{y:46},{y:0,opacity:1,duration:.95,ease:"power3.out",clearProps:"all",scrollTrigger:{trigger:item,start:"top 92%",once:true}});
        });

        // Each platform illustrates its own subject when its preview enters view.
        const visual=root.querySelector<HTMLElement>(".hq-detail-visual .hq-visual");
        if(visual){
          const reveal=(selector:string,from:gsap.TweenVars,to:gsap.TweenVars={})=>{
            const elements=visual.querySelectorAll(selector);
            if(elements.length)gsap.fromTo(elements,from,{duration:1.15,stagger:.13,ease:"power3.out",
              ...to,scrollTrigger:{trigger:visual,start:"top 85%",once:true},clearProps:"transform,clipPath"});
          };
          reveal(".hq-reader-lines i",{scaleX:.12,transformOrigin:"left"},{scaleX:1});
          reveal(".hq-meter i",{scaleX:0,transformOrigin:"left"},{scaleX:1,duration:1.6});
          reveal("tbody tr",{x:38},{x:0});
          reveal(".hq-pill",{scale:.88},{scale:1,ease:"back.out(1.4)"});
          reveal(".hq-visual-check li",{x:-34},{x:0});
          reveal(".hq-shelf-rows i",{x:65},{x:0});
          reveal(".hq-visual-shelf img",{rotation:-6,y:30},{rotation:0,y:0});
          reveal(".hq-visual-cinema .hq-poster",{rotationY:-70,transformPerspective:700},{rotationY:0});
          reveal(".hq-visual-diagram rect",{scale:.85,transformOrigin:"center"},{scale:1});
          visual.querySelectorAll("svg line").forEach(line=>{
            gsap.fromTo(line,{strokeDasharray:130,strokeDashoffset:130},{strokeDashoffset:0,duration:1.5,
              scrollTrigger:{trigger:visual,start:"top 80%",once:true}});
          });
        }
        root.querySelectorAll<HTMLElement>("section > h2,.hq-section-heading h2,.hq-detail-overview h2,.hq-journey-section h2,.hq-intro-statement h2").forEach(heading=>{
          gsap.fromTo(heading,{y:28},{y:0,duration:.9,ease:"power3.out",clearProps:"transform",
            scrollTrigger:{trigger:heading,start:"top 93%",once:true}});
        });
        root.querySelectorAll<HTMLElement>(".hq-person-portrait,.hq-brand-figure").forEach(frame=>{
          gsap.fromTo(frame,{clipPath:"inset(8% 0 8% 0)"},{clipPath:"inset(0% 0 0% 0)",duration:1.2,
            ease:"power3.inOut",clearProps:"clipPath",scrollTrigger:{trigger:frame,start:"top 90%",once:true}});
        });
        root.querySelectorAll<HTMLElement>("[data-cinema-photo]").forEach(item=>{
          const image=item.querySelector<HTMLElement>("img");
          if(image && window.matchMedia("(min-width: 700px)").matches){
            gsap.fromTo(image,{yPercent:-6,scale:1.08},{yPercent:6,scale:1.08,ease:"none",scrollTrigger:{trigger:item,start:"top bottom",end:"bottom top",scrub:true}});
          }
        });
      },root);
      return()=>ctx.revert();
    });
    let cancelled=false;
    document.fonts.ready.then(()=>{if(!cancelled)ScrollTrigger.refresh();});
    return()=>{cancelled=true;media.revert();};
  },[pathname]);
  return null;
}
