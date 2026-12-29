import { useEffect, useRef, useState } from 'react';
import './PhotoGrid.css';
import { mediaUrl } from '../utils/media';

/**
 * A grid of photos that open larger, with previous and next. `label` names the
 * set for screen readers, such as "Youth". Give it a `key` that changes with the
 * set, so it starts over for a new one.
 */
const PhotoGrid = ({ photos, label, pageSize = 12 }) => {
  const [shown, setShown] = useState(pageSize);
  // Position of the enlarged photo, or null when closed.
  const [openIndex, setOpenIndex] = useState(null);
  const dialogRef = useRef(null);

  const openPhoto = openIndex === null ? null : photos[openIndex];
  const isOpen = Boolean(openPhoto);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog?.open) dialog?.showModal();
    if (!isOpen && dialog?.open) dialog.close();
  }, [isOpen]);

  const step = (by) =>
    setOpenIndex((index) => (index + by + photos.length) % photos.length);
  const describe = (index) => `${label} photo ${index + 1} of ${photos.length}`;

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  };

  return (
    <>
      <ul className="album-grid">
        {photos.slice(0, shown).map((photo, index) => (
          <li key={photo.id}>
            <button
              type="button"
              className="album-photo"
              aria-label={`Enlarge ${describe(index)}`}
              onClick={() => setOpenIndex(index)}
            >
              {/* A photo on its own can be shown large, so it gets the big copy. */}
              <img
                src={mediaUrl({ url: photos.length === 1 ? photo.url : photo.thumb })}
                alt=""
                loading="lazy"
              />
            </button>
          </li>
        ))}
      </ul>

      {shown < photos.length && (
        <button
          type="button"
          className="album-more"
          onClick={() => setShown((count) => count + pageSize)}
        >
          Show More Photos
        </button>
      )}

      {/* The native dialog keeps focus inside and closes on Escape. */}
      <dialog
        ref={dialogRef}
        className="photo-viewer"
        aria-label={openPhoto ? describe(openIndex) : 'Photo'}
        onClose={() => setOpenIndex(null)}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpenIndex(null);
        }}
      >
        {openPhoto && (
          <>
            <img
              key={openPhoto.id}
              src={mediaUrl(openPhoto)}
              alt={describe(openIndex)}
              width={openPhoto.width}
              height={openPhoto.height}
            />
            <div className="photo-viewer-bar">
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo">
                &larr;
              </button>
              <span aria-live="polite">
                {openIndex + 1} of {photos.length}
              </span>
              <button type="button" onClick={() => step(1)} aria-label="Next photo">
                &rarr;
              </button>
              <button type="button" onClick={() => setOpenIndex(null)}>
                Close
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
};

export default PhotoGrid;
