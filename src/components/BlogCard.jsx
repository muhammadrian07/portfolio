import { Link } from 'react-router';
import { formatDate, readingTime } from '../lib/posts';
import { ArrowRightIcon } from './Icons';

/** Preview of one post. The whole card is clickable via the title link. */
function BlogCard({ post, headingLevel: Heading = 'h2' }) {
  return (
    <article className="group relative rounded-2xl border border-border-dark bg-surface p-6 transition-colors hover:border-accent-green/40 sm:p-8">
      <p className="text-sm text-text-secondary">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span aria-hidden="true"> · </span>
        {readingTime(post.content)} min read
      </p>

      <Heading className="mt-3 text-xl font-bold leading-snug text-text-primary sm:text-2xl">
        <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:content-['']">
          {post.title}
        </Link>
      </Heading>

      <p className="mt-3 leading-7 text-text-secondary">{post.excerpt}</p>

      <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-accent-green" aria-hidden="true">
        Read article
        <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </article>
  );
}

export default BlogCard;
