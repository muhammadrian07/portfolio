import { Navigate, useParams } from 'react-router';
import MediumCallout from '@/features/blog/MediumCallout';
import PostBody from '@/features/blog/PostBody';
import PostHeader from '@/features/blog/PostHeader';
import RelatedPosts from '@/features/blog/RelatedPosts';
import { getPostById, getPostBySlug } from '@/features/blog/posts';
import NotFoundPage from '@/pages/NotFoundPage';

/** Route: /blog/:slug */
function BlogPostPage() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);

  if (!post) {
    // Old links used numeric ids (/blog/2): send them to the new address.
    const legacy = getPostById(slug);
    if (legacy) return <Navigate to={`/blog/${legacy.slug}`} replace />;
    return <NotFoundPage />;
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <PostHeader post={post} />
      <div className="mt-10">
        <PostBody post={post} />
      </div>
      {post.source === 'medium' && <MediumCallout post={post} />}
      <RelatedPosts post={post} />
    </article>
  );
}

export default BlogPostPage;
