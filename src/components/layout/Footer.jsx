import { Link } from 'react-router';
import { site } from '@/config/site';
import SocialLinks from '@/components/ui/SocialLinks';

function Footer() {
  return (
    <footer className="border-t border-border-dark">
      <div className="mx-auto flex max-w-content flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
        <div className="text-center sm:text-left">
          <p className="font-logo text-2xl leading-none text-text-primary">{site.shortName}</p>
          {/* The year is baked in at build time; this avoids a warning if the browser's year differs. */}
          <p className="mt-2 text-sm text-text-secondary" suppressHydrationWarning>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
        </div>

        <nav aria-label="Footer" className="flex gap-6 text-sm font-semibold">
          <Link to="/" className="text-text-tertiary hover:text-accent-green">
            Home
          </Link>
          <Link to="/blog" className="text-text-tertiary hover:text-accent-green">
            Blog
          </Link>
        </nav>

        <SocialLinks />
      </div>
    </footer>
  );
}

export default Footer;
