"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/adminAuth";
import { logAdminAction } from "@/lib/adminAudit";
import { BlogStatus, parseJsonField, saveBlogRecord, seedBlogRecordsFromSource, validateBlogPost } from "@/lib/blogRepository";
import { saveEditableContent } from "@/lib/contentRepository";
import { createGoogleWorkspaceClients, uploadPublicMediaToDrive } from "@/lib/googleWorkspace";
import { updateAdminInquiry } from "@/lib/inquiryRepository";

function getFormString(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

function getAdminEmail(session: Awaited<ReturnType<typeof requireAdminSession>>) {
  return session.user?.email ?? "unknown-admin";
}

function revalidatePublicContent() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/special-offers");
  revalidatePath("/destinations");
  revalidatePath("/vacation-types");
  revalidatePath("/planning-tools");
  revalidatePath("/services");
  revalidatePath("/faq");
}

async function uploadHeroImage(formData: FormData, slug: string) {
  const file = formData.get("heroImage");

  if (!(file instanceof File) || file.size === 0) {
    return "";
  }

  const folderId = process.env.GOOGLE_DRIVE_MEDIA_FOLDER_ID?.trim();

  if (!folderId) {
    throw new Error("GOOGLE_DRIVE_MEDIA_FOLDER_ID is required before uploading media.");
  }

  const { drive } = createGoogleWorkspaceClients();
  const extension = file.name.split(".").pop() || "bin";
  const buffer = Buffer.from(await file.arrayBuffer());
  const media = await uploadPublicMediaToDrive({
    drive,
    folderId,
    fileName: `${slug}-${Date.now()}.${extension}`,
    mimeType: file.type || "application/octet-stream",
    buffer,
  });

  return media.url;
}

export async function saveBlogPostAction(formData: FormData) {
  const session = await requireAdminSession();
  const slug = getFormString(formData, "slug");
  const sections = parseJsonField(getFormString(formData, "sectionsJson"), []);
  const status = (getFormString(formData, "status") || "draft") as BlogStatus;
  const post = validateBlogPost({
    slug,
    title: getFormString(formData, "title"),
    seoTitle: getFormString(formData, "seoTitle"),
    excerpt: getFormString(formData, "excerpt"),
    author: getFormString(formData, "author") || "Alexa",
    category: getFormString(formData, "category"),
    publishedAt: getFormString(formData, "publishedAt"),
    readingTime: getFormString(formData, "readingTime"),
    heroKicker: getFormString(formData, "heroKicker"),
    heroSubtitle: getFormString(formData, "heroSubtitle"),
    intro: getFormString(formData, "intro").split(/\n+/).map((item) => item.trim()).filter(Boolean),
    sections,
    finalThoughts: getFormString(formData, "finalThoughts").split(/\n+/).map((item) => item.trim()).filter(Boolean),
    seoKeywords: getFormString(formData, "seoKeywords").split(",").map((item) => item.trim()).filter(Boolean),
  });
  const heroImageUrl = await uploadHeroImage(formData, post.slug);

  await saveBlogRecord({
    post,
    status,
    existingDriveContentId: getFormString(formData, "driveContentId"),
    heroImageUrl: heroImageUrl || getFormString(formData, "heroImageUrl"),
  });

  revalidatePath(`/blog/${post.slug}`);
  revalidatePath(`/blog/category/${post.category}`);
  revalidatePublicContent();

  await logAdminAction({
    adminEmail: getAdminEmail(session),
    action: status === "published" ? "publish" : "save",
    resourceType: "blog",
    resourceId: post.slug,
    summary: `${status} blog post "${post.title}"`,
  });

  redirect("/admin/blog?saved=1");
}

export async function seedBlogPostsAction() {
  const session = await requireAdminSession();
  const records = await seedBlogRecordsFromSource();

  revalidatePublicContent();

  await logAdminAction({
    adminEmail: getAdminEmail(session),
    action: "seed",
    resourceType: "blog",
    resourceId: "source-posts",
    summary: `Seeded ${records.length} source blog posts into Google storage.`,
  });

  redirect("/admin/blog?seeded=1");
}

export async function updateInquiryAction(formData: FormData) {
  const session = await requireAdminSession();
  const rowNumber = Number(getFormString(formData, "rowNumber"));
  const leadId = getFormString(formData, "leadId");

  if (!Number.isInteger(rowNumber) || rowNumber < 2) {
    throw new Error("Invalid inquiry row.");
  }

  await updateAdminInquiry({
    rowNumber,
    status: getFormString(formData, "status"),
    assignedTo: getFormString(formData, "assignedTo"),
    internalNotes: getFormString(formData, "internalNotes"),
  });

  await logAdminAction({
    adminEmail: getAdminEmail(session),
    action: "update",
    resourceType: "inquiry",
    resourceId: leadId,
    summary: `Updated workflow fields for ${leadId}.`,
  });

  revalidatePath("/admin/inquiries");
  redirect("/admin/inquiries?saved=1");
}

export async function saveContentAction(formData: FormData) {
  const session = await requireAdminSession();
  const key = getFormString(formData, "key");

  await saveEditableContent({
    key,
    json: getFormString(formData, "json"),
  });

  revalidatePublicContent();

  await logAdminAction({
    adminEmail: getAdminEmail(session),
    action: "update",
    resourceType: "content",
    resourceId: key,
    summary: `Updated editable content area ${key}.`,
  });

  redirect(`/admin/content?updated=${encodeURIComponent(key)}`);
}
