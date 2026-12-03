import portrait from './assets/general/portrait.jpg';
import { Link } from 'react-router-dom';
import Hero from './Hero';
import usePageTitle from './hooks/usePageTitle';
import Reveal from './effects/Reveal';
import './App.css';

const About = () => {
  usePageTitle('Über mich');

  return (
    <div className="about-page-wrapper">
      {/* Hero Section für den schwarzen Balken mit Knockout-Effekt */}
      <Hero title="ÜBER MICH" height="300px" />

      <section className="about-me">
        <div className="about-container">
          <Reveal variant="left" className="about-image">
            {/* Rotierender Farbring hinter dem Foto */}
            <div className="portrait-frame">
              <img src={portrait} alt="Raphael Münch" loading="lazy" decoding="async" />
            </div>
          </Reveal>
          
          <Reveal variant="right" delay={150} className="about-text">
            <h2>Meine Geschichte</h2>
            <p>
              Aktuell teile ich meine Zeit zwischen sozialem Engagement und Technik auf. In einer Werkstatt, die 
              hochwertige Schreinerei mit Integrationsarbeit verbindet, arbeite ich als Elektroniker und begleite 
              junge Geflüchtete bei ihrem Einstieg in das Berufsleben. 
            </p>
            <p>
              Parallel dazu baue ich meine Selbstständigkeit weiter aus. Mein Ziel ist es, in vier Monaten den Fokus 
              komplett auf meine eigenen Projekte zu legen und den Schritt in die volle Selbstständigkeit zu gehen.
            </p>

            <ul className="about-facts">
              <li><i className="bi bi-lightning-charge"></i> Elektroniker</li>
              <li><i className="bi bi-hammer"></i> Werkstatt &amp; Holz</li>
              <li><i className="bi bi-geo-alt"></i> Freiburg</li>
            </ul>

            <Link to="/contact" className="btn-primary-ll">
              <i className="bi bi-chat-dots"></i> Lass uns sprechen
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default About;