/**
 * Single source of truth for the church's own details.
 *
 * These were previously copy-pasted across HomePage, ContactUs, VisitInfo and
 * Footer — the address alone appeared in five files. Change them here.
 *
 * If the office ever needs to edit these without a deploy, promote this to a
 * Strapi single type and read it through a query; the shape below is what that
 * content type should mirror.
 */
export const church = {
  name: 'Zion Chin Baptist Church',
  shortName: 'ZCBC',
  /** Shown on the home page and About Us, and in the footer. */
  vision: 'To be a good disciple of Christ.',

  /**
   * The church's yearly verse, chosen every two years. Shown as the home page
   * hero title. Translation: English Standard Version (ESV).
   */
  yearlyVerse: {
    text: 'But seek first the kingdom of God and his righteousness, and all these things will be added to you.',
    reference: 'Matthew 6:33',
    translation: 'ESV',
  },

  address: {
    street: '213 Main Street',
    city: 'Florence',
    state: 'KY',
    zip: '41042',
    get cityStateZip() {
      return `${this.city}, ${this.state} ${this.zip}`;
    },
  },

  contact: {
    email: 'zcbcky2015@gmail.com',
    phone: '(513) 448-7260',
    /** E.164-ish, for tel: links */
    phoneHref: '+15134487260',
    responseTime: "We'll respond within 24-48 hours",
  },

  services: [
    {
      name: 'Sunday School',
      time: '12:00 PM - 2:00 PM',
      description: 'Bible study classes for all ages',
    },
    {
      name: 'Church Service',
      time: '2:00 PM - 4:00 PM',
      description: 'Worship, prayer, and message',
    },
  ],

  /** Weekday gatherings. Kept apart from `services`, which pages list as Sunday. */
  midweek: [
    {
      name: 'Bible Study',
      day: 'Wednesday',
      time: '7:00 PM',
      description: 'Come together to study the Bible as a church family',
    },
    {
      name: 'Friday Night Service',
      day: 'Friday',
      time: '7:00 PM',
      description:
        'Our departments take turns leading, so each week is a little different',
    },
  ],

  maps: {
    directionsUrl:
      'https://www.google.com/maps/place/Zion+Chin+Baptist+Church/@39.0034366,-84.6232678,17z',
    embedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3089.8234234234!2d-84.6254565!3d39.0034366!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8841c7319441753d%3A0xdb4c41b0eadaeb73!2sZion%20Chin%20Baptist%20Church!5e0!3m2!1sen!2sus!4v1699999999999!5m2!1sen!2sus',
  },

  social: {
    facebook: 'https://facebook.com/zcbcky',
    youtube: 'https://youtube.com/@ZCBCKY',
    instagram: 'https://instagram.com/zcbc.youth',
  },
};
