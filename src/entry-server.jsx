/**
 * Build-time entry used by scripts/prerender.js to turn every route into
 * real HTML, so crawlers that don't run JavaScript still see the content.
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from '@/app/App';
import { MediumContentContext } from '@/features/blog/mediumContent';

export { site } from '@/config/site';
export { getAllPosts, getPageCount } from '@/features/blog/posts';
export { getPageMeta, renderHeadHtml, getSitemapEntries } from '@/seo/meta';

/** Every Medium article body, keyed by slug (build only — never sent to browsers in one piece). */
export const mediumBodies = Object.fromEntries(
  Object.entries(
    import.meta.glob('@/content/medium/articles/*.html', { query: '?raw&build', import: 'default', eager: true }),
  ).map(([file, html]) => [
    file
      .split('/')
      .pop()
      .replace(/\.html$/, ''),
    html,
  ]),
);

export function render(url) {
  return renderToString(
    <StrictMode>
      <MediumContentContext.Provider value={mediumBodies}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </MediumContentContext.Provider>
    </StrictMode>,
  );
}
