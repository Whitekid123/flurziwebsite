"use client";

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
