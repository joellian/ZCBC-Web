import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './NavBar.css';
import { church } from '../../config/church';
import { primaryNav, giveLink, utilityRows } from './navData';
import NavDropdown from './NavDropdown';

/**
 * Global site header.
 *
 * Structure mirrors navData.js top-to-bottom:
 *   1. thin utility bar (gathering times; address and phone)
 *   2. main bar: brand (→ /), primary nav, Give button
 *
 * The header is sticky. On mobile the primary nav collapses into a drawer
 * behind the hamburger, while the Give button stays in the bar. Inside the
 * drawer each mega-menu is an accordion: tapping a section expands its links,
 * and only one section is expanded at a time.
 */

// Must match the drawer breakpoint in NavBar.css.
const MOBILE_QUERY = '(max-width: 1024px)';

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
  );
  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const handleChange = (event) => setIsMobile(event.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);
  return isMobile;
};

const ThemeToggle = ({ theme, onToggle }) => {
  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-label={label}
      title={label}
    >
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="currentColor"
        aria-hidden="true"
      >
        {theme === 'dark' ? (
          <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v3h-2zM11 20h2v3h-2zM1 11h3v2H1zM20 11h3v2h-3zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zM16.3 17.7l1.4-1.4 2.1 2.1-1.4 1.4zM18.4 4.2l1.4 1.4-2.1 2.1-1.4-1.4zM6.3 16.3l1.4 1.4-2.1 2.1-1.4-1.4z" />
        ) : (
          <path d="M12.3 2a10 10 0 1 0 9.7 12.6A8 8 0 0 1 12.3 2z" />
        )}
      </svg>
    </button>
  );
};

const NavBar = ({ theme, onToggleTheme }) => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  // Key of the nav item last hovered or focused; only that dropdown may be open.
  const [currentKey, setCurrentKey] = useState(null);
  // Key of the drawer section currently expanded (mobile accordion).
  const [expandedKey, setExpandedKey] = useState(null);
  const isMobile = useIsMobile();
  const closeButtonRef = useRef(null);
  const toggleRef = useRef(null);
  const headerRef = useRef(null);
  const utilityRef = useRef(null);

  // Photo page headers slide up under this see-through header, so they need its
  // real height, which changes as the bars wrap. On phones the utility bar's own
  // height is how far the header may scroll off the top (see NavBar.css).
  useLayoutEffect(() => {
    const root = document.documentElement;
    const update = () => {
      root.style.setProperty('--header-height', `${headerRef.current.offsetHeight}px`);
      root.style.setProperty('--utility-height', `${utilityRef.current.offsetHeight}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(headerRef.current);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--header-height');
      root.style.removeProperty('--utility-height');
    };
  }, []);

  const closeMobile = () => setMobileOpen(false);
  const toggleSection = (key) =>
    setExpandedKey((current) => (current === key ? null : key));
  const isActive = (href) => href && href !== '#' && location.pathname === href;

  // Any route change closes the drawer.
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Leaving the mobile breakpoint closes the drawer.
  useEffect(() => {
    if (!isMobile) setMobileOpen(false);
  }, [isMobile]);

  // Each time the drawer opens, start with every section collapsed and move
  // focus to the close button; on close, return focus to the hamburger.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (mobileOpen) {
      setExpandedKey(null);
      closeButtonRef.current?.focus();
    } else if (wasOpen.current) {
      toggleRef.current?.focus();
    }
    wasOpen.current = mobileOpen;
  }, [mobileOpen]);

  // Lock body scroll and allow Escape to close while the drawer is open.
  useEffect(() => {
    document.body.classList.toggle('nav-drawer-open', mobileOpen);
    if (!mobileOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.body.classList.remove('nav-drawer-open');
      document.removeEventListener('keydown', handleEscape);
    };
  }, [mobileOpen]);

  return (
    <header className="site-header" ref={headerRef}>
      {/* 1. Utility bar */}
      <div className="utility-bar" ref={utilityRef}>
        <div className="utility-inner">
          {utilityRows.map((facts) => (
            <p key={facts[0].label} className="utility-facts">
              {facts.map((fact) => (
                <span
                  key={fact.label}
                  className={`utility-fact ${fact.hideOnPhone ? 'hide-on-phone' : ''}`}
                >
                  <span className="utility-fact-label">{fact.label}:</span> {fact.value}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>

      {/* 2. Main bar */}
      <div className="main-bar">
        <div className="main-inner">
          <Link
            to="/"
            className="brand"
            onClick={closeMobile}
            aria-label={`${church.name} — home`}
          >
            <img src="/zcbc-icon.png" alt="" className="brand-logo" />
            <span className="brand-name">{church.name}</span>
          </Link>

          <nav
            id="primary-navigation"
            className={`primary-nav ${mobileOpen ? 'open' : ''}`}
            aria-label="Primary"
          >
            {/* Drawer header (mobile only): brand → home on the left, close (X)
                in the top-right corner. Hidden on desktop. */}
            <div className="drawer-header">
              <Link
                to="/"
                className="brand drawer-brand"
                onClick={closeMobile}
                aria-label={`${church.name} — home`}
              >
                <img src="/zcbc-icon.png" alt="" className="brand-logo" />
                <span className="brand-name">{church.name}</span>
              </Link>
              <button
                type="button"
                ref={closeButtonRef}
                className="drawer-close"
                aria-label="Close menu"
                onClick={closeMobile}
              >
                <span aria-hidden="true" className="drawer-close-icon" />
              </button>
            </div>
            <ul className="nav-list">
              {primaryNav.map((item) =>
                item.children ? (
                  <NavDropdown
                    key={item.key}
                    item={item}
                    isActive={isActive}
                    isCurrent={currentKey === item.key}
                    onActivate={() => setCurrentKey(item.key)}
                    onNavigate={closeMobile}
                    isMobile={isMobile}
                    isExpanded={expandedKey === item.key}
                    onToggle={() => toggleSection(item.key)}
                  />
                ) : (
                  <li
                    key={item.key}
                    className="nav-item"
                    onMouseEnter={() => setCurrentKey(item.key)}
                    onFocus={() => setCurrentKey(item.key)}
                  >
                    <Link
                      to={item.href}
                      className={`nav-link ${isActive(item.href) ? 'active' : ''}`}
                      onClick={closeMobile}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </nav>

          <div className="header-actions">
            {/* Give stays in the bar on every breakpoint — outside the drawer. */}
            <Link to={giveLink.href} className="give-button" onClick={closeMobile}>
              {giveLink.label}
            </Link>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              ref={toggleRef}
              className="nav-toggle"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="primary-navigation"
              onClick={() => setMobileOpen(true)}
            >
              <span className="hamburger" aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Backdrop closes the drawer on tap; hidden from the accessibility tree. */}
      {mobileOpen && (
        <button
          type="button"
          className="nav-backdrop"
          aria-hidden="true"
          tabIndex={-1}
          onClick={closeMobile}
        />
      )}
    </header>
  );
};

export default NavBar;
