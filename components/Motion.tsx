"use client";

import { useEffect, useRef, useState } from "react";

export function Loop({phone = false}: {phone?: boolean}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const file = phone ? "android" : "story";
  useEffect(() => {
    const el = ref.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const update = () => {
      if (!inView || paused || document.hidden || reduce.matches) return el.pause();
      if (!el.hasAttribute("src")) el.src = "/showcase/" + file + ".mp4";
      el.play().catch(error => { if (error.name === "NotAllowedError") setPaused(true); });
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(el);
    reduce.addEventListener("change",update);
    document.addEventListener("visibilitychange",update);
    return () => {
      el.pause();
      observer.disconnect();
      reduce.removeEventListener("change",update);
      document.removeEventListener("visibilitychange",update);
    };
  },[paused,file]);
  return <div className={phone ? "reader-film" : "story-film"}>
    <video ref={ref} loop muted playsInline aria-hidden="true"
      poster={phone ? "/showcase/phone.webp" : "/flagship/assets/endnovel-art.webp"} />
    <button className="motion-toggle" onClick={() => setPaused(!paused)}
      aria-label={(paused ? "Play " : "Pause ") + (phone ? "reader preview" : "book animation")}>
      <svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true">
        <path d={paused ? "M5 3v14l11-7z" : "M5 3h3v14H5zm7 0h3v14h-3z"}/>
      </svg>
    </button>
  </div>;
}

// Project a field of lights from a vanishing point. Keep the canvas dormant offscreen.
export function Flight({race=false,paused=false}:{race?:boolean; paused?:boolean}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx || paused) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, visible = false, elapsed = 0, previous = 0;
    const particles = Array.from({length:race ? 115 : 420},(_,i) => {
      const angle = Math.random()*Math.PI*2;
      const radius = Math.random()*.54+.015;
      return {x:Math.cos(angle)*radius,y:Math.sin(angle)*radius*(race ? .45:.8),
        z:Math.random(), speed:.6+Math.random(), color:race ? ["#68eaff","#ff8842","#927bff"][i%3] : "#b9dcff"};
    });
    function draw(time:number) {
      if (!ctx) return;
      const dt = Math.min(.045,(time-previous)/1000);
      previous = time;
      elapsed += dt;
      const w = canvas.width, h = canvas.height;
      const burst = race ? 0 : Math.pow(Math.max(0,1-elapsed/2.4),3);
      ctx.clearRect(0,0,w,h);
      const cx = w*(race ? .54:.71), cy = h*(race ? .45:.36);
      for(const p of particles) {
        p.z -= dt*p.speed*(race ? .46:.048+burst*1.3);
        if(p.z<.04) p.z+=1;
        const dx = p.x*w/p.z, dy=p.y*h/p.z;
        const x = cx+dx, y=cy+dy;
        if(x<0||x>w||y<0||y>h) continue;
        const length = race ? .16 : burst*.19+.002;
        ctx.globalAlpha = Math.min(1,(1.04-p.z)*1.5)*(race ? .85:.62);
        ctx.lineWidth = Math.min(3,.68/p.z);
        ctx.strokeStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(x-dx*length,y-dy*length);
        ctx.lineTo(x+1,y);
        ctx.stroke();
      }
      frame=requestAnimationFrame(draw);
    }
    function update() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !reduce.matches) {
        previous=performance.now();
        frame=requestAnimationFrame(draw);
      } else if(reduce.matches) ctx?.clearRect(0,0,canvas.width,canvas.height);
    }
    const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
    observer.observe(canvas);
    document.addEventListener("visibilitychange",update);
    reduce.addEventListener("change",update);
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange",update);
      reduce.removeEventListener("change",update);
    };
  },[race,paused]);
  return <canvas aria-hidden="true" className="flight" width="1440" height="850" ref={ref}/>;
}

export function Race() {
  const [paused,setPaused] = useState(false);
  return <>
    <Flight race paused={paused}/>
    <button className="motion-toggle" onClick={()=>setPaused(!paused)}
      aria-label={paused ? "Play racing lights" : "Pause racing lights"}>{paused ? "▶" : "Ⅱ"}</button>
  </>;
}

export function Emblem(){
  const ref=useRef<HTMLCanvasElement>(null);
  const [ready,setReady]=useState(false);
  const [activated,setActivated]=useState(false);
  useEffect(()=>{
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup:(()=>void)|undefined;
    let revision=0;
    function update(){
      const version=++revision;
      cleanup?.();
      cleanup=undefined;
      setReady(false);
      if(reduce.matches || (!activated && matchMedia("(max-width:760px)").matches)) return;
      import("./emblem").then(({mountEmblem})=>{
        if(version!==revision||!ref.current) return;
        cleanup=mountEmblem(ref.current);
        setReady(true);
      }).catch(()=>setReady(false));
    }
    update();
    reduce.addEventListener("change",update);
    return ()=>{revision++;cleanup?.();reduce.removeEventListener("change",update)};
  },[activated]);
  return <button className="emblem" aria-label="Spin the Flurzi logo" data-ready={ready} onClick={()=>setActivated(true)}>
    <span className="still-mark" aria-hidden="true"><img src="/showcase/mark.webp" alt="" /><span className="cut-crystal"/></span>
    <canvas ref={ref} />
  </button>;
}

export function CrystalPanel() {
  const [paused,setPaused] = useState(false);
  return <div className="crystal-panel" data-paused={paused}>
    <a href="#work">
      <div className="crystal-stage" aria-hidden="true">
        <div className="crystal-shadow" />
        <div className="crystal-ring" />
        <div className="crystal-hop">
          <svg viewBox="70 70 346 330">
            <defs>
              <clipPath id="flurzi360-outline">
                <path clipRule="evenodd" d="M72 236 110 138 188 71 326 84 414 171 414 296 353 366 304 396 170 398 148 385 84 321Z M173 226 199 285 274 341 332 315 319 194 295 148 236 169Z" />
              </clipPath>
            </defs>
            <image href="/media/flurzi360-mark.webp" width="480" height="480" clipPath="url(#flurzi360-outline)" />
          </svg>
        </div>
      </div>
      <span>Flurzi360</span>
    </a>
    <button className="motion-toggle" onClick={()=>setPaused(!paused)}
      aria-label={paused ? "Play crystal animation" : "Pause crystal animation"}>
      <svg viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true">
        <path d={paused ? "M5 3v14l11-7z" : "M5 3h3v14H5zm7 0h3v14h-3z"}/>
      </svg>
    </button>
  </div>;
}
