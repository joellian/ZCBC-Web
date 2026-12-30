import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Giving.css';
import { church } from '../config/church';

/** The glass cards over the photo in How Your Gifts Are Used. */
const GIFT_USES = [
  {
    title: 'Ministry & Outreach',
    text: 'Supporting local and global missions, community programs, and church ministries.',
  },
  {
    title: 'Staff & Operations',
    text: 'Supporting our pastoral team and maintaining daily church operations.',
  },
  {
    title: 'Facilities',
    text: 'Maintaining and improving our church building and facilities.',
  },
  {
    title: 'Benevolence',
    text: 'Helping those in need within our church family and community.',
  },
];

/** Adds .is-revealed the first time the element scrolls into view. */
const useReveal = () => {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    if (!('IntersectionObserver' in window)) {
      element.classList.add('is-revealed');
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.add('is-revealed');
        observer.disconnect();
      },
      { threshold: 0.2 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return ref;
};

const Giving = () => {
  const usesRef = useReveal();

  return (
    <div className="giving-page">
      <header className="giving-hero under-header">
        <div className="giving-hero-inner">
          <div className="photo-card glass">
            <h1>Give</h1>
            <blockquote>
              <p>
                &ldquo;Each of you should give what you have decided in your heart to
                give, not reluctantly or under compulsion, for God loves a cheerful
                giver.&rdquo;
              </p>
              <cite>2 Corinthians 9:7 (NIV)</cite>
            </blockquote>
          </div>
        </div>
      </header>

      {/* Ways to Give. There is no online giving yet: it needs a real payment
          provider, such as Stripe or Tithe.ly. */}
      <section className="ways-to-give">
        <div className="section-content">
          <h2>Ways to Give</h2>
          <div className="ways-grid">
            <div className="way-card">
              <div className="way-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="40"
                  height="40"
                >
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z" />
                </svg>
              </div>
              <h3>In Person</h3>
              <p>
                Give during our Sunday services. Offering envelopes are available in the
                sanctuary.
              </p>
            </div>

            <div className="way-card">
              <div className="way-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="40"
                  height="40"
                >
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8l8 5 8-5v10zm-8-7L4 6h16l-8 5z" />
                </svg>
              </div>
              <h3>By Mail</h3>
              <p>
                Send your gift to:
                <br />
                {church.name}
                <br />
                {church.address.street}
                <br />
                {church.address.cityStateZip}
              </p>
            </div>

            <div className="way-card">
              <div className="way-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="40"
                  height="40"
                >
                  <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
                </svg>
              </div>
              <h3>Bank Transfer</h3>
              <p>
                Contact our office for bank transfer details and set up recurring
                donations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why We Give Section */}
      <section className="why-give">
        <div className="section-content">
          <h2>Why We Give</h2>
          <div className="why-grid">
            <div className="why-item">
              <h4>Worship</h4>
              <p>
                Giving is an act of worship, acknowledging that everything we have comes
                from God.
              </p>
            </div>
            <div className="why-item">
              <h4>Obedience</h4>
              <p>
                We give in obedience to God's Word, which teaches us to honor Him with our
                firstfruits.
              </p>
            </div>
            <div className="why-item">
              <h4>Kingdom Impact</h4>
              <p>
                Your generosity enables us to spread the Gospel, serve our community, and
                support missions worldwide.
              </p>
            </div>
            <div className="why-item">
              <h4>Blessing</h4>
              <p>God promises to bless those who give faithfully and cheerfully.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How We Use Your Gifts */}
      <section className="how-we-use">
        <div className="section-content">
          <h2 className="glass">How Your Gifts Are Used</h2>
          <ul className="use-grid" ref={usesRef}>
            {GIFT_USES.map((use) => (
              <li key={use.title} className="use-item glass">
                <h3>{use.title}</h3>
                <p>{use.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Questions Section */}
      <section className="giving-questions">
        <div className="section-content">
          <h2>Questions About Giving?</h2>
          <p>
            If you have any questions about giving or need assistance, please don't
            hesitate to reach out to us.
          </p>
          <Link to="/contact-us" className="contact-btn">
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Giving;
