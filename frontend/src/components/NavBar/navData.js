import { createElement } from 'react';
import { church } from '../../config/church';

/**
 * Global header navigation — the single source of truth for the header.
 *
 * Edit labels, order, destinations and descriptions here; NavBar.jsx and
 * NavDropdown.jsx render whatever this file describes and never hard-code a
 * label or link. Add/remove a `children` array to turn an item into (or out
 * of) a mega-menu.
 */

/** Top-level items, in display order. `children` ⇒ mega-menu; otherwise a plain link. */
export const primaryNav = [
  {
    key: 'home',
    label: 'Home',
    href: '/',
  },
  {
    key: 'im-new',
    label: "I'm New",
    href: '/im-new',
  },
  {
    key: 'about',
    label: 'About Us',
    href: '/about-us',
    children: [
      {
        label: 'Our Story',
        href: '/about-us#our-story',
        description: 'How our congregation began and where we are headed.',
      },
      {
        label: 'What We Believe',
        href: '/about-us#what-we-believe',
        description: 'Our statement of faith and guiding convictions.',
      },
      {
        label: 'Leadership & Staff',
        href: '/about-us#leadership',
        description: 'The pastors, elders, and team who serve the church.',
      },
    ],
  },
  {
    key: 'ministries',
    label: 'Ministries',
    href: '/ministries',
    children: [
      {
        label: 'Sunday School',
        href: '/ministries#sunday-school',
        description: 'Bible classes for every age.',
      },
      {
        label: 'Youth',
        href: '/ministries#youth',
        description: 'Young adults leading weekly choir, gatherings, and worship events.',
      },
      {
        label: 'Men',
        href: '/ministries#men',
        description: 'Serving the church through teams like building and mission.',
      },
      {
        label: 'Women',
        href: '/ministries#women',
        description: 'Fundraising events and gospel trips.',
      },
    ],
  },
  {
    key: 'sermons',
    label: 'Sermons & Worship',
    href: '/sermons', // direct link, no dropdown
  },
  {
    key: 'events',
    label: 'Events',
    href: '/events', // direct link, no dropdown
  },
  {
    key: 'contact',
    label: 'Contact Us',
    href: '/contact-us', // direct link, no dropdown
  },
];

/** The Give call-to-action. Rendered as a filled button, outside the nav list. */
export const giveLink = {
  label: 'Give',
  href: '/giving',
};

/**
 * Facts shown in the utility bar, derived from the church config so times,
 * address and phone stay in one place. Each inner array is one row:
 * gathering times first, then how to reach us.
 *
 * `hideOnPhone` drops a fact on small screens (see NavBar.css). The phone
 * `value` is a real element (a tel: link) rather than a string. It's built with
 * createElement because this is a .js file and the React plugin only compiles
 * JSX in .jsx.
 */
export const utilityRows = [
  [
    ...church.services.map((service) => ({
      label: service.name,
      value: service.time,
    })),
    ...church.midweek.map((gathering) => ({
      label: gathering.name.startsWith(gathering.day)
        ? gathering.name
        : `${gathering.day} ${gathering.name}`,
      value: gathering.time,
    })),
  ],
  [
    {
      label: 'Find us',
      value: `${church.address.street}, ${church.address.cityStateZip}`,
      hideOnPhone: true,
    },
    {
      label: 'Call us',
      value: createElement(
        'a',
        { className: 'utility-phone', href: `tel:${church.contact.phoneHref}` },
        church.contact.phone
      ),
    },
  ],
];
