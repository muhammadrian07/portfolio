import { cleanContent, mergePosts, parseFeed, slugFromLink } from './sync-medium.js';

const item = (id, title, body, date = 'Sat, 28 Nov 2026 19:01:09 GMT') => `
  <item>
    <title><![CDATA[${title}]]></title>
    <link>https://medium.com/@me/${id}-post-title-${id}abcdef12?source=rss</link>
    <guid isPermaLink="false">https://medium.com/p/${id}abcdef12</guid>
    <category><![CDATA[machine-learning]]></category>
    <category><![CDATA[llm]]></category>
    <pubDate>${date}</pubDate>
    <atom:updated>2026-11-29T10:00:00.000Z</atom:updated>
    <content:encoded><![CDATA[${body}]]></content:encoded>
  </item>`;

const feed = (...items) =>
  `<?xml version="1.0"?><rss xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom"><channel>${items.join('')}</channel></rss>`;

describe('Medium sync', () => {
  test('parses posts, recovers the full title and finds the cover image', () => {
    const [post] = parseFeed(
      feed(
        item(
          'a1',
          'A very long title that Medium cuts…',
          '<h3>A very long title that Medium cuts in the feed, but not here</h3><figure><img src="https://cdn-images-1.medium.com/x.png" alt="" /></figure><p>First paragraph &amp; more.</p>',
        ),
      ),
    );
    expect(post.meta.title).toBe('A very long title that Medium cuts in the feed, but not here');
    expect(post.meta.image).toBe('https://cdn-images-1.medium.com/x.png');
    expect(post.meta.excerpt).toBe('First paragraph & more.');
    expect(post.meta.tags).toEqual(['machine-learning', 'llm']);
    expect(post.meta.date).toBe('2026-11-28');
    expect(post.meta.mediumUrl).not.toContain('?');
    expect(post.html).not.toContain('<h3>A very long title');
  });

  test('cleans article HTML: no scripts, no tracking pixel, headings shifted below the page h1', () => {
    const html = cleanContent(
      '<h3>Big</h3><h4>Small</h4><script>alert(1)</script><p onclick="x()">Hi <a href="https://x.com">x</a></p><img src="https://medium.com/_/stat?event=post" width="1" height="1">',
    );
    expect(html).toContain('<h2>Big</h2>');
    expect(html).toContain('<h3>Small</h3>');
    expect(html).not.toMatch(/script|onclick|_\/stat/);
    expect(html).toContain('rel="noopener noreferrer"');
  });

  test("never removes saved posts and keeps each post's first URL", () => {
    const saved = [{ id: 'old', slug: 'old-post', publishedAt: '2026-01-01T00:00:00.000Z', title: 'Old' }];
    const merged = mergePosts(saved, [
      { id: 'new', slug: 'new-post', publishedAt: '2026-02-01T00:00:00.000Z', title: 'New' },
      { id: 'old', slug: 'renamed-on-medium', publishedAt: '2026-01-01T00:00:00.000Z', title: 'Old (edited)' },
    ]);
    expect(merged.map((p) => p.slug)).toEqual(['new-post', 'old-post']);
    expect(merged[1].title).toBe('Old (edited)');
  });

  test('avoids slug clashes with existing posts', () => {
    const merged = mergePosts(
      [],
      [{ id: 'x', slug: 'taken', publishedAt: '2026-01-01T00:00:00.000Z' }],
      new Set(['taken']),
    );
    expect(merged[0].slug).toBe('taken-2');
  });

  test('slug comes from the Medium link without its id', () => {
    expect(slugFromLink('https://medium.com/@me/self-attention-explained-7922eab77889')).toBe(
      'self-attention-explained',
    );
  });
});

describe('Medium content quirks', () => {
  test('a title written as a plain paragraph is removed, and captions are not used as excerpts', () => {
    const [post] = parseFeed(
      feed(
        item(
          'b2',
          'Support Vector Machine Example: The Maximum…',
          '<p>Support Vector Machine Example: The Maximum Margin, Worked by Hand</p><figure><img src="https://cdn-images-1.medium.com/y.png" /></figure><p><em>Chart: the line.</em></p><p>Eight points, two classes.</p>',
        ),
      ),
    );
    expect(post.meta.title).toBe('Support Vector Machine Example: The Maximum Margin, Worked by Hand');
    expect(post.html.startsWith('<figure>')).toBe(true);
    expect(post.meta.excerpt).toBe('Eight points, two classes.');
  });
});
