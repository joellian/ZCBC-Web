import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Ministries.css';
import { church } from '../../config/church';
import { ministries as content } from './ministriesContent';
import PhotoGrid from '../PhotoGrid';
import { usePhotoAlbums } from '../../hooks/queries';

const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * /ministries — one section per ministry, in the same order as the menu. Each
 * shows the photos from the Google Drive folder with the ministry's name.
 */
const Ministries = () => {
  const { hash } = useLocation();
  const { data: albums = [], isPending } = usePhotoAlbums();

  // This route is lazy-loaded, so a menu link like /ministries#youth can arrive
  // before the sections exist. Scroll again once they have rendered, and once
  // more when photos arrive, since those push later sections down.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash, isPending]);

  const photosFor = (name) =>
    albums.find((album) => sameName(album.name, name))?.photos ?? [];

  return (
    <div className="ministries">
      <header className="ministries-hero under-header">
        <div className="ministries-container">
          <div className="photo-card glass">
            <h1>{content.title}</h1>
            <p className="ministries-intro">{content.intro}</p>

            <nav className="ministries-jump" aria-label="Ministries on this page">
              {content.items.map((ministry) => (
                <a key={ministry.id} href={`#${ministry.id}`}>
                  {ministry.name}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {content.items.map((ministry, index) => (
        <section
          key={ministry.id}
          id={ministry.id}
          className={`ministry-section${index % 2 ? ' alt' : ''}`}
          aria-labelledby={`${ministry.id}-title`}
        >
          <div className="ministries-container ministry-layout">
            <div className="ministry-heading">
              <span className="ministry-eyebrow">Ministry</span>
              <h2 id={`${ministry.id}-title`}>{ministry.name}</h2>
              <p className="ministry-tagline">{ministry.tagline}</p>
              {ministry.ledBy && (
                <p className="ministry-led-by">Led by {ministry.ledBy}</p>
              )}
            </div>

            <div className="ministry-body">
              <p className="ministry-description">{ministry.description}</p>

              <ul className="ministry-highlights">
                {ministry.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>

              {ministry.instagram && church.social.instagram && (
                <a
                  className="ministry-link"
                  href={church.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Follow the Youth on Instagram
                </a>
              )}

              {photosFor(ministry.name).length > 0 && (
                <PhotoGrid
                  photos={photosFor(ministry.name)}
                  label={ministry.name}
                  pageSize={4}
                />
              )}
            </div>
          </div>
        </section>
      ))}

      <section className="ministries-cta">
        <div className="ministries-container">
          <h2>{content.cta.title}</h2>
          <p>{content.cta.text}</p>
          <div className="ministries-cta-buttons">
            <Link to="/contact-us" className="ministries-btn">
              Contact Us
            </Link>
            <Link to="/im-new" className="ministries-btn outline">
              Plan Your Visit
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Ministries;
