/**
 * Runs after `vite build`. It:
 * 1. Renders every page to static HTML with its own <title>, meta tags and
 *    JSON-LD, so Google and AI crawlers (which often don't run JavaScript)
 *    see the full content.
 * 2. Writes sitemap.xml, robots.txt, llms.txt and llms-full.txt.
 *
 * Output files use the "page.html" form (/blog -> blog.html), which Netlify,
 * Cloudflare Pages, GitHub Pages and Vercel (via vercel.json) serve at clean URLs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const { render, getPageMeta, renderHeadHtml, getAllPosts, site } = await import(
  pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
);

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const posts = getAllPosts();

const pages = [
  { url: '/', file: 'index.html' },
  { url: '/blog', file: 'blog.html' },
  ...posts.map((post) => ({ url: `/blog/${post.slug}`, file: `blog/${post.slug}.html` })),
  { url: '/404', file: '404.html' },
];

for (const { url, file } of pages) {
  const html = template
    .replace('<!--app-head-->', renderHeadHtml(getPageMeta(url)))
    .replace('<!--app-html-->', render(url));
  const outPath = path.join(distDir, file);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html);
  console.log(`  prerendered ${url.padEnd(48)} -> dist/${file}`);
}

// ---------- sitemap.xml ----------
const latest = posts[0]?.date;
const sitemapEntries = [
  { loc: `${site.url}/`, lastmod: latest, changefreq: 'monthly', priority: '1.0' },
  { loc: `${site.url}/blog`, lastmod: latest, changefreq: 'weekly', priority: '0.8' },
  ...posts.map((post) => ({
    loc: `${site.url}/blog/${post.slug}`,
    lastmod: post.date,
    changefreq: 'yearly',
    priority: '0.7',
  })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ''}
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);

// ---------- robots.txt ----------
// Everything is open to every crawler. AI crawlers are also listed by name,
// because some only act on rules that mention them explicitly.
const aiBots = [
  // OpenAI
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  // Anthropic
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai',
  // Google AI (Gemini / AI Overviews training)
  'Google-Extended',
  // Perplexity
  'PerplexityBot', 'Perplexity-User',
  // Apple, Meta, Amazon, Microsoft, others
  'Applebot', 'Applebot-Extended', 'meta-externalagent', 'FacebookBot', 'Amazonbot',
  'Bingbot', 'DuckAssistBot', 'YouBot', 'cohere-ai', 'MistralAI-User', 'CCBot',
];
const robots = `# robots.txt for ${site.url}
# All search engines and AI crawlers are welcome to index this site.

User-agent: *
Allow: /

${aiBots.map((bot) => `User-agent: ${bot}`).join('\n')}
Allow: /

Sitemap: ${site.url}/sitemap.xml
`;
fs.writeFileSync(path.join(distDir, 'robots.txt'), robots);

// ---------- llms.txt (https://llmstxt.org) ----------
const llms = `# ${site.name}

> ${site.description}

${site.name} is an ${site.jobTitle} focused on ${site.skills.join(', ')}.

- Website: ${site.url}/
- Email: ${site.email}
- GitHub: ${site.social.github}
- LinkedIn: ${site.social.linkedin}

## Blog posts

${posts.map((p) => `- [${p.title}](${site.url}/blog/${p.slug}): ${p.excerpt}`).join('\n')}

## Optional

- [Full text of all posts](${site.url}/llms-full.txt)
`;
fs.writeFileSync(path.join(distDir, 'llms.txt'), llms);

const llmsFull = `# ${site.name} – all blog posts

> ${site.description}

${posts
  .map((p) => `---\n\n# ${p.title}\n\nURL: ${site.url}/blog/${p.slug}\nPublished: ${p.date}\nAuthor: ${site.name}\n\n${p.content.trim()}\n`)
  .join('\n')}`;
fs.writeFileSync(path.join(distDir, 'llms-full.txt'), llmsFull);

fs.rmSync(ssrDir, { recursive: true, force: true });

console.log('  wrote sitemap.xml, robots.txt, llms.txt, llms-full.txt');

if (site.isPlaceholderUrl) {
  console.warn(`
  ⚠️  VITE_SITE_URL is not set, so the sitemap, robots.txt and canonical links
     point to ${site.url}. Create a .env file with your real domain:
         VITE_SITE_URL=https://your-real-domain.com
     (or set it in your hosting provider's environment variables) and rebuild.
`);
}
