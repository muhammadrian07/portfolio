import { Link } from 'react-router';
import { ArrowLeftIcon } from '@/components/ui/Icons';
import { site } from '@/config/site';
import { formatDate, formatTag } from './posts';

/** Breadcrumb, topics, title and byline at the top of an article. */
function PostHeader({ post }) {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
          <li>
            <Link to="/" className="hover:text-accent-green">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1 font-semibold text-accent-green hover:opacity-80"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              Blog
            </Link>
          </li>
        </ol>
      </nav>

      <header className="mt-8 border-b border-border-dark pb-10">
        {post.tags.length > 0 && (
          <ul className="mb-5 flex flex-wrap gap-2" aria-label="Topics">
            {post.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-accent-green/10 px-3 py-1 text-xs font-semibold text-accent-green"
              >
                {formatTag(tag)}
              </li>
            ))}
          </ul>
        )}
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-text-primary sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-6 text-text-secondary">
          By <span className="font-semibold text-text-tertiary">{site.name}</span>
          <span aria-hidden="true"> · </span>
          <time dateTime={post.publishedAt}>{formatDate(post.date)}</time>
          <span aria-hidden="true"> · </span>
          {post.readingMinutes} min read
        </p>
        {post.source === 'medium' && (
          <p className="mt-3 text-sm text-text-secondary">
            Originally published on{' '}
            <a
              href={post.mediumUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent-green hover:underline"
            >
              Medium
            </a>
          </p>
        )}
      </header>
    </>
  );
}

export default PostHeader;
