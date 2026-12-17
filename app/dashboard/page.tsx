import type { Metadata } from "next";
import { platforms } from "@/lib/site-content";
import { productIds } from "@/lib/hq-analytics";
import AnalyticsDashboard, { type DashboardProduct } from "./AnalyticsDashboard";
import { redirect } from "next/navigation";
import { authenticate, clearSession, hasSession, demoEnabled, verifyDemo } from "@/lib/hq-session";
import DemoLogin from "./DemoLogin";
import "./dashboard.css";

export const metadata: Metadata = {
  title: "HQ Command Center",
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

async function openDemo(form: FormData) {
  "use server";
  const password = form.get("password");
  if (typeof password !== "string" || !await verifyDemo(password)) return null;
  return products.map(product => ({
    ...product,
    links: product.links.filter(link => link.label === "Website" || link.label.startsWith("Download")),
  }));
}

async function login(form: FormData) {
  "use server";
  const password = form.get("password");
  if (typeof password !== "string" || !await authenticate(password)) redirect("/dashboard?retry=1");
  redirect("/dashboard");
}

async function logout() {
  "use server";
  await clearSession();
  redirect("/dashboard");
}

export default async function DashboardPage({ searchParams }: {
  searchParams: Promise<{ retry?: string }>;
}) {
  const signedIn = await hasSession();
  const retry = (await searchParams).retry;
  const brand = <a className="hq-brand" href="/"><img src="/showcase/icon.webp" alt="" width="34" height="34" />Flurzi<sup>HQ</sup></a>;
  if (!signedIn && demoEnabled()) return <DemoLogin brand={brand} openDemo={openDemo} />;
  if (!signedIn) return (
    <div className="insights access">
      <form action={login}>
        {brand}
        <h1>Staff sign-in</h1>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required maxLength={256} autoComplete="current-password" />
        {retry && <p role="alert">Unable to sign in. Check your password or try again in a minute.</p>}
        <button>Sign in →</button>
      </form>
    </div>
  );
  return (
    <div className="insights">
      <header>{brand}<form action={logout}><button>Sign out</button></form></header>
      <AnalyticsDashboard products={products} />
    </div>
  );
}
