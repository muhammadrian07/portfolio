import { ChatIcon, CodeIcon, RocketIcon } from '@/components/ui/Icons';

const services = [
  {
    title: 'Full-Stack & Custom Websites',
    description:
      'Fast, custom websites and full-stack web apps built with Node.js, designed around your business and ready to scale.',
    Icon: CodeIcon,
  },
  {
    title: 'MVP Development',
    description:
      'From idea to a working product, fast. Launch a focused MVP you can put in front of real users and investors.',
    Icon: RocketIcon,
  },
  {
    title: 'AI Development',
    description:
      'Chatbots, voice bots and AI automation that plug straight into your product to save time and serve your customers better.',
    Icon: ChatIcon,
  },
];

function Services() {
  return (
    <section aria-labelledby="services-heading" className="border-t border-border-dark">
      <div className="mx-auto max-w-content px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent-green">What I do</p>
        <h2 id="services-heading" className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          Websites and AI, built for production
        </h2>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {services.map(({ title, description, Icon }) => (
            <li
              key={title}
              className="rounded-2xl border border-border-dark bg-surface p-6 transition-colors hover:border-accent-green/40"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-accent-green/10 text-accent-green">
                <Icon />
              </span>
              <h3 className="mt-5 text-lg font-bold text-text-primary">{title}</h3>
              <p className="mt-2 leading-7 text-text-secondary">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Services;
