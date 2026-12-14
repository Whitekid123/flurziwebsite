"use client";

import { Flight, Loop } from "./Motion";
import { useEffect, useRef, useState } from "react";

export function Horizon() {
  const [paused, setPaused] = useState(false);
  const sky = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = sky.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    for (let star = 0; star < 320; star++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const radius = Math.random() ** 3 * 1.25 + .32;
      context.fillStyle = 'rgba(199,224,255,' + (.2 + Math.random() * .65) + ')';
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }, []);

  return <>
    <div className="horizon-art" data-paused={paused} aria-hidden="true">
      <canvas ref={sky} width="1800" height="650" />
      <div className="floating-mark">
        <img src="/showcase/mark.webp" alt="" fetchPriority="high" />
        <span className="cut-crystal" />
      </div>
    </div>
    <button className="motion-toggle" onClick={() => setPaused(!paused)}
      aria-label={paused ? "Play animation" : "Pause animation"}>
      <svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true">
        <path d={paused ? "M5 3v14l11-7z" : "M5 3h3v14H5zm7 0h3v14h-3z"}/>
      </svg>
    </button>
  </>;
}

export function Preview() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  return <>
    <button className="film-open" onClick={() => {
      dialog.current?.showModal();
      video.current?.play().catch(() => {});
    }}>
      <svg viewBox="0 0 14 14" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M2 1v12l10-6z"/></svg>
      Watch preview
    </button>
    <dialog ref={dialog} aria-label="EndNovel app preview" onClose={() => video.current?.pause()}
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <video ref={video} src="/showcase/endnovel.mp4" controls playsInline muted preload="none" />
      <button aria-label="Close preview" onClick={() => dialog.current?.close()}>×</button>
    </dialog>
  </>;
}

const slides = [
  { name: "Flurzi HQ", title: "Apps for work,", accent: "stories and play.", image: "/showcase/orbit.webp",
    copy: "Manage your team with Flurzi360, discover your next read on EndNovel or play online with FlurziRush.", href: "#products", action: "Explore products" },
  { name: "FlurziRush", title: "Your browser,", accent: "your arcade.", image: "/showcase/rush.webp",
    copy: "Race a friend, try a new sport or solve a puzzle. Play on the web without a download.", href: "#rush", action: "Explore FlurziRush" },
  { name: "EndNovel", title: "A world in", accent: "every story.", image: "/flagship/assets/endnovel-art.webp",
    copy: "Read a new series or listen to a story on the move.", href: "#novel", action: "Explore EndNovel" },
  { name: "Flurzi360", title: "HR records,", accent: "in one place.", image: "/showcase/workflow.webp",
    copy: "Keep employee records, sponsorship documents and compliance checks connected.", href: "#work", action: "Explore Flurzi360" },
];

function Orbit() {
  const routes = [
    "M18 598 Q385 -110 798 482",
    "M260 560 Q595 125 940 500",
    "M393 647 Q635 285 798 482",
    "M18 598 Q423 310 940 500",
  ];
  return <svg className="routes" viewBox="0 0 960 760" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="trail">
        <stop stopColor="#b4ddff" stopOpacity=".08"/>
        <stop offset=".68" stopColor="#b4ddff" stopOpacity=".68"/>
        <stop offset="1" stopColor="white" stopOpacity=".15"/>
      </linearGradient>
    </defs>
    {routes.map((path,i) => <g key={path}>
      <path d={path} stroke="url(#trail)" />
      <path className="light-trail" d={path} stroke="#c7edff" strokeWidth="2" pathLength="100"
        style={{animationDelay: -i * 2.3 + "s", animationDuration: (7 + i) + "s"}} />
    </g>)}
    {[[798,482],[260,560],[393,647],[940,500]].map(([x,y],i) =>
      <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
        <circle r="4" fill="#fff" className="beacon"/>
        <circle r="12" stroke="#b1dfff" className="pulse" style={{animationDelay:-i + "s"}}/>
      </g>)}
  </svg>;
}

export function Opening() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<{clientX:number; clientY:number} | null>(null);
  function move(step: number) {
    setIndex(current => (current + step + slides.length) % slides.length);
  }
  return <section className="opening" data-paused={paused}
    onTouchStart={event => { touchStart.current = event.touches[0]; }}
    onTouchEnd={event => {
      if (touchStart.current === null) return;
      const delta = event.changedTouches[0].clientX - touchStart.current.clientX;
      const vertical = event.changedTouches[0].clientY - touchStart.current.clientY;
      if (Math.abs(delta) > Math.max(65, Math.abs(vertical))) move(delta < 0 ? 1 : -1);
      touchStart.current = null;
    }}
    aria-label="Flurzi highlights" aria-roledescription="carousel">
    <img key={slide.image} className="scene" src={slide.image} fetchPriority="high" alt="" />
    {index === 0 && <><Flight paused={paused}/><Orbit /></>}
    {index === 2 && <Loop />}
    <div className="opening-copy" key={slide.name} aria-live="polite">
      <h1>{slide.title} <br/><em>{slide.accent}</em></h1>
      <p>{slide.copy}</p>
      <div className="hero-links">
        <a className="pill" href={slide.href}>{slide.action}</a>
        <a href="#company" className="story-link">Our story</a>
      </div>
    </div>
    <div className="slide-controls">
      <a className="scroll-cue-link" href="#company" aria-label="Scroll to the company story">
        <span aria-hidden="true" />Scroll to explore
      </a>
      <div className="slide-list">
        {slides.map(({name}, i) => <button key={name} aria-pressed={i === index}
          onClick={() => setIndex(i)}>{name}</button>)}
      </div>
      <div className="slide-arrows">
        {index === 0 && <button className="orbit-toggle" onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play orbital animation" : "Pause orbital animation"}>
          <svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M5 3v14l11-7z" : "M5 3h3v14H5zm7 0h3v14h-3z"}/>
          </svg>
        </button>}
        {[-1, 1].map(step => <button key={step} aria-label={step < 0 ? "Previous highlight" : "Next highlight"}
          onClick={() => move(step)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" style={{transform:step < 0 ? "rotate(180deg)" : undefined}}>
            <path d="M3 12h17m-7-7 7 7-7 7"/>
          </svg>
        </button>)}
      </div>
    </div>
  </section>;
}

const workflows = [
  ["Employee records", "Keep each person’s employment details and documents together, ready for the next change in role.", "records"],
  ["Compliance reminders", "Track document expiry dates and see which records need attention before a deadline.", "workflow"],
  ["Audit preparation", "Bring supporting evidence together and export records for review.", "review"],
];

export function Workforce() {
  const [active, setActive] = useState(0);
  return <section id="work" className="work-chapter">
    <div className="work-image"><img key={active} src={"/showcase/" + workflows[active][2] + ".webp"} loading="lazy" alt="" /></div>
    <div className="chapter-copy">
      <span className="caption">Flurzi360</span>
      <h2>Your workforce,<br/><em>in view.</em></h2>
      <div className="work-choices">
        {workflows.map(([title,body],i) => <div key={title}>
          <button onClick={() => setActive(i)} aria-expanded={i === active} aria-disabled={i === active}
            aria-controls={"workflow-" + i}>{title}<span aria-hidden="true">{i === active ? "−" : "+"}</span></button>
          <p id={"workflow-" + i} hidden={active !== i}>{body}</p>
        </div>)}
      </div>
      <a className="text-link" data-conversion="platform_access" data-platform="flurzi360" href="https://flurzi360.com/">Visit Flurzi360</a>
    </div>
  </section>;
}

type DirectoryItem = Pick<import("@/lib/site-content").Platform, "slug" | "name" | "category" | "status" | "stage">;

export function Directory({items}: {items: DirectoryItem[]}) {
  const [filter, setFilter] = useState("All platforms");
  const live = (item: DirectoryItem) => item.stage === "operational" || item.stage === "expansion";
  const visible = items.filter(item => filter === "All platforms" || (filter === "Live") === live(item));
  return <section className="platform-index" id="all-platforms">
    <div>
      <h2>Seven <em>platforms.</em></h2>
      <div className="filters" role="group" aria-label="Filter by availability">
        {["All platforms", "Live", "Coming up"].map(label =>
          <button key={label} aria-pressed={label === filter} onClick={() => setFilter(label)}>{label}</button>)}
      </div>
    </div>
    <div aria-live="polite">
      {visible.map(item => <a key={item.slug} href={"/products/" + item.slug}>
        <strong>{item.name}</strong><span>{item.category}</span>
        <small data-live={live(item)}>{live(item) ? "Live" : item.status}</small>
      </a>)}
    </div>
  </section>;
}

const books = [
  ["lunar-heiress", "Lunar Heiress", "Romance"],
  ["the-last-library-under-dawn", "The Last Library Under Dawn", "Fantasy"],
  ["system-atlas", "System Atlas", "LitRPG"],
  ["clock", "The Clockwork Saint", "Steampunk"],
  ["neon", "Neon Crown of the Empty Sea", "Science fiction"],
];

export function Shelf() {
  const [selected, setSelected] = useState(1);
  return <div className="collection">
    <h2>Featured <em>stories.</em></h2>
    <div className="books" role="group" aria-label="Featured books">
      {books.map(([slug,title], index) => {
        const slot = (index - selected + books.length) % books.length;
        return <button key={slug} data-slot={["centre","right","far-right","far-left","left"][slot]} aria-pressed={index === selected}
          onClick={() => setSelected(index)}>
          <img loading="lazy" src={"/showcase/" + slug + ".webp"} alt={title} />
        </button>;
      })}
    </div>
    <div className="book-nav">
      <button aria-label="Previous book" onClick={() => setSelected((selected+books.length-1)%books.length)}>←</button>
      <div className="shelf-label" aria-live="polite">{books[selected][1]} · {books[selected][2]}</div>
      <button aria-label="Next book" onClick={() => setSelected((selected+1)%books.length)}>→</button>
    </div>
  </div>;
}
