/** Whole-app checks: routing and what crawlers receive from the build. */
import { screen } from '@testing-library/react';
import { render as renderToHtml } from '@/entry-server';
import { getAllPosts } from '@/features/blog/posts';
import { renderAt } from './renderAt';

test('unknown pages show a 404', () => {
  renderAt('/does-not-exist');
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
});

test('server render contains the full article text for crawlers', () => {
  const local = getAllPosts().find((p) => p.source === 'local');
  const localHtml = renderToHtml(`/blog/${local.slug}`);
  expect(localHtml).toContain(local.title);
  expect(localHtml).toContain('<strong>');

  const medium = getAllPosts().find((p) => p.source === 'medium');
  if (!medium) return;
  const mediumHtml = renderToHtml(`/blog/${medium.slug}`);
  expect(mediumHtml).toContain(`data-medium-slug="${medium.slug}"`);
  expect(mediumHtml.match(/<p>/g).length).toBeGreaterThan(5);
});
