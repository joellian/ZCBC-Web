/** Not an Associate Pastor or Vice Chairman, who are listed with everyone else. */
export const PASTOR = /^(?!.*\b(associate|assistant|youth)\b).*pastor/i;
export const CHAIRMAN = /^(?!.*\b(vice|assistant)\b).*chairman/i;

const leader = { title: 'Leader', match: /./ };

/**
 * The Leadership section's departments, in display order. Leaders come from the
 * "Leadership" folder in Google Drive, with a folder per department ("Women" and
 * "Women's Department" both work); any other department goes at the end.
 *
 * `openings` are "Name coming soon" cards. Each one goes away when a leader whose
 * title fits `match` is added. Deacons will have 13 cards in all,
 * counting the Pastor and the Church Chairman.
 */
export const leadershipDepartments = [
  {
    name: 'Deacons',
    openings: [
      { title: 'Pastor', match: PASTOR },
      { title: 'Church Chairman', match: CHAIRMAN },
    ],
  },
  { name: "Women's Department", openings: [leader, leader] },
  { name: 'Mission Department', openings: [leader, leader] },
  { name: 'Building Department', openings: [leader, leader] },
  { name: 'Youth', openings: [leader, leader] },
  { name: 'Church Education', openings: [leader, leader] },
];

export const defaultContent = {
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
