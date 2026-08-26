import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/adminAuth";
import { getAdminAuditEntries } from "@/lib/adminAudit";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Audit",
};

export default async function AdminAuditPage() {
  await requireAdminSession();
  const entries = await getAdminAuditEntries();

  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-royal">Audit History</p>
        <h1 className="text-4xl font-semibold tracking-tight text-midnight">Admin changes</h1>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="grid gap-4">
          {entries.map((entry) => (
            <article key={`${entry.timestamp}-${entry.resourceId}`} className="rounded-xl border border-silver/50 p-4">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-charcoal/60">
                <span>{entry.timestamp}</span>
                <span>{entry.action}</span>
                <span>{entry.resourceType}</span>
              </div>
              <h2 className="font-semibold text-midnight">{entry.summary}</h2>
              <p className="mt-1 text-sm text-charcoal/70">
                {entry.resourceId} · {entry.adminEmail}
              </p>
            </article>
          ))}
        </div>
        {entries.length === 0 && (
          <p className="rounded-xl border border-silver/50 p-4 text-charcoal/70">
            No audit entries are available yet, or Google Sheets is not configured.
          </p>
        )}
      </div>
    </main>
  );
}
