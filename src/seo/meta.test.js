import { site } from '@/config/site';
import { getAllPosts } from '@/features/blog/posts';
import { getPageMeta, getSitemapEntries } from './meta';

test('each of your own posts has its own title, canonical and structured data', () => {
  for (const post of getAllPosts().filter((p) => p.source === 'local')) {
    const meta = getPageMeta(`/blog/${post.slug}`);
    expect(meta.title).toContain(post.title);
    expect(meta.canonical).toMatch(new RegExp(`/blog/${post.slug}$`));
    expect(meta.jsonLd[0]['@type']).toBe('BlogPosting');
    expect(meta.noindex).toBeFalsy();
  }
});

test('Medium posts point Google to the original and stay out of the sitemap', () => {
  const post = getAllPosts().find((p) => p.source === 'medium');
  if (!post) return;
  const meta = getPageMeta(`/blog/${post.slug}`);
  expect(meta.canonical).toBe(post.mediumUrl);
  expect(meta.jsonLd[0].image).toBe(post.image ?? `${site.url}${site.ogImage}`);
  const locs = getSitemapEntries().map((e) => e.loc);
  expect(locs.some((loc) => loc.endsWith(`/blog/${post.slug}`))).toBe(false);
  expect(locs.some((loc) => loc.endsWith('/blog'))).toBe(true);
});

test('404 pages are noindex', () => {
  expect(getPageMeta('/nope').noindex).toBe(true);
});
