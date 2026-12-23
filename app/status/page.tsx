import { getHealth } from "@/lib/health";
import { BrandLockup } from "@/components/public-header";

export const dynamic = "force-dynamic";
export const metadata = { title: "System status · Ascent Ethical", robots: { index: false } };

const labels: Record<string, string> = {
  organisations: "Charities", applications: "Applications", leads: "Enquiries", partners: "Partners",
  catalogue_items: "Services in the catalogue", rules: "Regulator rules", role_permissions: "Permission rules", settings: "Settings", audit_events: "Audit log entries",
};

export default async function Status() {
  const h = await getHealth();
  const tone = h.database === "connected" ? "bg-ok-bg text-ok" : h.database === "error" ? "bg-bad-bg text-bad" : "bg-warn-bg text-warn";
  return (
    <main className="min-h-screen bg-page p-5 sm:p-10">
      <div className="max-w-[720px] mx-auto flex flex-col gap-6">
        <BrandLockup />
        <section className="bg-white border border-line rounded-card shadow-card p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-[-0.02em]">System status</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${tone}`}>
              {h.database === "connected" ? "Database connected" : h.database === "error" ? "Database error" : "Prototype mode (no database)"}
            </span>
          </div>
          <dl className="grid grid-cols-3 gap-3 text-sm">
            <div><dt className="text-muted">Environment</dt><dd className="font-semibold capitalize">{h.environment}</dd></div>
            <div><dt className="text-muted">Branch</dt><dd className="font-semibold">{h.branch}</dd></div>
            <div><dt className="text-muted">Version</dt><dd className="font-semibold font-mono">{h.commit}</dd></div>
          </dl>
          {h.error && <p className="text-sm text-bad">{h.error}</p>}
        </section>
        {h.counts && (
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <h2 className="px-6 py-4 border-b border-line font-semibold">What&apos;s in the database</h2>
            <ul>
              {Object.entries(h.counts).map(([k, n]) => (
                <li key={k} className="flex justify-between px-6 py-3 border-t border-line first:border-0 text-sm"><span>{labels[k] ?? k}</span><span className="font-semibold tabular">{n}</span></li>
              ))}
              <li className="flex justify-between px-6 py-3 border-t border-line text-sm bg-warn-bg"><span>Regulator rules still to check</span><span className="font-semibold tabular">{h.rulesToCheck}</span></li>
            </ul>
          </section>
        )}
        <p className="text-[13px] text-muted">This page is for the team. It shows counts only, never anyone&apos;s details.</p>
      </div>
    </main>
  );
}
