import { Route, Routes } from 'react-router';
import Layout from '@/app/Layout';
import HomePage from '@/pages/HomePage';
import BlogListPage from '@/pages/BlogListPage';
import BlogPostPage from '@/pages/BlogPostPage';
import NotFoundPage from '@/pages/NotFoundPage';

/**
 * Routes:
 * - /            Home
 * - /blog        All posts (newest first), /blog/page/2… for older ones
 * - /blog/:slug  One post (old numeric links like /blog/2 redirect to the slug)
 * - *            404 page
 *
 * The router itself is added by main.jsx (browser) or entry-server.jsx (build).
 */
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="blog" element={<BlogListPage />} />
        <Route path="blog/page/:page" element={<BlogListPage />} />
        <Route path="blog/:slug" element={<BlogPostPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
