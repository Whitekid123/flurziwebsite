import { productIds, type AnalyticsPeriod, type AnalyticsPlatform, type ProductAnalytics } from "@/lib/hq-analytics";

// Round cumulative counts so buckets sum exactly to the period total.
function buckets(total: number, count: number, phase: number) {
  const weights = Array.from({ length: count }, (_, i) =>
    1 + 0.2 * Math.sin(i * 1.6 + phase) + 0.13 * Math.cos(i * 2.8 + phase) + i / count * 0.45);
  const sum = weights.reduce((a, b) => a + b);
  let cumulative = 0;
  return weights.map(weight => {
    const previous = Math.round(total * cumulative / sum);
    cumulative += weight;
    return Math.round(total * cumulative / sum) - previous;
  });
}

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
    const count = days === 1 ? 24 : days;
    const organic = Math.round(visitors * 0.37);
    const social = [0.21, 0.11, 0.08][index];
    const terms = [
      ["multiplayer racing", "browser puzzle games", "play games online"],
      ["read novels online", "audio fiction", "serial romance"],
      ["employee records", "workforce compliance", "HR reporting"],
    ][index];
    const subscribers = Math.round([430, 1260, 214][index] * factor);
    const price = [499, 799, 4900][index];
    const added = Math.round(registrations * 0.15);
    reports.push({
      insights: {
        startedSignup: Math.round(registrations * 1.8),
        activated: Math.round(registrations * [0.71, 0.63, 0.84][index]),
        finance: {
          revenuePence: Math.round(subscribers * price * days / 30),
          mrrPence: subscribers * price, subscribers, added, cancelled: Math.round(added / 4),
        },
        keywords: mobile ? undefined : terms.map((term, i) => ({
          term, position: [4, 12, 8][i] + index, previous: [6, 9, 8][i] + index,
          competitor: ["Competitor A", "Competitor B", "Competitor C"][i], rank: [7, 5, 6][i],
        })),
        cohorts: Array.from({ length: 4 }, (_, i) => {
          const users = Math.round(registrations * (0.8 + i / 10));
          return {
            label: (4 - i) + (i === 3 ? " period ago" : " periods ago"), users,
            retained: [0.67, 0.54, 0.42, 0.35].map((rate, j) =>
              j + i >= 4 ? null : Math.round(users * (rate + index * 0.04 + i * 0.015))),
          };
        }),
      },
      trends: {
        sessions: buckets(visitors * 2, count, index * 2),
        newRegistrations: buckets(registrations, count, index + 1),
        ...(mobile ? {} : { organicVisits: buckets(organic, count, index + 3) }),
      },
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
        uniqueVisitors: Math.round(visitors * [0.92, 0.83, 1.04][index]), activeUsers: Math.round(active * [1.05, 0.94, 0.86][index]),
        newRegistrations: Math.round(registrations * [0.93, 0.8, 1.12][index]), retentionRate: 0.42 + index / 10,
      },
      trafficSources: mobile ? null : [{label:"Organic search",share:0.37},{label:"Direct",share:0.55-social},
        {label:"Social",share:social},{label:"Referral",share:0.08}].sort((a,b) => b.share - a.share),
      countries: [{label:"United Kingdom",share:0.42},{label:"Nigeria",share:0.32},
        {label:"United States",share:0.14},{label:"Canada",share:0.08},{label:"Ghana",share:0.04}],
    });
  }
  return reports;
}
