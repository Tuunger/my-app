import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import LightSwitch from './effects/LightSwitch';
import './Header.css';

const links = [
  { to: '/', icon: 'bi-house-heart', label: 'Willkommen' },
  { to: '/über-mich', icon: 'bi-person-heart', label: 'Wer ich bin' },
  { to: '/galerie', icon: 'bi-lamp', label: 'Lichter' },
  { to: '/contact', icon: 'bi-envelope-heart', label: 'Schreib mir' },
];

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lightsOff, setLightsOff] = useState(false);

  // Header blendet sich beim Runterscrollen aus und beim Hochscrollen wieder ein
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > 200);
        lastY = y;
      }
      setScrolled(y > 20);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Verhindert das Scrollen des Bodys, wenn die Sidebar offen ist
  // und schließt die Sidebar mit der Escape-Taste
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (!isOpen) return;

    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  return (
    <>
      <header className={`header ${hidden && !isOpen && !lightsOff ? 'header-hidden' : ''} ${scrolled ? 'header-scrolled' : ''}`}>
        <button
          className="sidebar-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Menü umschalten"
          aria-expanded={isOpen}
          aria-controls="sidebar-menu"
        >
          <i className={`bi ${isOpen ? 'bi-list-nested' : 'bi-list'} icon-transition`}></i>
        </button>

        <div className="header-right">
          <LightSwitch onChange={setLightsOff} />
          <Link to="/" className="header-brand" onClick={() => setIsOpen(false)}>
            LUMINAR LAYERS
          </Link>
        </div>
      </header>

      {/* Sidebar Overlay: Schließt das Menü bei Klick in den leeren Bereich */}
      <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={() => setIsOpen(false)}></div>

      {/* Die eigentliche Sidebar */}
      <div id="sidebar-menu" className={`sidebar-menu ${isOpen ? 'open' : ''}`} aria-hidden={!isOpen}>
        <nav className="sidebar-nav">
          {links.map((l, i) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsOpen(false)}
              tabIndex={isOpen ? 0 : -1}
              style={{ '--i': i }}
            >
              <i className={`bi ${l.icon} me-2`}></i>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <p className="sidebar-note">mit Licht &amp; Liebe<br />aus Freiburg ✦</p>
        <div className="sidebar-footer">
          <a href="mailto:kontakt@luminar-layers.de" aria-label="E-Mail" tabIndex={isOpen ? 0 : -1}>
            <i className="bi bi-envelope"></i>
          </a>
          <a href="https://wa.me/4915901014225" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" tabIndex={isOpen ? 0 : -1}>
            <i className="bi bi-whatsapp"></i>
          </a>
        </div>
      </div>
    </>
  );
};

export default Header;
