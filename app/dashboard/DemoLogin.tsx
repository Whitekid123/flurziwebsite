"use client";

import { useActionState, useEffect, type ReactNode } from "react";
import AnalyticsDashboard, { type DashboardProduct } from "./AnalyticsDashboard";

type DemoResult = DashboardProduct[] | null | undefined;

export default function DemoLogin({ brand, openDemo }: {
  brand: ReactNode;
  openDemo: (form: FormData) => Promise<DashboardProduct[] | null>;
}) {
  const [products, submit, pending] = useActionState(
    async (_previous: DemoResult, form: FormData): Promise<DemoResult> => openDemo(form),
    undefined,
  );

  useEffect(() => {
    if (!products) return;
    const expiry = window.setTimeout(() => window.location.reload(), 30 * 60_000);
    return () => window.clearTimeout(expiry);
  }, [products]);

  if (products) return (
    <div className="insights">
      <header>{brand}<button onClick={() => window.location.reload()}>Sign out</button></header>
      <AnalyticsDashboard products={products} demoOnly />
    </div>
  );

  return (
    <div className="insights access">
      <form action={submit}>
        {brand}
        <h1>HQ Command Center</h1>
        <label htmlFor="password">Demo password</label>
        <input id="password" type="password" name="password" required maxLength={256} autoComplete="current-password" />
        {products === null && <p role="alert">Check your password or try again in a minute.</p>}
        <button disabled={pending}>{pending ? "Signing in…" : "Sign in →"}</button>
      </form>
    </div>
  );
}
