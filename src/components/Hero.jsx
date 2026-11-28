import { Link } from 'react-router';
import { site } from '../site.config';
import { ArrowRightIcon } from './Icons';
import SocialLinks from './SocialLinks';

function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Soft background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-[28rem] max-w-3xl rounded-full bg-accent-green/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-content px-4 pb-20 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8 lg:pb-28">
        <a
          href={`mailto:${site.email}`}
          className="inline-flex items-center gap-2 rounded-full border border-accent-green/30 bg-accent-green/10 px-4 py-1.5 text-sm font-medium text-accent-green transition-colors hover:bg-accent-green/20"
        >
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-green opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-green" />
          </span>
          Available for work
        </a>

        <h1 className="mt-8 text-5xl font-extrabold tracking-tight text-text-primary sm:text-6xl lg:text-7xl">
          {site.name}
        </h1>
        <p className="mt-4 text-lg font-semibold text-accent-green sm:text-xl">
          AI Engineer · Chatbots · Voice Bots · AI Automation
        </p>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-text-tertiary sm:text-lg">
          Hi there 👋 I'm Rian, an AI Engineer specializing in chatbots, voice bots and AI-powered automation
          systems. I help turn ideas into smart, production-ready solutions by integrating modern AI models with
          practical and scalable development approaches.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={`mailto:${site.email}`}
            className="inline-flex items-center gap-2 rounded-lg bg-accent-green px-6 py-3 font-semibold text-bg-dark shadow-lg shadow-accent-green/20 transition hover:bg-accent-green-dark hover:text-white"
          >
            Get in touch
            <ArrowRightIcon />
          </a>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 rounded-lg border border-border-dark px-6 py-3 font-semibold text-text-primary transition-colors hover:border-text-secondary"
          >
            Read the blog
          </Link>
        </div>

        <SocialLinks className="mt-10 justify-center" iconClassName="h-6 w-6" />
      </div>
    </section>
  );
}

export default Hero;
