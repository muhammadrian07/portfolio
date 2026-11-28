import { screen } from '@testing-library/react';
import { getAllPosts } from '@/features/blog/posts';
import { renderAt } from '@/test/renderAt';

test('home shows name, services and latest posts', () => {
  const [newest] = getAllPosts();
  renderAt('/');
  expect(screen.getByRole('heading', { level: 1, name: 'Muhammad Rian' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'AI Development' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: newest.title })).toHaveAttribute('href', `/blog/${newest.slug}`);
});
