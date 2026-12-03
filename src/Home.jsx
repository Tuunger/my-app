import { Link } from 'react-router-dom';
import Hero from './Hero';
import { heroImages } from './heroImages';
import usePageTitle from './hooks/usePageTitle';
import Reveal from './effects/Reveal';
import useSpotlight from './effects/useSpotlight';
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

const steps = [
  { icon: 'bi-lightbulb', title: 'Idee', text: 'Wir sprechen über deinen Raum, deine Wünsche und die Stimmung, die entstehen soll.' },
  { icon: 'bi-pencil', title: 'Entwurf', text: 'Aus der Idee werden Skizzen, Materialien und ein Plan für Form und Licht.' },
  { icon: 'bi-hammer', title: 'Bau', text: 'In der Werkstatt entsteht dein Objekt – Handwerk und Elektronik Hand in Hand.' },
  { icon: 'bi-brightness-high', title: 'Licht an', text: 'Übergabe und Installation. Ab jetzt leuchtet dein Unikat.' },
];

const marqueeWords = ['Licht', 'Farbe', 'Schatten', 'Raum', 'Stimmung', 'Handwerk'];

// eslint-disable-next-line react/prop-types
const ServiceCard = ({ icon, title, text, delay }) => {
  const ref = useSpotlight({ tilt: 10 });
  return (
    <Reveal delay={delay}>
      <article ref={ref} className="service-card spotlight">
        <span className="service-icon"><i className={`bi ${icon}`} aria-hidden="true"></i></span>
        <h3>{title}</h3>
        <p>{text}</p>
      </article>
    </Reveal>
  );
};

const Home = () => {
  usePageTitle(null);

  return (
    <div className="home">
      <Hero title="LUMINAR LAYERS" showScrollHint />

      {/* Intro */}
      <section className="home-intro" id="start">
        <Reveal><p className="home-eyebrow">Lichtobjekte aus Freiburg</p></Reveal>
        <Reveal delay={100}><h2>Licht in Schichten.</h2></Reveal>
        <Reveal delay={200}>
          <p className="home-lead">
            Luminar Layers steht für Leuchten, die mehr sind als Beleuchtung: Farben, Formen und Schatten,
            die sich überlagern und jeden Raum verwandeln.
          </p>
        </Reveal>
        <Reveal delay={300} className="home-actions">
          <Link to="/galerie" className="btn-primary-ll">
            <i className="bi bi-images"></i> Zur Galerie
          </Link>
          <Link to="/contact" className="btn-outline-ll">
            <i className="bi bi-chat-dots"></i> Projekt anfragen
          </Link>
        </Reveal>
      </section>

      {/* Laufband – Inhalt doppelt, damit die Schleife nahtlos ist */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marqueeWords, ...marqueeWords, ...marqueeWords, ...marqueeWords].map((w, i) => (
            <span key={i}>{w} ✦</span>
          ))}
        </div>
      </div>

      {/* Leistungen */}
      <section className="home-services">
        {services.map((s, i) => (
          <ServiceCard key={s.title} {...s} delay={i * 120} />
        ))}
      </section>

      {/* Bildvorschau */}
      <section className="home-preview">
        <Reveal><h2 className="home-section-title">Einblicke</h2></Reveal>
        <div className="preview-grid">
          {heroImages.map((img, i) => (
            <Reveal key={i} variant="zoom" delay={(i % 3) * 100} className={`preview-cell preview-cell-${i}`}>
              <Link to="/galerie" className="preview-item" aria-label="Zur Galerie">
                <img src={img} alt={`Lichtobjekt ${i + 1}`} loading="lazy" decoding="async" />
                <span className="preview-overlay">
                  <i className="bi bi-arrow-up-right"></i>
                  Galerie ansehen
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Ablauf */}
      <section className="home-process">
        <Reveal><h2 className="home-section-title">So entsteht dein Lichtobjekt</h2></Reveal>
        <ol className="process-list">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} variant={i % 2 ? 'right' : 'left'} delay={80} className="process-step">
              <span className="process-dot">
                <i className={`bi ${s.icon}`} aria-hidden="true"></i>
              </span>
              <div className="process-body">
                <span className="process-num">0{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Call to Action */}
      <section className="home-cta">
        <span className="cta-orb cta-orb-1" aria-hidden="true"></span>
        <span className="cta-orb cta-orb-2" aria-hidden="true"></span>
        <span className="cta-orb cta-orb-3" aria-hidden="true"></span>
        <Reveal variant="zoom" className="cta-inner">
          <h2>Lust auf ein eigenes Lichtobjekt?</h2>
          <p>Erzähl mir von deiner Idee – ich melde mich schnell bei dir.</p>
          <Link to="/contact" className="btn-primary-ll">
            <i className="bi bi-envelope"></i> Kontakt aufnehmen
          </Link>
        </Reveal>
      </section>
    </div>
  );
};

export default Home;
