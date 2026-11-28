import { site } from '../site.config';
import { getAllPosts, getPostBySlug, getPostById } from './posts';

const abs = (path) => `${site.url}${path}`;

const person = {
  '@type': 'Person',
  '@id': `${site.url}/#person`,
  name: site.name,
  jobTitle: site.jobTitle,
  url: site.url,
  email: `mailto:${site.email}`,
  sameAs: Object.values(site.social),
  knowsAbout: site.skills,
};

/**
 * Everything search engines and AI crawlers need to know about a page.
 * Used at build time (prerendered HTML) and in the browser (client navigation).
 */
export function getPageMeta(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';

  if (path === '/') {
    return {
      title: site.title,
      description: site.description,
      canonical: abs('/'),
      type: 'website',
      jsonLd: [
        { '@context': 'https://schema.org', ...person },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': `${site.url}/#website`,
          url: site.url,
          name: site.name,
          description: site.description,
          inLanguage: site.language,
          author: { '@id': person['@id'] },
        },
      ],
    };
  }

  if (path === '/blog') {
    const description =
      'Articles by Muhammad Rian on AI engineering: Retrieval-Augmented Generation (RAG), LLMs, chatbots and practical AI systems.';
    return {
      title: `Blog – ${site.name}`,
      description,
      canonical: abs('/blog'),
      type: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          '@id': `${site.url}/blog#blog`,
          url: abs('/blog'),
          name: `${site.name} – Blog`,
          description,
          inLanguage: site.language,
          author: person,
          blogPost: getAllPosts().map((post) => ({
            '@type': 'BlogPosting',
            headline: post.title,
            url: abs(`/blog/${post.slug}`),
            datePublished: post.date,
          })),
        },
      ],
    };
  }

  const match = path.match(/^\/blog\/([^/]+)$/);
  const post = match && (getPostBySlug(match[1]) || getPostById(match[1]));
  if (post) {
    const url = abs(`/blog/${post.slug}`);
    return {
      title: `${post.title} – ${site.name}`,
      description: post.excerpt,
      canonical: url,
      type: 'article',
      publishedTime: post.date,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          url,
          mainEntityOfPage: url,
          datePublished: post.date,
          dateModified: post.date,
          inLanguage: site.language,
          image: abs(site.ogImage),
          author: person,
          publisher: person,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: abs('/blog') },
            { '@type': 'ListItem', position: 3, name: post.title, item: url },
          ],
        },
      ],
    };
  }

  return {
    title: `Page not found – ${site.name}`,
    description: 'The page you are looking for does not exist.',
    canonical: null,
    type: 'website',
    noindex: true,
    jsonLd: [],
  };
}

/** The <head> tags for a page, as plain data. */
export function getHeadTags(meta) {
  const image = abs(site.ogImage);
  const tags = [
    { tag: 'meta', attrs: { name: 'description', content: meta.description } },
    {
      tag: 'meta',
      attrs: {
        name: 'robots',
        content: meta.noindex
          ? 'noindex, follow'
          : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
    },
    { tag: 'meta', attrs: { property: 'og:type', content: meta.type } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: site.name } },
    { tag: 'meta', attrs: { property: 'og:locale', content: site.locale } },
    { tag: 'meta', attrs: { property: 'og:title', content: meta.title } },
    { tag: 'meta', attrs: { property: 'og:description', content: meta.description } },
    { tag: 'meta', attrs: { property: 'og:image', content: image } },
    { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
    { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
    { tag: 'meta', attrs: { property: 'og:image:alt', content: `${site.name} – ${site.jobTitle}` } },
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: meta.title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: meta.description } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
  ];
  if (meta.canonical) {
    tags.push({ tag: 'link', attrs: { rel: 'canonical', href: meta.canonical } });
    tags.push({ tag: 'meta', attrs: { property: 'og:url', content: meta.canonical } });
  }
  if (meta.publishedTime) {
    tags.push({ tag: 'meta', attrs: { property: 'article:published_time', content: meta.publishedTime } });
    tags.push({ tag: 'meta', attrs: { property: 'article:author', content: site.name } });
  }
  return tags;
}

const escapeAttr = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Build-time: render head tags to an HTML string. */
export function renderHeadHtml(meta) {
  const tags = getHeadTags(meta).map(({ tag, attrs }) => {
    const attrString = Object.entries(attrs)
      .map(([key, value]) => `${key}="${escapeAttr(value)}"`)
      .join(' ');
    return `<${tag} ${attrString} data-seo />`;
  });
  const title = `<title>${escapeAttr(meta.title)}</title>`;
  const jsonLd = meta.jsonLd.length
    ? `<script type="application/ld+json" data-seo>${JSON.stringify(
        meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd,
      ).replace(/</g, '\\u003c')}</script>`
    : '';
  return [title, ...tags, jsonLd].filter(Boolean).join('\n    ');
}
