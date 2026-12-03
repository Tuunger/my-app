import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">LUMINAR LAYERS</div>
        <p className="footer-tagline">Licht in Schichten · handgemacht in Freiburg</p>

        <ul className="footer-links">
          <li><Link to="/" className="footer-link">Startseite</Link></li>
          <li><Link to="/über-mich" className="footer-link">Über mich</Link></li>
          <li><Link to="/galerie" className="footer-link">Galerie</Link></li>
          <li><Link to="/contact" className="footer-link">Kontakt</Link></li>
        </ul>

        <div className="footer-social">
          <a href="mailto:kontakt@luminar-layers.de" aria-label="E-Mail schreiben">
            <i className="bi bi-envelope"></i>
          </a>
          <a href="https://wa.me/4915901014225" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <i className="bi bi-whatsapp"></i>
          </a>
        </div>

        <p className="footer-copy">
          &copy; {new Date().getFullYear()} Luminar Layers · Freiburg · Alle Rechte vorbehalten
        </p>
      </div>
    </footer>
  );
};

export default Footer;
