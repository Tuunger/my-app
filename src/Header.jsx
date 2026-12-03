import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import './Header.css';

const links = [
  { to: '/', icon: 'bi-house', label: 'Startseite' },
  { to: '/über-mich', icon: 'bi-person', label: 'Über mich' },
  { to: '/galerie', icon: 'bi-lamp', label: 'Galerie' },
  { to: '/contact', icon: 'bi-envelope', label: 'Kontakt' },
];

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);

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
      <header className="header">
        <button
          className="sidebar-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Menü umschalten"
          aria-expanded={isOpen}
          aria-controls="sidebar-menu"
        >
          <i className={`bi ${isOpen ? 'bi-list-nested' : 'bi-list'} icon-transition`}></i>
        </button>

        <Link to="/" className="header-brand" onClick={() => setIsOpen(false)}>
          LUMINAR LAYERS
        </Link>
      </header>

      {/* Sidebar Overlay: Schließt das Menü bei Klick in den leeren Bereich */}
      <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={() => setIsOpen(false)}></div>

      {/* Die eigentliche Sidebar */}
      <div id="sidebar-menu" className={`sidebar-menu ${isOpen ? 'open' : ''}`} aria-hidden={!isOpen}>
        <nav className="sidebar-nav">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsOpen(false)}
              tabIndex={isOpen ? 0 : -1}
            >
              <i className={`bi ${l.icon} me-2`}></i>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  );
};

export default Header;
