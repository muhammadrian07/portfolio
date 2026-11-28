import { site } from '@/config/site';
import { GitHubIcon, LinkedInIcon, MailIcon, MediumIcon } from '@/components/ui/Icons';

const links = [
  { label: 'Email', href: `mailto:${site.email}`, Icon: MailIcon },
  { label: 'GitHub', href: site.social.github, Icon: GitHubIcon, external: true },
  { label: 'LinkedIn', href: site.social.linkedin, Icon: LinkedInIcon, external: true },
  { label: 'Medium', href: site.social.medium, Icon: MediumIcon, external: true },
];

function SocialLinks({ iconClassName = 'h-5 w-5', className = '' }) {
  return (
    <ul className={`flex items-center gap-5 ${className}`}>
      {links.map(({ label, href, Icon, external }) => (
        <li key={label}>
          <a
            href={href}
            aria-label={label}
            title={label}
            {...(external ? { target: '_blank', rel: 'me noopener noreferrer' } : {})}
            className="text-text-secondary transition-colors hover:text-accent-green"
          >
            <Icon className={iconClassName} />
          </a>
        </li>
      ))}
    </ul>
  );
}

export default SocialLinks;
