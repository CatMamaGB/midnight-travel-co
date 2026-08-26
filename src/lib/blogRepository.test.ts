import { slugifyPostTitle, validateBlogPost } from "@/lib/blogRepository";
import { BlogPost } from "@/content/blog/types";

const validPost: BlogPost = {
  slug: "Disney Planning Tips!",
  title: "Disney Planning Tips",
  seoTitle: "Disney Planning Tips for Families",
  excerpt: "Helpful planning tips for families.",
  author: "Alexa",
  category: "Disney",
  publishedAt: "2026-08-26",
  readingTime: "5 min read",
  heroKicker: "Disney Guide",
  heroSubtitle: "Plan a smoother trip.",
  intro: ["Start with your travelers."],
  sections: [
    {
      title: "Choose priorities",
      intro: ["Decide what matters most."],
    },
  ],
  finalThoughts: ["A clear plan reduces stress."],
  seoKeywords: ["disney planning"],
};

describe("blogRepository", () => {
  it("normalizes slugs for saved posts", () => {
    expect(slugifyPostTitle("Disney & Universal: First Timer Guide")).toBe(
      "disney-and-universal-first-timer-guide"
    );
    expect(validateBlogPost(validPost).slug).toBe("disney-planning-tips");
  });

  it("rejects posts that are missing required publishing fields", () => {
    expect(() =>
      validateBlogPost({
        ...validPost,
        title: "",
      })
    ).toThrow("Missing required blog field: title");
  });

  it("requires body content before publishing can be saved", () => {
    expect(() =>
      validateBlogPost({
        ...validPost,
        intro: [],
      })
    ).toThrow("A blog post needs at least one intro paragraph.");
  });
});
