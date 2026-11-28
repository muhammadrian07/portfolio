import { Link } from 'react-router';
import { formatDate, formatTag } from '@/features/blog/posts';
import { ArrowRightIcon } from '@/components/ui/Icons';

/** Cover image, or a branded panel for posts that have none. Fixed ratio = no layout jump. */
function Cover({ post, eager }) {
  if (post.image) {
    return (
      <img
        src={post.image}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="aspect-[16/9] w-full rounded-xl border border-border-dark bg-bg-dark object-cover"
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex aspect-[16/9] w-full items-center justify-center rounded-xl border border-border-dark bg-gradient-to-br from-accent-green/15 via-surface to-bg-dark"
    >
      <span className="font-logo text-5xl text-accent-green/70">Rian</span>
    </div>
  );
}

/** Preview of one post. The whole card is clickable via the title link. */
function BlogCard({ post, headingLevel: Heading = 'h2', eager = false }) {
  return (
    <article className="group relative flex flex-col rounded-2xl border border-border-dark bg-surface p-4 transition-colors hover:border-accent-green/40 sm:p-5">
      <Cover post={post} eager={eager} />

      <div className="flex flex-1 flex-col px-1 pb-1 pt-5">
        {post.tags.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2" aria-label="Topics">
            {post.tags.slice(0, 2).map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-accent-green/10 px-2.5 py-0.5 text-xs font-semibold text-accent-green"
              >
                {formatTag(tag)}
              </li>
            ))}
          </ul>
        )}

        <Heading className="text-lg font-bold leading-snug text-text-primary sm:text-xl">
          <Link to={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {post.title}
          </Link>
        </Heading>

        <p className="mt-3 line-clamp-3 leading-7 text-text-secondary">{post.excerpt}</p>

        <div className="mt-auto flex items-center justify-between gap-4 pt-5 text-sm text-text-secondary">
          <span>
            <time dateTime={post.publishedAt}>{formatDate(post.date)}</time>
            <span aria-hidden="true"> · </span>
            {post.readingMinutes} min read
          </span>
          <ArrowRightIcon className="h-4 w-4 text-accent-green transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </article>
  );
}

export default BlogCard;
