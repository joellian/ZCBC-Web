import { useEffect, useRef } from 'react';
import './MessageDelivered.css';
import { church } from '../config/church';

/**
 * Pop-up shown once a contact message has reached the church inbox. A native
 * <dialog>, so Escape, focus and the page behind it are handled by the browser.
 */
const MessageDelivered = ({ name, email, onClose }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="message-delivered"
      aria-labelledby="delivered-title"
      aria-describedby="delivered-text"
      onClose={onClose}
      onClick={(e) => {
        // Only the backdrop: clicks inside land on the panel, not the dialog.
        if (e.target === dialogRef.current) dialogRef.current.close();
      }}
    >
      <div className="delivered-panel">
        <svg className="delivered-check" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="36" pathLength="1" />
          <path d="M24 41.5 35.5 53 57 29.5" pathLength="1" />
        </svg>
        <h2 id="delivered-title">Message Delivered</h2>
        <p id="delivered-text">
          Thank you, {name}. Your message has reached our church inbox.{' '}
          {church.contact.responseTime} at <strong>{email}</strong>.
        </p>
        <button type="button" onClick={() => dialogRef.current.close()}>
          Done
        </button>
      </div>
    </dialog>
  );
};

export default MessageDelivered;
