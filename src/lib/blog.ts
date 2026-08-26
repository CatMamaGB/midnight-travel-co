import { BLOG_CATEGORY_TAXONOMY } from "@/lib/blogCategories";
import { getPublishedBlogPosts } from "@/lib/blogRepository";
export type { BlogPost, BlogSection } from "@/content/blog/types";

export async function getAllBlogPosts() {
  return getPublishedBlogPosts();
}

export async function getBlogPostBySlug(slug: string) {
  const blogPosts = await getAllBlogPosts();

  return blogPosts.find((post) => post.slug === slug);
}

export function slugifyBlogCategory(category: string) {
  return category
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getBlogPostsByCategorySlug(categorySlug: string) {
  const blogPosts = await getAllBlogPosts();

  return blogPosts.filter((post) => slugifyBlogCategory(post.category) === categorySlug);
}

export function getKnownBlogCategories() {
  return BLOG_CATEGORY_TAXONOMY;
}
