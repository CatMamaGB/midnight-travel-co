import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/adminAuth";
import { getAdminInquiries } from "@/lib/inquiryRepository";
import { updateInquiryAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Inquiries",
};

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdminSession();
  const params = await searchParams;
  const inquiries = await getAdminInquiries();

  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-royal">Inquiries</p>
        <h1 className="text-4xl font-semibold tracking-tight text-midnight">Review leads and update workflow notes</h1>
      </div>

      {params.saved && (
        <p className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          Inquiry workflow fields were updated.
        </p>
      )}

      <div className="grid gap-6">
        {inquiries.map((inquiry) => (
          <article key={`${inquiry.leadId}-${inquiry.rowNumber}`} className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-charcoal/60">
                  {inquiry.leadId}
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-midnight">
                  {inquiry.fullName || `${inquiry.firstName} ${inquiry.lastName}`}
                </h2>
                <p className="mt-1 text-sm text-charcoal/70">
                  {inquiry.email} · {inquiry.phone}
                </p>
              </div>
              <div className="rounded-full bg-cloud px-4 py-2 text-sm font-semibold text-midnight">
                {inquiry.status || "No status"}
              </div>
            </div>

            <div className="mb-6 grid gap-4 text-sm text-charcoal/80 md:grid-cols-3">
              <p>
                <span className="font-semibold text-midnight">Trip:</span> {inquiry.destination} / {inquiry.tripType}
              </p>
              <p>
                <span className="font-semibold text-midnight">Dates:</span> {inquiry.startDate} to {inquiry.endDate}
              </p>
              <p>
                <span className="font-semibold text-midnight">Budget:</span> {inquiry.budgetRange}
              </p>
              <p>
                <span className="font-semibold text-midnight">Travelers:</span> {inquiry.adults} adults, {inquiry.children} children
              </p>
              <p>
                <span className="font-semibold text-midnight">Source:</span> {inquiry.source}
              </p>
              <p>
                <span className="font-semibold text-midnight">Submitted:</span> {inquiry.submittedAt}
              </p>
            </div>

            <p className="mb-6 rounded-xl border border-silver/50 p-4 leading-7 text-charcoal/80">
              {inquiry.vision}
            </p>

            <form action={updateInquiryAction} className="grid gap-4 md:grid-cols-[0.7fr_0.8fr_1.5fr_auto] md:items-end">
              <input type="hidden" name="rowNumber" value={inquiry.rowNumber} />
              <input type="hidden" name="leadId" value={inquiry.leadId} />
              <label className="block text-sm font-medium text-midnight">
                Status
                <select
                  name="status"
                  defaultValue={inquiry.status || "New Inquiry"}
                  className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2"
                >
                  <option>New Inquiry</option>
                  <option>Contacted</option>
                  <option>Quoted</option>
                  <option>Booked</option>
                  <option>Closed</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-midnight">
                Assigned to
                <input
                  name="assignedTo"
                  defaultValue={inquiry.assignedTo}
                  className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2"
                />
              </label>
              <label className="block text-sm font-medium text-midnight">
                Internal notes
                <textarea
                  name="internalNotes"
                  defaultValue={inquiry.internalNotes}
                  rows={2}
                  className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2"
                />
              </label>
              <button
                type="submit"
                className="rounded-md bg-midnight px-5 py-3 font-medium text-white transition-colors hover:bg-royal"
              >
                Save
              </button>
            </form>
          </article>
        ))}
      </div>

      {inquiries.length === 0 && (
        <p className="rounded-2xl bg-white p-8 text-charcoal/80 shadow-sm">
          No inquiries are available yet, or the Google Sheets service account is not configured.
        </p>
      )}
    </main>
  );
}
