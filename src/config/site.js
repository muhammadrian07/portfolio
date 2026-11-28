/**
 * Site-wide settings. Change things here once and they update everywhere:
 * page titles, social links, sitemap, robots.txt and structured data.
 *
 * The live URL defaults to the Vercel address; set VITE_SITE_URL to override it
 * (e.g. when you add a custom domain).
 */
const DEFAULT_URL = 'https://portfolio-tech-learners.vercel.app';

export const site = {
  url: (import.meta.env.VITE_SITE_URL || DEFAULT_URL).replace(/\/+$/, ''),
  name: 'Muhammad Rian',
  shortName: 'Rian',
  jobTitle: 'Full-Stack AI Engineer',
  title: 'Muhammad Rian – Full-Stack AI Engineer | Node.js Websites, MVPs & AI Development',
  description:
    'Muhammad Rian is a Full-Stack AI Engineer building Node.js and full-stack websites, custom websites and MVPs, plus AI development: chatbots, voice bots and AI automation.',
  email: 'rayankhan989ad@gmail.com',
  locale: 'en_US',
  language: 'en',
  ogImage: '/og-image.png',
  social: {
    github: 'https://github.com/muhammadrian07',
    linkedin: 'https://www.linkedin.com/in/rianaideveloper/',
    medium: 'https://medium.com/@rayankhanz1001',
  },
  skills: [
    'Full-Stack Web Development',
    'Node.js',
    'Custom Websites',
    'MVP Development',
    'Artificial Intelligence',
    'Large Language Models',
    'Retrieval-Augmented Generation',
    'Chatbots',
    'Voice Bots',
    'AI Automation',
  ],
};
