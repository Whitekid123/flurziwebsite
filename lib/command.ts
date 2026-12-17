export type Insights = {
  activated?: number;
  startedSignup?: number;
  finance?: { revenuePence: number; mrrPence: number; subscribers: number; added: number; cancelled: number };
  keywords?: { term: string; position: number; previous: number; competitor: string; rank: number }[];
  cohorts?: { label: string; users: number; retained: (number | null)[] }[];
};

function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function validInsights(value: unknown) {
  if (!record(value)) return false;
  const { activated, startedSignup, finance, keywords, cohorts } = value;
  if (activated !== undefined && !count(activated)) return false;
  if (startedSignup !== undefined && !count(startedSignup)) return false;
  if (finance !== undefined && (!record(finance) ||
    !["revenuePence","mrrPence","subscribers","added","cancelled"].every(key => count(finance[key])))) return false;
  if (keywords !== undefined && (!Array.isArray(keywords) || !keywords.every(row =>
    record(row) && typeof row.term === "string" && typeof row.competitor === "string" &&
    [row.position,row.previous,row.rank].every(n => count(n) && n > 0)))) return false;
  return cohorts === undefined || (Array.isArray(cohorts) && cohorts.every(row => {
    if (!record(row)) return false;
    const users = row.users;
    return typeof row.label === "string" && count(users) && users > 0 &&
      Array.isArray(row.retained) && row.retained.length === 4 &&
      row.retained.every(n => n === null || (count(n) && n <= users));
  }));
}
