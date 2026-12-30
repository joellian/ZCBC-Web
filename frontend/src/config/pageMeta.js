import { church } from './church';

/**
 * The browser tab title and the description search engines show, per page.
 * usePageMeta applies them. Shared links (texts, Facebook) don't run the site's
 * code, so they always use the title, description and picture in index.html.
 */
const pages = {
  '/': {
    description: `${church.name} is a Chin congregation in ${church.address.city}, Kentucky. Sunday School is at 12:00 PM and the church service at 2:00 PM. Everyone is welcome.`,
  },
  '/im-new': {
    title: "I'm New",
    description:
      'Planning your first visit? See when we gather, where to find us, and what to expect.',
  },
  '/about-us': {
    title: 'About Us',
    description: 'Our story, what we believe, and the people who lead our church.',
  },
  '/ministries': {
    title: 'Ministries',
    description: 'Sunday School, Youth, Men, and Women. Find where you fit.',
  },
  '/sermons': {
    title: 'Sermons & Worship',
    description: 'Watch our latest message and worship videos.',
  },
  '/events': {
    title: 'Events',
    description: 'Special events at our church, with photos.',
  },
  '/contact-us': {
    title: 'Contact Us',
    description: 'Send us a message, call, or find directions to our church.',
  },
  '/giving': {
    title: 'Give',
    description: 'Ways to give, and how your gifts are used.',
  },
};

export function pageMeta(pathname) {
  const page = pages[pathname.replace(/\/+$/, '') || '/'] ?? {
    ...pages['/'],
    title: 'Page Not Found',
  };
  return {
    title: page.title ? `${page.title} | ${church.name}` : church.name,
    description: page.description,
  };
}
