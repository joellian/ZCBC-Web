import './SpecialEvents.css';
import PhotoGrid from './PhotoGrid';
import { useSpecialEvents } from '../hooks/queries';
import { formatDate } from '../utils/text';

/** Today as YYYY-MM-DD on the visitor's clock, to compare with event dates. */
const today = () => {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** Upcoming events first, soonest on top; then past ones, newest on top; then undated. */
const inOrder = (events) => {
  const now = today();
  const byDate = (a, b) => a.date.localeCompare(b.date);
  const dated = events.filter(({ date }) => date);
  return [
    ...dated
      .filter(({ date }) => date >= now)
      .sort(byDate)
      .map((event) => ({ ...event, upcoming: true })),
    ...dated.filter(({ date }) => date < now).sort((a, b) => byDate(b, a)),
    ...events.filter(({ date }) => !date),
  ];
};

/**
 * Special events on the Events page. Strapi reads them from the "Events" folder
 * in the church's Google Drive: one folder per event.
 */
const SpecialEvents = () => {
  const { data: events = [], isPending } = useSpecialEvents();

  if (isPending) return null;
  if (!events.length) {
    return (
      <p className="events-none">
        No special events are posted right now. Please check back soon.
      </p>
    );
  }

  return (
    <div className="special-events">
      {inOrder(events).map((event) => (
        <article key={event.id} className="special-event">
          {event.date && (
            <p className="special-event-date">
              {event.upcoming && <span className="special-event-badge">Upcoming</span>}
              <time dateTime={event.date}>{formatDate(event.date)}</time>
            </p>
          )}
          <h3>{event.title}</h3>
          {event.description && (
            <p className="special-event-description">{event.description}</p>
          )}
          {event.photos.length > 0 && (
            <PhotoGrid photos={event.photos} label={event.title} pageSize={4} />
          )}
        </article>
      ))}
    </div>
  );
};

export default SpecialEvents;
