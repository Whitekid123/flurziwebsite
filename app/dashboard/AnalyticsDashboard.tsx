"use client";

import { useEffect, useState } from "react";
import {
  analyticsPeriods,
  analyticsPlatforms,
  detailMetrics,
  headlineMetrics,
  parseAnalyticsResponse,
  type AnalyticsPeriod,
  type AnalyticsPlatform,
  type AnalyticsResponse,
  type ProductAnalytics,
  type ProductId,
} from "@/lib/hq-analytics";
import styles from "./dashboard.module.css";

export type DashboardProduct = {
  id: ProductId;
  name: string;
  label: string;
  links: { label: string; url: string }[];
};

const periods = { day: "Daily", week: "Weekly", month: "Monthly" };
const platforms = { all: "All platforms", web: "Web", ios: "iOS", android: "Android" };
const counts = new Intl.NumberFormat("en-GB");
const percentages = new Intl.NumberFormat("en-GB", { style: "percent", maximumFractionDigits: 1 });
const growth = new Intl.NumberFormat("en-GB", {
  style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero",
});
const updatedAt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", dateStyle: "medium", timeStyle: "short",
});
const refreshInterval = 5 * 60 * 1000;

type Connection = "loading" | "ready" | "refreshing" | "unconnected" | "restricted" | "error";
const messages: Record<Connection, string> = {
  loading: "Checking analytics…",
  ready: "Updates automatically every 5 minutes.",
  refreshing: "Refreshing analytics…",
  unconnected: "Analytics sources haven’t been connected yet.",
  restricted: "Sign in with an authorised Flurzi HQ account to view analytics.",
  error: "Analytics could not be refreshed. Try again or wait for the next update.",
};

function MetricValue({ value, format }: {
  value: number | null | undefined;
  format: "count" | "rate" | "growth";
}) {
  if (value === null || value === undefined) {
    return <span className={styles.missing}><span aria-hidden="true">—</span><span className="sr-only">Unavailable</span></span>;
  }
  return (format === "count" ? counts : format === "rate" ? percentages : growth).format(value);
}

function Breakdown({ title, rows }: {
  title: string;
  rows: ProductAnalytics["trafficSources"] | undefined;
}) {
  return (
    <section className={styles.breakdown}>
      <h4>{title}</h4>
      {rows == null ? <p>Data unavailable</p> : rows.length === 0 ? <p>No activity recorded</p> :
        <ul>
          {rows.slice(0, 5).map(({ label, share }, index) => (
            <li key={`${label}-${index}`}>
              <span>{label}</span><span>{percentages.format(share)}</span>
              <progress aria-hidden="true" value={share} max={1} />
            </li>
          ))}
        </ul>}
    </section>
  );
}

function ProductCard({ product, analytics, connection }: {
  product: DashboardProduct;
  analytics: ProductAnalytics | undefined;
  connection: Connection;
}) {
  const status = analytics?.status ?? "unavailable";
  const statusLabel = analytics ? { current: "Up to date", delayed: "Delayed", unavailable: "Data unavailable" }[status]
    : connection === "loading" ? "Checking data" : connection === "unconnected" ? "Awaiting connection" : "Data unavailable";
  const metrics = status === "unavailable" ? undefined : analytics?.metrics;

  return (
    <article className={styles.card} data-product={product.id} aria-labelledby={product.id}>
      <div className={styles.cardHeader}>
        <p>{product.label}</p>
        <span className={styles.status} data-status={status}>{statusLabel}</span>
        <h3 id={product.id}>{product.name}</h3>
        {analytics?.asOf && <p>Data through <time dateTime={analytics.asOf}>{updatedAt.format(new Date(analytics.asOf))} UTC</time></p>}
      </div>
      <dl className={styles.headlines}>
        {headlineMetrics.map(([key, label]) => (
          <div key={key}><dt>{label}</dt><dd><MetricValue value={metrics?.[key]} format="count" /></dd></div>
        ))}
      </dl>
      <details className={styles.details}>
        <summary>Traffic, engagement & growth</summary>
        <dl className={styles.detailMetrics}>
          {detailMetrics.map(([key, label, format]) => (
            <div key={key}><dt>{label}</dt><dd><MetricValue value={metrics?.[key]} format={format} /></dd></div>
          ))}
        </dl>
        <Breakdown title="Traffic sources" rows={metrics && analytics?.trafficSources} />
        <Breakdown title="Top countries" rows={metrics && analytics?.countries} />
      </details>
      <nav className={styles.productLinks} aria-label={`${product.name} links`}>
        {product.links.map(({ label, url }) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {label} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </nav>
    </article>
  );
}

function ProductOverview({ products, period, platform }: {
  products: DashboardProduct[];
  period: AnalyticsPeriod;
  platform: AnalyticsPlatform;
}) {
  const [connection, setConnection] = useState<Connection>("loading");
  const [data, setData] = useState<AnalyticsResponse>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let nextRefresh: number;

    async function refresh() {
      setConnection((current) => current === "loading" ? current : "refreshing");
      try {
        const params = new URLSearchParams({ period, platform });
        const response = await fetch(`/api/hq/analytics?${params}`, {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]),
        });
        if (controller.signal.aborted) return;
        if ([401, 403, 404, 501].includes(response.status)) {
          setData(undefined);
          setConnection(response.status === 401 || response.status === 403 ? "restricted" : "unconnected");
          return;
        }
        if (!response.ok) throw new Error("Analytics request failed");
        const result = parseAnalyticsResponse(await response.json());
        if (controller.signal.aborted) return;
        setData(result);
        setConnection("ready");
      } catch {
        if (!controller.signal.aborted) setConnection("error");
      } finally {
        if (!controller.signal.aborted) nextRefresh = window.setTimeout(refresh, refreshInterval);
      }
    }

    void refresh();
    return () => {
      controller.abort();
      window.clearTimeout(nextRefresh);
    };
  }, [attempt, period, platform]);

  return (
    <>
      <div className={styles.connection}>
        <p role="status">
          {messages[connection]} {connection === "error" && data ? "Showing the last successful update." : ""}
        </p>
        <button type="button" disabled={connection === "loading" || connection === "refreshing"}
          onClick={() => setAttempt((current) => current + 1)}>
          <span aria-hidden="true">↻</span> Refresh
        </button>
      </div>
      <div className={styles.cards}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} connection={connection}
            analytics={data?.products.find(({ id }) => id === product.id)} />
        ))}
      </div>
    </>
  );
}

export default function AnalyticsDashboard({ products }: { products: DashboardProduct[] }) {
  const [period, setPeriod] = useState<AnalyticsPeriod>("week");
  const [platform, setPlatform] = useState<AnalyticsPlatform>("all");

  return (
    <section className={`${styles.shell} ${styles.overview}`} aria-labelledby="overview-heading">
      <div className={styles.toolbar}>
        <h2 id="overview-heading">Product overview</h2>
        <div className={styles.filters}>
          <fieldset>
            <legend className="sr-only">Reporting period</legend>
            {analyticsPeriods.map((value) => (
              <label key={value}>
                <input className="sr-only" type="radio" name="analytics-period" value={value}
                  checked={period === value} onChange={() => setPeriod(value)} />
                <span>{periods[value]}</span>
              </label>
            ))}
          </fieldset>
          <select aria-label="Platform" value={platform} onChange={(event) => {
            const selected = analyticsPlatforms.find((value) => value === event.target.value);
            if (selected) setPlatform(selected);
          }}>
            {analyticsPlatforms.map((value) => <option key={value} value={value}>{platforms[value]}</option>)}
          </select>
        </div>
      </div>
      <ProductOverview key={`${period}-${platform}`} products={products} period={period} platform={platform} />
    </section>
  );
}
