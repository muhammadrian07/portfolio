import { Link } from 'react-router';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/ui/Icons';

export const pageHref = (n) => (n === 1 ? '/blog' : `/blog/page/${n}`);

/** 1 … 4 5 6 … 12 — first, last and the pages around the current one; null = gap. */
export function visiblePages(page, pageCount) {
  const wanted = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((n) => n >= 1 && n <= pageCount)
    .sort((a, b) => a - b);
  return wanted.flatMap((n, i) => (i > 0 && n - wanted[i - 1] > 1 ? [null, n] : [n]));
}

const linkClass =
  'inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border border-border-dark px-3 text-sm font-semibold transition-colors';

/** Crawlable page links for the blog list: Newer · 1 … 4 5 6 … 12 · Older */
function Pagination({ page, pageCount }) {
  if (pageCount < 2) return null;
  return (
    <nav aria-label="Blog pages" className="mt-14 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link to={pageHref(page - 1)} className={`${linkClass} text-text-primary hover:border-accent-green`}>
          <ArrowLeftIcon /> Newer
        </Link>
      )}
      {visiblePages(page, pageCount).map((n, i) =>
        n === null ? (
          <span key={`gap-${i}`} className="px-1 text-text-secondary" aria-hidden="true">
            …
          </span>
        ) : (
          <Link
            key={n}
            to={pageHref(n)}
            aria-current={n === page ? 'page' : undefined}
            className={`${linkClass} ${
              n === page
                ? 'border-accent-green bg-accent-green text-bg-dark'
                : 'text-text-tertiary hover:border-accent-green'
            }`}
          >
            {n}
          </Link>
        ),
      )}
      {page < pageCount && (
        <Link to={pageHref(page + 1)} className={`${linkClass} text-text-primary hover:border-accent-green`}>
          Older <ArrowRightIcon />
        </Link>
      )}
    </nav>
  );
}

export default Pagination;
