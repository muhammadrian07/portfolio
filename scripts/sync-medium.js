/**
 * Medium → website sync.
 *
 * Reads the public Medium RSS feed, cleans each article and saves it into
 * src/content/medium/:
 *   posts.json             list of posts (title, date, tags, cover…) — small, used by the site
 *   articles/<slug>.html   cleaned article body, one file per post
 *
 * Medium's feed only contains the latest 10 posts, so new posts are ADDED to
 * what is already saved and nothing is ever removed. Run it daily (the GitHub
 * Action in .github/workflows/medium-sync.yml does this) and the blog keeps growing.
 *
 * Usage:
 *   npm run sync:medium            fail loudly if Medium can't be reached
 *   npm run sync:medium -- --soft  warn and keep the saved posts instead (used in builds)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { XMLParser } from 'fast-xml-parser';
import sanitizeHtml from 'sanitize-html';

export const MEDIUM_USERNAME = process.env.MEDIUM_USERNAME || 'rayankhanz1001';
export const FEED_URL = `https://medium.com/feed/@${MEDIUM_USERNAME}`;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_DIR = path.join(root, 'src', 'content', 'medium');
const LOCAL_POSTS_DIR = path.join(root, 'src', 'content', 'posts');
const INDEX_FILE = path.join(DATA_DIR, 'posts.json');
const CONTENT_DIR = path.join(DATA_DIR, 'articles');

const WORDS_PER_MINUTE = 230;
const EXCERPT_LENGTH = 180;
/** Below this many words the feed most likely holds only a members-only preview. */
const PREVIEW_WORD_LIMIT = 150;

// ---------- helpers ----------

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export function decodeEntities(text) {
  return String(text).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

const textOf = (html) =>
  decodeEntities(sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }))
    .replace(/\s+/g, ' ')
    .trim();

export function slugify(text) {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
    .replace(/-+$/, '');
}

const SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * https://medium.com/@me/my-post-title-7922eab77889 -> my-post-title
 * Returns '' unless the result is a plain slug (a-z, 0-9, dashes): slugs become
 * file names and URLs, so nothing else is allowed through.
 */
export function slugFromLink(link) {
  const last = new URL(link).pathname.split('/').filter(Boolean).pop() || '';
  const slug = last.replace(/-[0-9a-f]{8,16}$/, '').toLowerCase();
  return SAFE_SLUG.test(slug) ? slug : '';
}

/** The URL if it is a well-formed https:// address, otherwise null (blocks javascript:, data:, http: …). */
export function safeHttpsUrl(value) {
  try {
    const url = new URL(String(value).trim());
    return url.protocol === 'https:' && url.hostname ? url.href : null;
  } catch {
    return null;
  }
}

/** Italic-only paragraphs and "Chart: …" lines are image captions, not the opening. */
const isCaption = (paragraphHtml) =>
  /^\s*<em>[\s\S]*<\/em>\s*$/.test(paragraphHtml) ||
  /^(chart|diagram|figure|image|photo|source|illustration)\s*:/i.test(textOf(paragraphHtml));

function excerptFrom(html) {
  const paragraphs = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
  const opening = paragraphs.find((p) => !isCaption(p) && textOf(p).length > 0);
  const text = textOf(opening ?? html);
  if (text.length <= EXCERPT_LENGTH) return text;
  const cut = text.slice(0, EXCERPT_LENGTH).replace(/\s+\S*$/, '');
  return /[.!?]$/.test(cut) ? cut : `${cut}…`;
}

/**
 * Cleans Medium's HTML: drops scripts, styles and the tracking pixel, and
 * shifts headings down one level so the page title stays the only <h1>.
 */
export function cleanContent(html) {
  return sanitizeHtml(html, {
    allowedTags: [
      'h2',
      'h3',
      'h4',
      'p',
      'a',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'code',
      'pre',
      'blockquote',
      'ul',
      'ol',
      'li',
      'figure',
      'figcaption',
      'img',
      'br',
      'hr',
      'sub',
      'sup',
      'mark',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'loading', 'decoding'],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      // Medium uses <h3> for big headings and <h4> for small ones.
      h1: 'h2',
      h3: 'h2',
      h4: 'h3',
      a: (tagName, attribs) => ({
        tagName: 'a',
        attribs: /^https?:/i.test(attribs.href || '')
          ? { href: attribs.href, target: '_blank', rel: 'noopener noreferrer' }
          : { href: attribs.href || '#' },
      }),
      img: (tagName, attribs) => ({
        tagName: 'img',
        attribs: { src: attribs.src, alt: attribs.alt || '', loading: 'lazy', decoding: 'async' },
      }),
    },
    exclusiveFilter: (frame) => frame.tag === 'img' && /medium\.com\/_\/stat/.test(frame.attribs.src || ''),
  }).trim();
}

// ---------- feed parsing ----------

/** Turns Medium RSS XML into [{ meta, html }], newest first. */
export function parseFeed(xml) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    isArray: (name) => name === 'item' || name === 'category',
  });
  const items = parser.parse(xml)?.rss?.channel?.item ?? [];

  return items
    .map((item) => {
      let raw = String(item['content:encoded'] ?? item.description ?? '');
      const feedTitle = decodeEntities(String(item.title ?? '')).trim();

      // Medium cuts long titles in the feed ("…"); the article's first heading has the full one.
      let title = feedTitle;
      // (Sometimes it's a plain paragraph instead of a heading.)
      const heading = raw.match(/^\s*<(h[1-4]|p)>([\s\S]*?)<\/\1>/);
      if (heading) {
        const headingText = textOf(heading[2]);
        const prefix = feedTitle.replace(/…$/, '').trim().slice(0, 40);
        if (headingText && headingText.startsWith(prefix)) {
          title = headingText;
          raw = raw.slice(heading[0].length);
        }
      }

      // Fields used outside the sanitized article body are checked here: a broken or
      // malicious feed item is skipped rather than saved.
      const mediumUrl = safeHttpsUrl(String(item.link ?? '').split('?')[0]);
      const published = new Date(item.pubDate);
      if (!mediumUrl || Number.isNaN(published.getTime())) {
        console.warn(`  ⚠️  Skipped a feed item with an invalid link or date: ${String(item.link).slice(0, 80)}`);
        return null;
      }
      const guid = typeof item.guid === 'object' ? item.guid['#text'] : item.guid;
      const id = String(guid ?? mediumUrl)
        .split('/')
        .pop()
        .replace(/[^A-Za-z0-9_-]/g, '');
      const html = cleanContent(raw);
      const cover = html.match(/<img[^>]*src="([^"]+)"/);
      const updatedDate = item['atom:updated'] ? new Date(item['atom:updated']) : published;
      const updated = Number.isNaN(updatedDate.getTime()) ? published : updatedDate;
      const words = textOf(html).split(' ').filter(Boolean).length;

      return {
        meta: {
          id,
          slug: slugFromLink(mediumUrl) || slugify(title) || `post-${id.toLowerCase().replace(/_/g, '-')}`,
          title,
          excerpt: excerptFrom(html),
          date: published.toISOString().slice(0, 10),
          publishedAt: published.toISOString(),
          updatedAt: updated.toISOString(),
          tags: (item.category ?? []).map((c) => decodeEntities(String(c))),
          image: cover ? safeHttpsUrl(decodeEntities(cover[1])) : null,
          readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
          wordCount: words,
          isPreview: words < PREVIEW_WORD_LIMIT,
          mediumUrl,
        },
        html,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.meta.publishedAt.localeCompare(a.meta.publishedAt));
}

/**
 * Adds new posts to the saved list and refreshes edited ones. Never removes.
 * A post keeps its first slug forever so its URL never breaks.
 */
export function mergePosts(saved, incoming, reservedSlugs = new Set()) {
  const byId = new Map(saved.map((post) => [post.id, post]));
  const taken = new Set([...reservedSlugs, ...saved.map((post) => post.slug)]);

  for (const post of incoming) {
    const existing = byId.get(post.id);
    if (existing) {
      byId.set(post.id, { ...post, slug: existing.slug });
      continue;
    }
    let slug = post.slug;
    for (let n = 2; taken.has(slug); n += 1) slug = `${post.slug}-${n}`;
    taken.add(slug);
    byId.set(post.id, { ...post, slug });
  }

  return [...byId.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

// ---------- runner ----------

function writeIfChanged(file, content) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === content) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return true;
}

async function main() {
  const soft = process.argv.includes('--soft');

  let xml;
  try {
    const response = await fetch(FEED_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; portfolio-medium-sync/1.0)' },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    xml = await response.text();
  } catch (error) {
    const message = `Could not fetch ${FEED_URL}: ${error.message}`;
    if (soft) {
      console.warn(`  ⚠️  ${message}. Building with the posts already saved.`);
      return;
    }
    console.error(message);
    process.exit(1);
  }

  const parsed = parseFeed(xml);
  if (parsed.length === 0) {
    console.warn('  ⚠️  The Medium feed had no posts; nothing changed.');
    return;
  }

  // Slugs of your own Markdown posts are taken: a Medium post never replaces one.
  const localSlugs = fs.existsSync(LOCAL_POSTS_DIR)
    ? fs
        .readdirSync(LOCAL_POSTS_DIR)
        .filter((f) => f.endsWith('.md'))
        .map((f) => f.replace(/\.md$/, ''))
    : [];
  const saved = fs.existsSync(INDEX_FILE) ? JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8')) : [];
  const savedIds = new Set(saved.map((post) => post.id));
  const merged = mergePosts(
    saved,
    parsed.map((p) => p.meta),
    new Set(localSlugs),
  );

  const slugById = new Map(merged.map((post) => [post.id, post.slug]));
  let changedBodies = 0;
  for (const { meta, html } of parsed) {
    if (writeIfChanged(path.join(CONTENT_DIR, `${slugById.get(meta.id)}.html`), `${html}\n`)) changedBodies += 1;
  }
  const indexChanged = writeIfChanged(INDEX_FILE, `${JSON.stringify(merged, null, 2)}\n`);

  const added = parsed.filter((p) => !savedIds.has(p.meta.id)).length;
  console.log(
    `  Medium sync: ${parsed.length} in feed, ${added} new, ${merged.length} saved in total` +
      (indexChanged || changedBodies ? ` (${changedBodies} article file(s) written)` : ' (no changes)'),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
