"use client";
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';

const words=['Fear','Limits','Us','Rising','Zeal','Imprints'];
export default function FoundingPhilosophy(){
  const section=useRef<HTMLElement>(null);
  const [paused,setPaused]=useState(false);
  useEffect(()=>{
    const el=section.current!;
    const view=new IntersectionObserver(([entry])=>{
      el.classList.toggle('illuminated',entry.isIntersecting);
    },{rootMargin:'0px 0px -8% 0px'});
    view.observe(el);
    return ()=>view.disconnect();
  },[]);
  return <section ref={section} className="founding-philosophy" id="philosophy" aria-labelledby="philosophy-heading" data-paused={paused}>
    <svg className="silk" aria-hidden="true" viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice" fill="none">
      <defs><linearGradient id="weave"><stop stopColor="#3376ff" stopOpacity="0"/><stop offset=".54" stopColor="#397bfa"/><stop offset=".82" stopColor="#b6f7ff"/><stop offset="1" stopColor="#a7e75f"/></linearGradient></defs>
      {Array.from({length:32},(_,i)=><path key={i} d={`M-90 ${440+i*4} C320 ${50+i*15} 475 ${590-i*18} 694 ${210-i*4} S930 ${185+i*11} 1080 38`} stroke="url(#weave)" strokeWidth=".95" pathLength="100" style={{animationDelay:-i*.065+'s'}}/>)}
    </svg>
    <p className="corporate-eyebrow">The meaning of FLURZI</p>
    <button className="silk-toggle" onClick={()=>setPaused(!paused)} aria-label={paused?'Play philosophy animation':'Pause philosophy animation'}>{paused?'▶':'Ⅱ'}</button>
    <h2 id="philosophy-heading">Fear Limits Us,<br/><em>Rising Zeal Imprints.</em></h2>
    <div className="philosophy-letters">{words.map((word,i)=><div key={word} style={{'--beat':i*.14+'s'} as React.CSSProperties}><strong aria-hidden="true">{word[0]}</strong><span>{word}</span></div>)}</div>
    <p>Our name expresses a belief that fear can hold us back and that what we do with our ambition leaves a mark. At Flurzi, that starts with an everyday question. What could we make easier for someone at work, a reader following a story or friends playing together?</p>
    <Link className="corporate-link" href="/products">Explore the products ↗</Link>
  </section>
}
