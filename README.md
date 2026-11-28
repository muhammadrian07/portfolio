# Muhammad Rian – Portfolio

Personal site and blog of Muhammad Rian, AI Engineer. Built with React 19, React Router 7, Tailwind CSS and Vite.
Every page is pre-rendered to static HTML at build time, so Google and AI crawlers can read the full content without running JavaScript.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Local dev server at http://localhost:5173 |
| `npm run build` | Production build into `dist/` (pre-rendered pages, sitemap, robots.txt, llms.txt) |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the tests |

## Before you deploy

1. Copy `.env.example` to `.env` and set your real domain:
   ```
   VITE_SITE_URL=https://your-real-domain.com
   ```
   On Netlify / Vercel / Cloudflare Pages, add the same variable in the project's environment settings instead.
   Without it, the sitemap and canonical links point to a placeholder.
2. Optional: add EmailJS keys (see `.env.example`) so newsletter sign-ups are emailed to you.
   Without them, the form opens the visitor's email app with a pre-filled request.
3. Build command: `npm run build`, publish directory: `dist`.

## After you deploy: get indexed

1. Open [Google Search Console](https://search.google.com/search-console), add your domain and verify it.
2. Under **Sitemaps**, submit `https://your-domain.com/sitemap.xml`.
3. Use **URL Inspection** on a blog post and click **Request indexing**.
4. Optional: do the same in [Bing Webmaster Tools](https://www.bing.com/webmasters) (Bing also powers ChatGPT search and DuckDuckGo).

## Writing a new blog post

Add an entry to `src/data/blogs.js` with a unique `id`, a `slug`, `title`, `excerpt`, `date` (YYYY-MM-DD) and Markdown `content`.
Start sections with `##`. The post automatically gets its page, sitemap entry, structured data and an llms.txt entry on the next build.

## Project layout

```
index.html              HTML template (head tags are filled in per page at build time)
public/                 Favicon, app icons, social preview image, manifest
scripts/prerender.js    Build step: static HTML per page + sitemap.xml, robots.txt, llms.txt
src/site.config.js      Name, links, description, site URL — edit here once
src/data/blogs.js       Blog posts (Markdown)
src/lib/seo.js          Titles, meta tags, Open Graph and JSON-LD for every page
src/components/         Navbar, Footer, Hero, Services, BlogCard, Newsletter, …
src/pages/              Home, BlogList, BlogPost, NotFound
```
