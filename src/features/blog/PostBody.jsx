import Markdown from 'react-markdown';
import { useMediumHtml } from './mediumContent';

const proseClass =
  'prose prose-lg prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-h2:mt-12 ' +
  'prose-a:text-accent-green prose-strong:text-text-primary prose-li:marker:text-accent-green ' +
  'prose-img:mx-auto prose-img:rounded-xl prose-figcaption:text-center prose-figcaption:text-sm ' +
  'prose-pre:border prose-pre:border-border-dark prose-pre:bg-surface prose-code:before:content-none prose-code:after:content-none';

function MediumBody({ post }) {
  const { html, error } = useMediumHtml(post.slug);

  if (error) {
    return (
      <p className="text-text-tertiary">
        This article couldn't be loaded.{' '}
        <a
          href={post.mediumUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-accent-green underline"
        >
          Read it on Medium
        </a>
        .
      </p>
    );
  }
  if (html === null) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading article">
        {[100, 92, 96, 70].map((w) => (
          <div key={w} className="h-4 animate-pulse rounded bg-surface" style={{ width: `${w}%` }} />
        ))}
      </div>
    );
  }
  return <div data-medium-slug={post.slug} className={proseClass} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** The article text: Markdown for your own posts, cleaned HTML for Medium posts. */
function PostBody({ post }) {
  if (post.source === 'medium') return <MediumBody post={post} />;
  return (
    <div className={proseClass}>
      <Markdown>{post.content}</Markdown>
    </div>
  );
}

export default PostBody;
