/**
 * Build-time entry used by scripts/prerender.js to turn every route into
 * real HTML, so crawlers that don't run JavaScript still see the content.
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App';

export { site } from './site.config';
export { getAllPosts } from './lib/posts';
export { getPageMeta, renderHeadHtml } from './lib/seo';

export function render(url) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}
