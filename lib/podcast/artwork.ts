import artwork from './artwork.json';
// Bundled copies keep the initial catalogue available during a publisher outage.
// New artwork URLs continue to use automatic Next.js image optimisation.
export function artworkSrc(url:string){return (artwork as Record<string,string>)[url] || url;}
