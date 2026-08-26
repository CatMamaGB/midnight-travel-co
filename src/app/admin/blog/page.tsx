import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminSession } from "@/lib/adminAuth";
import { getAdminBlogRecords } from "@/lib/blogRepository";
import { BLOG_CATEGORY_TAXONOMY } from "@/lib/blogCategories";
import { saveBlogPostAction, seedBlogPostsAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Blog",
};

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; saved?: string; seeded?: string }>;
}) {
  await requireAdminSession();
  const params = await searchParams;
  const records = await getAdminBlogRecords();
  const editingRecord = records.find((record) => record.post.slug === params.edit);
  const post = editingRecord?.post;

  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-royal">Blog CMS</p>
          <h1 className="text-4xl font-semibold tracking-tight text-midnight">Write, preview, and publish posts</h1>
        </div>
        <form action={seedBlogPostsAction}>
          <button
            type="submit"
            className="rounded-md border border-midnight px-4 py-2 text-sm font-medium text-midnight transition-colors hover:bg-midnight hover:text-white"
          >
            Seed existing source posts
          </button>
        </form>
      </div>

      {(params.saved || params.seeded) && (
        <p className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          Blog changes were saved and public pages were revalidated.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-2xl font-semibold text-midnight">Posts</h2>
          <div className="mb-4">
            <Link href="/admin/blog" className="text-sm font-medium text-royal hover:text-midnight">
              Create a new post
            </Link>
          </div>
          <div className="space-y-4">
            {records.map((record) => (
              <article key={record.post.slug} className="rounded-xl border border-silver/50 p-4">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-cloud px-3 py-1 text-xs font-semibold uppercase tracking-wide text-midnight">
                    {record.status}
                  </span>
                  <span className="text-xs text-charcoal/60">{record.post.publishedAt}</span>
                </div>
                <h3 className="font-semibold text-midnight">{record.post.title}</h3>
                <p className="mt-1 text-sm text-charcoal/70">{record.post.excerpt}</p>
                <div className="mt-4 flex gap-4 text-sm font-medium">
                  <Link href={`/admin/blog?edit=${record.post.slug}`} className="text-royal hover:text-midnight">
                    Edit
                  </Link>
                  <Link href={`/blog/${record.post.slug}`} className="text-charcoal/70 hover:text-midnight">
                    View public
                  </Link>
                  <Link href={`/admin/blog/preview/${record.post.slug}`} className="text-charcoal/70 hover:text-midnight">
                    Preview
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-2xl font-semibold text-midnight">
            {post ? `Edit ${post.title}` : "Create a post"}
          </h2>
          <form action={saveBlogPostAction} className="space-y-5">
            <input type="hidden" name="driveContentId" defaultValue={editingRecord?.driveContentId ?? ""} />
            <input type="hidden" name="heroImageUrl" defaultValue={editingRecord?.heroImageUrl ?? ""} />
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-medium text-midnight">
                Status
                <select
                  name="status"
                  defaultValue={editingRecord?.status ?? "draft"}
                  className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-midnight">
                Slug
                <input
                  name="slug"
                  required
                  defaultValue={post?.slug ?? ""}
                  className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2"
                />
              </label>
            </div>

            <label className="block text-sm font-medium text-midnight">
              Title
              <input name="title" required defaultValue={post?.title ?? ""} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
            </label>
            <label className="block text-sm font-medium text-midnight">
              SEO title
              <input name="seoTitle" required defaultValue={post?.seoTitle ?? ""} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
            </label>
            <label className="block text-sm font-medium text-midnight">
              Excerpt
              <textarea name="excerpt" required defaultValue={post?.excerpt ?? ""} rows={3} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-medium text-midnight">
                Author
                <input name="author" required defaultValue={post?.author ?? "Alexa"} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
              </label>
              <label className="block text-sm font-medium text-midnight">
                Category
                <select name="category" required defaultValue={post?.category ?? ""} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2">
                  <option value="">Choose category</option>
                  {BLOG_CATEGORY_TAXONOMY.map((category) => (
                    <option key={category.slug} value={category.label}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-midnight">
                Published date
                <input name="publishedAt" required type="date" defaultValue={post?.publishedAt ?? new Date().toISOString().slice(0, 10)} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
              </label>
              <label className="block text-sm font-medium text-midnight">
                Reading time
                <input name="readingTime" required defaultValue={post?.readingTime ?? "5 min read"} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
              </label>
            </div>

            <label className="block text-sm font-medium text-midnight">
              Hero kicker
              <input name="heroKicker" required defaultValue={post?.heroKicker ?? ""} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
            </label>
            <label className="block text-sm font-medium text-midnight">
              Hero subtitle
              <textarea name="heroSubtitle" required defaultValue={post?.heroSubtitle ?? ""} rows={2} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
            </label>
            <label className="block text-sm font-medium text-midnight">
              Hero image upload
              <input name="heroImage" type="file" accept="image/*" className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
            </label>
            <label className="block text-sm font-medium text-midnight">
              Intro paragraphs, one per line
              <textarea name="intro" required defaultValue={post?.intro.join("\n") ?? ""} rows={5} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2 font-mono text-sm" />
            </label>
            <label className="block text-sm font-medium text-midnight">
              Sections JSON
              <textarea name="sectionsJson" required defaultValue={JSON.stringify(post?.sections ?? [], null, 2)} rows={14} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2 font-mono text-sm" />
            </label>
            <label className="block text-sm font-medium text-midnight">
              Final thoughts, one per line
              <textarea name="finalThoughts" required defaultValue={post?.finalThoughts.join("\n") ?? ""} rows={4} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2 font-mono text-sm" />
            </label>
            <label className="block text-sm font-medium text-midnight">
              SEO keywords, comma separated
              <input name="seoKeywords" defaultValue={post?.seoKeywords.join(", ") ?? ""} className="mt-2 w-full rounded-md border border-silver/70 px-3 py-2" />
            </label>

            <button type="submit" className="rounded-md bg-midnight px-5 py-3 font-medium text-white transition-colors hover:bg-royal">
              Save post
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
