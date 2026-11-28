# What was fixed and changed

## Bugs fixed

| #   | Problem                                                                                                                                  | Fix                                                                                                                                                                             | Where                                          |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 1   | Blog posts showed raw `**asterisks**`, `#### Step 1` became "# Step 1", bold labels and lists ran together, and the title appeared twice | Replaced the hand-written parser with `react-markdown`. Removed the duplicate title line and fixed heading levels (h1 → h2 → h3). The "Challenge/Solution" pairs are now a list | `src/pages/BlogPost.jsx`, `src/data/blogs.js`  |
| 2   | The newsletter showed "Thank you" while the visitor was typing and hid it on submit. Sign-ups were only logged to the console            | Proper states (sending / success / error). Sends through EmailJS when keys are set, otherwise opens the visitor's email app with a pre-filled request. Nothing is silently lost | `src/components/Newsletter.jsx`                |
| 3   | The only test always failed (it looked for "learn react")                                                                                | 10 real tests covering pages, Markdown, redirects, 404, nav state, newsletter and SEO tags                                                                                      | `src/App.test.jsx`                             |
| 4   | "Blog" wasn't highlighted in the menu on post pages                                                                                      | Uses `NavLink`, so it stays active on every `/blog/...` page                                                                                                                    | `src/components/Navbar.jsx`                    |
| 5   | The footer Twitter icon linked to twitter.com, not a profile                                                                             | Removed. The footer now shows Email, GitHub and LinkedIn                                                                                                                        | `src/components/Footer.jsx`, `SocialLinks.jsx` |
| 6   | `prose` classes did nothing (plugin missing)                                                                                             | Installed `@tailwindcss/typography` and styled the article text                                                                                                                 | `tailwind.config.js`                           |
| 7   | `.gitignore` line merged with a comment, so `*.pyc` wasn't ignored                                                                       | Rewritten. `dist/` is now ignored too                                                                                                                                           | `.gitignore`                                   |
| 8   | Unknown URLs showed the Home page                                                                                                        | Real 404 page, marked `noindex`                                                                                                                                                 | `src/pages/NotFound.jsx`                       |
| 9   | The Home page had no footer                                                                                                              | Shared layout gives every page the same navbar and footer                                                                                                                       | `src/components/Layout.jsx`                    |
| 10  | Opening a post link directly could 404 on static hosts                                                                                   | Every page is pre-rendered as its own HTML file                                                                                                                                 | `scripts/prerender.js`, `vercel.json`          |
| 11  | Green text/buttons (#257718) failed accessibility contrast on the dark background (3.1 : 1)                                              | Brighter green #22C55E (7.5 : 1). Added keyboard focus rings and a "Skip to content" link                                                                                       | `tailwind.config.js`, `src/index.css`          |
| 12  | The page didn't scroll to the top when opening a post                                                                                    | Scrolls to the top on every page change                                                                                                                                         | `src/components/Layout.jsx`                    |
| 13  | Font weights conflicted (`font-hero font-bold` etc.)                                                                                     | Cleaned up, one weight per element                                                                                                                                              | all components                                 |

## Crawling: Google and AI bots

- **Pre-rendering:** every page (home, blog, each post, 404) is built into real HTML. Google, ChatGPT, Claude, Perplexity and other crawlers see the full text without running JavaScript.
- **`sitemap.xml`:** generated on every build with every page and post date.
- **`robots.txt`:** allows all crawlers, lists the major AI bots by name (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, Google-Extended, PerplexityBot, Applebot-Extended, Meta, Amazon, Bing, CCBot and more) and points to the sitemap.
- **`llms.txt` and `llms-full.txt`:** a summary and the full text of all posts in the format AI assistants look for.
- **Unique title and description per page.** Before, every page had the same ones.
- **Canonical link on every page** to avoid duplicate-content issues.
- **Structured data (JSON-LD):** Person and WebSite on Home, Blog on the list, BlogPosting and breadcrumbs on each post.
- **Social previews:** Open Graph and Twitter cards with a new 1200×630 image (`public/og-image.png`).
- **Readable post URLs:** `/blog/building-intelligent-systems-with-rag` instead of `/blog/1`. Old numeric links redirect.
- **Dates in ISO format** with `<time>` tags, so crawlers read them correctly.

## Design

- Sticky translucent navbar with a Contact button
- Hero with a role line, "Get in touch" and "Read the blog" buttons, and social icons
- New "What I do" section (chatbots, voice bots, AI automation)
- "Latest articles" on the home page
- Blog cards with date and reading time; the whole card is clickable
- Post pages: author/date/reading-time line, readable article typography, "Keep reading" section
- Newsletter as a clean card
- New "R" logo for the favicon and app icons (replacing the default React logos)

## Cleanup

- Moved from Create React App (deprecated) to **Vite**: faster dev server and builds
- `react-router-dom` → `react-router` (v7 package)
- `emailjs-com` (deprecated) → `@emailjs/browser`, loaded only when the form is used
- Deleted unused files: `App.css`, `logo.svg`, `reportWebVitals.js`, `setupTests.js`, four unused SVGs in `public/`, `favicon.ico`
- Social icons defined once in `Icons.jsx` instead of copied in two places
- Site details (name, email, links, URL) live in one place: `src/site.config.js`
- `manifest.json` now uses your name, colours and icons, not "Create React App Sample"
- README rewritten with deploy and Google Search Console steps

## Still needed from you

1. **Set your real domain.** Create `.env` with `VITE_SITE_URL=https://your-domain.com` (or set it in your host's settings), then rebuild. Until then the sitemap uses a placeholder.
2. **Hosting settings:** build command `npm run build`, output folder `dist`.
3. **After deploying:** submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools.
4. _(Optional)_ Add EmailJS keys so newsletter sign-ups reach you automatically.
