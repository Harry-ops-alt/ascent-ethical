import { getHealth } from "@/lib/health";

export const dynamic = "force-dynamic";

/** For uptime monitoring: 200 when the app and database answer, 503 when the database fails. */
export async function GET() {
  const h = await getHealth();
  return Response.json({ ok: h.ok, environment: h.environment, database: h.database, commit: h.commit }, { status: h.ok ? 200 : 503, headers: { "cache-control": "no-store" } });
}
