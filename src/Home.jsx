import { Link } from 'react-router-dom';
import Hero from './Hero';
import { heroImages } from './heroImages';
import usePageTitle from './hooks/usePageTitle';
import './Home.css';

const services = [
  {
    icon: 'bi-lamp',
    title: 'Leuchten & Lichtobjekte',
    text: 'Einzelstücke, die Raum und Stimmung prägen – von der Idee bis zur fertigen Leuchte.',
  },
  {
    icon: 'bi-tools',
    title: 'Handwerk & Elektronik',
    text: 'Holz, Material und Technik aus einer Hand. Sauber verarbeitet und sicher verdrahtet.',
  },
  {
    icon: 'bi-stars',
    title: 'Auftragsarbeiten',
    text: 'Du hast eine Idee oder einen besonderen Ort? Gemeinsam entwickeln wir dein Lichtobjekt.',
  },
];

const Home = () => {
  usePageTitle(null);

  return (
    <div className="home">
      <Hero title="LUMINAR LAYERS" />

      {/* Intro */}
      <section className="home-intro">
        <p className="home-eyebrow">Lichtobjekte aus Freiburg</p>
        <h2>Licht in Schichten.</h2>
        <p className="home-lead">
          Luminar Layers steht für Leuchten, die mehr sind als Beleuchtung: Farben, Formen und Schatten,
          die sich überlagern und jeden Raum verwandeln.
        </p>
        <div className="home-actions">
          <Link to="/galerie" className="btn-primary-ll">
            <i className="bi bi-images"></i> Zur Galerie
          </Link>
          <Link to="/contact" className="btn-outline-ll">
            <i className="bi bi-chat-dots"></i> Projekt anfragen
          </Link>
        </div>
      </section>

      {/* Leistungen */}
      <section className="home-services">
        {services.map((s) => (
          <article key={s.title} className="service-card">
            <i className={`bi ${s.icon}`} aria-hidden="true"></i>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </article>
        ))}
      </section>

      {/* Bildvorschau */}
      <section className="home-preview">
        <h2 className="home-section-title">Einblicke</h2>
        <div className="preview-grid">
          {heroImages.map((img, i) => (
            <Link to="/galerie" key={i} className="preview-item" aria-label="Zur Galerie">
              <img src={img} alt={`Lichtobjekt ${i + 1}`} loading="lazy" />
            </Link>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className="home-cta">
        <h2>Lust auf ein eigenes Lichtobjekt?</h2>
        <p>Erzähl mir von deiner Idee – ich melde mich schnell bei dir.</p>
        <Link to="/contact" className="btn-primary-ll">
          <i className="bi bi-envelope"></i> Kontakt aufnehmen
        </Link>
      </section>
    </div>
  );
};

export default Home;
