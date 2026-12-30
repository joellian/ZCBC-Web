import { Link } from 'react-router-dom';
import './HomePage.css';
import { church } from '../config/church';
import { weekdayEvents } from '../config/events';
import { formatDate } from '../utils/text';
import { useLatestVideos } from '../hooks/queries';
import { imNew } from './ImNew/imNewContent';

/**
 * Cards for the "New Here?" section. Times come from the church config and
 * the rest from the I'm New FAQs marked `homeTeaser`, so the home page never
 * says something different from the I'm New page.
 */
const newHereCards = [
  {
    title: 'When & Where',
    text: `Sundays: ${church.services
      .map((service) => `${service.name} at ${service.time.split(' - ')[0]}`)
      .join(', ')}. ${church.address.street}, ${church.address.city}.`,
    to: '/im-new#when-and-where',
  },
  ...imNew.faqs
    .filter((faq) => faq.homeTeaser)
    .map((faq) => ({
      title: faq.homeTeaser,
      text: faq.answer,
      to: '/im-new#common-questions',
    })),
];

const VIDEO_LABELS = { sermon: 'Latest Message', worship: 'Latest Worship' };

const HomePage = () => {
  const { data: latestVideos = [], isPending } = useLatestVideos();

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content glass">
          <h1 className="hero-title">
            <span className="hero-verse">“{church.yearlyVerse.text}”</span>
            <span className="hero-verse-ref">
              {church.yearlyVerse.reference} ({church.yearlyVerse.translation})
            </span>
          </h1>
          <p className="hero-tagline">
            <span className="hero-tagline-label">Vision Statement:</span> {church.vision}
          </p>
          <div className="hero-buttons">
            <Link to="/im-new" className="hero-btn primary">
              Plan Your Visit
            </Link>
            <a
              href={church.social.youtube}
              className="hero-btn secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              Watch Sermons
            </a>
          </div>
        </div>
        <div className="hero-scroll-indicator glass">
          <span>Scroll</span>
          <div className="scroll-arrow"></div>
        </div>
      </section>

      {/* Welcome Section */}
      <section className="welcome-section">
        <img
          src="/home1.jpg"
          alt="The Zion Chin Baptist Church family, in matching white shirts, gathered on a grassy hill for a group photo"
          className="welcome-photo"
          width="1600"
          height="1066"
          loading="lazy"
        />
        <div className="section-content">
          <div className="welcome-body glass">
            <h2>Welcome to Our Church</h2>
            <p className="section-subtitle">A Christ-Centered Community</p>
            <p className="welcome-text">
              We are a Chin congregation of families, individuals, and children who
              worship, grow, and share the Gospel together, and everyone is welcome.
            </p>
            <Link to="/about-us" className="section-btn">
              Learn More About Us
            </Link>
          </div>
        </div>
      </section>

      {/* New Here? — a preview of the I'm New page */}
      <section className="new-here-section">
        <div className="section-content">
          <h2>New Here?</h2>
          <p className="section-subtitle">
            Everything you need to know before your first visit
          </p>

          <div className="new-here-grid">
            {newHereCards.map((card) => (
              <Link key={card.title} to={card.to} className="new-here-card">
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <span className="new-here-more" aria-hidden="true">
                  Learn more &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Join Us This Sunday. Times and address are in the header and New Here. */}
      <section className="join-us-section">
        <div className="section-content">
          <div className="photo-heading glass">
            <h2>Join Us This Sunday</h2>
            <p className="section-subtitle">We'd love to see you</p>
          </div>

          <div className="join-us-buttons">
            <Link to="/im-new" className="section-btn">
              Plan Your Visit
            </Link>
            <a
              href={church.maps.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="section-btn light"
            >
              Get Directions
            </a>
          </div>
        </div>
      </section>

      {/* Latest sermon and worship videos */}
      <section className="latest-videos-section">
        <div className="section-content">
          <h2>Sermons &amp; Worship</h2>
          <p className="section-subtitle">Watch our most recent message and worship</p>

          {isPending && <div className="videos-loading">Loading...</div>}

          {!isPending && latestVideos.length > 0 && (
            <>
              <div className="latest-videos-grid">
                {latestVideos.map((video) => (
                  <Link
                    key={video.id}
                    to={`/sermons?v=${video.id}`}
                    className="latest-video-card"
                  >
                    <span className="latest-video-thumb">
                      <img src={video.thumbnail} alt="" loading="lazy" />
                      <span className="latest-video-play">
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          width="32"
                          height="32"
                          aria-hidden="true"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </span>
                    <span className="latest-video-info">
                      <span className="latest-video-label">
                        {VIDEO_LABELS[video.type]}
                      </span>
                      <h3>{video.title}</h3>
                      <span className="latest-video-date">
                        {formatDate(video.publishedAt)}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
              <Link to="/sermons" className="section-btn">
                See All Videos
              </Link>
            </>
          )}

          {/* No videos, or they can't be loaded: say so rather than showing
              made-up ones. */}
          {!isPending && latestVideos.length === 0 && (
            <>
              <p className="videos-empty">
                Our latest videos aren&rsquo;t available here right now. You can find them
                on our YouTube channel.
              </p>
              <a
                href={church.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="section-btn"
              >
                Visit Our YouTube Channel
              </a>
            </>
          )}
        </div>
      </section>

      {/* During the Week */}
      <section className="events-section">
        <div className="section-content">
          <div className="photo-heading glass">
            <h2>During the Week</h2>
            <p className="section-subtitle">Worship and study with us on weeknights</p>
          </div>

          <div className="events-grid">
            {weekdayEvents.map((event) => (
              <div key={event.name} className="event-card glass">
                <div className="event-date-badge">
                  <span className="event-day">Every {event.day}</span>
                </div>
                <div className="event-details">
                  <h3>{event.name}</h3>
                  <p className="event-time">{event.time}</p>
                  <p className="event-description">{event.description}</p>
                </div>
              </div>
            ))}
          </div>

          <Link to="/events" className="section-btn">
            See Special Events
          </Link>
        </div>
      </section>

      {/* Give Section */}
      <section className="give-section">
        <div className="section-content">
          <div className="give-content glass">
            <h2>Support Our Mission</h2>
            <p className="give-text">
              Your generosity helps us spread the love of Christ, serve our community, and
              support missions around the world. Every gift makes a difference.
            </p>
            <Link to="/giving" className="section-btn">
              Ways to Give
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
