/**
 * Copy for the I'm New page (/im-new).
 *
 * Church facts (gathering times, address) are NOT duplicated here — the page
 * reads them from config/church.js. Beliefs and leadership live on About Us.
 *
 * `homeTeaser` puts that question on a card in the home page's "New Here?"
 * section, with the given card title. The card text is the answer.
 *
 * `step` moves an answer out of Common Questions and into the numbered "Your
 * First Visit" cards, in that position, titled with its `homeTeaser`.
 */
export const imNew = {
  title: "We're Glad You're Here",
  intro:
    "Whether you're new to Northern Kentucky or new to church, you're welcome at Zion Chin Baptist Church.",
  /** The other "Your First Visit" cards; the rest are the FAQs with a `step`. */
  steps: [
    {
      step: 1,
      title: 'Pick a Sunday',
      text: 'Any Sunday works. Come a few minutes early to park and settle in.',
    },
    {
      step: 3,
      title: 'Say Hello',
      text: "Let someone know it's your first time. We'd love to meet you.",
    },
  ],
  faqs: [
    {
      question: 'What happens during the service?',
      homeTeaser: 'What to Expect', // card title on the home page's New Here section
      answer: "Singing, prayer, and a message from God's Word.",
    },
    {
      question: 'What language are services in?',
      answer:
        'Our services are primarily in Chin. English-speaking guests are always welcome, and someone will be glad to help you follow along.',
    },
    {
      question: 'Can I bring my children?',
      step: 2,
      homeTeaser: 'Bring the Kids', // card title on the home page's New Here section
      answer:
        'Children are welcome in the service, and Sunday School has classes for every age.',
    },
    {
      question: 'Do I need to come to both Sunday School and the service?',
      answer: "No. You're welcome to join either one or both.",
    },
    {
      question: 'Is there somewhere to park?',
      answer: 'Yes. Free parking is available at the church.',
    },
  ],
};
