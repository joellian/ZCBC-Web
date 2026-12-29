import { Link } from 'react-router-dom';
import './HomePage.css';
import { church } from '../config/church';
import { weeklyEvents } from '../config/events';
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
      to: faq.step ? '/im-new#first-visit' : '/im-new#common-questions',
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
        <div className="section-content welcome-layout">
          <img
            src="/home1.jpg"
            alt="The Zion Chin Baptist Church family, in matching white shirts, gathered on a grassy hill for a group photo"
            className="welcome-photo"
            width="1600"
            height="1066"
            loading="lazy"
          />
          <div className="welcome-body">
            <h2>Welcome to Our Church</h2>
            <p className="section-subtitle">A Christ-Centered Community</p>
            <p className="welcome-text">
              Zion Chin Baptist Church is a vibrant, faith-filled community of believers
              united by our love for Jesus Christ and our commitment to serving one
              another. We are a diverse congregation of families, individuals, and
              children who have come together to worship, grow, and share the Gospel.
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

          <p className="new-here-explore">
            <Link to="/im-new">Explore I&rsquo;m New &rarr;</Link>
          </p>
        </div>
      </section>

      {/* Service Times & Location Section */}
      <section className="service-location-section">
        <div className="section-content">
          <div className="photo-heading glass">
            <h2>Join Us This Sunday</h2>
            <p className="section-subtitle">We'd love to see you</p>
          </div>

          <div className="service-location-grid">
            <div className="service-times-card glass">
              <div className="card-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="48"
                  height="48"
                >
                  <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
                </svg>
              </div>
              <h3>Service Times</h3>
              {church.services.map((service) => (
                <div key={service.name} className="service-time-item">
                  <strong>{service.name}</strong>
                  <span>{service.time}</span>
                </div>
              ))}
            </div>

            <div className="location-card glass">
              <div className="card-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="48"
                  height="48"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
              </div>
              <h3>Location</h3>
              <p className="address">
                {church.address.street}
                <br />
                {church.address.cityStateZip}
              </p>
              <a
                href={church.maps.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="directions-link"
              >
                Get Directions
              </a>
            </div>
          </div>

          <Link to="/im-new" className="section-btn">
            Plan Your Visit
          </Link>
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

      {/* Upcoming Events Section */}
      <section className="events-section">
        <div className="section-content">
          <h2>Upcoming Events</h2>
          <p className="section-subtitle">What's happening at ZCBC</p>

          <div className="events-grid">
            {weeklyEvents.map((event) => (
              <div key={event.name} className="event-card">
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
            See All Events
          </Link>
        </div>
      </section>

      {/* Get Connected Section */}
      <section className="connect-section">
        <div className="section-content">
          <h2>Get Connected</h2>
          <p className="section-subtitle">Take your next step</p>
          <p className="connect-text">
            Whether you're looking to join a community group, serve others, or simply
            learn more about our church, we have a place for you. Take the next step in
            your faith journey with us.
          </p>

          <div className="connect-grid">
            <div className="connect-card">
              <div className="connect-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="40"
                  height="40"
                >
                  <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                </svg>
              </div>
              <h3>Join a Group</h3>
              <p>
                Connect with others in a small group setting for fellowship and growth.
              </p>
            </div>

            <div className="connect-card">
              <div className="connect-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="40"
                  height="40"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <h3>Serve</h3>
              <p>Use your gifts and talents to serve our church and community.</p>
            </div>

            <div className="connect-card">
              <div className="connect-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="40"
                  height="40"
                >
                  <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                </svg>
              </div>
              <h3>Worship</h3>
              <p>Join our worship team and help lead our congregation in praise.</p>
            </div>
          </div>

          <Link to="/contact-us" className="section-btn">
            Contact Us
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
