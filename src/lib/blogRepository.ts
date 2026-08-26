import { blogPosts as staticBlogPosts } from "@/content/blog";
import { BlogPost } from "@/content/blog/types";
import {
  appendSheetRow,
  createGoogleWorkspaceClients,
  ensureSheetHeaders,
  getAdminSheetNames,
  isGoogleWorkspaceConfigured,
  isProductionBuildPhase,
  readJsonFromDrive,
  readSheetRows,
  updateSheetRange,
  writeJsonToDrive,
} from "@/lib/googleWorkspace";

const BLOG_HEADERS = [
  "Slug",
  "Status",
  "Title",
  "SEO Title",
  "Excerpt",
  "Author",
  "Category",
  "Published At",
  "Reading Time",
  "Hero Kicker",
  "Hero Subtitle",
  "SEO Keywords",
  "Drive Content ID",
  "Hero Image URL",
  "Updated At",
  "Created At",
  "Post JSON Backup",
] as const;

export type BlogStatus = "draft" | "published" | "archived";

export interface AdminBlogRecord {
  post: BlogPost;
  status: BlogStatus;
  driveContentId: string;
  heroImageUrl: string;
  updatedAt: string;
  createdAt: string;
}

const columnIndex = Object.fromEntries(BLOG_HEADERS.map((header, index) => [header, index]));

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function slugifyPostTitle(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseJsonField<T>(value: string, fallback: T): T {
  if (!value.trim()) {
    return fallback;
  }

  return JSON.parse(value) as T;
}

export function validateBlogPost(candidate: unknown): BlogPost {
  const post = candidate as Partial<BlogPost>;
  const requiredStringFields: (keyof BlogPost)[] = [
    "slug",
    "title",
    "seoTitle",
    "excerpt",
    "author",
    "category",
    "publishedAt",
    "readingTime",
    "heroKicker",
    "heroSubtitle",
  ];

  for (const field of requiredStringFields) {
    if (!asString(post[field])) {
      throw new Error(`Missing required blog field: ${field}`);
    }
  }

  if (!Array.isArray(post.intro) || post.intro.length === 0) {
    throw new Error("A blog post needs at least one intro paragraph.");
  }

  if (!Array.isArray(post.sections)) {
    throw new Error("Blog sections must be an array.");
  }

  if (!Array.isArray(post.finalThoughts) || post.finalThoughts.length === 0) {
    throw new Error("A blog post needs final thoughts.");
  }

  if (!Array.isArray(post.seoKeywords)) {
    throw new Error("SEO keywords must be an array.");
  }

  return {
    slug: slugifyPostTitle(asString(post.slug)),
    title: asString(post.title),
    seoTitle: asString(post.seoTitle),
    excerpt: asString(post.excerpt),
    author: asString(post.author),
    category: asString(post.category),
    publishedAt: asString(post.publishedAt),
    readingTime: asString(post.readingTime),
    heroKicker: asString(post.heroKicker),
    heroSubtitle: asString(post.heroSubtitle),
    intro: post.intro.map(String),
    sections: post.sections,
    finalThoughts: post.finalThoughts.map(String),
    seoKeywords: post.seoKeywords.map(String),
  };
}

function rowToRecord(row: unknown[]): Omit<AdminBlogRecord, "post"> & { postBackup: string } {
  return {
    status: (asString(row[columnIndex.Status]) || "draft") as BlogStatus,
    driveContentId: asString(row[columnIndex["Drive Content ID"]]),
    heroImageUrl: asString(row[columnIndex["Hero Image URL"]]),
    updatedAt: asString(row[columnIndex["Updated At"]]),
    createdAt: asString(row[columnIndex["Created At"]]),
    postBackup: asString(row[columnIndex["Post JSON Backup"]]),
  };
}

async function readPostFromRecord(record: ReturnType<typeof rowToRecord>) {
  const { drive } = createGoogleWorkspaceClients();

  if (record.driveContentId) {
    return validateBlogPost(await readJsonFromDrive<BlogPost>(drive, record.driveContentId));
  }

  return validateBlogPost(parseJsonField<BlogPost>(record.postBackup, staticBlogPosts[0]));
}

function recordToRow(record: AdminBlogRecord) {
  return [
    record.post.slug,
    record.status,
    record.post.title,
    record.post.seoTitle,
    record.post.excerpt,
    record.post.author,
    record.post.category,
    record.post.publishedAt,
    record.post.readingTime,
    record.post.heroKicker,
    record.post.heroSubtitle,
    record.post.seoKeywords.join(", "),
    record.driveContentId,
    record.heroImageUrl,
    record.updatedAt,
    record.createdAt,
    JSON.stringify(record.post),
  ];
}

export async function getAdminBlogRecords(): Promise<AdminBlogRecord[]> {
  if (!isGoogleWorkspaceConfigured() || isProductionBuildPhase()) {
    return staticBlogPosts.map((post) => ({
      post,
      status: "published",
      driveContentId: "",
      heroImageUrl: "",
      updatedAt: post.publishedAt,
      createdAt: post.publishedAt,
    }));
  }

  const { sheets, spreadsheetId } = createGoogleWorkspaceClients();
  const { blogPosts } = getAdminSheetNames();
  await ensureSheetHeaders(sheets, spreadsheetId, blogPosts, BLOG_HEADERS);
  const rows = await readSheetRows(sheets, spreadsheetId, blogPosts);
  const records = await Promise.all(
    rows.slice(1).map(async (row) => {
      const rowRecord = rowToRecord(row);

      return {
        ...rowRecord,
        post: await readPostFromRecord(rowRecord),
      };
    })
  );

  return records.sort((first, second) => second.post.publishedAt.localeCompare(first.post.publishedAt));
}

export async function getPublishedBlogPosts() {
  try {
    const records = await getAdminBlogRecords();
    const posts = records.filter((record) => record.status === "published").map((record) => record.post);

    return posts.length > 0 ? posts : staticBlogPosts;
  } catch (error) {
    console.error("Unable to read Google-backed blog posts:", error);
    return staticBlogPosts;
  }
}

export async function saveBlogRecord({
  post,
  status,
  existingDriveContentId,
  heroImageUrl,
}: {
  post: BlogPost;
  status: BlogStatus;
  existingDriveContentId?: string;
  heroImageUrl?: string;
}) {
  if (!isGoogleWorkspaceConfigured()) {
    throw new Error("Google Sheets service account credentials are not configured.");
  }

  const { sheets, drive, spreadsheetId } = createGoogleWorkspaceClients();
  const { blogPosts } = getAdminSheetNames();
  const now = new Date().toISOString();
  await ensureSheetHeaders(sheets, spreadsheetId, blogPosts, BLOG_HEADERS);

  const rows = await readSheetRows(sheets, spreadsheetId, blogPosts);
  const existingIndex = rows.findIndex((row, index) => index > 0 && asString(row[0]) === post.slug);
  const existing = existingIndex > 0 ? rowToRecord(rows[existingIndex]) : null;
  const folderId = process.env.GOOGLE_DRIVE_BLOG_FOLDER_ID?.trim();
  const driveContentId = folderId
    ? await writeJsonToDrive({
        drive,
        folderId,
        fileName: `${post.slug}.json`,
        json: post,
        fileId: existingDriveContentId || existing?.driveContentId || undefined,
      })
    : existingDriveContentId || existing?.driveContentId || "";

  const record: AdminBlogRecord = {
    post,
    status,
    driveContentId,
    heroImageUrl: heroImageUrl || existing?.heroImageUrl || "",
    updatedAt: now,
    createdAt: existing?.createdAt || now,
  };

  if (existingIndex > 0) {
    await updateSheetRange(sheets, spreadsheetId, `${blogPosts}!A${existingIndex + 1}:Q${existingIndex + 1}`, [
      recordToRow(record),
    ]);
  } else {
    await appendSheetRow(sheets, spreadsheetId, blogPosts, recordToRow(record));
  }

  return record;
}

export async function seedBlogRecordsFromSource() {
  if (!isGoogleWorkspaceConfigured()) {
    throw new Error("Google Sheets service account credentials are not configured.");
  }

  const saved: AdminBlogRecord[] = [];

  for (const post of staticBlogPosts) {
    saved.push(
      await saveBlogRecord({
        post,
        status: "published",
      })
    );
  }

  return saved;
}
