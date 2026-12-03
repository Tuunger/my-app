import { Link } from 'react-router-dom';
import Hero from './Hero';
import Polaroids from './Polaroids';
import usePageTitle from './hooks/usePageTitle';
import Reveal from './effects/Reveal';
import Fireflies from './effects/Fireflies';
import useSpotlight from './effects/useSpotlight';
import './Home.css';

// Kleine Zettel mit Gedanken – statt "Leistungen"
const notes = [
  {
    title: 'Licht verbindet.',
    text: 'Ein warmes Licht macht aus einem Raum einen Ort, an dem Menschen zusammenkommen, tanzen, reden, bleiben.',
    color: 'gold',
  },
  {
    title: 'Langsam & von Hand.',
    text: 'Ich baue lieber ein Stück mit Seele als hundert ohne. Jedes Licht hat seine Macken – und genau das mag ich.',
    color: 'teal',
  },
  {
    title: 'Zusammen ist schöner.',
    text: 'Die besten Ideen entstehen im Gespräch. Erzähl mir von deiner – vielleicht spinnen wir sie gemeinsam weiter.',
    color: 'orange',
  },
];

const steps = [
  { icon: 'bi-stars', title: 'Ein Funke', text: 'Ein Fundstück, ein Ort, ein Gespräch. Irgendwas, das einfach nicht mehr aus dem Kopf geht.' },
  { icon: 'bi-shuffle', title: 'Rumprobieren', text: 'Skizzen, Fehlversuche, Kabelsalat. Hier passiert die eigentliche Magie.' },
  { icon: 'bi-hammer', title: 'Werkstatt', text: 'Sägen, löten, schleifen. Holz und Elektronik finden langsam zueinander.' },
  { icon: 'bi-brightness-high', title: 'Licht an', text: 'Der schönste Moment: zum ersten Mal einschalten und staunen.' },
];

const marqueeWords = ['Licht', 'Liebe', 'Schatten', 'Gemeinschaft', 'Handarbeit', 'Freiraum', 'Neugier'];

// eslint-disable-next-line react/prop-types
const Note = ({ title, text, color, index }) => {
  const ref = useSpotlight({ tilt: 8 });
  return (
    <Reveal delay={index * 140} className={`note-wrap note-wrap-${index}`}>
      <article ref={ref} className={`note note-${color} spotlight`}>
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
      <Hero title="LUMINAR LAYERS" showScrollHint lightPainting />

      {/* Persönlicher Brief statt Werbetext */}
      <section className="home-intro" id="start">
        <Fireflies count={16} />
        <Reveal><p className="hand-note">hey du ✦</p></Reveal>
        <Reveal delay={100}><h2>Schön, dass du da bist.</h2></Reveal>
        <Reveal delay={200}>
          <p className="home-lead">
            Ich bin Raphael. In meiner Werkstatt in Freiburg baue ich Lichter – aus Holz, Kabeln, Fundstücken
            und allem, was mir sonst so in die Hände fällt. Keine Massenware, kein Katalog.
            Jedes Stück entsteht langsam, mit Neugier und ein bisschen Chaos.
          </p>
        </Reveal>
        <Reveal delay={300}>
          <p className="signature">– Raphael</p>
        </Reveal>
      </section>

      {/* Laufband */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marqueeWords, ...marqueeWords, ...marqueeWords, ...marqueeWords].map((w, i) => (
            <span key={i}>{w} ✦</span>
          ))}
        </div>
      </div>

      {/* Polaroid-Collage */}
      <section className="home-collage">
        <Reveal>
          <h2 className="home-section-title">Lichter, die schon unterwegs waren</h2>
        </Reveal>
        <Reveal delay={100}>
          <p className="hand-note hand-note-small collage-hint">
            <span className="only-desktop">(schieb die Bilder ruhig herum)</span>
            <span className="only-touch">(wisch mal zur Seite →)</span>
          </p>
        </Reveal>
        <Reveal variant="fade" delay={150}>
          <Polaroids />
        </Reveal>
        <Reveal className="collage-more">
          <Link to="/galerie" className="btn-outline-ll">
            alle Lichter ansehen <i className="bi bi-arrow-right"></i>
          </Link>
        </Reveal>
      </section>

      {/* Gedanken-Zettel */}
      <section className="home-notes">
        <Reveal><h2 className="home-section-title">Woran ich glaube</h2></Reveal>
        <div className="notes-grid">
          {notes.map((n, i) => (
            <Note key={n.title} {...n} index={i} />
          ))}
        </div>
      </section>

      {/* Wie ein Licht entsteht */}
      <section className="home-process">
        <Reveal><h2 className="home-section-title">Wie ein Licht entsteht</h2></Reveal>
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

      {/* Einladung */}
      <section className="home-cta">
        <span className="cta-orb cta-orb-1" aria-hidden="true"></span>
        <span className="cta-orb cta-orb-2" aria-hidden="true"></span>
        <span className="cta-orb cta-orb-3" aria-hidden="true"></span>
        <Fireflies count={10} />
        <Reveal variant="zoom" className="cta-inner">
          <p className="hand-note">psst…</p>
          <h2>Hast du eine Idee, einen Raum – oder einfach Lust zu quatschen?</h2>
          <p>Schreib mir. Ich freu mich über jede Nachricht, ganz ohne Formular und Kleingedrucktes.</p>
          <Link to="/contact" className="btn-primary-ll">
            Sag Hallo <span aria-hidden="true">✦</span>
          </Link>
        </Reveal>
      </section>
    </div>
  );
};

export default Home;
