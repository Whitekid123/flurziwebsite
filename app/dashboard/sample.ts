import { productIds, type AnalyticsPeriod, type AnalyticsPlatform, type ProductAnalytics } from "@/lib/hq-analytics";

export function sampleReports(period: AnalyticsPeriod, platform: AnalyticsPlatform): ProductAnalytics[] {
  const days = { day: 1, week: 7, month: 30 }[period];
  const mobile = platform === "android" || platform === "ios";
  const reports: ProductAnalytics[] = [];
  for (const [index, id] of productIds.entries()) {
    if (mobile && id !== "endnovel") continue;
    const hasApps = id === "endnovel" && platform !== "web";
    const factor = id === "endnovel" ? { all: 1, web: 0.5, android: 0.3, ios: 0.2 }[platform] : 1;
    const visitors = Math.round([1620, 1080, 690][index] * days * factor);
    const active = Math.round(visitors * [0.48, 0.72, 0.84][index]);
    const registrations = Math.round(visitors * [0.07, 0.12, 0.04][index]);
    reports.push({
      id, status: "current", asOf: null,
      metrics: {
        uniqueVisitors: visitors, activeUsers: active, newRegistrations: registrations,
        sessions: visitors * 2, returningUsers: Math.round(active * 0.61),
        engagementRate: 0.58 + index / 10, retentionRate: 0.45 + index / 10,
        conversionRate: registrations / visitors,
        appInstalls: hasApps ? Math.round(120 * days * factor) : null,
        appUninstalls: hasApps ? Math.round(26 * days * factor) : null,
        searchImpressions: mobile ? null : visitors * 9,
        searchClicks: mobile ? null : Math.round(visitors * 0.4),
        organicVisits: mobile ? null : Math.round(visitors * 0.37),
        organicGrowthRate: mobile ? null : 0.14 - index / 10,
      },
      previous: {
        uniqueVisitors: Math.round(visitors * 0.92), activeUsers: Math.round(active * 1.05),
        newRegistrations: Math.round(registrations * 0.8), retentionRate: 0.42 + index / 10,
      },
      trafficSources: mobile ? null : [{label:"Organic search",share:0.37},{label:"Direct",share:0.34},
        {label:"Social",share:0.21},{label:"Referral",share:0.08}],
      countries: [{label:"United Kingdom",share:0.42},{label:"Nigeria",share:0.32},
        {label:"United States",share:0.14},{label:"Canada",share:0.08},{label:"Ghana",share:0.04}],
    });
  }
  return reports;
}
