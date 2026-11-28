import { Link, NavLink } from 'react-router';
import { site } from '@/config/site';

const linkClass = ({ isActive }) =>
  `text-sm font-semibold transition-colors sm:text-base ${
    isActive ? 'text-accent-green' : 'text-text-tertiary hover:text-accent-green'
  }`;

/** Sticky top bar. "Blog" stays highlighted on every /blog/... page. */
function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-dark bg-bg-dark/80 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-content items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          className="font-logo text-logo leading-none text-text-primary transition-colors hover:text-accent-green"
          aria-label={`${site.name} – home`}
        >
          {site.shortName}
        </Link>

        <div className="flex items-center gap-6 sm:gap-8">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/blog" className={linkClass}>
            Blog
          </NavLink>
          <a
            href={`mailto:${site.email}`}
            className="rounded-full border border-accent-green/40 px-4 py-1.5 text-sm font-semibold text-accent-green transition-colors hover:bg-accent-green hover:text-bg-dark"
          >
            Contact
          </a>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
