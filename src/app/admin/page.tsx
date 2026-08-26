import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminSession } from "@/lib/adminAuth";
import { getAdminBlogRecords } from "@/lib/blogRepository";
import { getEditableContentItems } from "@/lib/contentRepository";
import { getAdminSheetNames, isGoogleWorkspaceConfigured } from "@/lib/googleWorkspace";
import { getAdminInquiries } from "@/lib/inquiryRepository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

function StatCard({ label, value, href }: { label: string; value: string | number; href: string }) {
  return (
    <Link href={href} className="rounded-2xl bg-white p-6 shadow-sm transition-colors hover:bg-cloud/70">
      <p className="text-sm font-medium uppercase tracking-[0.16em] text-charcoal/60">{label}</p>
      <p className="mt-3 text-4xl font-semibold text-midnight">{value}</p>
    </Link>
  );
}

export default async function AdminDashboardPage() {
  await requireAdminSession();
  const [blogRecords, inquiries, contentItems] = await Promise.all([
    getAdminBlogRecords(),
    getAdminInquiries(),
    getEditableContentItems(),
  ]);
  const publishedPosts = blogRecords.filter((record) => record.status === "published").length;
  const draftPosts = blogRecords.filter((record) => record.status === "draft").length;
  const newInquiries = inquiries.filter((inquiry) => inquiry.status.toLowerCase().includes("new")).length;
  const sheetNames = getAdminSheetNames();

  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-royal">
          Admin Dashboard
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-midnight md:text-5xl">
          Check the site, leads, and publishable content
        </h1>
      </div>

      <section className="mb-10 grid gap-5 md:grid-cols-4">
        <StatCard label="Published posts" value={publishedPosts} href="/admin/blog" />
        <StatCard label="Draft posts" value={draftPosts} href="/admin/blog" />
        <StatCard label="New inquiries" value={newInquiries} href="/admin/inquiries" />
        <StatCard label="Content areas" value={contentItems.length} href="/admin/content" />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-2xl font-semibold text-midnight">Google setup status</h2>
          <div className="space-y-3 text-sm text-charcoal/80">
            <p>
              Workspace credentials:{" "}
              <span className="font-semibold text-midnight">
                {isGoogleWorkspaceConfigured() ? "configured" : "not configured"}
              </span>
            </p>
            <p>Inquiry tab: {sheetNames.inquiries}</p>
            <p>Blog tab: {sheetNames.blogPosts}</p>
            <p>Content tab: {sheetNames.contentItems}</p>
            <p>Audit tab: {sheetNames.audit}</p>
          </div>
        </article>

        <article className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-2xl font-semibold text-midnight">Recent inquiries</h2>
          <div className="space-y-4">
            {inquiries.slice(0, 5).map((inquiry) => (
              <Link
                key={inquiry.leadId}
                href="/admin/inquiries"
                className="block rounded-xl border border-silver/50 p-4 transition-colors hover:bg-cloud/70"
              >
                <p className="font-semibold text-midnight">{inquiry.fullName || inquiry.leadId}</p>
                <p className="text-sm text-charcoal/70">
                  {inquiry.destination} · {inquiry.status}
                </p>
              </Link>
            ))}
            {inquiries.length === 0 && (
              <p className="rounded-xl border border-silver/50 p-4 text-charcoal/70">
                No inquiries are available yet, or Google Sheets is not configured.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-2xl font-semibold text-midnight">Audit history</h2>
        <p className="mb-4 leading-8 text-charcoal/80">
          Blog publishing, inquiry workflow changes, and content updates are logged to the protected audit tab.
        </p>
        <Link href="/admin/audit" className="inline-flex rounded-md bg-midnight px-5 py-3 font-medium text-white transition-colors hover:bg-royal">
          View audit log
        </Link>
      </section>
    </main>
  );
}
