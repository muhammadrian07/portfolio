import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { getHeadTags, getPageMeta } from '@/seo/meta';

/**
 * Keeps <title>, meta tags, canonical link and JSON-LD in sync while the
 * visitor navigates in the browser. The first page load already has these
 * tags in the HTML (written at build time by scripts/prerender.js).
 */
function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = getPageMeta(pathname);
    document.title = meta.title;

    document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());

    getHeadTags(meta).forEach(({ tag, attrs }) => {
      const el = document.createElement(tag);
      Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
      el.setAttribute('data-seo', '');
      document.head.appendChild(el);
    });

    if (meta.jsonLd.length) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo', '');
      script.textContent = JSON.stringify(meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd);
      document.head.appendChild(script);
    }
  }, [pathname]);

  return null;
}

export default Seo;
