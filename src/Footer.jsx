import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">LUMINAR LAYERS</div>
        <p className="footer-tagline">gebaut mit Holz, Lötzinn &amp; Liebe in Freiburg ✦</p>

        <ul className="footer-links">
          <li><Link to="/" className="footer-link">Willkommen</Link></li>
          <li><Link to="/über-mich" className="footer-link">Wer ich bin</Link></li>
          <li><Link to="/galerie" className="footer-link">Lichter</Link></li>
          <li><Link to="/contact" className="footer-link">Schreib mir</Link></li>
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
          Luminar Layers · Raphael · Freiburg · {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
