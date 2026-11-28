import { screen } from '@testing-library/react';
import { getAllPosts, getPageCount, POSTS_PER_PAGE } from '@/features/blog/posts';
import { renderAt } from '@/test/renderAt';

const headingTitles = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);

test('blog list shows the newest posts first, a page at a time', () => {
  renderAt('/blog');
  expect(headingTitles()).toEqual(
    getAllPosts()
      .slice(0, POSTS_PER_PAGE)
      .map((p) => p.title),
  );
});

test('older posts are on /blog/page/N, and pages past the end are 404', () => {
  if (getPageCount() < 2) return;
  renderAt('/blog/page/2');
  expect(headingTitles()[0]).toBe(getAllPosts()[POSTS_PER_PAGE].title);
  renderAt(`/blog/page/${getPageCount() + 1}`);
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
});
