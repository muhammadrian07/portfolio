import BlogCard from './BlogCard';
import { getRelatedPosts } from './posts';

/** "Keep reading": posts sharing the most tags with this one. */
function RelatedPosts({ post, count = 2 }) {
  const related = getRelatedPosts(post, count);
  if (related.length === 0) return null;
  return (
    <aside aria-labelledby="more-heading" className="mt-16 border-t border-border-dark pt-12">
      <h2 id="more-heading" className="text-2xl font-bold text-text-primary">
        Keep reading
      </h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {related.map((p) => (
          <BlogCard key={p.slug} post={p} headingLevel="h3" />
        ))}
      </div>
    </aside>
  );
}

export default RelatedPosts;
