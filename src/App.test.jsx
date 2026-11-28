import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from './App';
import { getAllPosts } from './lib/posts';
import { getPageMeta } from './lib/seo';
import { render as renderToHtml } from './entry-server';

const renderAt = (url) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  );

const [newest] = getAllPosts();

describe('pages', () => {
  test('home shows name, services and latest posts', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Muhammad Rian' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'AI Chatbots' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: newest.title })).toHaveAttribute('href', `/blog/${newest.slug}`);
  });

  test('blog list shows every post, newest first', () => {
    renderAt('/blog');
    const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual(getAllPosts().map((p) => p.title));
  });

  test('blog post renders markdown (bold, headings) without raw symbols', () => {
    renderAt('/blog/rag-customer-support-chatbots-guide');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Practical Guide');
    expect(screen.getByRole('heading', { level: 3, name: 'Step 1: Knowledge Base Preparation' })).toBeInTheDocument();
    expect(screen.getByText('Knowledge Base Management').tagName).toBe('STRONG');
    expect(document.body.textContent).not.toMatch(/\*\*|^#/m);
  });

  test('old numeric post links redirect to the slug', () => {
    renderAt('/blog/1');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Building Intelligent Systems with Retrieval-Augmented Generation',
    );
  });

  test('unknown pages show a 404', () => {
    renderAt('/does-not-exist');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  test('Blog nav link stays active on post pages', () => {
    renderAt(`/blog/${newest.slug}`);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const blogLink = [...nav.querySelectorAll('a')].find((a) => a.textContent === 'Blog');
    expect(blogLink).toHaveAttribute('aria-current', 'page');
  });
});

describe('newsletter', () => {
  test('no message while typing; confirmation only after submit', () => {
    const assign = vi.fn();
    Object.defineProperty(window, 'location', { value: { ...window.location, set href(v) { assign(v); } }, writable: true });
    renderAt('/');
    const input = screen.getByLabelText('Email address');
    fireEvent.change(input, { target: { value: 'a@b.com' } });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    fireEvent.submit(input.closest('form'));
    expect(screen.getByRole('status')).not.toBeEmptyDOMElement();
    expect(assign).toHaveBeenCalledWith(expect.stringContaining('mailto:'));
  });
});

describe('SEO', () => {
  test('each post has its own title, canonical and structured data', () => {
    for (const post of getAllPosts()) {
      const meta = getPageMeta(`/blog/${post.slug}`);
      expect(meta.title).toContain(post.title);
      expect(meta.canonical).toMatch(new RegExp(`/blog/${post.slug}$`));
      expect(meta.jsonLd[0]['@type']).toBe('BlogPosting');
      expect(meta.noindex).toBeFalsy();
    }
  });

  test('404 pages are noindex', () => {
    expect(getPageMeta('/nope').noindex).toBe(true);
  });

  test('server render contains the full article text for crawlers', () => {
    const html = renderToHtml(`/blog/${newest.slug}`);
    expect(html).toContain(newest.title);
    expect(html).toContain('<strong>');
  });
});
