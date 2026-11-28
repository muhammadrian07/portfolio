import BlogCard from '../components/BlogCard';
import { getAllPosts } from '../lib/posts';

function BlogList() {
  const posts = getAllPosts();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-accent-green">Blog</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl">
          Notes on building AI systems
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-text-secondary">
          Practical write-ups on Retrieval-Augmented Generation, LLMs and taking AI from prototype to production.
        </p>
      </header>

      <div className="mt-12 grid gap-6">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}

export default BlogList;
