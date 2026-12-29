/**
 * Shown in the Leadership section until real leaders exist in the CMS.
 * Shaped like a Strapi `leader` so it can render through <LeaderCard />.
 */
export const placeholderLeaders = [
  {
    name: 'Pastor',
    title: 'Senior Pastor',
    bio: "Leading our congregation with wisdom and dedication to God's Word.",
  },
  {
    name: 'Deacons',
    title: 'Church Deacons',
    bio: 'Serving our church family with care and compassion.',
  },
];

export const defaultContent = {
  whoWeAre: {
    title: 'Who We Are',
    subtitle: 'A Christ-Centered Community',
    content:
      'Zion Chin Baptist Church is a vibrant, faith-filled community of believers united by our love for Jesus Christ and our commitment to serving one another. We are a diverse congregation of families, individuals, and children who have come together to worship, grow, and share the Gospel.',
    values: [
      {
        title: 'Faith',
        description:
          'We believe in the authority of Scripture and the transforming power of faith in Jesus Christ.',
      },
      {
        title: 'Community',
        description:
          'We are committed to building authentic relationships and supporting one another in love.',
      },
      {
        title: 'Service',
        description:
          'We serve our neighbors and our world with compassion, reflecting the heart of Christ.',
      },
      {
        title: 'Growth',
        description:
          'We pursue spiritual maturity through prayer, Bible study, and discipleship.',
      },
    ],
  },
  ourStory: {
    title: 'Our Story',
    subtitle: 'A Journey of Faith',
    content:
      'Zion Chin Baptist Church was founded by a small group of Chin immigrants who came to the United States seeking religious freedom and a better life for their families. What began as a small prayer group meeting in homes has grown into a thriving congregation.',
    timeline: [
      {
        year: '2015',
        event:
          'Zion Chin Baptist Church was founded, and we held our first gathering for worship in Northern Kentucky',
      },
      {
        year: '2020',
        event: 'Moved to our current location at 213 Main Street in Florence',
      },
      {
        year: 'Present',
        event: 'Continuing to grow and serve our community in Florence',
      },
    ],
  },
  whatWeDo: {
    title: 'What We Do',
    subtitle: 'Serving God and Community',
    // The cards come from the Ministries page (Ministries/ministriesContent.js).
  },
  beliefs: {
    title: 'What We Believe',
    // Verses are quoted from the English Standard Version. Crossway allows
    // quoting without permission online as long as each quotation is marked
    // "(ESV)", so the reference includes it.
    items: [
      {
        title: 'The Word of God',
        statement: 'The Bible is the inspired, infallible Word of God.',
        verse:
          'All Scripture is breathed out by God and profitable for teaching, for reproof, for correction, and for training in righteousness.',
        reference: '2 Timothy 3:16 (ESV)',
      },
      {
        title: 'One God in Three Persons',
        statement:
          'There is one God, eternally existing in three persons: Father, Son, and Holy Spirit.',
        verse:
          'Go therefore and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.',
        reference: 'Matthew 28:19 (ESV)',
      },
      {
        title: 'Jesus Christ',
        statement:
          'Jesus Christ is the Son of God, born of a virgin, lived a sinless life, died for our sins, and rose again.',
        verse:
          'Christ died for our sins in accordance with the Scriptures, that he was buried, that he was raised on the third day in accordance with the Scriptures.',
        reference: '1 Corinthians 15:3–4 (ESV)',
      },
      {
        title: 'Salvation by Grace',
        statement: 'Salvation is by grace through faith in Jesus Christ alone.',
        verse:
          'For by grace you have been saved through faith. And this is not your own doing; it is the gift of God, not a result of works, so that no one may boast.',
        reference: 'Ephesians 2:8–9 (ESV)',
      },
      {
        title: 'The Church',
        statement:
          'The Church is the body of Christ, called to worship, fellowship, and witness.',
        verse: 'Now you are the body of Christ and individually members of it.',
        reference: '1 Corinthians 12:27 (ESV)',
      },
      {
        title: "Christ's Return",
        statement:
          'Jesus Christ will return to establish His kingdom and judge the living and the dead.',
        verse: 'Christ Jesus, who is to judge the living and the dead.',
        reference: '2 Timothy 4:1 (ESV)',
      },
    ],
  },
};
