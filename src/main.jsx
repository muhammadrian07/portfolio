import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from '@/app/App';
import { MediumContentContext } from '@/features/blog/mediumContent';
import '@/styles/index.css';

const container = document.getElementById('root');

// A pre-rendered Medium article already has its body in the HTML: reuse it
// instead of downloading it again.
const preloadedBodies = {};
container.querySelectorAll('[data-medium-slug]').forEach((el) => {
  preloadedBodies[el.dataset.mediumSlug] = el.innerHTML;
});

const app = (
  <StrictMode>
    <MediumContentContext.Provider value={preloadedBodies}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </MediumContentContext.Provider>
  </StrictMode>
);

// Production pages arrive pre-rendered as HTML (good for Google and AI crawlers),
// so React attaches to that markup instead of rebuilding it.
if (container.firstElementChild) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
