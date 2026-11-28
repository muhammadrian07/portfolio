import { screen } from '@testing-library/react';
import { getAllPosts } from '@/features/blog/posts';
import { renderAt } from '@/test/renderAt';

test('a Markdown post renders bold text and headings without raw symbols', () => {
  renderAt('/blog/rag-customer-support-chatbots-guide');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Practical Guide');
  expect(screen.getByRole('heading', { level: 3, name: 'Step 1: Knowledge Base Preparation' })).toBeInTheDocument();
  expect(screen.getByText('Knowledge Base Management').tagName).toBe('STRONG');
  expect(document.body.textContent).not.toMatch(/\*\*|^#/m);
});

test('a Medium post loads its full article and links to the original', async () => {
  const post = getAllPosts().find((p) => p.source === 'medium');
  if (!post) return;
  renderAt(`/blog/${post.slug}`);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(post.title);
  await screen.findByText((_, el) => el?.dataset?.mediumSlug === post.slug);
  const mediumLinks = screen.getAllByRole('link', { name: 'Medium' }).map((a) => a.getAttribute('href'));
  expect(mediumLinks).toContain(post.mediumUrl);
});

test('old numeric post links redirect to the slug', () => {
  renderAt('/blog/1');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Building Intelligent Systems with Retrieval-Augmented Generation',
  );
});
