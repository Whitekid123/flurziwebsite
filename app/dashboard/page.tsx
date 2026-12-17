import type { Metadata } from "next";
import { platforms } from "@/lib/site-content";
import { productIds } from "@/lib/hq-analytics";
import AnalyticsDashboard, { type DashboardProduct } from "./AnalyticsDashboard";
import styles from "./dashboard.module.css";

export const metadata: Metadata = {
  title: "Product analytics",
  robots: { index: false, follow: false },
};

const productLinks = {
  flurzirush: {
    label: "Browser gaming",
    admin: { label: "Admin demo", url: "https://flurzirush-admin.vercel.app/" },
  },
  endnovel: {
    label: "Reading & audio",
    admin: { label: "Admin console", url: "https://endnovel-admin.vercel.app/" },
  },
  flurzi360: {
    label: "Workforce software",
    website: "https://flurzi360.com/",
  },
} as const;

const products: DashboardProduct[] = productIds.map((id) => {
  const product = platforms.find(({ slug }) => slug === id);
  if (!product) throw new Error(`Missing HQ platform: ${id}`);

  const links = productLinks[id];
  return {
    id,
    name: product.name,
    label: links.label,
    links: [
      { label: "Website", url: "website" in links ? links.website : product.url },
      ...("admin" in links ? [links.admin] : []),
      ...(product.loginUrl ? [{ label: "Workspace sign-in", url: product.loginUrl }] : []),
      ...(product.downloads ?? []),
    ],
  };
});

export default function DashboardPage() {
  return (
    <div className={styles.dashboard}>
      <div className={styles.hero}>
        <div className={styles.shell}>
          <p className={styles.eyebrow}>Flurzi HQ / Dashboard</p>
          <h1>Product analytics</h1>
          <p className={styles.intro}>Track audience, engagement and growth across your products.</p>
        </div>
      </div>
      <AnalyticsDashboard products={products} />
    </div>
  );
}
