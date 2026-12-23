import type {Metadata,Viewport} from "next";
import { siteOrigin } from "@/lib/site-url";
import localFont from "next/font/local";
import "./globals.css";
import "./hq-tokens.css";
import "./hq-chrome.css";
import "./hq-home.css";
import "./hq-hero.css";
import "./hq-sections.css";
import "./hq-art-direction.css";
import "./cinema-subpages.css";
import "./corporate-system.css";
import "./internal-design.css";
import AnalyticsConsent from "@/components/AnalyticsConsent";
import SmoothScroll from "@/components/SmoothScroll";
import SiteMotion from "@/components/SiteMotion";
import PageMotion from "@/components/PageMotion";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
const interTight=localFont({src:"../public/fonts/inter-tight-latin.woff2",weight:"100 900",style:"normal",variable:"--font-inter-tight",display:"swap",fallback:["Arial"]});
export const metadata:Metadata={
 title:{default:"Flurzi HQ | UK Software Company",template:"%s | Flurzi HQ"},
 description:"FLURZIHQ is the Flurzi headquarters — the parent company developing and managing digital platforms across workforce technology, commerce, financial commitments, entertainment and intelligent systems.",
 verification:{google:process.env.GOOGLE_SITE_VERIFICATION},
 metadataBase:new URL(siteOrigin),
 openGraph:{type:"website",siteName:"Flurzi HQ",locale:"en_GB",images:[{url:"/showcase/share.jpg",width:1200,height:630,alt:"Flurzi HQ — Apps for work, stories and play"}]},
 twitter:{card:"summary_large_image",images:["/showcase/share.jpg"]},
 robots:process.env.VERCEL_ENV==="preview"?{index:false,follow:false}:{index:true,follow:true},
};
export const viewport:Viewport={themeColor:"#0e141a",colorScheme:"light"};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en-GB" className={interTight.variable}><head><link rel="preload" href="/fonts/manrope.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" href="/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/></head><body><SmoothScroll/><div className="studio-site"><a href="#main" className="editorial-skip">Skip to content</a><SiteHeader/><main id="main">{children}</main><SiteFooter/><AnalyticsConsent canonical={siteOrigin}/><SiteMotion/><PageMotion/></div></body></html>;
}
