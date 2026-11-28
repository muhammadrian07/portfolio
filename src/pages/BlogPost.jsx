import { Link, Navigate, useParams } from 'react-router';
import Markdown from 'react-markdown';
import BlogCard from '../components/BlogCard';
import { ArrowLeftIcon } from '../components/Icons';
import { formatDate, getAllPosts, getPostById, getPostBySlug, readingTime } from '../lib/posts';
import { site } from '../site.config';
import NotFound from './NotFound';

function BlogPost() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);

  if (!post) {
    // Old links used numeric ids (/blog/2): send them to the new address.
    const legacy = getPostById(slug);
    if (legacy) return <Navigate to={`/blog/${legacy.slug}`} replace />;
    return <NotFound />;
  }

  const morePosts = getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 2);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <nav aria-label="Breadcrumb">
        <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-green hover:opacity-80">
          <ArrowLeftIcon />
          All posts
        </Link>
      </nav>

      <header className="mt-8 border-b border-border-dark pb-10">
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-text-primary sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-6 text-text-secondary">
          By <span className="font-semibold text-text-tertiary">{site.name}</span>
          <span aria-hidden="true"> · </span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true"> · </span>
          {readingTime(post.content)} min read
        </p>
      </header>

      <div className="prose prose-lg prose-invert mt-10 max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-h2:mt-12 prose-a:text-accent-green prose-strong:text-text-primary prose-li:marker:text-accent-green">
        <Markdown>{post.content}</Markdown>
      </div>

      {morePosts.length > 0 && (
        <aside aria-labelledby="more-heading" className="mt-16 border-t border-border-dark pt-12">
          <h2 id="more-heading" className="text-2xl font-bold text-text-primary">
            Keep reading
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {morePosts.map((p) => (
              <BlogCard key={p.slug} post={p} headingLevel="h3" />
            ))}
          </div>
        </aside>
      )}
    </article>
  );
}

export default BlogPost;
