import { createContext, useContext, useEffect, useState } from 'react';

/**
 * Article bodies of Medium posts are NOT bundled into the main JavaScript
 * (that would grow every day). Each one is its own small file, loaded only
 * when someone opens that post. Pre-rendered pages already contain the body
 * in their HTML; this context hands that HTML to React so nothing reloads.
 */
export const MediumContentContext = createContext({});

const loaders = Object.fromEntries(
  Object.entries(import.meta.glob('@/content/medium/articles/*.html', { query: '?raw', import: 'default' })).map(
    ([file, load]) => [
      file
        .split('/')
        .pop()
        .replace(/\.html$/, ''),
      load,
    ],
  ),
);
const cache = new Map();

/** Returns { html, error } for a Medium post body; html is null while loading. */
export function useMediumHtml(slug) {
  const preloaded = useContext(MediumContentContext)[slug] ?? cache.get(slug) ?? null;
  const [loaded, setLoaded] = useState({ slug: null, html: null, error: false });

  useEffect(() => {
    if (preloaded !== null) return undefined;
    let cancelled = false;
    const load = loaders[slug];
    (load ? load() : Promise.reject(new Error('missing')))
      .then((html) => {
        cache.set(slug, html);
        if (!cancelled) setLoaded({ slug, html, error: false });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ slug, html: null, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [slug, preloaded]);

  if (preloaded !== null) return { html: preloaded, error: false };
  if (loaded.slug === slug) return { html: loaded.html, error: loaded.error };
  return { html: null, error: false };
}
