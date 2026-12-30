import { extractText } from '../../utils/text';
import { mediaUrl } from '../../utils/media';

/**
 * The photo fills the card, with the name and title on a glass strip at the
 * bottom and any bio below the photo.
 *
 * `leader.featured` is the pastor's wide card, with the text beside the photo.
 * `leader.isOpen` marks a place whose name and photo aren't in Google Drive yet.
 */
const LeaderCard = ({ leader }) => {
  const { featured, isOpen } = leader;
  const photo = mediaUrl(leader.photo);
  const bio = extractText(leader.bio);

  return (
    <div className={`leader-card${featured ? ' featured' : ''}${isOpen ? ' open' : ''}`}>
      {photo ? (
        <img src={photo} alt={leader.name} className="leader-photo" />
      ) : (
        <div className="leader-photo-placeholder">
          {isOpen ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="4.2" />
              <path d="M3.5 21a8.5 8.5 0 0 1 17 0z" />
            </svg>
          ) : (
            <span>{leader.name.charAt(0)}</span>
          )}
        </div>
      )}
      <div className={`leader-info${featured ? '' : ' glass'}`}>
        <h4 className="leader-name">{leader.name}</h4>
        <p className="leader-title">{leader.title}</p>
        {featured && bio && <p className="leader-bio">{bio}</p>}
      </div>
      {!featured && bio && <p className="leader-bio">{bio}</p>}
    </div>
  );
};

export default LeaderCard;
