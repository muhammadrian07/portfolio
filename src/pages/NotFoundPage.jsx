import { Link } from 'react-router';

function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:py-32">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent-green">404</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl">Page not found</h1>
      <p className="mt-4 text-lg text-text-secondary">The page you're looking for doesn't exist or has moved.</p>
      <div className="mt-10 flex gap-4">
        <Link
          to="/"
          className="rounded-lg bg-accent-green px-5 py-2.5 font-semibold text-bg-dark hover:bg-accent-green-dark hover:text-white"
        >
          Go home
        </Link>
        <Link
          to="/blog"
          className="rounded-lg border border-border-dark px-5 py-2.5 font-semibold text-text-primary hover:border-text-secondary"
        >
          Read the blog
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
