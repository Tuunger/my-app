import './Contact.css';
import Hero from './Hero';
import usePageTitle from './hooks/usePageTitle';
import Reveal from './effects/Reveal';
import useSpotlight from './effects/useSpotlight';

const EMAIL = 'kontakt@luminar-layers.de';

const Contact = () => {
  usePageTitle('Kontakt');
  const cardRef = useSpotlight({ tilt: 4 });

  const whatsappNumber = '4915901014225';
  const whatsappMessage = 'Hallo! Ich interessiere mich für deine Arbeit.';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
  const mailUrl = `mailto:${EMAIL}?subject=${encodeURIComponent('Anfrage über luminar-layers')}`;

  return (
    <div className="contact-page-wrapper">
      <Hero title="KONTAKT" height="300px" />

      <section className="contact-section">
        <Reveal><h2>Schreib mir eine Nachricht</h2></Reveal>
        <Reveal delay={100}>
          <p className="contact-subtitle">
            Hast du Fragen zu meiner Arbeit oder Interesse an einer Zusammenarbeit?
          </p>
        </Reveal>

        <Reveal variant="zoom" delay={200}>
        <div className="contact-card spotlight" ref={cardRef}>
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
          <i className="bi bi-clock"></i> Ich antworte in der Regel innerhalb von 1–2 Tagen.
        </p>
      </section>
    </div>
  );
};

export default Contact;
