/**
 * The "Next" card at the bottom of each public page, which walks a visitor
 * through the site: I'm New → About Us → Ministries → Sermons & Worship →
 * Events → Contact Us → Give. PublicLayout looks up the current path here; a
 * page that isn't listed (Home, Give) shows no card.
 */
export const nextPages = {
  '/im-new': {
    to: '/about-us',
    label: 'About Us',
    description: 'Our story, what we believe, and who leads our church.',
  },
  '/about-us': {
    to: '/ministries',
    label: 'Ministries',
    description: 'Sunday School, Youth, Men, and Women. Find where you fit.',
  },
  '/ministries': {
    to: '/sermons',
    label: 'Sermons & Worship',
    description: 'Watch our latest message and worship videos.',
  },
  '/sermons': {
    to: '/events',
    label: 'Events',
    description: 'See our special events and what we have been up to.',
  },
  '/events': {
    to: '/contact-us',
    label: 'Contact Us',
    description: "Have a question? Send us a message. We'd love to hear from you.",
  },
  '/contact-us': {
    to: '/giving',
    label: 'Give',
    description: 'Support the ministry and mission of our church.',
  },
};
