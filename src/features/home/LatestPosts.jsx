import { Link } from 'react-router';
import { ArrowRightIcon } from '@/components/ui/Icons';
import BlogCard from '@/features/blog/BlogCard';
import { getAllPosts } from '@/features/blog/posts';

/** "Latest articles" section on the home page. */
function LatestPosts({ count = 3 }) {
  const posts = getAllPosts().slice(0, count);
  return (
    <section aria-labelledby="latest-heading" className="border-t border-border-dark">
      <div className="mx-auto max-w-content px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-accent-green">Writing</p>
            <h2 id="latest-heading" className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Latest articles
            </h2>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 font-semibold text-accent-green hover:opacity-80"
          >
            View all posts
            <ArrowRightIcon />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} headingLevel="h3" />
          ))}
        </div>
      </div>
    </section>
  );
}

export default LatestPosts;
