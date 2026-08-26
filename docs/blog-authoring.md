# Blog Authoring Guide

The blog is now managed through the protected `/admin/blog` portal. Google sign-in is restricted to
the email configured in `ADMIN_EMAIL`, and published posts are stored through Google Sheets and
Google Drive.

## Where Posts Live

- The admin post index lives in the `BlogPosts` Google Sheet tab.
- Structured post JSON lives in the configured Google Drive blog folder.
- Uploaded blog images live in the configured Google Drive media folder.
- Source files in `src/content/blog/` remain as fallback content and the migration seed.
- Shared blog types live in `src/content/blog/types.ts`.

## First-Time Migration

1. Configure `.env.local` from `.env.example`.
2. Share the Google Sheet and Drive folders with the service account email.
3. Sign in at `/admin` with the allowlisted Google account.
4. Open `/admin/blog`.
5. Click `Seed existing source posts`.
6. Review each seeded post in preview mode before making the Google-backed content source primary.

## How To Add a New Post

1. Open `/admin/blog`.
2. Fill in the post fields:
   - `slug`
   - `title`
   - `seoTitle`
   - `excerpt`
   - `category`
   - `publishedAt`
   - `readingTime`
   - `heroKicker`
   - `heroSubtitle`
   - `intro`
   - `sections`
   - `finalThoughts`
   - `seoKeywords`
3. Add `sections` as JSON that matches the existing `BlogSection` type.
4. Upload a hero image if needed.
5. Save as `draft`.
6. Use the admin preview link to review the draft.
7. Change status to `published` when ready.
8. Run locally before deployment changes:

```bash
npm run lint
npm run test
```

## Content Structure Notes

- Use `intro` for opening paragraphs.
- Use `sections` for the main article flow.
- Use `subSections` when a section needs nested supporting content.
- Use `comparisonTable` only when a side-by-side comparison is genuinely helpful.

## Editorial Guidelines

- Write for real travelers first, SEO second.
- Keep advice specific and actionable.
- Avoid credential or supplier claims that cannot be substantiated.
- Prefer clear recommendations over keyword-heavy filler.

## Fallback Behavior

If Google Sheets or Drive is temporarily unavailable, the public blog falls back to the source posts
in `src/content/blog/` so the site does not go blank.
