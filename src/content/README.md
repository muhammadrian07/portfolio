# Content

- `posts/` — posts you write yourself. One Markdown file per post; the file name is the URL
  (`my-new-post.md` → `/blog/my-new-post`). Start each file with:

  ```
  ---
  id: 4
  title: "Your post title"
  excerpt: "One or two sentences shown on the blog list and in search results."
  date: 2026-12-01
  tags: ["machine-learning", "llm"]
  ---
  ```

  Then write the post in Markdown. Start sections with `##`.

- `medium/` — posts synced from Medium by `npm run sync:medium` (and the GitHub Action).
  Don't edit these by hand; they're overwritten when the post changes on Medium.
