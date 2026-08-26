import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/adminAuth";
import { getEditableContentItems } from "@/lib/contentRepository";
import { saveContentAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Site Content",
};

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string }>;
}) {
  await requireAdminSession();
  const params = await searchParams;
  const contentItems = await getEditableContentItems();

  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-royal">Site Content</p>
        <h1 className="text-4xl font-semibold tracking-tight text-midnight">Edit business-managed content</h1>
        <p className="mt-4 max-w-3xl leading-8 text-charcoal/80">
          These JSON records power public site cards, FAQs, and offer groups. Keep the same object
          shapes so the public pages continue to render correctly.
        </p>
      </div>

      {params.updated && (
        <p className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          Content area was updated and public pages were revalidated.
        </p>
      )}

      <div className="grid gap-6">
        {contentItems.map((item) => (
          <section key={item.key} className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-midnight">{item.label}</h2>
                {item.updatedAt && <p className="mt-1 text-sm text-charcoal/60">Updated {item.updatedAt}</p>}
              </div>
              <span className="rounded-full bg-cloud px-3 py-1 text-xs font-semibold uppercase tracking-wide text-midnight">
                {item.key}
              </span>
            </div>

            <form action={saveContentAction} className="space-y-4">
              <input type="hidden" name="key" value={item.key} />
              <textarea
                name="json"
                defaultValue={item.json}
                rows={16}
                className="w-full rounded-md border border-silver/70 px-3 py-2 font-mono text-sm"
              />
              <button
                type="submit"
                className="rounded-md bg-midnight px-5 py-3 font-medium text-white transition-colors hover:bg-royal"
              >
                Save {item.label}
              </button>
            </form>
          </section>
        ))}
      </div>
    </main>
  );
}
