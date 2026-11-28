import { Route, Routes } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import BlogList from './pages/BlogList';
import BlogPost from './pages/BlogPost';
import NotFound from './pages/NotFound';

/**
 * Routes:
 * - /            Home
 * - /blog        All posts
 * - /blog/:slug  One post (old numeric links like /blog/2 redirect to the slug)
 * - *            404 page
 *
 * The router itself is added by main.jsx (browser) or entry-server.jsx (build).
 */
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="blog" element={<BlogList />} />
        <Route path="blog/:slug" element={<BlogPost />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
