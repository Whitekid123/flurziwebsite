import { validInsights, type Insights } from "./command";
export const productIds = ["flurzirush", "endnovel", "flurzi360"] as const;
export const productStatuses = ["current", "delayed", "unavailable"] as const;
export const analyticsPeriods = ["day", "week", "month"] as const;
export const analyticsPlatforms = ["all", "web", "ios", "android"] as const;

export type ProductId = (typeof productIds)[number];
export type AnalyticsPeriod = (typeof analyticsPeriods)[number];
export type AnalyticsPlatform = (typeof analyticsPlatforms)[number];

export const headlineMetrics = [
  ["uniqueVisitors", "Unique visitors"],
  ["activeUsers", "Active users"],
  ["newRegistrations", "New registrations"],
] as const;

export const detailMetrics = [
  ["sessions", "Sessions", "count"],
  ["returningUsers", "Returning users", "count"],
  ["engagementRate", "Engagement rate", "rate"],
  ["retentionRate", "Retention rate", "rate"],
  ["conversionRate", "Conversion rate", "rate"],
  ["appInstalls", "App installs", "count"],
  ["appUninstalls", "App uninstalls", "count"],
  ["searchImpressions", "Search impressions", "count"],
  ["searchClicks", "Search clicks", "count"],
  ["organicVisits", "Organic visits", "count"],
  ["organicGrowthRate", "Organic traffic growth", "growth"],
] as const;

export type Metric = (typeof headlineMetrics)[number][0] | (typeof detailMetrics)[number][0];
type Breakdown = { label: string; share: number };

export const trendKeys = ["sessions", "newRegistrations", "organicVisits"] as const;
export type TrendKey = typeof trendKeys[number];

export type ProductAnalytics = {
  id: ProductId;
  status: (typeof productStatuses)[number];
  asOf: string | null;
  metrics: Partial<Record<Metric, number | null>>;
  insights?: Insights;
  trends?: Partial<Record<TrendKey, number[]>>;
  previous?: ProductAnalytics["metrics"];
  trafficSources: Breakdown[] | null;
  countries: Breakdown[] | null;
};

export type AnalyticsResponse = {
  products: ProductAnalytics[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBreakdown(value: unknown): value is Breakdown[] | null {
  return value === null || (Array.isArray(value) && value.every((row) =>
    isRecord(row) && typeof row.label === "string" && row.label.trim().length > 0 &&
    typeof row.share === "number" && row.share >= 0 && row.share <= 1
  ));
}

function isProduct(value: unknown): value is ProductAnalytics {
  if (!isRecord(value) || !productIds.some((id) => id === value.id) ||
      !productStatuses.some((status) => status === value.status) ||
      !isRecord(value.metrics) || !isBreakdown(value.trafficSources) || !isBreakdown(value.countries)) {
    return false;
  }
  if (value.asOf !== null && (typeof value.asOf !== "string" || !Number.isFinite(Date.parse(value.asOf)))) {
    return false;
  }

  if (value.status !== "unavailable" && value.asOf === null) return false;
  if (value.insights !== undefined && !validInsights(value.insights)) return false;
  const trends = value.trends;
  if (trends !== undefined) {
    if (!isRecord(trends)) return false;
    for (const key of trendKeys) {
      const series = trends[key];
      if (series !== undefined && (!Array.isArray(series) || ![7, 24, 30].includes(series.length) ||
          !series.every(n => Number.isSafeInteger(n) && n >= 0))) return false;
    }
  }
  return validMetrics(value.metrics) && (value.previous === undefined ||
    (isRecord(value.previous) && validMetrics(value.previous)));
}

function validMetrics(metrics: Record<string, unknown>) {
  return [...headlineMetrics, ...detailMetrics].every(([key, , format = "count"]) => {
    const number = metrics[key];
    if (number === null || number === undefined) return true;
    if (typeof number !== "number" || !Number.isFinite(number)) return false;
    if (format === "growth") return number >= -1;
    if (format === "rate") return number >= 0 && number <= 1;
    return Number.isSafeInteger(number) && number >= 0;
  });
}

export function parseAnalyticsResponse(value: unknown): AnalyticsResponse {
  if (!isRecord(value) || !Array.isArray(value.products) ||
      !value.products.every(isProduct) ||
      new Set(value.products.map(({ id }) => id)).size !== value.products.length) {
    throw new Error("Invalid HQ analytics response");
  }
  return { products: value.products };
}
