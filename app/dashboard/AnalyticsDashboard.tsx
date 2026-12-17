"use client";

import { CommandBar, Explorer } from "./Command";
import Performance from "./Performance";
import { sampleReports } from "./sample";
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
  type Metric,
  type ProductAnalytics,
  type ProductId,
} from "@/lib/hq-analytics";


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

const definitions: Record<Metric, string> = {
  uniqueVisitors: "Distinct visitors or devices during this period. One person may use several devices.",
  activeUsers: "Distinct users who played a game, opened a story or used a workforce tool.",
  newRegistrations: "Accounts that completed registration during the period.",
  sessions: "Visits, including repeat visits. A new session starts after 30 minutes of inactivity.",
  returningUsers: "Active users who also used the product before this period.",
  engagementRate: "Share of sessions with at least one meaningful product action.",
  retentionRate: "Share of users active in the previous period who returned in this one.",
  conversionRate: "Share of distinct visitors who completed registration during this period.",
  appInstalls: "New installations reported by the app stores. Coverage varies by device.",
  appUninstalls: "Removals reported by stores. Reporting delays can affect the latest period.",
  searchImpressions: "Times the website appeared in unpaid search results.",
  searchClicks: "Clicks from unpaid search results to the website.",
  organicVisits: "Sessions attributed to unpaid search. Multiple clicks can belong to one session.",
  organicGrowthRate: "Change in organic visits relative to the preceding period. Requires a nonzero baseline.",
};

const groups = [
  ["Audience", ["uniqueVisitors", "activeUsers", "newRegistrations", "sessions", "returningUsers"]],
  ["Engagement & retention", ["engagementRate", "retentionRate", "conversionRate"]],
  ["Mobile adoption", ["appInstalls", "appUninstalls"]],
  ["Search visibility", ["searchImpressions", "searchClicks", "organicVisits", "organicGrowthRate"]],
] as const;

function metricInfo(key: Metric) {
  const [, label, format = "count"] = [...headlineMetrics, ...detailMetrics].find(([id]) => id === key)!;
  return { label, format };
}

function valueText(key: Metric, value?: number | null) {
  if (value == null) return "—";
  const { format } = metricInfo(key);
  return (format === "count" ? counts : format === "rate" ? percentages : growth).format(value);
}

function Change({ item, metric }: { item?: ProductAnalytics; metric: Metric }) {
  const before = item?.previous?.[metric];
  const now = item?.metrics[metric];
  if (before == null || now == null) return null;
  const diff = now - before;
  const text = metricInfo(metric).format === "count"
    ? before === 0 ? "No baseline" : growth.format(diff / before)
    : (diff > 0 ? "+" : "") + (diff * 100).toFixed(1) + " pp";
  return <small data-loss={diff < 0} title={"Previous: " + valueText(metric, before)}>{text}</small>;
}

function Distribution({ title, rows }: { title: string; rows?: ProductAnalytics["countries"] }) {
  return <section className="panel">
    <h3>{title}</h3>
    <p>Share of sessions · top five</p>
    {!rows?.length && <p>{rows ? "No recorded sessions" : "Breakdown unavailable"}</p>}
    {rows?.slice(0, 5).map(({ label, share }, index) => (
      <div className="distribution" key={index}>
        <b>{label}</b><strong>{percentages.format(share)}</strong>
        <progress aria-hidden="true" value={share} max={1} />
      </div>
    ))}
  </section>;
}

function Report({ product, item }: { product: DashboardProduct; item?: ProductAnalytics }) {
  const metrics = item?.metrics;
  const clicks = metrics?.searchClicks;
  const impressions = metrics?.searchImpressions;
  const installs = metrics?.appInstalls;
  const removals = metrics?.appUninstalls;
  return <>
    <nav className="destinations" aria-label={product.name + " destinations"}>
      {product.links.map(({label, url}) => <a href={url} key={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
    </nav>
    <div className="reports">
      {groups.map(([title, keys]) => <section className="panel" key={title}>
        <h3>{title}</h3>
        {keys.map(key => <details key={key}>
          <summary>{metricInfo(key).label}<strong>{valueText(key, metrics?.[key])}</strong>
            <Change item={item} metric={key} />
          </summary>
          <p>{definitions[key]}</p>
        </details>)}
        {title === "Mobile adoption" && <details>
          <summary>Net installs<strong>{installs != null && removals != null ? counts.format(installs - removals) : "—"}</strong></summary>
          <p>Reported installs minus removals. Compare sources with matching coverage.</p>
        </details>}
        {title === "Search visibility" && <details>
          <summary>Search click-through rate<strong>{clicks != null && impressions ? percentages.format(clicks / impressions) : "—"}</strong></summary>
          <p>Search clicks divided by impressions. A low rate can point to titles or snippets worth reviewing.</p>
        </details>}
      </section>)}
      <Distribution title="Traffic sources" rows={item?.trafficSources} />
      <Distribution title="Top countries" rows={item?.countries} />
    </div>
  </>;
}

function ProductOverview({ products, period, platform, selected, select, sample, toggle, demoOnly }: {
  demoOnly: boolean;
  sample: boolean;
  toggle: () => void;
  selected: ProductId | "all";
  select: (id: ProductId | "all") => void;
  products: DashboardProduct[];
  period: AnalyticsPeriod;
  platform: AnalyticsPlatform;
}) {

  const [connection, setConnection] = useState<Connection>("loading");
  const [data, setData] = useState<AnalyticsResponse>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (demoOnly) return;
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
          if (response.status === 401) window.location.replace("/dashboard");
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

    function recheck() {
      if (document.visibilityState === "visible") setAttempt(n => n + 1);
    }
    document.addEventListener("visibilitychange", recheck);
    void refresh();
    return () => {
      document.removeEventListener("visibilitychange", recheck);
      controller.abort();
      window.clearTimeout(nextRefresh);
    };
  }, [attempt, period, platform, demoOnly]);

  const demo = demoOnly || (sample && connection === "unconnected");
  const results = demo ? sampleReports(period, platform) : data?.products;
  const rows = products.map(product => {
    const source = results?.find(item => item.id === product.id);
    const item = source?.status === "unavailable" ? undefined : source;
    return { product, item };
  });
  const current = rows.find(row => row.product.id === selected);
  const visible = current ? [current] : rows;
  const scope = [demo ? "Sample" : "Staff", selected, period, platform, new Date().toISOString().slice(0,10)].join(" ");
  return <>
    <div className="notice">
      <p role="status">{demo ? "Sample data · Illustrative figures only" : messages[connection]} {connection === "error" && data && "Showing the last successful update."}</p>
      {connection === "unconnected" && <button onClick={toggle}>{demo ? "Exit sample" : "Explore sample data"}</button>}
      {!demoOnly && <button disabled={connection === "loading" || connection === "refreshing"}
        onClick={() => setAttempt(n => n + 1)}>↻ Refresh</button>}
    </div>
    <nav className="tabs" aria-label="Product reports">
      <button aria-pressed={!current} onClick={() => select("all")}>Overview</button>
      {rows.map(({product}) => <button key={product.id} aria-pressed={selected === product.id}
        onClick={() => select(product.id)}>{product.name}</button>)}
    </nav>
    <CommandBar rows={visible} scope={scope} select={select} />
    <div className="context">
      <h2>{current?.product.name ?? "Product comparison"}</h2>
      <p>Changes vs previous {period === "day" ? "24 hours" : period === "week" ? "7 days" : "30 days"} · pp = percentage points · — unavailable</p>
    </div>
    <Performance rows={visible} period={period} select={select} />
    {!current && <section className="panel scoreboard">
      <h3>Acquisition & loyalty</h3>
      <div className="tableWrap" tabIndex={0} role="region" aria-label="Product performance">
        <table>
          <thead><tr><th>Product</th>
            {headlineMetrics.map(([key,label]) => <th key={key}>{label}</th>)}
            <th>Conversion</th><th>Retention</th><th>Top source</th>
          </tr></thead>
          <tbody>{rows.map(({product,item}) => {
            const top = item?.trafficSources?.toSorted((a, b) => b.share - a.share)[0];
            return <tr key={product.id}>
              <th scope="row"><button data-product={product.id} onClick={() => select(product.id)}>{product.name} →</button></th>
              {headlineMetrics.map(([key]) => <td key={key}>{valueText(key,item?.metrics[key])}
                <Change item={item} metric={key} /></td>)}
              <td>{valueText("conversionRate",item?.metrics.conversionRate)}</td>
              <td>{valueText("retentionRate",item?.metrics.retentionRate)}
                <Change item={item} metric="retentionRate" /></td>
              <td>{top ? top.label + " · " + percentages.format(top.share) : "—"}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    </section>}
    <Explorer rows={visible} />
    {!demo && <div className="sources">
      {(current ? [current] : rows).map(({product, item}) =>
        <button key={product.id} disabled={!!current} onClick={() => select(product.id)}>
          <b>{product.name}</b>
          <span>{!item ? "Data unavailable" : connection === "error" ? "Last saved" :
            item.status === "delayed" ? "Delayed" : "Data through"} {item?.asOf && updatedAt.format(new Date(item.asOf)) + " UTC"}</span>
        </button>)}
    </div>}
    {current && <Report {...current} />}
  </>;
}

export default function AnalyticsDashboard({ products, demoOnly = false }: { products: DashboardProduct[]; demoOnly?: boolean }) {
  const [sample, setSample] = useState(false);
  const [selected, select] = useState<ProductId | "all">("all");
  const [period, setPeriod] = useState<AnalyticsPeriod>("week");
  const [platform, setPlatform] = useState<AnalyticsPlatform>("all");

  return (
    <section className="workspace" aria-labelledby="overview-heading">
      <div className="toolbar">
        <div><p>Last {period === "day" ? "24 hours" : period === "week" ? "7 days" : "30 days"} · UTC</p><h1 id="overview-heading">HQ Command Center</h1></div>
        <div className="filters">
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
      <ProductOverview demoOnly={demoOnly} sample={sample} toggle={() => setSample(value => !value)} selected={selected} select={select} key={`${period}-${platform}`} products={products} period={period} platform={platform} />
    </section>
  );
}
