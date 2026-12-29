import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import './Sermons.css';
import { church } from '../config/church';
import { formatDate } from '../utils/text';
import { useVideos } from '../hooks/queries';

/** Cards shown at first, and how many more each "Show more" reveals. */
const PAGE_SIZE = 12;

const channelUrl = church.social.youtube;

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'sermon', label: 'Sermons' },
  { value: 'worship', label: 'Praise & Worship' },
];

const TYPE_LABELS = { sermon: 'Sermon', worship: 'Praise & Worship' };
const LATEST_LABELS = { sermon: 'Latest Message', worship: 'Latest Worship' };

const embedUrl = (id, autoplay) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0${autoplay ? '&autoplay=1' : ''}`;

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
    <path d="M8 5v14l11-7z" />
  </svg>
);

/**
 * Sermons & Worship: videos from the church's two YouTube playlists. The newest
 * sermon leads, even when a worship video is newer. Choosing a card plays it and
 * puts its id in the URL (?v=…) so the page can be shared at that video.
 */
const Sermons = () => {
  const { data: videos = [], isPending, error } = useVideos();
  const [searchParams, setSearchParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filter, setFilter] = useState('all');
  // Only autoplay after a visitor picks a video, never on page load.
  const [autoplay, setAutoplay] = useState(false);
  const playerRef = useRef(null);

  const lead = videos.find((v) => v.type === 'sermon') ?? videos[0];
  const requestedId = searchParams.get('v');
  const current = videos.find((v) => v.id === requestedId) ?? lead;
  const isLead = current?.id === lead?.id;

  // "All" leaves out the lead video, which is already in the player.
  const listed =
    filter === 'all'
      ? videos.filter((v) => v.id !== lead?.id)
      : videos.filter((v) => v.type === filter);
  const hasBothTypes = new Set(videos.map((v) => v.type)).size > 1;

  const playVideo = (id) => {
    setAutoplay(true);
    setSearchParams(id === lead.id ? {} : { v: id });
  };

  // Bring the player into view whenever a different video is chosen.
  useEffect(() => {
    if (autoplay)
      playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [current?.id, autoplay]);

  if (isPending) return <div className="loading">Loading videos...</div>;

  if (!lead) {
    return (
      <div className="sermons-page">
        <section className="sermons-unavailable">
          <h1>Sermons &amp; Worship</h1>
          <p>
            {error
              ? "We couldn't load our videos right now."
              : 'No videos have been posted here yet.'}{' '}
            You can find us on our YouTube channel.
          </p>
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            Visit our YouTube channel
          </a>
        </section>
      </div>
    );
  }

  return (
    <div className="sermons-page">
      {/* Player */}
      <section className="sermon-player-section" ref={playerRef}>
        <div className="sermons-container">
          <div className="player-heading">
            <span className="featured-label">
              {isLead ? LATEST_LABELS[lead.type] : TYPE_LABELS[current.type]}
            </span>
            {!isLead && (
              <button
                type="button"
                className="back-to-latest"
                onClick={() => playVideo(lead.id)}
              >
                Back to {LATEST_LABELS[lead.type].toLowerCase()}
              </button>
            )}
          </div>

          <div className="player-frame">
            <iframe
              key={current.id}
              src={embedUrl(current.id, autoplay)}
              title={current.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>

          <div className="player-details">
            <div className="player-text">
              <h1>{current.title}</h1>
              <time dateTime={current.publishedAt}>
                {formatDate(current.publishedAt)}
              </time>
            </div>
            <div className="player-actions">
              <a
                href={`https://www.youtube.com/watch?v=${current.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                Watch on YouTube
              </a>
              <a
                href={`${channelUrl}?sub_confirmation=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Subscribe
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* More videos */}
      {videos.length > 1 && (
        <section className="previous-sermons">
          <div className="sermons-container">
            <div className="previous-heading">
              <h2>More Videos</h2>
              {hasBothTypes && (
                <div className="video-filter" role="group" aria-label="Show">
                  {FILTERS.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={filter === value}
                      onClick={() => {
                        setFilter(value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ul className="video-grid">
              {listed.slice(0, visibleCount).map((video) => {
                const playing = video.id === current.id;
                return (
                  <li key={video.id}>
                    <button
                      type="button"
                      className={`video-card${playing ? ' is-playing' : ''}`}
                      onClick={() => playVideo(video.id)}
                      aria-current={playing ? 'true' : undefined}
                    >
                      <span className="video-thumb">
                        <img src={video.thumbnail} alt="" loading="lazy" />
                        <span className="video-play">
                          <PlayIcon />
                        </span>
                        {playing && (
                          <span className="now-playing-badge">Now Playing</span>
                        )}
                      </span>
                      <span className="video-info">
                        <span className="video-title">{video.title}</span>
                        <time dateTime={video.publishedAt}>
                          {formatDate(video.publishedAt)}
                        </time>
                        <span className="video-type">{TYPE_LABELS[video.type]}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="previous-footer">
              {visibleCount < listed.length && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                >
                  Show more
                </button>
              )}
              <a
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="channel-link"
              >
                See all videos on YouTube
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Sermons;
