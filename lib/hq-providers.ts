import "server-only";
import {
  detailMetrics, headlineMetrics, parseAnalyticsResponse, trendKeys,
  type AnalyticsPeriod, type AnalyticsPlatform, type ProductAnalytics, type ProductId,
} from "./hq-analytics";

type Source = { id: ProductId; url: string; token: string };

export function sourceFor(id: ProductId): Source | null {
  const prefix = "HQ_" + id.toUpperCase();
  const url = process.env[prefix + "_URL"]?.trim() ?? "";
  const token = process.env[prefix + "_TOKEN"]?.trim() ?? "";
  return url || token ? { id, url, token } : null;
}

function metricsOnly(values: ProductAnalytics["metrics"]) {
  const metrics: ProductAnalytics["metrics"] = {};
  for (const [key] of [...headlineMetrics, ...detailMetrics]) {
    if (values[key] !== undefined) metrics[key] = values[key];
  }
  const { newRegistrations, uniqueVisitors } = metrics;
  if (metrics.conversionRate === undefined && newRegistrations != null &&
      uniqueVisitors && newRegistrations <= uniqueVisitors) {
    metrics.conversionRate = newRegistrations / uniqueVisitors;
  }
  return metrics;
}

function breakdown(rows: ProductAnalytics["countries"]) {
  return rows?.map(({label, share}) => ({label, share})).sort((a,b) => b.share - a.share) ?? null;
}

// Select fields explicitly so extra provider data cannot reach the page or CSV.
function project(report: ProductAnalytics, period: AnalyticsPeriod): ProductAnalytics {
  const { id, status, asOf, insights } = report;
  if (status === "unavailable") return { id, status, asOf, metrics: {}, countries: null, trafficSources: null };
  const metrics = metricsOnly(report.metrics);
  const previous = report.previous && metricsOnly(report.previous);
  if (metrics.organicGrowthRate === undefined && metrics.organicVisits != null && previous?.organicVisits) {
    metrics.organicGrowthRate = (metrics.organicVisits - previous.organicVisits) / previous.organicVisits;
  }
  const trends: ProductAnalytics["trends"] = {};
  for (const key of trendKeys) {
    const values = report.trends?.[key];
    if (values?.length === { day: 24, week: 7, month: 30 }[period] &&
        values.reduce((a,b) => a + b, 0) === metrics[key]) trends[key] = values;
  }
  const finance = insights?.finance;
  return {
    id, status, asOf, metrics, previous, trends,
    countries: breakdown(report.countries),
    trafficSources: breakdown(report.trafficSources),
    insights: insights && {
      activated: insights.activated,
      startedSignup: insights.startedSignup,
      finance: finance && {
        revenuePence: finance.revenuePence, mrrPence: finance.mrrPence,
        subscribers: finance.subscribers, added: finance.added, cancelled: finance.cancelled,
      },
      cohorts: insights.cohorts?.map(({label, users, retained}) => ({label, users, retained})),
      keywords: insights.keywords?.map(({term, position, previous, competitor, rank}) =>
        ({term, position, previous, competitor, rank})),
    },
  };
}

export async function readReport(source: Source, period: AnalyticsPeriod,
  platform: AnalyticsPlatform, signal: AbortSignal) {
  const url = new URL(source.url);
  const local = !process.env.VERCEL && url.protocol === "http:" && url.hostname === "127.0.0.1";
  if ((!local && url.protocol !== "https:") || url.username || url.password || !source.token) {
    throw new Error("Invalid reporting configuration");
  }
  url.searchParams.set("period", period);
  url.searchParams.set("platform", platform);
  const response = await fetch(url, {
    headers: { Authorization: "Bearer " + source.token, Accept: "application/json" },
    cache: "no-store", redirect: "error",
    signal: AbortSignal.any([signal, AbortSignal.timeout(6000)]),
  });
  if (!response.ok || !response.body) throw new Error("Reporting request failed");
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > 512 * 1024) throw new Error("Report exceeds 512 KiB");
    chunks.push(Buffer.from(chunk));
  }
  const payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  const [report] = parseAnalyticsResponse({ products: [payload] }).products;
  if (report.id !== source.id) throw new Error("Mismatched product");
  return project(report, period);
}
