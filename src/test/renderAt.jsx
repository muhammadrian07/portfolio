import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '@/app/App';

/** Renders the whole app at a URL, the way a visitor would land on it. */
export function renderAt(url) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  );
}
