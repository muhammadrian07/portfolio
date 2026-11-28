import { pageHref, visiblePages } from './Pagination';

test('page links: page 1 is /blog, the rest are /blog/page/N', () => {
  expect(pageHref(1)).toBe('/blog');
  expect(pageHref(3)).toBe('/blog/page/3');
});

test('long page lists collapse around the current page', () => {
  expect(visiblePages(1, 2)).toEqual([1, 2]);
  expect(visiblePages(6, 12)).toEqual([1, null, 5, 6, 7, null, 12]);
  expect(visiblePages(1, 12)).toEqual([1, 2, null, 12]);
});
