import { ArrowRightIcon, MediumIcon } from '@/components/ui/Icons';
import { site } from '@/config/site';

/** End-of-article box on Medium posts: follow on Medium, or finish a members-only preview there. */
function MediumCallout({ post }) {
  return (
    <aside className="mt-14 flex flex-col items-start gap-4 rounded-2xl border border-border-dark bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-text-tertiary">
        {post.isPreview
          ? 'This is a preview. The full article is on Medium.'
          : 'Enjoyed this? Follow me on Medium for a new article every few days.'}
      </p>
      <a
        href={post.isPreview ? post.mediumUrl : site.social.medium}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-accent-green px-5 py-2.5 font-semibold text-bg-dark transition hover:bg-accent-green-dark hover:text-white"
      >
        <MediumIcon className="h-4 w-4" />
        {post.isPreview ? 'Continue on Medium' : 'Follow on Medium'}
        <ArrowRightIcon />
      </a>
    </aside>
  );
}

export default MediumCallout;
