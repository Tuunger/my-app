import portrait from './assets/general/portrait.jpg';
import { Link } from 'react-router-dom';
import Hero from './Hero';
import usePageTitle from './hooks/usePageTitle';
import Reveal from './effects/Reveal';
import Fireflies from './effects/Fireflies';
import './App.css';

const About = () => {
  usePageTitle('Wer ich bin');

  return (
    <div className="about-page-wrapper">
      {/* Hero Section für den schwarzen Balken mit Knockout-Effekt */}
      <Hero title="ÜBER MICH" height="300px" />

      <section className="about-me">
        <Fireflies count={10} />
        <div className="about-container">
          <Reveal variant="left" className="about-image">
            {/* Portrait als Polaroid mit Klebeband */}
            <figure className="portrait-polaroid">
              <img src={portrait} alt="Raphael Münch" loading="lazy" decoding="async" />
              <figcaption>das bin ich ✦</figcaption>
            </figure>
          </Reveal>
          
          <Reveal variant="right" delay={150} className="about-text">
            <p className="hand-note">hi ✦</p>
            <h2>Ich bin Raphael.</h2>
            <p>
              Gerade teile ich meine Zeit zwischen Menschen und Technik auf. In einer Werkstatt, die
              Schreinerei mit Integrationsarbeit verbindet, arbeite ich als Elektroniker und begleite
              junge Geflüchtete bei ihrem Einstieg ins Berufsleben.
            </p>
            <p>
              Daneben wächst Luminar Layers – mein Herzensprojekt. Bald möchte ich mich ganz darauf einlassen
              und meine Zeit dem widmen, was mich am meisten erfüllt: Lichter bauen, die Räume verwandeln.
            </p>

            <ul className="about-facts">
              <li><i className="bi bi-lightning-charge"></i> Elektroniker</li>
              <li><i className="bi bi-hammer"></i> Werkstatt &amp; Holz</li>
              <li><i className="bi bi-geo-alt"></i> Freiburg</li>
              <li><i className="bi bi-heart"></i> Lichtbastler</li>
            </ul>

            <Link to="/contact" className="btn-primary-ll">
              Schreib mir <span aria-hidden="true">✦</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default About;