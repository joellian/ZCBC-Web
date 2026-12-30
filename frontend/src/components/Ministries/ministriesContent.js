/**
 * Copy for the Ministries page (/ministries).
 *
 * Each ministry is one section of the page. `id` is the section's anchor and
 * must match the Ministries menu links in NavBar/navData.js
 * (/ministries#<id>). The menu's short descriptions live there; the longer
 * text here.
 *
 * `ledBy` shows as "Led by ..." under the ministry's name. Left empty, no line
 * shows. Ask each leader before adding their name.
 */
export const ministries = {
  title: 'Ministries',
  intro:
    'There is a place for everyone at Zion Chin Baptist Church to grow in faith, build friendships, and serve together.',

  items: [
    {
      id: 'sunday-school',
      name: 'Sunday School',
      ledBy: '',
      tagline: 'Bible classes for every age',
      description:
        "Sunday School offers Bible classes for every age. Each Sunday, we learn the stories and truths of the Bible together and grow in God's Word and His love for us.",
      highlights: ['Classes for every age', 'Every Sunday', 'Taught by caring teachers'],
    },
    {
      id: 'youth',
      name: 'Youth',
      ledBy: '',
      tagline: 'Young adults of the church',
      description:
        'Our Youth ministry brings together the young adults of our church. Week after week they sing in the choir, gather for fellowship, and lead worship events for the whole church family.',
      highlights: ['Weekly choir', 'Youth gatherings', 'Worship events'],
      instagram: true,
    },
    {
      id: 'men',
      name: 'Men',
      ledBy: '',
      tagline: 'Serving through building, missions, and more',
      description:
        "Our Men's department serves the church through smaller teams, each with its own focus, such as building and mission.",
      highlights: ['Building team', 'Mission team'],
    },
    {
      id: 'women',
      name: 'Women',
      ledBy: '',
      tagline: 'Sharing the gospel and supporting the church',
      description:
        "Our Women's department organizes its own fundraising events and goes on gospel trips to share the message of Christ.",
      highlights: ['Fundraising events', 'Gospel trips'],
    },
  ],

  cta: {
    title: 'Get Involved',
    text: "Want to join a ministry or learn more? We'd love to help you find your place.",
  },
};
