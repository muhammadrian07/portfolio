/**
 * Runs after `vite build`. It:
 * 1. Renders every page to static HTML with its own <title>, meta tags and
 *    JSON-LD, so Google and AI crawlers (which often don't run JavaScript)
 *    see the full content. This includes every Medium article.
 * 2. Writes sitemap.xml, robots.txt, llms.txt and llms-full.txt.
 *
 * Output files use the "page.html" form (/blog -> blog.html), which Vercel
 * (cleanUrls in vercel.json), Netlify, Cloudflare Pages and GitHub Pages serve at clean URLs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const { render, getPageMeta, renderHeadHtml, getSitemapEntries, getAllPosts, getPageCount, mediumBodies, site } =
  await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const posts = getAllPosts();

const pages = [
  { url: '/', file: 'index.html' },
  { url: '/blog', file: 'blog.html' },
  ...Array.from({ length: getPageCount() - 1 }, (_, i) => ({
    url: `/blog/page/${i + 2}`,
    file: `blog/page/${i + 2}.html`,
  })),
  ...posts.map((post) => ({ url: `/blog/${post.slug}`, file: `blog/${post.slug}.html` })),
  { url: '/404', file: '404.html' },
];

for (const { url, file } of pages) {
  // Replacer functions, not strings: article text may contain "$" sequences.
  const html = template
    .replace('<!--app-head-->', () => renderHeadHtml(getPageMeta(url)))
    .replace('<!--app-html-->', () => render(url));
  const outPath = path.join(distDir, file);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html);
}
const mediumCount = posts.filter((p) => p.source === 'medium').length;
console.log(`  prerendered ${pages.length} pages (${posts.length} posts, ${mediumCount} from Medium)`);

// ---------- sitemap.xml ----------
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${getSitemapEntries()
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
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  // Anthropic
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  // Google AI (Gemini / AI Overviews training)
  'Google-Extended',
  // Perplexity
  'PerplexityBot',
  'Perplexity-User',
  // Apple, Meta, Amazon, Microsoft, others
  'Applebot',
  'Applebot-Extended',
  'meta-externalagent',
  'FacebookBot',
  'Amazonbot',
  'Bingbot',
  'DuckAssistBot',
  'YouBot',
  'cohere-ai',
  'MistralAI-User',
  'CCBot',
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
const postLine = (p) =>
  `- [${p.title}](${site.url}/blog/${p.slug}): ${p.excerpt}${p.mediumUrl ? ` (also on Medium: ${p.mediumUrl})` : ''}`;
const llms = `# ${site.name}

> ${site.description}

${site.name} is a ${site.jobTitle} focused on ${site.skills.join(', ')}.

- Website: ${site.url}/
- Email: ${site.email}
${Object.entries(site.social)
  .map(([name, url]) => `- ${name[0].toUpperCase()}${name.slice(1)}: ${url}`)
  .join('\n')}

## Blog posts

${posts.map(postLine).join('\n')}

## Optional

- [Full text of recent posts](${site.url}/llms-full.txt)
`;
fs.writeFileSync(path.join(distDir, 'llms.txt'), llms);

/** Article HTML -> readable plain text with paragraph breaks. */
const htmlToText = (html) =>
  html
    .replace(/<(h2|h3)[^>]*>/g, '\n\n## ')
    .replace(/<li[^>]*>/g, '\n- ')
    .replace(/<\/(p|figure|pre|blockquote|ul|ol|h2|h3)>/g, '\n\n')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const LLMS_FULL_LIMIT = 30;
const llmsFull = `# ${site.name} – recent blog posts (full text)

> ${site.description}

${posts
  .slice(0, LLMS_FULL_LIMIT)
  .map((p) => {
    const body = p.source === 'medium' ? htmlToText(mediumBodies[p.slug] ?? '') : p.content.trim();
    return `---\n\n# ${p.title}\n\nURL: ${site.url}/blog/${p.slug}\n${p.mediumUrl ? `Original: ${p.mediumUrl}\n` : ''}Published: ${p.date}\nAuthor: ${site.name}\n\n${body}\n`;
  })
  .join('\n')}`;
fs.writeFileSync(path.join(distDir, 'llms-full.txt'), llmsFull);

fs.rmSync(ssrDir, { recursive: true, force: true });

console.log('  wrote sitemap.xml, robots.txt, llms.txt, llms-full.txt');
