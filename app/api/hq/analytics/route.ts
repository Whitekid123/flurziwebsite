import { hasSession } from "@/lib/hq-session";
import { analyticsPeriods, analyticsPlatforms, productIds } from "@/lib/hq-analytics";
import { readReport, sourceFor } from "@/lib/hq-providers";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  if (!await hasSession()) return new Response(null, { status: 401, headers });

  const params = new URL(request.url).searchParams;
  const period = analyticsPeriods.find(key => key === (params.get("period") ?? "week"));
  const platform = analyticsPlatforms.find(key => key === (params.get("platform") ?? "all"));
  if (!period || !platform || params.getAll("period").length > 1 || params.getAll("platform").length > 1) {
    return Response.json({ error: "Invalid period or platform" }, { status: 400, headers });
  }

  const sources = productIds.map(sourceFor).filter(source => source !== null);
  if (!sources.length) return new Response(null, { status: 501, headers });

  const reports = await Promise.allSettled(sources.map(source =>
    readReport(source, period, platform, request.signal)
  ));
  const products = reports.flatMap((result, index) => {
    if (result.status === "fulfilled") return [result.value];
    // Keep credentials, upstream error messages and response bodies out of logs.
    console.warn("HQ reporting source unavailable", sources[index].id);
    return [];
  });
  if (!products.length) return Response.json({ error: "Sources unavailable" }, { status: 502, headers });
  return Response.json({ products }, { headers });
}
