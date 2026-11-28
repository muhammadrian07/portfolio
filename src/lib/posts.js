import { blogPosts } from '../data/blogs';

const WORDS_PER_MINUTE = 220;

/** All posts, newest first. */
export function getAllPosts() {
  return [...blogPosts].sort((a, b) => b.date.localeCompare(a.date));
}

export function getPostBySlug(slug) {
  return blogPosts.find((post) => post.slug === slug);
}

/** Supports old numeric links like /blog/2. */
export function getPostById(id) {
  return blogPosts.find((post) => String(post.id) === String(id));
}

export function readingTime(markdown) {
  const words = markdown.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** '2026-03-15' -> 'Mar 15, 2026'. Uses UTC so build and browser always agree. */
export function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
