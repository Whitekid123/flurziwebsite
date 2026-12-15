const scenes = {
  about: "london",
  products: "orbit",
  innovation: "workflow",
  partnerships: "partners",
  contact: "sea",
  faq: "records",
  testing: "review",
  policy: "technology",
  services: "technology",
  newsroom: "london",
};

export type PageArtKind = keyof typeof scenes;

export default function PageHeroArt({kind}: {kind: PageArtKind}) {
  return <HeroScene src={`/showcase/${scenes[kind]}.webp`} kind={kind} />;
}

export function HeroScene({src, kind}: {src: string; kind: string}) {
  return (
    <div className={`hero-scene scene-${kind}`} aria-hidden="true">
      <div className="scene-depth">
        <img src={src} alt="" fetchPriority="high" decoding="async" />
      </div>
      {kind === "flurzi360" && <div className="scene-gem"><span /></div>}
    </div>
  );
}
