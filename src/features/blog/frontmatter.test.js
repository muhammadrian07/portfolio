import { parseFrontmatter } from './frontmatter';

test('reads settings and body from a Markdown post', () => {
  const { data, content } = parseFrontmatter(
    '---\nid: 4\ntitle: "RAG: a guide"\ndate: 2026-12-01\ntags: ["llm", "rag"]\n---\n\n## Hello\n',
  );
  expect(data).toEqual({ id: 4, title: 'RAG: a guide', date: '2026-12-01', tags: ['llm', 'rag'] });
  expect(content).toBe('## Hello');
});

test('a file without front matter is all body', () => {
  expect(parseFrontmatter('Just text')).toEqual({ data: {}, content: 'Just text' });
});
