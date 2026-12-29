import { Link, useLocation } from 'react-router-dom';
import './NextPage.css';
import { nextPages } from '../config/pageFlow';

/** Bottom-of-page card pointing to the next page to visit (config/pageFlow.js). */
const NextPage = () => {
  const { pathname } = useLocation();
  const next = nextPages[pathname.replace(/\/+$/, '')];
  if (!next) return null;

  return (
    <nav className="next-page" aria-label="Next page">
      <Link to={next.to} className="next-page-link">
        <span className="next-page-text">
          <span className="next-page-kicker">Next</span>
          <span className="next-page-label">{next.label}</span>
          <span className="next-page-description">{next.description}</span>
        </span>
        <span className="next-page-arrow" aria-hidden="true">
          &rarr;
        </span>
      </Link>
    </nav>
  );
};

export default NextPage;
