import { screen } from '@testing-library/react';
import { getAllPosts } from '@/features/blog/posts';
import { renderAt } from '@/test/renderAt';

test('"Blog" stays highlighted on post pages', () => {
  renderAt(`/blog/${getAllPosts()[0].slug}`);
  const nav = screen.getByRole('navigation', { name: 'Main' });
  const blogLink = [...nav.querySelectorAll('a')].find((a) => a.textContent === 'Blog');
  expect(blogLink).toHaveAttribute('aria-current', 'page');
});
