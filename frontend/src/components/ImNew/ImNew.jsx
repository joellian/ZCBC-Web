import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './ImNew.css';
import { church } from '../../config/church';
import ChurchMap from '../common/ChurchMap';
import { imNew as content } from './imNewContent';

const gatherings = [
  ...church.services.map((service) => ({ ...service, day: 'Sunday' })),
  ...church.midweek,
];

/** The numbered cards: two written for this page, two shared with the home page. */
const steps = [
  ...content.steps,
  ...content.faqs
    .filter((faq) => faq.step)
    .map((faq) => ({ step: faq.step, title: faq.homeTeaser, text: faq.answer })),
].sort((a, b) => a.step - b.step);

const questions = content.faqs.filter((faq) => !faq.step);

/** /im-new — one page for first-time guests: when, where, what to do, questions. */
const ImNew = () => {
  const { hash } = useLocation();

  // This route is lazy-loaded, so a link like /im-new#common-questions can
  // arrive before the sections exist. Scroll again once they have rendered.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);

  return (
    <div className="im-new">
      <header className="im-new-hero under-header">
        <div className="im-new-container">
          <div className="photo-card glass">
            <h1>{content.title}</h1>
            <p className="im-new-intro">{content.intro}</p>
            <div className="im-new-buttons">
              <Link to="/im-new#first-visit" className="im-new-btn">
                Your First Visit
              </Link>
              <a
                href={church.maps.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="im-new-btn outline"
              >
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </header>

      <section id="when-and-where" className="im-new-section im-new-when">
        <div className="im-new-container">
          <h2 className="visually-hidden">When &amp; Where</h2>
          {/* These cards overlap the bottom of the hero photo. */}
          <ul className="im-new-times">
            {gatherings.map((gathering) => (
              <li key={gathering.name} className="im-new-card im-new-time">
                <p className="im-new-kicker">{gathering.day}</p>
                <h3>{gathering.name}</h3>
                <p className="im-new-time-value">{gathering.time}</p>
                <p className="im-new-muted">{gathering.description}</p>
              </li>
            ))}
          </ul>

          <div className="im-new-visit">
            <div>
              <p className="im-new-kicker">Find us</p>
              <h3 className="im-new-place">{church.name}</h3>
              <address>
                {church.address.street}
                <br />
                {church.address.cityStateZip}
              </address>
              <a
                href={church.maps.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="im-new-btn"
              >
                Get Directions
              </a>
            </div>
            <div className="im-new-map">
              <ChurchMap height={380} />
            </div>
          </div>
        </div>
      </section>

      <section id="first-visit" className="im-new-section alt">
        <div className="im-new-container">
          <h2>Your First Visit</h2>
          <ol className="im-new-steps">
            {steps.map((item) => (
              <li key={item.title} className="im-new-card">
                <span className="im-new-step" aria-hidden="true">
                  {item.step}
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="common-questions" className="im-new-section">
        <div className="im-new-container narrow">
          <h2>Common Questions</h2>
          <div className="im-new-faq">
            {questions.map((faq) => (
              <details key={faq.question} className="im-new-faq-item">
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="im-new-cta">
        <div className="im-new-container">
          <h2>Still Have Questions?</h2>
          <p>We&rsquo;re happy to help before you visit.</p>
          <div className="im-new-buttons">
            <Link to="/contact-us" className="im-new-btn light">
              Contact Us
            </Link>
            <Link to="/about-us#what-we-believe" className="im-new-btn outline">
              What We Believe
            </Link>
            <Link to="/about-us#leadership" className="im-new-btn outline">
              Meet Our Leaders
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ImNew;
