import { BoltIcon, ChatIcon, MicIcon } from './Icons';

const services = [
  {
    title: 'AI Chatbots',
    description:
      'Conversational assistants grounded in your own documents and data with Retrieval-Augmented Generation, so answers stay accurate.',
    Icon: ChatIcon,
  },
  {
    title: 'Voice Bots',
    description:
      'Voice agents that understand speech, respond naturally and handle real conversations over the phone or on the web.',
    Icon: MicIcon,
  },
  {
    title: 'AI Automation',
    description:
      'Workflows that connect LLMs to your tools and processes to remove repetitive work and keep systems running reliably.',
    Icon: BoltIcon,
  },
];

function Services() {
  return (
    <section aria-labelledby="services-heading" className="border-t border-border-dark">
      <div className="mx-auto max-w-content px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent-green">What I do</p>
        <h2 id="services-heading" className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          AI systems built for production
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
