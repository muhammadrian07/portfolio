import { Navigate, useParams } from 'react-router';
import { site } from '@/config/site';
import BlogCard from '@/features/blog/BlogCard';
import Pagination from '@/features/blog/Pagination';
import { getPageCount, getPostsPage } from '@/features/blog/posts';
import NotFoundPage from '@/pages/NotFoundPage';

/** Routes: /blog and /blog/page/:page */
function BlogListPage() {
  const { page: pageParam } = useParams();
  const page = pageParam === undefined ? 1 : Number(pageParam);
  const pageCount = getPageCount();

  if (pageParam === '1') return <Navigate to="/blog" replace />;
  if (!Number.isInteger(page) || page < 1 || page > pageCount) return <NotFoundPage />;

  const posts = getPostsPage(page);

  return (
    <div className="mx-auto max-w-content px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent-green">
          Blog{page > 1 ? ` · Page ${page} of ${pageCount}` : ''}
        </p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl">
          AI, machine learning and building software
        </h1>
        <p className="mt-4 text-lg leading-8 text-text-secondary">
          Worked examples of the math behind modern AI, practical guides to RAG and LLMs, and notes from building
          products. New articles every few days, also on{' '}
          <a
            href={site.social.medium}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent-green hover:underline"
          >
            Medium
          </a>
          .
        </p>
      </header>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, i) => (
          <BlogCard key={post.slug} post={post} eager={i < 3} />
        ))}
      </div>

      <Pagination page={page} pageCount={pageCount} />
    </div>
  );
}

export default BlogListPage;
