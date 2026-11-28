import { formatDate, formatTag, getAllPosts, getRelatedPosts } from './posts';

test('posts are sorted newest first and all have the fields the site needs', () => {
  const posts = getAllPosts();
  for (let i = 1; i < posts.length; i += 1) {
    expect(posts[i - 1].publishedAt >= posts[i].publishedAt).toBe(true);
  }
  for (const post of posts) {
    expect(post.slug).toMatch(/^[a-z0-9-]+$/);
    expect(post.title).toBeTruthy();
    expect(post.excerpt).toBeTruthy();
    expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
  expect(new Set(posts.map((p) => p.slug)).size).toBe(posts.length);
});

test('tags read naturally', () => {
  expect(formatTag('mixture-of-experts')).toBe('Mixture of Experts');
  expect(formatTag('llm')).toBe('LLM');
  expect(formatTag('artificial-intelligence')).toBe('Artificial Intelligence');
});

test('dates format the same everywhere', () => {
  expect(formatDate('2026-03-15')).toBe('Mar 15, 2026');
});

test('related posts never include the post itself', () => {
  const [post] = getAllPosts();
  expect(getRelatedPosts(post, 2).map((p) => p.slug)).not.toContain(post.slug);
});
