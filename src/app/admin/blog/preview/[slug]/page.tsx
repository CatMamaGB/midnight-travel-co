import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminSession } from "@/lib/adminAuth";
import { getAdminBlogRecords } from "@/lib/blogRepository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog Preview",
};

export default async function AdminBlogPreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireAdminSession();
  const { slug } = await params;
  const records = await getAdminBlogRecords();
  const record = records.find((candidate) => candidate.post.slug === slug);

  if (!record) {
    notFound();
  }

  const post = record.post;

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8 rounded-2xl border border-gold/50 bg-white p-5 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-royal">
          Admin preview · {record.status}
        </p>
        <Link href={`/admin/blog?edit=${post.slug}`} className="mt-3 inline-flex text-sm font-medium text-royal hover:text-midnight">
          Back to editor
        </Link>
      </div>

      <article className="rounded-2xl bg-white p-8 shadow-sm md:p-12">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-royal">{post.heroKicker}</p>
        <h1 className="mb-4 text-4xl font-semibold tracking-tight text-midnight md:text-5xl">{post.title}</h1>
        <p className="mb-6 text-xl leading-8 text-charcoal/80">{post.heroSubtitle}</p>
        <div className="mb-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal/60">
          <span>{post.author}</span>
          <span>{post.readingTime}</span>
          <span>{post.publishedAt}</span>
        </div>

        <div className="space-y-6 text-lg leading-8 text-charcoal/85">
          {post.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-10 space-y-10">
          {post.sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-5 text-3xl font-semibold tracking-tight text-midnight">{section.title}</h2>
              {section.intro?.map((paragraph) => (
                <p key={paragraph} className="mb-4 text-lg leading-8 text-charcoal/85">
                  {paragraph}
                </p>
              ))}
              {section.bulletPoints && (
                <ul className="mb-6 list-disc space-y-3 pl-6 text-lg leading-8 text-charcoal/85 marker:text-gold">
                  {section.bulletPoints.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <section className="mt-10">
          <h2 className="mb-5 text-3xl font-semibold tracking-tight text-midnight">Final Thoughts</h2>
          {post.finalThoughts.map((paragraph) => (
            <p key={paragraph} className="mb-4 text-lg leading-8 text-charcoal/85">
              {paragraph}
            </p>
          ))}
        </section>
      </article>
    </main>
  );
}
