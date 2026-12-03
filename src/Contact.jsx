import './Contact.css';
import Hero from './Hero';
import usePageTitle from './hooks/usePageTitle';
import Reveal from './effects/Reveal';
import useSpotlight from './effects/useSpotlight';
import Fireflies from './effects/Fireflies';

const EMAIL = 'kontakt@luminar-layers.de';

const Contact = () => {
  usePageTitle('Schreib mir');
  const cardRef = useSpotlight({ tilt: 4 });

  const whatsappNumber = '4915901014225';
  const whatsappMessage = 'Hey Raphael! ✦ ';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
  const mailUrl = `mailto:${EMAIL}?subject=${encodeURIComponent('Hallo Raphael ✦')}`;

  return (
    <div className="contact-page-wrapper">
      <Hero title="SCHREIB MIR" height="300px" />

      <section className="contact-section">
        <Fireflies count={10} />
        <Reveal><p className="hand-note">na, du? ✦</p></Reveal>
        <Reveal delay={60}><h2>Lass uns reden.</h2></Reveal>
        <Reveal delay={120}>
          <p className="contact-subtitle">
            Ob Idee, Frage, gemeinsames Projekt oder einfach ein Hallo –
            schreib mir, wie dir der Schnabel gewachsen ist.
          </p>
        </Reveal>

        <Reveal variant="zoom" delay={200}>
        <div className="contact-card postcard spotlight" ref={cardRef}>
          <span className="postcard-stamp" aria-hidden="true">✦</span>
          <ul className="contact-list">
            <li>
              <i className="bi bi-envelope"></i>
              <a href={mailUrl}>{EMAIL}</a>
            </li>
            <li>
              <i className="bi bi-geo-alt"></i>
              <span>Freiburg im Breisgau</span>
            </li>
          </ul>

          <div className="contact-buttons">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="whatsapp-btn">
              <i className="bi bi-whatsapp"></i>
              Auf WhatsApp schreiben
            </a>
            <a href={mailUrl} className="mail-btn">
              <i className="bi bi-send"></i>
              E-Mail senden
            </a>
          </div>
        </div>
        </Reveal>

        <p className="contact-note">
          Ich bin kein Callcenter – manchmal dauert&apos;s ein paar Tage. Aber ich melde mich. ✦
        </p>
      </section>
    </div>
  );
};

export default Contact;
