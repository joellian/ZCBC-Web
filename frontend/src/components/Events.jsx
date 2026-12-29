import './Events.css';
import SpecialEvents from './SpecialEvents';
import { usePageHeader } from '../hooks/queries';
import { mediaUrl } from '../utils/media';

/** /events — special events, from the church's Google Drive. */
const Events = () => {
  const { data: header } = usePageHeader('events');

  return (
    <div className="events-page">
      {/* The navy background shows until the photo loads, or if there isn't one. */}
      <header
        className="events-hero under-header"
        style={header && { backgroundImage: `url("${mediaUrl(header)}")` }}
      >
        <div className="events-container">
          <div className="photo-card glass">
            <h1>Events</h1>
            <p>Join us as we worship, learn, and grow together.</p>
          </div>
        </div>
      </header>

      <section className="events-block">
        <div className="events-container">
          <h2>Special Events</h2>
          <SpecialEvents />
        </div>
      </section>
    </div>
  );
};

export default Events;
