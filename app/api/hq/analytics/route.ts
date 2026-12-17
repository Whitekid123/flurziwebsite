import { hasSession } from "@/lib/hq-session";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  if (!(await hasSession())) return new Response(null, { status: 401, headers });
  // Replace this response with the aggregate provider after the session check.
  return new Response(null, { status: 501, headers });
}
