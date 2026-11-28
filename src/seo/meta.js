import { site } from '@/config/site';
import { getAllPosts, getPageCount, getPostById, getPostBySlug, getPostsPage, formatTag } from '@/features/blog/posts';

const abs = (path) => `${site.url}${path}`;

const person = {
  '@type': 'Person',
  '@id': `${site.url}/#person`,
  name: site.name,
  jobTitle: site.jobTitle,
  url: `${site.url}/`,
  email: `mailto:${site.email}`,
  sameAs: Object.values(site.social),
  knowsAbout: site.skills,
};

const BLOG_DESCRIPTION =
  'Articles by Muhammad Rian on AI and machine learning: worked examples of the math behind modern models, RAG, LLMs and building software.';

/** Google shows at most ~110 characters of a headline in rich results. */
const headline = (title) => (title.length <= 110 ? title : `${title.slice(0, 107).replace(/\s+\S*$/, '')}…`);

function blogListMeta(page) {
  const pageCount = getPageCount();
  const path = page === 1 ? '/blog' : `/blog/page/${page}`;
  const suffix = page === 1 ? '' : ` – Page ${page} of ${pageCount}`;
  return {
    title: `Blog${suffix} – ${site.name}`,
    description: page === 1 ? BLOG_DESCRIPTION : `${BLOG_DESCRIPTION} Page ${page} of ${pageCount}.`,
    canonical: abs(path),
    type: 'website',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': page === 1 ? 'Blog' : 'CollectionPage',
        '@id': `${abs(path)}#blog`,
        url: abs(path),
        name: `${site.name} – Blog${suffix}`,
        description: BLOG_DESCRIPTION,
        inLanguage: site.language,
        author: { '@id': person['@id'] },
        [page === 1 ? 'blogPost' : 'hasPart']: getPostsPage(page).map((post) => ({
          '@type': 'BlogPosting',
          headline: headline(post.title),
          url: abs(`/blog/${post.slug}`),
          datePublished: post.publishedAt,
          ...(post.image ? { image: post.image } : {}),
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: abs('/blog') },
          ...(page > 1 ? [{ '@type': 'ListItem', position: 3, name: `Page ${page}`, item: abs(path) }] : []),
        ],
      },
    ],
  };
}

function postMeta(post) {
  const url = abs(`/blog/${post.slug}`);
  const isMedium = post.source === 'medium';
  return {
    title: `${post.title} – ${site.name}`,
    description: post.excerpt,
    // Medium posts were published there first: point Google to the original
    // so the copy here never counts as duplicate content.
    canonical: isMedium ? post.mediumUrl : url,
    ownUrl: url,
    type: 'article',
    image: post.image,
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    tags: post.tags.map(formatTag),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: headline(post.title),
        name: post.title,
        description: post.excerpt,
        url,
        mainEntityOfPage: isMedium ? post.mediumUrl : url,
        ...(isMedium ? { sameAs: post.mediumUrl } : {}),
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        inLanguage: site.language,
        image: post.image || abs(site.ogImage),
        ...(post.tags.length ? { keywords: post.tags.map(formatTag).join(', ') } : {}),
        ...(post.wordCount ? { wordCount: post.wordCount } : {}),
        timeRequired: `PT${post.readingMinutes}M`,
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
          url: abs('/'),
          name: site.name,
          description: site.description,
          inLanguage: site.language,
          author: { '@id': person['@id'] },
        },
      ],
    };
  }

  if (path === '/blog') return blogListMeta(1);

  const pageMatch = path.match(/^\/blog\/page\/(\d+)$/);
  if (pageMatch) {
    const page = Number(pageMatch[1]);
    if (page >= 2 && page <= getPageCount()) return blogListMeta(page);
  }

  const postMatch = path.match(/^\/blog\/([^/]+)$/);
  const post = postMatch && (getPostBySlug(postMatch[1]) || getPostById(postMatch[1]));
  if (post) return postMeta(post);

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
  const image = meta.image || abs(site.ogImage);
  const isDefaultImage = !meta.image;
  const pageUrl = meta.ownUrl || meta.canonical;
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
    ...(isDefaultImage
      ? [
          { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
          { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        ]
      : []),
    {
      tag: 'meta',
      attrs: { property: 'og:image:alt', content: isDefaultImage ? `${site.name} – ${site.jobTitle}` : meta.title },
    },
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: meta.title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: meta.description } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
  ];
  if (meta.canonical) tags.push({ tag: 'link', attrs: { rel: 'canonical', href: meta.canonical } });
  if (pageUrl) tags.push({ tag: 'meta', attrs: { property: 'og:url', content: pageUrl } });
  if (meta.publishedTime) {
    tags.push({ tag: 'meta', attrs: { property: 'article:published_time', content: meta.publishedTime } });
    tags.push({
      tag: 'meta',
      attrs: { property: 'article:modified_time', content: meta.modifiedTime || meta.publishedTime },
    });
    tags.push({ tag: 'meta', attrs: { property: 'article:author', content: site.name } });
    (meta.tags || []).forEach((tag) => tags.push({ tag: 'meta', attrs: { property: 'article:tag', content: tag } }));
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

/** Posts and pages that belong in sitemap.xml (canonical URLs on this site only). */
export function getSitemapEntries() {
  const posts = getAllPosts();
  const latest = posts[0]?.updatedAt?.slice(0, 10);
  const pages = Array.from({ length: getPageCount() - 1 }, (_, i) => i + 2);
  return [
    { loc: abs('/'), lastmod: latest, changefreq: 'weekly', priority: '1.0' },
    { loc: abs('/blog'), lastmod: latest, changefreq: 'daily', priority: '0.9' },
    ...pages.map((n) => ({ loc: abs(`/blog/page/${n}`), lastmod: latest, changefreq: 'daily', priority: '0.5' })),
    ...posts
      .filter((post) => post.source !== 'medium') // their canonical address is on Medium
      .map((post) => ({
        loc: abs(`/blog/${post.slug}`),
        lastmod: post.updatedAt.slice(0, 10),
        changefreq: 'yearly',
        priority: '0.7',
      })),
  ];
}
