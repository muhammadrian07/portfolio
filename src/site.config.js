/**
 * Site-wide settings. Change things here once and they update everywhere:
 * page titles, social links, sitemap, robots.txt and structured data.
 *
 * The live URL comes from VITE_SITE_URL (see .env.example).
 */
const PLACEHOLDER_URL = 'https://your-domain.com';

export const site = {
  url: (import.meta.env.VITE_SITE_URL || PLACEHOLDER_URL).replace(/\/+$/, ''),
  isPlaceholderUrl: !import.meta.env.VITE_SITE_URL,
  name: 'Muhammad Rian',
  shortName: 'Rian',
  jobTitle: 'AI Engineer',
  title: 'Muhammad Rian – AI Engineer | Chatbots, Voice Bots & AI Automation',
  description:
    'Muhammad Rian is an AI Engineer who builds chatbots, voice bots and AI-powered automation systems, turning ideas into production-ready solutions with modern AI models.',
  email: 'rayankhan989ad@gmail.com',
  locale: 'en_US',
  language: 'en',
  ogImage: '/og-image.png',
  social: {
    github: 'https://github.com/muhammadrian07',
    linkedin: 'https://www.linkedin.com/in/rianaideveloper/',
  },
  skills: [
    'Artificial Intelligence',
    'Large Language Models',
    'Retrieval-Augmented Generation',
    'Chatbots',
    'Voice Bots',
    'AI Automation',
  ],
};
