import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './AboutUs.css';
import { church } from '../../config/church';
import { extractText } from '../../utils/text';
import { useAboutUs, useLeaders } from '../../hooks/queries';
import { defaultContent, placeholderLeaders } from './aboutUsDefaults';
import { ministries } from '../Ministries/ministriesContent';
import DepartmentGroup from './DepartmentGroup';
import LeaderCard from './LeaderCard';

const FOUNDED_YEAR = defaultContent.ourStory.timeline[0]?.year;

/** Matches the About Us menu in NavBar/navData.js. */
const JUMP_LINKS = [
  { id: 'our-story', label: 'Our Story' },
  { id: 'what-we-believe', label: 'What We Believe' },
  { id: 'leadership', label: 'Leadership' },
];

/** Section title with the burgundy bar and eyebrow, as on the Ministries page. */
const SectionHeading = ({ id, title, subtitle, inverse = false }) => (
  <div className={`section-heading${inverse ? ' inverse' : ''}`}>
    <span className="section-eyebrow">About Us</span>
    <h2 id={id}>{title}</h2>
    {subtitle && <p className="section-subtitle">{subtitle}</p>}
  </div>
);

const AboutUs = () => {
  // Two independent queries — they run in parallel rather than in sequence.
  const { data: aboutUsData, isPending: loadingAbout } = useAboutUs();
  const { data: leaders = [], isPending: loadingLeaders } = useLeaders();

  const isLoading = loadingAbout || loadingLeaders;
  const { hash } = useLocation();

  // Menu links like /about-us#our-story can arrive before the sections exist
  // (ScrollToTop runs while this page still shows "Loading..."), so scroll
  // again once the content has rendered.
  useEffect(() => {
    if (isLoading || !hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [isLoading, hash]);

  // Card groups (marked .reveal-group) rise into place the first time they
  // scroll into view. Classes are added straight to the DOM so a reveal never
  // re-renders the page. Without IntersectionObserver, everything just shows.
  const pageRef = useRef(null);

  useEffect(() => {
    if (isLoading || !pageRef.current) return undefined;
    const groups = pageRef.current.querySelectorAll('.reveal-group');
    if (!('IntersectionObserver' in window)) {
      groups.forEach((group) => group.classList.add('is-revealed'));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15 }
    );
    groups.forEach((group) => observer.observe(group));
    return () => observer.disconnect();
  }, [isLoading]);

  const groupedLeaders = leaders.reduce((groups, leader) => {
    (groups[leader.department] ??= []).push(leader);
    return groups;
  }, {});

  // The key makes React replace this element rather than restyle it into the page.
  // Otherwise its padding can linger for a frame and throw off the jump above.
  if (isLoading) {
    return (
      <div key="loading" className="loading">
        Loading...
      </div>
    );
  }

  const firstService = church.services[0];

  return (
    <div className="about-us" ref={pageRef}>
      {/* Hero */}
      <header className="about-hero under-header">
        <div className="about-container">
          <div className="photo-card glass">
            <h1>{church.vision}</h1>
            <p className="about-hero-intro">
              {church.name} is a church family in Northern Kentucky, worshiping together
              since {FOUNDED_YEAR}.
            </p>

            <ul className="about-hero-facts">
              <li>
                <strong>{FOUNDED_YEAR}</strong>
                <span>Founded</span>
              </li>
              <li>
                <strong>
                  {church.address.city}, {church.address.state}
                </strong>
                <span>Our home</span>
              </li>
              {firstService && (
                <li>
                  <strong>{firstService.time.split(' - ')[0]}</strong>
                  <span>Sundays</span>
                </li>
              )}
            </ul>

            <nav className="about-jump" aria-label="Sections on this page">
              {JUMP_LINKS.map((link) => (
                <a key={link.id} href={`#${link.id}`}>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Our Story */}
      <section id="our-story" className="about-section our-story">
        <div className="about-container">
          <div className="story-layout">
            <div>
              <SectionHeading
                id="our-story-title"
                title={defaultContent.ourStory.title}
                subtitle={defaultContent.ourStory.subtitle}
              />
              <p className="about-lead">
                {aboutUsData?.history_section
                  ? extractText(aboutUsData.history_section)
                  : defaultContent.ourStory.content}
              </p>
            </div>
            <figure className="story-photo">
              <img
                src="/home1.jpg"
                alt={`The ${church.shortName} church family gathered outdoors`}
                loading="lazy"
              />
            </figure>
          </div>

          <ol className="timeline reveal-group">
            {defaultContent.ourStory.timeline.map((item) => (
              <li key={item.year} className="timeline-item">
                <span className="timeline-year">{item.year}</span>
                <p>{item.event}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What We Believe */}
      <section id="what-we-believe" className="about-section what-we-believe">
        <div className="about-container">
          <SectionHeading
            id="what-we-believe-title"
            title={defaultContent.beliefs.title}
            subtitle="The foundation of our faith"
          />

          <div className="beliefs-grid reveal-group">
            {defaultContent.beliefs.items.map((belief) => (
              <article key={belief.title} className="belief-card">
                <h3>{belief.title}</h3>
                <p className="belief-statement">{belief.statement}</p>
                <blockquote className="belief-verse">
                  <p>&ldquo;{belief.verse}&rdquo;</p>
                  <cite>{belief.reference}</cite>
                </blockquote>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section id="leadership" className="about-section leadership">
        <div className="about-container">
          <SectionHeading
            id="leadership-title"
            title="Leadership"
            subtitle="Meet the people who serve and lead our congregation"
          />

          {aboutUsData?.leadership_intro && (
            <p className="about-lead">{extractText(aboutUsData.leadership_intro)}</p>
          )}

          {Object.keys(groupedLeaders).length > 0 ? (
            Object.entries(groupedLeaders).map(([department, departmentLeaders]) => (
              <DepartmentGroup
                key={department}
                department={department}
                leaders={departmentLeaders}
              />
            ))
          ) : (
            <div className="leaders-placeholder">
              <div className="leaders-grid reveal-group">
                {placeholderLeaders.map((leader) => (
                  <LeaderCard key={leader.name} leader={leader} />
                ))}
              </div>
              <p className="placeholder-note">
                Contact us to learn more about our leadership team.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Who We Are */}
      <section id="who-we-are" className="about-section who-we-are">
        <div className="about-container">
          <div className="who-layout">
            <div>
              <SectionHeading
                id="who-we-are-title"
                title={defaultContent.whoWeAre.title}
                subtitle={defaultContent.whoWeAre.subtitle}
                inverse
              />
              <p className="about-lead">
                {aboutUsData?.mission_section
                  ? extractText(aboutUsData.mission_section)
                  : defaultContent.whoWeAre.content}
              </p>
            </div>
            <blockquote className="vision-quote">
              <span className="vision-label">Our Vision</span>
              <p>{church.vision}</p>
            </blockquote>
          </div>

          <div className="values-grid reveal-group">
            {defaultContent.whoWeAre.values.map((value) => (
              <div key={value.title} className="value-card">
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section id="what-we-do" className="about-section what-we-do">
        <div className="about-container">
          <SectionHeading
            id="what-we-do-title"
            title={defaultContent.whatWeDo.title}
            subtitle={defaultContent.whatWeDo.subtitle}
          />

          {aboutUsData?.vision_section && (
            <p className="about-lead">{extractText(aboutUsData.vision_section)}</p>
          )}

          <div className="ministries-grid reveal-group">
            {ministries.items.map((ministry) => (
              <Link
                key={ministry.id}
                to={`/ministries#${ministry.id}`}
                className="ministry-card"
              >
                <h3>{ministry.name}</h3>
                <p className="ministry-card-tagline">{ministry.tagline}</p>
                <p>{ministry.description}</p>
                <span className="ministry-card-more" aria-hidden="true">
                  Learn more &rarr;
                </span>
              </Link>
            ))}
          </div>

          <p className="what-we-do-more">
            <Link to="/ministries">Explore our ministries &rarr;</Link>
          </p>
        </div>
      </section>

      {/* Call to action */}
      <section className="about-cta">
        <div className="about-container">
          <h2>Join Our Church Family</h2>
          <p>
            We would love to welcome you to {church.name}. Come worship with us this
            Sunday!
          </p>
          <div className="cta-buttons">
            <Link to="/im-new" className="cta-btn primary">
              Plan Your Visit
            </Link>
            <Link to="/contact-us" className="cta-btn secondary">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
