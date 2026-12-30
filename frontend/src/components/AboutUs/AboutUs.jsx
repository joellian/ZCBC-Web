import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './AboutUs.css';
import { church } from '../../config/church';
import { extractText } from '../../utils/text';
import { useAboutUs, useDriveLeaders, useLeaders } from '../../hooks/queries';
import { defaultContent } from './aboutUsDefaults';
import DepartmentGroup from './DepartmentGroup';
import { groupLeaders } from './groupLeaders';

const FOUNDED_YEAR = defaultContent.ourStory.timeline[0]?.year;

/** Matches the About Us menu in NavBar/navData.js. */
const JUMP_LINKS = [
  { id: 'our-story', label: 'Our Story' },
  { id: 'what-we-believe', label: 'What We Believe' },
  { id: 'leadership', label: 'Leadership' },
];

/** Section title with the burgundy bar and eyebrow, as on the Ministries page. */
const SectionHeading = ({ id, title, subtitle }) => (
  <div className="section-heading">
    <span className="section-eyebrow">About Us</span>
    <h2 id={id}>{title}</h2>
    {subtitle && <p className="section-subtitle">{subtitle}</p>}
  </div>
);

const AboutUs = () => {
  // Nothing here holds up the page: it shows at once, and leaders fill in when they
  // arrive. Strapi's list is only asked for when Google Drive has none.
  const { data: aboutUsData } = useAboutUs();
  const { data: driveLeaders = [], isPending: loadingDrive } = useDriveLeaders();
  const needStrapi = !loadingDrive && driveLeaders.length === 0;
  const { data: strapiLeaders = [], isLoading: loadingStrapi } = useLeaders({
    enabled: needStrapi,
  });
  const loadingLeaders = loadingDrive || loadingStrapi;
  // Google Drive is where leaders are kept; Strapi's list is the fallback.
  const leaders = driveLeaders.length > 0 ? driveLeaders : strapiLeaders;

  const { hash } = useLocation();

  // This route is lazy-loaded, so a menu link like /about-us#our-story can arrive
  // before the sections exist. Scroll again once they have rendered.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);

  // Card groups (marked .reveal-group) rise into place the first time they
  // scroll into view. Classes are added straight to the DOM so a reveal never
  // re-renders the page. Without IntersectionObserver, everything just shows.
  const pageRef = useRef(null);

  useEffect(() => {
    const groups = pageRef.current.querySelectorAll('.reveal-group:not(.is-revealed)');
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
  }, [loadingLeaders]);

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

          {loadingLeaders ? (
            <p className="leaders-loading">Loading our leaders...</p>
          ) : (
            groupLeaders(leaders).map(({ name, cards }) => (
              <DepartmentGroup key={name} department={name} leaders={cards} />
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
