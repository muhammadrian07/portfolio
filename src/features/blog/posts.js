import mediumPosts from '@/content/medium/posts.json';
import { parseFrontmatter } from './frontmatter';

const WORDS_PER_MINUTE = 220;
export const POSTS_PER_PAGE = 9;

export function readingTime(markdown) {
  const words = markdown.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/**
 * Every post has the same shape, wherever it comes from:
 * { slug, title, excerpt, date, publishedAt, tags, image, readingMinutes, source }
 * - source 'local':  src/content/posts/<slug>.md, body in `content` (Markdown)
 * - source 'medium': synced by scripts/sync-medium.js, body loaded from
 *                    src/content/medium/articles/<slug>.html, original at `mediumUrl`
 */
const localPosts = Object.entries(
  import.meta.glob('@/content/posts/*.md', { query: '?raw', import: 'default', eager: true }),
).map(([file, source]) => {
  const { data, content } = parseFrontmatter(source);
  const slug = file.split('/').pop().replace(/\.md$/, '');
  return {
    tags: [],
    image: null,
    ...data,
    slug,
    content,
    source: 'local',
    publishedAt: `${data.date}T00:00:00.000Z`,
    updatedAt: `${data.updatedDate ?? data.date}T00:00:00.000Z`,
    readingMinutes: readingTime(content),
  };
});

const syncedPosts = mediumPosts.map((post) => ({ ...post, source: 'medium' }));

const allPosts = [...localPosts, ...syncedPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

/** All posts, newest first. */
export function getAllPosts() {
  return allPosts;
}

export function getPostBySlug(slug) {
  return allPosts.find((post) => post.slug === slug);
}

/** Supports old numeric links like /blog/2 (local posts only). */
export function getPostById(id) {
  return localPosts.find((post) => String(post.id) === String(id));
}

export function getPageCount() {
  return Math.max(1, Math.ceil(allPosts.length / POSTS_PER_PAGE));
}

/** Posts for one page of the blog list (page numbers start at 1). */
export function getPostsPage(page) {
  const start = (page - 1) * POSTS_PER_PAGE;
  return allPosts.slice(start, start + POSTS_PER_PAGE);
}

/** Other posts to suggest under an article: shared tags first, then newest. */
export function getRelatedPosts(post, count = 2) {
  const others = allPosts.filter((p) => p.slug !== post.slug);
  const score = (p) => p.tags.filter((tag) => post.tags.includes(tag)).length;
  return [...others].sort((a, b) => score(b) - score(a) || b.publishedAt.localeCompare(a.publishedAt)).slice(0, count);
}

/** '2026-03-15' -> 'Mar 15, 2026'. Uses UTC so build and browser always agree. */
export function formatDate(isoDate) {
  return new Date(`${isoDate.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

const ACRONYMS = new Set([
  'ai',
  'ml',
  'llm',
  'llms',
  'rag',
  'nlp',
  'api',
  'gpu',
  'ui',
  'ux',
  'svm',
  'pca',
  'svd',
  'moe',
  'cnn',
  'rnn',
  'gpt',
]);
const SMALL_WORDS = new Set(['of', 'and', 'in', 'to', 'the', 'for', 'a', 'an', 'on', 'vs', 'with']);

/** 'mixture-of-experts' -> 'Mixture of Experts', 'llm' -> 'LLM' */
export function formatTag(tag) {
  return tag
    .split('-')
    .map((word, i) => {
      if (ACRONYMS.has(word)) return word.toUpperCase();
      if (i > 0 && SMALL_WORDS.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}
